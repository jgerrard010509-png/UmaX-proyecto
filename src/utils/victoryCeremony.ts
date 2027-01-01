/**
 * Deterministic Victory Ceremony & Winner's Circle Presentation Builder.
 *
 * Strictly presentation-only over an already-computed `RaceBroadcastPlan` /
 * `RaceDayOutcome`. NEVER alters placements, NEVER rolls injuries, and NEVER
 * awards duplicate stats/SP/bond/reputation.
 */

import { getCharacterById } from '../data/characters.js';
import {
  getDocumentedRivalsForCharacter,
  getRoommateIdsForCharacter,
} from '../data/relationships/characterConnections.js';
import { TRAINING_DIALOGUE_BY_ID } from '../data/trainer/trainingDialogue.js';
import type {
  RaceBroadcastPlan,
  RaceParticipantPlan,
} from './raceSimulationTimeline.js';
import { buildCharacterEventDmFallback } from './trainerEngine.js';

export type VictoryCeremonyContext =
  | 'g1-major'
  | 'g2-g3-graded'
  | 'debut'
  | 'milestone'
  | 'rivalry'
  | 'objective';

export interface CeremonyPodiumEntry {
  place: 1 | 2 | 3;
  isTied: boolean;
  runner: RaceParticipantPlan;
  roleLabel: string;
}

export interface CeremonyParticipantReaction {
  charId?: string;
  name: string;
  relationLabel:
    | 'Co-Winner'
    | 'Podium Contender'
    | 'Roommate'
    | 'Documented Rival'
    | 'Classmate'
    | 'Trackside';
  quote: string;
  iconUrl?: string;
  racingPortraitUrl?: string;
  primaryColor: string;
}

export interface VictoryCeremonyPlan {
  raceId: string;
  raceName: string;
  grade: string;
  gradeLabel: string;
  racetrack: string;
  country: string;
  surface: string;
  distanceLabel: string;
  purseDisplay?: string;
  context: VictoryCeremonyContext;
  contextTitle: string;
  contextSubtitle: string;
  trophyLabel: string;
  isDeadHeat: boolean;
  isPlayerVictory: boolean;
  isPlayerPodium: boolean;
  winners: RaceParticipantPlan[];
  podium: CeremonyPodiumEntry[];
  winnerSpeechTitle: string;
  winnerSpeech: string;
  playerRemarkTitle?: string;
  playerRemark?: string;
  crowdChant: string;
  reactions: CeremonyParticipantReaction[];
}

function resolveCeremonyContext(plan: RaceBroadcastPlan): {
  context: VictoryCeremonyContext;
  contextTitle: string;
  contextSubtitle: string;
  trophyLabel: string;
} {
  const { outcome, track } = plan;
  const completedObjectives = outcome.completedObjectiveTitles || [];
  const hasObjectiveClear = completedObjectives.length > 0;
  const rivalIds = outcome.encounteredRivalIds || [];

  if (hasObjectiveClear) {
    return {
      context: 'objective',
      contextTitle: 'Career Objective Cleared — Winner’s Circle',
      contextSubtitle: `${completedObjectives[0]} achieved at ${track.racetrack}.`,
      trophyLabel: outcome.grade === 'G1' ? 'Championship G1 Cup' : 'Milestone Objective Trophy',
    };
  }
  if (outcome.grade === 'G1') {
    return {
      context: 'g1-major',
      contextTitle:
        track.country !== 'Japan'
          ? `International G1 Grand Ceremony (${track.country})`
          : 'G1 Major Championship Presentation',
      contextSubtitle: `Full grandstand ovation before the ${track.racetrack} turf & paddock banner.`,
      trophyLabel: `${plan.raceName} G1 Championship Trophy`,
    };
  }
  if (outcome.grade === 'Debut') {
    return {
      context: 'debut',
      contextTitle: 'Make Debut Graduation Presentation',
      contextSubtitle: `First official steps onto the Tracen competitive circuit at ${track.racetrack}.`,
      trophyLabel: 'Maiden Debut Rosette',
    };
  }
  if (outcome.milestoneTag || outcome.isInternational) {
    return {
      context: 'milestone',
      contextTitle: outcome.milestoneTag
        ? `${outcome.milestoneTag} Ceremony`
        : `${track.country} Overseas Presentation`,
      contextSubtitle: `Special honors under the ${track.racetrack} arch (${track.surface} ${track.distanceLabel}).`,
      trophyLabel: outcome.isInternational ? `${track.country} Invitational Plate` : 'Tracen Milestone Cup',
    };
  }
  if (rivalIds.length > 0) {
    return {
      context: 'rivalry',
      contextTitle: 'Rivalry Showdown Podium',
      contextSubtitle: `Head-to-head rivalry chapters collide on the ${track.racetrack} homestretch.`,
      trophyLabel: `${plan.gradeLabel} Contender Cup`,
    };
  }
  return {
    context: 'g2-g3-graded',
    contextTitle:
      outcome.grade === 'G2' || outcome.grade === 'G3'
        ? `${plan.gradeLabel} Graded Stakes Presentation`
        : `${plan.gradeLabel} Winner’s Circle Ceremony`,
    contextSubtitle: `Honoring the top finishers across ${track.distanceLabel} at ${track.racetrack}.`,
    trophyLabel: `${plan.gradeLabel} Winner’s Garlands`,
  };
}

function buildNamedWinnerQuote(winner: RaceParticipantPlan, plan: RaceBroadcastPlan): string {
  if (winner.isPlayer) {
    return plan.outcome.reactionText;
  }
  if (winner.charId) {
    const pool = TRAINING_DIALOGUE_BY_ID[winner.charId];
    if (pool?.onSuccess && pool.onSuccess.length > 0) {
      const idx = Math.abs(winner.seed) % pool.onSuccess.length;
      return `${pool.onSuccess[idx]} Today at ${plan.raceName}, every stride answered cleanly.`;
    }
    const ch = getCharacterById(winner.charId);
    if (ch?.name) {
      return buildCharacterEventDmFallback(winner.charId, 'race-win', {
        raceName: plan.raceName,
        finishPosition: 1,
      });
    }
  }
  return `What a determined drive through the ${plan.track.racetrack} stretch! Every runner gave the crowd a race to remember.`;
}

function buildParticipantReactionQuote(
  runnerName: string,
  charId: string | undefined,
  relationLabel: CeremonyParticipantReaction['relationLabel'],
  plan: RaceBroadcastPlan,
  isWinnerPlayer: boolean,
  winnerName: string
): string {
  if (relationLabel === 'Co-Winner') {
    return `Sharing the top step at ${plan.raceName} right down to the wire — next time we'll settle it by a nose!`;
  }
  if (relationLabel === 'Documented Rival') {
    if (charId) {
      const ch = getCharacterById(charId);
      const catchphrase = ch?.bio ? '' : '';
      void catchphrase;
    }
    return isWinnerPlayer
      ? `You held the line when it mattered in ${plan.raceName}, ${winnerName}. Don't think I'm letting you have the next meeting so easily!`
      : `Good pace out there today in ${plan.raceName}. Keep sharpening that kick — our next showdown isn't far off.`;
  }
  if (relationLabel === 'Roommate') {
    return isWinnerPlayer
      ? `That's my roommate out there on top of the podium! Let's celebrate properly back at the dorm tonight!`
      : `You fought hard every step of ${plan.raceName}. Hurry back — tea and carrots are waiting in our room!`;
  }
  if (charId) {
    const ch = getCharacterById(charId);
    if (ch) {
      return isWinnerPlayer
        ? `Watching ${winnerName} fly down the ${plan.track.racetrack} homestretch was inspiring — congratulations on ${plan.raceName}!`
        : `${plan.raceName} had such intense pace around the final bend. Respect to everyone who pushed to the wire!`;
    }
  }
  return `${runnerName} tips her cap toward the packed ${plan.track.racetrack} grandstand after the ${plan.raceName} finish.`;
}

export function buildVictoryCeremonyPlan(plan: RaceBroadcastPlan): VictoryCeremonyPlan {
  const { outcome, track, participants } = plan;
  const ctx = resolveCeremonyContext(plan);

  const winners = participants.filter((p) => p.finishPosition === 1);
  const safeWinners = winners.length > 0 ? winners : [participants[0]];
  const isDeadHeat = safeWinners.length > 1;
  const primaryWinner = safeWinners[0];
  const playerRunner = participants.find((p) => p.isPlayer) || participants[0];
  const isPlayerVictory = outcome.finishPosition === 1 || outcome.status === 'won';
  const isPlayerPodium = outcome.finishPosition <= 3;

  const podium: CeremonyPodiumEntry[] = participants
    .filter((p) => p.finishPosition <= 3)
    .slice(0, 4)
    .map((p) => {
      const place = Math.min(3, Math.max(1, p.finishPosition)) as 1 | 2 | 3;
      const isTied = participants.filter((other) => other.finishPosition === p.finishPosition).length > 1;
      return {
        place,
        isTied,
        runner: p,
        roleLabel: p.isPlayer
          ? 'Your Trainee'
          : p.isMob
            ? 'Field Contender'
            : 'Academy Rival',
      };
    });

  const winnerSpeechTitle = isDeadHeat
    ? `Dead Heat Co-Champions: ${safeWinners.map((w) => w.name).join(' & ')}`
    : `${primaryWinner.name} — Winner’s Circle Interview`;
  const winnerSpeech = isDeadHeat
    ? `${buildNamedWinnerQuote(primaryWinner, plan)} (Shared 1st-place dead heat at ${plan.raceName}!)`
    : buildNamedWinnerQuote(primaryWinner, plan);

  const playerRemarkTitle = !isPlayerVictory
    ? `${playerRunner.name} — #${outcome.finishPosition} Post-Race Check-In`
    : undefined;
  const playerRemark = !isPlayerVictory ? outcome.reactionText : undefined;

  const crowdChant =
    outcome.grade === 'G1'
      ? `Thunderous cheers echo around ${track.racetrack} as garlands are draped beneath the stadium lights!`
      : outcome.grade === 'Debut'
        ? `Warm applause from the Tracen faithful welcomes ${playerRunner.name}'s official debut!`
        : `Trackside spectators salute the podium finishers across ${track.distanceLabel}!`;

  // Gather reactions (co-winners, podium rivals, roommates, and documented rivals)
  const reactions: CeremonyParticipantReaction[] = [];
  const seenKey = new Set<string>();
  const playerCharId = playerRunner.charId;
  const roommateSet = new Set(playerCharId ? getRoommateIdsForCharacter(playerCharId) : []);
  const rivalSet = new Set([
    ...(outcome.encounteredRivalIds || []),
    ...(playerCharId ? getDocumentedRivalsForCharacter(playerCharId) : []),
  ]);

  // 1. Co-winners & podium non-player named runners
  for (const entry of podium) {
    const r = entry.runner;
    if (r.isPlayer) continue;
    const key = r.charId || r.runnerId;
    if (seenKey.has(key)) continue;
    seenKey.add(key);
    const rel: CeremonyParticipantReaction['relationLabel'] =
      entry.place === 1 && isDeadHeat
        ? 'Co-Winner'
        : r.charId && rivalSet.has(r.charId)
          ? 'Documented Rival'
          : r.charId && roommateSet.has(r.charId)
            ? 'Roommate'
            : 'Podium Contender';
    reactions.push({
      charId: r.charId,
      name: r.name,
      relationLabel: rel,
      quote: buildParticipantReactionQuote(
        r.name,
        r.charId,
        rel,
        plan,
        isPlayerVictory,
        primaryWinner.name
      ),
      iconUrl: r.assets.iconUrl,
      racingPortraitUrl: r.assets.racingPortraitUrl,
      primaryColor: r.assets.primaryColor,
    });
  }

  // 2. Named field rivals / classmates in the race
  for (const p of participants) {
    if (reactions.length >= 4) break;
    if (p.isPlayer || p.isMob || !p.charId || seenKey.has(p.charId)) continue;
    const rel: CeremonyParticipantReaction['relationLabel'] = rivalSet.has(p.charId)
      ? 'Documented Rival'
      : roommateSet.has(p.charId)
        ? 'Roommate'
        : 'Classmate';
    seenKey.add(p.charId);
    reactions.push({
      charId: p.charId,
      name: p.name,
      relationLabel: rel,
      quote: buildParticipantReactionQuote(
        p.name,
        p.charId,
        rel,
        plan,
        isPlayerVictory,
        primaryWinner.name
      ),
      iconUrl: p.assets.iconUrl,
      racingPortraitUrl: p.assets.racingPortraitUrl,
      primaryColor: p.assets.primaryColor,
    });
  }

  // 3. Trackside roommate reaction if room allows
  for (const rmId of roommateSet) {
    if (reactions.length >= 4) break;
    if (seenKey.has(rmId)) continue;
    const rmChar = getCharacterById(rmId);
    if (!rmChar) continue;
    seenKey.add(rmId);
    const matchedParticipant = participants.find((p) => p.charId === rmId);
    reactions.push({
      charId: rmId,
      name: rmChar.name,
      relationLabel: 'Roommate',
      quote: buildParticipantReactionQuote(
        rmChar.name,
        rmId,
        'Roommate',
        plan,
        isPlayerVictory,
        primaryWinner.name
      ),
      iconUrl: matchedParticipant?.assets.iconUrl,
      racingPortraitUrl: matchedParticipant?.assets.racingPortraitUrl,
      primaryColor: matchedParticipant?.assets.primaryColor || '#38bdf8',
    });
  }

  return {
    raceId: plan.raceId,
    raceName: plan.raceName,
    grade: outcome.grade,
    gradeLabel: plan.gradeLabel,
    racetrack: track.racetrack,
    country: track.country,
    surface: track.surface,
    distanceLabel: track.distanceLabel,
    purseDisplay: outcome.purseDisplay,
    context: ctx.context,
    contextTitle: ctx.contextTitle,
    contextSubtitle: ctx.contextSubtitle,
    trophyLabel: ctx.trophyLabel,
    isDeadHeat,
    isPlayerVictory,
    isPlayerPodium,
    winners: safeWinners,
    podium,
    winnerSpeechTitle,
    winnerSpeech,
    playerRemarkTitle,
    playerRemark,
    crowdChant,
    reactions,
  };
}
