/**
 * Regression test suite for the UmaX Paddock & Trackside Reactions overhaul.
 *
 * Pure in-memory verification — NEVER touches data/umax-db.json.
 */
import assert from 'node:assert/strict';
import { UMAMUSUME_CHARACTERS } from '../src/data/characters.js';
import { JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import {
  PADDOCK_REACTIONS_BY_ID,
  getCharacterPaddockReaction,
} from '../src/data/trainer/paddockReactions.js';
import { buildRaceBroadcastPlan } from '../src/utils/raceSimulationTimeline.js';
import {
  createTraineeRecord,
  simulateRaceDay,
} from '../src/utils/trainerEngine.js';
import { buildVictoryCeremonyPlan } from '../src/utils/victoryCeremony.js';
import type { RaceDayOutcome } from '../src/types/social.js';

function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error('       ', err instanceof Error ? err.stack || err.message : err);
  }
}

console.log('\n=== Paddock & Trackside Reactions Verification Suite ===');

const sortedChars = [...UMAMUSUME_CHARACTERS].sort((a, b) => a.name.localeCompare(b.name));

test('1. Complete A-Z roster coverage (all 176 Umamusume, zero skipped, zero extra)', () => {
  const keys = Object.keys(PADDOCK_REACTIONS_BY_ID);
  assert.equal(keys.length, sortedChars.length, `Expected ${sortedChars.length} entries, got ${keys.length}`);
  for (let i = 0; i < sortedChars.length; i++) {
    assert.equal(
      keys[i],
      sortedChars[i].id,
      `A-Z ordering mismatch at index ${i}: got ${keys[i]}, expected ${sortedChars[i].id}`
    );
  }
});

test('2. Zero duplicate reactions across all 176 characters in every context bucket', () => {
  const ctx = {
    raceName: 'Japan Cup',
    racetrack: 'Tokyo',
    winnerName: 'Symboli Rudolf',
    playerName: 'Symboli Rudolf',
    reactorPos: 2,
    playerPos: 1,
    isDeadHeat: false,
    isPlayerWinner: true,
    isReactorWinner: false,
  };
  const lossCtx = {
    ...ctx,
    winnerName: 'Almond Eye',
    playerPos: 6,
    isPlayerWinner: false,
  };

  for (const bucket of ['congrats', 'rival', 'friend', 'afterLoss'] as const) {
    const seen = new Set<string>();
    const activeCtx = bucket === 'afterLoss' ? lossCtx : ctx;
    for (const ch of sortedChars) {
      const line = getCharacterPaddockReaction(ch.id, bucket, activeCtx);
      assert.ok(line && line.length >= 20, `Missing/short ${bucket} reaction for ${ch.id}`);
      assert.ok(line.includes(activeCtx.raceName), `${bucket} for ${ch.id} missing raceName`);
      if (bucket === 'afterLoss') {
        assert.ok(line.includes(`#${activeCtx.playerPos}`), `afterLoss for ${ch.id} missing playerPos`);
        assert.ok(line.includes(activeCtx.playerName), `afterLoss for ${ch.id} missing playerName`);
      } else {
        assert.ok(line.includes(activeCtx.winnerName), `${bucket} for ${ch.id} missing winnerName`);
      }
      assert.ok(
        !/flying down the .* homestretch was inspiring/i.test(line),
        `Old generic template leaked in ${ch.id}`
      );
      const key = norm(line);
      assert.ok(!seen.has(key), `Duplicate ${bucket} reaction for ${ch.id}: ${line}`);
      seen.add(key);
    }
  }
});

test('3. Screenshot scenario: Sakura Bakushin O winning Nakayama Make Debut vs Dober, Dantsu Flame, Zephyr, Dream Journey', () => {
  const debut = JRA_RACE_CALENDAR.find((r) => r.id.includes('nakayama-make-debut'))!;
  const trainee = createTraineeRecord('sakura-bakushin-o', 1, 'direct-pitch');
  const sim = simulateRaceDay({ trainee, race: debut, encouragement: 'hype', dayNumber: 1, rng: () => 0.42 });

  // Override field entries to match exact screenshot lineup while keeping authentic race structure
  const customOutcome: RaceDayOutcome = {
    ...sim.outcome,
    finishPosition: 1,
    status: 'won',
    encounteredRivalIds: ['yamanin-zephyr'],
    fullFieldOrder: [
      { name: 'Sakura Bakushin O', charId: 'sakura-bakushin-o', isMob: false, runningStyle: 'Front', estimatedScore: 600, finishPosition: 1 },
      { name: 'Mejiro Dober', charId: 'mejiro-dober', isMob: false, runningStyle: 'Late', estimatedScore: 540, finishPosition: 2 },
      { name: 'Dantsu Flame', charId: 'dantsu-flame', isMob: false, runningStyle: 'Pace', estimatedScore: 538, finishPosition: 3 },
      { name: 'Yamanin Zephyr', charId: 'yamanin-zephyr', isMob: false, runningStyle: 'Pace', estimatedScore: 520, finishPosition: 4 },
      { name: 'Dream Journey', charId: 'dream-journey', isMob: false, runningStyle: 'End', estimatedScore: 510, finishPosition: 5 },
    ],
  };

  const ceremony = buildVictoryCeremonyPlan(buildRaceBroadcastPlan(customOutcome));
  assert.equal(ceremony.reactions.length, 4);

  const uniqueQuotes = new Set(ceremony.reactions.map((r) => norm(r.quote)));
  assert.equal(uniqueQuotes.size, 4, 'All 4 reactions in the ceremony must be distinct!');

  const dober = ceremony.reactions.find((r) => r.charId === 'mejiro-dober');
  const dantsu = ceremony.reactions.find((r) => r.charId === 'dantsu-flame');
  const zephyr = ceremony.reactions.find((r) => r.charId === 'yamanin-zephyr');
  const dream = ceremony.reactions.find((r) => r.charId === 'dream-journey');
  assert.ok(dober && dantsu && zephyr && dream);
  assert.equal(zephyr.relationLabel, 'Documented Rival');
  assert.ok(dober.quote.includes('#2'), `Mejiro Dober should acknowledge #2 finish: ${dober.quote}`);
  for (const rx of ceremony.reactions) {
    assert.ok(rx.quote.includes('Sakura Bakushin O'), `${rx.name} missing winner name: ${rx.quote}`);
    assert.ok(rx.quote.includes(debut.name), `${rx.name} missing race name: ${rx.quote}`);
    console.log(`    [${rx.relationLabel}] ${rx.name}: "${rx.quote}"`);
  }
});

test('4. Non-player winner & player loss (#6) reflects actual finish positions with zero duplicates', () => {
  const jc = JRA_RACE_CALENDAR.find((r) => r.id.includes('japan-cup'))!;
  const trainee = createTraineeRecord('curren-chan', 1, 'direct-pitch');
  const sim = simulateRaceDay({ trainee, race: jc, encouragement: 'tactical', dayNumber: 1, rng: () => 0.31 });

  const lossOutcome: RaceDayOutcome = {
    ...sim.outcome,
    finishPosition: 6,
    status: 'lost',
    encounteredRivalIds: ['narita-brian'],
    fullFieldOrder: [
      { name: 'Orfevre', charId: 'orfevre', isMob: false, runningStyle: 'Late', estimatedScore: 760, finishPosition: 1 },
      { name: 'Gentildonna', charId: 'gentildonna', isMob: false, runningStyle: 'Pace', estimatedScore: 740, finishPosition: 2 },
      { name: 'Gold Ship', charId: 'gold-ship', isMob: false, runningStyle: 'End', estimatedScore: 720, finishPosition: 3 },
      { name: 'Narita Brian', charId: 'narita-brian', isMob: false, runningStyle: 'Late', estimatedScore: 700, finishPosition: 4 },
      { name: 'Curren Chan', charId: 'curren-chan', isMob: false, runningStyle: 'Pace', estimatedScore: 660, finishPosition: 6 },
    ],
  };

  const ceremony = buildVictoryCeremonyPlan(buildRaceBroadcastPlan(lossOutcome));
  assert.equal(ceremony.isPlayerVictory, false);
  const quotes = ceremony.reactions.map((r) => norm(r.quote));
  assert.equal(new Set(quotes).size, quotes.length, 'Duplicate quote detected in player-loss ceremony!');
  for (const rx of ceremony.reactions) {
    assert.ok(rx.quote.includes(jc.name), `${rx.name} missing raceName on loss`);
  }
});

test('5. Dead-heat co-winner gets character-authentic dead-heat reaction with zero duplicates', () => {
  const arima = JRA_RACE_CALENDAR.find((r) => r.id.includes('arima-kinen'))!;
  const trainee = createTraineeRecord('tokai-teio', 1, 'direct-pitch');
  const sim = simulateRaceDay({ trainee, race: arima, encouragement: 'hype', dayNumber: 1, rng: () => 0.77 });

  const dhOutcome: RaceDayOutcome = {
    ...sim.outcome,
    finishPosition: 1,
    status: 'won',
    encounteredRivalIds: ['mejiro-mcqueen'],
    fullFieldOrder: [
      { name: 'Tokai Teio', charId: 'tokai-teio', isMob: false, runningStyle: 'Pace', estimatedScore: 780, finishPosition: 1 },
      { name: 'Mejiro McQueen', charId: 'mejiro-mcqueen', isMob: false, runningStyle: 'Pace', estimatedScore: 780, finishPosition: 1 },
      { name: 'Rice Shower', charId: 'rice-shower', isMob: false, runningStyle: 'Pace', estimatedScore: 740, finishPosition: 3 },
      { name: 'Mihono Bourbon', charId: 'mihono-bourbon', isMob: false, runningStyle: 'Front', estimatedScore: 720, finishPosition: 4 },
    ],
  };

  const ceremony = buildVictoryCeremonyPlan(buildRaceBroadcastPlan(dhOutcome));
  assert.equal(ceremony.isDeadHeat, true);
  const coWinner = ceremony.reactions.find((r) => r.relationLabel === 'Co-Winner');
  assert.ok(coWinner && coWinner.charId === 'mejiro-mcqueen');
  assert.ok(/dead heat/i.test(coWinner.quote), `Missing dead-heat context: ${coWinner.quote}`);
  const quotes = ceremony.reactions.map((r) => norm(r.quote));
  assert.equal(new Set(quotes).size, quotes.length, 'Duplicate quote detected in dead-heat ceremony!');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
