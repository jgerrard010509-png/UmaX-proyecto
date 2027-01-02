import type { RaceEvent } from '../data/racesLorebook.js';
import type { RaceDayOutcome } from '../types/social.js';
import type {
  evaluateTraineeObjectives,
  lockPaddockCall,
  simulateRaceDay,
} from './trainerEngine.js';

export interface PendingRaceBroadcastSession {
  commitKey: string;
  charId: string;
  race: RaceEvent;
  outcome: RaceDayOutcome;
  simRes: ReturnType<typeof simulateRaceDay>;
  combinedObjResult: ReturnType<typeof evaluateTraineeObjectives>;
  lockedRes: ReturnType<typeof lockPaddockCall>;
  effectiveEncouragement: 'calm' | 'hype' | 'tactical';
  simDateKey: string;
  dayNumber: number;
}

export function makeRaceCommitKey(outcome: Pick<RaceDayOutcome, 'raceId' | 'recordedAt' | 'charId'>): string {
  return `${outcome.charId}:${outcome.raceId}:${outcome.recordedAt}`;
}

export interface RaceBroadcastCoordinatorState {
  pendingSession: PendingRaceBroadcastSession | null;
  publicLastOutcome: RaceDayOutcome | null;
  committedKeys: Set<string>;
}

export function createRaceBroadcastCoordinatorState(
  initialLastOutcome: RaceDayOutcome | null = null
): RaceBroadcastCoordinatorState {
  return {
    pendingSession: null,
    publicLastOutcome: initialLastOutcome,
    committedKeys: new Set<string>(),
  };
}

export function beginRaceBroadcastSession(
  coordinator: RaceBroadcastCoordinatorState,
  session: PendingRaceBroadcastSession
): RaceBroadcastCoordinatorState {
  // Intentionally keeps `publicLastOutcome` untouched until broadcast completes or skips
  return {
    ...coordinator,
    pendingSession: session,
  };
}

export function revealRaceBroadcastSession(
  coordinator: RaceBroadcastCoordinatorState,
  outcome: Pick<RaceDayOutcome, 'raceId' | 'recordedAt' | 'charId'>
): {
  nextState: RaceBroadcastCoordinatorState;
  committedSession: PendingRaceBroadcastSession | null;
  alreadyCommitted: boolean;
} {
  const key = makeRaceCommitKey(outcome);
  if (coordinator.committedKeys.has(key)) {
    return { nextState: coordinator, committedSession: null, alreadyCommitted: true };
  }
  const pending = coordinator.pendingSession;
  if (!pending || pending.commitKey !== key) {
    return { nextState: coordinator, committedSession: null, alreadyCommitted: false };
  }
  const nextCommitted = new Set(coordinator.committedKeys);
  nextCommitted.add(key);
  return {
    nextState: {
      pendingSession: null,
      publicLastOutcome: pending.outcome,
      committedKeys: nextCommitted,
    },
    committedSession: pending,
    alreadyCommitted: false,
  };
}
