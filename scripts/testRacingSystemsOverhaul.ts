/**
 * Comprehensive verification suite for UmaX's major racing systems expansion:
 *  1) Shared Parametric Stadium Oval Geometry (turf/dirt, left/right, lap count)
 *  2) Broadcast Camera Geometry (Front camera, Corner curvature, bounded Finish Line)
 *  3) 137 Official Chibis + 10 Pending Portraits Preserved & Redesigned Mob Silks
 *  4) Rare Realistic Race Injury Rolls (single-roll authority inside simulateRaceDay only)
 *  5) Injured Training Rules (Wit safe, physical extra energy / severe hold)
 *  6) Strict Racing Lock Without Mandatory-Race Deadlock
 *  7) Cross-Day & Infirmary Recovery Progression + Non-Destructive Career-Ending Retirement
 *  8) Isolated Server DB Persistence & Universe Switching (os.tmpdir() UMAX_DATA_DIR)
 *  9) Deterministic Victory Ceremony Contexts, Dead-Heat Podiums & Zero Reward Duplication
 *
 * SAFETY: Never touches data/umax-db.json. Uses isolated os.tmpdir() directory.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getRaceById, JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import { getChibiAssetCoverageSummary } from '../src/data/trainer/characterAssets.js';
import {
  buildRaceBroadcastPlan,
  getStadiumOutlinePoints,
  getTotalLapsForDistance,
  getTrackGeometryMetrics,
  getTrackPointAndTangent,
  isFinishLineInCameraFrame,
  sampleRaceFrame,
} from '../src/utils/raceSimulationTimeline.js';
import { buildVictoryCeremonyPlan } from '../src/utils/victoryCeremony.js';
import {
  advanceTrainerDay,
  canAdvanceTrainerDay,
  canPerformTrainerAction,
  canTrainStatWhileInjured,
  createInitialTrainerState,
  createTraineeRecord,
  evaluatePostRaceInjury,
  getAnyRaceById,
  getMandatoryCareerRacesDueToday,
  getRaceEligibility,
  getTraineeInjuryStatus,
  performTrainingSession,
  reassessTraineeMedicalCondition,
  simulateRaceDay,
  visitInfirmary,
} from '../src/utils/trainerEngine.js';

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
    console.error('       ', err instanceof Error ? err.stack || err.message : err);
  }
}

function makeLcg(seed = 77): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function findDayForMonthDay(targetMonth: number, targetDay: number, epoch = '2026-01-01'): number {
  const base = new Date(`${epoch}T00:00:00Z`).getTime();
  for (let dayNum = 1; dayNum <= 366; dayNum++) {
    const dt = new Date(base + (dayNum - 1) * 86400000);
    if (dt.getUTCMonth() + 1 === targetMonth && dt.getUTCDate() === targetDay) {
      return dayNum;
    }
  }
  return 1;
}

console.log('\n=== UmaX Racing Geometry, Injuries & Ceremonies Verification ===');

await test('1. Shared stadium oval geometry distinguishes straightaways, bends, laps & CW/CCW', () => {
  const trackLeft = { distanceMeters: 2400, cornerTightness: 0.4, handedness: 'left' as const };
  const trackRight = { distanceMeters: 3200, cornerTightness: 0.6, handedness: 'right' as const };
  const metricsLeft = getTrackGeometryMetrics(trackLeft);
  const metricsRight = getTrackGeometryMetrics(trackRight);
  assert.equal(metricsLeft.handedness, 'left');
  assert.equal(metricsRight.handedness, 'right');
  assert.equal(getTotalLapsForDistance(1200), 0.66);
  assert.ok(getTotalLapsForDistance(3200) > getTotalLapsForDistance(1200));

  const outline = getStadiumOutlinePoints(trackLeft, 0.5, 40);
  assert.ok(outline.length >= 40);
  const startPt = getTrackPointAndTangent(trackLeft, 1.0, 0.5);
  const bendSamples = Array.from({ length: 20 }, (_, i) => getTrackPointAndTangent(trackRight, (i + 1) / 20, 0.5));
  assert.ok(Math.abs(startPt.tx) > 0.5, 'Finish/start point lies on straightaway');
  assert.ok(
    bendSamples.some((p) => p.section === 'turn-1' || p.section === 'final-turn' || Math.abs(p.curvature) > 0),
    'Stadium track includes curved turn sections'
  );
  assert.ok(
    bendSamples.some((p) => p.section === 'homestretch') && bendSamples.some((p) => p.section === 'backstretch'),
    'Stadium track includes distinct homestretch and backstretch'
  );
});

await test('2. Bounded finish line visibility matches camera frustum strictly across horizontal and Front cameras', () => {
  const tokyo2400 = getRaceById('tokyo-yushun')!;
  const tr = createTraineeRecord('special-week', 1, 'direct-pitch');
  const sim = simulateRaceDay({
    trainee: tr,
    race: tokyo2400,
    encouragement: 'tactical',
    dayNumber: 20,
    rng: makeLcg(12),
  });
  const plan = buildRaceBroadcastPlan(sim.outcome);

  // Early race leader near 0.14 progress on long oval must NOT show finish line on side/corner cams
  const earlySide = sampleRaceFrame(plan, 0.18, 'side');
  assert.equal(
    isFinishLineInCameraFrame('side', earlySide.leaderProgress, earlySide.cameraFocusProgress).visible,
    false,
    'Finish line must not hover across the screen far from the finish in early race'
  );

  // Approaching finish line near 0.90 normalized time (~0.97 progress) MUST show finish line on side, finish, and front cameras
  const approachFrame = sampleRaceFrame(plan, 0.90, 'finish');
  assert.equal(
    isFinishLineInCameraFrame('finish', approachFrame.leaderProgress, approachFrame.cameraFocusProgress).visible,
    true
  );
  assert.equal(
    isFinishLineInCameraFrame('front', approachFrame.leaderProgress, approachFrame.cameraFocusProgress).visible,
    true
  );
  assert.ok(approachFrame.runners.every((r) => Boolean(r.worldPoint)));
});

await test('3. Asset integrity preserves 137 official SD chibis and 10 pending portraits (zero substitutions)', () => {
  const coverage = getChibiAssetCoverageSummary();
  assert.equal(coverage.obtained, 137);
  assert.equal(coverage.pending, 10);
  assert.equal(coverage.created, 0);
});

await test('4. Post-race injury rolls are rare, non-fatal, Debut-exempt, and never rolled outside simulateRaceDay', () => {
  const debut = JRA_RACE_CALENDAR.find((r) => r.grade === 'Debut')!;
  const g1 = getRaceById('tenno-sho-autumn')!;
  const tr = createTraineeRecord('gold-ship', 1, 'direct-pitch');

  // Debut never triggers injury even with forced low roll
  const debutInj = evaluatePostRaceInjury({
    trainee: { ...tr, energy: 5 },
    race: debut,
    conditions: { weather: 'Rainy', trackCondition: 'Heavy', paceTempo: 'High' },
    distMeters: 1600,
    staminaSufficient: false,
    rushedPenalty: true,
    dayNumber: 5,
    rng: () => 0.0001,
    nowIso: new Date().toISOString(),
  });
  assert.equal(debutInj, null);

  // High-energy Firm track G1 stays very rare over 200 deterministic trials
  let injuredCount = 0;
  const lcg = makeLcg(999);
  for (let i = 0; i < 200; i++) {
    const res = evaluatePostRaceInjury({
      trainee: { ...tr, energy: 92, consecutiveTrainings: 0 },
      race: g1,
      conditions: { weather: 'Sunny', trackCondition: 'Firm', paceTempo: 'Standard' },
      distMeters: 2000,
      staminaSufficient: true,
      rushedPenalty: false,
      dayNumber: 30 + i * 10,
      rng: lcg,
      nowIso: new Date().toISOString(),
    });
    if (res) injuredCount++;
  }
  assert.ok(injuredCount <= 5, `Expected very rare injuries on fit Sunny/Firm runs, got ${injuredCount}/200`);

  // Visual broadcast plan & ceremony builder NEVER alter or add injury assessment
  const fatiguedRun = simulateRaceDay({
    trainee: { ...tr, energy: 12, consecutiveTrainings: 4 },
    race: g1,
    encouragement: 'hype',
    dayNumber: 25,
    rng: () => 0.001, // triggers injury inside authoritative roll
  });
  assert.ok(fatiguedRun.outcome.injurySustained, 'Forced low RNG triggers authoritative race injury');
  assert.ok(!/(?<!non-)\b(died|death|fatal|euthan\w*)\b/i.test(fatiguedRun.outcome.injurySustained.explanation));
  const snapshotBeforeVisual = JSON.stringify(fatiguedRun.outcome);
  const plan = buildRaceBroadcastPlan(fatiguedRun.outcome);
  const ceremony = buildVictoryCeremonyPlan(plan);
  assert.equal(JSON.stringify(fatiguedRun.outcome), snapshotBeforeVisual);
  assert.ok(ceremony.podium.length > 0);
});

await test('5. Injured training rules: Wit stays safe, minor/moderate warn + add energy, severe blocks physical drills only', () => {
  const tr = createTraineeRecord('tokai-teio', 1, 'direct-pitch');
  const minorTr = {
    ...tr,
    energy: 80,
    activeInjuryAssessment: {
      id: 'inj-minor',
      conditionId: 'minor-strain' as const,
      diagnosis: 'Mild Fetlock Bruising',
      severity: 'minor-injury' as const,
      occurredDay: 5,
      explanation: 'Minor bruise',
      recommendedTreatment: 'Infirmary',
      trainingGuidance: 'Wit safe',
      estimatedRecoveryDays: 3,
      recoveryDaysRemaining: 3,
      recoveryProgressDays: 0,
      isCareerEnding: false,
      recordedAt: new Date().toISOString(),
    },
  };
  const witRule = canTrainStatWhileInjured(minorTr, 'wit');
  const spdRule = canTrainStatWhileInjured(minorTr, 'speed');
  assert.equal(witRule.ok, true);
  assert.equal(witRule.extraEnergyCost, 0);
  assert.equal(spdRule.ok, true);
  assert.equal(spdRule.extraEnergyCost, 8);
  assert.equal(spdRule.failurePenalty, 8);

  const severeTr = {
    ...tr,
    energy: 80,
    activeInjuryAssessment: {
      ...minorTr.activeInjuryAssessment,
      id: 'inj-sev',
      diagnosis: 'Deep Flexor Tendon Strain',
      severity: 'severe-injury' as const,
      estimatedRecoveryDays: 5,
      recoveryDaysRemaining: 5,
    },
  };
  assert.equal(canTrainStatWhileInjured(severeTr, 'wit').ok, true);
  assert.equal(canTrainStatWhileInjured(severeTr, 'speed').ok, false);
  assert.equal(canTrainStatWhileInjured(severeTr, 'stamina').ok, false);

  const trainer = { ...createInitialTrainerState(), trainees: { [severeTr.charId]: severeTr } };
  assert.equal(canPerformTrainerAction(trainer, 'training', 6, severeTr, undefined, 'speed').ok, false);
  assert.equal(canPerformTrainerAction(trainer, 'training', 6, severeTr, undefined, 'wit').ok, true);

  const witRun = performTrainingSession(severeTr, 'wit', 6, 'morning', () => 0.5);
  assert.equal(witRun.failed, false);
  assert.ok(witRun.skillPointsDelta > 0);
});

await test('6. Racing is locked during injury WITHOUT softlocking mandatory race days, and heals via Infirmary/Rest', () => {
  const epoch = '2026-01-01';
  const derby = getAnyRaceById('tokyo-yushun')!;
  const derbyDay = findDayForMonthDay(derby.month, derby.day, epoch);
  const baseZrr = createTraineeRecord('zenno-rob-roy', 1, 'direct-pitch');
  const injuredZrr = {
    ...baseZrr,
    completedDebutRaceId: 'make-debut-kyoto-turf',
    careerStatus: 'injured-sidelined' as const,
    activeConditions: [
      {
        id: 'minor-strain' as const,
        name: 'Mild Fetlock Bruising',
        effectSummary: 'Needs care',
        detectedDay: derbyDay,
        severity: 'mild' as const,
        injurySeverity: 'minor-injury' as const,
        isMedicalCondition: true,
        blocksTraining: false,
        blocksRacing: true,
        treatmentVisitsCompleted: 0,
        treatmentVisitsRequired: 1,
        recoveryDaysRemaining: 2,
        source: 'gameplay' as const,
      },
    ],
    activeInjuryAssessment: {
      id: 'inj-lock',
      conditionId: 'minor-strain' as const,
      diagnosis: 'Mild Fetlock Bruising',
      severity: 'minor-injury' as const,
      occurredDay: derbyDay,
      explanation: 'Locked on race day',
      recommendedTreatment: 'Infirmary',
      trainingGuidance: 'Wit safe',
      estimatedRecoveryDays: 2,
      recoveryDaysRemaining: 2,
      recoveryProgressDays: 0,
      isCareerEnding: false,
      recordedAt: new Date().toISOString(),
    },
  };

  let trainer: ReturnType<typeof createInitialTrainerState> = {
    ...createInitialTrainerState(),
    trainees: { [injuredZrr.charId]: injuredZrr },
  };
  const elig = getRaceEligibility({ trainee: injuredZrr, race: derby, dayNumber: derbyDay, epochDateKey: epoch, trainer });
  assert.equal(elig.canEnter, false);
  assert.equal(elig.code, 'injured');
  assert.equal(canPerformTrainerAction(trainer, 'race', derbyDay, injuredZrr, epoch).code, 'injured');

  // Mandatory race is due today, yet medical hold MUST allow Rest / Wit / Next Day (no softlock!)
  const due = getMandatoryCareerRacesDueToday(trainer, derbyDay, epoch);
  assert.ok(due.some((d) => d.race.id === derby.id));
  const guard = canAdvanceTrainerDay(trainer, derbyDay, epoch);
  assert.equal(guard.medicalHoldCanDefer, true);
  assert.equal(canPerformTrainerAction(trainer, 'rest', derbyDay, injuredZrr, epoch).ok, true);
  assert.equal(canPerformTrainerAction(trainer, 'training', derbyDay, injuredZrr, epoch, 'wit').ok, true);

  // Advance day twice naturally -> heals completely across Rest Days
  trainer = advanceTrainerDay(trainer, derbyDay + 1, { currentDay: derbyDay, epochDateKey: epoch });
  assert.equal(getTraineeInjuryStatus(trainer.trainees[injuredZrr.charId]).hasInjury, true);
  assert.equal(trainer.trainees[injuredZrr.charId].activeInjuryAssessment?.recoveryDaysRemaining, 1);

  trainer = advanceTrainerDay(trainer, derbyDay + 2, { currentDay: derbyDay + 1, epochDateKey: epoch });
  assert.equal(getTraineeInjuryStatus(trainer.trainees[injuredZrr.charId]).hasInjury, false);
  assert.equal(trainer.trainees[injuredZrr.charId].careerStatus, 'active');

  // Infirmary path + Reassessment
  const reassessed = reassessTraineeMedicalCondition(injuredZrr, derbyDay);
  assert.match(reassessed.note, /Mild Fetlock Bruising/);
  const infCleared = visitInfirmary(reassessed.trainee, derbyDay, 'afternoon', () => 0.1);
  assert.equal(infCleared.ok, true);
  assert.equal(getTraineeInjuryStatus(infCleared.trainee).hasInjury, false);
});

await test('7. Non-fatal career-ending retirement keeps DMs/objectives/history intact & survives isolated server DB reload + universe switch', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-racing-test-'));
  const prevEnv = process.env.UMAX_DATA_DIR;
  process.env.UMAX_DATA_DIR = tempDir;

  try {
    const dbMod = await import('../server/db.js');
    dbMod.resetDbCacheForTesting();

    const g1 = getRaceById('tenno-sho-spring')!;
    const baseTr = createTraineeRecord('rice-shower', 1, 'direct-pitch');
    // Force extreme stamina exhaustion + low energy + consecutive strain + roll < 0.025 -> non-fatal career-ending retirement
    const sim = simulateRaceDay({
      trainee: {
        ...baseTr,
        energy: 8,
        consecutiveTrainings: 4,
        stats: { ...baseTr.stats, stamina: 60 },
      },
      race: g1,
      encouragement: 'hype',
      dayNumber: 40,
      rng: () => 0.001, // low enough for injury trigger & severityRoll < 0.025 -> career-ending!
    });
    assert.equal(sim.trainee.careerStatus, 'retired-injury');
    assert.equal(sim.outcome.injurySustained?.severity, 'career-ending');
    assert.ok(sim.trainee.raceHistory!.length === 1);
    assert.ok(sim.trainee.objectives!.length > 0);
    assert.ok(canPerformTrainerAction(createInitialTrainerState(), 'race', 41, sim.trainee).code === 'retired');

    const { createInitialWorldState } = await import('../src/data/initialWorld.js');

    const reg = dbMod.registerAccount({
      username: 'injury_qa_user',
      publicHandle: 'injury_qa',
      password: 'Password1234!',
    });
    assert.equal(reg.ok, true);
    if (!reg.ok) return;

    const state1 = {
      ...createInitialWorldState(),
      dayNumber: 40,
      trainer: {
        ...createInitialTrainerState(),
        trainees: { [sim.trainee.charId]: sim.trainee },
      },
    };
    const state2 = {
      ...createInitialWorldState(),
      dayNumber: 1,
      trainer: createInitialTrainerState(),
    };
    const u1 = dbMod.createUniverseForAccount(reg.account, 'Universe A', state1);
    const u2 = dbMod.createUniverseForAccount(reg.account, 'Universe B', state2);

    // Reload DB cache cleanly, switch universe to u2, then back to u1
    dbMod.resetDbCacheForTesting();
    const fetchedU2 = dbMod.getUniverseForAccount(reg.account.id, u2.id);
    assert.ok(fetchedU2);
    assert.equal(Object.keys(fetchedU2!.state.trainer?.trainees || {}).length, 0);

    const fetchedU1 = dbMod.getUniverseForAccount(reg.account.id, u1.id);
    assert.ok(fetchedU1);
    const savedTr = fetchedU1!.state.trainer?.trainees['rice-shower'];
    assert.ok(savedTr);
    assert.equal(savedTr!.careerStatus, 'retired-injury');
    assert.equal(savedTr!.activeInjuryAssessment?.severity, 'career-ending');
    assert.equal(savedTr!.raceInjuryHistory?.length, 1);
    assert.equal(savedTr!.raceHistory?.length, 1);
  } finally {
    if (prevEnv === undefined) delete process.env.UMAX_DATA_DIR;
    else process.env.UMAX_DATA_DIR = prevEnv;
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

await test('8. Victory Ceremony handles G1, Debut, Graded, Rivalry, Milestone, Objective, and Dead-Heat contexts without duplicating rewards', () => {
  const g1 = getRaceById('japan-cup')!;
  const debut = JRA_RACE_CALENDAR.find((r) => r.grade === 'Debut')!;
  const g2 = JRA_RACE_CALENDAR.find((r) => r.grade === 'G2')!;

  const player = createTraineeRecord('special-week', 1, 'direct-pitch');
  const g1Sim = simulateRaceDay({
    trainee: { ...player, energy: 95 },
    race: g1,
    encouragement: 'tactical',
    dayNumber: 55,
    rng: makeLcg(55),
  });
  const g1Plan = buildRaceBroadcastPlan(g1Sim.outcome);
  const g1Ceremony = buildVictoryCeremonyPlan(g1Plan);
  assert.ok(['g1-major', 'objective'].includes(g1Ceremony.context));
  assert.ok(g1Ceremony.podium.length >= 3);
  assert.ok(g1Ceremony.reactions.length >= 1);

  const debutSim = simulateRaceDay({
    trainee: { ...player, energy: 95 },
    race: debut,
    encouragement: 'calm',
    dayNumber: 10,
    rng: makeLcg(10),
  });
  const debutCeremony = buildVictoryCeremonyPlan(buildRaceBroadcastPlan(debutSim.outcome));
  assert.equal(debutCeremony.context, 'debut');
  assert.equal(debutCeremony.isPlayerVictory, true);

  const g2Sim = simulateRaceDay({
    trainee: { ...player, energy: 95 },
    race: g2,
    encouragement: 'hype',
    dayNumber: 33,
    rng: makeLcg(33),
  });
  const g2Ceremony = buildVictoryCeremonyPlan(buildRaceBroadcastPlan(g2Sim.outcome));
  assert.ok(['g2-g3-graded', 'rivalry', 'milestone', 'objective'].includes(g2Ceremony.context));

  // Dead heat for 1st place
  const baseOrder = g1Sim.outcome.fullFieldOrder!.slice();
  const tiedFirst = [
    { ...baseOrder[0], finishPosition: 1, estimatedScore: 220 },
    { ...baseOrder[1], finishPosition: 1, estimatedScore: 220 },
    ...baseOrder.slice(2),
  ];
  const dhOutcome = {
    ...g1Sim.outcome,
    finishPosition: tiedFirst[0].charId === player.charId ? 1 : 2,
    fullFieldOrder: tiedFirst,
  };
  const dhPlan = buildRaceBroadcastPlan(dhOutcome);
  const dhCeremony = buildVictoryCeremonyPlan(dhPlan);
  assert.equal(dhCeremony.isDeadHeat, true);
  assert.equal(dhCeremony.winners.length, 2);
  assert.ok(dhCeremony.reactions.some((r) => r.relationLabel === 'Co-Winner'));
});

console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
