/**
 * Step 1 Regression Suite: Mandatory Debut Progression Fix
 * - Verifies Day 1 & multi-universe scheduled Debut enforcement
 * - Verifies blocking day advancement while Debut is incomplete (and throwing in advanceTrainerDay)
 * - Verifies unrelated trainees / retired trainees / already-debuted trainees are never blocked
 * - Verifies medical-hold deferral exception for injured trainees
 * - Verifies G3/G2/G1 unlock once Debut is completed
 * - Verifies far-future races never falsely report Today!
 */
import assert from 'node:assert/strict';
import { UMAMUSUME_CHARACTERS } from '../src/data/characters.js';
import { isRecruitableUma } from '../src/data/trainer/traineeProfiles.js';
import { JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import { getAnyRaceById } from '../src/data/trainer/internationalRaces.js';
import {
  advanceTrainerDay,
  canAdvanceTrainerDay,
  canPerformTrainerAction,
  createInitialTrainerState,
  createTraineeRecord,
  getRaceEligibility,
  getScheduledDebutRaceForTrainee,
  hasCompletedDebut,
  performTrainingSession,
  recordTrainerAction,
  retireTrainee,
  simulateRaceDay,
} from '../src/utils/trainerEngine.js';
import { dayNumberToSimDate } from '../src/utils/simulationCalendar.js';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    console.error(err);
    failed++;
  }
}

function findDayMatchingRace(epoch: string, month: number, day: number): number {
  for (let d = 1; d <= 366; d++) {
    const sim = dayNumberToSimDate(d, epoch);
    if (sim.month === month && sim.day === day) return d;
  }
  throw new Error(`No day found for ${month}/${day} in epoch ${epoch}`);
}

console.log('=== Step 1: Mandatory Debut Progression Regression Suite ===');

test('1. Day 1 schedules nakayama-make-debut-jan for standard Turf trainees and blocks Next Day', () => {
  for (const epoch of ['2027-01-01', '2026-01-01', '2028-01-01']) {
    const trainer = createInitialTrainerState();
    const spec = createTraineeRecord('special-week', 1, 'direct-pitch');
    trainer.trainees[spec.charId] = spec;

    const debut = getScheduledDebutRaceForTrainee(spec, epoch)!;
    assert.equal(debut.id, 'nakayama-make-debut-jan', `Expected Jan 1 debut in ${epoch}, got ${debut.id}`);

    const guard = canAdvanceTrainerDay(trainer, 1, epoch);
    assert.equal(guard.allowed, false, `Must block advancing Day 1 in ${epoch}`);
    assert.equal(Boolean(guard.medicalHoldCanDefer), false);
    assert.throws(
      () => advanceTrainerDay(trainer, 2, { currentDay: 1, epochDateKey: epoch }),
      /Cannot advance|Mandatory/i
    );
  }
});

test('2. Every recruitable trainee is blocked on her scheduled Debut day across multiple universes until completed', () => {
  const recruitables = UMAMUSUME_CHARACTERS.filter(isRecruitableUma);
  assert.equal(recruitables.length, 147);

  for (const epoch of ['2027-01-01', '2027-03-15', '2027-06-13']) {
    for (const c of recruitables) {
      let trainer = createInitialTrainerState();
      const tr = createTraineeRecord(c.id, 1, 'direct-pitch');
      trainer.trainees[c.id] = tr;

      const debut = getScheduledDebutRaceForTrainee(tr, epoch)!;
      assert.ok(debut, `Missing scheduled debut for ${c.id}`);
      const debutDay = findDayMatchingRace(epoch, debut.month, debut.day);

      const guardBefore = canAdvanceTrainerDay(trainer, debutDay, epoch);
      assert.equal(guardBefore.allowed, false, `${c.id} must block on debut day (${debut.id}) in ${epoch}`);
      assert.throws(() => advanceTrainerDay(trainer, debutDay + 1, { currentDay: debutDay, epochDateKey: epoch }));

      const { trainee: afterDebut } = simulateRaceDay({
        trainee: tr,
        race: debut,
        encouragement: 'calm',
        dayNumber: debutDay,
        epochDateKey: epoch,
        rng: () => 0.5,
      });
      assert.equal(hasCompletedDebut(afterDebut), true);
      trainer.trainees[c.id] = afterDebut;

      const guardAfter = canAdvanceTrainerDay(trainer, debutDay, epoch);
      assert.equal(guardAfter.allowed, true, `${c.id} must allow advancing after completing ${debut.id}`);
      const advanced = advanceTrainerDay(trainer, debutDay + 1, { currentDay: debutDay, epochDateKey: epoch });
      assert.equal(advanced.dailyActions?.turnsUsed, 0);
    }
  }
});

test('3. Unrelated trainees whose Debut is NOT today or who retired/completed do NOT block Day 1 advancement', () => {
  const epoch = '2027-01-01';
  // Maurice's objective debut is Sept 19, not Jan 1
  const tMaurice = createInitialTrainerState();
  tMaurice.trainees['maurice'] = createTraineeRecord('maurice', 1, 'direct-pitch');
  assert.equal(canAdvanceTrainerDay(tMaurice, 1, epoch).allowed, true, 'Maurice should not block Jan 1');

  // Haru Urara's objective debut is Jan 18, not Jan 1
  const tUrara = createInitialTrainerState();
  tUrara.trainees['haru-urara'] = createTraineeRecord('haru-urara', 1, 'direct-pitch');
  assert.equal(canAdvanceTrainerDay(tUrara, 1, epoch).allowed, true, 'Haru Urara should not block Jan 1');

  // Retired trainee does not block
  const tRet = createInitialTrainerState();
  const sw = createTraineeRecord('special-week', 1, 'direct-pitch');
  tRet.trainees['special-week'] = retireTrainee(sw, 'manual', 1, 'morning', 'Retired early').trainee;
  assert.equal(canAdvanceTrainerDay(tRet, 1, epoch).allowed, true, 'Retired trainee should not block');
});

test('4. Medical-hold exception allows safe day advancement when Debut-day trainee is injured', () => {
  const epoch = '2027-01-01';
  let trainer = createInitialTrainerState();
  const sw = createTraineeRecord('special-week', 1, 'direct-pitch');
  trainer.trainees['special-week'] = {
    ...sw,
    careerStatus: 'injured-sidelined',
    activeInjuryAssessment: {
      id: 'inj-debut-1',
      conditionId: 'minor-strain',
      diagnosis: 'Mild Hock Strain',
      severity: 'minor-injury',
      occurredDay: 1,
      explanation: 'Pre-race test injury.',
      recommendedTreatment: 'Infirmary rest.',
      trainingGuidance: 'Wit only.',
      estimatedRecoveryDays: 2,
      recoveryDaysRemaining: 2,
      recoveryProgressDays: 0,
      isCareerEnding: false,
      recordedAt: new Date().toISOString(),
    },
    activeConditions: [
      {
        id: 'minor-strain',
        name: 'Mild Hock Strain',
        severity: 'mild',
        isMedicalCondition: true,
        blocksTraining: true,
        blocksRacing: true,
        detectedDay: 1,
        recoveryDaysRemaining: 2,
        source: 'gameplay',
        effectSummary: 'Rest required.',
      },
    ],
  };

  const guard = canAdvanceTrainerDay(trainer, 1, epoch);
  assert.equal(guard.allowed, false);
  assert.equal(guard.medicalHoldCanDefer, true, 'Medical hold must set medicalHoldCanDefer=true');
  const next = advanceTrainerDay(trainer, 2, { currentDay: 1, epochDateKey: epoch });
  assert.equal(next.dailyActions?.turnsUsed, 0);
});

test('5. Completing Debut unlocks G3, G2, and G1 races and far-future races report future-race (never Today!)', () => {
  const epoch = '2027-01-01';
  let sw = createTraineeRecord('special-week', 1, 'direct-pitch');
  const debut = getScheduledDebutRaceForTrainee(sw, epoch)!;

  // Autumn Debut (>182 days away on Jan 1) must be future-race, NOT Today!
  const autumnDebut = getAnyRaceById('nakayama-autumn-debut')!;
  const autumnElig = getRaceEligibility({ trainee: sw, race: autumnDebut, dayNumber: 1, epochDateKey: epoch });
  assert.equal(autumnElig.canEnter, false);
  assert.equal(autumnElig.code, 'future-race');
  assert.equal(autumnElig.daysAway, 261);

  const g3 = JRA_RACE_CALENDAR.find((r) => r.grade === 'G3')!;
  const g2 = JRA_RACE_CALENDAR.find((r) => r.grade === 'G2')!;
  const g1 = JRA_RACE_CALENDAR.find((r) => r.grade === 'G1')!;

  for (const r of [g3, g2, g1]) {
    const rDay = findDayMatchingRace(epoch, r.month, r.day);
    const eligBefore = getRaceEligibility({ trainee: sw, race: r, dayNumber: rDay, epochDateKey: epoch });
    assert.equal(eligBefore.code, 'debut-required', `${r.grade} must be blocked before debut`);
  }

  sw = simulateRaceDay({
    trainee: sw,
    race: debut,
    encouragement: 'tactical',
    dayNumber: 1,
    epochDateKey: epoch,
  }).trainee;

  for (const r of [g3, g2, g1]) {
    const rDay = findDayMatchingRace(epoch, r.month, r.day);
    const eligAfter = getRaceEligibility({ trainee: sw, race: r, dayNumber: rDay, epochDateKey: epoch });
    assert.equal(eligAfter.canEnter, true, `${r.grade} (${r.name}) must unlock after debut`);
    assert.equal(eligAfter.code, 'ok');
  }
});

test('6. Both trainings (2/2) and an outing (1/1) are allowed BEFORE mandatory Debut while Rest & Next Day remain blocked until Debut completes', () => {
  const epoch = '2027-01-01';
  let trainer = createInitialTrainerState();
  let sw = { ...createTraineeRecord('special-week', 1, 'direct-pitch'), energy: 100 };
  trainer.trainees['special-week'] = sw;

  const debut = getScheduledDebutRaceForTrainee(sw, epoch)!;
  assert.ok(debut);

  // Rest and Next Day MUST remain blocked before Debut completes
  assert.equal(canPerformTrainerAction(trainer, 'rest', 1, sw, epoch).code, 'mandatory-race-due');
  assert.equal(canAdvanceTrainerDay(trainer, 1, epoch).allowed, false);
  assert.throws(() => advanceTrainerDay(trainer, 2, { currentDay: 1, epochDateKey: epoch }));

  // First training session allowed
  assert.equal(canPerformTrainerAction(trainer, 'training', 1, sw, epoch, 'speed').ok, true);
  const tr1 = performTrainingSession(sw, 'speed', 1, 'morning', () => 0.5, '2027-01-01T09:00:00.000Z', { epochDateKey: epoch });
  assert.equal(tr1.failed, false);
  sw = tr1.trainee;
  trainer.trainees['special-week'] = sw;
  trainer = { ...trainer, dailyActions: recordTrainerAction(trainer, 'training', 1) };

  // Second training session allowed before Debut
  assert.equal(canPerformTrainerAction(trainer, 'training', 1, sw, epoch, 'stamina').ok, true);
  const tr2 = performTrainingSession(sw, 'stamina', 1, 'afternoon', () => 0.5, '2027-01-01T14:00:00.000Z', { epochDateKey: epoch });
  assert.equal(tr2.failed, false);
  sw = tr2.trainee;
  trainer.trainees['special-week'] = sw;
  trainer = { ...trainer, dailyActions: recordTrainerAction(trainer, 'training', 1) };

  // 3rd training blocked only by daily training limit (2/2), while Outing is still allowed (2/3 turns)
  assert.equal(canPerformTrainerAction(trainer, 'training', 1, sw, epoch, 'power').code, 'training-limit');
  assert.equal(canPerformTrainerAction(trainer, 'recreation', 1, sw, epoch).ok, true);
  trainer = { ...trainer, dailyActions: recordTrainerAction(trainer, 'recreation', 1) };
  assert.equal(trainer.dailyActions?.turnsUsed, 3);

  // Race remains enterable even at 3/3 turns, and Rest/Next Day stay blocked until Debut finishes
  assert.equal(canPerformTrainerAction(trainer, 'race', 1, sw, epoch).ok, true);
  assert.equal(canAdvanceTrainerDay(trainer, 1, epoch).allowed, false);
  assert.equal(canPerformTrainerAction(trainer, 'rest', 1, sw, epoch).code, 'mandatory-race-due');

  // Complete Debut -> Rest & Next Day unlock immediately!
  const debutRes = simulateRaceDay({
    trainee: sw,
    race: debut,
    encouragement: 'tactical',
    dayNumber: 1,
    epochDateKey: epoch,
  });
  trainer.trainees['special-week'] = debutRes.trainee;
  assert.equal(hasCompletedDebut(debutRes.trainee), true);
  assert.equal(canPerformTrainerAction(trainer, 'rest', 1, debutRes.trainee, epoch).ok, true);
  assert.equal(canAdvanceTrainerDay(trainer, 1, epoch).allowed, true);
});

test('7. Low-energy Wit safety valve prevents softlock if energy drops < 15 on non-Debut mandatory race day', () => {
  const epoch = '2027-01-01';
  const trainer = createInitialTrainerState();
  const zrrBase = createTraineeRecord('zenno-rob-roy', 1, 'direct-pitch');
  const shinzan = getAnyRaceById('shinzan-kinen')!;
  const shinzanDay = findDayMatchingRace(epoch, shinzan.month, shinzan.day);
  const zrr = {
    ...zrrBase,
    energy: 10,
    objectives: [
      {
        id: 'zrr-shinzan-softlock-test',
        title: 'Run Shinzan Kinen',
        description: 'Shinzan Kinen test',
        category: 'career' as const,
        targetRaceId: 'shinzan-kinen',
        isMandatory: true,
        revealed: true,
        completed: false,
      },
    ],
  };
  trainer.trainees['zenno-rob-roy'] = zrr;

  assert.equal(canPerformTrainerAction(trainer, 'training', shinzanDay, zrr, epoch, 'speed').code, 'mandatory-race-due');
  assert.equal(canPerformTrainerAction(trainer, 'rest', shinzanDay, zrr, epoch).code, 'mandatory-race-due');
  assert.equal(canPerformTrainerAction(trainer, 'training', shinzanDay, zrr, epoch, 'wit').ok, true);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
