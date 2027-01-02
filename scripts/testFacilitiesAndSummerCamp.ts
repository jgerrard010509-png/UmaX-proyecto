import assert from 'node:assert/strict';
import { dayNumberToSimDate } from '../src/utils/simulationCalendar';
import {
  FACILITY_GAIN_MULTIPLIER,
  FACILITY_LEVEL_XP_THRESHOLDS,
  MAX_FACILITY_LEVEL,
  createTraineeRecord,
  getEffectiveFacilityLevel,
  getSummerCampStatus,
  getTraineeNormalFacilityState,
  initializeTraineeExtras,
  isSummerCampActive,
  performTrainingSession,
} from '../src/utils/trainerEngine';
import type { TraineeRecord, TrainingStatKey } from '../src/types/social';

function makeTrainee(charId = 'oguri-cap'): TraineeRecord {
  const base = createTraineeRecord(charId, 1, 'direct-pitch');
  return initializeTraineeExtras({
    ...base,
    energy: 100,
    maxEnergy: 100,
    mood: 'Normal',
    consecutiveTrainings: 0,
  });
}

function testFacilityLevelProgressionAndIndependence() {
  let trainee = makeTrainee('oguri-cap');

  // Verify initial state: all 5 stats start at Lv. 1 with 0 XP
  const stats: TrainingStatKey[] = ['speed', 'stamina', 'power', 'guts', 'wit'];
  for (const s of stats) {
    const state = getTraineeNormalFacilityState(trainee, s);
    assert.equal(state.level, 1, `${s} should start at Lv. 1`);
    assert.equal(state.totalXp, 0, `${s} should start with 0 XP`);
  }

  // Run 23 successful Speed trainings in a non-summer month (January) -> Lv. 1 -> Lv. 5
  const epoch = '2027-01-01';
  const expectedLevelsAtXp = (xp: number) => {
    let lvl = 1;
    for (let i = 1; i < FACILITY_LEVEL_XP_THRESHOLDS.length; i++) {
      if (xp >= FACILITY_LEVEL_XP_THRESHOLDS[i]) lvl = i + 1;
    }
    return lvl;
  };

  for (let i = 1; i <= 23; i++) {
    trainee = { ...trainee, energy: 100, consecutiveTrainings: 0 };
    const res = performTrainingSession(
      trainee,
      'speed',
      1,
      'morning',
      () => 0.5, // deterministic non-failing mid roll
      '2027-01-01T09:00:00.000Z',
      { epochDateKey: epoch }
    );
    assert.equal(res.failed, false);
    trainee = res.trainee;
    const speedState = getTraineeNormalFacilityState(trainee, 'speed');
    assert.equal(speedState.totalXp, i);
    assert.equal(speedState.level, expectedLevelsAtXp(i), `At ${i} sessions Speed should be Lv ${expectedLevelsAtXp(i)}`);
  }

  assert.equal(getTraineeNormalFacilityState(trainee, 'speed').level, MAX_FACILITY_LEVEL);
  // Other 4 facilities must remain independent at Lv. 1!
  for (const other of ['stamina', 'power', 'guts', 'wit'] as TrainingStatKey[]) {
    const otherState = getTraineeNormalFacilityState(trainee, other);
    assert.equal(otherState.level, 1, `${other} facility must remain Lv. 1 while Speed leveled up`);
    assert.equal(otherState.totalXp, 0);
  }

  // Failed training session must NOT grant facility XP
  let staminaTrainee = makeTrainee('oguri-cap');
  staminaTrainee = { ...staminaTrainee, energy: 1 }; // high fail risk
  const failRes = performTrainingSession(
    staminaTrainee,
    'stamina',
    1,
    'morning',
    () => 0.0, // guaranteed fail
    '2027-01-01T09:00:00.000Z',
    { epochDateKey: epoch }
  );
  assert.equal(failRes.failed, true);
  assert.equal(getTraineeNormalFacilityState(failRes.trainee, 'stamina').totalXp, 0);
  assert.equal(getTraineeNormalFacilityState(failRes.trainee, 'stamina').level, 1);

  console.log('✓ Test 1 passed: Independent facility levels 1–5 (~5–6 successful sessions/level; failed sessions do not level up)');
}

function testProgressiveStatGainsAcrossLevels() {
  const epoch = '2027-01-01';
  const gainsByLevel: number[] = [];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const baseTrainee = makeTrainee('oguri-cap');
    const trainee: TraineeRecord = {
      ...baseTrainee,
      energy: 100,
      mood: 'Normal',
      consecutiveTrainings: 0,
      facilityLevels: { speed: lvl, stamina: 1, power: 1, guts: 1, wit: 1 },
      facilityXp: {
        speed: FACILITY_LEVEL_XP_THRESHOLDS[lvl - 1],
        stamina: 0,
        power: 0,
        guts: 0,
        wit: 0,
      },
    };
    const res = performTrainingSession(
      trainee,
      'speed',
      1,
      'morning',
      () => 0.5,
      '2027-01-01T09:00:00.000Z',
      { epochDateKey: epoch }
    );
    assert.equal(res.failed, false);
    assert.equal(res.effectiveFacilityLevel, lvl);
    gainsByLevel.push(res.statDelta.speed || 0);
  }

  for (let i = 1; i < gainsByLevel.length; i++) {
    assert.ok(
      gainsByLevel[i] > gainsByLevel[i - 1],
      `Facility Lv. ${i + 1} gain (${gainsByLevel[i]}) should exceed Lv. ${i} gain (${gainsByLevel[i - 1]})`
    );
  }
  assert.ok(FACILITY_GAIN_MULTIPLIER[5] > FACILITY_GAIN_MULTIPLIER[1]);
  console.log(`✓ Test 2 passed: Progressive facility gains across Lv 1–5 (${gainsByLevel.join(' -> ')})`);
}

function testSummerCampBoostAndRestorationAcrossYearsAndUniverses() {
  const epoch = '2027-01-01';

  // Find exact day numbers for May 31, June 1, Aug 31, Sep 1, and next year's June 1 (2028)
  let dayMay31 = 0;
  let dayJun1 = 0;
  let dayAug31 = 0;
  let daySep1 = 0;
  let dayNextYearJun1 = 0;

  for (let d = 1; d <= 600; d++) {
    const sim = dayNumberToSimDate(d, epoch);
    if (sim.year === 2027 && sim.month === 5 && sim.day === 31) dayMay31 = d;
    if (sim.year === 2027 && sim.month === 6 && sim.day === 1) dayJun1 = d;
    if (sim.year === 2027 && sim.month === 8 && sim.day === 31) dayAug31 = d;
    if (sim.year === 2027 && sim.month === 9 && sim.day === 1) daySep1 = d;
    if (sim.year === 2028 && sim.month === 6 && sim.day === 1) dayNextYearJun1 = d;
  }

  assert.ok(dayMay31 > 0 && dayJun1 > 0 && dayAug31 > 0 && daySep1 > 0 && dayNextYearJun1 > 0);
  assert.equal(isSummerCampActive(dayMay31, epoch), false, 'May 31 should NOT be Summer Camp');
  assert.equal(isSummerCampActive(dayJun1, epoch), true, 'June 1 should activate Summer Camp');
  assert.equal(isSummerCampActive(dayAug31, epoch), true, 'Aug 31 should remain Summer Camp');
  assert.equal(isSummerCampActive(daySep1, epoch), false, 'Sep 1 should end Summer Camp');
  assert.equal(isSummerCampActive(dayNextYearJun1, epoch), true, 'Next year June 1 should reactivate Summer Camp');
  assert.equal(getSummerCampStatus(dayJun1, epoch).active, true);
  assert.equal(getSummerCampStatus(daySep1, epoch).active, false);

  // Build trainee with saved Speed Lv. 2 (XP 6), Power Lv. 1 (XP 0)
  let trainee: TraineeRecord = {
    ...makeTrainee('oguri-cap'),
    energy: 100,
    mood: 'Normal',
    consecutiveTrainings: 0,
    facilityLevels: { speed: 2, stamina: 1, power: 1, guts: 1, wit: 1 },
    facilityXp: { speed: 6, stamina: 0, power: 0, guts: 0, wit: 0 },
  };

  // Before camp (May 31): effective = saved
  assert.equal(getEffectiveFacilityLevel(trainee, 'speed', dayMay31, epoch).effectiveLevel, 2);
  assert.equal(getEffectiveFacilityLevel(trainee, 'power', dayMay31, epoch).effectiveLevel, 1);

  // During camp (June 1): effective = 5 for ALL facilities, while savedLevel remains 2 / 1
  const campSpeedInfo = getEffectiveFacilityLevel(trainee, 'speed', dayJun1, epoch);
  const campPowerInfo = getEffectiveFacilityLevel(trainee, 'power', dayJun1, epoch);
  assert.equal(campSpeedInfo.effectiveLevel, 5);
  assert.equal(campSpeedInfo.savedLevel, 2);
  assert.equal(campSpeedInfo.isSummerCampBoosted, true);
  assert.equal(campPowerInfo.effectiveLevel, 5);
  assert.equal(campPowerInfo.savedLevel, 1);

  // Train Power once during Summer Camp: gets Lv. 5 gain, saved Power becomes Lv. 1 (1 XP), NOT Lv. 5!
  const campTrainRes = performTrainingSession(
    trainee,
    'power',
    dayJun1,
    'morning',
    () => 0.5,
    '2027-06-01T09:00:00.000Z',
    { epochDateKey: epoch }
  );
  assert.equal(campTrainRes.effectiveFacilityLevel, 5);
  assert.equal(campTrainRes.isSummerCamp, true);
  trainee = campTrainRes.trainee;
  assert.equal(trainee.facilityLevels?.power, 1, 'Saved normal facility level must not be overwritten with Lv. 5 by Summer Camp');
  assert.equal(trainee.facilityXp?.power, 1);

  // Compare Power gain during camp (Lv. 5) vs after camp on Sep 1 (restored Lv. 1)
  const campPowerGain = campTrainRes.statDelta.power || 0;
  const postCampTrainee = { ...trainee, energy: 100, consecutiveTrainings: 0 };
  const sepRes = performTrainingSession(
    postCampTrainee,
    'power',
    daySep1,
    'morning',
    () => 0.5,
    '2027-09-01T09:00:00.000Z',
    { epochDateKey: epoch }
  );
  assert.equal(sepRes.effectiveFacilityLevel, 1, 'Sep 1 must restore saved Power Lv. 1');
  assert.equal(sepRes.isSummerCamp, false);
  assert.ok(
    campPowerGain > (sepRes.statDelta.power || 0),
    `Summer Camp Power gain (${campPowerGain}) must be higher than restored Lv. 1 gain (${sepRes.statDelta.power})`
  );

  // Universe switch check: switching between a Summer universe (epoch 2027-07-01, day 1) and Winter universe (epoch 2027-01-01, day 1)
  assert.equal(isSummerCampActive(1, '2027-07-01'), true);
  assert.equal(isSummerCampActive(1, '2027-01-01'), false);
  assert.equal(getEffectiveFacilityLevel(sepRes.trainee, 'speed', 1, '2027-07-01').effectiveLevel, 5);
  assert.equal(getEffectiveFacilityLevel(sepRes.trainee, 'speed', 1, '2027-01-01').effectiveLevel, 2);

  console.log('✓ Test 3 passed: Summer Camp boosts all facilities to Lv. 5 without overwriting saved levels, restores cleanly on Sep 1, across years & universe switches');
}

testFacilityLevelProgressionAndIndependence();
testProgressiveStatGainsAcrossLevels();
testSummerCampBoostAndRestorationAcrossYearsAndUniverses();
console.log('ALL FACILITY & SUMMER CAMP TESTS PASSED');
