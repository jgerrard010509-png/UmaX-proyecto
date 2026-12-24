import type {
  GlobalPersonaTemplate,
  PortableBackupBundle,
  UniverseSummary,
  WorldState,
} from '../types/social.js';

/**
 * UmaX Browser Vault (IndexedDB)
 *
 * Provides a local, origin-scoped recovery layer stored directly on the user's
 * device inside IndexedDB so progress can be recovered when an ephemeral
 * Cloud Run container (such as Preview or Published temp disk) is replaced.
 *
 * IMPORTANT SECURITY & STORAGE GUARANTEES:
 * - NEVER stores passwords, password hashes, recovery codes, or session tokens.
 * - NEVER claims IndexedDB is permanent cloud storage (it is origin-scoped and
 *   cleared if the user wipes browser storage, and does not sync across devices
 *   or between Preview and Published origins).
 * - Always verifies SHA-256 content integrity by reading back after write
 *   before reporting success.
 * - Never deletes the previous valid snapshot if a new write fails or corrupts.
 */

export const BROWSER_VAULT_DB_NAME = 'umax-browser-vault-v1';
export const BROWSER_VAULT_STORE_NAME = 'snapshots';
export const BROWSER_VAULT_VERSION = 1;
export const BROWSER_VAULT_MAX_SNAPSHOTS_PER_ACCOUNT = 8;

export type BrowserVaultSnapshotReason = 'auto' | 'auto-5m' | 'manual' | 'pre-restore';

export interface VaultAccountInfo {
  id: string;
  username: string;
  publicHandle: string;
  isCreator: boolean;
}

export interface VaultUniverseEntry {
  id: string;
  name: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
  state: WorldState;
}

export interface VaultStats {
  universeCount: number;
  dmCount: number;
  groupChatCount: number;
  groupMessageCount: number;
  bondCount: number;
  memoriesCount: number;
  titlesCount: number;
  personaCount: number;
  totalBondPoints: number;
  universeNames: string[];
}

export interface BrowserVaultSnapshot {
  id: string;
  schemaVersion: 1;
  origin: string;
  savedAt: string;
  reason: BrowserVaultSnapshotReason;
  account: VaultAccountInfo;
  accountKey: string; // normalized lowercase username for cross-container recovery matching
  fingerprint: string;
  checksumSha256: string;
  universes: VaultUniverseEntry[];
  personas: GlobalPersonaTemplate[];
  stats: VaultStats;
  sizeBytes: number;
}

export interface BrowserVaultWriteResult {
  ok: boolean;
  skipped?: boolean;
  snapshot?: BrowserVaultSnapshot;
  error?: string;
  code?: 'UNAVAILABLE' | 'QUOTA' | 'WRITE_FAILED' | 'VERIFY_FAILED' | 'INVALID';
}

export interface BrowserVaultStorageAdapter {
  putSnapshot(snapshot: BrowserVaultSnapshot): Promise<void>;
  getSnapshot(id: string): Promise<BrowserVaultSnapshot | null>;
  listSnapshotsByAccountKey(accountKey: string): Promise<BrowserVaultSnapshot[]>;
  deleteSnapshot(id: string): Promise<void>;
}

export type VaultComparisonStatus =
  | 'none'
  | 'in-sync'
  | 'server-empty-or-missing'
  | 'vault-newer'
  | 'server-newer'
  | 'diverged';

export interface VaultServerComparison {
  status: VaultComparisonStatus;
  shouldPrompt: boolean;
  latestSnapshot: BrowserVaultSnapshot | null;
  serverStats: VaultStats;
  serverUpdatedAt: string | null;
  reasonSummary: string;
  sameAccountId: boolean;
}

export function normalizeVaultAccountKey(username: string): string {
  return String(username || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
}

function getSafeOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'unknown-origin';
}

/**
 * Pure-JS SHA-256 fallback (used only when Web Crypto subtle is unavailable,
 * e.g. insecure test origins). Produces the exact same 64-char hex digest.
 */
function sha256PureJs(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export async function sha256Hex(text: string): Promise<string> {
  try {
    if (typeof globalThis.crypto?.subtle?.digest === 'function') {
      const buf = new TextEncoder().encode(text);
      const digest = await globalThis.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall through to pure-JS SHA-256
  }
  return sha256PureJs(text);
}

export function computeVaultStats(
  universes: Pick<VaultUniverseEntry, 'name' | 'state'>[],
  personas: GlobalPersonaTemplate[]
): VaultStats {
  let dmCount = 0;
  let groupChatCount = 0;
  let groupMessageCount = 0;
  let bondCount = 0;
  let memoriesCount = 0;
  let titlesCount = 0;
  let totalBondPoints = 0;

  for (const u of universes) {
    const dms = u.state?.dms || {};
    for (const list of Object.values(dms)) {
      if (Array.isArray(list)) dmCount += list.length;
    }
    const groups = u.state?.groupChats || [];
    if (Array.isArray(groups)) {
      groupChatCount += groups.length;
      for (const g of groups) {
        if (Array.isArray(g?.messages)) groupMessageCount += g.messages.length;
      }
    }
    const relations = u.state?.relations || {};
    for (const rel of Object.values(relations)) {
      if (!rel) continue;
      const aff = Number(rel.affinity) || 0;
      if (aff > 0) {
        bondCount += 1;
        totalBondPoints += aff;
      }
      if (Array.isArray(rel.memories)) memoriesCount += rel.memories.length;
      if (Array.isArray(rel.unlockedTitles)) titlesCount += rel.unlockedTitles.length;
    }
  }

  return {
    universeCount: universes.length,
    dmCount,
    groupChatCount,
    groupMessageCount,
    bondCount,
    memoriesCount,
    titlesCount,
    personaCount: Array.isArray(personas) ? personas.length : 0,
    totalBondPoints: Math.round(totalBondPoints * 10) / 10,
    universeNames: universes.map((u) => u.name).slice(0, 8),
  };
}

function buildCanonicalChecksumPayload(params: {
  account: VaultAccountInfo;
  universes: VaultUniverseEntry[];
  personas: GlobalPersonaTemplate[];
}): string {
  return JSON.stringify({
    account: params.account,
    universes: params.universes,
    personas: params.personas,
  });
}

function stripSensitiveAccountFields(account: VaultAccountInfo): VaultAccountInfo {
  return {
    id: String(account.id || '').trim(),
    username: String(account.username || '').trim(),
    publicHandle: String(account.publicHandle || '').trim(),
    isCreator: Boolean(account.isCreator),
  };
}

export function isIndexedDbAvailable(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined' && window.indexedDB !== null;
  } catch {
    return false;
  }
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }
    const req = window.indexedDB.open(BROWSER_VAULT_DB_NAME, BROWSER_VAULT_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BROWSER_VAULT_STORE_NAME)) {
        const store = db.createObjectStore(BROWSER_VAULT_STORE_NAME, { keyPath: 'id' });
        store.createIndex('accountKey', 'accountKey', { unique: false });
        store.createIndex('savedAt', 'savedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open Browser Vault.'));
    req.onblocked = () => reject(new Error('Browser Vault database is blocked by another tab.'));
  });
}

export function createIndexedDbVaultAdapter(): BrowserVaultStorageAdapter {
  return {
    async putSnapshot(snapshot) {
      const db = await openVaultDb();
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(BROWSER_VAULT_STORE_NAME, 'readwrite');
          tx.objectStore(BROWSER_VAULT_STORE_NAME).put(snapshot);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed.'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted.'));
        });
      } finally {
        db.close();
      }
    },
    async getSnapshot(id) {
      const db = await openVaultDb();
      try {
        return await new Promise<BrowserVaultSnapshot | null>((resolve, reject) => {
          const tx = db.transaction(BROWSER_VAULT_STORE_NAME, 'readonly');
          const req = tx.objectStore(BROWSER_VAULT_STORE_NAME).get(id);
          req.onsuccess = () => resolve((req.result as BrowserVaultSnapshot) || null);
          req.onerror = () => reject(req.error || new Error('IndexedDB read failed.'));
        });
      } finally {
        db.close();
      }
    },
    async listSnapshotsByAccountKey(accountKey) {
      const db = await openVaultDb();
      try {
        return await new Promise<BrowserVaultSnapshot[]>((resolve, reject) => {
          const tx = db.transaction(BROWSER_VAULT_STORE_NAME, 'readonly');
          const idx = tx.objectStore(BROWSER_VAULT_STORE_NAME).index('accountKey');
          const req = idx.getAll(accountKey);
          req.onsuccess = () => {
            const rows = Array.isArray(req.result) ? (req.result as BrowserVaultSnapshot[]) : [];
            rows.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
            resolve(rows);
          };
          req.onerror = () => reject(req.error || new Error('IndexedDB list failed.'));
        });
      } finally {
        db.close();
      }
    },
    async deleteSnapshot(id) {
      const db = await openVaultDb();
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(BROWSER_VAULT_STORE_NAME, 'readwrite');
          tx.objectStore(BROWSER_VAULT_STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error || new Error('IndexedDB delete failed.'));
        });
      } finally {
        db.close();
      }
    },
  };
}

/**
 * Validates structure, ownership key, and SHA-256 checksum of a snapshot read
 * from IndexedDB (never trusts raw records without verification).
 */
export async function validateVaultSnapshot(
  raw: unknown,
  expectedUsername?: string
): Promise<{ ok: true; snapshot: BrowserVaultSnapshot } | { ok: false; error: string }> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Snapshot is empty or malformed.' };
  }
  const snap = raw as Partial<BrowserVaultSnapshot>;
  if (snap.schemaVersion !== 1) {
    return { ok: false, error: 'Unsupported Browser Vault snapshot version.' };
  }
  if (typeof snap.id !== 'string' || !snap.id.trim()) {
    return { ok: false, error: 'Snapshot is missing a valid ID.' };
  }
  if (typeof snap.savedAt !== 'string' || Number.isNaN(Date.parse(snap.savedAt))) {
    return { ok: false, error: 'Snapshot is missing a valid timestamp.' };
  }
  if (typeof snap.checksumSha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(snap.checksumSha256)) {
    return { ok: false, error: 'Snapshot is missing a valid SHA-256 checksum.' };
  }
  if (!snap.account || typeof snap.account.username !== 'string' || !snap.account.username.trim()) {
    return { ok: false, error: 'Snapshot is missing account metadata.' };
  }
  if (!Array.isArray(snap.universes) || !Array.isArray(snap.personas)) {
    return { ok: false, error: 'Snapshot universes or personas are malformed.' };
  }
  if (expectedUsername) {
    const wantKey = normalizeVaultAccountKey(expectedUsername);
    const haveKey = normalizeVaultAccountKey(snap.account.username);
    if (!wantKey || wantKey !== haveKey) {
      return {
        ok: false,
        error: `Snapshot belongs to "${snap.account.username}", not "${expectedUsername}".`,
      };
    }
  }
  for (const u of snap.universes) {
    if (!u || typeof u.id !== 'string' || typeof u.name !== 'string' || !u.state || typeof u.state !== 'object') {
      return { ok: false, error: 'Snapshot contains a malformed universe.' };
    }
  }
  const cleanAccount = stripSensitiveAccountFields(snap.account);
  const expectedChecksum = await sha256Hex(
    buildCanonicalChecksumPayload({
      account: cleanAccount,
      universes: snap.universes,
      personas: snap.personas,
    })
  );
  if (expectedChecksum !== snap.checksumSha256.toLowerCase()) {
    return { ok: false, error: 'Browser Vault checksum verification failed (incomplete or altered snapshot).' };
  }
  return { ok: true, snapshot: snap as BrowserVaultSnapshot };
}

/**
 * Computes a stable content fingerprint so redundant saves with zero real
 * content changes do not waste IndexedDB writes or overwrite snapshot history.
 */
export async function computeVaultContentFingerprint(params: {
  account: VaultAccountInfo;
  universes: VaultUniverseEntry[];
  personas: GlobalPersonaTemplate[];
}): Promise<string> {
  const normalizedUniverses = [...params.universes]
    .map((u) => ({
      id: u.id,
      name: u.name,
      state: u.state,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const normalizedPersonas = [...params.personas].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const digest = await sha256Hex(
    JSON.stringify({
      username: normalizeVaultAccountKey(params.account.username),
      universes: normalizedUniverses,
      personas: normalizedPersonas,
    })
  );
  return digest;
}

/**
 * Lists strictly validated Browser Vault snapshots owned by the given username.
 * Corrupted entries are silently excluded so the UI only offers trustworthy copies.
 */
export async function listValidBrowserVaultSnapshots(
  username: string,
  adapter: BrowserVaultStorageAdapter = createIndexedDbVaultAdapter()
): Promise<BrowserVaultSnapshot[]> {
  const accountKey = normalizeVaultAccountKey(username);
  if (!accountKey) return [];
  try {
    const rawRows = await adapter.listSnapshotsByAccountKey(accountKey);
    const valid: BrowserVaultSnapshot[] = [];
    for (const row of rawRows) {
      const check = await validateVaultSnapshot(row, username);
      if (check.ok) valid.push(check.snapshot);
    }
    valid.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
    return valid;
  } catch {
    return [];
  }
}

/**
 * Saves a verified Browser Vault snapshot into IndexedDB and reads it back
 * to confirm integrity before reporting success. Preserves previous valid
 * snapshots up to BROWSER_VAULT_MAX_SNAPSHOTS_PER_ACCOUNT (always protecting
 * the newest manual / pre-restore snapshots when pruning old auto entries).
 */
export async function saveBrowserVaultSnapshot(params: {
  account: VaultAccountInfo;
  universes: VaultUniverseEntry[];
  personas: GlobalPersonaTemplate[];
  reason: BrowserVaultSnapshotReason;
  origin?: string;
  force?: boolean;
  adapter?: BrowserVaultStorageAdapter;
}): Promise<BrowserVaultWriteResult> {
  const adapter = params.adapter ?? createIndexedDbVaultAdapter();
  if (!params.adapter && !isIndexedDbAvailable()) {
    return {
      ok: false,
      code: 'UNAVAILABLE',
      error: 'IndexedDB is unavailable or disabled in this browser.',
    };
  }

  const cleanAccount = stripSensitiveAccountFields(params.account);
  const accountKey = normalizeVaultAccountKey(cleanAccount.username);
  if (!accountKey) {
    return { ok: false, code: 'INVALID', error: 'Invalid account identity for Browser Vault.' };
  }
  if (!Array.isArray(params.universes) || params.universes.length === 0) {
    return { ok: false, code: 'INVALID', error: 'Refusing to save empty universe list to Browser Vault.' };
  }

  const clonedUniverses: VaultUniverseEntry[] = params.universes.map((u) => ({
    id: u.id,
    name: u.name,
    revision: Number(u.revision) || 1,
    createdAt: u.createdAt || new Date().toISOString(),
    updatedAt: u.updatedAt || new Date().toISOString(),
    state: structuredClone(u.state),
  }));
  const clonedPersonas: GlobalPersonaTemplate[] = structuredClone(params.personas || []);

  const fingerprint = await computeVaultContentFingerprint({
    account: cleanAccount,
    universes: clonedUniverses,
    personas: clonedPersonas,
  });

  if (!params.force && params.reason !== 'pre-restore' && params.reason !== 'manual') {
    try {
      const existing = await listValidBrowserVaultSnapshots(cleanAccount.username, adapter);
      if (existing.length > 0 && existing[0].fingerprint === fingerprint) {
        return { ok: true, skipped: true, snapshot: existing[0] };
      }
    } catch {
      // Proceed to write
    }
  }

  const canonicalPayload = buildCanonicalChecksumPayload({
    account: cleanAccount,
    universes: clonedUniverses,
    personas: clonedPersonas,
  });
  const checksumSha256 = await sha256Hex(canonicalPayload);
  const savedAt = new Date().toISOString();
  const safeStamp = savedAt.replace(/[:.]/g, '-');
  const id = `vault_${accountKey}_${safeStamp}_${params.reason}_${Math.random().toString(36).slice(2, 6)}`;
  const stats = computeVaultStats(clonedUniverses, clonedPersonas);

  const snapshot: BrowserVaultSnapshot = {
    id,
    schemaVersion: 1,
    origin: params.origin ?? getSafeOrigin(),
    savedAt,
    reason: params.reason,
    account: cleanAccount,
    accountKey,
    fingerprint,
    checksumSha256,
    universes: clonedUniverses,
    personas: clonedPersonas,
    stats,
    sizeBytes: new TextEncoder().encode(canonicalPayload).byteLength,
  };

  try {
    await adapter.putSnapshot(snapshot);
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const isQuota = /quota|storage|exceed/i.test(rawMsg);
    return {
      ok: false,
      code: isQuota ? 'QUOTA' : 'WRITE_FAILED',
      error: isQuota
        ? 'Browser storage quota reached. Download a portable JSON backup to keep your data safe.'
        : `Could not write Browser Vault backup: ${rawMsg}`,
    };
  }

  // Mandatory read-back verification before claiming success!
  try {
    const stored = await adapter.getSnapshot(id);
    const check = await validateVaultSnapshot(stored, cleanAccount.username);
    if (!check.ok || check.snapshot.checksumSha256 !== checksumSha256) {
      try {
        await adapter.deleteSnapshot(id);
      } catch {
        // ignore cleanup error
      }
      return {
        ok: false,
        code: 'VERIFY_FAILED',
        error: 'Browser Vault backup could not be verified after writing. Previous valid snapshots were kept.',
      };
    }

    // Prune older snapshots ONLY AFTER the new snapshot passed read-back verification
    try {
      const all = await adapter.listSnapshotsByAccountKey(accountKey);
      all.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
      if (all.length > BROWSER_VAULT_MAX_SNAPSHOTS_PER_ACCOUNT) {
        // Keep newest 2 manual/pre-restore snapshots even past cap
        const protectedIds = new Set<string>();
        protectedIds.add(id);
        let manualKept = 0;
        for (const s of all) {
          if (s.reason === 'manual' || s.reason === 'pre-restore') {
            if (manualKept < 3) {
              protectedIds.add(s.id);
              manualKept++;
            }
          }
        }
        const candidates = all.filter((s) => !protectedIds.has(s.id));
        const toKeep = Math.max(0, BROWSER_VAULT_MAX_SNAPSHOTS_PER_ACCOUNT - protectedIds.size);
        for (const drop of candidates.slice(toKeep)) {
          await adapter.deleteSnapshot(drop.id);
        }
      }
    } catch {
      // Never fail a verified backup just because pruning encountered a hiccup
    }

    return { ok: true, snapshot: check.snapshot };
  } catch (err) {
    return {
      ok: false,
      code: 'VERIFY_FAILED',
      error: err instanceof Error ? err.message : 'Browser Vault verification failed.',
    };
  }
}

/**
 * Compares the latest valid Browser Vault snapshot against the currently loaded
 * server data for the signed-in account. NEVER recommends blindly overwriting
 * newer server data with an older local backup.
 */
export async function compareVaultWithServer(params: {
  account: VaultAccountInfo;
  serverUniverses: VaultUniverseEntry[];
  serverPersonas: GlobalPersonaTemplate[];
  serverUpdatedAt?: string | null;
  vaultSnapshots: BrowserVaultSnapshot[];
}): Promise<VaultServerComparison> {
  const serverStats = computeVaultStats(params.serverUniverses, params.serverPersonas);
  const serverTs =
    params.serverUpdatedAt ||
    params.serverUniverses
      .map((u) => u.updatedAt)
      .filter(Boolean)
      .sort()
      .reverse()[0] ||
    null;

  if (!params.vaultSnapshots || params.vaultSnapshots.length === 0) {
    return {
      status: 'none',
      shouldPrompt: false,
      latestSnapshot: null,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: 'No local Browser Vault backup found for this account on this browser origin.',
      sameAccountId: true,
    };
  }

  // Pick the most substantive recent snapshot (newest verified first)
  const latest = params.vaultSnapshots[0];
  const sameAccountId = latest.account.id === params.account.id;
  const serverFingerprint = await computeVaultContentFingerprint({
    account: params.account,
    universes: params.serverUniverses,
    personas: params.serverPersonas,
  });

  if (serverFingerprint === latest.fingerprint) {
    return {
      status: 'in-sync',
      shouldPrompt: false,
      latestSnapshot: latest,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: 'Browser Vault is already in sync with the server.',
      sameAccountId,
    };
  }

  const vaultMs = Date.parse(latest.savedAt) || 0;
  const serverMs = serverTs ? Date.parse(serverTs) || 0 : 0;
  const vaultMsgs = latest.stats.dmCount + latest.stats.groupMessageCount;
  const serverMsgs = serverStats.dmCount + serverStats.groupMessageCount;

  // Detect fresh empty container state (e.g. Cloud Run container wipe + re-registration)
  const serverLooksFresh =
    serverStats.universeCount <= 1 &&
    (params.serverUniverses[0]?.name === 'Universe 1' || !params.serverUniverses[0]?.name) &&
    serverMsgs <= 5 &&
    serverStats.personaCount === 0 &&
    serverStats.totalBondPoints <= 5;
  const vaultHasMeaningfulProgress =
    vaultMsgs >= serverMsgs + 2 ||
    latest.stats.personaCount > serverStats.personaCount ||
    latest.stats.universeCount > serverStats.universeCount ||
    latest.stats.totalBondPoints >= serverStats.totalBondPoints + 3 ||
    latest.stats.titlesCount > serverStats.titlesCount ||
    latest.stats.memoriesCount > serverStats.memoriesCount;

  if (serverLooksFresh && vaultHasMeaningfulProgress) {
    return {
      status: 'server-empty-or-missing',
      shouldPrompt: true,
      latestSnapshot: latest,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: sameAccountId
        ? 'The server currently holds a fresh/empty state while this browser has a saved backup with your progress.'
        : 'A container reset created a new server account ID, and this browser still holds your previous backup.',
      sameAccountId,
    };
  }

  const vaultClearlyRicher =
    vaultMsgs > serverMsgs ||
    latest.stats.personaCount > serverStats.personaCount ||
    latest.stats.universeCount > serverStats.universeCount ||
    latest.stats.memoriesCount > serverStats.memoriesCount;
  const serverClearlyRicher =
    serverMsgs > vaultMsgs ||
    serverStats.personaCount > latest.stats.personaCount ||
    serverStats.universeCount > latest.stats.universeCount ||
    serverStats.memoriesCount > latest.stats.memoriesCount;

  if (serverClearlyRicher && !vaultClearlyRicher && serverMs >= vaultMs - 15_000) {
    return {
      status: 'server-newer',
      shouldPrompt: false,
      latestSnapshot: latest,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: 'The server already has newer or more complete progress than this browser backup.',
      sameAccountId,
    };
  }

  if (vaultClearlyRicher && !serverClearlyRicher) {
    return {
      status: 'vault-newer',
      shouldPrompt: true,
      latestSnapshot: latest,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: 'This browser backup contains more saved messages or progress than the server.',
      sameAccountId,
    };
  }

  if (vaultMs > serverMs + 60_000 && !serverClearlyRicher) {
    return {
      status: 'vault-newer',
      shouldPrompt: true,
      latestSnapshot: latest,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: 'This browser backup is newer than the currently loaded server version.',
      sameAccountId,
    };
  }

  if (serverMs > vaultMs + 60_000 && !vaultClearlyRicher) {
    return {
      status: 'server-newer',
      shouldPrompt: false,
      latestSnapshot: latest,
      serverStats,
      serverUpdatedAt: serverTs,
      reasonSummary: 'The server version is newer than this browser backup.',
      sameAccountId,
    };
  }

  return {
    status: 'diverged',
    shouldPrompt: true,
    latestSnapshot: latest,
    serverStats,
    serverUpdatedAt: serverTs,
    reasonSummary: 'The server and this browser backup contain different versions of your progress.',
    sameAccountId,
  };
}

/**
 * Converts a verified Browser Vault snapshot into an official
 * `umax-portable-backup-v1` bundle with a real SHA-256 checksum so it can be
 * downloaded or restored through the existing strict server validator.
 */
export async function vaultSnapshotToPortableBundle(
  snapshot: BrowserVaultSnapshot,
  targetAccount?: VaultAccountInfo
): Promise<PortableBackupBundle> {
  const accountPayload: PortableBackupBundle['account'] = {
    id: targetAccount?.id || snapshot.account.id,
    username: targetAccount?.username || snapshot.account.username,
    publicHandle: targetAccount?.publicHandle || snapshot.account.publicHandle,
    isCreator: targetAccount?.isCreator ?? snapshot.account.isCreator,
    createdAt: snapshot.savedAt,
  };
  const universes: PortableBackupBundle['universes'] = snapshot.universes.map((u) => ({
    id: u.id,
    name: u.name,
    revision: Number(u.revision) || 1,
    state: structuredClone(u.state),
    createdAt: u.createdAt || snapshot.savedAt,
    updatedAt: u.updatedAt || snapshot.savedAt,
  }));
  const personas: PortableBackupBundle['personas'] = structuredClone(snapshot.personas || []);
  const uploads: PortableBackupBundle['uploads'] = [];

  let dmThreadCount = 0;
  let postCount = 0;
  for (const u of universes) {
    if (Array.isArray(u.state?.posts)) postCount += u.state.posts.length;
    if (u.state?.dms) {
      for (const arr of Object.values(u.state.dms)) {
        if (Array.isArray(arr) && arr.length > 0) dmThreadCount++;
      }
    }
  }

  const checksumSha256 = await sha256Hex(
    JSON.stringify({
      account: accountPayload,
      universes,
      personas,
      uploads,
    })
  );

  return {
    format: 'umax-portable-backup-v1',
    schemaVersion: 2,
    exportedAt: snapshot.savedAt,
    checksumSha256,
    account: accountPayload,
    activeUniverseId: universes[0]?.id || null,
    summary: {
      universeCount: universes.length,
      universeNames: universes.map((u) => u.name),
      personaCount: personas.length,
      dmThreadCount,
      dmMessageCount: snapshot.stats.dmCount,
      groupChatCount: snapshot.stats.groupChatCount,
      groupMessageCount: snapshot.stats.groupMessageCount,
      bondCount: snapshot.stats.bondCount,
      memoriesCount: snapshot.stats.memoriesCount,
      titlesCount: snapshot.stats.titlesCount,
      attachmentCount: 0,
      postCount,
    },
    universes,
    personas,
    uploads,
  };
}

export function buildVaultSummaryLabel(universes: UniverseSummary[]): string {
  if (!universes.length) return '0 universes';
  if (universes.length === 1) return universes[0].name;
  return `${universes.length} universes`;
}
