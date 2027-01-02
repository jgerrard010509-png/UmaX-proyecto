import assert from 'node:assert/strict';
import {
  CONDITION_CATALOG,
  createTraineeRecord,
  initializeTraineeExtras,
  performRestDay,
  performTrainingSession,
  visitInfirmary,
} from '../src/utils/trainerEngine';
import type { TraineeRecord } from '../src/types/social';

function seqRng(values: number[]): () => number {
  let idx = 0;
  return () => {
    const val = values[Math.min(idx, values.length - 1)];
    idx += 1;
    return val;
  };
}

function makeBase(energy = 10): TraineeRecord {
  return initializeTraineeExtras({
    ...createTraineeRecord('oguri-cap', 1, 'direct-pitch'),
    energy,
    maxEnergy: 100,
    mood: 'Normal',
    consecutiveTrainings: 0,
    activeConditions: [],
  });
}

function testRestTiersAndNightOwlRarity() {
  // 1. Exact energy tiers
  const sleepDeprived = performRestDay(makeBase(10), 1, 'night', seqRng([0.1, 0.9]));
  assert.equal(sleepDeprived.outcome, 'sleep-deprived');
  assert.equal(sleepDeprived.outcomeLabel, 'Sleep Deprived');
  assert.equal(sleepDeprived.energyDelta, 30);
  assert.equal(sleepDeprived.trainee.energy, 40);
  assert.equal(sleepDeprived.newCondition, undefined);

  const allRefreshed = performRestDay(makeBase(10), 1, 'night', seqRng([0.5, 0.9]));
  assert.equal(allRefreshed.outcome, 'all-refreshed');
  assert.equal(allRefreshed.outcomeLabel, 'All Refreshed');
  assert.equal(allRefreshed.energyDelta, 50);
  assert.equal(allRefreshed.trainee.energy, 60);

  const wellRested = performRestDay(makeBase(10), 1, 'night', seqRng([0.85, 0.9]));
  assert.equal(wellRested.outcome, 'well-rested');
  assert.equal(wellRested.outcomeLabel, 'Well-Rested');
  assert.equal(wellRested.energyDelta, 70);
  assert.equal(wellRested.trainee.energy, 80);
  assert.equal(wellRested.trainee.mood, 'Good', 'Well-Rested boosts mood by 1 step');

  // 2. Night Owl triggers ONLY on Sleep Deprived + second low roll, and rate is much lower than 10%
  const gotNightOwl = performRestDay(makeBase(10), 1, 'night', seqRng([0.05, 0.05]));
  assert.equal(gotNightOwl.outcome, 'sleep-deprived');
  assert.equal(gotNightOwl.newCondition?.id, 'night-owl');

  // All Refreshed & Well-Rested NEVER inflict Night Owl even if second roll is 0.0
  const noOwlMid = performRestDay(makeBase(10), 1, 'night', seqRng([0.21, 0.0]));
  assert.equal(noOwlMid.newCondition, undefined);
  const noOwlHigh = performRestDay(makeBase(10), 1, 'night', seqRng([0.99, 0.0]));
  assert.equal(noOwlHigh.newCondition, undefined);

  // Monte Carlo check: Night Owl rate across 2,000 samples is ~3% (well below old 10%)
  let seed = 1337;
  const lcg = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  let owlCount = 0;
  for (let i = 0; i < 2000; i++) {
    const r = performRestDay(makeBase(10), 1, 'night', lcg);
    if (r.newCondition?.id === 'night-owl') owlCount += 1;
  }
  const owlRate = owlCount / 2000;
  assert.ok(owlRate > 0.01 && owlRate < 0.06, `Expected rare Night Owl rate ~3%, got ${(owlRate * 100).toFixed(2)}%`);

  // 3. Night Owl keeps -10 Energy consecutive-training drain on non-wit trainings
  const cleanSpeed = performTrainingSession(
    { ...makeBase(100), consecutiveTrainings: 1 },
    'speed',
    2,
    'morning',
    () => 0.5
  );
  const owlSpeed = performTrainingSession(
    {
      ...makeBase(100),
      consecutiveTrainings: 1,
      activeConditions: [{ ...CONDITION_CATALOG['night-owl'], detectedDay: 1, recoveryDaysRemaining: 1 }],
    },
    'speed',
    2,
    'morning',
    () => 0.5
  );
  assert.equal(owlSpeed.energyDelta, cleanSpeed.energyDelta - 10, 'Night Owl must drain an extra -10 Energy on consecutive training');

  console.log(`✓ Test 1 passed: Rest tiers (+30/+50/+70), rare Night Owl (${(owlRate * 100).toFixed(2)}%), and -10 consecutive training drain`);
}

function testProbabilisticConditionRecoveryOnRest() {
  const nightOwlCond = { ...CONDITION_CATALOG['night-owl'], detectedDay: 1, recoveryDaysRemaining: 1 };
  const migraineCond = { ...CONDITION_CATALOG['migraine'], detectedDay: 1, recoveryDaysRemaining: 2 };

  // Well-Rested CAN cure Night Owl on favorable roll, and NOT guaranteed on high roll
  const withOwl: TraineeRecord = { ...makeBase(20), activeConditions: [nightOwlCond] };
  const cured = performRestDay(withOwl, 2, 'night', seqRng([0.9, 0.2]));
  assert.equal(cured.outcome, 'well-rested');
  assert.equal(cured.curedNames.length, 1);
  assert.equal(cured.trainee.activeConditions.length, 0);

  const notCured = performRestDay(withOwl, 2, 'night', seqRng([0.9, 0.85]));
  assert.equal(notCured.outcome, 'well-rested');
  assert.equal(notCured.curedNames.length, 0);
  assert.equal(notCured.trainee.activeConditions.length, 1);

  // Severity scaling: mild (Night Owl) cures more often than moderate (Migraine) on identical roll 0.40 under Well-Rested
  const withMigraine: TraineeRecord = { ...makeBase(20), activeConditions: [migraineCond] };
  const owlAt040 = performRestDay(withOwl, 2, 'night', seqRng([0.9, 0.4]));
  const migAt040 = performRestDay(withMigraine, 2, 'night', seqRng([0.9, 0.4]));
  assert.equal(owlAt040.curedNames.length, 1, 'Mild Night Owl cures at 0.40 roll under Well-Rested (55% threshold)');
  assert.equal(migAt040.curedNames.length, 0, 'Moderate Migraine does not cure at 0.40 roll under Well-Rested (32% threshold)');

  // Sleep Deprived NEVER cures existing conditions
  const sdAttempt = performRestDay(withOwl, 2, 'night', seqRng([0.05, 0.0]));
  assert.equal(sdAttempt.curedNames.length, 0);
  assert.equal(sdAttempt.trainee.activeConditions.length, 1);

  console.log('✓ Test 2 passed: Severity-scaled probabilistic recovery on All Refreshed / Well-Rested (Night Owl curable, not guaranteed)');
}

function testInfirmaryCureAndFailurePaths() {
  const afflicted: TraineeRecord = {
    ...makeBase(30),
    activeConditions: [{ ...CONDITION_CATALOG['slacker'], detectedDay: 1, recoveryDaysRemaining: 2 }],
  };

  // Cure path preserved (roll < 0.82)
  const curedRes = visitInfirmary(afflicted, 2, 'morning', seqRng([0.1, 0.1]));
  assert.equal(curedRes.ok, true);
  assert.equal(curedRes.treatmentFailed, false);
  assert.equal(curedRes.curedNames.length, 1);
  assert.equal(curedRes.trainee.activeConditions.length, 0);
  assert.equal(curedRes.energyDelta, 18);

  // Treatment failure path (roll >= 0.82): condition remains active AND +10..15 Energy restored
  const failRes = visitInfirmary(afflicted, 2, 'morning', seqRng([0.9, 0.5]));
  assert.equal(failRes.ok, true);
  assert.equal(failRes.treatmentFailed, true);
  assert.equal(failRes.curedNames.length, 0);
  assert.equal(failRes.trainee.activeConditions.length, 1, 'Failed infirmary visit keeps condition active');
  assert.ok(
    failRes.energyDelta >= 10 && failRes.energyDelta <= 15,
    `Failed infirmary treatment should restore +10..+15 Energy, got +${failRes.energyDelta}`
  );

  console.log('✓ Test 3 passed: Infirmary preserves cure path and handles treatment failure with +10..15 Energy recovery');
}

testRestTiersAndNightOwlRarity();
testProbabilisticConditionRecoveryOnRest();
testInfirmaryCureAndFailurePaths();
console.log('ALL STEP 4 REST & INFIRMARY TESTS PASSED');
