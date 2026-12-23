/**
 * Client-side Image Attachment Utilities (Multi-Image & Clipboard Paste).
 *
 * Supports desktop Ctrl+V clipboard images, multi-file selection, compression,
 * duplicate detection, and backward-compatible normalization of legacy single
 * `imageUrl` items alongside `imageUrls`.
 */

export const MAX_POST_IMAGES = 4;
export const MAX_DM_IMAGES = 4;
export const MAX_IMAGE_FILE_BYTES = 10 * 1024 * 1024; // 10MB raw input before client compression
export const MAX_COMPRESSED_DATA_URL_CHARS = 4 * 1024 * 1024; // ~3MB binary max after encoding

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

export interface PreparedAttachment {
  id: string; // Unique client-side key so intentionally identical images remain distinct
  url: string; // Uploaded /api/uploads/... URL or compressed data URL
  fingerprint?: string; // Optional content hash (no longer used to globally drop intentional duplicates)
  name?: string;
}

let attachmentSeq = 0;
export function createAttachmentId(): string {
  attachmentSeq += 1;
  return `att-${Date.now()}-${attachmentSeq}-${Math.random().toString(36).slice(2, 7)}`;
}

export function isSupportedImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  if (ALLOWED_IMAGE_MIMES.has(mime)) return true;
  if (!mime && /\.(png|jpe?g|webp|gif)$/i.test(file.name || '')) return true;
  return false;
}

export function extractClipboardImageFiles(
  event: ClipboardEvent | React.ClipboardEvent
): File[] {
  const data = 'clipboardData' in event ? event.clipboardData : null;
  if (!data) return [];
  const files: File[] = [];
  if (data.items && data.items.length > 0) {
    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
  }
  if (files.length === 0 && data.files && data.files.length > 0) {
    for (let i = 0; i < data.files.length; i++) {
      const file = data.files[i];
      if (file.type.startsWith('image/')) files.push(file);
    }
  }
  return files;
}

export async function computeFileFingerprint(file: File): Promise<string> {
  try {
    const buf = await file.arrayBuffer();
    if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
      const hash = await crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    const bytes = new Uint8Array(buf);
    const sample = Array.from(bytes.slice(0, 64)).join(',');
    return `${file.size}:${bytes.length}:${sample}`;
  } catch {
    return `${file.name}:${file.size}:${file.lastModified}`;
  }
}

export async function computeStringFingerprint(value: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
      const encoded = new TextEncoder().encode(value);
      const hash = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback below
  }
  return `${value.length}:${value.slice(0, 48)}:${value.slice(-48)}`;
}

export async function compressImageFileToDataUrl(
  file: File,
  maxDim = 1080
): Promise<string> {
  if (!isSupportedImageFile(file)) {
    throw new Error('Only PNG, JPEG, WebP, or GIF images are supported.');
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    throw new Error('Each image must be smaller than 10 MB.');
  }

  // Keep small animated GIFs intact instead of flattening to a single JPEG frame
  if (file.type.toLowerCase() === 'image/gif' && file.size <= 2 * 1024 * 1024) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read GIF image.'));
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || 1) * scale));
        const h = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // Preserve transparency for PNG when reasonably sized, otherwise use crisp JPEG
        const isPng = file.type.toLowerCase() === 'image/png';
        let out = isPng
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.84);
        if (out.length > MAX_COMPRESSED_DATA_URL_CHARS) {
          out = canvas.toDataURL('image/jpeg', 0.78);
        }
        if (out.length > MAX_COMPRESSED_DATA_URL_CHARS) {
          reject(new Error('Image is too large after compression. Try a smaller photo.'));
          return;
        }
        resolve(out);
      };
      img.onerror = () => reject(new Error('Could not decode that image file.'));
      img.src = rawDataUrl;
    };
    reader.onerror = () => reject(new Error('Could not read that image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Normalizes legacy single `imageUrl` and newer `imageUrls` arrays for rendering.
 * Preserves intentionally duplicated entries inside `imageUrls` while never
 * double-rendering the legacy `imageUrl` mirror field.
 */
export function getNormalizedImageList(item: {
  imageUrl?: string;
  imageUrls?: string[];
}): string[] {
  if (Array.isArray(item.imageUrls) && item.imageUrls.length > 0) {
    return item.imageUrls
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter(Boolean);
  }
  const single = typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '';
  return single ? [single] : [];
}
