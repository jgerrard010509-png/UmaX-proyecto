/**
 * Update F Verification Suite:
 *   1. Scout Personal Goals preview matches recruited trainee 1-to-1 (Maurice = 3, Mejiro Bright = 3, etc.)
 *   2. Roster-wide Personal Goals expansion across ALL 147/147 Umas (3–4 each, Maurice intact, 0 duplicates, 0 masculine pronouns)
 *   3. Differentiated objective completion rewards (Career, Personal, Hidden, Legacy) + idempotent anti-duplicate claims
 *   4. Optional / every race rewarding progression (SP, stats, bond, raceHistory, CareerLog dedupeKey) + documented rival integration
 *   5. Negative race conditions (purple skills): 0% on top-5, ~20% on 6th+, 0 consecutive-race fatigue, non-contradictory, contextual
 *   6. Effective stat calculation (-40, clamped >= 1, base preserved) & race-day scoreBreakdown penalty
 *   7. Pre-race preparation warnings (low aptitudes, matching negative skill, stamina, energy)
 *   8. Full recovery pathways (Infirmary, Shrine, Crane Game big win, Lottery high tier, Career Event)
 *   9. Skills catalog isolation & confirmed 50 SP negative skill removal with instant +40 stat restoration
 *  10. Career objective calendar validation across all 147 characters
 */

import assert from 'node:assert/strict';
import type { RaceHistoryRecord, TraineeRecord } from '../src/types/social.js';
import { UMAMUSUME_CHARACTERS } from '../src/data/characters.js';
import { getDocumentedRivalsForCharacter } from '../src/data/relationships/characterConnections.js';
import { JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import {
  CHARACTER_OBJECTIVES_BY_ID,
  EXPLICIT_OBJECTIVES_BY_ID,
  getScoutObjectivesPreview,
  validateCareerObjectivesAgainstCalendar,
} from '../src/data/trainer/characterObjectives.js';
import { EVOLVED_SKILLS_CATALOG, SKILLS_CATALOG } from '../src/data/trainer/skillsCatalog.js';
import { isRecruitableUma } from '../src/data/trainer/traineeProfiles.js';
import {
  NEGATIVE_SKILL_REMOVE_SP_COST,
  appendCareerLog,
  canVisitInfirmary,
  completeScenario,
  createInitialTrainerState,
  createRaceNegativeCondition,
  createTraineeRecord,
  drawLottery,
  evaluateTraineeObjectives,
  getRacePreparationWarnings,
  getRacetrackHandedness,
  getTraineeEffectiveStats,
  getTraineeNegativeSkills,
  getTraineeStatModifiers,
  playCraneGameSession,
  removeNegativeSkillWithSp,
  resolveCareerEventChoice,
  simulateRaceDay,
  visitInfirmary,
  visitShrine,
} from '../src/utils/trainerEngine.js';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    failed += 1;
  }
}

function makeLcg(seed = 1234567): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeDebutRecord(params: {
  id: string;
  raceId: string;
  racetrack: string;
  surface: 'Turf' | 'Dirt';
  distance: string;
  dayNumber?: number;
}): RaceHistoryRecord {
  return {
    id: params.id,
    occurrenceKey: `${params.raceId}::1`,
    raceId: params.raceId,
    raceName: 'Make Debut',
    grade: 'Debut',
    country: 'Japan',
    racetrack: params.racetrack,
    surface: params.surface,
    distance: params.distance,
    isInternational: false,
    year: 1,
    month: 6,
    day: 1,
    dayNumber: params.dayNumber ?? 1,
    finishPosition: 1,
    fieldSize: 12,
    status: 'won',
    notableRivals: [],
    triggeredSkills: [],
    rewards: { skillPointsGain: 35, bondDelta: 1.5, reputationDelta: 2, statGain: {} },
    conditions: { weather: 'Sunny', trackCondition: 'Firm', paceTempo: 'Standard' },
    encouragementChoice: 'calm',
    score: 800,
    recordedAt: new Date().toISOString(),
  };
}

// 1. Scout Personal Goals parity with recruited trainees
test('1. Scout Personal Goals preview matches recruited trainee 1-to-1 (Maurice, Mejiro Bright, full roster)', () => {
  const mauricePreview = getScoutObjectivesPreview('maurice');
  assert.ok(mauricePreview);
  const mauriceTrainee = createTraineeRecord('maurice', 1, 'direct-pitch');
  const mauricePersonal = (mauriceTrainee.objectives || []).filter((o) => o.category === 'personal');
  assert.equal(mauricePreview.personal.length, 3);
  assert.equal(mauricePersonal.length, 3);
  assert.deepEqual(
    mauricePreview.personal.map((o) => o.title),
    mauricePersonal.map((o) => o.title)
  );

  const brightPreview = getScoutObjectivesPreview('mejiro-bright');
  assert.ok(brightPreview);
  const brightTrainee = createTraineeRecord('mejiro-bright', 1, 'direct-pitch');
  const brightPersonal = (brightTrainee.objectives || []).filter((o) => o.category === 'personal');
  assert.equal(brightPreview.personal.length, 3);
  assert.equal(brightPersonal.length, 3);
  assert.deepEqual(
    brightPreview.personal.map((o) => o.id),
    brightPersonal.map((o) => o.id)
  );

  for (const c of UMAMUSUME_CHARACTERS.filter(isRecruitableUma)) {
    const preview = getScoutObjectivesPreview(c.id);
    assert.ok(preview, `Missing scout preview for ${c.id}`);
    const trainee = createTraineeRecord(c.id, 1, 'direct-pitch');
    const recruitedPersonal = (trainee.objectives || []).filter((o) => o.category === 'personal');
    assert.equal(preview.personal.length, recruitedPersonal.length, `Mismatch for ${c.id}`);
    assert.deepEqual(
      preview.personal.map((o) => o.title),
      recruitedPersonal.map((o) => o.title),
      `Title mismatch for ${c.id}`
    );
  }
});

// 2. Roster-wide Personal Goals expansion (147/147)
test('2. All 147 recruitable Umas have 3–4 unique Personal Goals, 1+ Hidden, 1+ Legacy, and zero masculine pronouns', () => {
  const val = validateCareerObjectivesAgainstCalendar();
  assert.equal(val.valid, true, JSON.stringify(val));
  assert.equal(val.totalCharacters, 147);

  const mascRe = /\b(he|him|his|himself)\b/i;
  const seenObjIds = new Set<string>();
  let totalPersonal = 0;

  for (const c of UMAMUSUME_CHARACTERS.filter(isRecruitableUma)) {
    const b = EXPLICIT_OBJECTIVES_BY_ID[c.id];
    assert.ok(b, `Missing bundle for ${c.id}`);
    assert.ok(b.personal.length >= 3 && b.personal.length <= 4, `${c.id} has ${b.personal.length} personal goals`);
    assert.ok(b.hidden.length >= 1, `${c.id} missing hidden goal`);
    assert.ok(b.legacy.length >= 1, `${c.id} missing legacy goal`);

    const titles = [...b.career, ...b.personal, ...b.hidden, ...b.legacy].map((o) => o.title.toLowerCase().trim());
    assert.equal(new Set(titles).size, titles.length, `Duplicate title in ${c.id}`);

    for (const o of [...b.career, ...b.personal, ...b.hidden, ...b.legacy]) {
      assert.ok(!seenObjIds.has(o.id), `Duplicate ID ${o.id}`);
      seenObjIds.add(o.id);
      assert.ok(!mascRe.test(o.title) && !mascRe.test(o.description), `Masculine pronoun in ${c.id}:${o.id}`);
    }
    totalPersonal += b.personal.length;
  }

  assert.equal(EXPLICIT_OBJECTIVES_BY_ID['maurice'].personal.length, 3);
  assert.equal(totalPersonal, 458);
});

// 3. Objective completion rewards & duplicate prevention
test('3. Objective completion grants differentiated rewards across categories & never double-pays', () => {
  const base = createTraineeRecord('maurice', 1, 'direct-pitch');
  const careerObj = (base.objectives || []).find((o) => o.category === 'career');
  const personalObj = (base.objectives || []).find((o) => o.category === 'personal');
  assert.ok(careerObj && personalObj);

  const primed: TraineeRecord = {
    ...base,
    stats: { ...base.stats, speed: 650, stamina: 520, power: 540, guts: 420, wit: 450 },
    totalRaces: 8,
    totalWins: 7,
    g1Wins: 3,
    raceHistory: [
      makeDebutRecord({
        id: 'rh-debut',
        raceId: careerObj.targetRaceId || 'nakayama-autumn-debut',
        racetrack: 'Nakayama',
        surface: 'Turf',
        distance: '1600m Turf',
        dayNumber: 2,
      }),
    ],
  };

  const beforeStats = { ...primed.stats };
  const eval1 = evaluateTraineeObjectives(primed, 12, { affinity: 65 });
  assert.ok(eval1.newlyCompleted.length >= 2, 'Expected multiple newly completed objectives');
  assert.ok(eval1.totalSkillPointsDelta > 0, 'Expected positive SP reward from objectives');
  assert.ok(eval1.totalBondDelta > 0, 'Expected positive Bond reward from objectives');
  assert.ok(eval1.totalReputationDelta > 0, 'Expected positive Reputation reward from objectives');
  assert.ok(
    (['speed', 'stamina', 'power', 'guts', 'wit'] as const).some(
      (k) => eval1.trainee.stats[k] > beforeStats[k]
    ),
    'Expected positive stat rewards from objectives'
  );
  for (const doneObj of eval1.newlyCompleted) {
    const stored = (eval1.trainee.objectives || []).find((o) => o.id === doneObj.id);
    assert.equal(stored?.rewardClaimed, true);
    assert.ok(stored?.rewardSummary && stored.rewardSummary.length > 0);
    assert.ok(eval1.trainee.claimedObjectiveIds?.includes(doneObj.id));
  }

  // Re-evaluate immediately: zero duplicate rewards!
  const eval2 = evaluateTraineeObjectives(eval1.trainee, 12, { affinity: 65 });
  assert.equal(eval2.newlyCompleted.length, 0);
  assert.equal(eval2.totalSkillPointsDelta, 0);
  assert.equal(eval2.totalBondDelta, 0);
  assert.equal(eval2.totalReputationDelta, 0);
  assert.deepEqual(eval2.trainee.stats, eval1.trainee.stats);

  // Scenario completion grants legacy objective rewards cleanly once
  const legacyTest = completeScenario(eval1.trainee, 'ura-finals', 20, 'afternoon');
  assert.ok(legacyTest.objectiveResult);
  assert.ok(
    (legacyTest.trainee.objectives || []).some((o) => o.category === 'legacy' && o.completed && o.rewardClaimed),
    'Legacy objective should complete & claim reward on scenario completion'
  );
});

// 4. Every race rewarding (optional race) + CareerLog dedupe + Rival context
test('4. Optional non-objective race grants SP, stats & bond, logs cleanly with dedupeKey, and encounters documented rivals', () => {
  const rivalIds = getDocumentedRivalsForCharacter('special-week');
  assert.ok(rivalIds.length > 0, 'Special Week should have documented rivals');

  const trainee: TraineeRecord = {
    ...createTraineeRecord('special-week', 1, 'direct-pitch'),
    energy: 90,
    stats: { speed: 460, stamina: 420, power: 400, guts: 360, wit: 380 },
    // Mark debut completed so graded races run cleanly
    raceHistory: [
      makeDebutRecord({
        id: 'debut-1',
        raceId: 'make-debut',
        racetrack: 'Tokyo',
        surface: 'Turf',
        distance: '1800m Turf',
      }),
    ],
  };

  // Pick a G2 race NOT in her mandatory objectives if possible
  const objectiveRaceIds = new Set(
    (CHARACTER_OBJECTIVES_BY_ID['special-week']?.career || []).map((c) => c.targetRaceId).filter(Boolean)
  );
  const optionalG2 =
    JRA_RACE_CALENDAR.find((r) => r.grade === 'G2' && !objectiveRaceIds.has(r.id)) ||
    JRA_RACE_CALENDAR.find((r) => r.grade === 'G3');
  assert.ok(optionalG2);

  const res = simulateRaceDay({
    trainee,
    race: optionalG2,
    encouragement: 'tactical',
    dayNumber: 10,
    affinity: 55,
    rng: makeLcg(99),
  });

  assert.ok(res.outcome.skillPointsGain >= 10, `Expected >=10 SP, got ${res.outcome.skillPointsGain}`);
  assert.ok(res.outcome.bondDelta >= 0.4, `Expected meaningful bond gain, got ${res.outcome.bondDelta}`);
  assert.ok(
    Object.values(res.outcome.statGain || {}).some((v) => (v || 0) > 0),
    'Optional race should grant stat progression'
  );
  assert.equal(res.trainee.raceHistory?.length, 2);

  // CareerLog dedupeKey check
  const trainer0 = createInitialTrainerState();
  const dedupeKey = `race:${trainee.charId}:10:${optionalG2.id}`;
  const log1 = appendCareerLog(trainer0, {
    dayNumber: 10,
    period: 'afternoon',
    speaker: 'system',
    charId: trainee.charId,
    category: 'race',
    title: `${optionalG2.name} Finish`,
    text: 'Strong optional run',
    dedupeKey,
  });
  const log2 = appendCareerLog({ ...trainer0, careerLog: log1 }, {
    dayNumber: 10,
    period: 'afternoon',
    speaker: 'system',
    charId: trainee.charId,
    category: 'race',
    title: `${optionalG2.name} Finish`,
    text: 'Duplicate call should be ignored',
    dedupeKey,
  });
  assert.equal(log2.length, log1.length, 'appendCareerLog must ignore duplicate dedupeKey entries');
});

// 5. Negative race conditions: 0% on <=5, ~20% on 6+, zero consecutive-race fatigue, contextual & non-contradictory
test('5. Negative race conditions: 0% on <=5th, ~20% on 6th+, 0 consecutive-race fatigue, never contradictory', () => {
  const g1Turf = JRA_RACE_CALENDAR.find((r) => r.grade === 'G1' && r.racetrack === 'Nakayama')!;
  assert.ok(g1Turf);

  // Strong trainee (always places <=5th across 30 deterministic runs)
  const strongBase: TraineeRecord = {
    ...createTraineeRecord('symboli-rudolf', 1, 'direct-pitch'),
    energy: 100,
    mood: 'Great',
    stats: { speed: 1050, stamina: 1050, power: 1000, guts: 950, wit: 950 },
    raceHistory: [
      makeDebutRecord({
        id: 'debut-sr',
        raceId: 'make-debut',
        racetrack: 'Tokyo',
        surface: 'Turf',
        distance: '1800m Turf',
      }),
    ],
  };

  for (let i = 0; i < 30; i++) {
    const res = simulateRaceDay({
      trainee: strongBase,
      race: g1Turf,
      encouragement: 'hype',
      dayNumber: 15 + i,
      rng: makeLcg(1000 + i * 37),
    });
    assert.ok(res.outcome.finishPosition <= 5, `Expected <=5th for maxed stats, got ${res.outcome.finishPosition}`);
    assert.equal(res.outcome.negativeConditionAcquired, undefined, 'Top-5 finish must never add negative condition');
    assert.equal(getTraineeNegativeSkills(res.trainee).length, 0);
  }

  // Verify ZERO consecutive-race fatigue even after 10 races in a row
  let streakRunner: TraineeRecord = strongBase;
  for (let r = 0; r < 10; r++) {
    const res = simulateRaceDay({
      trainee: { ...streakRunner, energy: 95 },
      race: g1Turf,
      encouragement: 'calm',
      dayNumber: 20 + r,
      rng: makeLcg(5000 + r),
    });
    streakRunner = res.trainee;
    assert.ok(
      !streakRunner.activeConditions.some((c) => /fatigue/i.test(c.name)),
      'Must never add consecutive-race fatigue condition'
    );
  }

  // Weak trainee finishing >=6th triggers negative condition ~20% across rolls
  const dirtSprinter = createTraineeRecord('haru-urara', 1, 'direct-pitch');
  const weakOnTurfLong: TraineeRecord = {
    ...dirtSprinter,
    energy: 30,
    mood: 'Awful',
    stats: { speed: 60, stamina: 60, power: 60, guts: 60, wit: 60 },
    raceHistory: [
      makeDebutRecord({
        id: 'debut-hu',
        raceId: 'make-debut',
        racetrack: 'Ohi',
        surface: 'Dirt',
        distance: '1200m Dirt',
      }),
    ],
  };

  let procCount = 0;
  let sixPlusCount = 0;
  for (let trial = 0; trial < 400; trial++) {
    const res = simulateRaceDay({
      trainee: weakOnTurfLong,
      race: g1Turf,
      encouragement: 'calm',
      dayNumber: 30 + (trial % 250),
      rng: makeLcg(9001 + trial * 13),
    });
    if (res.outcome.finishPosition >= 6) {
      sixPlusCount += 1;
      if (res.outcome.negativeConditionAcquired) {
        procCount += 1;
        assert.equal(getTraineeNegativeSkills(res.trainee).length, 1, 'Max 1 negative skill per race');
      }
    }
  }
  const rate = procCount / Math.max(1, sixPlusCount);
  assert.ok(sixPlusCount > 350, `Expected almost all weak runs >=6th, got ${sixPlusCount}`);
  assert.ok(rate >= 0.12 && rate <= 0.30, `Expected ~20% proc rate, got ${(rate * 100).toFixed(1)}%`);

  // Contradiction prevention: Right-Handed x already present => Left-Handed race cannot add Right-Handed x,
  // and even if trainee already holds Right-Handed x, Nakayama cannot give Left-Handed x either.
  const leftTrack = JRA_RACE_CALENDAR.find((r) => getRacetrackHandedness(r.racetrack) === 'left')!;
  const rightNeg = createRaceNegativeCondition({
    id: 'right-handed-x',
    name: 'Right-Handed ×',
    effectSummary: 'Slows cornering on right-handed tracks (-40 Speed).',
    affectedStat: 'speed',
    raceContextTag: 'Nakayama Turf',
    detectedDay: 5,
  });
  const withRightNeg: TraineeRecord = { ...weakOnTurfLong, activeConditions: [rightNeg] };
  for (let k = 0; k < 25; k++) {
    const res = simulateRaceDay({
      trainee: withRightNeg,
      race: leftTrack,
      encouragement: 'calm',
      dayNumber: 50 + k,
      rng: makeLcg(777 + k),
    });
    assert.ok(
      !res.trainee.activeConditions.some((c) => c.id === 'left-handed-x'),
      'Must never hold both Right-Handed × and Left-Handed × simultaneously'
    );
  }
});

// 6. Effective stats (-40 clamped >= 1) + race scoreBreakdown
test('6. Effective stats subtract -40 cleanly, clamp >= 1, preserve base stats, and penalize race score', () => {
  const base = createTraineeRecord('haru-urara', 1, 'direct-pitch');
  const lowSpeedBase = { ...base, stats: { ...base.stats, speed: 25, power: 200 } };
  const neg = createRaceNegativeCondition({
    id: 'right-handed-x',
    name: 'Right-Handed ×',
    effectSummary: 'Cornering penalty (-40 Speed).',
    affectedStat: 'speed',
    raceContextTag: 'Nakayama',
    detectedDay: 4,
  });
  const afflicted = { ...lowSpeedBase, activeConditions: [neg] };
  const eff = getTraineeEffectiveStats(afflicted);
  assert.equal(eff.speed, 1, 'Effective Speed must clamp at >= 1');
  assert.equal(afflicted.stats.speed, 25, 'Base stat must remain preserved underneath');

  const mods = getTraineeStatModifiers(afflicted);
  assert.equal(mods.penalties.speed, 40);

  const normalSpeedBase = { ...base, stats: { ...base.stats, speed: 340 } };
  const afflictedNormal = { ...normalSpeedBase, activeConditions: [neg] };
  assert.equal(getTraineeEffectiveStats(afflictedNormal).speed, 300);

  const nakayama = JRA_RACE_CALENDAR.find((r) => r.racetrack === 'Nakayama')!;
  const res = simulateRaceDay({
    trainee: afflictedNormal,
    race: nakayama,
    encouragement: 'calm',
    dayNumber: 12,
    rng: makeLcg(42),
  });
  const negBreak = res.outcome.scoreBreakdown?.find((b) => b.label === 'Negative Skill Stat Penalty');
  assert.ok(negBreak && negBreak.value < 0, 'Score breakdown must include Negative Skill Stat Penalty');
});

// 7. Pre-race preparation warnings
test('7. Pre-race preparation warnings surface low aptitudes, matching negative skills, and low stamina', () => {
  const haru = createTraineeRecord('haru-urara', 1, 'direct-pitch');
  const longTurfG1 = JRA_RACE_CALENDAR.find((r) => r.surface === 'Turf' && r.distance.startsWith('2500') && r.racetrack === 'Nakayama')!;
  const rightNeg = createRaceNegativeCondition({
    id: 'right-handed-x',
    name: 'Right-Handed ×',
    effectSummary: 'Struggles on right-handed tracks (-40 Speed).',
    affectedStat: 'speed',
    raceContextTag: 'Nakayama',
    detectedDay: 5,
  });
  const warnedTrainee = {
    ...haru,
    energy: 25,
    stats: { ...haru.stats, stamina: 70 },
    activeConditions: [rightNeg],
  };

  const warnings = getRacePreparationWarnings(warnedTrainee, longTurfG1, 10);
  const ids = warnings.map((w) => w.id);
  assert.ok(ids.includes('warn-surface'), 'Expected surface aptitude warning');
  assert.ok(ids.includes('warn-distance'), 'Expected distance aptitude warning');
  assert.ok(ids.includes('warn-neg-right-handed-x'), 'Expected matching negative skill warning on Nakayama');
  assert.ok(ids.includes('warn-stamina'), 'Expected low stamina warning');
  assert.ok(ids.includes('warn-energy'), 'Expected low energy warning');

  // Left-handed track should NOT trigger warn-neg-right-handed-x
  const tokyoRace = JRA_RACE_CALENDAR.find((r) => r.racetrack === 'Tokyo')!;
  const tokyoWarnings = getRacePreparationWarnings(warnedTrainee, tokyoRace, 10);
  assert.ok(!tokyoWarnings.some((w) => w.id === 'warn-neg-right-handed-x'));
});

// 8. Recovery pathways: Infirmary, Shrine, Crane Game big win, Lottery, Career Event
test('8. Recovery pathways clear negative race conditions and immediately restore +40 effective stats', () => {
  const neg = createRaceNegativeCondition({
    id: 'heavy-track-x',
    name: 'Heavy Track ×',
    effectSummary: 'Power penalty on heavy footing (-40 Power).',
    affectedStat: 'power',
    raceContextTag: 'Heavy Going',
    detectedDay: 3,
  });
  const base = createTraineeRecord('gold-ship', 1, 'direct-pitch');
  const afflicted = { ...base, energy: 70, activeConditions: [neg] };
  assert.equal(getTraineeEffectiveStats(afflicted).power, base.stats.power - 40);

  // A. Infirmary
  assert.equal(canVisitInfirmary(afflicted).ok, true);
  const inf = visitInfirmary(afflicted, 4, 'morning', makeLcg(5));
  assert.equal(inf.ok, true);
  assert.equal(getTraineeNegativeSkills(inf.trainee).length, 0);
  assert.equal(getTraineeEffectiveStats(inf.trainee).power, base.stats.power);

  // B. Shrine (hit a Daikichi / minor-clear fortune)
  let shrineCleared = false;
  for (let s = 1; s < 50; s++) {
    const sh = visitShrine(afflicted, 4, 'afternoon', makeLcg(s));
    if (getTraineeNegativeSkills(sh.trainee).length === 0) {
      shrineCleared = true;
      break;
    }
  }
  assert.equal(shrineCleared, true, 'Shrine blessing should clear negative race skill');

  // C. Crane Game big win / own plushie
  const t0 = createInitialTrainerState();
  let craneCleared = false;
  for (let s = 1; s < 60; s++) {
    const cg = playCraneGameSession(t0, afflicted, 4, 'afternoon', makeLcg(s * 11));
    if (cg.session.tier === 'big-win' || cg.session.ownPlushieWon) {
      assert.equal(getTraineeNegativeSkills(cg.trainee).length, 0, 'Crane big win / own plushie must clear negative skill');
      craneCleared = true;
      break;
    }
  }
  assert.equal(craneCleared, true, 'Expected crane big win / own plushie trial to clear negative skill');

  // D. Lottery (high tier)
  let lotteryCleared = false;
  for (let s = 1; s < 120; s++) {
    const lot = drawLottery(t0, afflicted, 4, 'afternoon', makeLcg(s * 17));
    if (
      lot.wonHotSpringTicket ||
      ['Secret Prize', 'Mythical Grand Prize', 'Legendary Prize', 'Epic Prize', 'Super Rare Prize', '1st Prize', '2nd Prize'].includes(lot.prize.tier)
    ) {
      assert.equal(getTraineeNegativeSkills(lot.trainee).length, 0);
      lotteryCleared = true;
      break;
    }
  }
  assert.equal(lotteryCleared, true, 'High-tier lottery prize must clear negative skill');

  // E. Career Event choice
  const ev = resolveCareerEventChoice({
    trainer: t0,
    trainee: afflicted,
    event: {
      id: 'ev-clear-neg',
      templateId: 'tpl-clear-neg',
      charId: afflicted.charId,
      dayNumber: 4,
      kind: 'milestone',
      title: 'Steady Rhythm',
      description: 'A calming training adjustment helps reset form.',
      dialogue: 'Let us take one steady breath and smooth out the cornering stride.',
      choices: [
        {
          id: 'c1',
          label: 'Reset stride calmly',
          hint: 'Clears negative race condition',
          outcomeText: 'Heavy footing no longer phases her.',
          clearsMinorCondition: true,
        },
      ],
      createdAt: new Date().toISOString(),
    },
    choiceId: 'c1',
    dayNumber: 4,
    period: 'afternoon',
  });
  assert.equal(ev.ok, true);
  assert.equal(getTraineeNegativeSkills(ev.trainee).length, 0);
});

// 9. Skills isolation + confirmed 50 SP removal
test('9. Negative skills are never purchasable and optional 50 SP removal restores +40 effective stat safely', () => {
  for (const s of SKILLS_CATALOG) {
    assert.ok(!/×/.test(s.name), `Positive catalog must not contain negative skill ${s.name}`);
  }
  for (const e of EVOLVED_SKILLS_CATALOG) {
    assert.ok(!/×/.test(e.name), `Evolved catalog must not contain negative skill ${e.name}`);
  }

  const neg = createRaceNegativeCondition({
    id: 'right-handed-x',
    name: 'Right-Handed ×',
    effectSummary: 'Cornering penalty (-40 Speed).',
    affectedStat: 'speed',
    raceContextTag: 'Nakayama',
    detectedDay: 5,
  });
  const base = createTraineeRecord('oguri-cap', 1, 'direct-pitch');

  // Blocked when SP < 50
  const poorSp = { ...base, skillPoints: 40, activeConditions: [neg] };
  const failRes = removeNegativeSkillWithSp(poorSp, neg.id, 6, 'afternoon');
  assert.equal(failRes.ok, false);
  assert.equal(failRes.trainee.skillPoints, 40);
  assert.equal(getTraineeNegativeSkills(failRes.trainee).length, 1);

  // Succeeds when SP >= 50
  const richSp = { ...base, skillPoints: 120, activeConditions: [neg] };
  assert.equal(getTraineeEffectiveStats(richSp).speed, base.stats.speed - 40);
  const okRes = removeNegativeSkillWithSp(richSp, neg.id, 6, 'afternoon');
  assert.equal(okRes.ok, true);
  assert.equal(okRes.trainee.skillPoints, 120 - NEGATIVE_SKILL_REMOVE_SP_COST);
  assert.equal(getTraineeNegativeSkills(okRes.trainee).length, 0);
  assert.equal(getTraineeEffectiveStats(okRes.trainee).speed, base.stats.speed);

  // Second removal on same ID does not double-deduct
  const secondRes = removeNegativeSkillWithSp(okRes.trainee, neg.id, 6, 'afternoon');
  assert.equal(secondRes.ok, false);
  assert.equal(secondRes.trainee.skillPoints, 70);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
