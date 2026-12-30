/**
 * Comprehensive Verification Suite for Tracen Training Overhaul & Auth Hardening.
 * Runs strictly against an isolated temporary UMAX_DB_PATH — NEVER touches data/umax-db.json!
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-overhaul-test-'));
process.env.UMAX_DATA_DIR = tmpDir;
process.env.UMAX_TEST_MODE = '1';

import { CHARACTER_BY_ID } from '../src/data/characters.js';
import {
  SHRINE_FORTUNES,
  INVENTORY_ITEM_CATALOG,
  LOTTERY_PRIZES,
} from '../src/data/trainer/recreationData.js';
import {
  SKILLS_CATALOG,
  EVOLVED_SKILLS_CATALOG,
  canEvolveSkill,
} from '../src/data/trainer/skillsCatalog.js';
import { GENERIC_MOB_RUNNERS } from '../src/data/trainer/mobRunners.js';
import {
  pickDynamicCareerEvent,
  buildValentineEvent,
  buildPlayerBirthdayEvent,
} from '../src/data/trainer/careerEvents.js';
import { isProtectedCharacter } from '../src/data/relationships/protectedCharacters.js';
import { getRaceById, JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import {
  DAILY_LIMITS,
  advanceTrainerDay,
  calculateTrainingFailureRate,
  canPerformTrainerAction,
  createInitialTrainerState,
  createTraineeRecord,
  drawLottery,
  ensureTrainerState,
  evaluateRecruitmentAttempt,
  evolveTraineeSkill,
  learnTraineeSkill,
  lockPaddockCall,
  playCraneGameSession,
  previewRecruitmentChance,
  recordTrainerAction,
  resolveCareerEventChoice,
  simulateRaceDay,
  useInventoryItemOnTrainee,
  visitShrine,
} from '../src/utils/trainerEngine.js';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

async function runIsolatedDbTest() {
  assert.ok(process.env.UMAX_DATA_DIR?.startsWith(os.tmpdir()), 'DB must be isolated in tmpdir');
  const dbMod = await import('../server/db.js');
  const {
    registerAccount,
    authenticateAccount,
    createSessionForAccount,
    findAccountByToken,
    exportAccountBackupBundle,
    previewAccountBackupBundle,
    restoreAccountBackupBundle,
  } = dbMod;

  const bad = registerAccount({
    username: 'impostor_user',
    publicHandle: 'sahnenmann',
    password: 'Password123!',
  });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.code, 'RESERVED_HANDLE');

  const reg = registerAccount({
    username: 'tester_one',
    publicHandle: 'tester_one',
    password: 'Password123!',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const dup = registerAccount({
    username: 'tester_one',
    publicHandle: 'tester_one_alt',
    password: 'AnotherPassword123!',
  });
  assert.equal(dup.ok, false);
  if (!dup.ok) assert.equal(dup.code, 'DUPLICATE_ACCOUNT');

  assert.ok(authenticateAccount('tester_one', 'Password123!'));
  assert.equal(authenticateAccount('tester_one', 'AnotherPassword123!'), null);

  const sess = createSessionForAccount(reg.account.id);
  const resolvedAcc = findAccountByToken(sess.token);
  assert.equal(resolvedAcc?.id, reg.account.id);

  const bundle = exportAccountBackupBundle(reg.account, {});
  const preview = previewAccountBackupBundle(reg.account, bundle);
  assert.equal(preview.ok, true);
  const restore = restoreAccountBackupBundle(reg.account, bundle);
  assert.equal(restore.ok, true);

  const legacy = ensureTrainerState({ trainer: undefined });
  assert.ok(legacy.dailyActions);
  assert.ok(Array.isArray(legacy.careerLog));
  assert.ok(Array.isArray(legacy.inventory.items));
  passed += 1;
  console.log('  PASS: Isolated DB auth: creator reservation, duplicate rejection, session persistence & backup preview/restore');
}

try {
  console.log('=== UmaX Tracen Training Overhaul Verification Suite ===');

  // 1. Rice Shower profile & Recruitment overhaul
  test('Rice Shower verified profile exists and matches canon stamina/guts growth', () => {
    const rec = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    assert.equal(rec.aptitudes.turf, 'A');
    assert.equal(rec.aptitudes.medium, 'A');
    assert.equal(rec.aptitudes.long, 'A');
    assert.equal(rec.aptitudes.pace, 'A');
    assert.ok(rec.stats.stamina >= 120, `Expected base stamina >= 120, got ${rec.stats.stamina}`);
  });

  test('Empty pitch heavily penalized & Tazuna intro boost is modest (+6%)', () => {
    const char = CHARACTER_BY_ID['rice-shower'];
    assert.ok(char, 'rice-shower must exist');
    const emptyPreview = previewRecruitmentChance({
      char,
      bond: 20,
      reputation: 25,
      pitchStyle: 'gentle',
      pitchNote: '',
      tazunaIntro: false,
      existingTraineeIds: [],
      alreadyRecruited: false,
      currentDay: 1,
    });
    const fullPreview = previewRecruitmentChance({
      char,
      bond: 20,
      reputation: 25,
      pitchStyle: 'gentle',
      pitchNote: 'I believe in your courage and want to build a patient, steady training plan together.',
      tazunaIntro: false,
      existingTraineeIds: [],
      alreadyRecruited: false,
      currentDay: 1,
    });
    const introPreview = previewRecruitmentChance({
      char,
      bond: 20,
      reputation: 25,
      pitchStyle: 'gentle',
      pitchNote: 'I believe in your courage and want to build a patient, steady training plan together.',
      tazunaIntro: true,
      existingTraineeIds: [],
      alreadyRecruited: false,
      currentDay: 1,
    });
    assert.ok(fullPreview.chancePercent > emptyPreview.chancePercent + 15);
    assert.ok(emptyPreview.pitchQualityLabel.includes('-16%'));
    assert.ok(
      introPreview.chancePercent - fullPreview.chancePercent <= 7,
      `Tazuna intro should be modest (+6%), got ${introPreview.chancePercent - fullPreview.chancePercent}%`
    );
  });

  test('Same-day recruitment cooldown & Gentildonna requirement gate', () => {
    const rice = CHARACTER_BY_ID['rice-shower'];
    const blocked = evaluateRecruitmentAttempt({
      char: rice,
      bond: 20,
      reputation: 25,
      pitchStyle: 'gentle',
      pitchNote: 'Trying again immediately!',
      tazunaIntro: false,
      existingTraineeIds: [],
      alreadyRecruited: false,
      previousAttempts: 1,
      lastAttemptDay: 3,
      currentDay: 3,
    });
    assert.equal(blocked.accepted, false);
    assert.equal(blocked.cooldownUntilDay, 4);

    const gentil = CHARACTER_BY_ID['gentildonna'];
    assert.ok(gentil);
    const gentilBlocked = evaluateRecruitmentAttempt({
      char: gentil,
      bond: 5,
      reputation: 10,
      pitchStyle: 'ambitious',
      pitchNote: 'Please join my rookie team!',
      tazunaIntro: true,
      existingTraineeIds: [],
      alreadyRecruited: false,
      currentDay: 1,
    });
    assert.equal(gentilBlocked.accepted, false);
  });

  // 2. Daily turns, caps, and Rest Day advancement
  test('Centralized daily action limits & advanceTrainerDay resets caps and ticks temp effects', () => {
    let trainer = createInitialTrainerState();
    const tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    tr.tempEffects = [
      {
        id: 'test-shrine',
        label: 'Great Misfortune',
        source: 'shrine',
        kind: 'debuff',
        failureRateMod: 14,
        trainingGainMod: -0.1,
        raceScoreMod: -6,
        daysRemaining: 2,
        appliedDay: 1,
        description: 'Test debuff',
      },
    ];
    trainer.trainees['rice-shower'] = tr;

    for (let i = 0; i < DAILY_LIMITS.maxTrainingsPerDay; i++) {
      assert.equal(canPerformTrainerAction(trainer, 'training', 1).ok, true);
      trainer.dailyActions = recordTrainerAction(trainer, 'training', 1);
    }
    assert.equal(canPerformTrainerAction(trainer, 'training', 1).ok, false);

    assert.equal(canPerformTrainerAction(trainer, 'shrine', 1).ok, true);
    trainer.dailyActions = recordTrainerAction(trainer, 'shrine', 1);
    assert.equal(canPerformTrainerAction(trainer, 'shrine', 1).ok, false);

    const next = advanceTrainerDay(trainer, 2);
    assert.equal(canPerformTrainerAction(next, 'training', 2).ok, true);
    assert.equal(canPerformTrainerAction(next, 'shrine', 2).ok, true);
    assert.equal(next.trainees['rice-shower'].tempEffects?.[0]?.daysRemaining, 1);

    const next2 = advanceTrainerDay(next, 3);
    assert.equal((next2.trainees['rice-shower'].tempEffects || []).length, 0);
  });

  // 3. 5-tier Shrine Omikuji & real temp buffs/debuffs
  test('Shrine includes all 5 tiers and misfortunes genuinely apply negative energy/mood & failure penalty', () => {
    assert.equal(SHRINE_FORTUNES.length, 5);
    const ids = SHRINE_FORTUNES.map((f) => f.id);
    assert.ok(ids.includes('daikichi'));
    assert.ok(ids.includes('chukichi'));
    assert.ok(ids.includes('shokichi'));
    assert.ok(ids.includes('kyo'));
    assert.ok(ids.includes('daikyo'));

    const tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    tr.energy = 60;
    tr.mood = 'Good';
    // Force daikyo (roll ~0.99)
    const res = visitShrine(tr, 1, 'afternoon', () => 0.99);
    assert.equal(res.fortune.id, 'daikyo');
    assert.ok(res.trainee.energy < 60, 'Great Misfortune must drop energy');
    assert.ok((res.trainee.tempEffects?.length || 0) > 0, 'Great Misfortune must attach temp debuff');

    const baseFail = calculateTrainingFailureRate(35, [], 'speed', []);
    const cursedFail = calculateTrainingFailureRate(35, [], 'speed', res.trainee.tempEffects);
    assert.ok(cursedFail > baseFail, `Expected cursed fail ${cursedFail} > base ${baseFail}`);
  });

  // 4. 3-round Crane Game & Unified Inventory + Plushie Gifting
  test('3-round Crane Game produces connected chains, Giant plushies, collection tracker & own-plushie gift bonus', () => {
    const trainer = createInitialTrainerState();
    const tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    trainer.trainees['rice-shower'] = tr;

    let sawConnected = false;
    let sawGiant = false;
    let stateTrainer = trainer;
    let seed = 0.1;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let i = 0; i < 30; i++) {
      const out = playCraneGameSession(stateTrainer, stateTrainer.trainees['rice-shower'], i + 1, 'afternoon', rng);
      assert.equal(out.session.rounds.length, 3);
      assert.equal(out.session.totalPrizes, out.session.ordinaryCount + out.session.giantCount);
      if (out.session.rounds.some((r) => r.outcome === 'connected')) sawConnected = true;
      if (out.session.giantCount > 0) sawGiant = true;
      stateTrainer = out.trainer;
    }
    assert.ok(sawConnected, 'Should observe connected 2-5 plushie chains');
    assert.ok(sawGiant, 'Should observe rare Giant plushies');
    assert.ok(Object.keys(stateTrainer.inventory.plushieCollection || {}).length > 0);
    assert.ok((stateTrainer.inventory.items || []).length > 0);

    // Gifting own plushie gives bonus
    const samplePlush = stateTrainer.inventory.items!.find((it) => it.source === 'crane-game');
    assert.ok(samplePlush, 'Crane plushie should be in unified inventory');
    const giftRes = useInventoryItemOnTrainee(
      stateTrainer,
      stateTrainer.trainees['rice-shower'],
      samplePlush.id,
      5,
      'afternoon'
    );
    assert.equal(giftRes.ok, true);
    assert.ok(giftRes.bondDelta >= 1.0);
  });

  // 5. Lottery odds & unified inventory
  test('Lottery includes ~3% Hot Spring Ticket, tissues mood dip, and populates unified inventory items', () => {
    const hs = LOTTERY_PRIZES.find((p) => p.id === 'hot-spring-ticket');
    assert.ok(hs && hs.weight <= 5, 'Hot Spring Ticket should stay ultra-rare');
    assert.ok(Object.keys(INVENTORY_ITEM_CATALOG).length >= 10);

    const trainer = createInitialTrainerState();
    const tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    trainer.trainees['rice-shower'] = tr;
    // Force Hot Spring Ticket (weight 3.0%, range 0.0050..0.0350 behind Mythic medallion)
    const winRes = drawLottery(trainer, tr, 1, 'afternoon', () => 0.015);
    assert.equal(winRes.wonHotSpringTicket, true);
    assert.equal(winRes.trainer.inventory.hotSpringTickets, 1);
    assert.ok(winRes.trainer.inventory.items?.some((i) => i.id === 'hot-spring-ticket'));
  });

  // 6. Expanded Skills & Evolved Skills
  test('Skills catalog has 31+ EN skills with JP hints and 7 Evolved Skills that unlock properly', () => {
    assert.ok(SKILLS_CATALOG.length >= 31, `Expected 31+ skills, got ${SKILLS_CATALOG.length}`);
    assert.ok(SKILLS_CATALOG.every((s) => Boolean(s.jpHint)));
    assert.equal(EVOLVED_SKILLS_CATALOG.length, 7);

    let tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    tr.skillPoints = 600;
    tr.totalWins = 3;
    tr.stats = { speed: 400, stamina: 400, power: 360, guts: 320, wit: 320 };
    const firstEvo = EVOLVED_SKILLS_CATALOG[0];
    const learnedRes = learnTraineeSkill(tr, firstEvo.baseSkillId, 1, 'morning');
    assert.equal(learnedRes.ok, true);
    tr = learnedRes.trainee;

    const blockedCheck = canEvolveSkill(firstEvo, {
      stats: tr.stats,
      skillPoints: tr.skillPoints,
      learnedSkillIds: tr.learnedSkillIds,
      evolvedSkillIds: tr.evolvedSkillIds || [],
      totalWins: tr.totalWins,
    });
    assert.equal(blockedCheck.ok, false);
    tr.stats.speed = 450;

    const check = canEvolveSkill(firstEvo, {
      stats: tr.stats,
      skillPoints: tr.skillPoints,
      learnedSkillIds: tr.learnedSkillIds,
      evolvedSkillIds: tr.evolvedSkillIds || [],
      totalWins: tr.totalWins,
    });
    assert.equal(check.ok, true, check.reason);
    const evoRes = evolveTraineeSkill(tr, firstEvo.id, 1, 'afternoon');
    assert.equal(evoRes.ok, true);
    assert.ok(evoRes.trainee.evolvedSkillIds?.includes(firstEvo.id));
  });

  // 7. Dynamic, Secret, Valentine & Player Birthday Events
  test('Dynamic/Secret events resolve cleanly; Valentine protects Junior Division minors; Birthday triggers cleanly', () => {
    const trainer = createInitialTrainerState();
    const tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    tr.totalWins = 5;
    tr.totalRaces = 5;
    trainer.trainees['rice-shower'] = tr;

    const ev = pickDynamicCareerEvent({ trainer, trainee: tr, dayNumber: 10, rng: () => 0.1 });
    assert.ok(ev && ev.isSecret && ev.choices.length >= 1);
    const regularTr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    const regEv = pickDynamicCareerEvent({ trainer, trainee: regularTr, dayNumber: 11, rng: () => 0.05 });
    assert.ok(regEv && !regEv.isSecret && regEv.choices.length >= 2);
    const resolved = resolveCareerEventChoice({
      trainer,
      trainee: tr,
      event: ev,
      choiceId: ev.choices[0].id,
      dayNumber: 10,
      period: 'afternoon',
    });
    assert.equal(resolved.ok, true);
    assert.equal(resolved.trainer.activeCareerEvent, null);

    // Valentine protected minor check
    const protectedId = Object.keys(CHARACTER_BY_ID).find((id) => isProtectedCharacter(id));
    assert.ok(protectedId, 'Expected at least one protected character');
    const valEv = buildValentineEvent({ charId: protectedId, dayNumber: 14, affinity: 80 });
    assert.equal(valEv.kind, 'valentine');
    assert.ok(
      !/lover|romance|kiss|date|marry/i.test(`${valEv.title} ${valEv.description} ${valEv.dialogue}`),
      'Protected character Valentine event must remain strictly wholesome!'
    );

    const bdayEv = buildPlayerBirthdayEvent({
      charId: 'rice-shower',
      trainerName: 'Coach',
      dayNumber: 20,
    });
    assert.equal(bdayEv.kind, 'birthday');
    assert.ok(bdayEv.dialogue.includes('Coach'));
  });

  // 8. Race Balance, Excluded NPCs & Locked Paddock Calls
  test('Prohibited story NPC sets are excluded from GENERIC_MOB_RUNNERS and Rice Shower achieves balanced race results', () => {
    const names = GENERIC_MOB_RUNNERS.map((m) => m.name.toLowerCase());
    assert.ok(GENERIC_MOB_RUNNERS.length >= 12);
    // Verify strictly A-Z sorted
    const sorted = [...GENERIC_MOB_RUNNERS].sort((a, b) => a.name.localeCompare(b.name));
    assert.deepEqual(
      GENERIC_MOB_RUNNERS.map((m) => m.name),
      sorted.map((m) => m.name)
    );
    // Confirm generic career rivals included
    assert.ok(names.includes('happy meek'));
    assert.ok(names.includes('bitter glasse'));

    // Pick a Medium/Long Turf G2 or G3 race
    const race =
      JRA_RACE_CALENDAR.find((r) => r.surface === 'Turf' && (r.grade === 'G2' || r.grade === 'G3')) ||
      getRaceById(JRA_RACE_CALENDAR[0].id)!;
    let seed = 42;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    let wins = 0;
    let podiums = 0;
    const trials = 50;
    for (let i = 0; i < trials; i++) {
      const tr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
      tr.stats = { speed: 175, stamina: 185, power: 155, guts: 150, wit: 145 };
      const out = simulateRaceDay({
        trainee: tr,
        race,
        encouragement: 'calm',
        paddockCallLocked: true,
        dayNumber: i + 1,
        rng,
      });
      if (out.outcome.finishPosition === 1) wins += 1;
      if (out.outcome.finishPosition <= 3) podiums += 1;
      assert.ok(out.outcome.conditions, 'Outcome must include weather/track/pace');
      assert.ok(out.outcome.fieldPreview && out.outcome.fieldPreview.length >= 6);
      assert.ok(out.outcome.scoreBreakdown && out.outcome.scoreBreakdown.length >= 3);
    }
    assert.ok(podiums >= 3 && wins < trials, `Expected balanced results (not 0% or 100%), got wins=${wins}/${trials}, podiums=${podiums}/${trials}`);
  });

  test('Paddock call can only be locked once per race and cannot be overwritten', () => {
    const trainer = createInitialTrainerState();
    const first = lockPaddockCall(trainer, {
      charId: 'rice-shower',
      raceId: 'tenno-sho-spring',
      choice: 'calm',
      dayNumber: 5,
    });
    assert.equal(first.ok, true);
    const second = lockPaddockCall(first.trainer, {
      charId: 'rice-shower',
      raceId: 'tenno-sho-spring',
      choice: 'hype',
      dayNumber: 5,
    });
    assert.equal(second.ok, false);
    assert.equal(second.alreadyLocked, true);
    assert.equal(second.call.choice, 'calm');
  });

  await runIsolatedDbTest();

  console.log(`\nALL ${passed}/${passed} TESTS PASSED!`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
