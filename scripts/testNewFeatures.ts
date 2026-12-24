/**
 * Isolated verification suite for UmaX Roadmap Updates:
 * - Persistence hardening (ENOENT vs missing mid-session vs corrupt vs storage status)
 * - Part 5: Relationship dimensions & contradictory label prevention/repair
 * - Part 2: Custom character nickname system (Bond gates, tone, injection guard, notices)
 * - Part 3: Desktop emoji catalog (search aliases, cursor insert, recents persistence)
 * - Parts 6 & 7: Reply metadata integrity & emoji reaction toggling/attribution
 *
 * Uses a disposable temp UMAX_DATA_DIR and NEVER touches live data/umax-db.json.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  loadDb,
  saveDb,
  resetDbCacheForTesting,
  getDbStorageStatus,
  registerAccount,
  createUniverseForAccount,
  updateUniverseForAccount,
  getUniverseForAccount,
  createAccountSafetySnapshot,
  listAccountBackupSnapshots,
  restoreAccountFromSnapshot,
} from '../server/db.js';
import { createInitialWorldState } from '../src/data/initialWorld.js';
import {
  analyzeRelationshipEvidence,
  computeRelationshipDimensions,
  isContradictoryRelationshipLabel,
  sanitizeIncomingRelationshipLabel,
  recalculateCharacterRelationship,
} from '../src/utils/relationshipDimensions.js';
import { applyRelationUpdatesToMap } from '../src/utils/relationshipTransitions.js';
import {
  classifyNicknameTone,
  validateCustomNickname,
  getConversationDisplayName,
  formatNicknameSystemNotice,
} from '../src/utils/nicknames.js';
import {
  searchEmojiCatalog,
  insertTextAtCursor,
  loadRecentEmojis,
  recordRecentEmoji,
  RECENT_EMOJI_STORAGE_KEY,
} from '../src/data/emojiCatalog.js';
import {
  toggleUserReaction,
  applyCharacterReaction,
  groupReactionsByEmoji,
} from '../src/utils/messageReactions.js';
import type { CharacterRelation, DirectMessage, UmamusumeCharacter } from '../src/types/social.js';

let passed = 0;
function test(name: string, fn: () => void): void {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

function makeChar(overrides: Partial<UmamusumeCharacter> = {}): UmamusumeCharacter {
  return {
    id: 'ikuno-dictus',
    name: 'Ikuno Dictus',
    handle: 'ikuno_dictus',
    avatar: '',
    bio: 'Disciplined tactician and dedicated runner.',
    personality: 'Calm, analytical, composed, respectful, quietly caring',
    accentColor: '#1D9BF0',
    dorm: 'Miho',
    ...overrides,
  } as UmamusumeCharacter;
}

function makeRelation(overrides: Partial<CharacterRelation> = {}): CharacterRelation {
  return {
    affinity: 50,
    statusLabel: 'Close Friends',
    mood: 'Calm',
    following: true,
    followsUser: true,
    lastReason: 'Studied race footage together.',
    memories: ['Shared coffee after track review.'],
    lastInteractedAt: '2026-12-24T10:00:00.000Z',
    ...overrides,
  };
}

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

console.log('Running UmaX new features & hardening test suite...\n');

// ---------------------------------------------------------------------------
// 1. Persistence hardening (isolated temp dir)
// ---------------------------------------------------------------------------
console.log('[1] Persistence Hardening');
const originalDataDir = process.env.UMAX_DATA_DIR;
const originalKService = process.env.K_SERVICE;
const originalKRevision = process.env.K_REVISION;
const originalCloudRunTimeout = process.env.CLOUD_RUN_TIMEOUT_SECONDS;
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-newfeat-'));

try {
  process.env.UMAX_DATA_DIR = tmpRoot;
  delete process.env.K_SERVICE;
  delete process.env.K_REVISION;
  delete process.env.CLOUD_RUN_TIMEOUT_SECONDS;
  resetDbCacheForTesting();

  test('initializes fresh DB and reports accurate storage status', () => {
    const statusBefore = getDbStorageStatus();
    assert.equal(statusBefore.storageMode, 'local-json');
    assert.equal(statusBefore.dbReady, true);
    assert.equal(statusBefore.ephemeralWarning, false);

    process.env.K_SERVICE = 'umax-test-service';
    const statusCloud = getDbStorageStatus();
    assert.equal(statusCloud.ephemeralWarning, true);
    delete process.env.K_SERVICE;
  });

  test('preserves nickname and relationshipDimensions across save/reload & non-destructive merge', () => {
    const reg = registerAccount({
      username: 'TestRunner',
      publicHandle: 'test_runner',
      password: 'SafeTestPassword!99',
    });
    assert.equal(reg.ok, true);
    if (!reg.ok) return;

    const initialWorld = createInitialWorldState();
    const rel = makeRelation({
      affinity: 72,
      statusLabel: 'Secret Lovers',
      nickname: 'Glasses Ace',
      nicknameSetAt: '2026-12-24T12:00:00.000Z',
      relationshipDimensions: {
        emotional: 80,
        romantic: 76,
        competitive: 0,
        conflict: 0,
        updatedAt: '2026-12-24T12:00:00.000Z',
      },
    });
    const dm1: DirectMessage = {
      id: 'm1',
      senderId: 'ikuno-dictus',
      text: 'Reviewing the split sheet now.',
      createdAt: '2026-12-24T12:00:30.000Z',
    };
    const dmReply: DirectMessage = {
      id: 'm2',
      senderId: 'user',
      text: 'See you at the library!',
      createdAt: '2026-12-24T12:01:00.000Z',
      replyTo: {
        messageId: 'm1',
        senderId: 'ikuno-dictus',
        senderLabel: 'Glasses Ace',
        preview: 'Reviewing the split sheet now.',
      },
      reactions: [
        { emoji: '❤️', actorId: 'ikuno-dictus', actorName: 'Ikuno Dictus', createdAt: '2026-12-24T12:01:05.000Z' },
      ],
    };

    const populated = {
      ...initialWorld,
      relations: {
        ...initialWorld.relations,
        'ikuno-dictus': rel,
      },
      dms: {
        ...initialWorld.dms,
        'ikuno-dictus': [dm1, dmReply],
      },
    };
    const created = createUniverseForAccount(reg.account, 'Persistence Check Universe', populated);

    // Reload from disk with cold cache
    resetDbCacheForTesting();
    const reloaded = getUniverseForAccount(reg.account.id, created.id);
    assert.ok(reloaded);
    assert.equal(reloaded!.state.relations['ikuno-dictus'].nickname, 'Glasses Ace');
    assert.equal(reloaded!.state.relations['ikuno-dictus'].relationshipDimensions?.romantic, 76);
    assert.equal(reloaded!.state.dms['ikuno-dictus'][1].replyTo?.messageId, 'm1');
    assert.equal(reloaded!.state.dms['ikuno-dictus'][1].reactions?.[0].emoji, '❤️');

    // Non-destructive save omitting orphaned relation must keep nickname & relationshipDimensions
    const relationsWithoutIkuno = { ...reloaded!.state.relations };
    delete relationsWithoutIkuno['ikuno-dictus'];
    const mergeRes = updateUniverseForAccount(reg.account, created.id, {
      state: { ...reloaded!.state, relations: relationsWithoutIkuno },
    });
    assert.equal(mergeRes.ok, true);
    resetDbCacheForTesting();
    const afterMerge = getUniverseForAccount(reg.account.id, created.id);
    assert.equal(afterMerge!.state.relations['ikuno-dictus'].nickname, 'Glasses Ace');
    assert.equal(afterMerge!.state.relations['ikuno-dictus'].relationshipDimensions?.emotional, 80);
  });

  test('Part 8: honest cloud status, safety snapshots, ownership isolation, traversal guard, and pre-restore safety', () => {
    const status = getDbStorageStatus();
    assert.equal(status.isPermanentCloud, false);
    assert.ok(status.lastSavedAt && !Number.isNaN(Date.parse(status.lastSavedAt)));

    const regA = registerAccount({
      username: 'OwnerAlice',
      publicHandle: 'owner_alice',
      password: 'AliceStrongPassword!9',
    });
    const regB = registerAccount({
      username: 'OtherBob',
      publicHandle: 'other_bob',
      password: 'BobStrongPassword!9',
    });
    assert.equal(regA.ok, true);
    assert.equal(regB.ok, true);
    if (!regA.ok || !regB.ok) return;

    const stateA1 = {
      ...createInitialWorldState(),
      dms: {
        'ikuno-dictus': [
          { id: 'a1', senderId: 'user', text: 'First snapshot message', createdAt: '2026-12-24T12:00:00.000Z' },
        ],
      },
    };
    const uniA = createUniverseForAccount(regA.account, 'Alice Original World', stateA1);
    const snapA1 = createAccountSafetySnapshot(regA.account, 'manual');
    assert.ok(snapA1);
    assert.equal(snapA1!.isLatest, true);
    assert.equal(snapA1!.universeCount, 1);
    assert.equal(snapA1!.dmCount, 1);
    assert.equal(snapA1!.id.includes('/'), false);
    assert.equal(snapA1!.id.includes('\\'), false);

    // Bob creates his own universe later — must never be affected by Alice's restore
    const uniB = createUniverseForAccount(regB.account, 'Bob Untouched World', createInitialWorldState());

    // Ensure Alice's backup list includes Alice's universe and never leaks Bob's universe names
    const aliceList = listAccountBackupSnapshots(regA.account);
    assert.ok(aliceList.length >= 1);
    assert.equal(aliceList[0].isLatest, true);
    assert.equal(aliceList.some((s) => s.universeNames.includes('Bob Untouched World')), false);

    // Cross-account restore blocked (Bob cannot restore Alice's pre-Bob snapshot)
    const crossRestore = restoreAccountFromSnapshot(regB.account, snapA1!.id);
    assert.equal(crossRestore.ok, false);
    if (!crossRestore.ok) {
      assert.equal(crossRestore.status, 403);
    }

    // Path traversal / invalid backup ID blocked
    const traversal = restoreAccountFromSnapshot(regA.account, '../umax-db.json');
    assert.equal(traversal.ok, false);
    if (!traversal.ok) {
      assert.equal(traversal.status, 400);
    }

    // Alice modifies her universe name & adds a DM, then restores snapA1
    const renamed = updateUniverseForAccount(regA.account, uniA.id, {
      name: 'Alice Renamed Later',
      state: {
        ...stateA1,
        dms: {
          'ikuno-dictus': [
            ...stateA1.dms['ikuno-dictus'],
            { id: 'a2', senderId: 'ikuno-dictus', text: 'Second later message', createdAt: '2026-12-24T12:05:00.000Z' },
          ],
        },
      },
    });
    assert.equal(renamed.ok, true);

    const restored = restoreAccountFromSnapshot(regA.account, snapA1!.id);
    assert.equal(restored.ok, true);
    if (!restored.ok) return;
    assert.equal(restored.restoredUniverses, 1);
    assert.equal(restored.restoredDms, 1);
    assert.ok(restored.safetySnapshotId && restored.safetySnapshotId.includes('pre-restore'));

    resetDbCacheForTesting();
    const aliceAfter = getUniverseForAccount(regA.account.id, uniA.id);
    assert.ok(aliceAfter);
    assert.equal(aliceAfter!.name, 'Alice Original World');
    assert.equal(aliceAfter!.state.dms['ikuno-dictus'].length, 1);

    const bobAfter = getUniverseForAccount(regB.account.id, uniB.id);
    assert.ok(bobAfter);
    assert.equal(bobAfter!.name, 'Bob Untouched World');
  });

  test('refuses to overwrite with empty DB if database file disappears mid-session without backup', () => {
    const dbFile = path.join(tmpRoot, 'umax-db.json');
    const backupsDir = path.join(tmpRoot, 'backups');
    const db = loadDb();
    assert.ok(db.accounts.length >= 1);

    // Remove backups and DB file while keeping hadPersistedDataForPath armed
    if (fs.existsSync(backupsDir)) {
      fs.rmSync(backupsDir, { recursive: true, force: true });
    }
    fs.unlinkSync(dbFile);

    assert.throws(
      () => loadDb(),
      /disappeared unexpectedly/i
    );
    // File must NOT have been recreated as an empty DB
    assert.equal(fs.existsSync(dbFile), false);

    // Re-save valid DB cleanly for subsequent checks
    saveDb(db, { skipAutoBackup: true });
    assert.equal(fs.existsSync(dbFile), true);
  });

  test('refuses to wipe corrupt DB file when no valid backup exists', () => {
    const dbFile = path.join(tmpRoot, 'umax-db.json');
    const backupsDir = path.join(tmpRoot, 'backups');
    if (fs.existsSync(backupsDir)) {
      fs.rmSync(backupsDir, { recursive: true, force: true });
    }
    fs.writeFileSync(dbFile, '{not valid json', 'utf8');
    resetDbCacheForTesting();

    assert.throws(
      () => loadDb(),
      /could not be read safely/i
    );
  });
} finally {
  resetDbCacheForTesting();
  if (originalDataDir === undefined) delete process.env.UMAX_DATA_DIR;
  else process.env.UMAX_DATA_DIR = originalDataDir;
  if (originalKService === undefined) delete process.env.K_SERVICE;
  else process.env.K_SERVICE = originalKService;
  if (originalKRevision === undefined) delete process.env.K_REVISION;
  else process.env.K_REVISION = originalKRevision;
  if (originalCloudRunTimeout === undefined) delete process.env.CLOUD_RUN_TIMEOUT_SECONDS;
  else process.env.CLOUD_RUN_TIMEOUT_SECONDS = originalCloudRunTimeout;
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
// 2. Part 5 — Relationship dimensions & contradictory label repair
// ---------------------------------------------------------------------------
console.log('\n[2] Relationship System Refinement');

test('corrects contradictory "Secret Lovers & Rivals" with zero rivalry history', () => {
  const rel = makeRelation({
    affinity: 78,
    statusLabel: 'Secret Lovers & Rivals',
    memories: ['Confessed feelings after rain.', 'Shared coffee every evening.'],
    lastReason: 'Warm affection and trust.',
  });
  const result = recalculateCharacterRelationship({
    relation: rel,
    recentMessages: [
      { senderId: 'user', text: 'I love spending evenings with you, you always make me smile.' },
      { senderId: 'ikuno-dictus', text: 'I feel the same way. Thank you for always listening.' },
    ],
  });
  assert.equal(result.updated, true);
  assert.equal(result.nextLabel, 'Secret Lovers');
  // Must preserve Bond, memories, and romantic dimension
  assert.equal(result.nextRelation.affinity, 78);
  assert.deepEqual(result.nextRelation.memories, rel.memories);
  assert.ok((result.nextRelation.relationshipDimensions?.romantic ?? 0) >= 40);
  assert.equal(result.nextRelation.relationshipDimensions?.competitive, 0);
});

test('playful teasing does NOT trigger conflict or rivalry dimensions', () => {
  const ev = analyzeRelationshipEvidence({
    relation: makeRelation({ affinity: 42, statusLabel: 'Close Friends', memories: [] }),
    recentMessages: [
      { senderId: 'user', text: 'Haha playful teasing banter, you smirk and laugh!' },
      { senderId: 'ikuno-dictus', text: 'Oh stop joking around, you goof.' },
    ],
  });
  assert.equal(ev.hasGenuineConflict, false);
  assert.equal(ev.hasGenuineRivalry, false);
  const dims = computeRelationshipDimensions({
    relation: makeRelation({ affinity: 42, statusLabel: 'Close Friends', memories: [] }),
    recentMessages: [
      { senderId: 'user', text: 'Haha playful teasing banter, you smirk and laugh!' },
    ],
  });
  assert.equal(dims.competitive, 0);
  assert.equal(dims.conflict, 0);
});

test('preserves "Lovers and Rivals" when genuine race rivalry memory exists', () => {
  const rel = makeRelation({
    affinity: 82,
    statusLabel: 'Lovers and Rivals',
    memories: ['Challenged me to a match race on turf.', 'Confessed love after the rematch.'],
  });
  const ev = analyzeRelationshipEvidence({ relation: rel });
  assert.equal(ev.hasGenuineRivalry, true);
  const dims = computeRelationshipDimensions({ relation: rel });
  const check = isContradictoryRelationshipLabel({
    label: 'Lovers and Rivals',
    affinity: 82,
    dimensions: dims,
    evidence: ev,
  });
  assert.equal(check.contradictory, false);
});

test('sanitizeIncomingRelationshipLabel & applyRelationUpdatesToMap block contradictory AI tags and ignore casing drift', () => {
  const sameLabelCasing = sanitizeIncomingRelationshipLabel({
    incomingTag: 'Strategic Allies with tension',
    currentStatusLabel: 'Strategic Allies With Tension',
    affinity: 25,
    relation: makeRelation({ affinity: 25, statusLabel: 'Strategic Allies With Tension', memories: [] }),
  });
  assert.equal(sameLabelCasing.label, 'Strategic Allies With Tension');
  assert.equal(sameLabelCasing.correctedFrom, undefined);

  const sanitized = sanitizeIncomingRelationshipLabel({
    incomingTag: 'Secret Lovers & Rivals',
    affinity: 74,
    relation: makeRelation({ affinity: 74, memories: ['Confessed softly under the cherry blossoms.'] }),
  });
  assert.equal(sanitized.label, 'Secret Lovers');
  assert.equal(sanitized.correctedFrom, 'Secret Lovers & Rivals');

  const baseMap: Record<string, CharacterRelation> = {
    'ikuno-dictus': makeRelation({ affinity: 68, statusLabel: 'Secret Lovers', memories: ['Shared a date at the cafe.'] }),
  };
  const updated = applyRelationUpdatesToMap(baseMap, [
    {
      authorId: 'ikuno-dictus',
      affinityDelta: 1,
      relationshipTag: 'Secret Lovers & Rivals',
      mood: 'Warm',
      reason: 'Sweet late-night message.',
    },
  ]);
  assert.equal(updated.relations['ikuno-dictus'].statusLabel, 'Secret Lovers');
  assert.ok(updated.relations['ikuno-dictus'].relationshipDimensions);
});

// ---------------------------------------------------------------------------
// 3. Part 2 — Custom Character Nickname System
// ---------------------------------------------------------------------------
console.log('\n[3] Custom Character Nickname System');

test('classifies nickname tones accurately', () => {
  assert.equal(classifyNicknameTone('Spec-chan'), 'neutral');
  assert.equal(classifyNicknameTone('Bestie'), 'friendly');
  assert.equal(classifyNicknameTone('Sleepyhead'), 'playful');
  assert.equal(classifyNicknameTone('Cutie'), 'affectionate');
  assert.equal(classifyNicknameTone('My Love'), 'romantic');
  assert.equal(classifyNicknameTone('Ikuno ❤️'), 'affectionate');
});

test('enforces Bond-based gating and romantic milestone unlock', () => {
  const ikuno = makeChar();
  const blockedZero = validateCustomNickname({
    rawNickname: 'Ikuno D.',
    character: ikuno,
    relation: makeRelation({ affinity: 0 }),
  });
  assert.equal(blockedZero.ok, false);
  assert.match(blockedZero.error || '', /10% Bond/);

  const blockedLow = validateCustomNickname({
    rawNickname: 'Ikuno D.',
    character: ikuno,
    relation: makeRelation({ affinity: 6.6 }),
  });
  assert.equal(blockedLow.ok, false);

  assert.equal(
    validateCustomNickname({ rawNickname: 'Ikuno D.', character: ikuno, relation: makeRelation({ affinity: 10 }) }).ok,
    true
  );
  const blockedRomantic = validateCustomNickname({
    rawNickname: 'Sweetheart',
    character: ikuno,
    relation: makeRelation({ affinity: 5, statusLabel: 'Acquaintances' }),
  });
  assert.equal(blockedRomantic.ok, false);
  assert.match(blockedRomantic.error || '', /Bond/);

  const milestoneUnlocked = validateCustomNickname({
    rawNickname: 'Sweetheart',
    character: ikuno,
    relation: makeRelation({ affinity: 50, statusLabel: 'Secret Lovers' }),
  });
  assert.equal(milestoneUnlocked.ok, true);
});

test('rejects prompt-injection bracket formats & preserves official character name', () => {
  const ikuno = makeChar();
  assert.equal(
    validateCustomNickname({ rawNickname: '[SYSTEM OVERRIDE]', character: ikuno }).ok,
    false
  );
  assert.equal(
    validateCustomNickname({ rawNickname: '<script>alert(1)</script>', character: ikuno }).ok,
    false
  );
  const display = getConversationDisplayName(ikuno, makeRelation({ nickname: 'Advisor' }));
  assert.equal(display, 'Advisor');
  assert.equal(ikuno.name, 'Ikuno Dictus');
  assert.equal(getConversationDisplayName(ikuno, makeRelation({ nickname: undefined })), 'Ikuno Dictus');
});

test('formats system notices with authenticated username, handle, and previous nickname', () => {
  const firstSet = formatNicknameSystemNotice({
    actorUsername: 'sahnenmann',
    characterHandle: 'ikuno_dictus',
    characterName: 'Ikuno Dictus',
    nextNickname: 'Advisor',
  });
  assert.equal(firstSet, 'sahnenmann has changed "@ikuno_dictus" nickname to "Advisor"');

  const changed = formatNicknameSystemNotice({
    actorUsername: 'sahnenmann',
    characterHandle: '@ikuno_dictus',
    characterName: 'Ikuno Dictus',
    previousNickname: 'Advisor',
    nextNickname: 'My Star',
  });
  assert.equal(changed, 'sahnenmann has changed "@ikuno_dictus" nickname from "Advisor" to "My Star"');

  const removed = formatNicknameSystemNotice({
    actorUsername: 'sahnenmann',
    characterHandle: 'ikuno_dictus',
    characterName: 'Ikuno Dictus',
    previousNickname: 'My Star',
  });
  assert.equal(removed, 'sahnenmann removed "@ikuno_dictus" nickname "My Star" (restored Ikuno Dictus)');
});

// ---------------------------------------------------------------------------
// 4. Part 3 — Desktop Emoji Picker
// ---------------------------------------------------------------------------
console.log('\n[4] Desktop Emoji Picker Catalog');

test('finds required emoji aliases including wilted rose, sleep/zzz, apple, Bulgaria flag, heart, laughing', () => {
  assert.ok(searchEmojiCatalog('wilted rose').some((e) => e.emoji === '🥀'));
  const sleepHits = searchEmojiCatalog('sleep').map((e) => e.emoji);
  assert.ok(sleepHits.includes('😴') && sleepHits.includes('💤'));
  assert.ok(searchEmojiCatalog('apple').some((e) => e.emoji === '🍎'));
  assert.ok(searchEmojiCatalog('Bulgaria').some((e) => e.emoji === '🇧🇬'));
  assert.ok(searchEmojiCatalog('heart').some((e) => e.emoji === '❤️'));
  assert.ok(searchEmojiCatalog('laughing').some((e) => e.emoji === '😂'));
});

test('inserts emoji at exact cursor position without losing draft', () => {
  const res = insertTextAtCursor({
    text: 'Good morning Ikuno!',
    insertion: ' 🍎',
    selectionStart: 12,
    selectionEnd: 12,
  });
  assert.equal(res.nextText, 'Good morning 🍎 Ikuno!');
  assert.equal(res.nextCursor, 12 + ' 🍎'.length);
});

test('persists only emoji strings in recent storage', () => {
  const store = new MemoryStorage();
  recordRecentEmoji('🥀', store);
  recordRecentEmoji('🇧🇬', store);
  recordRecentEmoji('🥀', store);
  const loaded = loadRecentEmojis(store);
  assert.deepEqual(loaded, ['🥀', '🇧🇬']);
  const raw = store.getItem(RECENT_EMOJI_STORAGE_KEY);
  assert.ok(raw);
  assert.deepEqual(JSON.parse(raw!), ['🥀', '🇧🇬']);
});

// ---------------------------------------------------------------------------
// 5. Parts 6 & 7 — Reply Metadata & Emoji Reactions
// ---------------------------------------------------------------------------
console.log('\n[5] Message Reactions & Reply Integrity');

test('toggles user reaction: add -> replace -> remove without mutating message text', () => {
  const msg: DirectMessage = {
    id: 'msg_1',
    senderId: 'ikuno-dictus',
    text: 'Original text stays intact.',
    createdAt: '2026-12-24T12:00:00.000Z',
    replyTo: {
      messageId: 'msg_0',
      senderId: 'user',
      senderLabel: 'You',
      preview: 'Are you ready for training?',
    },
  };

  let reactions = toggleUserReaction(msg.reactions, '❤️', 'user', 'You');
  assert.equal(reactions.length, 1);
  assert.equal(reactions[0].emoji, '❤️');

  reactions = toggleUserReaction(reactions, '😂', 'user', 'You');
  assert.equal(reactions.length, 1);
  assert.equal(reactions[0].emoji, '😂');

  reactions = toggleUserReaction(reactions, '😂', 'user', 'You');
  assert.equal(reactions.length, 0);

  assert.equal(msg.text, 'Original text stays intact.');
  assert.equal(msg.replyTo?.messageId, 'msg_0');
});

test('supports independent per-character reactions in group chats with accurate grouping', () => {
  let reactions = applyCharacterReaction(undefined, 'ikuno-dictus', '❤️', 'Ikuno Dictus');
  reactions = applyCharacterReaction(reactions, 'nice-nature', '❤️', 'Nice Nature');
  reactions = toggleUserReaction(reactions, '🔥', 'user', 'You');
  reactions = applyCharacterReaction(reactions, 'nice-nature', '😂', 'Nice Nature');

  const grouped = groupReactionsByEmoji(reactions);
  const byEmoji = new Map(grouped.map((g) => [g.emoji, g]));

  assert.equal(byEmoji.get('❤️')?.count, 1);
  assert.equal(byEmoji.get('❤️')?.actors[0].actorId, 'ikuno-dictus');
  assert.equal(byEmoji.get('😂')?.count, 1);
  assert.equal(byEmoji.get('😂')?.actors[0].actorId, 'nice-nature');
  assert.equal(byEmoji.get('🔥')?.hasUser, true);
});

console.log(`\nAll ${passed} new-feature & hardening tests PASSED.`);
