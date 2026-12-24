/**
 * Isolated verification suite for UmaX Browser Vault (IndexedDB recovery layer):
 * - Creation, SHA-256 integrity verification, zero secret leakage
 * - Content fingerprint deduplication (no unnecessary repeated writes)
 * - Preservation of multiple universes, DMs, group chats, Bond, dimensions,
 *   memories, titles, nicknames, reactions, replies, and personas
 * - Failed/quota write handling preserves previous valid snapshots
 * - Tampered/corrupt/wrong-owner snapshot rejection
 * - Simulated server container wipe & new account ID recovery detection
 * - Newer server data protection (never recommends overwriting newer data)
 * - Diverged version detection
 * - End-to-end restore via strict server portable backup validator (temp dir only!)
 *
 * NEVER touches live data/umax-db.json.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  compareVaultWithServer,
  listValidBrowserVaultSnapshots,
  normalizeVaultAccountKey,
  saveBrowserVaultSnapshot,
  validateVaultSnapshot,
  vaultSnapshotToPortableBundle,
  type BrowserVaultSnapshot,
  type BrowserVaultStorageAdapter,
  type VaultUniverseEntry,
} from '../src/utils/browserVault.js';
import { createInitialWorldState } from '../src/data/initialWorld.js';
import {
  registerAccount,
  resetDbCacheForTesting,
  restoreAccountBackupBundle,
  listUniversesForAccount,
  getUniverseForAccount,
  listPersonasForAccount,
} from '../server/db.js';
import type { GlobalPersonaTemplate } from '../src/types/social.js';

class InMemoryVaultAdapter implements BrowserVaultStorageAdapter {
  public store = new Map<string, BrowserVaultSnapshot>();
  public failNextPut: Error | null = null;
  public corruptNextReadOnce = false;
  public putCount = 0;

  async putSnapshot(snapshot: BrowserVaultSnapshot): Promise<void> {
    if (this.failNextPut) {
      const err = this.failNextPut;
      this.failNextPut = null;
      throw err;
    }
    this.putCount++;
    this.store.set(snapshot.id, structuredClone(snapshot));
  }

  async getSnapshot(id: string): Promise<BrowserVaultSnapshot | null> {
    const val = this.store.get(id);
    if (!val) return null;
    const cloned = structuredClone(val);
    if (this.corruptNextReadOnce) {
      this.corruptNextReadOnce = false;
      cloned.universes[0].name = 'TAMPERED';
    }
    return cloned;
  }

  async listSnapshotsByAccountKey(accountKey: string): Promise<BrowserVaultSnapshot[]> {
    const rows = Array.from(this.store.values())
      .filter((s) => s.accountKey === accountKey)
      .map((s) => structuredClone(s));
    rows.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
    return rows;
  }

  async deleteSnapshot(id: string): Promise<void> {
    this.store.delete(id);
  }
}

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void): Promise<void> {
  await fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

function makeRichWorld(): {
  universes: VaultUniverseEntry[];
  personas: GlobalPersonaTemplate[];
} {
  const w1 = createInitialWorldState();
  w1.world.name = 'Ikuno Dictus My Beloved';
  w1.relations['ikuno-dictus'] = {
    affinity: 42.5,
    statusLabel: 'Trusted Confidants',
    mood: 'warm and attentive',
    following: true,
    followsUser: true,
    memories: ['Reviewed Arima Kinen tape together after rain.'],
    unlockedTitles: ["The Creator's Not-So-Secret Favorite"],
    nickname: 'Glasses Ace',
    nicknameSetAt: '2026-12-24T12:00:00.000Z',
    relationshipDimensions: {
      emotional: 55,
      romantic: 18,
      competitive: 4,
      conflict: 0,
      updatedAt: '2026-12-24T12:05:00.000Z',
    },
    lastInteractedAt: '2026-12-24T12:05:00.000Z',
  };
  w1.dms['ikuno-dictus'] = [
    {
      id: 'm1',
      senderId: 'user',
      text: 'Do you want coffee after track review?',
      createdAt: '2026-12-24T12:00:00.000Z',
    },
    {
      id: 'm2',
      senderId: 'ikuno-dictus',
      text: 'That sounds remarkably efficient. Meet me at 5 PM.',
      createdAt: '2026-12-24T12:01:00.000Z',
      replyTo: {
        messageId: 'm1',
        senderId: 'user',
        senderLabel: 'You',
        preview: 'Do you want coffee after track review?',
      },
      reactions: [
        { emoji: '❤️', actorId: 'user', actorName: 'You', createdAt: '2026-12-24T12:02:00.000Z' },
      ],
    },
    {
      id: 'm3',
      senderId: 'user',
      text: 'Count me in!',
      createdAt: '2026-12-24T12:03:00.000Z',
    },
  ];
  w1.groupChats = [
    {
      id: 'grp_canopus',
      name: 'Team Canopus',
      memberIds: ['ikuno-dictus', 'nice-nature'],
      createdAt: '2026-12-24T11:00:00.000Z',
      messages: [
        {
          id: 'gm1',
          senderId: 'nice-nature',
          text: 'Who brought snacks to the clubroom?',
          createdAt: '2026-12-24T11:05:00.000Z',
        },
        {
          id: 'gm2',
          senderId: 'ikuno-dictus',
          text: 'Nutrition plans come first, Nature.',
          createdAt: '2026-12-24T11:06:00.000Z',
        },
      ],
    },
  ];

  const w2 = createInitialWorldState();
  w2.world.name = 'Autumn Turf Timeline';
  w2.dms['tokai-teio'] = [
    { id: 't1', senderId: 'tokai-teio', text: 'Ready for the training run?', createdAt: '2026-12-24T10:00:00.000Z' },
  ];

  const universes: VaultUniverseEntry[] = [
    {
      id: 'uni_vault_primary',
      name: 'Ikuno Dictus My Beloved',
      revision: 12,
      createdAt: '2026-12-20T10:00:00.000Z',
      updatedAt: '2026-12-24T12:05:00.000Z',
      state: w1,
    },
    {
      id: 'uni_vault_alt',
      name: 'Autumn Turf Timeline',
      revision: 3,
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-24T10:00:00.000Z',
      state: w2,
    },
  ];

  const personas: GlobalPersonaTemplate[] = [
    {
      id: 'per_vault_1',
      label: 'Trainer Main',
      displayName: 'TestTrainer',
      handle: 'test_trainer',
      role: 'Tracen Strategist',
      bio: 'Analytical trainer.',
      description: 'Focuses on steady pacing.',
      avatarUrl: '',
      avatarColor: '#1D9BF0',
      createdAt: '2026-12-20T10:00:00.000Z',
      updatedAt: '2026-12-24T10:00:00.000Z',
    },
  ];

  return { universes, personas };
}

async function main() {
  console.log('Running UmaX Browser Vault (IndexedDB) verification suite...\n');
  const adapter = new InMemoryVaultAdapter();
  const accountA = {
    id: 'acc_old_container',
    username: 'VaultTester',
    publicHandle: 'vault_tester',
    isCreator: false,
  };
  const accountB = {
    id: 'acc_other_user',
    username: 'OtherPerson',
    publicHandle: 'other_person',
    isCreator: false,
  };
  const rich = makeRichWorld();

  await test('creates verified snapshot with SHA-256 read-back & no secret fields', async () => {
    const res = await saveBrowserVaultSnapshot({
      account: accountA,
      universes: rich.universes,
      personas: rich.personas,
      reason: 'auto',
      origin: 'https://ais-pre-test.example',
      adapter,
    });
    assert.equal(res.ok, true);
    assert.ok(res.snapshot);
    assert.equal(res.snapshot!.stats.universeCount, 2);
    assert.equal(res.snapshot!.stats.dmCount, 4);
    assert.equal(res.snapshot!.stats.groupChatCount, 1);
    assert.equal(res.snapshot!.stats.groupMessageCount, 2);
    assert.equal(res.snapshot!.stats.personaCount, 1);
    assert.equal(res.snapshot!.stats.memoriesCount, 1);
    assert.equal(res.snapshot!.stats.titlesCount, 1);
    assert.equal(
      Object.keys(res.snapshot!.account).some((k) => /pass|secret|hash|token|recovery/i.test(k)),
      false
    );
  });

  await test('skips redundant auto write when content fingerprint is unchanged', async () => {
    const before = adapter.putCount;
    const res = await saveBrowserVaultSnapshot({
      account: accountA,
      universes: rich.universes,
      personas: rich.personas,
      reason: 'auto',
      adapter,
    });
    assert.equal(res.ok, true);
    assert.equal(res.skipped, true);
    assert.equal(adapter.putCount, before);
  });

  await test('writes new verified snapshot when DM/Bond changes & survives simulated refresh', async () => {
    const updated = structuredClone(rich.universes);
    updated[0].state.dms['ikuno-dictus'].push({
      id: 'm4',
      senderId: 'ikuno-dictus',
      text: 'I reviewed the final split times.',
      createdAt: '2026-12-24T12:10:00.000Z',
    });
    const res = await saveBrowserVaultSnapshot({
      account: accountA,
      universes: updated,
      personas: rich.personas,
      reason: 'auto-5m',
      adapter,
    });
    assert.equal(res.ok, true);
    assert.equal(res.skipped, undefined);

    const reloaded = await listValidBrowserVaultSnapshots('VaultTester', adapter);
    assert.equal(reloaded.length, 2);
    assert.equal(reloaded[0].stats.dmCount, 5);
  });

  await test('preserves previous valid snapshots on quota error and read-back corruption', async () => {
    const countBefore = (await listValidBrowserVaultSnapshots('VaultTester', adapter)).length;

    adapter.failNextPut = new Error('QuotaExceededError: storage limit exceeded');
    const quotaRes = await saveBrowserVaultSnapshot({
      account: accountA,
      universes: rich.universes,
      personas: rich.personas,
      reason: 'manual',
      force: true,
      adapter,
    });
    assert.equal(quotaRes.ok, false);
    assert.equal(quotaRes.code, 'QUOTA');

    adapter.corruptNextReadOnce = true;
    const verifyFail = await saveBrowserVaultSnapshot({
      account: accountA,
      universes: rich.universes,
      personas: rich.personas,
      reason: 'manual',
      force: true,
      adapter,
    });
    assert.equal(verifyFail.ok, false);
    assert.equal(verifyFail.code, 'VERIFY_FAILED');

    const countAfter = (await listValidBrowserVaultSnapshots('VaultTester', adapter)).length;
    assert.equal(countAfter, countBefore);
  });

  await test('rejects tampered checksum and wrong-account snapshot access', async () => {
    const snaps = await listValidBrowserVaultSnapshots('VaultTester', adapter);
    const wrongOwner = await validateVaultSnapshot(snaps[0], accountB.username);
    assert.equal(wrongOwner.ok, false);

    const tampered = structuredClone(snaps[0]);
    tampered.universes[0].state.relations['ikuno-dictus'].affinity = 99;
    const badCheck = await validateVaultSnapshot(tampered, accountA.username);
    assert.equal(badCheck.ok, false);

    const bobList = await listValidBrowserVaultSnapshots(accountB.username, adapter);
    assert.equal(bobList.length, 0);
  });

  await test('detects server wipe with new account ID & prompts recovery', async () => {
    const snaps = await listValidBrowserVaultSnapshots('VaultTester', adapter);
    const freshEmptyState = createInitialWorldState();
    freshEmptyState.dms['ikuno-dictus'] = [
      { id: 'w1', senderId: 'ikuno-dictus', text: 'Welcome!', createdAt: new Date().toISOString() },
    ];
    const comp = await compareVaultWithServer({
      account: { ...accountA, id: 'acc_brand_new_after_wipe' },
      serverUniverses: [
        {
          id: 'uni_fresh_empty',
          name: 'Universe 1',
          revision: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          state: freshEmptyState,
        },
      ],
      serverPersonas: [],
      serverUpdatedAt: new Date().toISOString(),
      vaultSnapshots: snaps,
    });
    assert.equal(comp.status, 'server-empty-or-missing');
    assert.equal(comp.shouldPrompt, true);
    assert.equal(comp.sameAccountId, false);
  });

  await test('protects newer server data (never prompts blind overwrite)', async () => {
    const snaps = await listValidBrowserVaultSnapshots('VaultTester', adapter);
    const newerServerUniverses = structuredClone(rich.universes);
    for (let i = 0; i < 6; i++) {
      newerServerUniverses[0].state.dms['ikuno-dictus'].push({
        id: `srv_${i}`,
        senderId: 'user',
        text: `Newer server message ${i}`,
        createdAt: new Date(Date.now() + 600_000).toISOString(),
      });
    }
    const comp = await compareVaultWithServer({
      account: accountA,
      serverUniverses: newerServerUniverses,
      serverPersonas: rich.personas,
      serverUpdatedAt: new Date(Date.now() + 600_000).toISOString(),
      vaultSnapshots: snaps,
    });
    assert.equal(comp.status, 'server-newer');
    assert.equal(comp.shouldPrompt, false);
  });

  await test('detects diverged versions clearly so user can choose', async () => {
    const snaps = await listValidBrowserVaultSnapshots('VaultTester', adapter);
    const diverged = structuredClone(rich.universes);
    diverged[0].state.dms['ikuno-dictus'] = [
      { id: 'd1', senderId: 'user', text: 'Branch A', createdAt: '2026-12-24T12:08:00.000Z' },
      { id: 'd2', senderId: 'user', text: 'Branch B', createdAt: '2026-12-24T12:08:01.000Z' },
      { id: 'd3', senderId: 'user', text: 'Branch C', createdAt: '2026-12-24T12:08:02.000Z' },
      { id: 'd4', senderId: 'user', text: 'Branch D', createdAt: '2026-12-24T12:08:03.000Z' },
    ];
    diverged[0].state.relations['ikuno-dictus'].memories = ['A completely different memory'];
    const comp = await compareVaultWithServer({
      account: accountA,
      serverUniverses: diverged,
      serverPersonas: rich.personas,
      serverUpdatedAt: snaps[0].savedAt,
      vaultSnapshots: snaps,
    });
    assert.equal(comp.status, 'diverged');
    assert.equal(comp.shouldPrompt, true);
  });

  await test('end-to-end restore from Browser Vault into isolated temp server DB preserves all data & blocks cross-account', async () => {
    const originalDataDir = process.env.UMAX_DATA_DIR;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-vault-e2e-'));
    try {
      process.env.UMAX_DATA_DIR = tmpDir;
      resetDbCacheForTesting();

      const regUser = registerAccount({
        username: 'VaultTester',
        publicHandle: 'vault_tester',
        password: 'VaultStrongPassword!99',
      });
      const regOther = registerAccount({
        username: 'OtherPerson',
        publicHandle: 'other_person',
        password: 'OtherStrongPassword!99',
      });
      assert.equal(regUser.ok, true);
      assert.equal(regOther.ok, true);
      if (!regUser.ok || !regOther.ok) return;

      const snaps = await listValidBrowserVaultSnapshots('VaultTester', adapter);
      const bundle = await vaultSnapshotToPortableBundle(snaps[0], {
        id: regUser.account.id,
        username: regUser.account.username,
        publicHandle: regUser.account.publicHandle,
        isCreator: regUser.account.isCreator,
      });

      // Cross-account import must be rejected (403)
      const crossAttempt = restoreAccountBackupBundle(regOther.account, bundle);
      assert.equal(crossAttempt.ok, false);
      if (!crossAttempt.ok) assert.equal(crossAttempt.status, 403);

      // Same-account restore succeeds & keeps all fields intact
      const restored = restoreAccountBackupBundle(regUser.account, bundle);
      assert.equal(restored.ok, true);
      if (!restored.ok) return;
      assert.equal(restored.universesCreated, 2);
      assert.equal(restored.personasRestored, 1);

      // Reload from disk after simulated restart
      resetDbCacheForTesting();
      const unis = listUniversesForAccount(regUser.account.id);
      assert.equal(unis.length, 2);
      const primary = unis.find((u) => u.name === 'Ikuno Dictus My Beloved');
      assert.ok(primary);
      const loaded = getUniverseForAccount(regUser.account.id, primary!.id);
      assert.ok(loaded);
      assert.equal(loaded!.state.dms['ikuno-dictus'].length, 4);
      assert.equal(loaded!.state.groupChats?.length, 1);
      assert.equal(loaded!.state.groupChats?.[0].messages.length, 2);
      assert.equal(loaded!.state.relations['ikuno-dictus'].affinity, 42.5);
      assert.equal(loaded!.state.relations['ikuno-dictus'].nickname, 'Glasses Ace');
      assert.equal(loaded!.state.relations['ikuno-dictus'].relationshipDimensions?.emotional, 55);
      assert.equal(loaded!.state.relations['ikuno-dictus'].memories?.[0], 'Reviewed Arima Kinen tape together after rain.');
      assert.equal(loaded!.state.relations['ikuno-dictus'].unlockedTitles?.[0], "The Creator's Not-So-Secret Favorite");
      assert.equal(loaded!.state.dms['ikuno-dictus'][1].replyTo?.messageId, 'm1');
      assert.equal(loaded!.state.dms['ikuno-dictus'][1].reactions?.[0].emoji, '❤️');

      const personas = listPersonasForAccount(regUser.account);
      assert.equal(personas.length, 1);
      assert.equal(personas[0].displayName, 'TestTrainer');
      assert.equal(normalizeVaultAccountKey('VaultTester'), 'vaulttester');
    } finally {
      resetDbCacheForTesting();
      if (originalDataDir === undefined) delete process.env.UMAX_DATA_DIR;
      else process.env.UMAX_DATA_DIR = originalDataDir;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  console.log(`\nAll ${passed} Browser Vault tests PASSED.`);
}

main().catch((err) => {
  console.error('Browser Vault test suite FAILED:', err);
  process.exit(1);
});
