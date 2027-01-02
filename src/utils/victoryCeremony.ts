/**
 * Deterministic Victory Ceremony & Winner's Circle Presentation Builder.
 *
 * Strictly presentation-only over an already-computed `RaceBroadcastPlan` /
 * `RaceDayOutcome`. NEVER alters placements, NEVER rolls injuries, and NEVER
 * awards duplicate stats/SP/bond/reputation.
 */

import { getCharacterById } from '../data/characters.js';
import {
  getCharacterConnections,
  getDocumentedRivalsForCharacter,
  getRoommateIdsForCharacter,
} from '../data/relationships/characterConnections.js';
import {
  getCharacterPaddockReaction,
  type CharacterPaddockReactions,
  type PaddockReactionContext,
} from '../data/trainer/paddockReactions.js';
import { TRAINING_DIALOGUE_BY_ID } from '../data/trainer/trainingDialogue.js';
import { getOfficialRaceTrophy } from '../data/trainer/raceTrophies.js';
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
    | 'Close Friend'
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
  trophyImageUrl?: string;
  trophyKind?: 'race' | 'course';
  hasOfficialTrophyArt: boolean;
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
    const ch = getCharacterById(winner.charId);
    if (ch?.name) {
      return buildCharacterEventDmFallback(winner.charId, 'race-win', {
        raceName: plan.raceName,
        finishPosition: 1,
      });
    }
    const pool = TRAINING_DIALOGUE_BY_ID[winner.charId];
    if (pool?.onSuccess && pool.onSuccess.length > 0) {
      const idx = Math.abs(winner.seed) % pool.onSuccess.length;
      return `${pool.onSuccess[idx]} Today at ${plan.raceName}, every stride answered cleanly.`;
    }
  }
  return `What a determined drive through the ${plan.track.racetrack} stretch! Every runner gave the crowd a race to remember.`;
}

function normalizeQuoteKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function buildParticipantReactionQuote(
  runnerName: string,
  charId: string | undefined,
  relationLabel: CeremonyParticipantReaction['relationLabel'],
  plan: RaceBroadcastPlan,
  isWinnerPlayer: boolean,
  winnerName: string,
  playerName: string,
  reactorPos: number | undefined,
  isReactorWinner: boolean,
  isDeadHeat: boolean,
  marginLabel: string | undefined,
  usedQuotes: Set<string>
): string {
  const ctx: PaddockReactionContext = {
    raceName: plan.raceName,
    racetrack: plan.track.racetrack,
    winnerName,
    playerName,
    reactorPos,
    playerPos: plan.outcome.finishPosition,
    isDeadHeat,
    isPlayerWinner: isWinnerPlayer,
    isReactorWinner,
    marginLabel,
  };

  const reserve = (candidate: string): string | null => {
    const key = normalizeQuoteKey(candidate);
    if (!candidate.trim() || usedQuotes.has(key)) return null;
    usedQuotes.add(key);
    return candidate;
  };

  // Dead heat co-winner reaction (keeps character voice + dead-heat context)
  if (relationLabel === 'Co-Winner') {
    if (charId) {
      const charWin = getCharacterPaddockReaction(charId, 'rival', ctx);
      if (charWin) {
        const line = `${charWin} (Dead heat at the ${plan.raceName} wire!)`;
        const unique = reserve(line);
        if (unique) return unique;
      }
    }
    const dhLine = `A dead heat with ${winnerName} down the ${plan.track.racetrack} stretch in the ${plan.raceName} — next time we settle it by a nose!`;
    return reserve(dhLine) || `${runnerName}: dead heat at ${plan.raceName}!`;
  }

  // Ordered bucket preference by relationship & actual race outcome
  const bucketOrder: Array<keyof CharacterPaddockReactions> = (() => {
    if (relationLabel === 'Documented Rival') {
      return isWinnerPlayer
        ? ['rival', 'congrats', 'afterLoss', 'friend']
        : ['rival', 'afterLoss', 'congrats', 'friend'];
    }
    if (relationLabel === 'Roommate' || relationLabel === 'Close Friend') {
      return isWinnerPlayer
        ? ['friend', 'congrats', 'afterLoss', 'rival']
        : ['afterLoss', 'friend', 'congrats', 'rival'];
    }
    if (!isWinnerPlayer) {
      return isReactorWinner
        ? ['rival', 'congrats', 'afterLoss', 'friend']
        : ['afterLoss', 'congrats', 'rival', 'friend'];
    }
    return ['congrats', 'friend', 'rival', 'afterLoss'];
  })();

  if (charId) {
    for (const bucket of bucketOrder) {
      const line = getCharacterPaddockReaction(charId, bucket, ctx);
      if (!line) continue;
      const unique = reserve(line);
      if (unique) return unique;
    }
    // Defensive last-resort variation if every bucket somehow collided within the same race
    const base = getCharacterPaddockReaction(charId, bucketOrder[0], ctx);
    if (base) {
      const suffix = reactorPos
        ? ` — ${runnerName}, #${reactorPos}`
        : ` — ${runnerName}`;
      const forced = `${base}${suffix}`;
      usedQuotes.add(normalizeQuoteKey(forced));
      return forced;
    }
  }

  // Generic mob / unmapped fallback with finish-position uniqueness
  const mobFallback = isWinnerPlayer
    ? `${runnerName}${reactorPos ? ` (#${reactorPos})` : ''} tips her cap toward ${winnerName} across the ${plan.track.racetrack} stretch after the ${plan.raceName}.`
    : `${runnerName}${reactorPos ? ` (#${reactorPos})` : ''} salutes ${playerName} and winner ${winnerName} after the ${plan.raceName} finish.`;
  const uniqueMob = reserve(mobFallback);
  if (uniqueMob) return uniqueMob;
  const dedupMob = `${mobFallback} (${plan.track.distanceLabel})`;
  usedQuotes.add(normalizeQuoteKey(dedupMob));
  return dedupMob;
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

  // Gather reactions (co-winners, podium rivals, roommates, close friends, and documented rivals)
  const reactions: CeremonyParticipantReaction[] = [];
  const seenKey = new Set<string>();
  const usedQuotes = new Set<string>();
  const playerCharId = playerRunner.charId;
  const roommateSet = new Set(playerCharId ? getRoommateIdsForCharacter(playerCharId) : []);
  const playerConns = playerCharId ? getCharacterConnections(playerCharId) : [];
  const closeFriendSet = new Set(
    playerConns
      .filter((c) =>
        c.categories.some((cat) => cat === 'friend' || cat === 'teammate' || cat === 'family')
      )
      .map((c) => c.targetId)
  );
  const rivalSet = new Set([
    ...(outcome.encounteredRivalIds || []),
    ...(playerCharId ? getDocumentedRivalsForCharacter(playerCharId) : []),
  ]);

  const resolveRelationLabel = (
    charId: string | undefined,
    isCoWinner: boolean,
    fallback: CeremonyParticipantReaction['relationLabel']
  ): CeremonyParticipantReaction['relationLabel'] => {
    if (isCoWinner) return 'Co-Winner';
    if (charId && rivalSet.has(charId)) return 'Documented Rival';
    if (charId && roommateSet.has(charId)) return 'Roommate';
    if (charId && closeFriendSet.has(charId)) return 'Close Friend';
    return fallback;
  };

  // 1. Co-winners & podium non-player named runners
  for (const entry of podium) {
    const r = entry.runner;
    if (r.isPlayer) continue;
    const key = r.charId || r.runnerId;
    if (seenKey.has(key)) continue;
    seenKey.add(key);
    const rel = resolveRelationLabel(r.charId, entry.place === 1 && isDeadHeat, 'Podium Contender');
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
        primaryWinner.name,
        playerRunner.name,
        r.finishPosition,
        r.finishPosition === 1,
        isDeadHeat,
        r.marginLabel,
        usedQuotes
      ),
      iconUrl: r.assets.iconUrl,
      racingPortraitUrl: r.assets.racingPortraitUrl,
      primaryColor: r.assets.primaryColor,
    });
  }

  // 2. Named field rivals / roommates / close friends / classmates in the race
  //    Prioritize documented rivals, roommates, and close friends ahead of ordinary classmates
  const fieldCandidates = participants
    .filter((p) => !p.isPlayer && !p.isMob && Boolean(p.charId) && !seenKey.has(p.charId!))
    .sort((a, b) => {
      const score = (id: string) =>
        rivalSet.has(id) ? 3 : roommateSet.has(id) ? 2 : closeFriendSet.has(id) ? 1 : 0;
      return score(b.charId!) - score(a.charId!);
    });
  for (const p of fieldCandidates) {
    if (reactions.length >= 4) break;
    const cid = p.charId!;
    if (seenKey.has(cid)) continue;
    const rel = resolveRelationLabel(cid, false, 'Classmate');
    seenKey.add(cid);
    reactions.push({
      charId: cid,
      name: p.name,
      relationLabel: rel,
      quote: buildParticipantReactionQuote(
        p.name,
        cid,
        rel,
        plan,
        isPlayerVictory,
        primaryWinner.name,
        playerRunner.name,
        p.finishPosition,
        p.finishPosition === 1,
        isDeadHeat,
        p.marginLabel,
        usedQuotes
      ),
      iconUrl: p.assets.iconUrl,
      racingPortraitUrl: p.assets.racingPortraitUrl,
      primaryColor: p.assets.primaryColor,
    });
  }

  // 3. Trackside roommate / close friend reactions if slots remain
  const tracksideSupporters = [
    ...Array.from(roommateSet).map((id) => ({ id, label: 'Roommate' as const })),
    ...Array.from(closeFriendSet)
      .filter((id) => !roommateSet.has(id))
      .map((id) => ({ id, label: 'Close Friend' as const })),
  ];
  for (const sup of tracksideSupporters) {
    if (reactions.length >= 4) break;
    if (seenKey.has(sup.id)) continue;
    const supChar = getCharacterById(sup.id);
    if (!supChar) continue;
    seenKey.add(sup.id);
    const matchedParticipant = participants.find((p) => p.charId === sup.id);
    reactions.push({
      charId: sup.id,
      name: supChar.name,
      relationLabel: rivalSet.has(sup.id) ? 'Documented Rival' : sup.label,
      quote: buildParticipantReactionQuote(
        supChar.name,
        sup.id,
        rivalSet.has(sup.id) ? 'Documented Rival' : sup.label,
        plan,
        isPlayerVictory,
        primaryWinner.name,
        playerRunner.name,
        matchedParticipant?.finishPosition,
        matchedParticipant?.finishPosition === 1,
        isDeadHeat,
        matchedParticipant?.marginLabel,
        usedQuotes
      ),
      iconUrl: matchedParticipant?.assets.iconUrl,
      racingPortraitUrl: matchedParticipant?.assets.racingPortraitUrl,
      primaryColor: matchedParticipant?.assets.primaryColor || '#38bdf8',
    });
  }

  const officialTrophy = getOfficialRaceTrophy(
    plan.raceId,
    outcome.grade,
    track.country || 'Japan'
  );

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
    trophyImageUrl: officialTrophy?.url,
    trophyKind: officialTrophy?.kind,
    hasOfficialTrophyArt: Boolean(officialTrophy?.url),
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
