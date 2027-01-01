/**
 * Comprehensive verification suite for:
 *  1) Crane Game — multi-session plushie distribution variety, recency dampening,
 *     meaningful trainee plushie odds without guaranteed locks, preserved catalog/sprites,
 *     non-deterministic randomness, and reward/reaction persistence.
 *  2) Career, Personal, Hidden & Legacy Objectives — calendar accuracy, zero masculine
 *     pronouns, 147-character Personal Goal distinctness, historical vs modern calendar notes.
 *  3) Gold Ship (2015 Takarazuka Kinen gate incident) & Orfevre (2012 Hanshin Daishoten rally)
 *     historical career objectives, legacy save hydration, character-exclusive career events,
 *     non-blocking optional behavior, and single-claim anti-farming reward protections.
 *  4) Full persistence & multi-universe switching roundtrip inside an isolated temp UMAX_DATA_DIR
 *     (NEVER modifies live data/umax-db.json).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { UMAMUSUME_CHARACTERS, getCharacterById } from '../src/data/characters.js';
import {
  CHARACTER_SPRITE_ASSET_BY_ID,
  getChibiAssetCoverageSummary,
} from '../src/data/trainer/characterAssets.js';
import {
  CHARACTER_PLUSHIE_CATALOG,
  GIANT_CHARACTER_PLUSHIES,
  GIANT_PLUSHIE_BY_CHAR_ID,
  ORDINARY_CHARACTER_PLUSHIES,
  ORDINARY_PLUSHIE_BY_CHAR_ID,
  PLUSHIE_BY_ID,
} from '../src/data/trainer/plushieCatalog.js';
import {
  EXPLICIT_OBJECTIVES_BY_ID,
  validateCareerObjectivesAgainstCalendar,
} from '../src/data/trainer/characterObjectives.js';
import { pickDynamicCareerEvent } from '../src/data/trainer/careerEvents.js';
import { getRaceById } from '../src/data/racesLorebook.js';
import { createInitialWorldState } from '../src/data/initialWorld.js';
import { dayNumberToSimDate } from '../src/utils/simulationCalendar.js';
import {
  canAdvanceTrainerDay,
  createInitialTrainerState,
  createTraineeRecord,
  ensureTrainerState,
  evaluateTraineeObjectives,
  initializeTraineeExtras,
  playCraneGameSession,
  resolveCareerEventChoice,
} from '../src/utils/trainerEngine.js';
import type { TraineeRecord, WorldState } from '../src/types/social.js';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error('       ', err instanceof Error ? err.stack || err.message : err);
  }
}

function makeLcg(seed = 1337): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function findDayNumberForMonthDay(epochDateKey: string, month: number, day: number): number {
  for (let d = 1; d <= 400; d++) {
    const sim = dayNumberToSimDate(d, epochDateKey);
    if (sim.month === month && sim.day === day) return d;
  }
  throw new Error(`Could not find day for ${month}/${day}`);
}

async function main() {
  console.log('\n=== UmaX Crane Game & Career Objectives Verification Suite ===');

  // 1. Plushie catalog & official/pending asset integrity
  await test('1. Plushie catalog & character asset statuses remain intact for all characters', () => {
    const cov = getChibiAssetCoverageSummary();
    assert.equal(cov.pending, 10, 'Expected existing 10 pending chibis preserved untouched');
    assert.equal(cov.total, 147);
    assert.equal(ORDINARY_CHARACTER_PLUSHIES.length, GIANT_CHARACTER_PLUSHIES.length);
    assert.equal(
      CHARACTER_PLUSHIE_CATALOG.length,
      ORDINARY_CHARACTER_PLUSHIES.length + GIANT_CHARACTER_PLUSHIES.length
    );

    for (const ord of ORDINARY_CHARACTER_PLUSHIES) {
      assert.equal(ord.id, `plushie-${ord.charId}`);
      assert.equal(ord.size, 'ordinary');
      assert.ok(PLUSHIE_BY_ID[ord.id]);
      assert.ok(ORDINARY_PLUSHIE_BY_CHAR_ID[ord.charId]);
      assert.ok(GIANT_PLUSHIE_BY_CHAR_ID[ord.charId]);
      assert.ok(CHARACTER_SPRITE_ASSET_BY_ID[ord.charId], `Missing sprite asset for ${ord.charId}`);
    }

    for (const asset of Object.values(CHARACTER_SPRITE_ASSET_BY_ID)) {
      if (asset.assetStatus === 'obtained') {
        assert.ok(asset.chibiSheetUrl || asset.iconUrl, `Obtained asset ${asset.charId} must keep official URL`);
      }
    }
  });

  // 2. Crane Game variety, reduced repetition, meaningful trainee boost & non-determinism
  await test('2. Crane Game yields high character variety across sessions, meaningful trainee odds, and low repetition', () => {
    let trainer = createInitialTrainerState();
    let trainee = createTraineeRecord('maurice', 1, 'direct-pitch');
    const rng = makeLcg(90210);

    const caughtCharCounts: Record<string, number> = {};
    const friendSet = new Set(getCharacterById('maurice')?.closeFriends || []);
    let totalCatches = 0;
    let consecutiveRepeats = 0;
    let prevSessionCharIds = new Set<string>();
    let nonZeroSessions = 0;
    let sessionsWithOwn = 0;

    for (let s = 1; s <= 90; s++) {
      const res = playCraneGameSession(trainer, trainee, s + 1, 'afternoon', rng, `2026-02-01T12:00:00.000Z`);
      trainer = res.trainer;
      trainee = res.trainee;

      const caughtIds = res.session.rounds
        .flatMap((r) => r.caught.map((p) => p.charId))
        .filter((id): id is string => Boolean(id));
      if (caughtIds.length > 0) nonZeroSessions++;
      if (res.session.ownPlushieWon) sessionsWithOwn++;

      for (const cid of caughtIds) {
        totalCatches++;
        caughtCharCounts[cid] = (caughtCharCounts[cid] || 0) + 1;
        assert.ok(getCharacterById(cid), `Plushie charId must resolve cleanly: ${cid}`);
        assert.ok(CHARACTER_SPRITE_ASSET_BY_ID[cid], `Plushie chibi mapping must exist: ${cid}`);
      }

      if (prevSessionCharIds.size > 0 && caughtIds.some((cid) => prevSessionCharIds.has(cid))) {
        consecutiveRepeats++;
      }
      prevSessionCharIds = new Set(caughtIds);

      // Verify plushie inventory & collection tracker stay synced
      const colTotal = Object.values(trainer.inventory.plushieCollection || {}).reduce(
        (acc, entry) => acc + entry.count,
        0
      );
      assert.equal(trainer.inventory.plushies.length, Math.min(200, totalCatches));
      assert.equal(colTotal, totalCatches);
    }

    const uniqueCharsCaught = Object.keys(caughtCharCounts).length;
    const mauriceShare = (caughtCharCounts['maurice'] || 0) / Math.max(1, totalCatches);
    const friendTotal = [...friendSet].reduce((acc, fid) => acc + (caughtCharCounts[fid] || 0), 0);
    const friendShare = friendTotal / Math.max(1, totalCatches);

    assert.ok(totalCatches >= 180, `Expected sufficient catches over 90 sessions, got ${totalCatches}`);
    assert.ok(
      uniqueCharsCaught >= 75,
      `Expected broad variety (>= 75 unique characters across 90 sessions), got ${uniqueCharsCaught}`
    );
    assert.ok(
      mauriceShare >= 0.06 && mauriceShare <= 0.25,
      `Trainee plushie share should be meaningfully elevated without dominating (got ${(mauriceShare * 100).toFixed(1)}%)`
    );
    assert.ok(
      sessionsWithOwn < nonZeroSessions,
      'Trainee plushie must NOT be guaranteed on every winning session'
    );
    assert.ok(
      friendShare < 0.20,
      `Close friends must not monopolize drops anymore (got ${(friendShare * 100).toFixed(1)}%)`
    );
    assert.ok(
      consecutiveRepeats <= 35,
      `Consecutive-session repeats should stay moderated (got ${consecutiveRepeats}/${nonZeroSessions})`
    );

    // Different RNG seeds produce different catch sequences (no deterministic forced rotation)
    const runA = playCraneGameSession(createInitialTrainerState(), createTraineeRecord('gold-ship', 1, 'direct-pitch'), 3, 'afternoon', makeLcg(101));
    const runB = playCraneGameSession(createInitialTrainerState(), createTraineeRecord('gold-ship', 1, 'direct-pitch'), 3, 'afternoon', makeLcg(99999));
    const sigA = runA.session.rounds.map((r) => `${r.outcome}:${r.caught.map((c) => c.id).join(',')}`).join('|');
    const sigB = runB.session.rounds.map((r) => `${r.outcome}:${r.caught.map((c) => c.id).join(',')}`).join('|');
    assert.notEqual(sigA, sigB, 'Distinct RNG seeds should produce varied Crane Game outcomes');
  });

  // 3. Calendar validation, Rose Stakes / historical accuracy, zero pronouns, distinct Personal Goals
  await test('3. All 147 characters pass calendar validation, historical accuracy checks, zero pronouns, and distinct Personal Goals', () => {
    const cal = validateCareerObjectivesAgainstCalendar();
    assert.equal(cal.valid, true, `Calendar validation failed: ${JSON.stringify(cal)}`);
    assert.equal(cal.totalCharacters, 147);

    // Explicit corrected distance checks (Rose Stakes 1800m)
    const dsRose = EXPLICIT_OBJECTIVES_BY_ID['daiwa-scarlet']?.career.find((o) => o.id === 'ds-c5');
    assert.ok(dsRose && dsRose.description.includes('1800m') && !dsRose.description.includes('2000m'), 'Daiwa Scarlet Rose Stakes must be 1800m');
    const genRose = EXPLICIT_OBJECTIVES_BY_ID['gentildonna']?.career.find((o) => o.id === 'gen-c6');
    assert.ok(genRose && genRose.description.includes('1800m') && !genRose.description.includes('2000m'), 'Gentildonna Rose Stakes must be 1800m');

    // Historical-vs-modern calendar discrepancy clarifications
    const pre2007Rose = EXPLICIT_OBJECTIVES_BY_ID['admire-groove']?.career.find((o) => o.id === 'ag-c3');
    assert.ok(
      pre2007Rose?.description.includes('2000m') && pre2007Rose?.description.includes('1800m'),
      'Pre-2007 Rose Stakes should clarify 2000m historical vs 1800m modern distance'
    );
    const unicorn = EXPLICIT_OBJECTIVES_BY_ID['agnes-digital']?.career.find((o) => o.id === 'ad-c6');
    assert.ok(
      unicorn?.description.includes('1600m') && unicorn?.description.includes('1900m'),
      'Unicorn Stakes should clarify Tokyo 1600m historical vs Kyoto 1900m modern dirt'
    );
    const nnTaka = EXPLICIT_OBJECTIVES_BY_ID['nice-nature']?.career.find((o) => o.id === 'nn-c3');
    assert.ok(
      nnTaka?.description.includes('2000m') && nnTaka?.description.includes('1200m'),
      'Pre-1996 Takamatsunomiya Hai should clarify historical 2000m G2 vs modern 1200m sprint G1'
    );

    const stopWords = new Set([
      'win', 'any', 'the', 'and', 'with', 'your', 'from', 'into', 'across', 'through',
      'during', 'race', 'races', 'career', 'finish', 'before', 'after', 'first', 'prove',
      'every', 'under', 'this', 'that', 'without', 'until', 'than', 'more', 'then',
      'reach', 'keep', 'complete', 'run', 'for', 'in', 'on', 'at', 'to', 'of', 'a', 'an', 'or', 'as', 'by',
    ]);
    const words = (s: string) =>
      s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w));

    let totalPersonal = 0;
    for (const [charId, b] of Object.entries(EXPLICIT_OBJECTIVES_BY_ID)) {
      totalPersonal += b.personal.length;
      assert.ok(b.personal.length >= 3, `${charId} should have at least 3 personal goals`);

      const seenTitles = new Set<string>();
      for (const list of [b.career, b.personal, b.hidden, b.legacy]) {
        for (const o of list) {
          const text = `${o.title} ${o.description} ${o.historicalNote || ''}`;
          assert.equal(
            /\b(he|him|his|himself)\b/i.test(text),
            false,
            `Unexpected masculine pronoun in ${charId}:${o.id}: ${text}`
          );
        }
      }

      for (let i = 0; i < b.personal.length; i++) {
        const t = b.personal[i].title.trim().toLowerCase();
        assert.equal(seenTitles.has(t), false, `Duplicate personal title in ${charId}: ${t}`);
        seenTitles.add(t);

        for (let j = i + 1; j < b.personal.length; j++) {
          const w1 = new Set(words(`${b.personal[i].title} ${b.personal[i].description}`));
          const w2 = new Set(words(`${b.personal[j].title} ${b.personal[j].description}`));
          const inter = [...w1].filter((x) => w2.has(x));
          const union = new Set([...w1, ...w2]);
          const jaccard = union.size ? inter.length / union.size : 0;
          assert.ok(
            jaccard < 0.45,
            `Near-duplicate personal goals on ${charId} (${jaccard.toFixed(2)}): [${b.personal[i].title}] vs [${b.personal[j].title}]`
          );
        }
      }
    }
    assert.equal(totalPersonal, 458);
  });

  // 4. Gold Ship (2015 Takarazuka Kinen) & Orfevre (2012 Hanshin Daishoten) objectives + hydration
  await test('4. Gold Ship & Orfevre historical objectives behave cleanly, never force losses, never block day advance, and hydrate legacy saves', () => {
    const gs = createTraineeRecord('gold-ship', 1, 'direct-pitch');
    const gsObjectives = gs.objectives || [];
    const gsC3 = gsObjectives.find((o) => o.id === 'gs-c3');
    const gsC10 = gsObjectives.find((o) => o.id === 'gs-c10');
    assert.ok(gsC3?.historicalNote?.includes('2015'), 'gs-c3 must explain the 2015 Takarazuka Kinen context');
    assert.ok(gsC10 && gsC10.isMandatory === false, 'gs-c10 must exist as an optional objective (isMandatory: false)');

    // Pathway A: completes via steady dominance (4+ wins + Good/Great mood) without needing a loss
    const gsWins: TraineeRecord = {
      ...gs,
      totalWins: 4,
      mood: 'Great',
    };
    const evalA = evaluateTraineeObjectives(gsWins, 20);
    assert.equal((evalA.trainee.objectives || []).find((o) => o.id === 'gs-c10')?.completed, true);
    assert.ok(evalA.totalSkillPointsDelta > 0 || evalA.totalBondDelta > 0);
    // Double evaluation must not double-pay gs-c10 reward
    const evalA2 = evaluateTraineeObjectives(evalA.trainee, 21);
    assert.equal(evalA2.newlyCompleted.some((o) => o.id === 'gs-c10'), false);
    assert.equal(evalA2.totalSkillPointsDelta, 0);

    // Pathway B: completes cleanly on bounce-back after a non-1st placement + win
    const gsBounce: TraineeRecord = {
      ...gs,
      totalWins: 1,
      otherPlacements: 1,
    };
    const evalB = evaluateTraineeObjectives(gsBounce, 22);
    assert.equal((evalB.trainee.objectives || []).find((o) => o.id === 'gs-c10')?.completed, true);

    // Orfevre 2012 Hanshin Daishoten rally objective (completes on 2nd OR 1st place)
    const orf = createTraineeRecord('orfevre', 1, 'direct-pitch');
    const orfObjectives = orf.objectives || [];
    const orfC11 = orfObjectives.find((o) => o.id === 'orf-c11');
    assert.ok(orfC11 && orfC11.isMandatory === false && orfC11.targetRaceId === 'hanshin-daishoten');
    assert.ok(orfC11.historicalNote?.includes('2012'), 'orf-c11 must reference the 2012 Hanshin Daishoten drift + rally');

    // Does NOT block canAdvanceTrainerDay even on Hanshin Daishoten's race day!
    const daishotenRace = getRaceById('hanshin-daishoten')!;
    const epoch = '2026-01-01';
    const daishotenDay = findDayNumberForMonthDay(epoch, daishotenRace.month, daishotenRace.day);
    let trainerGuardCheck = createInitialTrainerState();
    trainerGuardCheck = {
      ...trainerGuardCheck,
      trainees: {
        orfevre: {
          ...orf,
          objectives: orfObjectives.map((o) => (o.id === 'orf-c11' ? o : { ...o, completed: true })),
        },
      },
    };
    assert.equal(
      canAdvanceTrainerDay(trainerGuardCheck, daishotenDay, epoch).allowed,
      true,
      'Optional orf-c11 must NOT block day advance'
    );

    // Completes on 2nd-place rally in Hanshin Daishoten!
    const orfSecond: TraineeRecord = {
      ...orf,
      raceHistory: [
        {
          id: 'r-daishoten',
          occurrenceKey: 'hanshin-daishoten:2026',
          raceId: 'hanshin-daishoten',
          raceName: 'Hanshin Daishoten',
          grade: 'G2',
          country: 'Japan',
          racetrack: 'Hanshin',
          surface: 'Turf',
          distance: '3000m',
          isInternational: false,
          year: 2026,
          month: 3,
          day: 22,
          dayNumber: daishotenDay,
          status: 'placed',
          finishPosition: 2,
          fieldSize: 12,
          notableRivals: [],
          triggeredSkills: [],
          rewards: {
            skillPointsGain: 15,
            bondDelta: 0.5,
            reputationDelta: 0.4,
            statGain: {},
          },
          encouragementChoice: 'calm',
          score: 88,
          recordedAt: '2026-03-22T12:00:00.000Z',
        },
      ],
    };
    const evalOrf = evaluateTraineeObjectives(orfSecond, daishotenDay);
    assert.equal((evalOrf.trainee.objectives || []).find((o) => o.id === 'orf-c11')?.completed, true);

    // Legacy saved records lacking gs-c10 / orf-c11 / historicalNote get cleanly hydrated!
    const legacyGs: TraineeRecord = {
      ...gs,
      objectives: gsObjectives.filter((o) => o.id !== 'gs-c10').map((o) => {
        const copy = { ...o };
        delete copy.historicalNote;
        return copy;
      }),
    };
    const hydratedGs = initializeTraineeExtras(legacyGs);
    assert.ok((hydratedGs.objectives || []).some((o) => o.id === 'gs-c10'), 'Legacy Gold Ship save must backfill gs-c10');
    assert.ok(
      (hydratedGs.objectives || []).find((o) => o.id === 'gs-c3')?.historicalNote?.includes('2015'),
      'Legacy Gold Ship save must hydrate gs-c3 historicalNote'
    );
  });

  // 5. Character-exclusive historical Career Events (zero leaks to other characters & anti-farming)
  await test('5. Gold Ship & Orfevre exclusive career events only roll for their respective characters and pay rewards once', () => {
    const baseTrainer = createInitialTrainerState();

    // Ensure non-matching characters NEVER roll Gold Ship / Orfevre exclusive events across 600 draws
    for (const otherId of ['maurice', 'vodka', 'special-week', 'mejiro-mcqueen']) {
      const tr = createTraineeRecord(otherId, 1, 'direct-pitch');
      for (let i = 0; i < 150; i++) {
        const ev = pickDynamicCareerEvent({
          trainer: baseTrainer,
          trainee: tr,
          dayNumber: 5 + i,
          rng: makeLcg(700 + i),
        });
        if (ev) {
          assert.notEqual(ev.templateId, 'gold-ship-gate-incident', `gold-ship-gate-incident leaked to ${otherId}`);
          assert.notEqual(ev.templateId, 'orfevre-daishoten-rally', `orfevre-daishoten-rally leaked to ${otherId}`);
        }
      }
    }

    // Gold Ship CAN roll gold-ship-gate-incident and resolve once
    const gs = createTraineeRecord('gold-ship', 1, 'direct-pitch');
    let gsEvent = null as ReturnType<typeof pickDynamicCareerEvent>;
    for (let i = 1; i <= 60; i++) {
      const ev = pickDynamicCareerEvent({
        trainer: baseTrainer,
        trainee: gs,
        dayNumber: i + 2,
        rng: makeLcg(i * 31),
      });
      if (ev?.templateId === 'gold-ship-gate-incident') {
        gsEvent = ev;
        break;
      }
    }
    assert.ok(gsEvent, 'Expected gold-ship-gate-incident to roll for Gold Ship');
    const resolvedGs = resolveCareerEventChoice({
      trainer: baseTrainer,
      trainee: gs,
      event: gsEvent,
      choiceId: 'steady-gate-focus',
      dayNumber: 10,
      period: 'afternoon',
    });
    assert.equal(resolvedGs.ok, true);
    assert.ok(resolvedGs.trainee.skillPoints > gs.skillPoints);
    // Re-claiming same event instance must fail cleanly
    const repeatClaim = resolveCareerEventChoice({
      trainer: resolvedGs.trainer,
      trainee: resolvedGs.trainee,
      event: gsEvent,
      choiceId: 'steady-gate-focus',
      dayNumber: 10,
      period: 'afternoon',
    });
    assert.equal(repeatClaim.ok, false);
    assert.equal(repeatClaim.trainee.skillPoints, resolvedGs.trainee.skillPoints);

    // Orfevre CAN roll orfevre-daishoten-rally
    const orf = createTraineeRecord('orfevre', 1, 'direct-pitch');
    let orfEvent = null as ReturnType<typeof pickDynamicCareerEvent>;
    for (let i = 1; i <= 60; i++) {
      const ev = pickDynamicCareerEvent({
        trainer: baseTrainer,
        trainee: orf,
        dayNumber: i + 2,
        rng: makeLcg(i * 43),
      });
      if (ev?.templateId === 'orfevre-daishoten-rally') {
        orfEvent = ev;
        break;
      }
    }
    assert.ok(orfEvent, 'Expected orfevre-daishoten-rally to roll for Orfevre');
  });

  // 6. Isolated multi-universe persistence & roundtrip (server/db.ts in temp UMAX_DATA_DIR)
  await test('6. Plushies, objective historicalNotes, and progression persist cleanly across universe switching in isolated DB', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-crane-obj-test-'));
    const prevDataDir = process.env.UMAX_DATA_DIR;
    process.env.UMAX_DATA_DIR = tmpDir;

    try {
      const dbMod = await import('../server/db.js');
      dbMod.resetDbCacheForTesting();

      const reg = dbMod.registerAccount({
        username: 'crane_tester',
        publicHandle: 'crane_tester',
        password: 'TestPassword123!',
      });
      if (!reg.ok) throw new Error(reg.error);

      let trainer1 = createInitialTrainerState();
      let gs = createTraineeRecord('gold-ship', 1, 'direct-pitch');
      const rng = makeLcg(4242);
      for (let i = 0; i < 4; i++) {
        const res = playCraneGameSession(trainer1, gs, 2 + i, 'afternoon', rng);
        trainer1 = res.trainer;
        gs = res.trainee;
      }
      gs = { ...gs, totalWins: 4, mood: 'Great' };
      const evalGs = evaluateTraineeObjectives(gs, 6);
      trainer1 = {
        ...trainer1,
        trainees: { 'gold-ship': evalGs.trainee },
      };

      const world1: WorldState = {
        ...createInitialWorldState(),
        dayNumber: 6,
        trainer: trainer1,
      };
      const world2: WorldState = {
        ...createInitialWorldState(),
        dayNumber: 2,
        trainer: {
          ...createInitialTrainerState(),
          trainees: { orfevre: createTraineeRecord('orfevre', 1, 'direct-pitch') },
        },
      };

      const u1 = dbMod.createUniverseForAccount(reg.account, 'Universe Gold Ship', world1);
      const u2 = dbMod.createUniverseForAccount(reg.account, 'Universe Orfevre', world2);

      // Clear DB in-memory cache to force real disk reload from temp umax-db.json
      dbMod.resetDbCacheForTesting();

      const reloadedU2 = dbMod.getUniverseForAccount(reg.account.id, u2.id);
      const reloadedU1 = dbMod.getUniverseForAccount(reg.account.id, u1.id);
      assert.ok(reloadedU1 && reloadedU2);

      const restoredTrainer1 = ensureTrainerState(reloadedU1.state);
      const restoredGs = restoredTrainer1.trainees['gold-ship'];
      assert.ok(restoredGs, 'Gold Ship trainee must survive disk persistence and universe switch');
      assert.equal(
        (restoredGs.objectives || []).find((o) => o.id === 'gs-c10')?.completed,
        true,
        'Completed gs-c10 state must survive disk persistence'
      );
      assert.ok(
        (restoredGs.objectives || []).find((o) => o.id === 'gs-c3')?.historicalNote?.includes('2015'),
        'historicalNote must survive disk persistence'
      );
      assert.equal(
        restoredTrainer1.inventory.plushies.length,
        trainer1.inventory.plushies.length,
        'Crane Game plushie inventory must survive disk persistence and universe switch'
      );

      const restoredTrainer2 = ensureTrainerState(reloadedU2.state);
      const restoredOrf = restoredTrainer2.trainees['orfevre'];
      assert.ok((restoredOrf?.objectives || []).find((o) => o.id === 'orf-c11')?.historicalNote?.includes('2012'));
    } finally {
      if (prevDataDir === undefined) delete process.env.UMAX_DATA_DIR;
      else process.env.UMAX_DATA_DIR = prevDataDir;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
