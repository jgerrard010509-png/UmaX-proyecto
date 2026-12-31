/**
 * Isolated Update A Test Suite — International Racing & Career System.
 * Never touches live data/umax-db.json (uses temporary UMAX_DATA_DIR).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  DAILY_LIMITS,
  acceptInternationalInvitation,
  advanceTrainerDay,
  canPerformTrainerAction,
  computeCareerRaceStats,
  createInitialTrainerState,
  createTraineeRecord,
  declineInternationalInvitation,
  discussInternationalInvitation,
  evaluateTraineeObjectives,
  generateInternationalInvitationsForTrainee,
  getRaceEligibility,
  getRaceOccurrenceKey,
  getUpcomingMatchingRaces,
  performRecreation,
  performRestDay,
  performTrainingSession,
  recordTrainerAction,
  retireTrainee,
  returnFromOverseasTrip,
  simulateRaceDay,
} from '../src/utils/trainerEngine.js';
import {
  ALL_RACES_CALENDAR,
  COUNTRY_RACING_PROFILES,
  INTERNATIONAL_COUNTRIES,
  INTERNATIONAL_RACE_CALENDAR,
  getAnyRaceById,
  getCharacterInternationalDialogue,
} from '../src/data/trainer/internationalRaces.js';
import {
  getRaceGradeBadgeClass,
  getRaceGradeLabel,
} from '../src/data/racesLorebook.js';
import { RECREATION_ACTIVITIES } from '../src/data/trainer/recreationData.js';
import {
  CHARACTER_OBJECTIVES_BY_ID,
  CHARACTER_OBJECTIVES_LIST,
} from '../src/data/trainer/characterObjectives.js';

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('\n=== Update A: International Racing & Career System Tests ===\n');

await test('1. 3-turn daily economy enforces maxTurnsPerDay = 3 and counts rest', () => {
  assert.equal(DAILY_LIMITS.maxTurnsPerDay, 3);
  let trainer = createInitialTrainerState();
  const tr = createTraineeRecord('daiwa-scarlet', 1, 'direct-pitch');
  trainer.trainees[tr.charId] = tr;

  trainer.dailyActions = recordTrainerAction(trainer, 'training', 1);
  assert.equal(trainer.dailyActions.turnsUsed, 1);
  trainer.dailyActions = recordTrainerAction(trainer, 'recreation', 1);
  assert.equal(trainer.dailyActions.turnsUsed, 2);
  trainer.dailyActions = recordTrainerAction(trainer, 'rest', 1);
  assert.equal(trainer.dailyActions.turnsUsed, 3);
  assert.equal(trainer.dailyActions.restDone, true);

  const blocked = canPerformTrainerAction(trainer, 'training', 1, tr);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.code, 'day-full');
});

await test('2. Rebalanced energy economy (no auto-100 reset, outings tightened, capped at 100)', () => {
  for (const act of RECREATION_ACTIVITIES) {
    assert.ok(act.energyDelta >= 5 && act.energyDelta <= 12, `${act.id} energyDelta ${act.energyDelta} out of [5..12]`);
  }
  const tr = createTraineeRecord('vodka', 1, 'direct-pitch');
  const spd = performTrainingSession(tr, 'speed', 1, 'morning', () => 0.99);
  assert.equal(spd.energyDelta, -24);
  assert.equal(spd.trainee.energy, 76);

  const wit = performTrainingSession(spd.trainee, 'wit', 1, 'afternoon', () => 0.99);
  assert.equal(wit.energyDelta, 6);
  assert.equal(wit.trainee.energy, 82);

  // Outing gives modest energy relief without resetting fatigue
  const rec = performRecreation(wit.trainee, 'arcade', 1, 'night');
  assert.ok(rec.trainee.energy < 100);

  // Rest caps at 100 and recovers 28/44/58 depending on roll
  const lowTr = { ...tr, energy: 10 };
  const restMid = performRestDay(lowTr, 1, 'night', () => 0.5);
  assert.equal(restMid.energyDelta, 44);
  assert.equal(restMid.trainee.energy, 54);

  const highTr = { ...tr, energy: 90 };
  const restCap = performRestDay(highTr, 1, 'night', () => 0.95);
  assert.equal(restCap.trainee.energy, 100);

  // advanceTrainerDay resets daily turns WITHOUT auto-resetting trainee energy to 100
  let trainer = createInitialTrainerState();
  trainer.trainees[tr.charId] = {
    ...lowTr,
    energy: 37,
    tempEffects: [{
      id: 't1', label: 'Buff', source: 'shrine', kind: 'buff',
      failureRateMod: -4, trainingGainMod: 0.06, raceScoreMod: 5,
      daysRemaining: 2, appliedDay: 1, description: 'test',
    }],
  };
  trainer.dailyActions = recordTrainerAction(trainer, 'training', 1);
  trainer = advanceTrainerDay(trainer, 2);
  assert.equal(trainer.dailyActions?.turnsUsed, 0);
  assert.equal(trainer.trainees[tr.charId].energy, 37, 'Energy must NOT auto-reset to 100');
  assert.equal(trainer.trainees[tr.charId].tempEffects?.[0]?.daysRemaining, 1);
});

await test('3. Strict date-based race eligibility locks future races (e.g. Fairy Stakes in 7d) and prevents duplicates', () => {
  const tr = createTraineeRecord('daiwa-scarlet', 1, 'direct-pitch');
  const fairy = getAnyRaceById('fairy-stakes');
  assert.ok(fairy, 'fairy-stakes must exist');

  // Epoch 2027-01-01 -> Day 1 = Jan 1. If Fairy Stakes is Jan 10, Day 3 = Jan 3 (7 days away)
  const simEpoch = '2027-01-01';
  // Find dayNumber 7 days prior to fairy-stakes
  const raceDayOffset = fairy.day - 1 + 1; // Jan X -> dayNumber = X
  const sevenDaysBefore = raceDayOffset - 7;
  assert.ok(sevenDaysBefore >= 1);

  const locked = getRaceEligibility({
    trainee: tr,
    race: fairy,
    dayNumber: sevenDaysBefore,
    epochDateKey: simEpoch,
  });
  assert.equal(locked.canEnter, false);
  assert.equal(locked.code, 'future-race');
  assert.equal(locked.daysAway, 7);

  // Before completing Debut, G3 Fairy Stakes is blocked by debut-required
  const debutBlocked = getRaceEligibility({
    trainee: tr,
    race: fairy,
    dayNumber: raceDayOffset,
    epochDateKey: simEpoch,
  });
  assert.equal(debutBlocked.canEnter, false);
  assert.equal(debutBlocked.code, 'debut-required');

  // After completing Debut, G3 Fairy Stakes is allowed on race day itself!
  tr.raceHistory = [
    {
      id: 'rh-test-debut',
      occurrenceKey: 'nakayama-make-debut-jan-2027',
      raceId: 'nakayama-make-debut-jan',
      raceName: 'Make Debut (Nakayama)',
      grade: 'Debut',
      gradeLabel: 'Debut',
      country: 'Japan',
      racetrack: 'Nakayama',
      surface: 'Turf',
      distance: '1600m',
      distanceMeters: 1600,
      distanceCategory: 'Mile',
      isInternational: false,
      year: 2027,
      month: 1,
      day: 1,
      dayNumber: 1,
      simDateKey: '2027-01-01',
      finishPosition: 1,
      fieldSize: 12,
      status: 'won',
      notableRivals: [],
      triggeredSkills: [],
      rewards: { skillPointsGain: 20, bondDelta: 1, reputationDelta: 2, statGain: { speed: 2, stamina: 1, power: 1, guts: 1, wit: 1 } },
      conditions: { weather: 'Sunny', trackCondition: 'Firm', paceTempo: 'Standard' },
      encouragementChoice: 'calm',
      score: 100,
      scoreBreakdown: [{ label: 'Base Score', value: 100 }],
      recordedAt: '2027-01-01T00:00:00.000Z',
    },
  ];
  const todayOk = getRaceEligibility({
    trainee: tr,
    race: fairy,
    dayNumber: raceDayOffset,
    epochDateKey: simEpoch,
  });
  assert.equal(todayOk.canEnter, true);
  assert.equal(todayOk.code, 'ok');

  // Simulate race and verify duplicate prevention for same occurrenceKey
  const { trainee: afterRace, outcome } = simulateRaceDay({
    trainee: tr,
    race: fairy,
    encouragement: 'tactical',
    dayNumber: raceDayOffset,
    epochDateKey: simEpoch,
    rng: () => 0.45,
  });
  assert.equal(outcome.occurrenceKey, getRaceOccurrenceKey('fairy-stakes', 2027));
  assert.ok(afterRace.completedRaceOccurrenceKeys?.includes(outcome.occurrenceKey!));

  const dup = getRaceEligibility({
    trainee: afterRace,
    race: fairy,
    dayNumber: raceDayOffset,
    epochDateKey: simEpoch,
  });
  assert.equal(dup.canEnter, false);
  assert.equal(dup.code, 'already-completed');
});

await test('4. GameTora-inspired race grade badge classes & non-graded labels', () => {
  assert.match(getRaceGradeBadgeClass('OP'), /yellow|amber/i);
  assert.match(getRaceGradeBadgeClass('G3'), /emerald|green/i);
  assert.match(getRaceGradeBadgeClass('G2'), /pink|rose/i);
  assert.match(getRaceGradeBadgeClass('G1'), /sky|blue/i);
  assert.equal(getRaceGradeLabel('Debut'), 'DEBUT');
  assert.equal(getRaceGradeLabel('Pre-OP'), 'PRE-OP');
});

await test('5. Career Race History & stats accessible BEFORE and AFTER retirement', () => {
  const tr = createTraineeRecord('orfevre', 1, 'direct-pitch');
  const boosted = {
    ...tr,
    stats: { speed: 750, stamina: 700, power: 720, guts: 650, wit: 600 },
    aptitudes: { ...tr.aptitudes, turf: 'A' as const, medium: 'A' as const },
  };
  const arc = getAnyRaceById('prix-arc-de-triomphe')!;
  const sim = simulateRaceDay({
    trainee: { ...boosted, currentLocationCountry: 'France' },
    race: arc,
    encouragement: 'hype',
    dayNumber: 277,
    epochDateKey: '2027-01-01',
    rng: () => 0.25,
  });

  assert.equal(sim.outcome.fullFieldOrder?.length, sim.outcome.fieldSize);
  assert.equal(sim.trainee.raceHistory?.length, 1);
  assert.equal(sim.trainee.raceHistory?.[0].country, 'France');
  assert.equal(sim.trainee.raceHistory?.[0].racetrack, 'ParisLongchamp');

  const preStats = computeCareerRaceStats(sim.trainee);
  assert.equal(preStats.totalRaces, 1);
  assert.deepEqual(preStats.personalRecords.countriesRaced, ['France']);

  // Retire and verify full history remains intact
  const retired = retireTrainee(sim.trainee, 'manual', 280, 'morning');
  const postStats = computeCareerRaceStats(retired.trainee);
  assert.equal(postStats.totalRaces, 1);
  assert.equal(retired.trainee.raceHistory?.length, 1);
  assert.equal(retired.trainee.raceHistory?.[0].raceId, 'prix-arc-de-triomphe');
});

await test('6. International racing calendar covers 9 overseas countries + Japan', () => {
  assert.ok(INTERNATIONAL_COUNTRIES.length >= 9);
  for (const c of ['Japan', ...INTERNATIONAL_COUNTRIES]) {
    assert.ok(COUNTRY_RACING_PROFILES[c], `Missing country profile for ${c}`);
  }
  assert.ok(INTERNATIONAL_RACE_CALENDAR.length >= 25);
  assert.ok(ALL_RACES_CALENDAR.length > INTERNATIONAL_RACE_CALENDAR.length);
  assert.ok(getAnyRaceById('dubai-sheema-classic'));
  assert.ok(getAnyRaceById('juddmonte-international'));
  assert.ok(getAnyRaceById('hk-qeii-cup'));
  assert.ok(getAnyRaceById('prix-arc-de-triomphe'));
});

await test('7. International invitations, discuss, accept/travel, acclimation tick, decline & return', () => {
  const orf = createTraineeRecord('orfevre', 1, 'direct-pitch');
  const invRes = generateInternationalInvitationsForTrainee({
    trainee: orf,
    reputation: 30,
    dayNumber: 10,
  });
  assert.ok(invRes.newInvitations.length >= 1, 'Orfevre should receive international invitation(s)');
  const arcInv = invRes.trainee.internationalInvitations!.find((i) => i.country === 'France');
  assert.ok(arcInv, 'Orfevre should receive France/Arc invitation');

  const discussed = discussInternationalInvitation(invRes.trainee, arcInv.id);
  assert.equal(discussed.ok, true);
  assert.ok(discussed.dialogue.length > 10);

  const accepted = acceptInternationalInvitation({
    trainee: discussed.trainee,
    invitationId: arcInv.id,
    dayNumber: 10,
  });
  assert.equal(accepted.ok, true);
  assert.equal(accepted.trainee.currentLocationCountry, 'France');
  assert.ok(accepted.trainee.overseasTrip?.active);
  assert.ok(accepted.trainee.energy < orf.energy, 'Travel fatigue must reduce energy');

  // Japan race locked while in France
  const fairy = getAnyRaceById('fairy-stakes')!;
  const jpLocked = getRaceEligibility({
    trainee: accepted.trainee,
    race: fairy,
    dayNumber: fairy.day,
    epochDateKey: '2027-01-01',
  });
  assert.equal(jpLocked.code, 'wrong-country');

  // Advance day ticks acclimation up
  let trainer = createInitialTrainerState();
  trainer.trainees[orf.charId] = accepted.trainee;
  const startAccl = accepted.trainee.overseasTrip!.acclimationLevel;
  trainer = advanceTrainerDay(trainer, 11);
  assert.ok(trainer.trainees[orf.charId].overseasTrip!.acclimationLevel >= startAccl);

  // Manual return to Japan
  const returned = returnFromOverseasTrip(trainer.trainees[orf.charId], 15);
  assert.equal(returned.ok, true);
  assert.equal(returned.trainee.currentLocationCountry, 'Japan');
  assert.equal(returned.trainee.overseasTrip, null);

  // Decline another invitation
  const otherInv = returned.trainee.internationalInvitations!.find((i) => i.id !== arcInv.id);
  if (otherInv) {
    const declined = declineInternationalInvitation(returned.trainee, otherInv.id);
    assert.equal(declined.ok, true);
    assert.equal(
      declined.trainee.internationalInvitations!.find((i) => i.id === otherInv.id)?.status,
      'declined'
    );
  }

  // Country-aware bespoke dialogues exist for core stars (strictly gated by country)
  assert.ok(getCharacterInternationalDialogue('orfevre', 'win', { country: 'France', raceName: "Prix de l'Arc de Triomphe" }).includes('Europe'));
  assert.ok(getCharacterInternationalDialogue('gentildonna', 'discuss', { country: 'United Arab Emirates', raceName: 'Dubai Sheema Classic' }).includes('Meydan'));
  assert.ok(getCharacterInternationalDialogue('zenno-rob-roy', 'invitation', { country: 'United Kingdom', raceName: 'Juddmonte International Stakes' }).includes('England'));
  assert.ok(getCharacterInternationalDialogue('rulership', 'arrive', { country: 'Hong Kong', raceName: 'Queen Elizabeth II Cup (HK)' }).includes('Sha Tin'));
});

await test('8. Character-specific international objectives & 146/146 A-Z integrity', () => {
  assert.equal(CHARACTER_OBJECTIVES_LIST.length, 147);
  const expected: Array<[string, string]> = [
    ['orfevre', 'prix-arc-de-triomphe'],
    ['gentildonna', 'dubai-sheema-classic'],
    ['zenno-rob-roy', 'juddmonte-international'],
    ['rulership', 'hk-qeii-cup'],
    ['el-condor-pasa', 'grand-prix-de-saint-cloud'],
    ['almond-eye', 'dubai-turf'],
    ['seeking-the-pearl', 'prix-maurice-de-gheest'],
    ['taiki-shuttle', 'prix-jacques-le-marois'],
    ['stay-gold', 'hk-vase'],
    ['vivlos', 'dubai-turf'],
    ['loves-only-you', 'hk-cup'],
    ['cesario', 'american-oaks'],
    ['victoire-pisa', 'dubai-world-cup'],
    ['marche-lorraine', 'breeders-cup-distaff'],
    ['forever-young', 'saudi-cup'],
  ];
  for (const [charId, raceId] of expected) {
    const bundle = CHARACTER_OBJECTIVES_BY_ID[charId];
    assert.ok(bundle, `Missing objective bundle for ${charId}`);
    assert.ok(
      bundle.career.some((o) => o.targetRaceId === raceId),
      `${charId} missing targetRaceId ${raceId}`
    );
  }
});

await test('9. Upcoming races filter supports Japan vs international country filtering', () => {
  const tr = createTraineeRecord('orfevre', 1, 'direct-pitch');
  const intlList = getUpcomingMatchingRaces(1, '2027-01-01', tr, 365, {
    country: 'France',
    maxResults: 10,
  });
  assert.ok(intlList.length >= 1);
  assert.ok(intlList.every((e) => e.race.country === 'France'));
});

await test('10. Isolated server/db.ts merge preserves raceHistory, keys, invitations & win counters', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-update-a-'));
  process.env.UMAX_DATA_DIR = tmpDir;
  const db = await import('../server/db.js');

  const acct = db.registerAccount({
    username: 'TestTrainer',
    publicHandle: 'test_trainer_a',
    password: 'password1234',
  });
  assert.ok(acct.ok && acct.account, `Expected account creation to succeed: ${JSON.stringify(acct)}`);
  const trBase = createTraineeRecord('gentildonna', 1, 'direct-pitch');
  const dubai = getAnyRaceById('dubai-sheema-classic')!;
  const sim = simulateRaceDay({
    trainee: {
      ...trBase,
      currentLocationCountry: 'United Arab Emirates',
      stats: { speed: 900, stamina: 900, power: 900, guts: 850, wit: 850 },
    },
    race: dubai,
    encouragement: 'tactical',
    dayNumber: 87,
    epochDateKey: '2027-01-01',
    rng: () => 0.1,
  });
  const invRes = generateInternationalInvitationsForTrainee({
    trainee: sim.trainee,
    reputation: 40,
    dayNumber: 87,
  });
  const baseState: any = {
    persona: { displayName: 'TestTrainer', handle: 'test_trainer_a', role: 'Tracen Academy Trainer' },
    dayNumber: 87,
    simulationStartDate: '2027-01-01',
    posts: [],
    dms: {},
    notifications: [],
    relations: {},
    following: [],
    activities: [],
    activityLog: [],
    trainer: {
      ...createInitialTrainerState(),
      reputation: 40,
      trainees: { gentildonna: invRes.trainee },
    },
  };
  const saved1 = db.createUniverseForAccount(acct.account, 'Update A Test', baseState);
  assert.ok(saved1?.id);

  // Save a stale incoming copy that lacks raceHistory / completedRaceOccurrenceKeys / invitations
  const staleCopy = {
    ...baseState,
    trainer: {
      ...baseState.trainer,
      reputation: 12,
      trainees: {
        gentildonna: {
          ...trBase,
          totalRaces: 0,
          totalWins: 0,
          raceHistory: [],
          completedRaceOccurrenceKeys: [],
          internationalInvitations: [],
        },
      },
    },
  };
  const saved2 = db.updateUniverseForAccount(acct.account, saved1.id, {
    name: 'Update A Test',
    state: staleCopy,
  });
  assert.ok(saved2.ok, `Expected updateUniverseForAccount to succeed: ${JSON.stringify(saved2)}`);
  const reloaded = db.getUniverseForAccount(acct.account.id, saved1.id);
  const mergedTr = reloaded?.state?.trainer?.trainees?.gentildonna;
  assert.ok(mergedTr, 'Merged trainee must exist');
  assert.equal(mergedTr!.raceHistory?.length, 1, 'raceHistory must survive stale save merge');
  assert.ok(
    mergedTr!.completedRaceOccurrenceKeys?.includes('dubai-sheema-classic::2027'),
    'completedRaceOccurrenceKeys must survive stale save merge'
  );
  assert.ok(
    (mergedTr!.internationalInvitations?.length || 0) >= 1,
    'internationalInvitations must survive stale save merge'
  );
  assert.ok(mergedTr!.totalRaces >= 1, 'totalRaces must not regress');

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

console.log(`\nALL ${passed} UPDATE A TESTS PASSED!\n`);
