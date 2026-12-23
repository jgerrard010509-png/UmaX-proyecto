import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { GlobalPersonaTemplate, UserPersona, WorldState } from '../src/types/social.js';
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
  legacyPersonasMigrated?: boolean;
  dismissedPersonaKeys?: string[]; // Canonical keys of deleted Global Persona templates so migrations never resurrect them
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

export interface GlobalPersonaRecord {
  id: string;
  accountId: string;
  label: string;
  displayName: string;
  handle: string;
  role: string;
  bio: string;
  description: string; // Private AI-only description — strictly preserved & never auto-revealed
  avatarUrl: string;
  bannerUrl?: string;
  avatarColor: string;
  sourceKey?: string; // Deduplication key for idempotent migration from legacy universes
  createdAt: string;
  updatedAt: string;
}

export interface UmaXDatabase {
  version: number;
  creatorAccountId: string | null;
  accounts: AccountRecord[];
  sessions: SessionRecord[];
  universes: UniverseRecord[];
  personas: GlobalPersonaRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const DB_FILE = path.join(DATA_DIR, 'umax-db.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const SCRYPT_KEYLEN = 64;
const MAX_ROLLING_BACKUPS = 10;
const AUTO_BACKUP_INTERVAL_MS = 1000 * 60 * 5; // Every 5 minutes max on active writes
const CURRENT_DB_VERSION = 4;

let lastAutoBackupAt = 0;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

function createBackupSnapshot(reason: string): string | null {
  try {
    ensureDataDir();
    if (!fs.existsSync(DB_FILE)) return null;
    const safeReason = reason.replace(/[^a-z0-9_-]/gi, '-').slice(0, 32);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(BACKUP_DIR, `umax-db-${stamp}-${safeReason}.json`);
    fs.copyFileSync(DB_FILE, backupFile);
    try {
      fs.chmodSync(backupFile, 0o600);
    } catch {
      // ignore chmod failures on filesystems that disallow it
    }
    lastAutoBackupAt = Date.now();
    // Prune oldest automatic backups while keeping latest MAX_ROLLING_BACKUPS
    const entries = fs
      .readdirSync(BACKUP_DIR)
      .filter((f) => f.startsWith('umax-db-') && f.endsWith('.json') && !f.includes('-corrupt-'))
      .sort();
    while (entries.length > MAX_ROLLING_BACKUPS) {
      const oldest = entries.shift();
      if (oldest) {
        try {
          fs.unlinkSync(path.join(BACKUP_DIR, oldest));
        } catch {
          // ignore
        }
      }
    }
    return backupFile;
  } catch (err) {
    console.error('[UmaX DB] Backup creation failed:', err);
    return null;
  }
}

export function createManualBackup(reason = 'manual'): string | null {
  return createBackupSnapshot(reason);
}

function tryRestoreLatestBackup(): UmaXDatabase | null {
  try {
    ensureDataDir();
    const backups = fs
      .readdirSync(BACKUP_DIR)
      .filter((f) => f.startsWith('umax-db-') && f.endsWith('.json') && !f.includes('-corrupt-'))
      .sort()
      .reverse();
    for (const file of backups) {
      try {
        const raw = fs.readFileSync(path.join(BACKUP_DIR, file), 'utf8');
        const parsed = JSON.parse(raw) as Partial<UmaXDatabase>;
        if (parsed && Array.isArray(parsed.accounts) && Array.isArray(parsed.universes)) {
          console.warn(`[UmaX DB] Recovered database from backup: ${file}`);
          return normalizeLoadedDb(parsed);
        }
      } catch {
        continue;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function createEmptyDb(): UmaXDatabase {
  return {
    version: CURRENT_DB_VERSION,
    creatorAccountId: null,
    accounts: [],
    sessions: [],
    universes: [],
    personas: [],
  };
}

function normalizeLoadedDb(parsed: Partial<UmaXDatabase>): UmaXDatabase {
  return {
    version: Number(parsed.version) || 1,
    creatorAccountId: typeof parsed.creatorAccountId === 'string' ? parsed.creatorAccountId : null,
    accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    universes: Array.isArray(parsed.universes) ? parsed.universes : [],
    personas: Array.isArray(parsed.personas) ? parsed.personas : [],
  };
}

let cachedDb: UmaXDatabase | null = null;

function runMigrations(db: UmaXDatabase): boolean {
  let dirty = false;

  // Migration v3:
  // 1) Deduplicate Global Persona Library records (e.g., sahnenmann vs sahnemann creator aliases)
  // 2) Retroactively grant Ikuno Dictus's special recognition title where knowsCreator is already true
  if (db.version < 3) {
    createBackupSnapshot('pre-v3-migration');
    for (const account of db.accounts) {
      const deduped = deduplicateAccountPersonasInMemory(db, account);
      if (deduped > 0) dirty = true;
      if (account.legacyPersonasMigrated === undefined) {
        // Accounts that already have personas have already been migrated once;
        // prevent deleted templates from being silently resurrected on next GET /api/personas.
        const hasAny = db.personas.some((p) => p.accountId === account.id);
        if (hasAny) {
          account.legacyPersonasMigrated = true;
          dirty = true;
        }
      }
    }
    for (const uni of db.universes) {
      const ikunoRel = uni.state?.relations?.['ikuno-dictus'];
      if (ikunoRel && ikunoRel.knowsCreator) {
        const title = "The Creator's Not-So-Secret Favorite";
        if (!Array.isArray(ikunoRel.unlockedTitles)) {
          ikunoRel.unlockedTitles = [title];
          dirty = true;
        } else if (!ikunoRel.unlockedTitles.includes(title)) {
          ikunoRel.unlockedTitles.push(title);
          dirty = true;
        }
      }
    }
    db.version = 3;
    dirty = true;
  }

  // Migration v4:
  // Initialize independent Simulation Calendar epoch (2027-01-01) on any existing
  // universe that lacks `simulationStartDate`, preserving dayNumber, timeOfDayHour,
  // DMs, memories, relations, and personas intact.
  if (db.version < 4) {
    createBackupSnapshot('pre-v4-migration');
    for (const uni of db.universes) {
      if (uni.state && !/^\d{4}-\d{2}-\d{2}$/.test(String(uni.state.simulationStartDate || ''))) {
        uni.state.simulationStartDate = '2027-01-01';
        dirty = true;
      }
    }
    db.version = CURRENT_DB_VERSION;
    dirty = true;
  }

  return dirty;
}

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
    const loaded = normalizeLoadedDb(parsed);
    const beforeSessions = loaded.sessions.length;
    pruneExpiredSessions(loaded);
    const migrated = runMigrations(loaded);
    cachedDb = loaded;
    if (migrated || loaded.sessions.length !== beforeSessions) {
      saveDb(loaded);
    }
    return cachedDb;
  } catch (err) {
    // NEVER silently replace a corrupt DB file with an empty DB!
    try {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const corruptPath = path.join(BACKUP_DIR, `umax-db-corrupt-${stamp}.json`);
      fs.copyFileSync(DB_FILE, corruptPath);
      console.error(`[UmaX DB] Corrupt database backed up to ${corruptPath}`, err);
    } catch {
      // ignore backup copy error
    }
    const recovered = tryRestoreLatestBackup();
    if (recovered) {
      cachedDb = recovered;
      saveDb(recovered, { skipAutoBackup: true });
      return cachedDb;
    }
    throw new Error(
      'Database file could not be read safely and no valid backup was found. Refusing to overwrite existing data.'
    );
  }
}

export function saveDb(
  db: UmaXDatabase,
  options?: { skipAutoBackup?: boolean; backupReason?: string }
): void {
  ensureDataDir();
  if (
    !options?.skipAutoBackup &&
    fs.existsSync(DB_FILE) &&
    (options?.backupReason || Date.now() - lastAutoBackupAt >= AUTO_BACKUP_INTERVAL_MS)
  ) {
    createBackupSnapshot(options?.backupReason || 'auto');
  }
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  const payload = JSON.stringify(db, null, 2);
  const fd = fs.openSync(tmpFile, 'w', 0o600);
  try {
    fs.writeFileSync(fd, payload, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
}

export function resetDbCacheForTesting(): void {
  cachedDb = null;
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
    personaDisplayName: st.persona?.displayName || undefined,
    personaHandle: st.persona?.handle || undefined,
    personaAvatarUrl: st.persona?.avatarUrl || undefined,
    personaAvatarColor: st.persona?.avatarColor || undefined,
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

// ============================================================
// GLOBAL PERSONA LIBRARY (ACCOUNT-LEVEL, STRICT OWNERSHIP)
// ============================================================

const MAX_AVATAR_DATA_URL_LEN = 1_200_000; // ~900KB base64 safety cap
const MAX_BANNER_DATA_URL_LEN = 2_400_000; // ~1.8MB base64 safety cap

function sanitizePersonaImageUrl(raw: unknown, maxDataLen: number): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) {
    return trimmed.length <= maxDataLen ? trimmed : '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.slice(0, 1000);
  }
  return '';
}

function sanitizeAvatarColor(raw: unknown): string {
  if (typeof raw !== 'string') return '#1D9BF0';
  const trimmed = raw.trim();
  return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed : '#1D9BF0';
}

function canonicalHandleStem(handle: string, isCreatorAccount: boolean): string {
  const norm = normalizeIdentityToken(handle || '');
  if (
    isCreatorAccount &&
    (norm === CREATOR_CANONICAL_HANDLE ||
      norm === CREATOR_CANONICAL_USERNAME ||
      isReservedCreatorHandle(norm))
  ) {
    return CREATOR_CANONICAL_HANDLE;
  }
  return norm;
}

function normalizePersonaSourceKey(
  p: Pick<UserPersona, 'displayName' | 'handle'>,
  isCreatorAccount = false
): string {
  const nameKey = normalizeIdentityToken(p.displayName || '').replace(/\s+/g, ' ');
  const handleKey = canonicalHandleStem(p.handle || '', isCreatorAccount);
  return `legacy:${handleKey}:${nameKey}`;
}

function scorePersonaRichness(p: GlobalPersonaRecord, isCreatorAccount: boolean): number {
  let score = 0;
  if (p.avatarUrl) score += 4;
  if (p.bannerUrl) score += 3;
  if (p.description?.trim()) score += 3;
  if (p.bio?.trim()) score += 2;
  if (isCreatorAccount && normalizeIdentityToken(p.handle) === CREATOR_CANONICAL_HANDLE) {
    score += 5;
  }
  return score;
}

function deduplicateAccountPersonasInMemory(
  db: UmaXDatabase,
  account: AccountRecord
): number {
  if (!Array.isArray(db.personas)) return 0;
  const isCreator = Boolean(
    account.isCreator &&
      db.creatorAccountId === account.id &&
      normalizeIdentityToken(account.username) === CREATOR_CANONICAL_USERNAME
  );
  const mine = db.personas.filter((p) => p.accountId === account.id);
  const groups = new Map<string, GlobalPersonaRecord[]>();
  for (const p of mine) {
    const key = normalizePersonaSourceKey(p, isCreator);
    const list = groups.get(key) || [];
    list.push(p);
    groups.set(key, list);
  }
  const toRemove = new Set<string>();
  for (const [key, list] of groups.entries()) {
    if (list.length <= 1) {
      if (list[0] && !list[0].sourceKey) list[0].sourceKey = key;
      continue;
    }
    list.sort((a, b) => {
      const diff = scorePersonaRichness(b, isCreator) - scorePersonaRichness(a, isCreator);
      if (diff !== 0) return diff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    const keeper = list[0];
    keeper.sourceKey = key;
    for (let i = 1; i < list.length; i++) {
      toRemove.add(list[i].id);
    }
  }
  if (toRemove.size === 0) return 0;
  db.personas = db.personas.filter((p) => !toRemove.has(p.id));
  return toRemove.size;
}

export function toGlobalPersonaTemplate(rec: GlobalPersonaRecord): GlobalPersonaTemplate {
  return {
    id: rec.id,
    label: rec.label,
    displayName: rec.displayName,
    handle: rec.handle,
    role: rec.role,
    bio: rec.bio,
    description: rec.description,
    avatarUrl: rec.avatarUrl,
    bannerUrl: rec.bannerUrl || undefined,
    avatarColor: rec.avatarColor,
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
  };
}

/**
 * Produces a completely independent UserPersona snapshot for a universe.
 * Future edits or deletions of the Global Persona template NEVER mutate this copy.
 */
export function buildPersonaSnapshotFromTemplate(
  template: GlobalPersonaRecord
): UserPersona {
  return {
    displayName: template.displayName,
    handle: template.handle,
    role: template.role,
    bio: template.bio,
    description: template.description || '',
    avatarUrl: template.avatarUrl || '',
    bannerUrl: template.bannerUrl || undefined,
    avatarColor: template.avatarColor || '#1D9BF0',
    followers: 10000,
    lastFollowerDelta: 0,
    lastFollowerReason: '',
    humor: 50,
    lastHumorDelta: 0,
    lastHumorReason: '',
    aura: 50,
    lastAuraDelta: 0,
    lastAuraReason: '',
    reputationTitle: template.role || 'Rising Member',
  };
}

/**
 * Safe, idempotent migration: scans all existing universes owned by `accountId`
 * (and their legacy `state.savedPersonas`) and imports any missing configured
 * Personas into the account-level Global Persona Library without touching,
 * resetting, or modifying any universe snapshot.
 */
export function migrateLegacyPersonasForAccount(account: AccountRecord): {
  importedCount: number;
  personas: GlobalPersonaRecord[];
} {
  const db = loadDb();
  if (!Array.isArray(db.personas)) {
    db.personas = [];
  }
  const isCreator = isAuthoritativeCreator(account);
  const dedupedCount = deduplicateAccountPersonasInMemory(db, account);

  const dismissed = new Set<string>(
    Array.isArray(account.dismissedPersonaKeys) ? account.dismissedPersonaKeys : []
  );
  const existingForAccount = db.personas.filter((p) => p.accountId === account.id);
  const seenKeys = new Set<string>(dismissed);
  for (const p of existingForAccount) {
    if (p.sourceKey) seenKeys.add(p.sourceKey);
    seenKeys.add(normalizePersonaSourceKey(p, isCreator));
  }

  const candidates: Array<{ persona: UserPersona; createdAt: string }> = [];
  const accountUniverses = db.universes
    .filter((u) => u.accountId === account.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  for (const uni of accountUniverses) {
    const st = uni.state;
    if (!st) continue;
    const isConfigured =
      st.personaConfigured !== false &&
      Boolean(st.persona?.displayName?.trim()) &&
      Boolean(st.persona?.handle?.trim());
    if (isConfigured && st.persona) {
      candidates.push({ persona: st.persona, createdAt: uni.createdAt });
    }
    if (Array.isArray(st.savedPersonas)) {
      for (const sp of st.savedPersonas) {
        if (sp && sp.displayName?.trim() && sp.handle?.trim()) {
          candidates.push({ persona: sp, createdAt: uni.createdAt });
        }
      }
    }
  }

  let importedCount = 0;
  const now = new Date().toISOString();

  for (const { persona, createdAt } of candidates) {
    const handleCheck = sanitizeUniverseHandle(account, persona.handle || '');
    const safeHandle = handleCheck.ok ? handleCheck.handle : account.publicHandle;
    const displayName = String(persona.displayName || '').trim().slice(0, 32);
    if (!displayName) continue;

    // Skip generic unconfigured placeholder personas
    const lowerHandle = safeHandle.toLowerCase();
    if (
      (lowerHandle === 'trainer_riku' || lowerHandle === 'tracen_member') &&
      displayName === 'Riku'
    ) {
      continue;
    }

    const sourceKey = normalizePersonaSourceKey({ displayName, handle: safeHandle }, isCreator);
    if (seenKeys.has(sourceKey)) continue;
    seenKeys.add(sourceKey);

    const rec: GlobalPersonaRecord = {
      id: `per_${crypto.randomBytes(8).toString('hex')}`,
      accountId: account.id,
      label: displayName,
      displayName,
      handle: isCreator && isReservedCreatorHandle(safeHandle) ? CREATOR_CANONICAL_HANDLE : safeHandle,
      role: String(persona.role || 'Tracen Trainer').trim().slice(0, 40) || 'Tracen Trainer',
      bio: String(persona.bio || '').trim().slice(0, 200),
      description: String(persona.description || '').trim().slice(0, 800),
      avatarUrl: sanitizePersonaImageUrl(persona.avatarUrl, MAX_AVATAR_DATA_URL_LEN),
      bannerUrl: sanitizePersonaImageUrl(persona.bannerUrl, MAX_BANNER_DATA_URL_LEN) || undefined,
      avatarColor: sanitizeAvatarColor(persona.avatarColor),
      sourceKey,
      createdAt: createdAt || now,
      updatedAt: now,
    };
    db.personas.push(rec);
    importedCount++;
  }

  const accRef = db.accounts.find((a) => a.id === account.id);
  let flagChanged = false;
  if (accRef && !accRef.legacyPersonasMigrated) {
    accRef.legacyPersonasMigrated = true;
    flagChanged = true;
  }

  if (importedCount > 0 || dedupedCount > 0 || flagChanged) {
    saveDb(db, importedCount > 0 || dedupedCount > 0 ? { backupReason: 'persona-migrate' } : undefined);
  }

  return {
    importedCount,
    personas: db.personas
      .filter((p) => p.accountId === account.id)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
  };
}

export function listPersonasForAccount(account: AccountRecord): GlobalPersonaRecord[] {
  const db = loadDb();
  const accRef = db.accounts.find((a) => a.id === account.id) || account;
  // Run automatic legacy migration ONLY once per account so deleted templates never resurrect!
  if (!accRef.legacyPersonasMigrated) {
    return migrateLegacyPersonasForAccount(accRef).personas;
  }
  return (db.personas || [])
    .filter((p) => p.accountId === account.id)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getPersonaForAccount(
  accountId: string,
  personaId: string
): GlobalPersonaRecord | null {
  const db = loadDb();
  const found = (db.personas || []).find(
    (p) => p.id === personaId && p.accountId === accountId
  );
  return found || null;
}

export interface PersonaInputPayload {
  label?: string;
  displayName: string;
  handle: string;
  role?: string;
  bio?: string;
  description?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  avatarColor?: string;
}

export function createPersonaForAccount(
  account: AccountRecord,
  input: PersonaInputPayload
):
  | { ok: true; persona: GlobalPersonaRecord }
  | { ok: false; status: number; code?: string; requiresConfirm?: boolean; error: string } {
  const displayName = String(input.displayName || '').trim().slice(0, 32);
  if (!displayName) {
    return { ok: false, status: 400, error: 'Display name is required.' };
  }
  const rawHandle = String(input.handle || '').trim();
  const handleCheck = sanitizeUniverseHandle(account, rawHandle || account.publicHandle);
  if (!handleCheck.ok) {
    return {
      ok: false,
      status: 403,
      code: handleCheck.code,
      requiresConfirm: true,
      error: handleCheck.error,
    };
  }
  const db = loadDb();
  if (!Array.isArray(db.personas)) db.personas = [];
  const isCreator = isAuthoritativeCreator(account);
  const canonicalKey = normalizePersonaSourceKey(
    { displayName, handle: handleCheck.handle },
    isCreator
  );
  // Prevent accidental duplicate creation (stable unique Persona templates per displayName+handle)
  const existingDuplicate = db.personas.find(
    (p) =>
      p.accountId === account.id &&
      normalizePersonaSourceKey(p, isCreator) === canonicalKey
  );
  if (existingDuplicate) {
    return {
      ok: false,
      status: 409,
      code: 'DUPLICATE_PERSONA',
      error: `A saved persona named "${existingDuplicate.displayName}" (@${existingDuplicate.handle}) already exists in your library.`,
    };
  }
  // If user intentionally re-creates a previously deleted persona, clear it from dismissedPersonaKeys
  const accRef = db.accounts.find((a) => a.id === account.id);
  if (accRef && Array.isArray(accRef.dismissedPersonaKeys)) {
    accRef.dismissedPersonaKeys = accRef.dismissedPersonaKeys.filter((k) => k !== canonicalKey);
  }
  const now = new Date().toISOString();
  const label = String(input.label || displayName).trim().slice(0, 40) || displayName;
  const rec: GlobalPersonaRecord = {
    id: `per_${crypto.randomBytes(8).toString('hex')}`,
    accountId: account.id,
    label,
    displayName,
    handle: handleCheck.handle,
    role: String(input.role || 'Tracen Trainer').trim().slice(0, 40) || 'Tracen Trainer',
    bio: String(input.bio || '').trim().slice(0, 200),
    description: String(input.description || '').trim().slice(0, 800),
    avatarUrl: sanitizePersonaImageUrl(input.avatarUrl, MAX_AVATAR_DATA_URL_LEN),
    bannerUrl: sanitizePersonaImageUrl(input.bannerUrl, MAX_BANNER_DATA_URL_LEN) || undefined,
    avatarColor: sanitizeAvatarColor(input.avatarColor),
    sourceKey: canonicalKey,
    createdAt: now,
    updatedAt: now,
  };
  db.personas.push(rec);
  saveDb(db);
  return { ok: true, persona: rec };
}

export function updatePersonaForAccount(
  account: AccountRecord,
  personaId: string,
  patch: Partial<PersonaInputPayload>
):
  | { ok: true; persona: GlobalPersonaRecord }
  | { ok: false; status: number; code?: string; requiresConfirm?: boolean; error: string } {
  const db = loadDb();
  if (!Array.isArray(db.personas)) db.personas = [];
  const rec = db.personas.find((p) => p.id === personaId && p.accountId === account.id);
  if (!rec) {
    return { ok: false, status: 404, error: 'Saved persona not found.' };
  }
  if (typeof patch.handle === 'string' && patch.handle.trim()) {
    const handleCheck = sanitizeUniverseHandle(account, patch.handle);
    if (!handleCheck.ok) {
      return {
        ok: false,
        status: 403,
        code: handleCheck.code,
        requiresConfirm: true,
        error: handleCheck.error,
      };
    }
    rec.handle = handleCheck.handle;
  }
  if (typeof patch.displayName === 'string') {
    const cleanName = patch.displayName.trim().slice(0, 32);
    if (!cleanName) return { ok: false, status: 400, error: 'Display name cannot be empty.' };
    rec.displayName = cleanName;
  }
  if (typeof patch.label === 'string') {
    const cleanLabel = patch.label.trim().slice(0, 40);
    rec.label = cleanLabel || rec.displayName;
  }
  if (typeof patch.role === 'string') {
    rec.role = patch.role.trim().slice(0, 40) || 'Tracen Trainer';
  }
  if (typeof patch.bio === 'string') {
    rec.bio = patch.bio.trim().slice(0, 200);
  }
  if (typeof patch.description === 'string') {
    rec.description = patch.description.trim().slice(0, 800);
  }
  if (patch.avatarUrl !== undefined) {
    rec.avatarUrl = sanitizePersonaImageUrl(patch.avatarUrl, MAX_AVATAR_DATA_URL_LEN);
  }
  if (patch.bannerUrl !== undefined) {
    rec.bannerUrl = sanitizePersonaImageUrl(patch.bannerUrl, MAX_BANNER_DATA_URL_LEN) || undefined;
  }
  if (patch.avatarColor !== undefined) {
    rec.avatarColor = sanitizeAvatarColor(patch.avatarColor);
  }
  rec.sourceKey = normalizePersonaSourceKey(rec, isAuthoritativeCreator(account));
  rec.updatedAt = new Date().toISOString();
  saveDb(db);
  return { ok: true, persona: rec };
}

export function deletePersonaForAccount(accountId: string, personaId: string): boolean {
  const db = loadDb();
  if (!Array.isArray(db.personas)) return false;
  const idx = db.personas.findIndex(
    (p) => p.id === personaId && p.accountId === accountId
  );
  if (idx === -1) return false;
  const [removed] = db.personas.splice(idx, 1);
  // Record canonical key(s) in dismissedPersonaKeys so migrations never resurrect deleted personas!
  const acc = db.accounts.find((a) => a.id === accountId);
  if (acc && removed) {
    const isCreator = Boolean(
      acc.isCreator &&
        db.creatorAccountId === acc.id &&
        normalizeIdentityToken(acc.username) === CREATOR_CANONICAL_USERNAME
    );
    const keys = new Set<string>(Array.isArray(acc.dismissedPersonaKeys) ? acc.dismissedPersonaKeys : []);
    if (removed.sourceKey) keys.add(removed.sourceKey);
    keys.add(normalizePersonaSourceKey(removed, isCreator));
    keys.add(`legacy:${normalizeIdentityToken(removed.handle)}:${normalizeIdentityToken(removed.displayName)}`);
    acc.dismissedPersonaKeys = Array.from(keys);
  }
  saveDb(db, { backupReason: 'persona-delete' });
  return true;
}

