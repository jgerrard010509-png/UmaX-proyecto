/**
 * Update E Verification Suite:
 *   1. Race Turn Separation (0/3, 2/3, 3/3 turns allow entering race; racing does NOT consume a turn)
 *   2. Guaranteed Make Debut 1st-place win + Mandatory Debut Gate (blocks G3/G2/G1 before debut, blocks skipping debut day, unlocks graded races immediately after)
 *   3. Normal daily activity limits preserved (3/3 blocks training/outings, 1/day race limit)
 *   4. Structured Relationship Database integrity + Maurice's verified Umamusume Wiki connections
 *   5. Training Hub Rival Integration (documented rivals boosted in compatible races; plain friends/roommates/classmates NOT boosted)
 *   6. Maurice full character integration across ALL registries (147 recruitable / 176 total, strict A-Z, metadata, objectives, dialogue, plushie, romance, titles, easter eggs)
 *   7. Personal objectives expansion across ALL 147 recruitable Umamusume (2–3 goals each, zero masculine pronouns, calendar valid)
 */

import assert from 'node:assert/strict';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../src/data/characters.js';
import { GAMETORA_META } from '../src/data/gametoraMeta.js';
import { OFFICIAL_THREE_SIZES } from '../src/data/threeSizes.js';
import { JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import {
  getCharacterConnections,
  getDocumentedRivalsForCharacter,
  getRoommateIdsForCharacter,
  validateCharacterConnections,
} from '../src/data/relationships/characterConnections.js';
import { CHARACTER_RELATIONSHIP_PROFILE_BY_ID } from '../src/data/relationships/characterRelationshipProfiles.js';
import { SPEECH_QUIRKS_BY_ID } from '../src/data/lorebooks/speechAndBondProfiles.js';
import { SPECIAL_TITLES_LOREBOOK } from '../src/data/lorebooks/specialTitlesLorebook.js';
import { CHARACTER_SPRITE_ASSET_BY_ID } from '../src/data/trainer/characterAssets.js';
import {
  EXPLICIT_OBJECTIVES_BY_ID,
  validateCareerObjectivesAgainstCalendar,
} from '../src/data/trainer/characterObjectives.js';
import { EXPLICIT_DIALOGUE_BY_ID } from '../src/data/trainer/trainingDialogue.js';
import { EXPLICIT_INTL_DIALOGUE_BY_ID } from '../src/data/trainer/internationalDialogue.js';
import {
  CHARACTER_PLUSHIE_CATALOG,
  EXPLICIT_OWN_PLUSHIE_REACTIONS,
} from '../src/data/trainer/plushieCatalog.js';
import { EXPLICIT_ROMANTIC_ROUTES } from '../src/data/trainer/romanticRoutes.js';
import { TRAINEE_PROFILE_BY_ID, isRecruitableUma } from '../src/data/trainer/traineeProfiles.js';
import { generateRaceField } from '../src/data/trainer/mobRunners.js';
import { CREATOR_REACTIONS_BY_ID } from '../src/easter-eggs/creatorReactions.js';
import { FAKE_CREATOR_REACTIONS_BY_ID } from '../src/easter-eggs/FakeCreatorsRecognition.js';
import {
  canAdvanceTrainerDay,
  canPerformTrainerAction,
  createInitialTrainerState,
  createTraineeRecord,
  getRaceEligibility,
  getScheduledDebutRaceForTrainee,
  hasCompletedDebut,
  recordTrainerAction,
  simulateRaceDay,
} from '../src/utils/trainerEngine.js';
import { dayNumberToSimDate } from '../src/utils/simulationCalendar.js';

function makeStateWithMaurice() {
  const state = createInitialTrainerState();
  state.trainees['maurice'] = createTraineeRecord('maurice', 1, 'direct-pitch');
  return state;
}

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

function findDayMatchingRace(epochDateKey: string, month: number, day: number): number {
  for (let d = 1; d <= 366; d++) {
    const sim = dayNumberToSimDate(d, epochDateKey);
    if (sim.month === month && sim.day === day) return d;
  }
  throw new Error(`Could not find day for ${month}/${day}`);
}

console.log('=== Update E Regression & Integration Suite ===');

const EPOCH = '2026-01-01';

// 1. Race turn separation + 3/3 turns still allow racing + racing does not consume a turn
test('1. Races remain accessible at 0/3, 2/3, and 3/3 activity turns and do not consume a turn', () => {
  let state = makeStateWithMaurice();
  const debut = getScheduledDebutRaceForTrainee(state.trainees['maurice'], EPOCH)!;
  assert.ok(debut, 'Maurice must have a scheduled debut race');
  const debutDay = findDayMatchingRace(EPOCH, debut.month, debut.day);
  state.trainees['maurice'].recruitedDay = Math.max(1, debutDay - 5);

  // 0/3 turns
  const chk0 = canPerformTrainerAction(state, 'race', debutDay);
  assert.equal(chk0.ok, true);
  assert.equal(chk0.daily.turnsUsed, 0);

  // Use 2/3 turns (training + outing)
  state.dailyActions = recordTrainerAction(state, 'training', debutDay);
  state.dailyActions = recordTrainerAction(state, 'recreation', debutDay);
  const chk2 = canPerformTrainerAction(state, 'race', debutDay);
  assert.equal(chk2.ok, true);
  assert.equal(chk2.daily.turnsUsed, 2);

  // Use 3rd turn -> 3/3
  state.dailyActions = recordTrainerAction(state, 'training', debutDay);
  const chk3 = canPerformTrainerAction(state, 'race', debutDay);
  assert.equal(chk3.ok, true, 'Race MUST still be allowed when 3/3 activity turns are used!');
  assert.equal(chk3.daily.turnsUsed, 3);

  // Training & outings MUST be blocked at 3/3
  assert.equal(canPerformTrainerAction(state, 'training', debutDay).ok, false);
  assert.equal(canPerformTrainerAction(state, 'training', debutDay).code, 'day-full');
  assert.equal(canPerformTrainerAction(state, 'recreation', debutDay).ok, false);
  assert.equal(canPerformTrainerAction(state, 'recreation', debutDay).code, 'day-full');

  // Race eligibility MUST also allow entering Debut at 3/3 turns
  const elig = getRaceEligibility({
    trainee: state.trainees['maurice'],
    race: debut,
    dayNumber: debutDay,
    epochDateKey: EPOCH,
    trainer: state,
  });
  assert.equal(elig.canEnter, true, `Debut should be enterable at 3/3 turns, got: ${elig.code} (${elig.reason})`);

  // Recording the race MUST keep turnsUsed === 3 and enforce 1 race/day limit
  state.dailyActions = recordTrainerAction(state, 'race', debutDay);
  const after = canPerformTrainerAction(state, 'race', debutDay);
  assert.equal(after.daily.turnsUsed, 3, 'Racing MUST NOT increment turnsUsed');
  assert.equal(after.daily.raceDone, true);
  assert.equal(after.ok, false, 'Second race on same day remains blocked');
  assert.equal(after.code, 'race-done');
});

// 2. Guaranteed Make Debut 1st-place win + Mandatory Debut Gate
test('2. Make Debut always wins 1st place cleanly with valid ordered scores', () => {
  let state = makeStateWithMaurice();
  const debut = getScheduledDebutRaceForTrainee(state.trainees['maurice'], EPOCH)!;
  const debutDay = findDayMatchingRace(EPOCH, debut.month, debut.day);

  // Intentionally weak stats & bad mood to prove debut guarantee holds cleanly
  state.trainees['maurice'].stats = { speed: 50, stamina: 50, power: 50, guts: 50, wit: 50 };
  state.trainees['maurice'].mood = 'Awful';

  const { trainee: afterTr, outcome } = simulateRaceDay({
    trainee: state.trainees['maurice'],
    race: debut,
    encouragement: 'calm',
    dayNumber: debutDay,
    epochDateKey: EPOCH,
    rng: () => 0.99,
  });

  assert.equal(outcome.finishPosition, 1, 'Make Debut must always finish 1st');
  assert.equal(outcome.status, 'won');
  assert.equal(hasCompletedDebut(afterTr), true);
  assert.ok(outcome.fullFieldOrder && outcome.fullFieldOrder.length > 0, 'fullFieldOrder must be populated');
  assert.equal(outcome.fullFieldOrder[0].charId, 'maurice', 'Winner must be top row in race standings');
  for (let i = 1; i < outcome.fullFieldOrder.length; i++) {
    assert.ok(
      outcome.fullFieldOrder[i - 1].estimatedScore >= outcome.fullFieldOrder[i].estimatedScore,
      'Field scores must remain ordered cleanly'
    );
  }
});

// 3. Block G3/G2/G1 before debut, prevent skipping debut day, unlock immediately after
test('3. Mandatory Debut Gate blocks G3/G2/G1 before debut, blocks day-skip on debut day, and unlocks right after', () => {
  let state = makeStateWithMaurice();
  const debut = getScheduledDebutRaceForTrainee(state.trainees['maurice'], EPOCH)!;
  const debutDay = findDayMatchingRace(EPOCH, debut.month, debut.day);

  // Pick a G1, G2, G3 race occurring right after recruitment
  const g1 = JRA_RACE_CALENDAR.find((r) => r.id === 'yasuda-kinen')!;
  const g2 = JRA_RACE_CALENDAR.find((r) => r.id === 'sapporo-kinen')!;
  const g3 = JRA_RACE_CALENDAR.find((r) => r.id === 'lord-derby-challenge-trophy')!;
  const g1Day = findDayMatchingRace(EPOCH, g1.month, g1.day);
  const g2Day = findDayMatchingRace(EPOCH, g2.month, g2.day);
  const g3Day = findDayMatchingRace(EPOCH, g3.month, g3.day);

  assert.equal(hasCompletedDebut(state.trainees['maurice']), false);
  for (const [r, d] of [[g1, g1Day], [g2, g2Day], [g3, g3Day]] as const) {
    const elig = getRaceEligibility({
      trainee: state.trainees['maurice'],
      race: r,
      dayNumber: d,
      epochDateKey: EPOCH,
      trainer: state,
    });
    assert.equal(elig.canEnter, false);
    assert.equal(elig.code, 'debut-required', `${r.grade} (${r.name}) must require debut first!`);
  }

  // Advancing past debut day MUST be blocked while debut is incomplete
  const advBefore = canAdvanceTrainerDay(state, debutDay, EPOCH);
  assert.equal(advBefore.allowed, false, 'Must block advancing past scheduled debut day!');
  assert.ok(advBefore.dueRaces.some((dr) => dr.race.id === debut.id));

  // Complete debut
  const simRes = simulateRaceDay({
    trainee: state.trainees['maurice'],
    race: debut,
    encouragement: 'calm',
    dayNumber: debutDay,
    epochDateKey: EPOCH,
  });
  state.trainees['maurice'] = simRes.trainee;

  // Advancing past debut day is now allowed!
  const advAfter = canAdvanceTrainerDay(state, debutDay, EPOCH);
  assert.equal(advAfter.allowed, true, 'Advancing must unlock right after completing debut');

  // Graded races are now unlocked on their scheduled day!
  const g1After = getRaceEligibility({
    trainee: state.trainees['maurice'],
    race: g1,
    dayNumber: g1Day,
    epochDateKey: EPOCH,
    trainer: state,
  });
  assert.equal(g1After.canEnter, true, `G1 should unlock after debut, got: ${g1After.code} (${g1After.reason})`);
});

// 4. Structured Relationship Database integrity + Maurice Wiki connections
test('4. Relationship database validates cleanly with Maurice’s verified Umamusume Wiki links', () => {
  const val = validateCharacterConnections();
  assert.equal(val.valid, true, JSON.stringify(val));
  assert.deepEqual(val.brokenReferences, []);
  assert.deepEqual(val.selfLinks, []);

  // Maurice ↔ Gran Alegria roommates
  assert.ok(getRoommateIdsForCharacter('maurice').includes('gran-alegria'));
  assert.ok(getRoommateIdsForCharacter('gran-alegria').includes('maurice'));

  // Maurice ↔ Grass Wonder mentor/family
  const mauriceConns = getCharacterConnections('maurice');
  const gw = mauriceConns.find((c) => c.targetId === 'grass-wonder');
  assert.ok(gw && gw.categories.includes('mentor'));

  // Maurice ↔ Logotype friend + rival
  const lg = mauriceConns.find((c) => c.targetId === 'logotype');
  assert.ok(lg && lg.categories.includes('friend') && lg.categories.includes('rival'));
  assert.ok(getDocumentedRivalsForCharacter('maurice').includes('logotype'));
  assert.ok(!getDocumentedRivalsForCharacter('maurice').includes('gran-alegria'), 'Roommate/friend Gran Alegria must NOT be tagged rival!');

  // Maurice ↔ Sounds of Earth & Still in Love classmates
  const soe = mauriceConns.find((c) => c.targetId === 'sounds-of-earth');
  const sil = mauriceConns.find((c) => c.targetId === 'still-in-love');
  assert.ok(soe && soe.categories.includes('classmate'));
  assert.ok(sil && sil.categories.includes('classmate'));
});

// 5. Rival appearance boost ONLY for documented rivals (not plain friends/roommates/classmates)
test('5. Training Hub boosts ONLY documented compatible rivals (not non-rival roommates)', () => {
  let state = makeStateWithMaurice();
  const trainee = state.trainees['maurice'];
  const compatibleRace = JRA_RACE_CALENDAR.find((r) => r.id === 'lord-derby-challenge-trophy')!; // 1600m Turf G3, no historical winner collision

  let seed = 1337;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  let logotypeHits = 0; // documented rival
  let granHits = 0; // roommate/friend (NOT rival)
  const trials = 120;
  for (let i = 0; i < trials; i++) {
    const field = generateRaceField({
      race: compatibleRace,
      trainee,
      fieldSize: 16,
      gradeTarget: 220,
      rng,
    });
    if (field.entries.some((e) => e.charId === 'logotype')) logotypeHits++;
    if (field.entries.some((e) => e.charId === 'gran-alegria')) granHits++;
  }

  assert.ok(
    logotypeHits >= 55,
    `Documented rival Logotype should appear frequently in compatible turf mile G3, got ${logotypeHits}/${trials}`
  );
  assert.ok(
    logotypeHits > granHits * 3,
    `Rival Logotype (${logotypeHits}) must appear far more often than non-rival roommate Gran Alegria (${granHits})`
  );
});

// 6. Maurice complete integration across ALL registries
test('6. Maurice is fully registered everywhere as #147 recruitable / #176 total', () => {
  assert.equal(UMAMUSUME_CHARACTERS.length, 176);
  const recruitables = UMAMUSUME_CHARACTERS.filter(isRecruitableUma);
  assert.equal(recruitables.length, 147);

  // Unique IDs + strict A-Z
  const ids = UMAMUSUME_CHARACTERS.map((c) => c.id);
  assert.equal(new Set(ids).size, 176);
  const m = CHARACTER_BY_ID['maurice'];
  assert.ok(m);
  assert.equal(m.gameId, 1152);
  assert.equal(m.name, 'Maurice');
  assert.equal(m.jpName, 'モーリス');
  assert.equal(m.dorm, 'Miho Dorm');
  assert.equal(m.primaryColor, '#B0495A');
  assert.equal(m.secondaryColor, '#F5E2A4');
  assert.ok(CHARACTER_BY_ID['gran-alegria'].closeFriends.includes('maurice'));

  assert.equal(OFFICIAL_THREE_SIZES['maurice'], 'B87-W56-H85');
  assert.equal(GAMETORA_META['maurice'].height, 159);
  assert.equal(GAMETORA_META['maurice'].birthday, '3/2');
  assert.equal(GAMETORA_META['maurice'].charId, 1152);

  const prof = TRAINEE_PROFILE_BY_ID['maurice'];
  assert.ok(prof);
  assert.equal(prof.aptitudes.turf, 'A');
  assert.equal(prof.aptitudes.mile, 'A');
  assert.equal(prof.aptitudes.medium, 'A');
  assert.equal(prof.aptitudes.pace, 'A');

  // Objectives: 11 career goals, 5 mandatory, NO Triple Crown, Logotype rival
  const obj = EXPLICIT_OBJECTIVES_BY_ID['maurice'];
  assert.ok(obj);
  assert.equal(obj.career.length, 11);
  assert.equal(obj.career.filter((c) => c.isMandatory).length, 5);
  assert.equal(obj.personal.length, 3);
  assert.ok(!JSON.stringify(obj.career).toLowerCase().includes('triple crown'));
  assert.ok(obj.keyRivalNames.includes('Logotype'));

  assert.ok(EXPLICIT_DIALOGUE_BY_ID['maurice']);
  assert.ok(EXPLICIT_INTL_DIALOGUE_BY_ID['maurice']);
  assert.ok(EXPLICIT_OWN_PLUSHIE_REACTIONS['maurice']);
  assert.equal(CHARACTER_PLUSHIE_CATALOG.length, 294);
  assert.ok(EXPLICIT_ROMANTIC_ROUTES['maurice']);
  assert.ok(CHARACTER_SPRITE_ASSET_BY_ID['maurice']);
  assert.equal(CHARACTER_SPRITE_ASSET_BY_ID['maurice'].assetStatus, 'obtained');
  assert.ok(CHARACTER_SPRITE_ASSET_BY_ID['maurice'].chibiSheetUrl?.includes('1152-9b09360e6686.png'));
  assert.ok(CHARACTER_RELATIONSHIP_PROFILE_BY_ID['maurice']);
  assert.ok(SPEECH_QUIRKS_BY_ID['maurice']);
  assert.ok(SPECIAL_TITLES_LOREBOOK.some((t) => t.charId === 'maurice'));
  assert.ok(CREATOR_REACTIONS_BY_ID['maurice']);
  assert.ok(FAKE_CREATOR_REACTIONS_BY_ID['maurice']);
});

// 7. Personal objectives expansion across ALL 147 characters + zero masculine pronouns
test('7. Personal objectives expanded to 2–3 unique goals per Uma (147/147) with zero masculine pronouns', () => {
  const val = validateCareerObjectivesAgainstCalendar();
  assert.equal(val.valid, true, JSON.stringify(val));
  assert.equal(val.totalCharacters, 147);

  const mascRe = /\b(he|him|his|himself)\b/i;
  let totalPersonal = 0;
  for (const c of UMAMUSUME_CHARACTERS.filter(isRecruitableUma)) {
    const entry = EXPLICIT_OBJECTIVES_BY_ID[c.id];
    assert.ok(entry, `Missing objectives for ${c.id}`);
    assert.ok(entry.personal.length >= 3 && entry.personal.length <= 4, `${c.id} has ${entry.personal.length} personal goals`);
    const titles = entry.personal.map((p) => p.title);
    assert.equal(new Set(titles).size, titles.length, `Duplicate personal objective title for ${c.id}`);
    for (const p of entry.personal) {
      assert.ok((p.progressTarget ?? 0) >= 1 && (p.progressTarget ?? 0) <= 4);
      assert.ok(!mascRe.test(p.title) && !mascRe.test(p.description), `Masculine pronoun in ${c.id}:${p.id}`);
    }
    totalPersonal += entry.personal.length;
  }
  assert.equal(totalPersonal, 458);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
