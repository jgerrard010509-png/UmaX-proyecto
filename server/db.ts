import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  BackupUniverseActionPreview,
  CharacterRelation,
  DirectMessage,
  GlobalPersonaTemplate,
  GroupChat,
  GroupChatMessage,
  PortableBackupBundle,
  PortableBackupPreviewResult,
  PortableBackupSummary,
  PersonaVerificationState,
  UserPersona,
  WorldState,
} from '../src/types/social.js';
import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  LEGACY_CREATOR_HANDLES,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../src/easter-eggs/CreatorRecognition.js';
import {
  DEFAULT_BLUE_VERIFICATION_THRESHOLD,
  isCanonicalCreatorPersonaHandle,
} from '../src/utils/verification.js';
import { mergeAutoTextPersistedStates } from '../src/utils/autoTexts.js';
import {
  deduplicateSavedPersonasList,
  deleteSavedPersonaFromWorldState,
  normalizePersonaHandleKey,
} from '../src/utils/personaManagement.js';
import {
  listAccountUploadsForBackup,
  restoreAccountUploadFromBackup,
  validateBackupAttachmentItem,
  type ValidatedBackupAttachment,
} from './attachments.js';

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
  revision: number;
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
  verification?: PersonaVerificationState;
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

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const SCRYPT_KEYLEN = 64;
const MAX_ROLLING_BACKUPS = 20;
const AUTO_BACKUP_INTERVAL_MS = 1000 * 60 * 5; // Every 5 minutes max on active writes
const CURRENT_DB_VERSION = 7;

let lastAutoBackupAt = 0;
let cachedDb: UmaXDatabase | null = null;
let cachedDbPath = '';
let cachedDbMtimeMs = -1;
let cachedDbIno = -1;
let cachedDbSize = -1;
let hadPersistedDataForPath = '';
let dbLockChain: Promise<void> = Promise.resolve();
let inProcessLockDepth = 0;

function getDataDir(): string {
  const override = process.env.UMAX_DATA_DIR?.trim();
  return override ? path.resolve(override) : path.resolve(process.cwd(), 'data');
}

function getBackupDir(): string {
  return path.join(getDataDir(), 'backups');
}

function getDbFile(): string {
  return path.join(getDataDir(), 'umax-db.json');
}

function getDbLockFile(): string {
  return path.join(getDataDir(), '.umax-db.lock');
}

function isPidAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    // EPERM means process exists under another UID; ESRCH means dead.
    return code === 'EPERM';
  }
}

async function acquireInterProcessLock(timeoutMs = 6000): Promise<string> {
  ensureDataDir();
  const lockFile = getDbLockFile();
  const token = `${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  const deadline = Date.now() + timeoutMs;

  while (true) {
    try {
      const fd = fs.openSync(lockFile, 'wx', 0o600);
      try {
        fs.writeFileSync(
          fd,
          JSON.stringify({ pid: process.pid, token, acquiredAt: Date.now() }),
          'utf8'
        );
      } finally {
        fs.closeSync(fd);
      }
      return token;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code !== 'EEXIST') throw err;

      // Reclaim lock only if owning PID is dead or lock exceeded 15s stale lease
      try {
        const raw = fs.readFileSync(lockFile, 'utf8');
        const info = JSON.parse(raw) as { pid?: number; acquiredAt?: number };
        const ageMs = Date.now() - Number(info.acquiredAt || 0);
        const deadOwner = typeof info.pid === 'number' && !isPidAlive(info.pid);
        if (deadOwner || ageMs > 15_000) {
          fs.unlinkSync(lockFile);
          continue;
        }
      } catch {
        // Lock file may be mid-write or just released; check age via stat
        try {
          const st = fs.statSync(lockFile);
          if (Date.now() - st.mtimeMs > 15_000) {
            fs.unlinkSync(lockFile);
            continue;
          }
        } catch {
          continue;
        }
      }

      if (Date.now() >= deadline) {
        throw new Error('Timed out waiting for local database file lock.');
      }
      await new Promise((r) => setTimeout(r, 12 + Math.floor(Math.random() * 14)));
    }
  }
}

function releaseInterProcessLock(expectedToken: string): void {
  const lockFile = getDbLockFile();
  try {
    const raw = fs.readFileSync(lockFile, 'utf8');
    const info = JSON.parse(raw) as { token?: string };
    if (info.token === expectedToken) {
      fs.unlinkSync(lockFile);
    }
  } catch {
    // Ignore if already removed or unreadable
  }
}

/**
 * Serializes all database operations:
 *  1) Within one Node.js process via an async mutex chain (`dbLockChain`).
 *  2) Across multiple Node.js processes sharing the same local filesystem via an
 *     atomic `O_CREAT | O_EXCL` lockfile (`.umax-db.lock`).
 *
 * NOTE: File-based locking protects processes on the SAME local filesystem. It does
 * not coordinate writes across separate horizontally scaled containers with isolated
 * ephemeral disks (which require an external shared database).
 */
export async function withDbLock<T>(fn: () => Promise<T> | T): Promise<T> {
  const previous = dbLockChain;
  let releaseChain!: () => void;
  dbLockChain = new Promise<void>((resolve) => {
    releaseChain = resolve;
  });
  await previous;
  let lockToken: string | null = null;
  try {
    if (inProcessLockDepth === 0) {
      lockToken = await acquireInterProcessLock();
    }
    inProcessLockDepth++;
    return await fn();
  } finally {
    inProcessLockDepth = Math.max(0, inProcessLockDepth - 1);
    if (lockToken !== null && inProcessLockDepth === 0) {
      releaseInterProcessLock(lockToken);
    }
    releaseChain();
  }
}

function ensureDataDir(): void {
  const dataDir = getDataDir();
  const backupDir = getBackupDir();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
}

function verifyParsedDbObject(parsed: unknown): parsed is Partial<UmaXDatabase> {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
  const obj = parsed as Partial<UmaXDatabase>;
  if (!Array.isArray(obj.accounts) || !Array.isArray(obj.universes)) return false;
  for (const acc of obj.accounts) {
    if (!acc || typeof acc.id !== 'string' || typeof acc.usernameNormalized !== 'string') {
      return false;
    }
  }
  for (const uni of obj.universes) {
    if (!uni || typeof uni.id !== 'string' || typeof uni.accountId !== 'string') {
      return false;
    }
  }
  return true;
}

function verifyDbFileIntegrity(filePath: string): UmaXDatabase | null {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw || raw.trim().length < 2) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!verifyParsedDbObject(parsed)) return null;
    return normalizeLoadedDb(parsed);
  } catch {
    return null;
  }
}

function createBackupSnapshot(reason: string): string | null {
  try {
    ensureDataDir();
    const dbFile = getDbFile();
    const backupDir = getBackupDir();
    if (!fs.existsSync(dbFile)) return null;
    // Never snapshot corrupt source files as good backups
    const sourceCheck = verifyDbFileIntegrity(dbFile);
    if (!sourceCheck) return null;
    if (reason === 'auto' && sourceCheck.accounts.length === 0 && sourceCheck.universes.length === 0) {
      return null;
    }

    const safeReason = reason.replace(/[^a-z0-9_-]/gi, '-').slice(0, 32) || 'auto';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `umax-db-${stamp}-${safeReason}.json`);
    const tmpBackup = `${backupFile}.${process.pid}.${crypto.randomBytes(3).toString('hex')}.tmp`;
    fs.copyFileSync(dbFile, tmpBackup);
    const verified = verifyDbFileIntegrity(tmpBackup);
    if (!verified) {
      try {
        fs.unlinkSync(tmpBackup);
      } catch {
        // ignore
      }
      return null;
    }
    fs.renameSync(tmpBackup, backupFile);
    try {
      fs.chmodSync(backupFile, 0o600);
    } catch {
      // ignore chmod failures on filesystems that disallow it
    }
    lastAutoBackupAt = Date.now();

    // Only prune older `-auto.json` rolling backups after verifying the new backup,
    // and NEVER delete protected pre-migration / pre-restore / pre-destructive / manual backups.
    const autoEntries = fs
      .readdirSync(backupDir)
      .filter((f) => f.startsWith('umax-db-') && f.endsWith('-auto.json'))
      .sort();
    while (autoEntries.length > MAX_ROLLING_BACKUPS) {
      const oldest = autoEntries.shift();
      if (oldest) {
        try {
          fs.unlinkSync(path.join(backupDir, oldest));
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

function tryRestoreLatestBackup(preferNonEmpty = true): UmaXDatabase | null {
  try {
    ensureDataDir();
    const backupDir = getBackupDir();
    const backups = fs
      .readdirSync(backupDir)
      .filter((f) => f.startsWith('umax-db-') && f.endsWith('.json') && !f.startsWith('umax-db-corrupt-'))
      .sort()
      .reverse();

    let emptyFallback: UmaXDatabase | null = null;
    for (const file of backups) {
      const verified = verifyDbFileIntegrity(path.join(backupDir, file));
      if (!verified) continue;
      if (!preferNonEmpty || verified.accounts.length > 0 || verified.universes.length > 0) {
        console.warn(`[UmaX DB] Recovered database from verified backup: ${file}`);
        return verified;
      }
      if (!emptyFallback) emptyFallback = verified;
    }
    if (emptyFallback) {
      console.warn('[UmaX DB] Recovered database from empty fallback backup.');
    }
    return emptyFallback;
  } catch {
    return null;
  }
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
  const universes = Array.isArray(parsed.universes)
    ? parsed.universes.map((u) => ({
        ...u,
        revision: Number((u as Partial<UniverseRecord>).revision) || 1,
      }))
    : [];
  return {
    version: Number(parsed.version) || 1,
    creatorAccountId: typeof parsed.creatorAccountId === 'string' ? parsed.creatorAccountId : null,
    accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    universes,
    personas: Array.isArray(parsed.personas) ? parsed.personas : [],
  };
}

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
    db.version = 4;
    dirty = true;
  }

  // Migration v5:
  // Initialize monotonic `revision` on all universes for anti-stale-overwrite protection
  // without altering names, DMs, Bond, memories, or creator state.
  if (db.version < 5) {
    createBackupSnapshot('pre-v5-migration');
    for (const uni of db.universes) {
      if (typeof uni.revision !== 'number' || !Number.isFinite(uni.revision) || uni.revision < 1) {
        uni.revision = 1;
        dirty = true;
      }
    }
    db.version = 5;
    dirty = true;
  }

  // Migration v6:
  // Official Creator Handle Correction (`@sahnemann` -> `@sahnenmann`).
  // Strictly updates ONLY the authoritative creator account's legacy misspelled handle
  // (plus matching owned creator persona handles) in-place, preserving account ID,
  // password/recovery hashes, sessions, universes, DMs, Bond, memories, titles, and
  // every secondary persona (e.g., `@chud`) untouched.
  if (db.version < 6) {
    const legacySet = new Set<string>(LEGACY_CREATOR_HANDLES.map((h) => h.toLowerCase()));
    const creatorAcc = db.accounts.find(
      (a) =>
        a.isCreator &&
        db.creatorAccountId &&
        a.id === db.creatorAccountId &&
        normalizeIdentityToken(a.username) === CREATOR_CANONICAL_USERNAME
    );
    if (creatorAcc) {
      const needsAccUpdate = legacySet.has(normalizeIdentityToken(creatorAcc.publicHandle));
      const matchingUnis = db.universes.filter((u) => u.accountId === creatorAcc.id);
      const matchingPersonas = (db.personas || []).filter((p) => p.accountId === creatorAcc.id);
      const needsAnyPersonaOrUniUpdate =
        matchingUnis.some(
          (u) =>
            (u.state?.persona?.handle &&
              legacySet.has(normalizeIdentityToken(u.state.persona.handle))) ||
            (Array.isArray(u.state?.savedPersonas) &&
              u.state.savedPersonas.some(
                (sp) => sp?.handle && legacySet.has(normalizeIdentityToken(sp.handle))
              ))
        ) ||
        matchingPersonas.some((p) => legacySet.has(normalizeIdentityToken(p.handle)));

      if (needsAccUpdate || needsAnyPersonaOrUniUpdate) {
        createBackupSnapshot('pre-v6-creator-handle-migration');
      }

      if (needsAccUpdate) {
        creatorAcc.publicHandle = CREATOR_CANONICAL_HANDLE;
        creatorAcc.publicHandleNormalized = CREATOR_CANONICAL_HANDLE;
        creatorAcc.updatedAt = new Date().toISOString();
      }
      for (const uni of matchingUnis) {
        if (
          uni.state?.persona?.handle &&
          legacySet.has(normalizeIdentityToken(uni.state.persona.handle))
        ) {
          uni.state.persona.handle = CREATOR_CANONICAL_HANDLE;
        }
        if (Array.isArray(uni.state?.savedPersonas)) {
          for (const sp of uni.state.savedPersonas) {
            if (sp?.handle && legacySet.has(normalizeIdentityToken(sp.handle))) {
              sp.handle = CREATOR_CANONICAL_HANDLE;
            }
          }
        }
      }
      for (const tpl of matchingPersonas) {
        if (legacySet.has(normalizeIdentityToken(tpl.handle))) {
          tpl.handle = CREATOR_CANONICAL_HANDLE;
          tpl.sourceKey = normalizePersonaSourceKey(tpl, true);
          tpl.updatedAt = new Date().toISOString();
        }
      }
    }
    db.version = 6;
    dirty = true;
  }

  // Migration v7:
  // Re-check any stale legacy creator handle (`sahnemann`) that may have been re-saved
  // by an already-open tab before restart, and deduplicate universe `savedPersonas`
  // entries by normalized handle (keeping the richest copy, preserving secondary
  // personas like `@chudmaxxer636`, DMs, Bond, memories, and titles completely intact).
  if (db.version < 7) {
    const legacySet = new Set<string>(LEGACY_CREATOR_HANDLES.map((h) => h.toLowerCase()));
    const creatorAcc = db.accounts.find(
      (a) =>
        a.isCreator &&
        db.creatorAccountId &&
        a.id === db.creatorAccountId &&
        normalizeIdentityToken(a.username) === CREATOR_CANONICAL_USERNAME
    );
    const scoreSavedPersona = (p: UserPersona) =>
      (p.avatarUrl ? 4 : 0) +
      (p.bannerUrl ? 3 : 0) +
      (p.description?.trim() ? 3 : 0) +
      (p.bio?.trim() ? 2 : 0);

    let needsBackup = false;
    for (const uni of db.universes) {
      const isCreatorUni = Boolean(creatorAcc && uni.accountId === creatorAcc.id);
      if (
        isCreatorUni &&
        uni.state?.persona?.handle &&
        legacySet.has(normalizeIdentityToken(uni.state.persona.handle))
      ) {
        needsBackup = true;
      }
      if (Array.isArray(uni.state?.savedPersonas)) {
        const seen = new Set<string>();
        for (const sp of uni.state.savedPersonas) {
          if (!sp?.handle) continue;
          const rawNorm = normalizeIdentityToken(sp.handle);
          if (isCreatorUni && legacySet.has(rawNorm)) needsBackup = true;
          const k = isCreatorUni && legacySet.has(rawNorm) ? CREATOR_CANONICAL_HANDLE : rawNorm;
          if (seen.has(k)) needsBackup = true;
          seen.add(k);
        }
      }
    }

    if (needsBackup) {
      createBackupSnapshot('pre-v7-persona-dedupe');
    }

    for (const uni of db.universes) {
      const isCreatorUni = Boolean(creatorAcc && uni.accountId === creatorAcc.id);
      if (
        isCreatorUni &&
        uni.state?.persona?.handle &&
        legacySet.has(normalizeIdentityToken(uni.state.persona.handle))
      ) {
        uni.state.persona.handle = CREATOR_CANONICAL_HANDLE;
      }
      if (Array.isArray(uni.state?.savedPersonas)) {
        const byHandle = new Map<string, UserPersona>();
        for (const sp of uni.state.savedPersonas) {
          if (!sp?.handle) continue;
          const norm = normalizeIdentityToken(sp.handle);
          const nextHandle =
            isCreatorUni && legacySet.has(norm) ? CREATOR_CANONICAL_HANDLE : sp.handle;
          const normalizedEntry = nextHandle !== sp.handle ? { ...sp, handle: nextHandle } : sp;
          const key = normalizeIdentityToken(normalizedEntry.handle);
          const existing = byHandle.get(key);
          if (!existing || scoreSavedPersona(normalizedEntry) >= scoreSavedPersona(existing)) {
            byHandle.set(key, normalizedEntry);
          }
        }
        uni.state.savedPersonas = Array.from(byHandle.values());
      }
    }
    db.version = CURRENT_DB_VERSION;
    dirty = true;
  }

  return dirty;
}

export function loadDb(): UmaXDatabase {
  ensureDataDir();
  const dbFile = getDbFile();

  if (cachedDb && cachedDbPath === dbFile && fs.existsSync(dbFile)) {
    try {
      const st = fs.statSync(dbFile);
      if (
        st.mtimeMs === cachedDbMtimeMs &&
        st.ino === cachedDbIno &&
        st.size === cachedDbSize
      ) {
        return cachedDb;
      }
    } catch {
      // fall through to reload from disk
    }
  }

  let fileExists = false;
  try {
    fs.accessSync(dbFile, fs.constants.F_OK);
    fileExists = true;
  } catch (accessErr) {
    const code = (accessErr as NodeJS.ErrnoException)?.code;
    if (code && code !== 'ENOENT') {
      throw new Error(
        `Database file is inaccessible (${code}). Refusing to initialize an empty database over potential existing data.`
      );
    }
    fileExists = false;
  }

  if (!fileExists) {
    // NEVER silently wipe with an empty DB if a verified non-empty backup exists!
    const recovered = tryRestoreLatestBackup(true);
    if (recovered) {
      const beforeSessions = recovered.sessions.length;
      pruneExpiredSessions(recovered);
      const migrated = runMigrations(recovered);
      cachedDb = recovered;
      cachedDbPath = dbFile;
      if (recovered.accounts.length > 0 || recovered.universes.length > 0) {
        hadPersistedDataForPath = dbFile;
      }
      saveDb(recovered, { skipAutoBackup: true });
      if (migrated || recovered.sessions.length !== beforeSessions) {
        saveDb(recovered, { skipAutoBackup: true });
      }
      return cachedDb;
    }
    if (hadPersistedDataForPath === dbFile) {
      throw new Error(
        'Database file disappeared unexpectedly during this session and no valid backup was found. Refusing to overwrite with an empty database.'
      );
    }
    cachedDb = createEmptyDb();
    cachedDbPath = dbFile;
    saveDb(cachedDb, { skipAutoBackup: true });
    return cachedDb;
  }

  try {
    const raw = fs.readFileSync(dbFile, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!verifyParsedDbObject(parsed)) {
      throw new Error('Database JSON failed structural validation');
    }
    const loaded = normalizeLoadedDb(parsed);
    const beforeSessions = loaded.sessions.length;
    pruneExpiredSessions(loaded);
    const migrated = runMigrations(loaded);
    // Strip legacy sexualInterest key in-memory on load without forcing a disk rewrite.
    for (const u of loaded.universes) {
      stripLegacySexualInterest(u.state);
    }
    cachedDb = loaded;
    cachedDbPath = dbFile;
    if (loaded.accounts.length > 0 || loaded.universes.length > 0) {
      hadPersistedDataForPath = dbFile;
    }
    try {
      const st = fs.statSync(dbFile);
      cachedDbMtimeMs = st.mtimeMs;
      cachedDbIno = st.ino;
      cachedDbSize = st.size;
    } catch {
      cachedDbMtimeMs = -1;
      cachedDbIno = -1;
      cachedDbSize = -1;
    }
    if (migrated || loaded.sessions.length !== beforeSessions) {
      saveDb(loaded);
    }
    return cachedDb;
  } catch (err) {
    // NEVER silently replace a corrupt DB file with an empty DB!
    try {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const corruptPath = path.join(getBackupDir(), `umax-db-corrupt-${stamp}.json`);
      fs.copyFileSync(dbFile, corruptPath);
      console.error(`[UmaX DB] Corrupt database backed up to ${corruptPath}`, err);
    } catch {
      // ignore backup copy error
    }
    const recovered = tryRestoreLatestBackup(true);
    if (recovered) {
      cachedDb = recovered;
      cachedDbPath = dbFile;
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
  const dbFile = getDbFile();
  if (
    !options?.skipAutoBackup &&
    fs.existsSync(dbFile) &&
    (options?.backupReason || Date.now() - lastAutoBackupAt >= AUTO_BACKUP_INTERVAL_MS)
  ) {
    createBackupSnapshot(options?.backupReason || 'auto');
  }
  const tmpFile = `${dbFile}.${process.pid}.${Date.now()}.${crypto.randomBytes(3).toString('hex')}.tmp`;
  const payload = JSON.stringify(db, null, 2);
  const fd = fs.openSync(tmpFile, 'w', 0o600);
  try {
    fs.writeFileSync(fd, payload, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  // Verify written temp file before replacing live DB
  const verified = verifyDbFileIntegrity(tmpFile);
  if (
    !verified ||
    verified.accounts.length !== db.accounts.length ||
    verified.universes.length !== db.universes.length
  ) {
    try {
      fs.unlinkSync(tmpFile);
    } catch {
      // ignore
    }
    throw new Error('Aborted save: temporary database file failed integrity verification.');
  }
  fs.renameSync(tmpFile, dbFile);
  cachedDb = db;
  cachedDbPath = dbFile;
  if (db.accounts.length > 0 || db.universes.length > 0) {
    hadPersistedDataForPath = dbFile;
  }
  try {
    const st = fs.statSync(dbFile);
    cachedDbMtimeMs = st.mtimeMs;
    cachedDbIno = st.ino;
    cachedDbSize = st.size;
  } catch {
    cachedDbMtimeMs = -1;
    cachedDbIno = -1;
    cachedDbSize = -1;
  }
}

export function resetDbCacheForTesting(): void {
  cachedDb = null;
  cachedDbPath = '';
  cachedDbMtimeMs = -1;
  cachedDbIno = -1;
  cachedDbSize = -1;
  hadPersistedDataForPath = '';
}

export interface DbStorageStatus {
  storageMode: 'local-json';
  isPermanentCloud: boolean;
  ephemeralWarning: boolean;
  dbReady: boolean;
  accountCount: number;
  universeCount: number;
  backupCount: number;
  lastSavedAt: string | null;
}

export function getDbStorageStatus(): DbStorageStatus {
  const ephemeralWarning = Boolean(
    process.env.K_SERVICE || process.env.K_REVISION || process.env.CLOUD_RUN_TIMEOUT_SECONDS
  );
  let backupCount = 0;
  try {
    const backupDir = getBackupDir();
    if (fs.existsSync(backupDir)) {
      backupCount = fs
        .readdirSync(backupDir)
        .filter((f) => f.endsWith('.json') && !f.includes('corrupt')).length;
    }
  } catch {
    backupCount = 0;
  }
  let lastSavedAt: string | null = null;
  try {
    const dbFile = getDbFile();
    if (fs.existsSync(dbFile)) {
      lastSavedAt = fs.statSync(dbFile).mtime.toISOString();
    }
  } catch {
    lastSavedAt = null;
  }
  try {
    const db = loadDb();
    return {
      storageMode: 'local-json',
      isPermanentCloud: false,
      ephemeralWarning,
      dbReady: true,
      accountCount: db.accounts.length,
      universeCount: db.universes.length,
      backupCount,
      lastSavedAt,
    };
  } catch {
    return {
      storageMode: 'local-json',
      isPermanentCloud: false,
      ephemeralWarning,
      dbReady: false,
      accountCount: 0,
      universeCount: 0,
      backupCount,
      lastSavedAt,
    };
  }
}

export interface AccountBackupSummary {
  id: string;
  createdAt: string;
  reason: string;
  sizeBytes: number;
  universeCount: number;
  dmCount: number;
  personaCount: number;
  universeNames: string[];
  isLatest: boolean;
}

const SAFE_BACKUP_ID_RE = /^umax-db-[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}-[0-9]{2}-[0-9]{2}-[0-9]{3}Z-[a-z0-9_-]{1,32}\.json$/i;

function parseBackupMetadata(fileName: string): { createdAt: string; reason: string } {
  const m = fileName.match(
    /^umax-db-([0-9]{4}-[0-9]{2}-[0-9]{2})T([0-9]{2})-([0-9]{2})-([0-9]{2})-([0-9]{3})Z-([a-z0-9_-]+)\.json$/i
  );
  if (!m) {
    return { createdAt: new Date(0).toISOString(), reason: 'auto' };
  }
  return {
    createdAt: `${m[1]}T${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`,
    reason: m[6].toLowerCase(),
  };
}

function summarizeSnapshotForAccount(
  filePath: string,
  fileName: string,
  accountId: string,
  parsed: UmaXDatabase
): AccountBackupSummary | null {
  const ownedUniverses = parsed.universes.filter((u) => u.accountId === accountId);
  const ownedPersonas = (parsed.personas || []).filter((p) => p.accountId === accountId);
  if (ownedUniverses.length === 0 && ownedPersonas.length === 0) return null;
  let dmCount = 0;
  for (const u of ownedUniverses) {
    const dms = u.state?.dms || {};
    for (const list of Object.values(dms)) {
      if (Array.isArray(list)) dmCount += list.length;
    }
  }
  const { createdAt, reason } = parseBackupMetadata(fileName);
  let sizeBytes = 0;
  try {
    sizeBytes = fs.statSync(filePath).size;
  } catch {
    sizeBytes = 0;
  }
  return {
    id: fileName,
    createdAt,
    reason,
    sizeBytes,
    universeCount: ownedUniverses.length,
    dmCount,
    personaCount: ownedPersonas.length,
    universeNames: ownedUniverses.map((u) => u.name).slice(0, 6),
    isLatest: false,
  };
}

/**
 * Lists verified server backup snapshots containing data owned by the given
 * account. Never exposes filesystem paths or records belonging to other users.
 */
export function listAccountBackupSnapshots(account: AccountRecord): AccountBackupSummary[] {
  ensureDataDir();
  const backupDir = getBackupDir();
  if (!fs.existsSync(backupDir)) return [];
  const files = fs
    .readdirSync(backupDir)
    .filter((f) => SAFE_BACKUP_ID_RE.test(f) && !f.includes('corrupt'))
    .sort()
    .reverse()
    .slice(0, 40);

  const out: AccountBackupSummary[] = [];
  for (const fileName of files) {
    const fullPath = path.join(backupDir, fileName);
    const verified = verifyDbFileIntegrity(fullPath);
    if (!verified) continue;
    const summary = summarizeSnapshotForAccount(fullPath, fileName, account.id, verified);
    if (summary) out.push(summary);
  }
  if (out.length > 0) out[0].isLatest = true;
  return out;
}

/**
 * Creates a verified safety snapshot immediately and returns its account-scoped
 * summary (without exposing paths or other users' data).
 */
export function createAccountSafetySnapshot(
  account: AccountRecord,
  reason = 'manual'
): AccountBackupSummary | null {
  const safeReason =
    String(reason || 'manual')
      .replace(/[^a-z0-9_-]/gi, '-')
      .slice(0, 24) || 'manual';
  const createdPath = createBackupSnapshot(safeReason);
  if (!createdPath) return null;
  const fileName = path.basename(createdPath);
  const verified = verifyDbFileIntegrity(createdPath);
  if (!verified) return null;
  const summary = summarizeSnapshotForAccount(createdPath, fileName, account.id, verified);
  if (summary) summary.isLatest = true;
  return summary;
}

/**
 * Safely restores ONLY the authenticated user's own universes and personas
 * from a verified historical backup snapshot. Always writes a `pre-restore`
 * safety snapshot first and never overwrites other accounts or privileges.
 */
export function restoreAccountFromSnapshot(
  account: AccountRecord,
  backupId: string
):
  | {
      ok: true;
      restoredUniverses: number;
      restoredDms: number;
      restoredPersonas: number;
      safetySnapshotId: string | null;
      restoredFromId: string;
    }
  | { ok: false; status: number; error: string } {
  const cleanId = String(backupId || '').trim();
  if (!SAFE_BACKUP_ID_RE.test(cleanId) || cleanId.includes('..') || cleanId.includes('/') || cleanId.includes('\\')) {
    return { ok: false, status: 400, error: 'Invalid backup identifier.' };
  }
  const backupDir = getBackupDir();
  const fullPath = path.resolve(backupDir, cleanId);
  if (!fullPath.startsWith(path.resolve(backupDir) + path.sep)) {
    return { ok: false, status: 400, error: 'Invalid backup path.' };
  }
  if (!fs.existsSync(fullPath)) {
    return { ok: false, status: 404, error: 'Selected backup snapshot was not found.' };
  }

  const snapshotDb = verifyDbFileIntegrity(fullPath);
  if (!snapshotDb) {
    return { ok: false, status: 422, error: 'Selected backup snapshot failed integrity verification.' };
  }

  const snapshotUniverses = snapshotDb.universes.filter((u) => u.accountId === account.id);
  const snapshotPersonas = (snapshotDb.personas || []).filter((p) => p.accountId === account.id);
  if (snapshotUniverses.length === 0 && snapshotPersonas.length === 0) {
    return { ok: false, status: 403, error: 'You do not have permission to restore this backup.' };
  }

  // Always preserve the current state before restoring an older version
  const preRestorePath = createBackupSnapshot('pre-restore');
  const safetySnapshotId = preRestorePath ? path.basename(preRestorePath) : null;

  const liveDb = loadDb();
  const now = new Date().toISOString();
  let restoredDms = 0;

  // Replace ONLY this account's universes cleanly if snapshot contains universes,
  // or keep existing universes intact if snapshot had zero universes to avoid accidental wipe.
  if (snapshotUniverses.length > 0) {
    const otherUniverses = liveDb.universes.filter((u) => u.accountId !== account.id);
    const clonedOwned = snapshotUniverses.map((u) => {
      const clonedState = structuredClone(u.state);
      stripLegacySexualInterest(clonedState);
      const dms = clonedState?.dms || {};
      for (const list of Object.values(dms)) {
        if (Array.isArray(list)) restoredDms += list.length;
      }
      return {
        ...u,
        accountId: account.id,
        revision: (liveDb.universes.find((lu) => lu.id === u.id)?.revision ?? u.revision ?? 1) + 1,
        state: clonedState,
        updatedAt: now,
      };
    });
    liveDb.universes = [...otherUniverses, ...clonedOwned];
  }

  if (snapshotPersonas.length > 0) {
    const otherPersonas = (liveDb.personas || []).filter((p) => p.accountId !== account.id);
    const clonedPersonas = snapshotPersonas.map((p) => ({
      ...structuredClone(p),
      accountId: account.id,
      updatedAt: now,
    }));
    liveDb.personas = [...otherPersonas, ...clonedPersonas];
  }

  saveDb(liveDb, { backupReason: 'post-snapshot-restore' });

  return {
    ok: true,
    restoredUniverses: snapshotUniverses.length,
    restoredDms,
    restoredPersonas: snapshotPersonas.length,
    safetySnapshotId,
    restoredFromId: cleanId,
  };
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
    | 'DUPLICATE_ACCOUNT'
    | 'USERNAME_TAKEN'
    | 'HANDLE_TAKEN'
    | 'RESERVED_HANDLE'
    | 'CREATOR_CLAIM_REQUIRED';
  requiresConfirm?: boolean;
  error: string;
}

function verifyCreatorClaimPasscode(provided: string | undefined, expected: string): boolean {
  const actualHash = crypto.createHash('sha256').update(String(provided || ''), 'utf8').digest();
  const expectedHash = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(actualHash, expectedHash);
}

export function registerAccount(params: {
  username: string;
  publicHandle: string;
  password: string;
  creatorClaimCode?: string;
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
      code: 'DUPLICATE_ACCOUNT',
      error:
        usernameNorm === CREATOR_CANONICAL_USERNAME
          ? 'The creator account "sahnenmann" is already registered. Please sign in or use Recover instead of creating a duplicate.'
          : 'An account with that username already exists. Please sign in instead.',
    };
  }

  // First legitimate account registered with username 'sahnenmann' becomes the exclusive creator.
  // When CREATOR_CLAIM_PASSCODE is configured on the server, require it so nobody else can claim
  // the creator account after a fresh deployment or container reset.
  const isClaimingCreatorAccount =
    !db.creatorAccountId && usernameNorm === CREATOR_CANONICAL_USERNAME;
  if (db.creatorAccountId && usernameNorm === CREATOR_CANONICAL_USERNAME) {
    return {
      ok: false,
      status: 409,
      code: 'DUPLICATE_ACCOUNT',
      error: 'The reserved creator account is already registered.',
    };
  }
  const configuredClaimPasscode = (process.env.CREATOR_CLAIM_PASSCODE || '').trim();
  if (isClaimingCreatorAccount && configuredClaimPasscode) {
    if (!verifyCreatorClaimPasscode(params.creatorClaimCode, configuredClaimPasscode)) {
      return {
        ok: false,
        status: 403,
        code: 'CREATOR_CLAIM_REQUIRED',
        error:
          'A valid creator claim passcode is required to register the reserved creator account.',
      };
    }
  }
  if (!isClaimingCreatorAccount && isReservedCreatorHandle(cleanUsername)) {
    return {
      ok: false,
      status: 403,
      code: 'RESERVED_HANDLE',
      requiresConfirm: true,
      error: `That username resembles the reserved identity of the verified UmaX creator account (${CREATOR_CANONICAL_USERNAME} / @${CREATOR_CANONICAL_HANDLE}).`,
    };
  }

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

  // Enforce reserved creator handle (@sahnenmann + legacy @sahnemann) + anti-bypass variations strictly on the server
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
    revision: u.revision || 1,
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
  const nextState = structuredClone(state);
  stripLegacySexualInterest(nextState);
  if (typeof nextState.autoDmsEnabled !== 'boolean') {
    nextState.autoDmsEnabled = false;
  }
  if (nextState.world) {
    nextState.world.name = cleanName;
  }
  const rec: UniverseRecord = {
    id: `uni_${crypto.randomBytes(8).toString('hex')}`,
    accountId: account.id,
    name: cleanName,
    revision: 1,
    state: nextState,
    createdAt: now,
    updatedAt: now,
  };
  db.universes.push(rec);
  saveDb(db);
  return rec;
}

function mergeMessagesChronologically<T extends { id: string; createdAt?: string }>(
  existing: T[] = [],
  incoming: T[] = []
): T[] {
  const byId = new Map<string, { item: T; order: number }>();
  let order = 0;
  for (const msg of existing) {
    if (msg && typeof msg.id === 'string') {
      byId.set(msg.id, { item: msg, order: order++ });
    }
  }
  for (const msg of incoming) {
    if (msg && typeof msg.id === 'string') {
      const prev = byId.get(msg.id);
      byId.set(msg.id, { item: msg, order: prev ? prev.order : order++ });
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => {
      const ta = a.item.createdAt ? Date.parse(a.item.createdAt) : 0;
      const tb = b.item.createdAt ? Date.parse(b.item.createdAt) : 0;
      if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta - tb;
      return a.order - b.order;
    })
    .map((entry) => entry.item);
}

function sanitizePersonaVerificationAgainstExisting(
  incomingPersona: UserPersona,
  existingPersona: UserPersona | undefined,
  account: AccountRecord
): UserPersona {
  const next = structuredClone(incomingPersona);
  const creator = isAuthoritativeCreator(account);
  const normHandle = normalizeIdentityToken(next.handle || '');

  // Official creator canonical handle (@sahnenmann) relies solely on authoritative account identity,
  // never community blue verification state; non-creators cannot hold reserved creator handles.
  if (
    isReservedCreatorHandle(next.handle || '') ||
    normHandle === CREATOR_CANONICAL_USERNAME
  ) {
    if (creator && isCanonicalCreatorPersonaHandle(next.handle)) {
      delete next.verification;
      return next;
    }
    delete next.verification;
    return next;
  }

  // Server is authoritative for verification status transitions:
  // Normal universe saves NEVER allow client payloads to self-approve or transfer badges across handles.
  const existingVer = existingPersona?.verification;
  if (
    existingVer &&
    existingVer.status &&
    existingVer.status !== 'none' &&
    normalizeIdentityToken(existingVer.verifiedHandle || '') === normHandle
  ) {
    const reqThreshold =
      typeof existingVer.followerThresholdAtRequest === 'number' &&
      existingVer.followerThresholdAtRequest > 0
        ? existingVer.followerThresholdAtRequest
        : DEFAULT_BLUE_VERIFICATION_THRESHOLD;
    if (existingVer.status === 'approved' && (next.followers ?? 0) < reqThreshold) {
      next.verification = {
        ...existingVer,
        status: 'rejected',
        reviewedAt: new Date().toISOString(),
        reason: `Follower count fell below ${reqThreshold.toLocaleString()} required for Blue Verification.`,
      };
    } else {
      next.verification = structuredClone(existingVer);
    }
  } else {
    // Handle changed or no server-issued verification existed: clear/reset client-supplied claims
    delete next.verification;
  }

  return next;
}

function findExistingPersonaByHandle(
  state: WorldState | undefined,
  handle: string
): UserPersona | undefined {
  if (!state) return undefined;
  const key = normalizePersonaHandleKey(handle);
  if (!key) return undefined;
  if (state.persona && normalizePersonaHandleKey(state.persona.handle) === key) {
    return state.persona;
  }
  return (state.savedPersonas || []).find(
    (p) => normalizePersonaHandleKey(p.handle) === key
  );
}

/**
 * Backward-compatible cleanup: removes the discontinued legacy `sexualInterest`
 * key from any relationship record while preserving all 14 active dimensions verbatim.
 */
function stripLegacySexualInterest(state: WorldState | undefined | null): void {
  if (!state || !state.relations || typeof state.relations !== 'object') return;
  for (const rel of Object.values(state.relations)) {
    if (!rel || !rel.advancedDimensions || typeof rel.advancedDimensions !== 'object') continue;
    const raw = rel.advancedDimensions as unknown as Record<string, unknown>;
    if ('sexualInterest' in raw) {
      const next = { ...raw };
      delete next.sexualInterest;
      rel.advancedDimensions = next as unknown as typeof rel.advancedDimensions;
    }
  }
}

function mergeUniverseStateNonDestructively(existing: WorldState, incoming: WorldState): WorldState {
  const base = structuredClone(existing);
  const inc = structuredClone(incoming);
  const merged: WorldState = {
    ...base,
    ...inc,
    world:
      inc.world && typeof inc.world === 'object'
        ? { ...(base.world || {}), ...inc.world }
        : base.world,
    persona:
      inc.persona && typeof inc.persona === 'object'
        ? { ...(base.persona || {}), ...inc.persona }
        : base.persona,
  };

  // Preserve saved persona deletions cleanly across merges/syncs/backups
  const hasExplicitIncomingTombstones = Array.isArray(inc.deletedSavedPersonaHandles);
  const deletedSet = new Set<string>(
    (hasExplicitIncomingTombstones
      ? inc.deletedSavedPersonaHandles || []
      : base.deletedSavedPersonaHandles || []
    )
      .map(normalizePersonaHandleKey)
      .filter(Boolean)
  );
  // If merging from an older backup without tombstone metadata, still protect against resurrecting previously deleted personas
  if (!hasExplicitIncomingTombstones && Array.isArray(base.deletedSavedPersonaHandles)) {
    for (const h of base.deletedSavedPersonaHandles) {
      const k = normalizePersonaHandleKey(h);
      if (k) deletedSet.add(k);
    }
  }

  const rawSavedList = Array.isArray(inc.savedPersonas)
    ? inc.savedPersonas
    : Array.isArray(base.savedPersonas)
      ? base.savedPersonas
      : [];
  merged.savedPersonas = deduplicateSavedPersonasList(rawSavedList).filter(
    (sp) => !deletedSet.has(normalizePersonaHandleKey(sp.handle))
  );
  merged.deletedSavedPersonaHandles =
    deletedSet.size > 0 ? Array.from(deletedSet) : undefined;

  // Preserve Auto-Text cooldown & DM activity timestamps across merges/refreshes
  merged.autoTextState = mergeAutoTextPersistedStates(
    base.autoTextState,
    inc.autoTextState
  );

  // Preserve optional Tracen Trainer state non-destructively (never drop trainees, race histories, hot spring tickets, or training logs)
  if (base.trainer || inc.trainer) {
    const bt = base.trainer;
    const it = inc.trainer;
    const allTraineeIds = new Set<string>([
      ...Object.keys(bt?.trainees || {}),
      ...Object.keys(it?.trainees || {}),
    ]);
    const mergedTrainees: NonNullable<WorldState['trainer']>['trainees'] = {};
    for (const tid of allTraineeIds) {
      const bTr = bt?.trainees?.[tid];
      const iTr = it?.trainees?.[tid];
      if (!bTr && iTr) {
        mergedTrainees[tid] = iTr;
        continue;
      }
      if (bTr && !iTr) {
        mergedTrainees[tid] = bTr;
        continue;
      }
      if (!bTr || !iTr) continue;

      // Union raceHistory by occurrenceKey/id (preserving newest first)
      const raceHistMap = new Map<string, NonNullable<typeof bTr.raceHistory>[number]>();
      for (const r of [...(bTr.raceHistory || []), ...(iTr.raceHistory || [])]) {
        const key = r?.occurrenceKey || r?.id;
        if (key) raceHistMap.set(key, r);
      }
      const mergedRaceHistory = Array.from(raceHistMap.values())
        .sort((a, b) => Date.parse(b.recordedAt || '') - Date.parse(a.recordedAt || ''))
        .slice(0, 200);

      // Union completed race occurrence keys
      const mergedOccurrenceKeys = Array.from(
        new Set([
          ...(bTr.completedRaceOccurrenceKeys || []),
          ...(iTr.completedRaceOccurrenceKeys || []),
        ])
      );

      // Union international invitations by id, preferring incoming status updates
      const invMap = new Map<string, NonNullable<typeof bTr.internationalInvitations>[number]>();
      for (const inv of bTr.internationalInvitations || []) {
        if (inv?.id) invMap.set(inv.id, inv);
      }
      for (const inv of iTr.internationalInvitations || []) {
        if (inv?.id) invMap.set(inv.id, inv);
      }
      const mergedInvitations = Array.from(invMap.values()).slice(0, 24);

      const mergedOverseasTrip =
        iTr.overseasTrip !== undefined ? iTr.overseasTrip : bTr.overseasTrip ?? null;

      // Union raceInjuryHistory by id (prefer cleared or more recent reassessment)
      const injHistMap = new Map<string, NonNullable<typeof bTr.raceInjuryHistory>[number]>();
      for (const inj of bTr.raceInjuryHistory || []) {
        if (inj?.id) injHistMap.set(inj.id, inj);
      }
      for (const inj of iTr.raceInjuryHistory || []) {
        if (!inj?.id) continue;
        const prevInj = injHistMap.get(inj.id);
        if (!prevInj || inj.cleared || (inj.recoveryProgressDays || 0) >= (prevInj.recoveryProgressDays || 0)) {
          injHistMap.set(inj.id, inj);
        }
      }
      const mergedInjuryHistory = Array.from(injHistMap.values())
        .sort((a, b) => Date.parse(b.recordedAt || '') - Date.parse(a.recordedAt || ''))
        .slice(0, 40);
      const rawMergedActiveAssessment =
        iTr.activeInjuryAssessment !== undefined
          ? iTr.activeInjuryAssessment
          : bTr.activeInjuryAssessment ?? null;
      const mergedActiveAssessment =
        rawMergedActiveAssessment &&
        injHistMap.get(rawMergedActiveAssessment.id)?.cleared
          ? null
          : rawMergedActiveAssessment;
      const mergedLastInjuryDay =
        typeof iTr.lastInjuryRaceDay === 'number' || typeof bTr.lastInjuryRaceDay === 'number'
          ? Math.max(bTr.lastInjuryRaceDay ?? 0, iTr.lastInjuryRaceDay ?? 0)
          : undefined;

      mergedTrainees[tid] = {
        ...bTr,
        ...iTr,
        totalRaces: Math.max(bTr.totalRaces || 0, iTr.totalRaces || 0, mergedRaceHistory.length),
        totalWins: Math.max(
          bTr.totalWins || 0,
          iTr.totalWins || 0,
          mergedRaceHistory.filter((r) => r.finishPosition === 1).length
        ),
        g1Wins: Math.max(
          bTr.g1Wins || 0,
          iTr.g1Wins || 0,
          mergedRaceHistory.filter((r) => r.finishPosition === 1 && r.grade === 'G1').length
        ),
        internationalWins: Math.max(
          bTr.internationalWins || 0,
          iTr.internationalWins || 0,
          mergedRaceHistory.filter((r) => r.finishPosition === 1 && r.isInternational).length
        ),
        secondPlaces: Math.max(
          bTr.secondPlaces || 0,
          iTr.secondPlaces || 0,
          mergedRaceHistory.filter((r) => r.finishPosition === 2).length
        ),
        thirdPlaces: Math.max(
          bTr.thirdPlaces || 0,
          iTr.thirdPlaces || 0,
          mergedRaceHistory.filter((r) => r.finishPosition === 3).length
        ),
        otherPlacements: Math.max(
          bTr.otherPlacements || 0,
          iTr.otherPlacements || 0,
          mergedRaceHistory.filter((r) => r.finishPosition > 3).length
        ),
        raceHistory: mergedRaceHistory,
        completedRaceOccurrenceKeys: mergedOccurrenceKeys,
        internationalInvitations: mergedInvitations,
        overseasTrip: mergedOverseasTrip,
        currentLocationCountry: mergedOverseasTrip?.active
          ? mergedOverseasTrip.country
          : iTr.currentLocationCountry || bTr.currentLocationCountry || 'Japan',
        activeInjuryAssessment: mergedActiveAssessment,
        raceInjuryHistory: mergedInjuryHistory,
        lastInjuryRaceDay: mergedLastInjuryDay,
      };
    }

    const mergedScoutAttempts: NonNullable<WorldState['trainer']>['scoutAttempts'] = {
      ...(bt?.scoutAttempts || {}),
      ...(it?.scoutAttempts || {}),
    };
    const basePlushies = bt?.inventory?.plushies || [];
    const incPlushies = it?.inventory?.plushies || [];
    const plushieMap = new Map<string, (typeof basePlushies)[number]>();
    for (const p of [...basePlushies, ...incPlushies]) {
      if (p?.id) plushieMap.set(p.id, p);
    }
    const baseRewards = bt?.inventory?.lotteryRewards || [];
    const incRewards = it?.inventory?.lotteryRewards || [];
    const rewardMap = new Map<string, (typeof baseRewards)[number]>();
    for (const r of [...baseRewards, ...incRewards]) {
      if (r?.id) rewardMap.set(r.id, r);
    }
    merged.trainer = {
      ...(bt || {
        reputation: 0,
        scoutAttempts: {},
        trainees: {},
        inventory: { hotSpringTickets: 0, plushies: [], lotteryRewards: [], carrotVouchers: 0 },
        totalActionsCompleted: 0,
      }),
      ...(it || {}),
      onboardingSentAt: it?.onboardingSentAt || bt?.onboardingSentAt,
      onboardingUniverseDay: it?.onboardingUniverseDay ?? bt?.onboardingUniverseDay,
      reputation: Math.max(bt?.reputation ?? 0, it?.reputation ?? 0),
      scoutAttempts: mergedScoutAttempts,
      trainees: mergedTrainees,
      inventory: {
        ...(bt?.inventory || {}),
        ...(it?.inventory || {}),
        hotSpringTickets: Math.max(
          bt?.inventory?.hotSpringTickets ?? 0,
          it?.inventory?.hotSpringTickets ?? 0
        ),
        carrotVouchers: it?.inventory?.carrotVouchers ?? bt?.inventory?.carrotVouchers ?? 0,
        plushies: Array.from(plushieMap.values()),
        lotteryRewards: Array.from(rewardMap.values()),
        items: it?.inventory?.items ?? bt?.inventory?.items ?? [],
        plushieCollection: {
          ...(bt?.inventory?.plushieCollection || {}),
          ...(it?.inventory?.plushieCollection || {}),
        },
        giftsGiven: Math.max(
          bt?.inventory?.giftsGiven ?? 0,
          it?.inventory?.giftsGiven ?? 0
        ),
      },
      totalActionsCompleted: Math.max(
        bt?.totalActionsCompleted ?? 0,
        it?.totalActionsCompleted ?? 0
      ),
    };
  }

  // Never drop existing plan/activity conversation turns across saves or syncs
  if (Array.isArray(base.activities) || Array.isArray(inc.activities)) {
    const rankStatus = (st?: string) => (st === 'completed' ? 3 : st === 'active' ? 2 : 1);
    const actMap = new Map<string, WorldState['activities'][number]>();
    const order: string[] = [];
    for (const a of Array.isArray(inc.activities) ? inc.activities : []) {
      if (!a?.id) continue;
      if (!actMap.has(a.id)) order.push(a.id);
      actMap.set(a.id, a);
    }
    for (const b of Array.isArray(base.activities) ? base.activities : []) {
      if (!b?.id) continue;
      const incAct = actMap.get(b.id);
      if (!incAct) {
        order.push(b.id);
        actMap.set(b.id, b);
        continue;
      }
      const bTurns = Array.isArray(b.turns) ? b.turns : [];
      const iTurns = Array.isArray(incAct.turns) ? incAct.turns : [];
      const keepBaseTurns = bTurns.length > iTurns.length;
      const nextStatus =
        rankStatus(b.status) > rankStatus(incAct.status) ? b.status : incAct.status;
      actMap.set(b.id, {
        ...(keepBaseTurns ? { ...incAct, ...b } : { ...b, ...incAct }),
        status: nextStatus,
        turns: keepBaseTurns ? bTurns : iTurns,
        suggestedChoices:
          nextStatus === 'completed'
            ? []
            : keepBaseTurns
              ? b.suggestedChoices ?? incAct.suggestedChoices
              : incAct.suggestedChoices ?? b.suggestedChoices,
        startedAt: b.startedAt || incAct.startedAt,
        completedAt: nextStatus === 'completed' ? incAct.completedAt || b.completedAt : undefined,
        pendingBondDelta:
          nextStatus === 'completed'
            ? 0
            : keepBaseTurns
              ? b.pendingBondDelta ?? incAct.pendingBondDelta
              : incAct.pendingBondDelta ?? b.pendingBondDelta,
      });
    }
    merged.activities = order.map((id) => actMap.get(id)!).filter(Boolean).slice(0, 40);
  }

  // Never drop existing DMs or truncate historical DM threads
  const mergedDms: Record<string, DirectMessage[]> = { ...(merged.dms || {}) };
  for (const [charId, existingThread] of Object.entries(existing.dms || {})) {
    if (!Array.isArray(existingThread) || existingThread.length === 0) continue;
    const incomingThread = Array.isArray(mergedDms[charId]) ? mergedDms[charId] : [];
    mergedDms[charId] = mergeMessagesChronologically(existingThread, incomingThread);
  }
  merged.dms = mergedDms;

  // Preserve Tazuna onboarding notifications if their onboarding DM exists and incoming omitted them
  const existingNotifs = Array.isArray(existing.notifications) ? existing.notifications : [];
  const incomingNotifs = Array.isArray(merged.notifications) ? merged.notifications : [];
  const tazunaOnboardNotif = existingNotifs.find(
    (n) =>
      n &&
      n.actorId === 'tazuna-hayakawa' &&
      (n.id.startsWith('notif-tazuna-onboard') ||
        n.id.startsWith('notif-tazuna') ||
        /onboarding|trainer license/i.test(n.text || ''))
  );
  const incomingHasTazunaNotif = incomingNotifs.some(
    (n) =>
      n &&
      n.actorId === 'tazuna-hayakawa' &&
      (n.id.startsWith('notif-tazuna-onboard') ||
        n.id.startsWith('notif-tazuna') ||
        /onboarding|trainer license/i.test(n.text || ''))
  );
  const mergedHasTazunaDm =
    Array.isArray(mergedDms['tazuna-hayakawa']) && mergedDms['tazuna-hayakawa'].length > 0;
  if (tazunaOnboardNotif && !incomingHasTazunaNotif && mergedHasTazunaDm) {
    merged.notifications = [tazunaOnboardNotif, ...incomingNotifs]
      .sort((a, b) => Date.parse(b.createdAt || '') - Date.parse(a.createdAt || ''))
      .slice(0, 50);
  }

  // Never drop existing group chats or historical group chat messages
  const existingGroups = Array.isArray(existing.groupChats) ? existing.groupChats : [];
  const incomingGroups = Array.isArray(merged.groupChats) ? merged.groupChats : [];
  const groupById = new Map<string, GroupChat>();
  for (const g of existingGroups) {
    if (g && g.id) groupById.set(g.id, structuredClone(g));
  }
  for (const g of incomingGroups) {
    if (!g || !g.id) continue;
    const prev = groupById.get(g.id);
    if (!prev) {
      groupById.set(g.id, g);
    } else {
      groupById.set(g.id, {
        ...prev,
        ...g,
        messages: mergeMessagesChronologically<GroupChatMessage>(prev.messages || [], g.messages || []),
      });
    }
  }
  merged.groupChats = Array.from(groupById.values());

  // Preserve creator recognition, private bio knowledge, titleProgress, and unlocked Special Titles
  const mergedRelations: Record<string, CharacterRelation> = { ...(merged.relations || {}) };
  for (const [charId, prevRel] of Object.entries(existing.relations || {})) {
    const nextRel = mergedRelations[charId];
    if (!nextRel) {
      if (
        (prevRel.affinity ?? 0) !== 0 ||
        prevRel.following ||
        prevRel.followsUser ||
        prevRel.knowsCreator ||
        prevRel.knowsPrivateBio ||
        (prevRel.memories?.length || 0) > 0 ||
        (prevRel.unlockedTitles?.length || 0) > 0 ||
        Boolean(prevRel.titleProgress) ||
        (prevRel.statusLabel && prevRel.statusLabel !== 'Online Strangers') ||
        Boolean(prevRel.nickname) ||
        Boolean(prevRel.relationshipDimensions) ||
        Boolean(prevRel.advancedDimensions) ||
        (prevRel.boundaryStrikes ?? 0) > 0 ||
        (prevRel.deterioration ?? 0) > 0 ||
        Boolean(prevRel.blockedByCharacter) ||
        Boolean(prevRel.blockedByUser) ||
        Boolean(prevRel.reconciliation) ||
        Boolean(prevRel.lastInteractedAt)
      ) {
        mergedRelations[charId] = structuredClone(prevRel);
      }
      continue;
    }
    if (prevRel.knowsCreator && !nextRel.knowsCreator) {
      nextRel.knowsCreator = true;
      nextRel.creatorRevealedAt = prevRel.creatorRevealedAt || nextRel.creatorRevealedAt;
    }
    if (prevRel.knowsPrivateBio && !nextRel.knowsPrivateBio) {
      nextRel.knowsPrivateBio = true;
    }
    if (prevRel.advancedDimensions && !nextRel.advancedDimensions) {
      nextRel.advancedDimensions = structuredClone(prevRel.advancedDimensions);
    }
    if (prevRel.dimensionInteractionLog && !nextRel.dimensionInteractionLog) {
      nextRel.dimensionInteractionLog = structuredClone(prevRel.dimensionInteractionLog);
    }
    if ((prevRel.boundaryStrikes ?? 0) > (nextRel.boundaryStrikes ?? 0)) {
      nextRel.boundaryStrikes = prevRel.boundaryStrikes;
      nextRel.lastBoundaryViolationAt =
        prevRel.lastBoundaryViolationAt || nextRel.lastBoundaryViolationAt;
    }
    if (prevRel.deterioration !== undefined && nextRel.deterioration === undefined) {
      nextRel.deterioration = prevRel.deterioration;
    }
    if (prevRel.blockedByCharacter !== undefined && nextRel.blockedByCharacter === undefined) {
      nextRel.blockedByCharacter = prevRel.blockedByCharacter;
      nextRel.blockedByCharacterAt = prevRel.blockedByCharacterAt;
      nextRel.blockedByCharacterReason = prevRel.blockedByCharacterReason;
    }
    if (prevRel.blockedByUser !== undefined && nextRel.blockedByUser === undefined) {
      nextRel.blockedByUser = prevRel.blockedByUser;
      nextRel.blockedByUserAt = prevRel.blockedByUserAt;
    }
    if (prevRel.reconciliation && !nextRel.reconciliation) {
      nextRel.reconciliation = structuredClone(prevRel.reconciliation);
    }
    if (prevRel.titleProgress) {
      const p = prevRel.titleProgress;
      const n = nextRel.titleProgress || {};
      nextRel.titleProgress = {
        dmCount: Math.max(p.dmCount ?? 0, n.dmCount ?? 0),
        replyCount: Math.max(p.replyCount ?? 0, n.replyCount ?? 0),
        groupChatCount: Math.max(p.groupChatCount ?? 0, n.groupChatCount ?? 0),
        eventCount: Math.max(p.eventCount ?? 0, n.eventCount ?? 0),
        activityCount: Math.max(p.activityCount ?? 0, n.activityCount ?? 0),
        raceInteractions: Math.max(p.raceInteractions ?? 0, n.raceInteractions ?? 0),
        hiddenTriggerMet: Boolean(p.hiddenTriggerMet || n.hiddenTriggerMet),
      };
    }
    if (Array.isArray(prevRel.unlockedTitles) && prevRel.unlockedTitles.length > 0) {
      nextRel.unlockedTitles = Array.from(
        new Set([...(nextRel.unlockedTitles || []), ...prevRel.unlockedTitles])
      );
    }
  }
  // Merge feed posts non-destructively (preserving historical retention & deduplicating idempotent events)
  const postById = new Map<string, WorldState['posts'][number]>();
  const postByEventKey = new Map<string, string>();
  const acceptPost = (p: WorldState['posts'][number] | undefined, preferIncoming: boolean) => {
    if (!p || typeof p.id !== 'string') return;
    if (p.eventKey) {
      const existingIdForKey = postByEventKey.get(p.eventKey);
      if (existingIdForKey && existingIdForKey !== p.id) {
        if (!preferIncoming) return;
        postById.delete(existingIdForKey);
      }
      postByEventKey.set(p.eventKey, p.id);
    }
    const prev = postById.get(p.id);
    if (!prev) {
      postById.set(p.id, structuredClone(p));
      return;
    }
    const mergedReplies = mergeMessagesChronologically(prev.replies || [], p.replies || []);
    postById.set(p.id, {
      ...(preferIncoming ? { ...prev, ...p } : { ...p, ...prev }),
      replies: mergedReplies,
      likes: Math.max(prev.likes ?? 0, p.likes ?? 0),
      reposts: Math.max(prev.reposts ?? 0, p.reposts ?? 0),
    });
  };
  for (const p of Array.isArray(existing.posts) ? existing.posts : []) acceptPost(p, false);
  for (const p of Array.isArray(incoming.posts) ? incoming.posts : []) acceptPost(p, true);
  merged.posts = Array.from(postById.values())
    .sort((a, b) => {
      const dayDiff = (b.dayPosted ?? 1) - (a.dayPosted ?? 1);
      if (dayDiff !== 0) return dayDiff;
      return Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
    })
    .slice(0, 400);

  if (existing.feedLifecycle || incoming.feedLifecycle) {
    merged.feedLifecycle = {
      lastSyncedDay: Math.max(
        existing.feedLifecycle?.lastSyncedDay ?? 1,
        incoming.feedLifecycle?.lastSyncedDay ?? 1
      ),
      processedEventKeys: Array.from(
        new Set([
          ...(existing.feedLifecycle?.processedEventKeys || []),
          ...(incoming.feedLifecycle?.processedEventKeys || []),
        ])
      ).slice(-600),
    };
  }

  merged.relations = mergedRelations;
  stripLegacySexualInterest(merged);

  return merged;
}

export type UpdateUniverseResult =
  | { ok: true; universe: UniverseRecord }
  | {
      ok: false;
      status: 404 | 409;
      code: 'NOT_FOUND' | 'VERSION_CONFLICT';
      error: string;
      latestUniverse?: ReturnType<typeof toUniverseSummary>;
      latestState?: WorldState;
    };

export function updateUniverseForAccount(
  account: AccountRecord,
  universeId: string,
  patch: {
    name?: string;
    state?: WorldState;
    expectedRevision?: number;
    allowDestructiveReset?: boolean;
  }
): UpdateUniverseResult {
  const db = loadDb();
  const rec = db.universes.find((u) => u.id === universeId && u.accountId === account.id);
  if (!rec) {
    return {
      ok: false,
      status: 404,
      code: 'NOT_FOUND',
      error: 'Universe not found.',
    };
  }

  const currentRev = rec.revision || 1;
  if (typeof patch.expectedRevision === 'number' && patch.expectedRevision !== currentRev) {
    return {
      ok: false,
      status: 409,
      code: 'VERSION_CONFLICT',
      error: 'Server has a newer save for this universe. Reconciling before saving.',
      latestUniverse: toUniverseSummary(rec),
      latestState: rec.state,
    };
  }

  if (patch.allowDestructiveReset) {
    createBackupSnapshot('pre-destructive');
  }

  if (typeof patch.name === 'string') {
    const clean = patch.name.trim().slice(0, 48);
    if (clean) {
      rec.name = clean;
      if (rec.state?.world) {
        rec.state.world.name = clean;
      }
    }
  }

  if (patch.state && typeof patch.state === 'object') {
    const prevState = rec.state;
    const nextState = patch.allowDestructiveReset
      ? structuredClone(patch.state)
      : mergeUniverseStateNonDestructively(rec.state, patch.state);
    stripLegacySexualInterest(nextState);

    if (nextState.persona) {
      const existingMatch = findExistingPersonaByHandle(prevState, nextState.persona.handle);
      nextState.persona = sanitizePersonaVerificationAgainstExisting(
        nextState.persona,
        existingMatch,
        account
      );
    }
    if (Array.isArray(nextState.savedPersonas)) {
      nextState.savedPersonas = nextState.savedPersonas.map((sp) => {
        const existingMatch = findExistingPersonaByHandle(prevState, sp.handle);
        return sanitizePersonaVerificationAgainstExisting(sp, existingMatch, account);
      });
    }

    rec.state = nextState;
    if (rec.state?.world) {
      rec.state.world.name = rec.name;
    }
  }

  rec.revision = currentRev + 1;
  rec.updatedAt = new Date().toISOString();
  saveDb(db);
  return { ok: true, universe: rec };
}

export function deleteUniverseForAccount(accountId: string, universeId: string): boolean {
  const db = loadDb();
  const idx = db.universes.findIndex((u) => u.id === universeId && u.accountId === accountId);
  if (idx === -1) return false;
  createBackupSnapshot('pre-destructive');
  db.universes.splice(idx, 1);
  saveDb(db);
  return true;
}

// ============================================================
// ACCOUNT-SCOPED PORTABLE BACKUP EXPORT & STRICT RESTORATION
//
// Security notes:
//  - `checksumSha256` provides integrity verification against accidental
//    corruption or modification. Because any caller with the backup format
//    can recompute a SHA-256 hash, SHA-256 is NOT cryptographic proof of the
//    backup author's identity.
//  - Exports strictly omit password hashes, recovery hashes, and session tokens.
//  - Restoring a portable backup ONLY restores gameplay data (universes, DMs,
//    Bond, memories, personas, and attachments) into the caller's currently
//    authenticated account. It NEVER restores old passwords, recovery codes,
//    account IDs, or creator privileges (`isCreator` / `creatorAccountId`).
// ============================================================

const MAX_BACKUP_UNIVERSES = 50;
const MAX_BACKUP_PERSONAS = 100;
const MAX_BACKUP_UPLOADS = 100;
const MAX_BACKUP_TOTAL_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB cumulative decoded limit
const MAX_BACKUP_SERIALIZED_CHARS = 28 * 1024 * 1024;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

function validateBackupUniverseState(state: unknown): string | null {
  if (!isPlainObject(state)) {
    return 'Universe state must be a valid object.';
  }
  if (!isPlainObject(state.world) || typeof state.world.name !== 'string') {
    return 'Universe state is missing valid world metadata.';
  }
  if (
    !isPlainObject(state.persona) ||
    typeof state.persona.displayName !== 'string' ||
    typeof state.persona.handle !== 'string'
  ) {
    return 'Universe state is missing valid persona metadata.';
  }
  if (state.dms !== undefined) {
    if (!isPlainObject(state.dms)) {
      return 'Universe DMs field must be an object.';
    }
    for (const [charId, thread] of Object.entries(state.dms)) {
      if (!charId || !Array.isArray(thread)) {
        return 'Each DM thread in backup must be an array.';
      }
      for (const msg of thread) {
        if (
          !isPlainObject(msg) ||
          typeof msg.id !== 'string' ||
          !msg.id ||
          typeof msg.senderId !== 'string' ||
          typeof msg.text !== 'string'
        ) {
          return 'Backup contains an invalid DM message record.';
        }
      }
    }
  }
  if (state.groupChats !== undefined) {
    if (!Array.isArray(state.groupChats)) {
      return 'Universe groupChats field must be an array.';
    }
    for (const grp of state.groupChats) {
      if (!isPlainObject(grp) || typeof grp.id !== 'string' || !Array.isArray(grp.messages)) {
        return 'Backup contains a malformed group chat.';
      }
    }
  }
  if (state.relations !== undefined && !isPlainObject(state.relations)) {
    return 'Universe relations field must be an object.';
  }
  return null;
}

function computePortableBundleChecksum(payload: {
  account: PortableBackupBundle['account'];
  universes: PortableBackupBundle['universes'];
  personas: PortableBackupBundle['personas'];
  uploads: PortableBackupBundle['uploads'];
}): string {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

export function computePortableBackupSummary(
  universes: PortableBackupBundle['universes'],
  personas: PortableBackupBundle['personas'],
  uploads: PortableBackupBundle['uploads']
): PortableBackupSummary {
  let dmThreadCount = 0;
  let dmMessageCount = 0;
  let groupChatCount = 0;
  let groupMessageCount = 0;
  let bondCount = 0;
  let memoriesCount = 0;
  let titlesCount = 0;
  let postCount = 0;

  for (const u of universes) {
    const st = u.state;
    if (!st) continue;
    if (Array.isArray(st.posts)) postCount += st.posts.length;
    if (st.dms && typeof st.dms === 'object') {
      for (const thread of Object.values(st.dms)) {
        if (Array.isArray(thread) && thread.length > 0) {
          dmThreadCount++;
          dmMessageCount += thread.length;
        }
      }
    }
    if (Array.isArray(st.groupChats)) {
      groupChatCount += st.groupChats.length;
      for (const g of st.groupChats) {
        if (Array.isArray(g?.messages)) groupMessageCount += g.messages.length;
      }
    }
    if (st.relations && typeof st.relations === 'object') {
      for (const rel of Object.values(st.relations)) {
        if (!rel) continue;
        if ((Number(rel.affinity) || 0) > 0 || rel.knowsCreator) bondCount++;
        if (Array.isArray(rel.memories)) memoriesCount += rel.memories.length;
        if (Array.isArray(rel.unlockedTitles)) titlesCount += rel.unlockedTitles.length;
      }
    }
  }

  return {
    universeCount: universes.length,
    universeNames: universes.map((u) => u.name),
    personaCount: personas.length,
    dmThreadCount,
    dmMessageCount,
    groupChatCount,
    groupMessageCount,
    bondCount,
    memoriesCount,
    titlesCount,
    attachmentCount: uploads.length,
    postCount,
  };
}

export function exportAccountBackupBundle(
  account: AccountRecord,
  options?: { activeUniverseId?: string | null; darkMode?: boolean }
): PortableBackupBundle {
  const db = loadDb();
  const creator = isAuthoritativeCreator(account);
  const accountPayload: PortableBackupBundle['account'] = {
    id: account.id,
    username: account.username,
    publicHandle: account.publicHandle,
    isCreator: creator,
    createdAt: account.createdAt,
  };
  const universes: PortableBackupBundle['universes'] = db.universes
    .filter((u) => u.accountId === account.id)
    .map((u) => {
      const clonedState = structuredClone(u.state);
      stripLegacySexualInterest(clonedState);
      return {
        id: u.id,
        name: u.name,
        revision: u.revision || 1,
        state: clonedState,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      };
    });
  const personas = (db.personas || [])
    .filter((p) => p.accountId === account.id)
    .map(toGlobalPersonaTemplate);
  const uploads = listAccountUploadsForBackup(account.id);
  const checksumSha256 = computePortableBundleChecksum({
    account: accountPayload,
    universes,
    personas,
    uploads,
  });
  const validActiveUniverseId =
    options?.activeUniverseId && universes.some((u) => u.id === options.activeUniverseId)
      ? options.activeUniverseId
      : universes[0]?.id || null;
  const summary = computePortableBackupSummary(universes, personas, uploads);
  return {
    format: 'umax-portable-backup-v1',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    checksumSha256,
    account: accountPayload,
    activeUniverseId: validActiveUniverseId,
    settings:
      typeof options?.darkMode === 'boolean' ? { darkMode: options.darkMode } : undefined,
    summary,
    universes,
    personas,
    uploads,
  };
}

/**
 * Strictly read-only inspection of a portable backup bundle before import.
 * Never mutates the database or disk attachments.
 */
export function previewAccountBackupBundle(
  account: AccountRecord,
  bundle: unknown
): PortableBackupPreviewResult | { ok: false; status: number; error: string } {
  if (!isPlainObject(bundle)) {
    return { ok: false, status: 400, error: 'Invalid backup file format.' };
  }
  const b = bundle as Partial<PortableBackupBundle>;
  if (b.format !== 'umax-portable-backup-v1') {
    return { ok: false, status: 400, error: 'Unsupported backup file format.' };
  }
  if (typeof b.exportedAt !== 'string' || Number.isNaN(Date.parse(b.exportedAt))) {
    return { ok: false, status: 400, error: 'Backup is missing a valid exportedAt timestamp.' };
  }
  if (typeof b.checksumSha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(b.checksumSha256)) {
    return { ok: false, status: 400, error: 'Backup is missing a required valid SHA-256 checksum.' };
  }
  if (
    !isPlainObject(b.account) ||
    typeof b.account.id !== 'string' ||
    !b.account.id.trim() ||
    typeof b.account.username !== 'string' ||
    !b.account.username.trim() ||
    typeof b.account.publicHandle !== 'string' ||
    typeof b.account.isCreator !== 'boolean' ||
    typeof b.account.createdAt !== 'string'
  ) {
    return { ok: false, status: 400, error: 'Backup is missing required account metadata.' };
  }

  const backupUserNorm = normalizeIdentityToken(b.account.username);
  if (!backupUserNorm || backupUserNorm !== account.usernameNormalized) {
    return {
      ok: false,
      status: 403,
      error: `This backup belongs to account "${b.account.username}", not "${account.username}".`,
    };
  }
  if (!Array.isArray(b.universes) || !Array.isArray(b.personas) || !Array.isArray(b.uploads)) {
    return {
      ok: false,
      status: 400,
      error: 'Backup must include valid universes, personas, and uploads arrays.',
    };
  }

  const expectedChecksum = computePortableBundleChecksum({
    account: b.account,
    universes: b.universes,
    personas: b.personas,
    uploads: b.uploads,
  });
  const checksumValid = expectedChecksum === b.checksumSha256.toLowerCase();
  if (!checksumValid) {
    return { ok: false, status: 400, error: 'Backup integrity checksum verification failed.' };
  }

  const warnings: string[] = [];
  for (const u of b.universes) {
    if (!isPlainObject(u) || typeof u.id !== 'string' || typeof u.name !== 'string') {
      return { ok: false, status: 400, error: 'Backup contains a malformed universe entry.' };
    }
    const stateErr = validateBackupUniverseState(u.state);
    if (stateErr) {
      return { ok: false, status: 400, error: stateErr };
    }
  }
  for (const tpl of b.personas) {
    if (!isPlainObject(tpl) || typeof tpl.displayName !== 'string' || typeof tpl.handle !== 'string') {
      return { ok: false, status: 400, error: 'Backup contains a malformed persona template.' };
    }
  }

  const db = loadDb();
  const isCreator = isAuthoritativeCreator(account);
  const ownedUniverses = db.universes.filter((u) => u.accountId === account.id);
  const ownedPersonas = (db.personas || []).filter((p) => p.accountId === account.id);
  const existingUploads = new Set(listAccountUploadsForBackup(account.id).map((u) => u.filename));

  const legacyCreatorHandles = new Set<string>(LEGACY_CREATOR_HANDLES.map((h) => h.toLowerCase()));
  if (isCreator && legacyCreatorHandles.has(normalizeIdentityToken(b.account.publicHandle))) {
    warnings.push(
      `Legacy creator handle @${b.account.publicHandle} in this backup will automatically upgrade to @${CREATOR_CANONICAL_HANDLE}.`
    );
  }
  if (!isCreator && b.account.isCreator) {
    warnings.push(
      'Creator privilege flag inside this backup will be ignored — creator status is strictly server-verified.'
    );
  }

  const universesPreview: BackupUniverseActionPreview[] = b.universes.map((u) => {
    const existing = ownedUniverses.find((rec) => rec.id === u.id);
    const st = u.state;
    let dmCount = 0;
    let groupMessageCount = 0;
    let bondCount = 0;
    let memoriesCount = 0;
    let titlesCount = 0;
    if (st?.dms) {
      for (const arr of Object.values(st.dms)) {
        if (Array.isArray(arr)) dmCount += arr.length;
      }
    }
    const groupChats = Array.isArray(st?.groupChats) ? st.groupChats : [];
    for (const g of groupChats) {
      if (Array.isArray(g?.messages)) groupMessageCount += g.messages.length;
    }
    if (st?.relations) {
      for (const rel of Object.values(st.relations)) {
        if (!rel) continue;
        if ((Number(rel.affinity) || 0) > 0 || rel.knowsCreator) bondCount++;
        if (Array.isArray(rel.memories)) memoriesCount += rel.memories.length;
        if (Array.isArray(rel.unlockedTitles)) titlesCount += rel.unlockedTitles.length;
      }
    }
    if (existing && existing.name !== u.name && existing.name !== 'Universe 1') {
      warnings.push(
        `Universe "${u.name}" shares ID with existing "${existing.name}"; messages & progress will merge non-destructively.`
      );
    }
    return {
      id: u.id,
      name: u.name,
      action: existing ? 'merge' : 'create',
      existingName: existing?.name,
      dmCount,
      groupChatCount: groupChats.length,
      groupMessageCount,
      bondCount,
      memoriesCount,
      titlesCount,
      postCount: Array.isArray(st?.posts) ? st.posts.length : 0,
      personaHandle: st?.persona?.handle,
      personaDisplayName: st?.persona?.displayName,
      updatedAt: u.updatedAt || b.exportedAt || new Date().toISOString(),
    };
  });

  let personasNew = 0;
  let personasExisting = 0;
  for (const tpl of b.personas) {
    const key = normalizePersonaSourceKey(
      { displayName: tpl.displayName, handle: tpl.handle || account.publicHandle },
      isCreator
    );
    const exists = ownedPersonas.some(
      (p) => p.id === tpl.id || normalizePersonaSourceKey(p, isCreator) === key
    );
    if (exists) personasExisting++;
    else personasNew++;
  }

  let attachmentsNew = 0;
  let attachmentsExisting = 0;
  for (const att of b.uploads) {
    if (isPlainObject(att) && typeof att.filename === 'string' && existingUploads.has(att.filename)) {
      attachmentsExisting++;
    } else {
      attachmentsNew++;
    }
  }

  const summary = computePortableBackupSummary(b.universes, b.personas, b.uploads);
  return {
    ok: true,
    checksumValid: true,
    format: b.format,
    schemaVersion: Number(b.schemaVersion) || 1,
    exportedAt: b.exportedAt,
    accountUsername: b.account.username,
    accountPublicHandle: b.account.publicHandle,
    activeUniverseId:
      typeof b.activeUniverseId === 'string' && b.activeUniverseId.trim()
        ? b.activeUniverseId
        : b.universes[0]?.id || null,
    summary,
    universes: universesPreview,
    personasNew,
    personasExisting,
    attachmentsNew,
    attachmentsExisting,
    warnings,
  };
}

function remapUploadUrlsDeep<T>(value: T, oldAccountId: string, newAccountId: string): T {
  if (!oldAccountId || !newAccountId || oldAccountId === newAccountId) return value;
  const oldPrefix = `/api/uploads/${oldAccountId}/`;
  const newPrefix = `/api/uploads/${newAccountId}/`;
  if (typeof value === 'string') {
    return (value.includes(oldPrefix) ? value.split(oldPrefix).join(newPrefix) : value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => remapUploadUrlsDeep(item, oldAccountId, newAccountId)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = remapUploadUrlsDeep(v, oldAccountId, newAccountId);
    }
    return out as T;
  }
  return value;
}

export function restoreAccountBackupBundle(
  account: AccountRecord,
  bundle: unknown
):
  | {
      ok: true;
      universesCreated: number;
      universesMerged: number;
      restoredUniverseIds: string[];
      restoredActiveUniverseId: string | null;
      dmsPreservedOrRestored: number;
      groupMessagesPreservedOrRestored: number;
      personasRestored: number;
      personasSkippedExisting: number;
      attachmentsRestored: number;
      warnings: string[];
      preRestoreBackup: string | null;
    }
  | { ok: false; status: number; error: string } {
  // ------------------------------------------------------------------
  // STEP 1: Complete pre-mutation structural, quota & integrity checks
  //         If ANY check fails, return immediately with zero DB/disk edits.
  // ------------------------------------------------------------------
  if (!isPlainObject(bundle)) {
    return { ok: false, status: 400, error: 'Invalid backup file format.' };
  }
  const b = bundle as Partial<PortableBackupBundle>;
  if (b.format !== 'umax-portable-backup-v1') {
    return { ok: false, status: 400, error: 'Unsupported backup file format.' };
  }
  if (typeof b.exportedAt !== 'string' || Number.isNaN(Date.parse(b.exportedAt))) {
    return { ok: false, status: 400, error: 'Backup is missing a valid exportedAt timestamp.' };
  }
  if (typeof b.checksumSha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(b.checksumSha256)) {
    return {
      ok: false,
      status: 400,
      error: 'Backup is missing a required valid SHA-256 checksum.',
    };
  }
  if (
    !isPlainObject(b.account) ||
    typeof b.account.id !== 'string' ||
    !b.account.id.trim() ||
    typeof b.account.username !== 'string' ||
    !b.account.username.trim() ||
    typeof b.account.publicHandle !== 'string' ||
    typeof b.account.isCreator !== 'boolean' ||
    typeof b.account.createdAt !== 'string'
  ) {
    return { ok: false, status: 400, error: 'Backup is missing required account metadata.' };
  }

  // Enforce strict same-account username ownership
  const backupUserNorm = normalizeIdentityToken(b.account.username);
  if (!backupUserNorm || backupUserNorm !== account.usernameNormalized) {
    return {
      ok: false,
      status: 403,
      error: `This backup belongs to account "${b.account.username}", not "${account.username}".`,
    };
  }

  if (!Array.isArray(b.universes) || !Array.isArray(b.personas) || !Array.isArray(b.uploads)) {
    return {
      ok: false,
      status: 400,
      error: 'Backup must include valid universes, personas, and uploads arrays.',
    };
  }
  if (b.universes.length > MAX_BACKUP_UNIVERSES) {
    return { ok: false, status: 413, error: 'Backup exceeds maximum supported universe count.' };
  }
  if (b.personas.length > MAX_BACKUP_PERSONAS) {
    return { ok: false, status: 413, error: 'Backup exceeds maximum supported persona count.' };
  }
  if (b.uploads.length > MAX_BACKUP_UPLOADS) {
    return { ok: false, status: 413, error: 'Backup exceeds maximum supported attachment count.' };
  }

  const serializedLen = JSON.stringify(bundle).length;
  if (serializedLen > MAX_BACKUP_SERIALIZED_CHARS) {
    return { ok: false, status: 413, error: 'Backup payload exceeds maximum size limit.' };
  }

  // Verify top-level SHA-256 integrity BEFORE any schema unpacking or mutation
  const expectedChecksum = computePortableBundleChecksum({
    account: b.account,
    universes: b.universes,
    personas: b.personas,
    uploads: b.uploads,
  });
  if (expectedChecksum !== b.checksumSha256.toLowerCase()) {
    return { ok: false, status: 400, error: 'Backup integrity checksum verification failed.' };
  }

  // Validate every universe structure before mutating DB
  for (const u of b.universes) {
    if (
      !isPlainObject(u) ||
      typeof u.id !== 'string' ||
      !u.id.trim() ||
      u.id.length > 128 ||
      typeof u.name !== 'string' ||
      !u.name.trim() ||
      typeof u.revision !== 'number' ||
      !Number.isFinite(u.revision) ||
      u.revision < 1 ||
      typeof u.createdAt !== 'string' ||
      typeof u.updatedAt !== 'string'
    ) {
      return { ok: false, status: 400, error: 'Backup contains a malformed universe entry.' };
    }
    const stateErr = validateBackupUniverseState(u.state);
    if (stateErr) {
      return { ok: false, status: 400, error: stateErr };
    }
  }

  // Validate every persona template before mutating DB
  for (const tpl of b.personas) {
    if (
      !isPlainObject(tpl) ||
      typeof tpl.displayName !== 'string' ||
      !tpl.displayName.trim() ||
      typeof tpl.handle !== 'string'
    ) {
      return { ok: false, status: 400, error: 'Backup contains a malformed persona template.' };
    }
  }

  // Pre-validate every attachment's magic bytes, size metadata & SHA-256 before writing anything
  const validatedUploads: ValidatedBackupAttachment[] = [];
  let totalUploadBytes = 0;
  for (const att of b.uploads) {
    const check = validateBackupAttachmentItem(att);
    if (!check.ok) {
      return { ok: false, status: 400, error: check.error };
    }
    totalUploadBytes += check.value.size;
    if (totalUploadBytes > MAX_BACKUP_TOTAL_UPLOAD_BYTES) {
      return { ok: false, status: 413, error: 'Total backup attachment bytes exceed limit.' };
    }
    validatedUploads.push(check.value);
  }

  // ------------------------------------------------------------------
  // STEP 2: Atomic mutation on verified DB + disk attachments rollback
  // ------------------------------------------------------------------
  const db = loadDb();
  const workingDb = structuredClone(db);
  const preRestoreBackup = createBackupSnapshot('pre-restore');

  let universesCreated = 0;
  let universesMerged = 0;
  let dmsPreservedOrRestored = 0;
  let groupMessagesPreservedOrRestored = 0;
  let personasRestored = 0;
  let personasSkippedExisting = 0;
  let attachmentsRestored = 0;
  const restoredUniverseIds: string[] = [];
  const warnings: string[] = [];
  const isCreator = isAuthoritativeCreator(account);
  const legacyCreatorHandles = new Set<string>(LEGACY_CREATOR_HANDLES.map((h) => h.toLowerCase()));
  let restoredActiveUniverseId: string | null = null;
  const idRemap = new Map<string, string>();

  const upgradeLegacyCreatorHandlesInState = (st: WorldState) => {
    if (!isCreator) return;
    if (st.persona?.handle && legacyCreatorHandles.has(normalizeIdentityToken(st.persona.handle))) {
      st.persona.handle = CREATOR_CANONICAL_HANDLE;
    }
    if (Array.isArray(st.savedPersonas)) {
      for (const sp of st.savedPersonas) {
        if (sp?.handle && legacyCreatorHandles.has(normalizeIdentityToken(sp.handle))) {
          sp.handle = CREATOR_CANONICAL_HANDLE;
        }
      }
    }
  };

  for (const incomingUni of b.universes) {
    const remappedIncomingState =
      b.account.id && b.account.id !== account.id
        ? remapUploadUrlsDeep(structuredClone(incomingUni.state), b.account.id, account.id)
        : structuredClone(incomingUni.state);
    upgradeLegacyCreatorHandlesInState(remappedIncomingState);

    const ownedExisting = workingDb.universes.find(
      (u) => u.id === incomingUni.id && u.accountId === account.id
    );
    const conflictingOtherOwner = workingDb.universes.find(
      (u) => u.id === incomingUni.id && u.accountId !== account.id
    );

    if (ownedExisting) {
      // Idempotent merge: never overwrite newer server messages or non-default custom universe name!
      const mergedState = mergeUniverseStateNonDestructively(ownedExisting.state, remappedIncomingState);
      upgradeLegacyCreatorHandlesInState(mergedState);
      const existingName = ownedExisting.name;
      const incomingName = incomingUni.name.trim().slice(0, 48);
      if (
        incomingName &&
        incomingName !== 'Universe 1' &&
        (existingName === 'Universe 1' || !existingName)
      ) {
        ownedExisting.name = incomingName;
      }
      if (mergedState.world) {
        mergedState.world.name = ownedExisting.name;
      }
      ownedExisting.state = mergedState;
      ownedExisting.revision = (ownedExisting.revision || 1) + 1;
      ownedExisting.updatedAt = new Date().toISOString();
      universesMerged++;
      restoredUniverseIds.push(ownedExisting.id);
      idRemap.set(incomingUni.id, ownedExisting.id);
      dmsPreservedOrRestored += Object.values(mergedState.dms || {}).reduce(
        (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
        0
      );
      groupMessagesPreservedOrRestored += (mergedState.groupChats || []).reduce(
        (acc, g) => acc + (Array.isArray(g?.messages) ? g.messages.length : 0),
        0
      );
    } else {
      const targetId = conflictingOtherOwner
        ? `uni_${crypto.randomBytes(8).toString('hex')}`
        : incomingUni.id;
      if (conflictingOtherOwner) {
        warnings.push(
          `Universe "${incomingUni.name}" received a new ID to avoid colliding with another account's universe.`
        );
      }
      const cleanName = incomingUni.name.trim().slice(0, 48) || 'Restored Universe';
      const nextState = structuredClone(remappedIncomingState);
      stripLegacySexualInterest(nextState);
      if (nextState.world) {
        nextState.world.name = cleanName;
      }
      workingDb.universes.push({
        id: targetId,
        accountId: account.id,
        name: cleanName,
        revision: Number(incomingUni.revision) || 1,
        state: nextState,
        createdAt: incomingUni.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      universesCreated++;
      restoredUniverseIds.push(targetId);
      idRemap.set(incomingUni.id, targetId);
      dmsPreservedOrRestored += Object.values(nextState.dms || {}).reduce(
        (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
        0
      );
      groupMessagesPreservedOrRestored += (nextState.groupChats || []).reduce(
        (acc, g) => acc + (Array.isArray(g?.messages) ? g.messages.length : 0),
        0
      );
    }
  }

  if (typeof b.activeUniverseId === 'string' && b.activeUniverseId.trim()) {
    restoredActiveUniverseId = idRemap.get(b.activeUniverseId) || restoredUniverseIds[0] || null;
  } else {
    restoredActiveUniverseId = restoredUniverseIds[0] || null;
  }

  // Restore Global Persona templates idempotently (creator handle reserved strictly for authoritative creator)
  for (const tpl of b.personas) {
    const rawTplHandle = tpl.handle || account.publicHandle;
    const upgradedHandle =
      isCreator && legacyCreatorHandles.has(normalizeIdentityToken(rawTplHandle))
        ? CREATOR_CANONICAL_HANDLE
        : rawTplHandle;
    const sourceKey = normalizePersonaSourceKey(
      { displayName: tpl.displayName, handle: upgradedHandle },
      isCreator
    );
    const exists = (workingDb.personas || []).some(
      (p) => p.accountId === account.id && (p.id === tpl.id || normalizePersonaSourceKey(p, isCreator) === sourceKey)
    );
    if (!exists) {
      const safeHandleRes = sanitizeUniverseHandle(account, upgradedHandle);
      const safeHandle = safeHandleRes.ok ? safeHandleRes.handle : account.publicHandle;
      if (!safeHandleRes.ok) {
        warnings.push(
          `Persona "${tpl.displayName}" handle was reset to @${account.publicHandle} because @${rawTplHandle} is reserved.`
        );
      }
      const normSafeHandle = normalizeIdentityToken(safeHandle);
      const incomingTplVer = tpl.verification;
      const restoredTplVerification =
        incomingTplVer &&
        incomingTplVer.status === 'approved' &&
        !isReservedCreatorHandle(safeHandle) &&
        normSafeHandle !== CREATOR_CANONICAL_USERNAME &&
        normalizeIdentityToken(incomingTplVer.verifiedHandle || '') === normSafeHandle
          ? {
              status: 'approved' as const,
              tier: 'blue' as const,
              verifiedHandle: normSafeHandle,
              requestedAt: incomingTplVer.requestedAt,
              reviewedAt: incomingTplVer.reviewedAt,
              followerThresholdAtRequest:
                typeof incomingTplVer.followerThresholdAtRequest === 'number'
                  ? incomingTplVer.followerThresholdAtRequest
                  : DEFAULT_BLUE_VERIFICATION_THRESHOLD,
              reason: incomingTplVer.reason,
            }
          : undefined;
      workingDb.personas.push({
        id:
          typeof tpl.id === 'string' && tpl.id.trim() && !workingDb.personas.some((p) => p.id === tpl.id)
            ? tpl.id
            : `per_${crypto.randomBytes(8).toString('hex')}`,
        accountId: account.id,
        label: String(tpl.label || tpl.displayName).slice(0, 40),
        displayName: tpl.displayName.trim().slice(0, 32),
        handle: safeHandle,
        role: String(tpl.role || 'Tracen Trainer').slice(0, 40),
        bio: String(tpl.bio || '').slice(0, 200),
        description: String(tpl.description || '').slice(0, 800),
        avatarUrl: sanitizePersonaImageUrl(tpl.avatarUrl, MAX_AVATAR_DATA_URL_LEN),
        bannerUrl: sanitizePersonaImageUrl(tpl.bannerUrl, MAX_BANNER_DATA_URL_LEN) || undefined,
        avatarColor: sanitizeAvatarColor(tpl.avatarColor),
        verification: restoredTplVerification,
        sourceKey,
        createdAt: tpl.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      personasRestored++;
    } else {
      personasSkippedExisting++;
    }
  }

  // Write pre-validated attachments cleanly and roll back newly written files if saveDb fails
  const newlyWrittenFiles: string[] = [];
  try {
    for (const att of validatedUploads) {
      const res = restoreAccountUploadFromBackup(account.id, att);
      if (!res.ok) {
        throw new Error(res.error);
      }
      if (!res.skippedExisting) {
        newlyWrittenFiles.push(res.targetPath);
        attachmentsRestored++;
      }
    }
    saveDb(workingDb, { backupReason: 'post-restore' });
  } catch (err) {
    for (const fp of newlyWrittenFiles) {
      try {
        fs.unlinkSync(fp);
      } catch {
        // ignore rollback cleanup error
      }
    }
    throw err;
  }

  return {
    ok: true,
    universesCreated,
    universesMerged,
    restoredUniverseIds,
    restoredActiveUniverseId,
    dmsPreservedOrRestored,
    groupMessagesPreservedOrRestored,
    personasRestored,
    personasSkippedExisting,
    attachmentsRestored,
    warnings,
    preRestoreBackup,
  };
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
    verification: rec.verification ? structuredClone(rec.verification) : undefined,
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
    if (normalizeIdentityToken(handleCheck.handle) !== normalizeIdentityToken(rec.handle)) {
      // Handle rename invalidates any prior regular Blue Verification on the template
      delete rec.verification;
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

/**
 * Deletes a universe's saved persona cleanly on the server with creator protection,
 * active-persona fallback switching, and tombstone persistence so it never resurrects.
 * Does NOT delete Global Persona Library templates unless explicitly requested via `alsoDeleteGlobalTemplateId`.
 */
export function deleteSavedPersonaInUniverse(
  account: AccountRecord,
  universeId: string,
  targetHandle: string,
  options?: { alsoDeleteGlobalTemplateId?: string }
):
  | {
      ok: true;
      universe: UniverseRecord;
      switchedToFallback?: UserPersona;
      deletedGlobalTemplateId?: string;
    }
  | { ok: false; status: number; error: string } {
  const db = loadDb();
  const rec = db.universes.find((u) => u.id === universeId && u.accountId === account.id);
  if (!rec) {
    return { ok: false, status: 404, error: 'Universe not found.' };
  }

  const creator = isAuthoritativeCreator(account);
  const result = deleteSavedPersonaFromWorldState({
    state: rec.state,
    targetHandle,
    isAccountCreator: creator,
  });

  if (!result.ok) {
    return { ok: false, status: 400, error: result.error };
  }

  rec.state = result.nextState;
  rec.revision = (rec.revision || 1) + 1;
  rec.updatedAt = new Date().toISOString();

  let deletedGlobalTemplateId: string | undefined;
  if (options?.alsoDeleteGlobalTemplateId && Array.isArray(db.personas)) {
    const idx = db.personas.findIndex(
      (p) => p.id === options.alsoDeleteGlobalTemplateId && p.accountId === account.id
    );
    if (idx !== -1) {
      const targetTpl = db.personas[idx];
      // Creator protection also guards canonical creator library templates from accidental wipe
      if (!(creator && isCanonicalCreatorPersonaHandle(targetTpl.handle))) {
        const [removed] = db.personas.splice(idx, 1);
        deletedGlobalTemplateId = removed.id;
        const acc = db.accounts.find((a) => a.id === account.id);
        if (acc) {
          const keys = new Set<string>(
            Array.isArray(acc.dismissedPersonaKeys) ? acc.dismissedPersonaKeys : []
          );
          if (removed.sourceKey) keys.add(removed.sourceKey);
          keys.add(normalizePersonaSourceKey(removed, creator));
          acc.dismissedPersonaKeys = Array.from(keys);
        }
      }
    }
  }

  saveDb(db, { backupReason: 'saved-persona-delete' });
  return {
    ok: true,
    universe: rec,
    switchedToFallback: result.switchedToFallback,
    deletedGlobalTemplateId,
  };
}

function syncPersonaVerificationInUniverse(
  state: WorldState,
  targetHandleKey: string,
  verification: PersonaVerificationState
): UserPersona | null {
  let updatedTarget: UserPersona | null = null;
  if (state.persona && normalizePersonaHandleKey(state.persona.handle) === targetHandleKey) {
    state.persona = { ...state.persona, verification: structuredClone(verification) };
    updatedTarget = state.persona;
  }
  if (Array.isArray(state.savedPersonas)) {
    state.savedPersonas = state.savedPersonas.map((sp) => {
      if (normalizePersonaHandleKey(sp.handle) !== targetHandleKey) return sp;
      const next = { ...sp, verification: structuredClone(verification) };
      if (!updatedTarget) updatedTarget = next;
      return next;
    });
  }
  return updatedTarget;
}

/**
 * Requests Community Blue Verification for a specific persona inside an account's universe.
 * Strictly server-validated: checks configurable follower threshold and reserved handle protection.
 */
export function requestPersonaBlueVerification(
  account: AccountRecord,
  params: {
    universeId: string;
    personaHandle: string;
    followerThreshold?: number;
  }
):
  | { ok: true; verification: PersonaVerificationState; persona: UserPersona; universe: UniverseRecord }
  | { ok: false; status: number; code: string; error: string; verification?: PersonaVerificationState } {
  const db = loadDb();
  const rec = db.universes.find(
    (u) => u.id === params.universeId && u.accountId === account.id
  );
  if (!rec) {
    return { ok: false, status: 404, code: 'NOT_FOUND', error: 'Universe not found.' };
  }

  const targetKey = normalizePersonaHandleKey(params.personaHandle);
  const target = findExistingPersonaByHandle(rec.state, targetKey);
  if (!target) {
    return {
      ok: false,
      status: 404,
      code: 'PERSONA_NOT_FOUND',
      error: 'Persona not found in this universe.',
    };
  }

  const creator = isAuthoritativeCreator(account);
  if (
    isReservedCreatorHandle(target.handle || '') ||
    normalizeIdentityToken(target.handle || '') === CREATOR_CANONICAL_USERNAME
  ) {
    return {
      ok: false,
      status: 403,
      code: 'CREATOR_HANDLE_EXEMPT',
      error: creator
        ? `Official creator persona @${CREATOR_CANONICAL_HANDLE} already holds the exclusive Creator Verified badge.`
        : `The handle @${CREATOR_CANONICAL_HANDLE} is reserved and ineligible for Blue Verification.`,
    };
  }

  const threshold =
    typeof params.followerThreshold === 'number' && params.followerThreshold > 0
      ? Math.round(params.followerThreshold)
      : DEFAULT_BLUE_VERIFICATION_THRESHOLD;
  const currentFollowers = Math.max(0, Math.round(target.followers || 0));
  const now = new Date().toISOString();

  if (currentFollowers < threshold) {
    const rejected: PersonaVerificationState = {
      status: 'rejected',
      tier: 'blue',
      verifiedHandle: target.handle,
      requestedAt: now,
      reviewedAt: now,
      followerThresholdAtRequest: threshold,
      reason: `Needs ${threshold.toLocaleString()} followers (currently ${currentFollowers.toLocaleString()}).`,
    };
    syncPersonaVerificationInUniverse(rec.state, targetKey, rejected);
    rec.revision = (rec.revision || 1) + 1;
    rec.updatedAt = now;
    saveDb(db);
    return {
      ok: false,
      status: 400,
      code: 'BELOW_FOLLOWER_THRESHOLD',
      error: rejected.reason!,
      verification: rejected,
    };
  }

  if (
    target.verification?.status === 'approved' &&
    normalizeIdentityToken(target.verification.verifiedHandle || '') === targetKey
  ) {
    return {
      ok: true,
      verification: target.verification,
      persona: target,
      universe: rec,
    };
  }

  const pending: PersonaVerificationState = {
    status: 'pending',
    tier: 'blue',
    verifiedHandle: target.handle,
    requestedAt: now,
    followerThresholdAtRequest: threshold,
    reason: 'Verification request submitted and awaiting review.',
  };

  const updatedPersona = syncPersonaVerificationInUniverse(rec.state, targetKey, pending)!;
  for (const tpl of db.personas || []) {
    if (
      tpl.accountId === account.id &&
      normalizePersonaHandleKey(tpl.handle) === targetKey
    ) {
      tpl.verification = structuredClone(pending);
      tpl.updatedAt = now;
    }
  }

  rec.revision = (rec.revision || 1) + 1;
  rec.updatedAt = now;
  saveDb(db);

  return {
    ok: true,
    verification: pending,
    persona: updatedPersona,
    universe: rec,
  };
}

/**
 * Evaluates and completes a pending Blue Verification request on the server.
 * Validates follower threshold, profile completeness, handle integrity, and never allows
 * non-creator accounts to verify reserved handles.
 */
export function reviewPersonaBlueVerification(
  account: AccountRecord,
  params: {
    universeId: string;
    personaHandle: string;
    decision?: 'approved' | 'rejected';
    reason?: string;
    followerThreshold?: number;
  }
):
  | { ok: true; verification: PersonaVerificationState; persona: UserPersona; universe: UniverseRecord }
  | { ok: false; status: number; code: string; error: string } {
  const db = loadDb();
  const rec = db.universes.find(
    (u) => u.id === params.universeId && u.accountId === account.id
  );
  if (!rec) {
    return { ok: false, status: 404, code: 'NOT_FOUND', error: 'Universe not found.' };
  }

  const targetKey = normalizePersonaHandleKey(params.personaHandle);
  const target = findExistingPersonaByHandle(rec.state, targetKey);
  if (!target) {
    return {
      ok: false,
      status: 404,
      code: 'PERSONA_NOT_FOUND',
      error: 'Persona not found in this universe.',
    };
  }

  if (
    isReservedCreatorHandle(target.handle || '') ||
    normalizeIdentityToken(target.handle || '') === CREATOR_CANONICAL_USERNAME
  ) {
    return {
      ok: false,
      status: 403,
      code: 'CREATOR_HANDLE_EXEMPT',
      error: 'Reserved creator handles do not use Community Blue Verification.',
    };
  }

  const threshold =
    typeof target.verification?.followerThresholdAtRequest === 'number' &&
    target.verification.followerThresholdAtRequest > 0
      ? target.verification.followerThresholdAtRequest
      : typeof params.followerThreshold === 'number' && params.followerThreshold > 0
        ? Math.round(params.followerThreshold)
        : DEFAULT_BLUE_VERIFICATION_THRESHOLD;

  const currentFollowers = Math.max(0, Math.round(target.followers || 0));
  const now = new Date().toISOString();
  const hasValidPending =
    target.verification?.status === 'pending' &&
    normalizePersonaHandleKey(target.verification.verifiedHandle) === targetKey;

  if (!hasValidPending) {
    return {
      ok: false,
      status: 400,
      code: 'NO_PENDING_REQUEST',
      error: 'Submit a verification request before running review.',
    };
  }

  const meetsServerRules =
    currentFollowers >= threshold &&
    Boolean(target.displayName?.trim() && target.displayName.trim().length >= 2);

  // Server never approves if eligibility criteria fail, even if `decision === 'approved'` was passed
  const finalStatus: 'approved' | 'rejected' =
    !meetsServerRules || params.decision === 'rejected' ? 'rejected' : 'approved';

  const finalReason =
    finalStatus === 'approved'
      ? String(params.reason || '').trim().slice(0, 140) ||
        `Verified at ${currentFollowers.toLocaleString()} followers.`
      : String(params.reason || '').trim().slice(0, 140) ||
        `Did not meet server verification requirements (${threshold.toLocaleString()} followers & complete profile).`;

  const reviewed: PersonaVerificationState = {
    status: finalStatus,
    tier: 'blue',
    verifiedHandle: target.handle,
    requestedAt: target.verification?.requestedAt || now,
    reviewedAt: now,
    followerThresholdAtRequest: threshold,
    reason: finalReason,
  };

  const updatedPersona = syncPersonaVerificationInUniverse(rec.state, targetKey, reviewed)!;
  for (const tpl of db.personas || []) {
    if (
      tpl.accountId === account.id &&
      normalizePersonaHandleKey(tpl.handle) === targetKey
    ) {
      tpl.verification = structuredClone(reviewed);
      tpl.updatedAt = now;
    }
  }

  rec.revision = (rec.revision || 1) + 1;
  rec.updatedAt = now;
  saveDb(db);

  return {
    ok: true,
    verification: reviewed,
    persona: updatedPersona,
    universe: rec,
  };
}


