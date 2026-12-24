/**
 * Server-side Validated & Account-Scoped Image Attachment Storage.
 *
 * - Validates file signatures (magic bytes) for PNG, JPEG, WebP, and GIF (never trusts MIME alone).
 * - Enforces max decoded byte size (3 MB per image).
 * - Deduplicates identical uploads per account/scope using SHA-256 content hashes.
 * - Stores files under data/uploads/<accountId>/<hash>.<ext> so private DM attachments
 *   can ONLY be read by the owning authenticated account (enforced in server.ts).
 * - Resolves local uploaded attachments into Gemini inline image blocks for multimodal chats.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { PortableBackupAttachment } from '../src/types/social.js';

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB decoded max per image
export const MAX_ATTACHMENTS_PER_MESSAGE = 4;

export type UploadScope = 'post' | 'dm';

const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'webp', 'gif']);

const EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

const SAFE_ACCOUNT_ID_RE = /^acc_[a-f0-9]{16,32}$/;
const SAFE_FILENAME_RE = /^(post|dm)-[a-f0-9]{32}\.(png|jpg|webp|gif)$/;
const LOCAL_UPLOAD_URL_RE = /^\/api\/uploads\/(acc_[a-f0-9]{16,32})\/((post|dm)-[a-f0-9]{32}\.(png|jpg|webp|gif))$/;

function getDataRoot(): string {
  const override = process.env.UMAX_DATA_DIR?.trim();
  return override ? path.resolve(override) : path.resolve(process.cwd(), 'data');
}

function getUploadsRoot(): string {
  return path.join(getDataRoot(), 'uploads');
}

function sniffImageFormat(buf: Buffer): { ext: 'png' | 'jpg' | 'webp' | 'gif'; mime: string } | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // GIF: "GIF87a" or "GIF89a"
  const head6 = buf.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') {
    return { ext: 'gif', mime: 'image/gif' };
  }

  // WebP: "RIFF"...."WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

export function saveValidatedImageUpload(params: {
  accountId: string;
  scope: UploadScope;
  dataUrl: string;
}):
  | {
      ok: true;
      url: string;
      hash: string;
      mime: string;
      size: number;
      deduplicated: boolean;
    }
  | { ok: false; status: number; error: string } {
  const { accountId, scope, dataUrl } = params;
  if (!SAFE_ACCOUNT_ID_RE.test(accountId)) {
    return { ok: false, status: 400, error: 'Invalid account identifier.' };
  }
  if (scope !== 'post' && scope !== 'dm') {
    return { ok: false, status: 400, error: 'Invalid upload scope.' };
  }
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return { ok: false, status: 400, error: 'Invalid image payload.' };
  }

  const match = dataUrl.match(/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return { ok: false, status: 400, error: 'Only base64 PNG, JPEG, WebP, or GIF images are allowed.' };
  }

  const buf = Buffer.from(match[1], 'base64');
  if (buf.length === 0) {
    return { ok: false, status: 400, error: 'Image file is empty.' };
  }
  if (buf.length > MAX_UPLOAD_BYTES) {
    return { ok: false, status: 413, error: 'Each image must be 3 MB or smaller.' };
  }

  const detected = sniffImageFormat(buf);
  if (!detected) {
    return { ok: false, status: 400, error: 'File content is not a valid PNG, JPEG, WebP, or GIF image.' };
  }

  const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32);
  const filename = `${scope}-${hash}.${detected.ext}`;
  const accountDir = path.join(getUploadsRoot(), accountId);
  const filePath = path.join(accountDir, filename);

  fs.mkdirSync(accountDir, { recursive: true });
  const existed = fs.existsSync(filePath);
  if (!existed) {
    const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, buf, { mode: 0o600 });
    fs.renameSync(tmpPath, filePath);
  }

  return {
    ok: true,
    url: `/api/uploads/${accountId}/${filename}`,
    hash,
    mime: detected.mime,
    size: buf.length,
    deduplicated: existed,
  };
}

export function resolveUploadedImageForAccount(params: {
  requesterAccountId: string;
  targetAccountId: string;
  filename: string;
}):
  | { ok: true; filePath: string; mime: string; scope: UploadScope }
  | { ok: false; status: number; error: string } {
  const { requesterAccountId, targetAccountId, filename } = params;
  if (!SAFE_ACCOUNT_ID_RE.test(targetAccountId) || !SAFE_FILENAME_RE.test(filename)) {
    return { ok: false, status: 400, error: 'Invalid attachment path.' };
  }

  // Strictly enforce ownership so private DM (and account-scoped) uploads cannot be read by other users
  if (requesterAccountId !== targetAccountId) {
    return { ok: false, status: 403, error: 'You do not have permission to view this attachment.' };
  }

  const ext = filename.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { ok: false, status: 400, error: 'Unsupported file type.' };
  }

  const root = getUploadsRoot();
  const resolved = path.resolve(root, targetAccountId, filename);
  if (!resolved.startsWith(root + path.sep)) {
    return { ok: false, status: 400, error: 'Invalid path.' };
  }
  if (!fs.existsSync(resolved)) {
    return { ok: false, status: 404, error: 'Attachment not found.' };
  }

  const scope: UploadScope = filename.startsWith('dm-') ? 'dm' : 'post';
  return {
    ok: true,
    filePath: resolved,
    mime: EXT_TO_MIME[ext] || 'application/octet-stream',
    scope,
  };
}

/**
 * Converts up to `maxCount` image references (data URLs or account-owned
 * `/api/uploads/...` URLs) into Gemini multimodal image parts.
 */
export function buildGeminiImageParts(params: {
  requesterAccountId: string;
  imageUrls?: string[];
  legacyImageUrl?: string;
  maxCount?: number;
}): Array<{ type: 'image'; mime_type: string; data: string }> {
  const maxCount = params.maxCount ?? MAX_ATTACHMENTS_PER_MESSAGE;
  const combined: string[] = [];
  const seen = new Set<string>();
  for (const raw of [params.legacyImageUrl, ...(params.imageUrls || [])]) {
    const clean = typeof raw === 'string' ? raw.trim() : '';
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      combined.push(clean);
    }
    if (combined.length >= maxCount) break;
  }

  const parts: Array<{ type: 'image'; mime_type: string; data: string }> = [];
  for (const ref of combined) {
    if (ref.startsWith('data:image/')) {
      const m = ref.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
      if (m) {
        parts.push({ type: 'image', mime_type: m[1], data: m[2] });
      }
      continue;
    }
    const localMatch = ref.match(LOCAL_UPLOAD_URL_RE);
    if (localMatch) {
      const resolved = resolveUploadedImageForAccount({
        requesterAccountId: params.requesterAccountId,
        targetAccountId: localMatch[1],
        filename: localMatch[2],
      });
      if (resolved.ok) {
        try {
          const data = fs.readFileSync(resolved.filePath).toString('base64');
          parts.push({ type: 'image', mime_type: resolved.mime, data });
        } catch {
          // skip unreadable attachment
        }
      }
    }
  }
  return parts;
}

export function listAccountUploadsForBackup(accountId: string): PortableBackupAttachment[] {
  if (!SAFE_ACCOUNT_ID_RE.test(accountId)) return [];
  const accountDir = path.resolve(getUploadsRoot(), accountId);
  if (!accountDir.startsWith(getUploadsRoot() + path.sep) || !fs.existsSync(accountDir)) {
    return [];
  }
  const out: PortableBackupAttachment[] = [];
  for (const filename of fs.readdirSync(accountDir)) {
    if (!SAFE_FILENAME_RE.test(filename)) continue;
    const filePath = path.resolve(accountDir, filename);
    if (!filePath.startsWith(accountDir + path.sep)) continue;
    try {
      const buf = fs.readFileSync(filePath);
      if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) continue;
      const detected = sniffImageFormat(buf);
      if (!detected) continue;
      out.push({
        filename,
        mime: detected.mime,
        size: buf.length,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        base64: buf.toString('base64'),
      });
    } catch {
      // skip unreadable file
    }
  }
  return out;
}

export interface ValidatedBackupAttachment {
  filename: string;
  buf: Buffer;
  mime: string;
  size: number;
  sha256: string;
}

export function validateBackupAttachmentItem(
  item: unknown
): { ok: true; value: ValidatedBackupAttachment } | { ok: false; error: string } {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return { ok: false, error: 'Malformed attachment entry.' };
  }
  const att = item as Partial<PortableBackupAttachment>;
  if (typeof att.filename !== 'string' || !SAFE_FILENAME_RE.test(att.filename)) {
    return { ok: false, error: 'Invalid attachment filename.' };
  }
  if (typeof att.mime !== 'string' || !Object.values(EXT_TO_MIME).includes(att.mime)) {
    return { ok: false, error: 'Invalid attachment MIME type.' };
  }
  if (
    typeof att.size !== 'number' ||
    !Number.isInteger(att.size) ||
    att.size <= 0 ||
    att.size > MAX_UPLOAD_BYTES
  ) {
    return { ok: false, error: 'Invalid attachment size metadata.' };
  }
  if (typeof att.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(att.sha256)) {
    return { ok: false, error: 'Attachment entry is missing a valid SHA-256 checksum.' };
  }
  const maxB64Len = Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 16;
  if (
    typeof att.base64 !== 'string' ||
    att.base64.length === 0 ||
    att.base64.length > maxB64Len ||
    !/^[A-Za-z0-9+/=]+$/.test(att.base64)
  ) {
    return { ok: false, error: 'Invalid attachment base64 payload.' };
  }
  const buf = Buffer.from(att.base64, 'base64');
  if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES || buf.length !== att.size) {
    return { ok: false, error: 'Attachment decoded size mismatch or out of bounds.' };
  }
  const detected = sniffImageFormat(buf);
  if (!detected) {
    return { ok: false, error: 'Attachment failed magic-byte image validation.' };
  }
  const fileExt = att.filename.split('.').pop()?.toLowerCase() || '';
  if (detected.mime !== att.mime || detected.ext !== fileExt) {
    return { ok: false, error: 'Attachment content type does not match extension or metadata.' };
  }
  const actualSha = crypto.createHash('sha256').update(buf).digest('hex');
  if (actualSha !== att.sha256.toLowerCase()) {
    return { ok: false, error: 'Attachment checksum mismatch.' };
  }
  return {
    ok: true,
    value: {
      filename: att.filename,
      buf,
      mime: detected.mime,
      size: buf.length,
      sha256: actualSha,
    },
  };
}

export function restoreAccountUploadFromBackup(
  accountId: string,
  item: PortableBackupAttachment | ValidatedBackupAttachment
):
  | { ok: true; filename: string; targetPath: string; skippedExisting: boolean }
  | { ok: false; error: string } {
  if (!SAFE_ACCOUNT_ID_RE.test(accountId)) {
    return { ok: false, error: 'Invalid account id.' };
  }

  let validated: ValidatedBackupAttachment;
  if ('buf' in item && Buffer.isBuffer(item.buf)) {
    validated = item;
  } else {
    const check = validateBackupAttachmentItem(item);
    if (!check.ok) return { ok: false, error: check.error };
    validated = check.value;
  }

  const accountDir = path.resolve(getUploadsRoot(), accountId);
  if (!accountDir.startsWith(getUploadsRoot() + path.sep)) {
    return { ok: false, error: 'Invalid account directory.' };
  }
  fs.mkdirSync(accountDir, { recursive: true });
  const targetPath = path.resolve(accountDir, validated.filename);
  if (!targetPath.startsWith(accountDir + path.sep)) {
    return { ok: false, error: 'Invalid target file path.' };
  }
  if (fs.existsSync(targetPath)) {
    return { ok: true, filename: validated.filename, targetPath, skippedExisting: true };
  }
  const tmpPath = `${targetPath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, validated.buf, { mode: 0o600 });
  fs.renameSync(tmpPath, targetPath);
  return { ok: true, filename: validated.filename, targetPath, skippedExisting: false };
}
