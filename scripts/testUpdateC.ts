/**
 * Isolated Update C Test Suite — Global Racing Expansion & Career Objective Protection.
 * Never touches live data/umax-db.json (uses pure logic + isolated temp dirs).
 */
import assert from 'node:assert/strict';

import {
  JRA_RACE_CALENDAR,
  getRaceDistanceCategory,
  getRaceGradeLabel,
  resolveCanonicalRaceId,
} from '../src/data/racesLorebook.js';
import {
  ALL_RACES_CALENDAR,
  INTERNATIONAL_COUNTRIES,
  INTERNATIONAL_INVITATION_TEMPLATES,
  INTERNATIONAL_RACE_CALENDAR,
  getAnyRaceById,
  getCharacterInternationalDialogue,
} from '../src/data/trainer/internationalRaces.js';
import {
  CHARACTER_OBJECTIVES_BY_ID,
  validateCareerObjectivesAgainstCalendar,
} from '../src/data/trainer/characterObjectives.js';
import {
  advanceTrainerDay,
  buildCharacterEventDmFallback,
  canAdvanceTrainerDay,
  canPerformTrainerAction,
  computeCareerRaceStats,
  createInitialTrainerState,
  createTraineeRecord,
  evaluateTraineeObjectives,
  extendOverseasTrip,
  getMandatoryCareerRacesDueToday,
  getRaceEligibility,
  initializeTraineeExtras,
  retireTrainee,
  simulateRaceDay,
} from '../src/utils/trainerEngine.js';
import {
  buildPostRaceReactionPromptContext,
  buildRaceOutcomeMemory,
  summarizeRecordedRaceResults,
} from '../src/utils/raceSeason.js';
import { dayNumberToSimDate } from '../src/utils/simulationCalendar.js';
import type { TraineeRecord } from '../src/types/social.js';

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

function findDayForMonthDay(targetMonth: number, targetDay: number, epoch = '2026-01-01'): number {
  for (let d = 1; d <= 366; d++) {
    const sim = dayNumberToSimDate(d, epoch);
    if (sim.month === targetMonth && sim.day === targetDay) return d;
  }
  throw new Error(`Could not find ${targetMonth}/${targetDay} from ${epoch}`);
}

console.log('\n=== Update C: Global Racing Expansion & Career Objective Protection ===\n');

await test('1. Rich 12-month JRA calendar has zero duplicate IDs and covers all 12 months', () => {
  assert.ok(JRA_RACE_CALENDAR.length >= 100, `Expected >=100 JRA races, got ${JRA_RACE_CALENDAR.length}`);
  const ids = new Set<string>();
  const months = new Set<number>();
  for (const r of JRA_RACE_CALENDAR) {
    assert.ok(!ids.has(r.id), `Duplicate JRA race id: ${r.id}`);
    ids.add(r.id);
    months.add(r.month);
    assert.equal(r.country || 'Japan', 'Japan');
  }
  for (let m = 1; m <= 12; m++) {
    assert.ok(months.has(m), `Missing JRA coverage in month ${m}`);
  }
  assert.equal(resolveCanonicalRaceId('japanese-derby'), 'tokyo-yushun');
  assert.equal(resolveCanonicalRaceId('arc'), 'prix-arc-de-triomphe');
});

await test('2. Global calendar covers all 11 overseas countries and US Grade 1/2/3 distinction', () => {
  assert.equal(INTERNATIONAL_COUNTRIES.length, 11);
  for (const country of INTERNATIONAL_COUNTRIES) {
    const list = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === country);
    assert.ok(list.length >= 4, `Expected >=4 races in ${country}, got ${list.length}`);
  }
  const usRaces = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === 'United States');
  assert.ok(usRaces.length >= 20, `Expected >=20 US races, got ${usRaces.length}`);
  assert.ok(usRaces.some((r) => r.id === 'kentucky-derby'));
  assert.ok(usRaces.some((r) => r.id === 'breeders-cup-classic'));

  assert.equal(getRaceGradeLabel('G1', 'United States'), 'Grade 1');
  assert.equal(getRaceGradeLabel('G2', 'United States'), 'Grade 2');
  assert.equal(getRaceGradeLabel('G3', 'United States'), 'Grade 3');
  assert.equal(getRaceGradeLabel('G1', 'France'), 'G1');
  assert.equal(getRaceGradeLabel('G1', 'Japan'), 'G1');

  assert.ok(INTERNATIONAL_INVITATION_TEMPLATES.length >= 12);
  const allIds = new Set(ALL_RACES_CALENDAR.map((r) => r.id));
  assert.equal(allIds.size, ALL_RACES_CALENDAR.length, 'ALL_RACES_CALENDAR must have unique IDs');
});

await test('3. 146/146 Character Objectives pass full calendar validation + multi-race targets configured', () => {
  const validation = validateCareerObjectivesAgainstCalendar();
  assert.equal(validation.valid, true, `Broken refs: ${JSON.stringify(validation.brokenReferences)}`);
  assert.equal(Object.keys(CHARACTER_OBJECTIVES_BY_ID).length, 146);

  const orfevre = CHARACTER_OBJECTIVES_BY_ID['orfevre'];
  assert.ok(orfevre);
  const orfC1 = orfevre.career.find((o) => o.id === 'orf-c1');
  assert.deepEqual(orfC1?.targetRaceIds, ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho']);
  assert.equal(orfC1?.isMandatory, true);

  const nakayama = CHARACTER_OBJECTIVES_BY_ID['nakayama-festa'];
  const nfC2 = nakayama.career.find((o) => o.id === 'nf-c2');
  assert.deepEqual(nfC2?.targetRaceIds, ['prix-foy', 'prix-arc-de-triomphe']);
  assert.equal(nfC2?.progressTarget, 2);
});

await test('4. Multi-race objective evaluation tracks completedRaceIds & unlocks only after sweep', () => {
  let tr = createTraineeRecord('orfevre', 1, 'direct-pitch');
  const satsuki = getAnyRaceById('satsuki-sho')!;
  const derby = getAnyRaceById('tokyo-yushun')!;
  const kikuka = getAnyRaceById('kikuka-sho')!;

  const r1 = simulateRaceDay({ trainee: tr, race: satsuki, encouragement: 'hype', dayNumber: 100, epochDateKey: '2026-01-01', rng: () => 0.99 });
  // Ensure win in unit test by giving strong stats first
  tr = { ...tr, stats: { speed: 1100, stamina: 1100, power: 1100, guts: 1100, wit: 1100 } };
  const w1 = simulateRaceDay({ trainee: tr, race: satsuki, encouragement: 'hype', dayNumber: 108, epochDateKey: '2026-01-01', rng: () => 0.99 });
  assert.equal(w1.outcome.status, 'won');
  assert.deepEqual((w1.trainee.objectives || []).find((o) => o.id === 'orf-c1')?.completedRaceIds, ['satsuki-sho']);
  assert.equal((w1.trainee.objectives || []).find((o) => o.id === 'orf-c1')?.completed, false);

  const w2 = simulateRaceDay({ trainee: w1.trainee, race: derby, encouragement: 'tactical', dayNumber: 151, epochDateKey: '2026-01-01', rng: () => 0.99 });
  assert.equal(w2.outcome.status, 'won');
  assert.equal((w2.trainee.objectives || []).find((o) => o.id === 'orf-c1')?.completedRaceIds?.length, 2);
  assert.equal((w2.trainee.objectives || []).find((o) => o.id === 'orf-c1')?.completed, false);

  const w3 = simulateRaceDay({ trainee: w2.trainee, race: kikuka, encouragement: 'calm', dayNumber: 298, epochDateKey: '2026-01-01', rng: () => 0.99 });
  assert.equal(w3.outcome.status, 'won');
  const finalObj = (w3.trainee.objectives || []).find((o) => o.id === 'orf-c1')!;
  assert.equal(finalObj.completed, true);
  assert.equal(finalObj.completedRaceIds?.length, 3);
  assert.ok(r1.outcome.distanceMeters && r1.outcome.distanceCategory === getRaceDistanceCategory(satsuki.distance));
});

await test('5. Backward-compatible initializeTraineeExtras upgrades legacy saved trainees without wiping progress', () => {
  const base = createTraineeRecord('almond-eye', 1, 'direct-pitch');
  const legacySaved: TraineeRecord = {
    ...base,
    objectives: [
      {
        id: 'ae-c1',
        title: "Triple Tiara Legacy",
        description: "Legacy description",
        category: 'career',
        targetRaceId: 'oka-sho',
        revealed: true,
        completed: false,
        progressCurrent: 1,
        progressTarget: 1,
      },
    ],
  };
  const hydrated = initializeTraineeExtras(legacySaved);
  const aeC1 = (hydrated.objectives || []).find((o) => o.id === 'ae-c1')!;
  assert.deepEqual(aeC1.targetRaceIds, ['oka-sho', 'yushun-himba', 'shuka-sho']);
  assert.equal(aeC1.progressTarget, 3);
  assert.equal(aeC1.isMandatory, true);
  assert.equal(aeC1.progressCurrent, 1);
  assert.equal(aeC1.completed, false);
});

await test('6. Mandatory career race locks Next Day, Rest, and Training today, and unlocks once run', () => {
  const epoch = '2026-01-01';
  const shinzan = getAnyRaceById('shinzan-kinen')!;
  const shinzanDay = findDayForMonthDay(shinzan.month, shinzan.day, epoch);

  let trainer = createInitialTrainerState();
  const zrr = createTraineeRecord('zenno-rob-roy', 1, 'direct-pitch');
  trainer.trainees[zrr.charId] = {
    ...zrr,
    objectives: [
      {
        id: 'zrr-test-mandatory',
        title: 'Shinzan Kinen Test',
        description: 'Run Shinzan Kinen today.',
        category: 'career',
        targetRaceId: 'shinzan-kinen',
        isMandatory: true,
        revealed: true,
        completed: false,
      },
    ],
  };

  const due = getMandatoryCareerRacesDueToday(trainer, shinzanDay, epoch);
  assert.equal(due.length, 1);
  assert.equal(due[0].race.id, 'shinzan-kinen');

  const advCheck = canAdvanceTrainerDay(trainer, shinzanDay, epoch);
  assert.equal(advCheck.allowed, false);
  assert.match(advCheck.reason || '', /Shinzan Kinen/);

  assert.throws(() => advanceTrainerDay(trainer, shinzanDay + 1, { currentDay: shinzanDay, epochDateKey: epoch }));
  assert.equal(canPerformTrainerAction(trainer, 'training', shinzanDay, trainer.trainees[zrr.charId], epoch).code, 'mandatory-race-due');
  assert.equal(canPerformTrainerAction(trainer, 'rest', shinzanDay, trainer.trainees[zrr.charId], epoch).code, 'mandatory-race-due');

  // Even if injured or in wrong country, NEVER silently skip — surfaces explicit blocker!
  const injuredTrainer = {
    ...trainer,
    trainees: {
      [zrr.charId]: {
        ...trainer.trainees[zrr.charId],
        activeConditions: [{
          id: 'minor-strain' as const, name: 'Minor Strain', kind: 'injury' as const, severity: 'mild' as const,
          blocksTraining: true, blocksRacing: true, appliedDay: shinzanDay, detectedDay: shinzanDay,
          recoveryDaysRemaining: 2, source: 'gameplay' as const, effectSummary: 'Test',
        }],
      },
    },
  };
  const injuredGuard = canAdvanceTrainerDay(injuredTrainer, shinzanDay, epoch);
  assert.equal(injuredGuard.allowed, false);
  assert.match(injuredGuard.reason || '', /blocked/i);

  // Retired trainee does NOT block
  const retiredRes = retireTrainee(trainer.trainees[zrr.charId], 'manual', shinzanDay, 'afternoon', 'Done');
  const retiredTrainer = { ...trainer, trainees: { [zrr.charId]: retiredRes.trainee } };
  assert.equal(canAdvanceTrainerDay(retiredTrainer, shinzanDay, epoch).allowed, true);

  // Run Shinzan Kinen (even if non-winning placement), day advance immediately unlocks
  const runRes = simulateRaceDay({
    trainee: trainer.trainees[zrr.charId],
    race: shinzan,
    encouragement: 'calm',
    dayNumber: shinzanDay,
    epochDateKey: epoch,
    rng: () => 0.5,
  });
  trainer.trainees[zrr.charId] = runRes.trainee;
  assert.equal(canAdvanceTrainerDay(trainer, shinzanDay, epoch).allowed, true);
  const nextTrainer = advanceTrainerDay(trainer, shinzanDay + 1, { currentDay: shinzanDay, epochDateKey: epoch });
  assert.equal(nextTrainer.dailyActions?.turnsUsed, 0);
});

await test('7. Overseas travel stay extension, anti-premature return, and strict location gating', () => {
  const epoch = '2026-01-01';
  const arc = getAnyRaceById('prix-arc-de-triomphe')!;
  const arcDay = findDayForMonthDay(arc.month, arc.day, epoch);
  const departDay = arcDay - 15;

  let trainer = createInitialTrainerState();
  const festa = {
    ...createTraineeRecord('nakayama-festa', 1, 'direct-pitch'),
    currentLocationCountry: 'France',
    overseasTrip: {
      active: true,
      country: 'France',
      invitationId: 'inv-fr',
      seasonLabel: 'Autumn Arc Tour',
      departDay,
      returnDay: departDay + 10, // Would normally expire 5 days BEFORE Arc!
      targetRaceIds: ['prix-arc-de-triomphe'],
      acclimationLevel: 80,
      travelFatigueApplied: true,
      culturalNotes: [],
    },
  };
  trainer.trainees[festa.charId] = festa;

  // Strict location gating blocks Japanese & UK races while in France
  const ukRace = getAnyRaceById('king-george-vi')!;
  const jpRace = getAnyRaceById('tenno-sho-autumn')!;
  assert.equal(getRaceEligibility({ trainee: festa, race: ukRace, dayNumber: departDay + 5, epochDateKey: epoch }).code, 'wrong-country');
  assert.equal(getRaceEligibility({ trainee: festa, race: jpRace, dayNumber: departDay + 5, epochDateKey: epoch }).code, 'wrong-country');

  // Auto-return guard protects upcoming Arc campaign instead of dragging Nakayama Festa back to Japan mid-tour
  const ticked = advanceTrainerDay(trainer, departDay + 10, { currentDay: departDay + 9, epochDateKey: epoch });
  const tickedFesta = ticked.trainees[festa.charId];
  assert.equal(tickedFesta.overseasTrip?.active, true);
  assert.equal(tickedFesta.currentLocationCountry, 'France');
  assert.ok((tickedFesta.overseasTrip?.extendedDaysCount || 0) > 0);

  // Manual extension (+30d)
  const ext = extendOverseasTrip(tickedFesta, 30, departDay + 10);
  assert.equal(ext.ok, true);
  assert.equal(ext.addedDays, 30);
});

await test('8. Hong Kong arrival DM fallback and reaction dialogue never leak England/UK', () => {
  const hkArrive = buildCharacterEventDmFallback('zenno-rob-roy', 'overseas-arrival', {
    country: 'Hong Kong',
  });
  assert.ok(!/\b(England|Ascot|United Kingdom|Longchamp)\b/i.test(hkArrive), `Leaked wrong country in HK arrival: ${hkArrive}`);

  const hkIntl = getCharacterInternationalDialogue('zenno-rob-roy', 'win', {
    country: 'Hong Kong',
    raceName: 'Hong Kong Cup',
    finishPosition: 1,
  });
  assert.ok(!/\b(England|Ascot)\b/i.test(hkIntl), `Leaked England in HK dialogue: ${hkIntl}`);
});

await test('9. Zenno Rob Roy Shinzan Kinen, US Grade 1/2/3 stats, and raceSeason.ts international lookup', () => {
  const epoch = '2026-01-01';
  const shinzan = getAnyRaceById('shinzan-kinen')!;
  const kd = getAnyRaceById('kentucky-derby')!;
  const shinzanDay = findDayForMonthDay(shinzan.month, shinzan.day, epoch);
  const kdDay = findDayForMonthDay(kd.month, kd.day, epoch);

  let zrr = { ...createTraineeRecord('zenno-rob-roy', 1, 'direct-pitch'), stats: { speed: 1100, stamina: 1100, power: 1100, guts: 1100, wit: 1100 } };
  const sRes = simulateRaceDay({ trainee: zrr, race: shinzan, encouragement: 'tactical', dayNumber: shinzanDay, epochDateKey: epoch, simDateKey: dayNumberToSimDate(shinzanDay, epoch).dateKey, rng: () => 0.99 });
  assert.equal(sRes.outcome.status, 'won');
  assert.equal(sRes.outcome.gradeLabel, 'G3');

  const kRes = simulateRaceDay({ trainee: sRes.trainee, race: kd, encouragement: 'hype', dayNumber: kdDay, epochDateKey: epoch, simDateKey: dayNumberToSimDate(kdDay, epoch).dateKey, rng: () => 0.99 });
  assert.equal(kRes.outcome.gradeLabel, 'Grade 1');

  const stats = computeCareerRaceStats(kRes.trainee);
  assert.equal(stats.wins, 2);
  assert.equal(stats.g1Wins, 1);
  assert.equal(stats.bestGradeWon, 'Grade 1');

  const raceRecords = {
    [kd.id]: [{
      charId: 'zenno-rob-roy',
      raceId: kd.id,
      status: 'won' as const,
      finishPosition: 1,
      simDateKey: '2026-05-02',
      recordedAt: new Date().toISOString(),
    }],
  };
  const promptCtx = buildPostRaceReactionPromptContext(kd.id, raceRecords, () => 'Zenno Rob Roy');
  assert.ok(promptCtx && promptCtx.includes('Grade 1') && promptCtx.includes('United States'), `Unexpected promptCtx: ${promptCtx}`);

  const summary = summarizeRecordedRaceResults(raceRecords, () => 'Zenno Rob Roy');
  assert.ok(summary.includes('Kentucky Derby (Grade 1)'), `Unexpected summary: ${summary}`);

  const mem = buildRaceOutcomeMemory(raceRecords[kd.id][0]);
  assert.ok(mem.includes('Kentucky Derby'), `Unexpected memory: ${mem}`);
});

console.log(`\nUpdate C Passed: ${passed}/9\n`);
