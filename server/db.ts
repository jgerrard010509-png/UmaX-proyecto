import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { WorldState } from '../src/types/social.js';
import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../src/easter-eggs/CreatorRecognition.js';

export interface AccountRecord {
  id: string;
  username: string; // Display-preserved original casing (unique normalized)
  usernameNormalized: string;
  publicHandle: string; // Without leading '@'
  publicHandleNormalized: string;
  passwordHash: string; // scrypt:<saltHex>:<hashHex>
  recoveryHash: string; // scrypt:<saltHex>:<hashHex>
  isCreator: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SessionRecord {
  tokenHash: string; // SHA-256 hex of raw opaque token
  accountId: string;
  createdAt: string;
  expiresAt: string;
}

export interface UniverseRecord {
  id: string;
  accountId: string;
  name: string;
  state: WorldState;
  createdAt: string;
  updatedAt: string;
}

export interface UmaXDatabase {
  version: number;
  creatorAccountId: string | null;
  accounts: AccountRecord[];
  sessions: SessionRecord[];
  universes: UniverseRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'umax-db.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const SCRYPT_KEYLEN = 64;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createEmptyDb(): UmaXDatabase {
  return {
    version: 1,
    creatorAccountId: null,
    accounts: [],
    sessions: [],
    universes: [],
  };
}

let cachedDb: UmaXDatabase | null = null;

export function loadDb(): UmaXDatabase {
  if (cachedDb) return cachedDb;
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    cachedDb = createEmptyDb();
    saveDb(cachedDb);
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<UmaXDatabase>;
    cachedDb = {
      version: 1,
      creatorAccountId: typeof parsed.creatorAccountId === 'string' ? parsed.creatorAccountId : null,
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      universes: Array.isArray(parsed.universes) ? parsed.universes : [],
    };
    pruneExpiredSessions(cachedDb);
    return cachedDb;
  } catch {
    cachedDb = createEmptyDb();
    return cachedDb;
  }
}

export function saveDb(db: UmaXDatabase): void {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
}

function pruneExpiredSessions(db: UmaXDatabase): void {
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
}

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(secret, salt, expected.length);
    if (expected.length !== derived.length) return false;
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateRecoveryCode(): string {
  // Human-readable 16-char code grouped like UMAX-XXXX-XXXX-XXXX
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(12);
  let raw = '';
  for (let i = 0; i < 12; i++) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  return `UMAX-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function normalizeRecoveryInput(input: string): string {
  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function sanitizeHandleInput(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .replace(/[^A-Za-z0-9_]/g, '')
    .slice(0, 24);
}

export function sanitizeUsernameInput(raw: string): string {
  return raw
    .trim()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .slice(0, 28);
}

export function toPublicUser(account: AccountRecord) {
  const db = loadDb();
  // Creator privilege is strictly derived from authoritative server state
  const authoritativeCreator = Boolean(
    account.isCreator &&
      db.creatorAccountId &&
      db.creatorAccountId === account.id &&
      normalizeIdentityToken(account.username) === CREATOR_CANONICAL_USERNAME
  );
  return {
    id: account.id,
    username: account.username,
    publicHandle: account.publicHandle,
    isCreator: authoritativeCreator,
    createdAt: account.createdAt,
  };
}

export function isAuthoritativeCreator(account: AccountRecord | null | undefined): boolean {
  if (!account) return false;
  const db = loadDb();
  return Boolean(
    account.isCreator &&
      db.creatorAccountId &&
      db.creatorAccountId === account.id &&
      normalizeIdentityToken(account.username) === CREATOR_CANONICAL_USERNAME
  );
}

export function createSessionForAccount(accountId: string): { token: string; expiresAt: string } {
  const db = loadDb();
  pruneExpiredSessions(db);
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);
  db.sessions.push({
    tokenHash: hashSessionToken(rawToken),
    accountId,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  });
  saveDb(db);
  return { token: rawToken, expiresAt: expires.toISOString() };
}

export function findAccountByToken(rawToken: string | null | undefined): AccountRecord | null {
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 16) return null;
  const db = loadDb();
  pruneExpiredSessions(db);
  const tokenHash = hashSessionToken(rawToken);
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;
  const account = db.accounts.find((a) => a.id === session.accountId);
  return account || null;
}

export function deleteSessionByToken(rawToken: string | null | undefined): void {
  if (!rawToken) return;
  const db = loadDb();
  const tokenHash = hashSessionToken(rawToken);
  const before = db.sessions.length;
  db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
  if (db.sessions.length !== before) {
    saveDb(db);
  }
}

export function deleteAllSessionsForAccount(accountId: string): void {
  const db = loadDb();
  db.sessions = db.sessions.filter((s) => s.accountId !== accountId);
  saveDb(db);
}

export interface RegisterResult {
  ok: true;
  account: AccountRecord;
  recoveryCode: string;
}

export interface RegisterError {
  ok: false;
  status: number;
  code:
    | 'INVALID_USERNAME'
    | 'INVALID_HANDLE'
    | 'INVALID_PASSWORD'
    | 'USERNAME_TAKEN'
    | 'HANDLE_TAKEN'
    | 'RESERVED_HANDLE';
  requiresConfirm?: boolean;
  error: string;
}

export function registerAccount(params: {
  username: string;
  publicHandle: string;
  password: string;
}): RegisterResult | RegisterError {
  const db = loadDb();
  const cleanUsername = sanitizeUsernameInput(params.username);
  const usernameNorm = normalizeIdentityToken(cleanUsername);

  if (!/^[A-Za-z0-9_.-]{3,28}$/.test(cleanUsername)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_USERNAME',
      error: 'Username must be 3–28 characters (letters, numbers, _, ., or -).',
    };
  }

  if (typeof params.password !== 'string' || params.password.length < 8) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PASSWORD',
      error: 'Password must be at least 8 characters long.',
    };
  }

  if (db.accounts.some((a) => a.usernameNormalized === usernameNorm)) {
    return {
      ok: false,
      status: 409,
      code: 'USERNAME_TAKEN',
      error: 'That username is already registered.',
    };
  }

  // First legitimate account registered with username 'sahnenmann' becomes the exclusive creator!
  const isClaimingCreatorAccount =
    !db.creatorAccountId && usernameNorm === CREATOR_CANONICAL_USERNAME;

  let cleanHandle = sanitizeHandleInput(params.publicHandle);
  if (!cleanHandle) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_HANDLE',
      error: 'Please enter a public handle (3–24 letters, numbers, or underscores).',
    };
  }
  if (cleanHandle.length < 3) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_HANDLE',
      error: 'Public handle must be at least 3 characters long.',
    };
  }

  // Enforce reserved creator handle (@sahnemann) + anti-bypass variations strictly on the server
  if (!isClaimingCreatorAccount && isReservedCreatorHandle(cleanHandle)) {
    return {
      ok: false,
      status: 403,
      code: 'RESERVED_HANDLE',
      requiresConfirm: true,
      error: `Are you sure? The handle @${CREATOR_CANONICAL_HANDLE} (and close lookalike spellings) is reserved exclusively for the verified UmaX creator account.`,
    };
  }

  // Also prevent non-creators from imitating the creator username as their handle
  if (
    !isClaimingCreatorAccount &&
    normalizeIdentityToken(cleanHandle) === CREATOR_CANONICAL_USERNAME
  ) {
    return {
      ok: false,
      status: 403,
      code: 'RESERVED_HANDLE',
      requiresConfirm: true,
      error: `Are you sure? That handle resembles the reserved identity of the verified UmaX creator account (@${CREATOR_CANONICAL_HANDLE}).`,
    };
  }

  // For the legitimate creator account claiming for the first time, lock their exclusive public handle
  if (isClaimingCreatorAccount && isReservedCreatorHandle(cleanHandle)) {
    cleanHandle = CREATOR_CANONICAL_HANDLE;
  }

  const handleNorm = normalizeIdentityToken(cleanHandle);
  if (db.accounts.some((a) => a.publicHandleNormalized === handleNorm)) {
    return {
      ok: false,
      status: 409,
      code: 'HANDLE_TAKEN',
      error: `The handle @${cleanHandle} is already taken. Please pick another.`,
    };
  }

  const now = new Date().toISOString();
  const recoveryCode = generateRecoveryCode();
  const account: AccountRecord = {
    id: `acc_${crypto.randomBytes(12).toString('hex')}`,
    username: isClaimingCreatorAccount ? CREATOR_CANONICAL_USERNAME : cleanUsername,
    usernameNormalized: usernameNorm,
    publicHandle: cleanHandle,
    publicHandleNormalized: handleNorm,
    passwordHash: hashSecret(params.password),
    recoveryHash: hashSecret(normalizeRecoveryInput(recoveryCode)),
    isCreator: isClaimingCreatorAccount,
    createdAt: now,
    updatedAt: now,
  };

  db.accounts.push(account);
  if (isClaimingCreatorAccount) {
    db.creatorAccountId = account.id;
  }
  saveDb(db);

  return { ok: true, account, recoveryCode };
}

export function authenticateAccount(username: string, password: string): AccountRecord | null {
  const db = loadDb();
  const usernameNorm = normalizeIdentityToken(sanitizeUsernameInput(username));
  const account = db.accounts.find((a) => a.usernameNormalized === usernameNorm);
  if (!account) return null;
  if (!verifySecret(password, account.passwordHash)) return null;
  return account;
}

export function recoverAccountPassword(params: {
  username: string;
  recoveryCode: string;
  newPassword: string;
}): { ok: true; account: AccountRecord; nextRecoveryCode: string } | { ok: false; status: number; error: string } {
  const db = loadDb();
  const usernameNorm = normalizeIdentityToken(sanitizeUsernameInput(params.username));
  if (typeof params.newPassword !== 'string' || params.newPassword.length < 8) {
    return { ok: false, status: 400, error: 'New password must be at least 8 characters long.' };
  }
  const account = db.accounts.find((a) => a.usernameNormalized === usernameNorm);
  if (!account) {
    return { ok: false, status: 401, error: 'Invalid username or recovery code.' };
  }
  const normalizedCode = normalizeRecoveryInput(params.recoveryCode || '');
  if (!normalizedCode || !verifySecret(normalizedCode, account.recoveryHash)) {
    return { ok: false, status: 401, error: 'Invalid username or recovery code.' };
  }
  const nextRecoveryCode = generateRecoveryCode();
  account.passwordHash = hashSecret(params.newPassword);
  account.recoveryHash = hashSecret(normalizeRecoveryInput(nextRecoveryCode));
  account.updatedAt = new Date().toISOString();
  // Revoke all old sessions after password reset
  db.sessions = db.sessions.filter((s) => s.accountId !== account.id);
  saveDb(db);
  return { ok: true, account, nextRecoveryCode };
}

export function sanitizeUniverseHandle(
  account: AccountRecord,
  requestedHandle: string
): { ok: true; handle: string } | { ok: false; code: 'RESERVED_HANDLE'; error: string } {
  const clean = sanitizeHandleInput(requestedHandle) || account.publicHandle;
  const creator = isAuthoritativeCreator(account);
  if (
    !creator &&
    (isReservedCreatorHandle(clean) ||
      normalizeIdentityToken(clean) === CREATOR_CANONICAL_USERNAME)
  ) {
    return {
      ok: false,
      code: 'RESERVED_HANDLE',
      error: `Are you sure? The handle @${CREATOR_CANONICAL_HANDLE} is reserved exclusively for the verified UmaX creator account.`,
    };
  }
  return { ok: true, handle: clean };
}

export function toUniverseSummary(u: UniverseRecord) {
  const st = u.state;
  const bondCount = Object.values(st.relations || {}).filter(
    (r) => (r.affinity ?? 0) !== 0 || r.following || r.followsUser || r.knowsCreator
  ).length;
  return {
    id: u.id,
    name: u.name,
    dayNumber: st.dayNumber || 1,
    starterCharId: st.starterCharId,
    postCount: Array.isArray(st.posts) ? st.posts.length : 0,
    dmThreadCount: Object.values(st.dms || {}).filter((arr) => arr.length > 0).length,
    bondCount,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}

export function listUniversesForAccount(accountId: string): UniverseRecord[] {
  const db = loadDb();
  return db.universes
    .filter((u) => u.accountId === accountId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getUniverseForAccount(accountId: string, universeId: string): UniverseRecord | null {
  const db = loadDb();
  const u = db.universes.find((rec) => rec.id === universeId && rec.accountId === accountId);
  return u || null;
}

export function createUniverseForAccount(
  account: AccountRecord,
  name: string,
  state: WorldState
): UniverseRecord {
  const db = loadDb();
  const now = new Date().toISOString();
  const cleanName = (name || 'New Universe').trim().slice(0, 48) || 'New Universe';
  const rec: UniverseRecord = {
    id: `uni_${crypto.randomBytes(8).toString('hex')}`,
    accountId: account.id,
    name: cleanName,
    state,
    createdAt: now,
    updatedAt: now,
  };
  db.universes.push(rec);
  saveDb(db);
  return rec;
}

export function updateUniverseForAccount(
  account: AccountRecord,
  universeId: string,
  patch: { name?: string; state?: WorldState }
): UniverseRecord | null {
  const db = loadDb();
  const rec = db.universes.find((u) => u.id === universeId && u.accountId === account.id);
  if (!rec) return null;
  if (typeof patch.name === 'string') {
    const clean = patch.name.trim().slice(0, 48);
    if (clean) rec.name = clean;
  }
  if (patch.state && typeof patch.state === 'object') {
    rec.state = patch.state;
  }
  rec.updatedAt = new Date().toISOString();
  saveDb(db);
  return rec;
}

export function deleteUniverseForAccount(accountId: string, universeId: string): boolean {
  const db = loadDb();
  const idx = db.universes.findIndex((u) => u.id === universeId && u.accountId === accountId);
  if (idx === -1) return false;
  db.universes.splice(idx, 1);
  saveDb(db);
  return true;
}
