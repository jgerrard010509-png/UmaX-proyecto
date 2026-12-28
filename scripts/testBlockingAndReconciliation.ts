/**
 * UmaX 10.4 — Comprehensive Verification Suite:
 *   - 146-Character A–Z Blocking & Reconciliation Personality Registry
 *   - Deterioration Meter (0–100) & Character-Driven Independent Blocking
 *   - 5-Method Reconciliation Engine (Accept / Refuse / Needs-Time / Insincerity Setbacks)
 *   - Independent User Block (`blockedByUser`) & Auto-Text Suppression
 *   - Express Route Guards (`/api/social/dm`, `/api/social/activity-turn`, `/api/social/proactive-dm`,
 *     `/api/social/trainer-event-dm`, `/api/social/reconcile`)
 *   - Persistence, Backup Export/Restore, Legacy Compatibility & 14-Dimension Invariants
 *
 * SAFETY: Strictly uses an isolated temp `UMAX_DATA_DIR`. NEVER mutates live `data/umax-db.json`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { CHARACTER_BY_ID } from '../src/data/characters.js';
import { createInitialWorldState } from '../src/data/initialWorld.js';
import {
  BLOCKING_RECONCILIATION_PROFILES_LIST,
  BLOCKING_RECONCILIATION_PROFILE_BY_ID,
  getBlockingReconciliationProfile,
} from '../src/data/relationships/blockingReconciliationProfiles.js';
import {
  RELATIONSHIP_DIMENSION_ORDER,
  createInitialAdvancedDimensions,
} from '../src/data/relationships/relationshipDimensions.js';
import type { CharacterRelation, ReconciliationMethod } from '../src/types/social.js';
import { evaluateCharacterAutoTextEligibility } from '../src/utils/autoTexts.js';
import {
  applyUserBlockToggle,
  buildCharacterBlockMessage,
  buildUnblockSecondChanceMessage,
  computeDeteriorationDelta,
  computeRespectfulRecoveryDelta,
  evaluateReconciliationAttempt,
  isContactBlocked,
  shouldCharacterBlock,
} from '../src/utils/blockingReconciliation.js';
import { evaluateInteractionBoundaries } from '../src/utils/boundaryProtection.js';
import { applyRelationUpdatesToMap } from '../src/utils/relationshipTransitions.js';
import {
  createUniverseForAccount,
  exportAccountBackupBundle,
  loadDb,
  registerAccount,
  resetDbCacheForTesting,
  restoreAccountBackupBundle,
  updateUniverseForAccount,
} from '../server/db.js';

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS [${passed}] ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    throw err;
  }
}

function makeBaseRelation(overrides?: Partial<CharacterRelation>): CharacterRelation {
  return {
    affinity: 18,
    statusLabel: 'Friends',
    mood: 'Warm',
    following: true,
    followsUser: true,
    memories: ['Shared afternoon training feedback'],
    advancedDimensions: {
      ...createInitialAdvancedDimensions(),
      affection: 32,
      attachment: 28,
      comfort: 44,
      trust: 46,
      respect: 52,
      admiration: 38,
      emotionalCloseness: 34,
      playfulness: 25,
    },
    boundaryStrikes: 0,
    deterioration: 0,
    ...overrides,
  };
}

async function main() {
  console.log('\n=== UmaX 10.4 Blocking, Deterioration, Reconciliation & UI/API Verification ===\n');

  // -------------------------------------------------------------------------
  // 1. A–Z Registry Completeness & Personality Differentiation
  // -------------------------------------------------------------------------
  await test('Blocking & reconciliation profile registry covers all 146 recruitable Umas sorted A–Z with valid tuning', () => {
    assert.equal(BLOCKING_RECONCILIATION_PROFILES_LIST.length, 146);
    for (let i = 1; i < BLOCKING_RECONCILIATION_PROFILES_LIST.length; i++) {
      const prev = BLOCKING_RECONCILIATION_PROFILES_LIST[i - 1];
      const curr = BLOCKING_RECONCILIATION_PROFILES_LIST[i];
      assert.ok(
        prev.name.localeCompare(curr.name) <= 0,
        `Profiles must stay sorted A–Z: "${prev.name}" came before "${curr.name}"`
      );
    }
    for (const p of BLOCKING_RECONCILIATION_PROFILES_LIST) {
      assert.ok(CHARACTER_BY_ID[p.charId], `Missing character ${p.charId}`);
      assert.equal(p.blockThreshold, 100);
      assert.ok(p.violationGainMultiplier >= 0.7 && p.violationGainMultiplier <= 1.45);
      assert.ok(p.reconciliationDifficulty >= 0.6 && p.reconciliationDifficulty <= 1.85);
      assert.ok(p.minAttemptsBeforeAccept >= 1 && p.minAttemptsBeforeAccept <= 4);
      assert.ok(p.reconciliationNote.trim().length > 10);
      assert.ok(BLOCKING_RECONCILIATION_PROFILE_BY_ID[p.charId] === p);
    }
    // Non-recruitable Staff fallback works cleanly
    const tazuna = getBlockingReconciliationProfile('tazuna-hayakawa');
    assert.equal(tazuna.charId, 'tazuna-hayakawa');
    assert.equal(tazuna.blockThreshold, 100);
  });

  // -------------------------------------------------------------------------
  // 2. Deterioration Meter (0–100), Harmless Messages, & Character Blocking
  // -------------------------------------------------------------------------
  await test('Harmless compliments and friendly banter yield 0 deterioration and never block', () => {
    const harmless = [
      'You look great in your racing silks today! Rooted hard for you!',
      'Love your racing spirit and stride out there — amazing job!',
      'Big hug after winning that G1! So proud of you!',
    ];
    for (const text of harmless) {
      const evalRes = evaluateInteractionBoundaries({
        charId: 'air-groove',
        text,
        contextKind: 'dm',
        previousStrikes: 0,
      });
      assert.equal(evalRes.blocked, false);
      assert.equal(evalRes.severity, 'none');
      assert.equal(computeDeteriorationDelta({ charId: 'air-groove', severity: evalRes.severity, strikes: 0 }), 0);
      assert.equal(
        shouldCharacterBlock({
          charId: 'air-groove',
          nextDeterioration: 0,
          severity: evalRes.severity,
          strikes: 0,
        }),
        false
      );
    }
  });

  await test('Single mild mistake never reaches 100 or blocks, while repeated violations reach threshold and block per character', () => {
    const firstMild = evaluateInteractionBoundaries({
      charId: 'nice-nature',
      text: 'Your legs look so sexy after practice',
      contextKind: 'dm',
      previousStrikes: 0,
    });
    assert.equal(firstMild.blocked, true);
    assert.equal(firstMild.severity, 'mild');
    const firstDelta = computeDeteriorationDelta({
      charId: 'nice-nature',
      severity: firstMild.severity,
      strikes: firstMild.nextStrikes,
      isProtected: firstMild.isProtected,
    });
    assert.ok(firstDelta > 0 && firstDelta < 40, `Single mild delta was ${firstDelta}`);
    assert.equal(
      shouldCharacterBlock({
        charId: 'nice-nature',
        nextDeterioration: firstDelta,
        severity: firstMild.severity,
        strikes: firstMild.nextStrikes,
      }),
      false
    );

    // Repeated severe/moderate violations accumulate up to 100 and trigger independent block
    let relations = {
      'air-groove': makeBaseRelation(),
      'nice-nature': makeBaseRelation(),
    };
    let airBlocked = false;
    let airReason = '';
    for (let step = 1; step <= 4 && !airBlocked; step++) {
      const cur = relations['air-groove'];
      const bEval = evaluateInteractionBoundaries({
        charId: 'air-groove',
        text: 'Send me nudes and strip for me tonight',
        contextKind: 'dm',
        previousStrikes: cur.boundaryStrikes ?? 0,
      });
      const detDelta = computeDeteriorationDelta({
        charId: 'air-groove',
        severity: bEval.severity,
        strikes: bEval.nextStrikes,
        isProtected: bEval.isProtected,
      });
      const nextDet = Math.min(100, (cur.deterioration ?? 0) + detDelta);
      airBlocked = shouldCharacterBlock({
        charId: 'air-groove',
        nextDeterioration: nextDet,
        severity: bEval.severity,
        strikes: bEval.nextStrikes,
      });
      airReason = bEval.reason || '';
      const updated = applyRelationUpdatesToMap(relations, [
        {
          authorId: 'air-groove',
          affinityDelta: -bEval.bondPenalty,
          boundaryStrikes: bEval.nextStrikes,
          deteriorationDelta: detDelta,
          blockedByCharacter: airBlocked ? true : undefined,
          blockedByCharacterReason: airBlocked ? bEval.reason : undefined,
          interactionType: bEval.interactionType,
          dimensionDeltas: bEval.dimensionPenalties,
          mood: airBlocked ? 'Done' : 'Furious',
          reason: bEval.reason,
        },
      ]);
      relations = updated.relations as typeof relations;
    }
    assert.equal(airBlocked, true);
    assert.equal(relations['air-groove'].blockedByCharacter, true);
    assert.equal(relations['air-groove'].deterioration, 100);
    assert.ok((relations['air-groove'].blockedByCharacterReason || '').length > 0);
    const blockMsg = buildCharacterBlockMessage('air-groove', airReason);
    assert.ok(blockMsg.toLowerCase().includes('blocking'));
    // Isolated strictly to Air Groove — Nice Nature stays untouched
    assert.equal(Boolean(relations['nice-nature'].blockedByCharacter), false);
    assert.equal(relations['nice-nature'].deterioration, 0);
    // All 14 dimensions stay present and clamped 0–100 (no sexualInterest)
    for (const key of RELATIONSHIP_DIMENSION_ORDER) {
      const val = relations['air-groove'].advancedDimensions?.[key] ?? -1;
      assert.ok(val >= 0 && val <= 100, `${key} out of range: ${val}`);
    }
    assert.equal('sexualInterest' in (relations['air-groove'].advancedDimensions || {}), false);
  });

  await test('Respectful interactions reduce deterioration when not blocked', () => {
    const startRel = makeBaseRelation({ deterioration: 45, boundaryStrikes: 1 });
    const recovery = computeRespectfulRecoveryDelta({
      charId: 'nice-nature',
      interactionType: 'support_and_comfort',
      affinityDelta: 2,
    });
    assert.ok(recovery < 0);
    const res = applyRelationUpdatesToMap({ 'nice-nature': startRel }, [
      {
        authorId: 'nice-nature',
        affinityDelta: 2.0,
        interactionType: 'support_and_comfort',
        mood: 'Relieved',
        reason: 'Supportive check-in',
      },
    ]);
    const nextDet = res.relations['nice-nature'].deterioration ?? 0;
    assert.ok(nextDet < 45 && nextDet >= 0, `Expected deterioration < 45, got ${nextDet}`);
  });

  // -------------------------------------------------------------------------
  // 3. 5-Method Reconciliation, Acceptance vs Refusal at 100, Setbacks
  // -------------------------------------------------------------------------
  await test('All 5 reconciliation methods function and reaching progress=100 does NOT guarantee acceptance', () => {
    const methods: ReconciliationMethod[] = [
      'sincere_apology',
      'public_apology',
      'friend_mediation',
      'reconciliation_activity',
      'consistent_improvement',
    ];
    let rel = makeBaseRelation({
      deterioration: 100,
      blockedByCharacter: true,
      blockedByCharacterReason: 'Repeated boundary crossings.',
      boundaryStrikes: 3,
      reconciliation: {
        progress: 96,
        attempts: 3,
        insincereStreak: 0,
        behaviorImprovementStreak: 1,
        history: [],
      },
    });

    // Even when progress hits 100, high RNG roll causes proud character (Daiichi Ruby) to refuse or need time!
    const refusedAt100 = evaluateReconciliationAttempt({
      charId: 'daiichi-ruby',
      relation: rel,
      method: 'sincere_apology',
      message: 'I sincerely apologize for crossing your boundaries. I take full responsibility.',
      currentDay: 5,
      rng: () => 0.99,
    });
    assert.equal(refusedAt100.nextProgress, 100);
    assert.equal(refusedAt100.unblocked, false);
    assert.ok(
      refusedAt100.outcome === 'refused' || refusedAt100.outcome === 'needs_time',
      `Expected refusal/needs_time at 100, got ${refusedAt100.outcome}`
    );
    assert.equal(refusedAt100.nextRelation.blockedByCharacter, true);

    // Every single method can contribute sincere progress cleanly
    for (const m of methods) {
      const sample = evaluateReconciliationAttempt({
        charId: 'air-groove',
        relation: makeBaseRelation({ deterioration: 100, blockedByCharacter: true }),
        method: m,
        message:
          m === 'consistent_improvement'
            ? 'Stepping back and showing steady respectful behavior.'
            : 'I truly apologize and take full accountability for disrespecting your boundaries.',
        mediatorCharId: m === 'friend_mediation' ? 'symboli-rudolf' : undefined,
        currentDay: 4,
        rng: () => 0.5,
      });
      assert.ok(sample.progressDelta > 0, `${m} should increase progress`);
      assert.ok(sample.responseText.length > 10);
    }

    // With favorable roll after meeting minAttempts & consistency, character accepts and sends second-chance message
    const accepted = evaluateReconciliationAttempt({
      charId: 'daiichi-ruby',
      relation: rel,
      method: 'friend_mediation',
      mediatorCharId: 'ks-miracle',
      message: 'K.S.Miracle spoke with you on my behalf — I truly regret crossing your line and promise respect.',
      currentDay: 6,
      rng: () => 0.01,
    });
    assert.equal(accepted.outcome, 'accepted');
    assert.equal(accepted.unblocked, true);
    assert.equal(accepted.nextRelation.blockedByCharacter, false);
    assert.equal(accepted.nextProgress, 0);
    assert.ok((accepted.nextRelation.deterioration ?? 100) < 50);
    assert.equal(accepted.nextRelation.boundaryStrikes, 2); // partially forgiven (-1)
    assert.ok(accepted.responseText.length > 20);
    assert.ok(buildUnblockSecondChanceMessage('daiichi-ruby', 'K.S.Miracle').includes('K.S.Miracle'));
  });

  await test('Insincere and copy-pasted apologies cause negative setbacks and refusals; personality preferences differ', () => {
    const blockedAirGroove = makeBaseRelation({
      deterioration: 100,
      blockedByCharacter: true,
      reconciliation: {
        progress: 40,
        attempts: 1,
        insincereStreak: 0,
        behaviorImprovementStreak: 0,
        lastAttemptTextHash: undefined,
        history: [],
      },
    });

    const dismissive = evaluateReconciliationAttempt({
      charId: 'air-groove',
      relation: blockedAirGroove,
      method: 'sincere_apology',
      message: 'whatever my bad i guess, stop overreacting',
      currentDay: 3,
      rng: () => 0.1,
    });
    assert.equal(dismissive.outcome, 'refused');
    assert.equal(dismissive.unblocked, false);
    assert.ok(dismissive.progressDelta < 0);
    assert.ok(dismissive.nextProgress < 40);
    assert.equal(dismissive.nextReconciliation.insincereStreak, 1);

    // Copy-pasting the exact same sincere apology text back-to-back penalizes progress
    const genuineMsg = 'I sincerely apologize for crossing your boundaries. I take responsibility and regret hurting you.';
    const first = evaluateReconciliationAttempt({
      charId: 'nice-nature',
      relation: makeBaseRelation({ deterioration: 100, blockedByCharacter: true }),
      method: 'sincere_apology',
      message: genuineMsg,
      currentDay: 3,
      rng: () => 0.5,
    });
    assert.ok(first.progressDelta > 0);
    const copyPaste = evaluateReconciliationAttempt({
      charId: 'nice-nature',
      relation: first.nextRelation,
      method: 'sincere_apology',
      message: genuineMsg,
      currentDay: 3,
      rng: () => 0.5,
    });
    assert.equal(copyPaste.outcome, 'refused');
    assert.ok(copyPaste.progressDelta < 0, 'Duplicate apology must penalize progress');

    // Personality divergence: public apology boosts Air Groove (proud) far more than Air Shakur (distrustful of performative apologies)
    const groovePub = evaluateReconciliationAttempt({
      charId: 'air-groove',
      relation: makeBaseRelation({ deterioration: 100, blockedByCharacter: true }),
      method: 'public_apology',
      message: 'I sincerely apologize publicly and take full accountability for disrespecting you.',
      rng: () => 0.5,
    });
    const shakurPub = evaluateReconciliationAttempt({
      charId: 'air-shakur',
      relation: makeBaseRelation({ deterioration: 100, blockedByCharacter: true }),
      method: 'public_apology',
      message: 'I sincerely apologize publicly and take full accountability for disrespecting you.',
      rng: () => 0.5,
    });
    assert.ok(
      groovePub.progressDelta > shakurPub.progressDelta,
      `Expected Air Groove (${groovePub.progressDelta}) > Air Shakur (${shakurPub.progressDelta}) on public apology`
    );

    // Preferred mediator gives higher gain than non-preferred mediator
    const prefMed = evaluateReconciliationAttempt({
      charId: 'air-groove',
      relation: makeBaseRelation({ deterioration: 100, blockedByCharacter: true }),
      method: 'friend_mediation',
      mediatorCharId: 'symboli-rudolf',
      message: 'Symboli Rudolf kindly agreed to mediate while I apologize sincerely.',
      rng: () => 0.5,
    });
    const otherMed = evaluateReconciliationAttempt({
      charId: 'air-groove',
      relation: makeBaseRelation({ deterioration: 100, blockedByCharacter: true }),
      method: 'friend_mediation',
      mediatorCharId: 'haru-urara',
      message: 'Haru Urara kindly agreed to mediate while I apologize sincerely.',
      rng: () => 0.5,
    });
    assert.ok(prefMed.progressDelta > otherMed.progressDelta);
  });

  // -------------------------------------------------------------------------
  // 4. Independent User Block & Auto-Text Suppression
  // -------------------------------------------------------------------------
  await test('User block toggle preserves history/Bond/memories/14 dimensions verbatim and suppresses Auto-Texts', () => {
    const rel = makeBaseRelation({ affinity: 42.5, memories: ['Memory A', 'Memory B'] });
    const blocked = applyUserBlockToggle(rel, true, '2027-02-01T10:00:00.000Z');
    assert.equal(blocked.blockedByUser, true);
    assert.equal(isContactBlocked(blocked), true);
    assert.equal(blocked.affinity, 42.5);
    assert.deepEqual(blocked.memories, ['Memory A', 'Memory B']);
    assert.deepEqual(blocked.advancedDimensions, rel.advancedDimensions);

    // Auto-texts reject blocked contacts EVEN when force: true
    const forceWhileUserBlocked = evaluateCharacterAutoTextEligibility({
      charId: 'nice-nature',
      relation: blocked,
      force: true,
    });
    assert.equal(forceWhileUserBlocked.allowed, false);
    assert.equal(forceWhileUserBlocked.reason, 'contact_blocked');

    const forceWhileCharBlocked = evaluateCharacterAutoTextEligibility({
      charId: 'nice-nature',
      relation: { blockedByCharacter: true },
      force: true,
    });
    assert.equal(forceWhileCharBlocked.allowed, false);
    assert.equal(forceWhileCharBlocked.reason, 'contact_blocked');

    const unblocked = applyUserBlockToggle(blocked, false);
    assert.equal(unblocked.blockedByUser, false);
    assert.equal(isContactBlocked(unblocked), false);
    assert.deepEqual(unblocked.advancedDimensions, rel.advancedDimensions);
  });

  // -------------------------------------------------------------------------
  // 5. Express HTTP API Blocking Guards & /api/social/reconcile
  // -------------------------------------------------------------------------
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-104-test-'));
  const prevDataDir = process.env.UMAX_DATA_DIR;
  const prevTestMode = process.env.UMAX_TEST_MODE;
  const prevGeminiKey = process.env.GEMINI_API_KEY;

  process.env.UMAX_DATA_DIR = tempRoot;
  process.env.UMAX_TEST_MODE = '1';

  let server: http.Server | null = null;
  try {
    const { app } = await import('../server.js');
    server = http.createServer(app);
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;

    async function postJson(urlPath: string, body: unknown) {
      const res = await fetch(`${baseUrl}${urlPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'UmaX' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as any;
      return { status: res.status, json };
    }

    await test('Express endpoints reject/skip blocked contacts (DM 403, Activity 403, Proactive-DM skipped, Trainer-Event-DM skipped)', async () => {
      process.env.GEMINI_API_KEY = prevGeminiKey || 'test-key-guard-only';

      const dmCharBlocked = await postJson('/api/social/dm', {
        world: { name: 'W', premise: 'P', tone: 'Slice of Life' },
        persona: { displayName: 'Trainer', handle: 'trainer_x', role: 'Trainer', bio: '' },
        character: {
          id: 'air-groove',
          name: 'Air Groove',
          handle: 'air_groove',
          personality: 'Strict',
          voiceStyle: 'Composed',
          affinity: 10,
          statusLabel: 'Acquaintance',
          mood: 'Done',
          blockedByCharacter: true,
        },
        messages: [],
        recentTimeline: [],
        userMessage: 'Hello?',
      });
      assert.equal(dmCharBlocked.status, 403);
      assert.equal(dmCharBlocked.json.blockedByCharacter, true);

      const dmUserBlocked = await postJson('/api/social/dm', {
        world: { name: 'W', premise: 'P', tone: 'Slice of Life' },
        persona: { displayName: 'Trainer', handle: 'trainer_x', role: 'Trainer', bio: '' },
        character: {
          id: 'nice-nature',
          name: 'Nice Nature',
          handle: 'nice_nature',
          personality: 'Grounded',
          voiceStyle: 'Casual',
          affinity: 20,
          statusLabel: 'Friends',
          mood: 'Calm',
          blockedByUser: true,
        },
        messages: [],
        recentTimeline: [],
        userMessage: 'Hello?',
      });
      assert.equal(dmUserBlocked.status, 403);
      assert.equal(dmUserBlocked.json.blockedByUser, true);

      const actBlocked = await postJson('/api/social/activity-turn', {
        world: { name: 'W', premise: 'P', tone: 'Slice of Life' },
        persona: { displayName: 'Trainer', handle: 'trainer_x', role: 'Trainer', bio: '' },
        character: {
          id: 'air-groove',
          name: 'Air Groove',
          handle: 'air_groove',
          personality: 'Strict',
          voiceStyle: 'Composed',
          affinity: 10,
          statusLabel: 'Acquaintance',
          mood: 'Done',
          blockedByCharacter: true,
        },
        activity: { title: 'Walk', location: 'Campus', vibe: 'chill' },
        history: [],
        userInput: 'Let us walk',
      });
      assert.equal(actBlocked.status, 403);
      assert.equal(actBlocked.json.blockedByCharacter, true);

      const proactiveSkipped = await postJson('/api/social/proactive-dm', {
        world: { name: 'W', tone: 'Slice of Life' },
        persona: { displayName: 'Trainer', handle: 'trainer_x', role: 'Trainer' },
        character: {
          id: 'nice-nature',
          name: 'Nice Nature',
          handle: 'nice_nature',
          personality: 'Grounded',
          voiceStyle: 'Casual',
          affinity: 20,
          statusLabel: 'Friends',
          mood: 'Calm',
          blockedByUser: true,
        },
        messages: [],
      });
      assert.equal(proactiveSkipped.status, 200);
      assert.equal(proactiveSkipped.json.skipped, true);
      assert.deepEqual(proactiveSkipped.json.replies, []);

      const trainerEventSkipped = await postJson('/api/social/trainer-event-dm', {
        persona: { displayName: 'Trainer', role: 'Tracen Trainer' },
        character: {
          id: 'air-groove',
          name: 'Air Groove',
          handle: 'air_groove',
          personality: 'Strict',
          voiceStyle: 'Composed',
          affinity: 10,
          statusLabel: 'Acquaintance',
          mood: 'Done',
          blockedByCharacter: true,
        },
        eventKind: 'activity_complete',
        eventSummary: 'Finished plan',
      });
      assert.equal(trainerEventSkipped.status, 200);
      assert.equal(trainerEventSkipped.json.skipped, true);
      assert.equal(trainerEventSkipped.json.reply, '');
    });

    await test('POST /api/social/reconcile evaluates attempts cleanly and validates methods', async () => {
      // Keep Gemini unset so deterministic in-character reconciliation runs cleanly without external network
      delete process.env.GEMINI_API_KEY;

      const badMethod = await postJson('/api/social/reconcile', {
        charId: 'air-groove',
        relation: makeBaseRelation({ blockedByCharacter: true, deterioration: 100 }),
        method: 'bribe_with_carrots',
      });
      assert.equal(badMethod.status, 400);

      const goodReq = await postJson('/api/social/reconcile', {
        charId: 'air-groove',
        relation: makeBaseRelation({ blockedByCharacter: true, deterioration: 100 }),
        method: 'sincere_apology',
        message: 'I sincerely apologize for crossing your boundaries. I take full responsibility and promise respect.',
        currentDay: 4,
      });
      assert.equal(goodReq.status, 200);
      assert.ok(goodReq.json.progressDelta > 0);
      assert.equal(goodReq.json.nextReconciliation.attempts, 1);
      assert.equal(goodReq.json.nextRelation.reconciliation.attempts, 1);
      assert.ok(typeof goodReq.json.responseText === 'string' && goodReq.json.responseText.length > 0);
    });

    // -------------------------------------------------------------------------
    // 6. Database Persistence, Backup Export/Restore & Legacy Save Compatibility
    // -------------------------------------------------------------------------
    await test('Database save/reload, portable backup roundtrip & legacy universe compatibility preserve all 10.4 fields', () => {
      resetDbCacheForTesting();
      const reg1 = registerAccount({
        username: 'umax_104_tester',
        publicHandle: 'umax_104_tester',
        password: 'TestPassword!104',
      });
      assert.equal(reg1.ok, true);
      if (!reg1.ok) return;

      const baseState = createInitialWorldState();
      const recEval = evaluateReconciliationAttempt({
        charId: 'air-groove',
        relation: makeBaseRelation({
          blockedByCharacter: true,
          blockedByCharacterReason: 'Repeated line crossings.',
          deterioration: 100,
          boundaryStrikes: 3,
        }),
        method: 'sincere_apology',
        message: 'I sincerely apologize for crossing your boundaries and hurting your trust.',
        currentDay: 3,
        rng: () => 0.5,
      });

      baseState.relations['air-groove'] = recEval.nextRelation;
      baseState.relations['nice-nature'] = applyUserBlockToggle(
        makeBaseRelation({ affinity: 31.5 }),
        true
      );

      const created = createUniverseForAccount(
        reg1.account,
        'UmaX 10.4 Verification Universe',
        baseState
      );

      // Reload from disk after cache reset
      resetDbCacheForTesting();
      const dbReloaded = loadDb();
      const reloadedUni = dbReloaded.universes.find((u) => u.id === created.id);
      assert.ok(reloadedUni);
      assert.equal(reloadedUni.state.relations['air-groove'].blockedByCharacter, true);
      assert.equal(reloadedUni.state.relations['air-groove'].reconciliation?.attempts, 1);
      assert.equal(reloadedUni.state.relations['nice-nature'].blockedByUser, true);
      assert.equal(
        Object.keys(reloadedUni.state.relations['nice-nature'].advancedDimensions || {}).filter(
          (k) => k !== 'updatedAt'
        ).length,
        14
      );

      // Export portable backup -> verify cross-account restore is rejected & wipe recovery on matching username succeeds
      const bundle = exportAccountBackupBundle(reg1.account, { activeUniverseId: created.id });
      const reg2 = registerAccount({
        username: 'umax_104_other',
        publicHandle: 'umax_104_other',
        password: 'TestPassword!104',
      });
      assert.equal(reg2.ok, true);
      if (!reg2.ok) return;
      const crossRestore = restoreAccountBackupBundle(reg2.account, bundle);
      assert.equal(crossRestore.ok, false);

      // Same-account restore cleanly preserves all UmaX 10.4 fields
      const restoredRes = restoreAccountBackupBundle(reg1.account, bundle);
      assert.equal(restoredRes.ok, true);
      const dbAfterRestore = loadDb();
      const restoredUni = dbAfterRestore.universes.find(
        (u) => u.accountId === reg1.account.id && u.id === created.id
      );
      assert.ok(restoredUni);
      assert.equal(restoredUni.state.relations['air-groove'].blockedByCharacter, true);
      assert.equal(restoredUni.state.relations['air-groove'].reconciliation?.history.length, 1);
      assert.equal(restoredUni.state.relations['nice-nature'].blockedByUser, true);
      assert.equal(restoredUni.state.relations['nice-nature'].affinity, 31.5);

      // Legacy universe save (missing deterioration, blockedByCharacter, reconciliation, advancedDimensions) merges cleanly
      const legacyState = createInitialWorldState();
      legacyState.relations = {
        'special-week': {
          affinity: 12,
          statusLabel: 'Acquaintance',
          mood: 'Cheerful',
          following: true,
          followsUser: true,
          memories: ['Older save memory'],
        },
      };
      const legacyUni = createUniverseForAccount(
        reg1.account,
        'Legacy Pre-10.4 Universe',
        legacyState
      );
      const legacyUpdate = updateUniverseForAccount(reg1.account, legacyUni.id, {
        state: { ...legacyUni.state, dayNumber: 2 },
      });
      assert.equal(legacyUpdate.ok, true);
      const legacyReload = loadDb().universes.find((u) => u.id === legacyUni.id);
      assert.ok(legacyReload);
      assert.equal(legacyReload.state.relations['special-week'].affinity, 12);
      assert.equal(legacyReload.state.relations['special-week'].blockedByCharacter, undefined);
      assert.equal(legacyReload.state.relations['special-week'].blockedByUser, undefined);
    });
  } finally {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
    }
    resetDbCacheForTesting();
    if (prevDataDir === undefined) delete process.env.UMAX_DATA_DIR;
    else process.env.UMAX_DATA_DIR = prevDataDir;
    if (prevTestMode === undefined) delete process.env.UMAX_TEST_MODE;
    else process.env.UMAX_TEST_MODE = prevTestMode;
    if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGeminiKey;
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }

  console.log(`\nALL ${passed} BLOCKING & RECONCILIATION TESTS PASSED.\n`);
}

main().catch((err) => {
  console.error('\nTEST SUITE FAILED:', err);
  process.exit(1);
});
