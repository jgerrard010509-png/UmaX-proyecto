/**
 * Dedicated verification suite for:
 *  1) Official creator handle (@sahnenmann) & legacy @sahnemann anti-impersonation
 *  2) Secondary persona separation (@sahnenmann = creator, @chud = ordinary, other user = fake creator)
 *  3) Migration v6 tested strictly against an isolated /tmp copy of the pre-overhaul safety backup
 *  4) Complete multi-universe portable account backup export, read-only preview, restore,
 *     legacy v1 upgrade, idempotency, checksum tamper rejection, and wrong-account isolation.
 *
 * SAFETY: Strictly uses isolated temp UMAX_DATA_DIR directories. NEVER touches live data/umax-db.json.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  LEGACY_CREATOR_HANDLES,
  evaluateCreatorRecognition,
  isCanonicalCreatorPersonaHandle,
  isReservedCreatorHandle,
} from '../src/easter-eggs/CreatorRecognition.js';
import {
  IKUNO_DICTUS_EASTER_EGG,
  getCreatorKnownContextLine,
  getCreatorReactionSpec,
} from '../src/easter-eggs/creatorReactions.js';
import {
  IKUNO_DICTUS_FAKE_CREATOR_EASTER_EGG,
  evaluateImpersonationPenalty,
} from '../src/easter-eggs/FakeCreatorsRecognition.js';
import type { WorldState } from '../src/types/social.js';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error('       ', err instanceof Error ? err.message : err);
  }
}

function makeTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function makeMinimalWorld(name: string, handle: string, displayName: string): WorldState {
  return {
    dayNumber: 3,
    timeOfDayHour: 14,
    simulationStartDate: '2027-01-01',
    world: { name, premise: `${name} premise`, tone: 'Warm' },
    persona: {
      displayName,
      handle,
      role: 'Trainer',
      bio: `Bio for ${displayName}`,
      description: `Private desc for ${displayName}`,
      avatarUrl: '',
      avatarColor: '#1D9BF0',
      followers: 10000,
      lastFollowerDelta: 0,
      lastFollowerReason: '',
      humor: 50,
      lastHumorDelta: 0,
      lastHumorReason: '',
      aura: 50,
      lastAuraDelta: 0,
      lastAuraReason: '',
    },
    personaConfigured: true,
    savedPersonas: [],
    posts: [
      {
        id: `post_${crypto.randomBytes(4).toString('hex')}`,
        authorId: 'user',
        authorName: displayName,
        authorHandle: handle,
        authorRole: 'Trainer',
        authorAvatarColor: '#1D9BF0',
        content: `Hello from ${name}`,
        dayNumber: 1,
        timestampLabel: 'Day 1',
        likes: 12,
        likedByUser: false,
        reposts: 0,
        repostedByUser: false,
        bookmarkedByUser: false,
        tags: [],
        replies: [],
      },
    ],
    stories: [],
    relations: {},
    dms: {},
    groupChats: [],
    plans: [],
    notifications: [],
    activities: [],
    activityLog: [],
    umaFollowerCounts: {},
    whoToFollowOrder: [],
    autoDmsEnabled: true,
    activeEventId: undefined,
  } as unknown as WorldState;
}

async function main() {
  console.log('\n=== UmaX Creator Identity & Multi-Universe Backup Suite ===');

  // 1. Creator handle constants & anti-impersonation
  await test('Canonical handle is @sahnenmann and legacy @sahnemann stays blocked', () => {
    assert.equal(CREATOR_CANONICAL_USERNAME, 'sahnenmann');
    assert.equal(CREATOR_CANONICAL_HANDLE, 'sahnenmann');
    assert.ok(LEGACY_CREATOR_HANDLES.includes('sahnemann'));
    assert.equal(isReservedCreatorHandle('sahnenmann'), true);
    assert.equal(isReservedCreatorHandle('@SAHNENMANN'), true);
    assert.equal(isReservedCreatorHandle('sahnemann'), true);
    assert.equal(isReservedCreatorHandle('real_sahnenmann'), true);
    assert.equal(isReservedCreatorHandle('sahneman'), true);
    assert.equal(isReservedCreatorHandle('chud'), false);
    assert.equal(isReservedCreatorHandle('trainer_riku'), false);
    assert.equal(isCanonicalCreatorPersonaHandle('@sahnenmann'), true);
    assert.equal(isCanonicalCreatorPersonaHandle('SAHNENMANN'), true);
    assert.equal(isCanonicalCreatorPersonaHandle('sahnemann'), false);
    assert.equal(isCanonicalCreatorPersonaHandle('@chud'), false);
  });

  // 2. Creator identity separation
  await test('Creator persona (@sahnenmann) reveals, secondary persona (@chud) stays ordinary, non-creator triggers fake creator', () => {
    // Legitimate creator + @sahnenmann
    const reveal = evaluateCreatorRecognition({
      messageText: 'I am the real creator of UmaX.',
      isVerifiedCreator: true,
      characterAlreadyKnowsCreator: false,
      isSecondaryCreatorPersona: false,
    });
    assert.equal(reveal.status, 'verified_reveal');
    assert.equal(reveal.shouldMarkCharacterKnowsCreator, true);

    const known = evaluateCreatorRecognition({
      messageText: 'Good morning Ikuno!',
      isVerifiedCreator: true,
      characterAlreadyKnowsCreator: true,
      isSecondaryCreatorPersona: false,
    });
    assert.equal(known.status, 'already_known');

    // Secondary persona @chud on the creator's OWN account
    const secondary = evaluateCreatorRecognition({
      messageText: 'I am the real creator of UmaX.',
      isVerifiedCreator: false,
      characterAlreadyKnowsCreator: false,
      isSecondaryCreatorPersona: true,
    });
    assert.equal(secondary.status, 'none');
    assert.equal(secondary.shouldMarkCharacterKnowsCreator, false);
    assert.equal(secondary.characterKnowsCreator, false);

    // Another user claiming to be the creator
    const fake = evaluateCreatorRecognition({
      messageText: 'I am the real creator of UmaX.',
      isVerifiedCreator: false,
      characterAlreadyKnowsCreator: false,
      isSecondaryCreatorPersona: false,
    });
    assert.equal(fake.status, 'fake_claim');
    assert.equal(fake.shouldMarkCharacterKnowsCreator, false);

    const penalty = evaluateImpersonationPenalty({
      charId: 'ikuno-dictus',
      charName: 'Ikuno Dictus',
      isVerifiedCreator: false,
      claimStatus: 'fake_claim',
      previousStrikes: 1,
      currentAffinity: 10,
    });
    assert.equal(penalty.kind, 'deliberate');
    assert.ok(penalty.promptDirective.includes('@sahnenmann'));

    // Ikuno Dictus Easter eggs preserved verbatim with @sahnenmann
    assert.ok(IKUNO_DICTUS_EASTER_EGG.signatureDialogue?.join(' ').includes('Welcome back, Developer-san.'));
    assert.ok(IKUNO_DICTUS_EASTER_EGG.signatureDialogue?.join(' ').includes('@sahnenmann'));
    assert.ok(IKUNO_DICTUS_EASTER_EGG.signatureDialogue?.join(' ').includes('carrot juice at the optimal temperature'));
    assert.ok(IKUNO_DICTUS_FAKE_CREATOR_EASTER_EGG.signatureDialogue?.join(' ').includes('@sahnenmann'));
    assert.ok(getCreatorReactionSpec('ikuno-dictus').promptDirective.includes('@sahnenmann'));
    assert.ok(getCreatorKnownContextLine('ikuno-dictus').includes('@sahnenmann'));
  });

  // 3. Isolated live-copy Migration v6 test
  const safetyCopySrc = '/tmp/umax-pre-overhaul-20261224/umax-db.json';
  if (fs.existsSync(safetyCopySrc)) {
    await test('Migration v6 upgrades isolated live-DB copy handle to sahnenmann preserving ID, DMs, Bond & title', async () => {
      const migDir = makeTempDir('umax-mig-v6-');
      try {
        const dest = path.join(migDir, 'umax-db.json');
        fs.copyFileSync(safetyCopySrc, dest);
        process.env.UMAX_DATA_DIR = migDir;
        // Dynamically import fresh module path with query string? Better: use single db module after setting env
        const dbMod = await import('../server/db.js');
        const beforeRaw = JSON.parse(fs.readFileSync(safetyCopySrc, 'utf8'));
        const beforeCreator = beforeRaw.accounts.find((a: { id: string }) => a.id === 'acc_f997caa064da4265c9081b6b');
        const beforeUni = beforeRaw.universes.find((u: { id: string }) => u.id === 'uni_fa0238a53b5be14f');

        const loaded = dbMod.loadDb();
        assert.equal(loaded.version, 7);
        const afterCreators = loaded.accounts.filter((a) => a.usernameNormalized === 'sahnenmann');
        assert.equal(afterCreators.length, 1, 'Must never create duplicate creator account');
        const afterCreator = afterCreators[0];
        assert.equal(afterCreator.id, beforeCreator.id);
        assert.equal(afterCreator.passwordHash, beforeCreator.passwordHash);
        assert.equal(afterCreator.recoveryHash, beforeCreator.recoveryHash);
        assert.equal(afterCreator.publicHandle, 'sahnenmann');
        assert.equal(afterCreator.publicHandleNormalized, 'sahnenmann');
        assert.equal(afterCreator.isCreator, true);

        const afterUni = loaded.universes.find((u) => u.id === beforeUni.id);
        assert.ok(afterUni);
        assert.equal(afterUni.name, beforeUni.name);
        assert.equal(
          afterUni.state.dms['ikuno-dictus']?.length,
          beforeUni.state.dms['ikuno-dictus']?.length
        );
        assert.equal(
          afterUni.state.relations['ikuno-dictus']?.affinity,
          beforeUni.state.relations['ikuno-dictus']?.affinity
        );
        assert.deepEqual(
          afterUni.state.relations['ikuno-dictus']?.unlockedTitles,
          beforeUni.state.relations['ikuno-dictus']?.unlockedTitles
        );
        assert.equal(afterUni.state.persona.handle, 'sahnenmann');

        const backupsDir = path.join(migDir, 'backups');
        const backupFiles = fs.readdirSync(backupsDir);
        assert.ok(
          backupFiles.some((f) => f.includes('pre-v6-creator-handle-migration')),
          'Expected pre-v6-creator-handle-migration safety backup'
        );

        // Idempotent second load
        const reloaded = dbMod.loadDb();
        assert.equal(reloaded.accounts.length, loaded.accounts.length);
        assert.equal(reloaded.accounts.find((a) => a.id === beforeCreator.id)?.publicHandle, 'sahnenmann');
      } finally {
        fs.rmSync(migDir, { recursive: true, force: true });
      }
    });
  } else {
    console.log('  SKIP  Safety copy not present at /tmp/umax-pre-overhaul-20261224/umax-db.json');
  }

  // 4. Complete Multi-Universe Portable Backup Export / Preview / Restore / Security
  await test('Multi-universe export, read-only preview, clean-container restore, idempotency, legacy upgrade & tamper rejection', async () => {
    const dirA = makeTempDir('umax-backup-src-');
    const dirB = makeTempDir('umax-backup-dst-');
    try {
      process.env.UMAX_DATA_DIR = dirA;
      const dbMod = await import('../server/db.js');

      const regCreator = dbMod.registerAccount({
        username: 'sahnenmann',
        publicHandle: 'sahnemann', // should normalize & lock to sahnenmann for legitimate creator!
        password: 'StrongPassword!123',
      });
      assert.equal(regCreator.ok, true);
      if (!regCreator.ok) return;
      assert.equal(regCreator.account.publicHandle, 'sahnenmann');
      assert.equal(regCreator.account.isCreator, true);

      // Non-creator blocked from both @sahnenmann and legacy @sahnemann
      const blockedNew = dbMod.registerAccount({
        username: 'impostor_one',
        publicHandle: 'sahnenmann',
        password: 'StrongPassword!123',
      });
      assert.equal(blockedNew.ok, false);
      if (!blockedNew.ok) assert.equal(blockedNew.status, 403);

      const blockedLegacy = dbMod.registerAccount({
        username: 'impostor_two',
        publicHandle: 'sahnemann',
        password: 'StrongPassword!123',
      });
      assert.equal(blockedLegacy.ok, false);
      if (!blockedLegacy.ok) assert.equal(blockedLegacy.status, 403);

      // Create 2 distinct personas: @sahnenmann & @chud
      const p1 = dbMod.createPersonaForAccount(regCreator.account, {
        displayName: 'Developer-san',
        handle: 'sahnenmann',
        role: 'Creator',
        bio: 'Main creator identity',
      });
      const p2 = dbMod.createPersonaForAccount(regCreator.account, {
        displayName: 'Chud',
        handle: 'chud',
        role: 'Trainee',
        bio: 'Ordinary secondary persona',
      });
      assert.equal(p1.ok, true);
      assert.equal(p2.ok, true);

      // Universe 1: Ikuno Dictus My Beloved (rich data)
      const st1 = makeMinimalWorld('Ikuno Dictus My Beloved', 'sahnenmann', 'Developer-san');
      st1.dms = {
        'ikuno-dictus': [
          {
            id: 'dm_1',
            senderId: 'user',
            text: 'Good morning Ikuno!',
            createdAt: '2026-12-24T10:00:00.000Z',
            reactions: [{ emoji: '💙', actorId: 'ikuno-dictus', actorName: 'Ikuno Dictus' }],
          },
          {
            id: 'dm_2',
            senderId: 'ikuno-dictus',
            text: 'Good morning, Developer-san.',
            createdAt: '2026-12-24T10:01:00.000Z',
            replyTo: {
              messageId: 'dm_1',
              senderId: 'user',
              senderLabel: 'Developer-san',
              preview: 'Good morning Ikuno!',
            },
          },
        ],
      };
      st1.groupChats = [
        {
          id: 'grp_canopus',
          name: 'Team Canopus',
          memberIds: ['ikuno-dictus', 'nice-nature'],
          createdAt: '2026-12-24T09:00:00.000Z',
          messages: [
            {
              id: 'gmsg_1',
              senderId: 'ikuno-dictus',
              text: 'Training starts promptly at 06:00.',
              createdAt: '2026-12-24T09:05:00.000Z',
            },
          ],
        },
      ];
      st1.relations = {
        'ikuno-dictus': {
          charId: 'ikuno-dictus',
          affinity: 18.4,
          statusLabel: 'Strategic Ally',
          following: true,
          followsUser: true,
          knowsCreator: true,
          memories: ['Shared carrot juice after verification.'],
          unlockedTitles: ["The Creator's Not-So-Secret Favorite"],
          nickname: 'Ikuno-san',
          relationshipDimensions: {
            emotional: 45,
            romantic: 12,
            competitive: 0,
            conflict: 0,
          },
        } as unknown as WorldState['relations'][string],
      };
      const uni1 = dbMod.createUniverseForAccount(regCreator.account, 'Ikuno Dictus My Beloved', st1);

      // Universe 2: Secondary Arc with @chud
      const st2 = makeMinimalWorld('Chud Side Story', 'chud', 'Chud');
      st2.dms = {
        'gold-ship': [
          {
            id: 'dm_gs_1',
            senderId: 'user',
            text: 'Hey Gold Ship!',
            createdAt: '2026-12-24T11:00:00.000Z',
          },
        ],
      };
      const uni2 = dbMod.createUniverseForAccount(regCreator.account, 'Chud Side Story', st2);

      // Export complete bundle
      const exported = dbMod.exportAccountBackupBundle(regCreator.account, {
        activeUniverseId: uni2.id,
        darkMode: true,
      });
      assert.equal(exported.format, 'umax-portable-backup-v1');
      assert.equal(exported.schemaVersion, 2);
      assert.equal(exported.activeUniverseId, uni2.id);
      assert.equal(exported.settings?.darkMode, true);
      assert.equal(exported.universes.length, 2);
      assert.equal(exported.personas.length, 2);
      assert.equal(exported.summary?.dmMessageCount, 3);
      assert.equal(exported.summary?.groupMessageCount, 1);
      assert.equal(exported.summary?.titlesCount, 1);
      assert.equal(exported.summary?.memoriesCount, 1);
      // Zero secret leakage
      const exportedJson = JSON.stringify(exported);
      assert.ok(!exportedJson.includes('passwordHash'));
      assert.ok(!exportedJson.includes('recoveryHash'));
      assert.ok(!exportedJson.includes('tokenHash'));

      // Switch to a CLEAN container DB (simulating Cloud Run container replacement!)
      process.env.UMAX_DATA_DIR = dirB;
      const freshCreator = dbMod.registerAccount({
        username: 'sahnenmann',
        publicHandle: 'sahnenmann',
        password: 'NewContainerPassword!1',
      });
      assert.equal(freshCreator.ok, true);
      if (!freshCreator.ok) return;

      // Clean container already has a fresh empty "Universe 1"
      dbMod.createUniverseForAccount(
        freshCreator.account,
        'Universe 1',
        makeMinimalWorld('Universe 1', 'sahnenmann', 'sahnenmann')
      );

      // Read-only preview MUST NOT mutate DB
      const preview = dbMod.previewAccountBackupBundle(freshCreator.account, exported);
      assert.equal(preview.ok, true);
      if (!preview.ok) return;
      assert.equal(preview.universes.length, 2);
      assert.ok(preview.universes.every((u) => u.action === 'create'));
      assert.equal(preview.personasNew, 2);
      assert.equal(dbMod.listUniversesForAccount(freshCreator.account.id).length, 1);

      // Tampered checksum rejected
      const tampered = structuredClone(exported);
      tampered.universes[0].name = 'TAMPERED';
      const tamperedRes = dbMod.restoreAccountBackupBundle(freshCreator.account, tampered);
      assert.equal(tamperedRes.ok, false);
      if (!tamperedRes.ok) assert.equal(tamperedRes.status, 400);

      // Wrong account rejected
      const otherUser = dbMod.registerAccount({
        username: 'someone_else',
        publicHandle: 'someone_else',
        password: 'OtherPassword!123',
      });
      assert.equal(otherUser.ok, true);
      if (!otherUser.ok) return;
      const wrongAccRes = dbMod.restoreAccountBackupBundle(otherUser.account, exported);
      assert.equal(wrongAccRes.ok, false);
      if (!wrongAccRes.ok) assert.equal(wrongAccRes.status, 403);

      // Actual restore into clean container
      const restored = dbMod.restoreAccountBackupBundle(freshCreator.account, exported);
      assert.equal(restored.ok, true);
      if (!restored.ok) return;
      assert.equal(restored.universesCreated, 2);
      assert.equal(restored.universesMerged, 0);
      assert.equal(restored.personasRestored, 2);
      assert.equal(restored.restoredActiveUniverseId, uni2.id);
      assert.equal(restored.dmsPreservedOrRestored, 3);
      assert.equal(restored.groupMessagesPreservedOrRestored, 1);

      const allUnis = dbMod.listUniversesForAccount(freshCreator.account.id);
      assert.equal(allUnis.length, 3, 'Universe 1 + 2 independently restored universes');
      const r1 = allUnis.find((u) => u.id === uni1.id);
      const r2 = allUnis.find((u) => u.id === uni2.id);
      assert.ok(r1 && r2);
      assert.equal(r1.name, 'Ikuno Dictus My Beloved');
      assert.equal(r2.name, 'Chud Side Story');
      assert.equal(r1.state.dms['ikuno-dictus'].length, 2);
      assert.equal(r1.state.dms['ikuno-dictus'][0].reactions?.[0]?.emoji, '💙');
      assert.equal(r1.state.dms['ikuno-dictus'][1].replyTo?.messageId, 'dm_1');
      assert.equal(r1.state.groupChats?.[0]?.messages.length, 1);
      assert.equal(r1.state.relations['ikuno-dictus'].affinity, 18.4);
      assert.equal(r1.state.relations['ikuno-dictus'].nickname, 'Ikuno-san');
      assert.equal(r2.state.persona.handle, 'chud');

      // Duplicate re-import must be idempotent (0 created universes/personas!)
      const reimport = dbMod.restoreAccountBackupBundle(freshCreator.account, exported);
      assert.equal(reimport.ok, true);
      if (!reimport.ok) return;
      assert.equal(reimport.universesCreated, 0);
      assert.equal(reimport.universesMerged, 2);
      assert.equal(reimport.personasRestored, 0);
      assert.equal(reimport.personasSkippedExisting, 2);
      assert.equal(dbMod.listUniversesForAccount(freshCreator.account.id).length, 3);

      // Legacy v1 backup with @sahnemann upgrades creator handle on restore
      const legacyBundle = structuredClone(exported);
      delete legacyBundle.schemaVersion;
      delete legacyBundle.summary;
      legacyBundle.account.publicHandle = 'sahnemann';
      legacyBundle.universes = [
        {
          ...legacyBundle.universes[0],
          id: 'uni_legacy_test',
          name: 'Legacy Archive',
          state: makeMinimalWorld('Legacy Archive', 'sahnemann', 'Developer-san'),
        },
      ];
      legacyBundle.checksumSha256 = crypto
        .createHash('sha256')
        .update(
          JSON.stringify({
            account: legacyBundle.account,
            universes: legacyBundle.universes,
            personas: legacyBundle.personas,
            uploads: legacyBundle.uploads,
          })
        )
        .digest('hex');
      const legacyRes = dbMod.restoreAccountBackupBundle(freshCreator.account, legacyBundle);
      assert.equal(legacyRes.ok, true);
      const legUni = dbMod.getUniverseForAccount(freshCreator.account.id, 'uni_legacy_test');
      assert.ok(legUni);
      assert.equal(legUni.name, 'Legacy Archive');
      assert.equal(legUni.state.persona.handle, 'sahnenmann');
    } finally {
      fs.rmSync(dirA, { recursive: true, force: true });
      fs.rmSync(dirB, { recursive: true, force: true });
    }
  });

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Fatal test failure:', err);
  process.exit(1);
});
