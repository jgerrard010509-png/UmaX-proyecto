/**
 * Isolated Update C.1 Test Suite — Career Objectives & International Calendar Enrichment.
 * Never touches live data/umax-db.json (pure logic + in-memory validation).
 */
import assert from 'node:assert/strict';

import {
  JRA_RACE_CALENDAR,
  getRaceGradeLabel,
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
  CHARACTER_OBJECTIVES_LIST,
  validateCareerObjectivesAgainstCalendar,
} from '../src/data/trainer/characterObjectives.js';
import {
  EVOLVED_SKILLS_CATALOG,
  SKILLS_CATALOG,
} from '../src/data/trainer/skillsCatalog.js';
import {
  advanceTrainerDay,
  createInitialTrainerState,
  createTraineeRecord,
  extendOverseasTrip,
  initializeTraineeExtras,
} from '../src/utils/trainerEngine.js';
import { dayNumberToSimDate } from '../src/utils/simulationCalendar.js';

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('\n=== Update C.1: Career Objectives & International Calendar Enrichment ===\n');

await test('1. Global race calendar counts (154 JP + 315 Intl = 469), zero duplicates, valid dates', () => {
  assert.equal(JRA_RACE_CALENDAR.length, 154);
  assert.equal(INTERNATIONAL_RACE_CALENDAR.length, 315);
  assert.equal(ALL_RACES_CALENDAR.length, 469);

  const ids = new Set<string>();
  const maxDaysByMonth = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (const r of ALL_RACES_CALENDAR) {
    assert.ok(!ids.has(r.id), `Duplicate race ID: ${r.id}`);
    ids.add(r.id);
    assert.ok(r.month >= 1 && r.month <= 12, `Invalid month in ${r.id}: ${r.month}`);
    assert.ok(r.day >= 1 && r.day <= maxDaysByMonth[r.month], `Invalid day in ${r.id}: ${r.month}/${r.day}`);
  }
});

await test('2. All 11 overseas countries have G1, G2, and G3 coverage plus Australia 6-track depth', () => {
  assert.equal(INTERNATIONAL_COUNTRIES.length, 11);
  for (const country of INTERNATIONAL_COUNTRIES) {
    const races = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === country);
    const g1 = races.filter((r) => r.grade === 'G1').length;
    const g2 = races.filter((r) => r.grade === 'G2').length;
    const g3 = races.filter((r) => r.grade === 'G3').length;
    assert.ok(g1 >= 2, `${country} expected >=2 G1 races, got ${g1}`);
    assert.ok(g2 >= 3, `${country} expected >=3 G2 races, got ${g2}`);
    assert.ok(g3 >= 1, `${country} expected >=1 G3 race, got ${g3}`);
  }

  const aus = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === 'Australia');
  assert.equal(aus.length, 42);
  const ausTracks = new Set(aus.map((r) => r.racetrack));
  for (const expectedTrack of ['Flemington', 'Randwick', 'Rosehill', 'Caulfield', 'Moonee Valley', 'Eagle Farm']) {
    assert.ok(ausTracks.has(expectedTrack), `Australia missing track ${expectedTrack} (got: ${[...ausTracks].join(', ')})`);
  }

  const us = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === 'United States');
  assert.equal(us.length, 49);
  assert.ok(getAnyRaceById('wood-memorial'), 'wood-memorial must remain independently available');
  assert.ok(getAnyRaceById('peter-pan-stakes'), 'peter-pan-stakes must exist');
  const usMonths = new Set(us.map((r) => r.month));
  for (let m = 1; m <= 12; m++) {
    assert.ok(usMonths.has(m), `US calendar missing month ${m}`);
  }
  for (const r of us) {
    assert.equal(r.gradeSystem, 'US-Graded', `US race ${r.id} missing gradeSystem: 'US-Graded'`);
  }
  assert.equal(getRaceGradeLabel('G1', 'United States'), 'Grade 1');
  assert.equal(getRaceGradeLabel('G2', 'United States'), 'Grade 2');
  assert.equal(getRaceGradeLabel('G3', 'United States'), 'Grade 3');

  const hk = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === 'Hong Kong');
  assert.equal(hk.length, 32);
  assert.ok(hk.some((r) => r.id === 'hk-derby' && r.grade === 'OP'));

  const ksa = INTERNATIONAL_RACE_CALENDAR.filter((r) => r.country === 'Saudi Arabia');
  assert.equal(ksa.length, 9);
  assert.ok(ksa.some((r) => r.id === 'crown-prince-cup-ksa' && r.grade === 'OP'));
  assert.ok(ksa.some((r) => r.id === 'custodian-two-holy-mosques-cup' && r.grade === 'OP'));
  assert.ok(ksa.some((r) => r.id === 'king-abdulaziz-cup' && r.grade === 'OP'));
});

await test('3. All 14 multi-month invitation templates reference valid race IDs', () => {
  assert.equal(INTERNATIONAL_INVITATION_TEMPLATES.length, 14);
  for (const tpl of INTERNATIONAL_INVITATION_TEMPLATES) {
    assert.ok(tpl.targetRaceIds.length >= 1, `Template ${tpl.id} has no targetRaceIds`);
    for (const rid of tpl.targetRaceIds) {
      assert.ok(getAnyRaceById(rid), `Template ${tpl.id} references missing race ${rid}`);
    }
  }
});

await test('4. 146/146 career objectives pass calendar validation, uniqueness, and structure rules', () => {
  assert.equal(CHARACTER_OBJECTIVES_LIST.length, 147);
  const val = validateCareerObjectivesAgainstCalendar();
  assert.equal(val.valid, true, `Broken refs: ${JSON.stringify(val.brokenReferences)}`);

  const seenObjIds = new Set<string>();
  const under8: string[] = [];
  let totalCareer = 0;
  let totalAll = 0;
  let totalMandatory = 0;

  for (const b of CHARACTER_OBJECTIVES_LIST) {
    assert.equal(b.isExplicit, true, `${b.charId} must be explicit`);
    assert.ok(b.personal.length >= 1, `${b.charId} missing personal goal`);
    assert.ok(b.hidden.length >= 1, `${b.charId} missing hidden goal`);
    assert.ok(b.legacy.length >= 1, `${b.charId} missing legacy goal`);
    assert.ok(b.keyRivalNames.length >= 1, `${b.charId} missing rivals`);
    assert.ok(b.career.length >= 7 && b.career.length <= 11, `${b.charId} career length ${b.career.length} out of bounds`);
    if (b.career.length < 8) under8.push(b.charId);

    const mand = b.career.filter((g) => g.isMandatory).length;
    assert.ok(mand >= 1 && mand <= 5, `${b.charId} mandatory count ${mand} out of bounds`);
    totalMandatory += mand;

    const seenTitles = new Set<string>();
    for (const g of b.career) {
      assert.ok(!seenObjIds.has(g.id), `Duplicate objective ID: ${g.id}`);
      seenObjIds.add(g.id);
      const t = g.title.toLowerCase().trim();
      assert.ok(!seenTitles.has(t), `Duplicate career title in ${b.charId}: ${g.title}`);
      seenTitles.add(t);
    }
    for (const g of [...b.personal, ...b.hidden, ...b.legacy]) {
      assert.ok(!seenObjIds.has(g.id), `Duplicate objective ID: ${g.id}`);
      seenObjIds.add(g.id);
    }
    totalCareer += b.career.length;
    totalAll += b.career.length + b.personal.length + b.hidden.length + b.legacy.length;
  }

  assert.deepEqual(under8.sort(), ['agnes-tachyon', 'cesario', 'fuji-kiseki', 'ks-miracle', 'maruzensky', 'smart-falcon']);
  assert.equal(totalCareer, 1229);
  assert.equal(totalAll, 1981);
  assert.equal(totalMandatory, 421);
});

await test('5. Historical accuracy spot checks across overseas champions & graded win counts', () => {
  const mustMention: Array<[string, RegExp]> = [
    ['orfevre', /prix-arc-de-triomphe/],
    ['zenno-rob-roy', /juddmonte-international/],
    ['gentildonna', /dubai-sheema-classic/],
    ['forever-young', /saudi-cup/],
    ['loves-only-you', /breeders-cup-filly-mare-turf/],
    ['marche-lorraine', /breeders-cup-distaff/],
    ['el-condor-pasa', /grand-prix-de-saint-cloud/],
    ['sirius-symboli', /tokyo-yushun/],
    ['cesario', /american-oaks/],
    ['rulership', /hk-qeii-cup/],
    ['stay-gold', /hk-vase/],
    ['win-marilyn', /hk-vase/],
    ['red-desire', /shuka-sho/],
    ['vivlos', /dubai-turf/],
    ['victoire-pisa', /dubai-world-cup/],
    ['almond-eye', /dubai-turf/],
    ['cheval-grand', /japan-cup/],
    ['chrono-genesis', /arimakinen|arima-kinen/],
    ['daring-tact', /shuka-sho/],
    ['eishin-flash', /tokyo-yushun/],
    ['kiseki', /kikuka-sho/],
    ['satono-diamond', /kikuka-sho/],
    ['titleholder', /tenno-sho-spring/],
    ['tap-dance-city', /japan-cup/],
    ['seeking-the-pearl', /prix-maurice-de-gheest/],
    ['taiki-shuttle', /prix-jacques-le-marois/],
    ['agnes-digital', /hk-cup/],
  ];

  for (const [charId, pattern] of mustMention) {
    const raw = JSON.stringify(CHARACTER_OBJECTIVES_BY_ID[charId]?.career ?? []);
    assert.ok(pattern.test(raw), `${charId} career goals missing expected pattern ${pattern}`);
  }

  // Sweep Tosho & Win Marilyn verified graded win totals
  const swtC8 = CHARACTER_OBJECTIVES_BY_ID['sweep-tosho'].career.find((g) => g.id === 'swt-c8');
  assert.ok(swtC8?.title.includes('Six Graded Wins'));
  assert.equal(swtC8?.progressTarget, 6);

  const wmC8 = CHARACTER_OBJECTIVES_BY_ID['win-marilyn'].career.find((g) => g.id === 'wm-c8');
  assert.ok(wmC8?.title.includes('Four-G1/G2'));
  assert.equal(wmC8?.progressTarget, 4);

  const cdC1 = CHARACTER_OBJECTIVES_BY_ID['casino-drive'].career.find((g) => g.id === 'cd-c1');
  assert.equal(cdC1?.targetRaceId, 'peter-pan-stakes');
  assert.equal(cdC1?.isMandatory, true);
  assert.ok(getAnyRaceById('peter-pan-stakes')?.gradeSystem === 'US-Graded');
  assert.ok(getAnyRaceById('wood-memorial')?.gradeSystem === 'US-Graded');
});

await test('6. Overseas trip +30d extension, premature-return protection, and HK non-England dialogue check', () => {
  const epoch = '2026-01-01';
  const hkCup = getAnyRaceById('hk-qeii-cup')!;
  let hkDay = 1;
  for (let d = 1; d <= 366; d++) {
    const sim = dayNumberToSimDate(d, epoch);
    if (sim.month === hkCup.month && sim.day === hkCup.day) {
      hkDay = d;
      break;
    }
  }
  const departDay = hkDay - 15;
  const trainer = createInitialTrainerState();
  const trainee = initializeTraineeExtras({
    ...createTraineeRecord('zenno-rob-roy', 1, 'direct-pitch'),
    currentLocationCountry: 'Hong Kong',
    overseasTrip: {
      active: true,
      country: 'Hong Kong',
      invitationId: 'inv-hk',
      seasonLabel: 'Hong Kong Champions Day Tour',
      departDay,
      returnDay: departDay + 10,
      targetRaceIds: ['hk-qeii-cup'],
      acclimationLevel: 80,
      travelFatigueApplied: true,
      culturalNotes: [],
    },
  });
  trainer.trainees[trainee.charId] = trainee;

  const ticked = advanceTrainerDay(trainer, departDay + 10, { currentDay: departDay + 9, epochDateKey: epoch });
  const tickedZrr = ticked.trainees[trainee.charId];
  assert.equal(tickedZrr.overseasTrip?.active, true);
  assert.equal(tickedZrr.currentLocationCountry, 'Hong Kong');
  assert.ok((tickedZrr.overseasTrip?.extendedDaysCount || 0) > 0);

  const extended = extendOverseasTrip(tickedZrr, 30, departDay + 10);
  assert.equal(extended.ok, true);
  assert.equal(extended.addedDays, 30);

  const hkVoice = getCharacterInternationalDialogue('zenno-rob-roy', 'invitation', {
    country: 'Hong Kong',
    raceName: 'QEII Cup',
  });
  assert.ok(!/\b(England|British|UK|Ascot|Epsom|York)\b/i.test(hkVoice), `HK dialogue leaked England: ${hkVoice}`);

  // Skill catalog exact count sanity check
  assert.equal(SKILLS_CATALOG.length, 31);
  assert.equal(EVOLVED_SKILLS_CATALOG.length, 7);
});

console.log(`\nDone: ${passed} passed.\n`);
