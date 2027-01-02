/**
 * Step 2 Regression Suite: Training Stat Limits (1,200 Normal Cap + Overcap Support)
 */
import assert from 'node:assert/strict';
import { JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import {
  NORMAL_STAT_CAP,
  createInitialTrainerState,
  createTraineeRecord,
  getTraineeEffectiveStats,
  getTraineeStatCap,
  getTraineeStatCaps,
  initializeTraineeExtras,
  performTrainingSession,
  simulateRaceDay,
  useInventoryItemOnTrainee,
} from '../src/utils/trainerEngine.js';
import type { TrainingStatKey } from '../src/types/social.js';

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

const ALL_STATS: TrainingStatKey[] = ['speed', 'stamina', 'power', 'guts', 'wit'];

console.log('=== Step 2: Training Stat Limits Regression Suite ===');

test('1. Normal training cap is consistently 1,200 across all 5 stats (no 600 cap)', () => {
  const tr = createTraineeRecord('special-week', 1, 'direct-pitch');
  const caps = getTraineeStatCaps(tr);
  for (const stat of ALL_STATS) {
    assert.equal(caps[stat], NORMAL_STAT_CAP, `${stat} cap must be 1,200`);
    assert.equal(getTraineeStatCap(tr, stat), 1200);
  }

  // Stats train cleanly past 600 up to 1,200, then stop at 1,200 without overcap bonuses
  for (const stat of ALL_STATS) {
    const mid = {
      ...tr,
      energy: 100,
      stats: { ...tr.stats, [stat]: 605 },
    };
    const resMid = performTrainingSession(mid, stat, 1, 'morning', () => 0.99);
    assert.equal(resMid.failed, false);
    assert.ok(resMid.trainee.stats[stat] > 605, `${stat} must train past 600`);

    const nearCap = {
      ...tr,
      energy: 100,
      stats: { ...tr.stats, [stat]: 1192 },
    };
    const resCap = performTrainingSession(nearCap, stat, 1, 'morning', () => 0.99);
    assert.equal(resCap.trainee.stats[stat], 1200, `${stat} must cap cleanly at 1,200`);
  }
});

test('2. Overcap mechanics (scenarios, Triple G1, statCapBonuses, tempEffects) unlock >1,200 across all 5 stats', () => {
  const base = createTraineeRecord('tokai-teio', 1, 'direct-pitch');

  // Grand Masters scenario raises cap by +400 -> 1,600 consistently across all 5 stats
  const gm = {
    ...base,
    scenarioId: 'grand-masters' as const,
    energy: 100,
    stats: { speed: 1200, stamina: 1200, power: 1200, guts: 1200, wit: 1200 },
  };
  const gmCaps = getTraineeStatCaps(gm);
  for (const stat of ALL_STATS) {
    assert.equal(gmCaps[stat], 1600, `Grand Masters cap for ${stat} must be 1600`);
    const res = performTrainingSession(gm, stat, 1, 'morning', () => 0.99);
    assert.ok(res.trainee.stats[stat] > 1200, `${stat} must train above 1200 when overcapped`);
  }

  // Triple G1 breakthrough + explicit per-stat bonus
  const champion = {
    ...base,
    g1Wins: 3,
    statCapBonuses: { speed: 150 },
  };
  assert.equal(getTraineeStatCap(champion, 'speed'), 1450);
  assert.equal(getTraineeStatCap(champion, 'stamina'), 1300);

  // Temp overcap buff
  const buffed = {
    ...base,
    tempEffects: [
      {
        id: 'cap-boost',
        label: 'Overcap Breakthrough',
        source: 'event' as const,
        kind: 'buff' as const,
        failureRateMod: 0,
        trainingGainMod: 0,
        raceScoreMod: 0,
        statCapMod: 200,
        daysRemaining: 3,
        appliedDay: 1,
        description: 'Raises all caps by +200',
      },
    ],
  };
  for (const stat of ALL_STATS) {
    assert.equal(getTraineeStatCap(buffed, stat), 1400);
  }
});

test('3. Effective stats & race calculations scale monotonically across 600, 1200, and >1200', () => {
  const g1 = JRA_RACE_CALENDAR.find((r) => r.id === 'japan-cup')!;
  const makeAt = (val: number) => ({
    ...createTraineeRecord('kawakami-princess', 1, 'direct-pitch'),
    stats: { speed: val, stamina: val, power: val, guts: val, wit: val },
  });

  const t600 = makeAt(600);
  const t1200 = makeAt(1200);
  const t1450 = makeAt(1450);

  assert.equal(getTraineeEffectiveStats(t1450).speed, 1450);

  const r600 = simulateRaceDay({ trainee: t600, race: g1, encouragement: 'calm', dayNumber: 1, rng: () => 0.5 });
  const r1200 = simulateRaceDay({ trainee: t1200, race: g1, encouragement: 'calm', dayNumber: 1, rng: () => 0.5 });
  const r1450 = simulateRaceDay({ trainee: t1450, race: g1, encouragement: 'calm', dayNumber: 1, rng: () => 0.5 });

  assert.ok(r1200.outcome.score > r600.outcome.score, '1200 stats must score higher than 600 stats');
  assert.ok(r1450.outcome.score > r1200.outcome.score, '1450 overcap stats must score higher than 1200 stats');
});

test('4. Existing saved trainee stats (including >1,200) are preserved without resets or truncation', () => {
  const legacySaved = createTraineeRecord('oguri-cap', 1, 'direct-pitch');
  legacySaved.stats = { speed: 1380, stamina: 940, power: 1225, guts: 610, wit: 750 };

  const hydrated = initializeTraineeExtras(legacySaved);
  assert.deepEqual(hydrated.stats, {
    speed: 1380,
    stamina: 940,
    power: 1225,
    guts: 610,
    wit: 750,
  });

  // Training another stat or using an item must NOT truncate speed (1380) or power (1225) down to 1200
  const trainer = createInitialTrainerState();
  trainer.inventory.items = [
    {
      id: 'speed-shoe-book',
      name: 'Track Study Book',
      category: 'consumable',
      rarity: 'rare',
      description: '+15 Stamina',
      quantity: 1,
      statBonus: { stamina: 15 },
      obtainedAt: new Date().toISOString(),
    },
  ];
  trainer.trainees['oguri-cap'] = hydrated;
  const itemRes = useInventoryItemOnTrainee(trainer, hydrated, 'speed-shoe-book', 1, 'morning');
  assert.equal(itemRes.ok, true);
  assert.equal(itemRes.trainee.stats.speed, 1380, 'Existing >1,200 speed must be preserved');
  assert.equal(itemRes.trainee.stats.power, 1225, 'Existing >1,200 power must be preserved');
  assert.equal(itemRes.trainee.stats.stamina, 955);

  const g1 = JRA_RACE_CALENDAR.find((r) => r.id === 'arima-kinen')!;
  const raced = simulateRaceDay({ trainee: itemRes.trainee, race: g1, encouragement: 'calm', dayNumber: 1, rng: () => 0.5 });
  assert.ok(raced.trainee.stats.speed >= 1380, 'Race simulation must preserve existing >1,200 stats');
  assert.ok(raced.trainee.stats.power >= 1225, 'Race simulation must preserve existing >1,200 stats');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
