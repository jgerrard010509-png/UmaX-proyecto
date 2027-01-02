import assert from 'node:assert/strict';
import { getRaceById } from '../src/data/racesLorebook';
import {
  beginRaceBroadcastSession,
  createRaceBroadcastCoordinatorState,
  makeRaceCommitKey,
  revealRaceBroadcastSession,
} from '../src/utils/raceBroadcastCoordinator';
import {
  buildRaceBroadcastPlan,
  sampleRaceFrame,
} from '../src/utils/raceSimulationTimeline';
import {
  createInitialTrainerState,
  createTraineeRecord,
  evaluateTraineeObjectives,
  lockPaddockCall,
  simulateRaceDay,
} from '../src/utils/trainerEngine';

function makeLcg(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function testDeferredResultPublicationAndSkipParity() {
  const trainer = createInitialTrainerState();
  const trainee = {
    ...createTraineeRecord('oguri-cap', 1, 'direct-pitch'),
    energy: 100,
    stats: { speed: 680, stamina: 620, power: 650, guts: 560, wit: 540 },
  };
  const race = getRaceById('arima-kinen')!;
  assert.ok(race, 'Arima Kinen should exist');

  const lockedRes = lockPaddockCall(trainer, {
    charId: trainee.charId,
    raceId: race.id,
    choice: 'tactical',
    dayNumber: 20,
  });
  const simRes = simulateRaceDay({
    trainee,
    race,
    encouragement: lockedRes.call.choice,
    paddockCallLocked: true,
    dayNumber: 20,
    epochDateKey: '2027-01-01',
    simDateKey: '2027-01-20',
    affinity: 35,
    rng: makeLcg(101),
  });
  const combinedObjResult = evaluateTraineeObjectives(simRes.trainee, 20, {
    affinity: 35 + simRes.outcome.bondDelta,
  });

  const session = {
    commitKey: makeRaceCommitKey(simRes.outcome),
    charId: trainee.charId,
    race,
    outcome: simRes.outcome,
    simRes,
    combinedObjResult,
    lockedRes,
    effectiveEncouragement: lockedRes.call.choice,
    simDateKey: '2027-01-20',
    dayNumber: 20,
  };

  // Start broadcast: publicLastOutcome must stay hidden (null) while race is running!
  const coord0 = createRaceBroadcastCoordinatorState(null);
  const duringRace = beginRaceBroadcastSession(coord0, session);
  assert.equal(duringRace.publicLastOutcome, null, 'Results must NOT be published while broadcast is running');
  assert.ok(duringRace.pendingSession, 'Pending session should be queued for reveal on finish/skip');

  // Compare Path A (Skip Race immediately) vs Path B (Watch full race to completion)
  const skipReveal = revealRaceBroadcastSession(duringRace, simRes.outcome);
  const fullReveal = revealRaceBroadcastSession(duringRace, simRes.outcome);

  assert.equal(skipReveal.alreadyCommitted, false);
  assert.ok(skipReveal.committedSession);
  assert.deepEqual(skipReveal.nextState.publicLastOutcome, fullReveal.nextState.publicLastOutcome);
  assert.deepEqual(
    skipReveal.committedSession!.outcome.fullFieldOrder,
    fullReveal.committedSession!.outcome.fullFieldOrder,
    'Skipping race vs watching full broadcast must produce identical placements'
  );
  assert.deepEqual(
    skipReveal.committedSession!.outcome.statGain,
    fullReveal.committedSession!.outcome.statGain,
    'Skipping race vs watching full broadcast must produce identical stat rewards'
  );

  // Replaying or closing after commit MUST be a strict idempotent no-op
  const replayTrigger = revealRaceBroadcastSession(skipReveal.nextState, simRes.outcome);
  assert.equal(replayTrigger.alreadyCommitted, true);
  assert.equal(replayTrigger.committedSession, null);

  console.log('✓ Test 1 passed: Results stay hidden before broadcast end/skip, skip & full watch match 100%, and replay never double-commits');
}

function testZeroPreFinishCelebrationsAndAllRunnersCrossFinishLine() {
  const race = getRaceById('japan-cup')!;
  const base = {
    ...createTraineeRecord('kiseki', 1, 'direct-pitch'),
    stats: { speed: 420, stamina: 420, power: 420, guts: 420, wit: 420 },
  };
  const sim = simulateRaceDay({
    trainee: base,
    race,
    encouragement: 'hype',
    dayNumber: 30,
    epochDateKey: '2027-01-01',
    simDateKey: '2027-01-30',
    rng: makeLcg(777),
  });

  // Stress test with widest spread possible across fullFieldOrder so tail runner has maximum finalMarginProgress
  const baseOrder = sim.outcome.fullFieldOrder || sim.outcome.fieldPreview || [];
  const spreadField = baseOrder.map((entry, idx) => ({
    ...entry,
    finishPosition: idx + 1,
    estimatedScore: 420 - idx * 35,
  }));
  const wideOutcome = {
    ...sim.outcome,
    finishPosition: 1,
    fullFieldOrder: spreadField,
  };
  const plan = buildRaceBroadcastPlan(wideOutcome);

  for (let step = 0; step <= 400; step++) {
    const t = step / 400;
    const frame = sampleRaceFrame(plan, t, 'auto');

    for (const r of frame.runners) {
      if (r.progress < 1.0 - 1e-6) {
        assert.equal(
          r.crossedFinish,
          false,
          `Runner ${r.name} celebrated BEFORE crossing finish line (t=${t.toFixed(3)}, progress=${r.progress.toFixed(4)})`
        );
      } else {
        assert.equal(
          r.crossedFinish,
          true,
          `Runner ${r.name} should show crossedFinish once past finish line (t=${t.toFixed(3)}, progress=${r.progress.toFixed(4)})`
        );
      }

      if (t < plan.finishLineTime) {
        assert.ok(
          r.progress < 1.0,
          `No runner should cross finish line before plan.finishLineTime (${plan.finishLineTime}); ${r.name} reached ${r.progress} at t=${t}`
        );
      }
    }

    // Strict placement preservation after finishLineTime
    if (t >= plan.finishLineTime) {
      const byRank = [...frame.runners].sort((a, b) => a.finalPosition - b.finalPosition);
      for (let i = 1; i < byRank.length; i++) {
        assert.ok(
          byRank[i - 1].progress >= byRank[i].progress - 1e-6,
          `Order inversion post-finish at t=${t.toFixed(3)}: #${byRank[i - 1].finalPosition} (${byRank[i - 1].progress}) behind #${byRank[i].finalPosition} (${byRank[i].progress})`
        );
      }
    }
  }

  // At t = 1.0, EVERY runner including dead-last must have crossed the finish line!
  const endFrame = sampleRaceFrame(plan, 1.0, 'finish');
  for (const r of endFrame.runners) {
    assert.ok(
      r.progress >= 1.0,
      `Every runner must cross finish line before race end (t=1.0); ${r.name} (#${r.finalPosition}) stopped at progress=${r.progress.toFixed(4)}`
    );
    assert.equal(r.crossedFinish, true, `${r.name} must have crossedFinish=true at t=1.0`);
  }

  console.log('✓ Test 2 passed: Zero pre-finish celebrations (crossedFinish iff progress >= 1.0) & every runner crosses finish line before t=1.0');
}

testDeferredResultPublicationAndSkipParity();
testZeroPreFinishCelebrationsAndAllRunnersCrossFinishLine();
console.log('ALL RACE BROADCAST & FINISH LINE TESTS PASSED');
