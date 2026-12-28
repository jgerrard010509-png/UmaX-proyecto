/**
 * UmaX Trainer System Engine (Pure, Deterministic / Injectable-RNG).
 *
 * Implements:
 *   - Strict Tracen Trainer initialization & non-destructive helper guards
 *   - Tazuna Hayakawa onboarding & Uma inquiry guidance
 *   - Realistic difficulty-scaled recruitment (e.g. Gentildonna = exceptional)
 *   - 5-stat Training (Speed/Stamina/Power/Guts/Wit), Mood, Energy, Failure Risk,
 *     Overwork negative conditions & Infirmary recovery
 *   - Skill learning validation using skillsCatalog
 *   - Recreation outings, Shrine omikuji fortunes, Plushie crane game, and Town
 *     Lottery (featuring rare ~3% Hot Spring Ticket grand prize)
 *   - JRA_RACE_CALENDAR suitability & Race Day simulation grounded in GameTora
 *   - Character-specific fallback DM reactions (never one generic template)
 */

import { UMAMUSUME_CHARACTERS, getCharacterById } from '../data/characters.js';
import { JRA_RACE_CALENDAR, getCyclicDayDelta, type RaceEvent } from '../data/racesLorebook.js';
import {
  LOTTERY_PRIZES,
  PLUSHIE_PRIZES,
  RECREATION_ACTIVITIES,
  SHRINE_FORTUNES,
  type LotteryPrize,
  type PlushiePrize,
  type RecreationType,
  type ShrineFortune,
} from '../data/trainer/recreationData.js';
import {
  SKILL_BY_ID,
  canLearnSkill,
  isAptitudeAtLeast,
} from '../data/trainer/skillsCatalog.js';
import {
  TRAINEE_PROFILE_BY_ID,
  getDynamicTazunaRecommendations,
  isRecruitableUma,
  selectRotatingScoutPool,
  type TraineeProfileData,
} from '../data/trainer/traineeProfiles.js';

export { getDynamicTazunaRecommendations, selectRotatingScoutPool };
import type {
  AptitudeRank,
  NegativeConditionId,
  RaceDayOutcome,
  TraineeActiveCondition,
  TraineeMood,
  TraineeRecord,
  TraineeStats,
  TrainerState,
  TrainingHistoryEntry,
  TrainingStatKey,
  UmamusumeCharacter,
  WorldState,
} from '../types/social.js';
import { isTracenTrainerRole } from '../data/personaRoles.js';
import { dayNumberToSimDate } from './simulationCalendar.js';

export type PitchStyle = 'sincere' | 'ambitious' | 'analytical' | 'gentle' | 'bold';

export type TrainerEventKind =
  | 'recruitment-accepted'
  | 'recruitment-declined'
  | 'training'
  | 'training-failed'
  | 'injury'
  | 'rest'
  | 'infirmary'
  | 'skill'
  | 'recreation'
  | 'shrine'
  | 'crane-game'
  | 'lottery'
  | 'hot-spring-ticket'
  | 'race-win'
  | 'race-placed'
  | 'race-lost'
  | 'plan-completed';

export const MOOD_ORDER: TraineeMood[] = ['Awful', 'Bad', 'Normal', 'Good', 'Great'];

export const MOOD_LABELS: Record<TraineeMood, string> = {
  Awful: 'Awful',
  Bad: 'Bad',
  Normal: 'Normal',
  Good: 'Good',
  Great: 'Great',
};

export const MOOD_TRAINING_MULTIPLIER: Record<TraineeMood, number> = {
  Awful: 0.8,
  Bad: 0.9,
  Normal: 1.0,
  Good: 1.1,
  Great: 1.2,
};

export const MOOD_RACE_MULTIPLIER: Record<TraineeMood, number> = {
  Awful: 0.96,
  Bad: 0.98,
  Normal: 1.0,
  Good: 1.02,
  Great: 1.04,
};

export const STAT_LABELS: Record<TrainingStatKey, string> = {
  speed: 'Speed',
  stamina: 'Stamina',
  power: 'Power',
  guts: 'Guts',
  wit: 'Wit',
};

export const CONDITION_CATALOG: Record<
  NegativeConditionId,
  Omit<TraineeActiveCondition, 'detectedDay' | 'recoveryDaysRemaining' | 'inInfirmary'>
> = {
  'practice-poor': {
    id: 'practice-poor',
    name: 'Practice Poor',
    effectSummary: 'Raises training failure risk (+6% failure penalty).',
    severity: 'mild',
    source: 'canon',
  },
  migraine: {
    id: 'migraine',
    name: 'Migraine',
    effectSummary: 'Prevents mood from rising until treated in the Infirmary.',
    severity: 'moderate',
    source: 'canon',
  },
  'night-owl': {
    id: 'night-owl',
    name: 'Night Owl',
    effectSummary: 'Poor sleep drains -10 energy when pushing consecutive sessions.',
    severity: 'mild',
    source: 'canon',
  },
  slacker: {
    id: 'slacker',
    name: 'Slacker',
    effectSummary: 'Risk of zoning out and gaining reduced value from training.',
    severity: 'mild',
    source: 'canon',
  },
  'slow-metabolism': {
    id: 'slow-metabolism',
    name: 'Slow Metabolism',
    effectSummary: 'Speed training gains are halved until cleared at the Infirmary.',
    severity: 'moderate',
    source: 'canon',
  },
  'minor-strain': {
    id: 'minor-strain',
    name: 'Minor Strain',
    effectSummary: 'Overworked leg tension — extra failure risk and energy fatigue until treated.',
    severity: 'serious',
    source: 'gameplay',
  },
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function shiftMood(
  current: TraineeMood,
  step: number,
  activeConditions: TraineeActiveCondition[]
): TraineeMood {
  const hasMigraine = activeConditions.some((c) => c.id === 'migraine');
  if (step > 0 && hasMigraine) return current;
  const idx = MOOD_ORDER.indexOf(current);
  const safeIdx = idx >= 0 ? idx : 2;
  return MOOD_ORDER[clamp(safeIdx + step, 0, MOOD_ORDER.length - 1)];
}

function pickWeighted<T extends { weight: number }>(items: T[], rng: () => number): T {
  const total = items.reduce((sum, item) => sum + Math.max(0, item.weight), 0);
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (const item of items) {
    roll -= Math.max(0, item.weight);
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

function appendHistory(trainee: TraineeRecord, entry: TrainingHistoryEntry): TrainingHistoryEntry[] {
  return [entry, ...(trainee.history || [])].slice(0, 60);
}

export function createInitialTrainerState(): TrainerState {
  return {
    reputation: 0,
    scoutAttempts: {},
    trainees: {},
    inventory: {
      hotSpringTickets: 0,
      plushies: [],
      lotteryRewards: [],
      carrotVouchers: 0,
    },
    totalActionsCompleted: 0,
    pendingActivityFollowups: [],
    lastScoutPoolIds: [],
    scoutRefreshCount: 0,
  };
}

export function ensureTrainerState(state: Pick<WorldState, 'trainer'>): TrainerState {
  const base = createInitialTrainerState();
  const existing = state.trainer;
  if (!existing) return base;
  return {
    ...base,
    ...existing,
    reputation: Number.isFinite(existing.reputation) ? clamp(existing.reputation, 0, 100) : 0,
    scoutAttempts: { ...(existing.scoutAttempts || {}) },
    trainees: { ...(existing.trainees || {}) },
    inventory: {
      hotSpringTickets: Math.max(0, Number(existing.inventory?.hotSpringTickets || 0)),
      plushies: Array.isArray(existing.inventory?.plushies) ? [...existing.inventory.plushies] : [],
      lotteryRewards: Array.isArray(existing.inventory?.lotteryRewards)
        ? [...existing.inventory.lotteryRewards]
        : [],
      carrotVouchers: Math.max(0, Number(existing.inventory?.carrotVouchers || 0)),
    },
    totalActionsCompleted: Math.max(0, Number(existing.totalActionsCompleted || 0)),
    pendingActivityFollowups: Array.isArray(existing.pendingActivityFollowups)
      ? [...existing.pendingActivityFollowups]
      : [],
    lastScoutPoolIds: Array.isArray(existing.lastScoutPoolIds)
      ? [...existing.lastScoutPoolIds]
      : [],
    scoutRefreshCount: Math.max(0, Number(existing.scoutRefreshCount || 0)),
  };
}

export function getTraineeProfile(charId: string): TraineeProfileData | undefined {
  return TRAINEE_PROFILE_BY_ID[charId];
}

export function createTraineeRecord(
  charId: string,
  dayNumber: number,
  recruitmentMethod: TraineeRecord['recruitmentMethod'],
  nowIso = new Date().toISOString()
): TraineeRecord {
  const char = getCharacterById(charId);
  if (!char || !isRecruitableUma(char)) {
    throw new Error(`Character "${charId}" is not an eligible Umamusume trainee.`);
  }
  const profile = TRAINEE_PROFILE_BY_ID[charId];
  if (!profile) {
    throw new Error(`No trainee profile registered for "${charId}".`);
  }

  return {
    charId,
    recruitedAt: nowIso,
    recruitedDay: Math.max(1, dayNumber),
    recruitmentMethod,
    stats: { ...profile.baseStats },
    aptitudes: { ...profile.aptitudes },
    energy: 100,
    maxEnergy: 100,
    mood: 'Good',
    skillPoints: 60,
    learnedSkillIds: [],
    activeConditions: [],
    consecutiveTrainings: 0,
    totalTrainings: 0,
    totalRests: 0,
    totalRaces: 0,
    totalWins: 0,
    history: [
      {
        id: makeId('tr-rec'),
        dayNumber: Math.max(1, dayNumber),
        period: 'morning',
        kind: 'recruitment',
        title: `Officially Signed: ${char.name}`,
        summary: `Joined your Tracen Academy team via ${recruitmentMethod.replace(/-/g, ' ')}.`,
        createdAt: nowIso,
      },
    ],
  };
}

export function buildTazunaOnboardingMessage(
  trainerName: string,
  options?: {
    recruitedIds?: Iterable<string>;
    reputation?: number;
    seed?: number;
  }
): string {
  const dynamicPicks = getDynamicTazunaRecommendations({
    recruitedIds: options?.recruitedIds,
    reputation: options?.reputation ?? 0,
    seed: options?.seed ?? Math.floor(Date.now() / 60_000),
    count: 4,
  });
  const recNames = dynamicPicks.map((p) => p.name).join(', ');
  const rep = Math.round(options?.reputation ?? 0);
  const standingLine =
    rep < 20
      ? `Since you are starting fresh with your new license (Rep ${rep}), building trust with approachable contenders first is the smartest route — formidable stars like Gentildonna expect serious standing and conviction before saying yes.`
      : `With your current standing (Rep ${rep}), you can consider ambitious prospects alongside dependable partners.`;
  return (
    `Congratulations on receiving your official Tracen Academy Trainer license, ${trainerName}! ` +
    `Welcome to the team. Remember our academy motto: "Eclipse first, the rest nowhere." ` +
    `Whenever you're ready, open the Training Hub to review potential trainees, request an introduction, ` +
    `or ask me about any specific Umamusume's aptitudes and temperament. ${
      recNames ? `Right now, ${recNames} stand out as strong matches to check in with first. ` : ''
    }${standingLine} Please don't hesitate to message me anytime!`
  );
}

export const TAZUNA_CHAR_ID = 'tazuna-hayakawa';

export function hasTazunaOnboardingDm(dms: WorldState['dms'] | undefined): boolean {
  const thread = dms?.[TAZUNA_CHAR_ID];
  if (!Array.isArray(thread) || thread.length === 0) return false;
  return thread.some(
    (m) =>
      m &&
      m.senderId === TAZUNA_CHAR_ID &&
      (m.id.startsWith('dm-tazuna-onboard') ||
        /official tracen academy trainer license/i.test(m.text || ''))
  );
}

export function hasTazunaOnboardingNotification(
  notifications: WorldState['notifications'] | undefined
): boolean {
  if (!Array.isArray(notifications)) return false;
  return notifications.some(
    (n) =>
      n &&
      n.actorId === TAZUNA_CHAR_ID &&
      (n.id.startsWith('notif-tazuna-onboard') ||
        n.id.startsWith('notif-tazuna') ||
        /onboarding|trainer license/i.test(n.text || ''))
  );
}

/**
 * Idempotently delivers Tazuna Hayakawa's onboarding DM + notification into the
 * active Trainer universe state, strictly ordered AFTER any earlier starter Uma
 * follow/welcome messages. Also safely recovers incomplete onboarding states
 * (e.g., DM saved without notification or flag set without DM) without ever
 * duplicating existing welcome messages or notifications.
 */
export function ensureTazunaOnboardingInState(
  prev: WorldState,
  nowMs: number = Date.now()
): {
  state: WorldState;
  changed: boolean;
  deliveredDm: boolean;
  deliveredNotification: boolean;
} {
  if (!isTracenTrainerRole(prev.persona?.role)) {
    return { state: prev, changed: false, deliveredDm: false, deliveredNotification: false };
  }

  const existingThread = Array.isArray(prev.dms?.[TAZUNA_CHAR_ID])
    ? prev.dms[TAZUNA_CHAR_ID]
    : [];
  const existingOnboardMsg = existingThread.find(
    (m) =>
      m &&
      m.senderId === TAZUNA_CHAR_ID &&
      (m.id.startsWith('dm-tazuna-onboard') ||
        /official tracen academy trainer license/i.test(m.text || ''))
  );
  const hasDm = Boolean(existingOnboardMsg);
  const hasNotif = hasTazunaOnboardingNotification(prev.notifications);
  const hasFlag = Boolean(prev.trainer?.onboardingSentAt);

  if (hasDm && hasNotif && hasFlag) {
    return { state: prev, changed: false, deliveredDm: false, deliveredNotification: false };
  }

  // Compute guaranteed chronological floor AFTER any starter Uma follow/welcome DM
  let latestExistingMs = 0;
  for (const thread of Object.values(prev.dms || {})) {
    if (!Array.isArray(thread)) continue;
    for (const m of thread) {
      const t = m?.createdAt ? Date.parse(m.createdAt) : 0;
      if (Number.isFinite(t) && t > latestExistingMs) latestExistingMs = t;
    }
  }
  for (const n of prev.notifications || []) {
    const t = n?.createdAt ? Date.parse(n.createdAt) : 0;
    if (Number.isFinite(t) && t > latestExistingMs) latestExistingMs = t;
  }

  const safeMs = Math.max(nowMs, latestExistingMs > 0 ? latestExistingMs + 1500 : nowMs);
  const safeIso = new Date(safeMs).toISOString();
  const nextTrainer = ensureTrainerState(prev);

  let nextDms = prev.dms || {};
  let deliveredDm = false;
  if (!hasDm) {
    const introText = buildTazunaOnboardingMessage(prev.persona.displayName || 'Trainer', {
      recruitedIds: Object.keys(nextTrainer.trainees),
      reputation: nextTrainer.reputation,
      seed: (prev.dayNumber || 1) + 17,
    });
    nextDms = {
      ...nextDms,
      [TAZUNA_CHAR_ID]: [
        ...existingThread,
        {
          id: makeId('dm-tazuna-onboard'),
          senderId: TAZUNA_CHAR_ID,
          text: introText,
          createdAt: safeIso,
          mood: 'Welcoming',
        },
      ].slice(-120),
    };
    deliveredDm = true;
  }

  let nextNotifications = Array.isArray(prev.notifications) ? prev.notifications : [];
  let deliveredNotification = false;
  if (!hasNotif) {
    const notifIso =
      existingOnboardMsg?.createdAt && !deliveredDm
        ? existingOnboardMsg.createdAt
        : safeIso;
    nextNotifications = [
      {
        id: makeId('notif-tazuna-onboard'),
        type: 'dm' as const,
        actorId: TAZUNA_CHAR_ID,
        text: 'sent your Tracen Trainer onboarding briefing!',
        createdAt: notifIso,
        read: false,
      },
      ...nextNotifications,
    ]
      .sort((a, b) => Date.parse(b.createdAt || '') - Date.parse(a.createdAt || ''))
      .slice(0, 50);
    deliveredNotification = true;
  }

  nextTrainer.onboardingSentAt =
    nextTrainer.onboardingSentAt || existingOnboardMsg?.createdAt || safeIso;
  nextTrainer.onboardingUniverseDay =
    nextTrainer.onboardingUniverseDay ?? prev.dayNumber ?? 1;

  return {
    state: {
      ...prev,
      trainer: nextTrainer,
      dms: nextDms,
      notifications: nextNotifications,
    },
    changed: true,
    deliveredDm,
    deliveredNotification,
  };
}

export function buildTazunaInquiryAnswer(
  charId: string,
  bond: number,
  reputation: number
): { ok: boolean; answer: string; recommendedMethod: 'tazuna-introduction' | 'build-trust-first' } {
  const char = getCharacterById(charId);
  if (!char) {
    return {
      ok: false,
      answer: "I'm afraid I couldn't find that name on Tracen's current registry.",
      recommendedMethod: 'build-trust-first',
    };
  }
  if (!isRecruitableUma(char)) {
    return {
      ok: false,
      answer: `${char.name} serves on the academy/staff side rather than competing as a Twinkle Series trainee, so she cannot be added to your Training Roster.`,
      recommendedMethod: 'build-trust-first',
    };
  }
  const profile = TRAINEE_PROFILE_BY_ID[charId];
  if (!profile) {
    return {
      ok: false,
      answer: `I don't have a finalized scouting dossier for ${char.name} just yet.`,
      recommendedMethod: 'build-trust-first',
    };
  }

  const bestDists = (['sprint', 'mile', 'medium', 'long'] as const)
    .filter((k) => profile.aptitudes[k] === 'A' || profile.aptitudes[k] === 'S')
    .map((k) => k.charAt(0).toUpperCase() + k.slice(1));
  const surface =
    profile.aptitudes.turf === 'A' && profile.aptitudes.dirt === 'A'
      ? 'both Turf and Dirt'
      : profile.aptitudes.dirt === 'A'
        ? 'Dirt'
        : 'Turf';
  const growthLabels = (Object.entries(profile.growthBonus) as Array<[TrainingStatKey, number]>)
    .filter(([, bonus]) => bonus > 0)
    .map(([stat, bonus]) => `+${bonus}% ${STAT_LABELS[stat]}`)
    .join(', ');

  const bondGap = Math.max(0, profile.minBondRequired - bond);
  const repGap = Math.max(0, profile.minReputationRequired - reputation);
  const readiness =
    bondGap === 0 && repGap === 0
      ? `Your current standing (Bond ${Math.round(bond)}, Rep ${Math.round(reputation)}) meets her baseline expectations — a ${profile.preferredPitchStyle} pitch would land especially well.`
      : `She currently expects higher trust or standing (${bondGap > 0 ? `+${Math.ceil(bondGap)} Bond` : 'Bond ready'}, ${repGap > 0 ? `+${Math.ceil(repGap)} Trainer Rep` : 'Rep ready'}). Building rapport via DMs, Plans, or other trainees' races first will help tremendously.`;

  return {
    ok: true,
    recommendedMethod: bondGap <= 6 && repGap <= 10 ? 'tazuna-introduction' : 'build-trust-first',
    answer:
      `${char.name} — ${surface} (${bestDists.join('/') || 'Medium'}), ${char.runningStyle} style. ` +
      `Training growth: ${growthLabels || 'Balanced'}. Difficulty: ${profile.difficulty}. ` +
      `${profile.tazunaNote} ${readiness}`,
  };
}

export interface RecruitmentEvaluationInput {
  char: UmamusumeCharacter;
  bond: number;
  reputation: number;
  pitchStyle: PitchStyle;
  pitchNote?: string;
  tazunaIntro: boolean;
  existingTraineeIds: string[];
  alreadyRecruited: boolean;
  rng?: () => number;
}

export interface RecruitmentEvaluationResult {
  accepted: boolean;
  outcome: 'accepted' | 'declined' | 'deferred';
  chancePercent: number;
  reason: string;
  bondDelta: number;
  reputationDelta: number;
  dmReaction: string;
}

export function evaluateRecruitmentAttempt(
  input: RecruitmentEvaluationInput
): RecruitmentEvaluationResult {
  const { char, bond, reputation, pitchStyle, pitchNote, tazunaIntro, alreadyRecruited } = input;
  const rng = input.rng || Math.random;

  if (!isRecruitableUma(char)) {
    return {
      accepted: false,
      outcome: 'declined',
      chancePercent: 0,
      reason: `${char.name} is staff/NPC and cannot join the Training Roster.`,
      bondDelta: 0,
      reputationDelta: 0,
      dmReaction: `${char.name} smiles politely. "I appreciate the enthusiasm, Trainer, though my place is supporting from the sidelines rather than running in the Twinkle Series."`,
    };
  }
  if (alreadyRecruited) {
    return {
      accepted: true,
      outcome: 'accepted',
      chancePercent: 100,
      reason: `${char.name} is already on your Training Roster.`,
      bondDelta: 0,
      reputationDelta: 0,
      dmReaction: `${char.name} blinks in amusement. "We're already signed on the same team, Trainer!"`,
    };
  }

  const profile = TRAINEE_PROFILE_BY_ID[char.id];
  if (!profile) {
    return {
      accepted: false,
      outcome: 'declined',
      chancePercent: 0,
      reason: 'Missing scouting profile.',
      bondDelta: 0,
      reputationDelta: 0,
      dmReaction: `"Let's talk more before making any formal commitments."`,
    };
  }

  const isStyleMatch = pitchStyle === profile.preferredPitchStyle;
  const noteBonus = (pitchNote || '').trim().length >= 18 ? 6 : 0;
  const introBonus = tazunaIntro ? 12 : 0;

  // Enforce strict baseline gates for demanding / exceptional stars (e.g. Gentildonna)
  const effectiveBond = bond + (tazunaIntro ? 4 : 0);
  const effectiveRep = reputation + (tazunaIntro ? 6 : 0);
  const missingBond = Math.max(0, profile.minBondRequired - effectiveBond);
  const missingRep = Math.max(0, profile.minReputationRequired - effectiveRep);

  if (
    (profile.difficulty === 'exceptional' || profile.difficulty === 'demanding') &&
    (missingBond > 4 || missingRep > 8)
  ) {
    const gapText = [
      missingBond > 0 ? `stronger personal trust (needs ~${profile.minBondRequired} Bond)` : '',
      missingRep > 0 ? `proven Trainer standing (needs ~${profile.minReputationRequired} Rep)` : '',
    ]
      .filter(Boolean)
      .join(' and ');
    return {
      accepted: false,
      outcome: 'declined',
      chancePercent: clamp(Math.round(12 - missingBond * 0.25 - missingRep * 0.2), 2, 15),
      reason: `${char.name} requires ${gapText}.`,
      bondDelta: isStyleMatch ? 1.2 : 0.4,
      reputationDelta: 0,
      dmReaction: buildCharacterEventDmFallback(char.id, 'recruitment-declined', {
        pitchStyle,
        reason: gapText,
      }),
    };
  }

  const baseChanceByDifficulty: Record<TraineeProfileData['difficulty'], number> = {
    approachable: 86,
    moderate: 66,
    selective: 48,
    demanding: 34,
    exceptional: 24,
  };

  let chance = baseChanceByDifficulty[profile.difficulty];
  chance += Math.min(28, (bond - profile.minBondRequired) * 1.1);
  chance += Math.min(24, (reputation - profile.minReputationRequired) * 0.75);
  chance += isStyleMatch ? 18 : -10;
  chance += introBonus + noteBonus;
  // Slightly tougher if managing a crowded roster without high standing
  if (input.existingTraineeIds.length >= 4 && reputation < 35) {
    chance -= 8;
  }

  const chancePercent = clamp(Math.round(chance), 5, 96);
  const roll = rng() * 100;

  if (roll < chancePercent) {
    return {
      accepted: true,
      outcome: 'accepted',
      chancePercent,
      reason: `${char.name} accepted your ${pitchStyle} pitch!`,
      bondDelta: profile.difficulty === 'exceptional' ? 4.5 : 2.8,
      reputationDelta: profile.difficulty === 'exceptional' ? 5 : 2,
      dmReaction: buildCharacterEventDmFallback(char.id, 'recruitment-accepted', { pitchStyle }),
    };
  }

  const outcome = chancePercent >= 42 ? 'deferred' : 'declined';
  const reason = !isStyleMatch
    ? `${char.name} wasn't convinced by a ${pitchStyle} approach (prefers ${profile.preferredPitchStyle}).`
    : `${char.name} wants to see more consistency and trust before signing.`;

  return {
    accepted: false,
    outcome,
    chancePercent,
    reason,
    bondDelta: isStyleMatch ? 1.0 : 0.3,
    reputationDelta: 0,
    dmReaction: buildCharacterEventDmFallback(char.id, 'recruitment-declined', {
      pitchStyle,
      reason,
    }),
  };
}

export function calculateTrainingFailureRate(
  energy: number,
  activeConditions: TraineeActiveCondition[],
  stat: TrainingStatKey
): number {
  if (stat === 'wit') {
    // Wit training recovers slight energy and carries far lower injury risk
    return energy >= 30 ? 0 : Math.min(28, Math.round((30 - energy) * 0.8));
  }
  let rate = 0;
  if (energy < 50) {
    rate = Math.round(((50 - energy) / 50) ** 1.45 * 78);
  }
  if (activeConditions.some((c) => c.id === 'practice-poor')) rate += 6;
  if (activeConditions.some((c) => c.id === 'minor-strain')) rate += 12;
  return clamp(rate, 0, 95);
}

export interface TrainingSessionResult {
  trainee: TraineeRecord;
  failed: boolean;
  failureRate: number;
  statDelta: Partial<TraineeStats>;
  energyDelta: number;
  skillPointsDelta: number;
  bondDelta: number;
  reputationDelta: number;
  newCondition?: TraineeActiveCondition;
  summary: string;
}

export function performTrainingSession(
  trainee: TraineeRecord,
  stat: TrainingStatKey,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): TrainingSessionResult {
  const char = getCharacterById(trainee.charId);
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];
  const failureRate = calculateTrainingFailureRate(trainee.energy, trainee.activeConditions, stat);

  const hasNightOwl = trainee.activeConditions.some((c) => c.id === 'night-owl');
  const hasSlacker = trainee.activeConditions.some((c) => c.id === 'slacker');
  const hasSlowMetabolism = trainee.activeConditions.some((c) => c.id === 'slow-metabolism');

  // Base energy delta (Wit slightly restores energy!)
  const baseEnergyCost: Record<TrainingStatKey, number> = {
    speed: -20,
    stamina: -19,
    power: -20,
    guts: -21,
    wit: 8,
  };

  let energyDelta = baseEnergyCost[stat];
  if (hasNightOwl && trainee.consecutiveTrainings >= 1 && stat !== 'wit') {
    energyDelta -= 10;
  }

  const failed = rng() * 100 < failureRate;

  if (failed) {
    const statLoss = -Math.min(trainee.stats[stat], 6 + Math.floor(rng() * 5));
    const statDelta: Partial<TraineeStats> = { [stat]: statLoss };
    const nextStats: TraineeStats = {
      ...trainee.stats,
      [stat]: Math.max(50, trainee.stats[stat] + statLoss),
    };
    const nextConditions = [...trainee.activeConditions];
    let newCondition: TraineeActiveCondition | undefined;

    // Overwork / failure risk can inflict a realistic condition
    const condRoll = rng();
    const condId: NegativeConditionId | null =
      trainee.energy < 22 && condRoll < 0.5
        ? 'minor-strain'
        : condRoll < 0.35
          ? 'practice-poor'
          : condRoll < 0.55
            ? 'migraine'
            : condRoll < 0.72
              ? 'night-owl'
              : null;

    if (condId && !nextConditions.some((c) => c.id === condId)) {
      const def = CONDITION_CATALOG[condId];
      newCondition = {
        ...def,
        detectedDay: dayNumber,
        recoveryDaysRemaining: condId === 'minor-strain' ? 2 : 1,
      };
      nextConditions.push(newCondition);
    }

    const nextMood = shiftMood(trainee.mood, -1, nextConditions);
    const nextEnergy = clamp(trainee.energy + Math.round(energyDelta * 0.5), 0, trainee.maxEnergy);
    const summary = newCondition
      ? `${STAT_LABELS[stat]} session stumbled (${statLoss}) and triggered ${newCondition.name}. Consider Rest or Infirmary.`
      : `${STAT_LABELS[stat]} session went awry (${statLoss}) due to fatigue. Mood dipped to ${MOOD_LABELS[nextMood]}.`;

    const nextTrainee: TraineeRecord = {
      ...trainee,
      stats: nextStats,
      energy: nextEnergy,
      mood: nextMood,
      activeConditions: nextConditions,
      consecutiveTrainings: trainee.consecutiveTrainings + 1,
      totalTrainings: trainee.totalTrainings + 1,
      lastTrainedDay: dayNumber,
      lastTrainedPeriod: period,
      history: appendHistory(trainee, {
        id: makeId('tr-fail'),
        dayNumber,
        period,
        kind: 'training',
        stat,
        title: `${STAT_LABELS[stat]} Training Failed`,
        summary,
        statDelta,
        energyDelta: nextEnergy - trainee.energy,
        failed: true,
        createdAt: nowIso,
      }),
    };

    return {
      trainee: nextTrainee,
      failed: true,
      failureRate,
      statDelta,
      energyDelta: nextEnergy - trainee.energy,
      skillPointsDelta: 0,
      bondDelta: -0.2,
      reputationDelta: 0,
      newCondition,
      summary,
    };
  }

  // Successful session — apply growth bonus, mood multiplier & secondary stat synergy
  const growthPct = profile?.growthBonus[stat] || 0;
  const moodMult = MOOD_TRAINING_MULTIPLIER[trainee.mood];
  const slackerPenalty = hasSlacker && rng() < 0.35 ? 0.55 : 1;
  const metabPenalty = hasSlowMetabolism && stat === 'speed' ? 0.5 : 1;

  const primaryGain = Math.max(
    4,
    Math.round((15 + Math.floor(rng() * 7)) * (1 + growthPct / 100) * moodMult * slackerPenalty * metabPenalty)
  );

  const secondaryMap: Record<TrainingStatKey, TrainingStatKey> = {
    speed: 'power',
    stamina: 'guts',
    power: 'stamina',
    guts: 'speed',
    wit: 'speed',
  };
  const secondaryStat = secondaryMap[stat];
  const secondaryGain = Math.max(2, Math.round((5 + Math.floor(rng() * 4)) * moodMult * slackerPenalty));
  const skillPointsDelta = Math.round((stat === 'wit' ? 16 : 10) + Math.floor(rng() * 6));

  const statDelta: Partial<TraineeStats> = {
    [stat]: primaryGain,
    [secondaryStat]: secondaryGain,
  };
  const nextStats: TraineeStats = {
    ...trainee.stats,
    [stat]: clamp(trainee.stats[stat] + primaryGain, 50, 1200),
    [secondaryStat]: clamp(trainee.stats[secondaryStat] + secondaryGain, 50, 1200),
  };

  // Chance of mild overwork condition if pushing past 4+ consecutive sessions at low energy
  const nextConditions = [...trainee.activeConditions];
  let newCondition: TraineeActiveCondition | undefined;
  if (trainee.consecutiveTrainings >= 4 && trainee.energy < 40 && stat !== 'wit' && rng() < 0.35) {
    const pickId: NegativeConditionId = rng() < 0.5 ? 'night-owl' : 'slow-metabolism';
    if (!nextConditions.some((c) => c.id === pickId)) {
      newCondition = {
        ...CONDITION_CATALOG[pickId],
        detectedDay: dayNumber,
        recoveryDaysRemaining: 1,
      };
      nextConditions.push(newCondition);
    }
  }

  const nextEnergy = clamp(trainee.energy + energyDelta, 0, trainee.maxEnergy);
  const summary =
    `${char?.name || trainee.charId} completed ${STAT_LABELS[stat]} training ` +
    `(+${primaryGain} ${STAT_LABELS[stat]}, +${secondaryGain} ${STAT_LABELS[secondaryStat]}, +${skillPointsDelta} SP)` +
    (newCondition ? ` — warning: developed ${newCondition.name}.` : '.');

  const nextTrainee: TraineeRecord = {
    ...trainee,
    stats: nextStats,
    energy: nextEnergy,
    skillPoints: trainee.skillPoints + skillPointsDelta,
    activeConditions: nextConditions,
    consecutiveTrainings: stat === 'wit' ? trainee.consecutiveTrainings : trainee.consecutiveTrainings + 1,
    totalTrainings: trainee.totalTrainings + 1,
    lastTrainedDay: dayNumber,
    lastTrainedPeriod: period,
    history: appendHistory(trainee, {
      id: makeId('tr-ok'),
      dayNumber,
      period,
      kind: 'training',
      stat,
      title: `${STAT_LABELS[stat]} Training`,
      summary,
      statDelta,
      energyDelta: nextEnergy - trainee.energy,
      skillPointsDelta,
      createdAt: nowIso,
    }),
  };

  return {
    trainee: nextTrainee,
    failed: false,
    failureRate,
    statDelta,
    energyDelta: nextEnergy - trainee.energy,
    skillPointsDelta,
    bondDelta: 0.9,
    reputationDelta: 0.2,
    newCondition,
    summary,
  };
}

export function performRestDay(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): { trainee: TraineeRecord; energyDelta: number; newCondition?: TraineeActiveCondition; summary: string } {
  const roll = rng();
  const baseGain = roll < 0.2 ? 32 : roll < 0.78 ? 50 : 68;
  const nextEnergy = clamp(trainee.energy + baseGain, 0, trainee.maxEnergy);
  const nextConditions = [...trainee.activeConditions];
  let newCondition: TraineeActiveCondition | undefined;

  // Classic rare sleepy setback (Night Owl) on poor rest roll
  if (roll < 0.1 && !nextConditions.some((c) => c.id === 'night-owl')) {
    newCondition = {
      ...CONDITION_CATALOG['night-owl'],
      detectedDay: dayNumber,
      recoveryDaysRemaining: 1,
    };
    nextConditions.push(newCondition);
  }

  const moodBoost = roll >= 0.78 ? 1 : 0;
  const nextMood = moodBoost > 0 ? shiftMood(trainee.mood, moodBoost, nextConditions) : trainee.mood;
  const actualDelta = nextEnergy - trainee.energy;
  const summary =
    roll >= 0.78
      ? `Deep, restorative sleep! Recovered +${actualDelta} Energy and boosted mood to ${MOOD_LABELS[nextMood]}.`
      : newCondition
        ? `Restless sleep (+${actualDelta} Energy) — developed Night Owl.`
        : `Well-earned rest recovered +${actualDelta} Energy and eased fatigue.`;

  return {
    trainee: {
      ...trainee,
      energy: nextEnergy,
      mood: nextMood,
      activeConditions: nextConditions,
      consecutiveTrainings: 0,
      totalRests: trainee.totalRests + 1,
      history: appendHistory(trainee, {
        id: makeId('tr-rest'),
        dayNumber,
        period,
        kind: 'rest',
        title: 'Rest Day',
        summary,
        energyDelta: actualDelta,
        createdAt: nowIso,
      }),
    },
    energyDelta: actualDelta,
    newCondition,
    summary,
  };
}

export function visitInfirmary(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): { trainee: TraineeRecord; curedNames: string[]; energyDelta: number; summary: string } {
  const prevConditions = trainee.activeConditions;
  const curedNames: string[] = [];
  const remaining: TraineeActiveCondition[] = [];

  for (const cond of prevConditions) {
    // Infirmary almost always clears mild/moderate conditions and reduces serious strain
    if (cond.severity !== 'serious' || rng() < 0.72 || cond.recoveryDaysRemaining <= 1) {
      curedNames.push(cond.name);
    } else {
      remaining.push({ ...cond, recoveryDaysRemaining: Math.max(0, cond.recoveryDaysRemaining - 1), inInfirmary: true });
    }
  }

  const nextEnergy = clamp(trainee.energy + 22, 0, trainee.maxEnergy);
  const nextMood = curedNames.length > 0 ? shiftMood(trainee.mood, 1, remaining) : trainee.mood;
  const energyDelta = nextEnergy - trainee.energy;

  const summary =
    curedNames.length > 0
      ? `Infirmary checkup cleared ${curedNames.join(', ')} and restored +${energyDelta} Energy.`
      : remaining.length > 0
        ? `Condition stabilized (+${energyDelta} Energy). One more rest/infirmary visit recommended.`
        : `Preventive medical checkup completed (+${energyDelta} Energy, clear bill of health).`;

  return {
    trainee: {
      ...trainee,
      energy: nextEnergy,
      mood: nextMood,
      activeConditions: remaining,
      consecutiveTrainings: 0,
      history: appendHistory(trainee, {
        id: makeId('tr-inf'),
        dayNumber,
        period,
        kind: 'infirmary',
        title: 'Infirmary Care',
        summary,
        energyDelta,
        createdAt: nowIso,
      }),
    },
    curedNames,
    energyDelta,
    summary,
  };
}

export function learnTraineeSkill(
  trainee: TraineeRecord,
  skillId: string,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  nowIso = new Date().toISOString()
): { ok: boolean; reason?: string; trainee: TraineeRecord; summary: string } {
  const skill = SKILL_BY_ID[skillId];
  if (!skill) {
    return { ok: false, reason: 'Skill not found.', trainee, summary: 'Skill not found.' };
  }
  const check = canLearnSkill(
    skill,
    trainee.stats,
    trainee.aptitudes,
    trainee.skillPoints,
    trainee.learnedSkillIds
  );
  if (!check.ok) {
    return { ok: false, reason: check.reason, trainee, summary: check.reason || 'Cannot learn skill.' };
  }
  const summary = `Learned "${skill.name}" (${skill.cost} SP) — ${skill.effectSummary}`;
  return {
    ok: true,
    summary,
    trainee: {
      ...trainee,
      skillPoints: trainee.skillPoints - skill.cost,
      learnedSkillIds: [...trainee.learnedSkillIds, skill.id],
      history: appendHistory(trainee, {
        id: makeId('tr-skl'),
        dayNumber,
        period,
        kind: 'skill',
        title: `Skill Learned: ${skill.name}`,
        summary,
        skillPointsDelta: -skill.cost,
        createdAt: nowIso,
      }),
    },
  };
}

export function performRecreation(
  trainee: TraineeRecord,
  activityId: Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  nowIso = new Date().toISOString()
): { trainee: TraineeRecord; bondDelta: number; summary: string; activityLabel: string } {
  const def = RECREATION_ACTIVITIES.find((a) => a.id === activityId) || RECREATION_ACTIVITIES[0];
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];
  const isFavorite = profile?.favoriteRecreation === def.id;

  const energyGain = def.energyDelta + (isFavorite ? 6 : 0);
  const nextEnergy = clamp(trainee.energy + energyGain, 0, trainee.maxEnergy);
  const nextMood = shiftMood(trainee.mood, def.moodStep + (isFavorite ? 1 : 0), trainee.activeConditions);
  const bondDelta = Math.round((def.bondDelta + (isFavorite ? 0.8 : 0)) * 10) / 10;
  const spGain = def.skillPointsDelta + (isFavorite ? 8 : 0);
  const summary =
    `${def.label} at ${def.location}${isFavorite ? ' (Favorite!)' : ''}: ` +
    `+${nextEnergy - trainee.energy} Energy, Mood → ${MOOD_LABELS[nextMood]}, +${spGain} SP.`;

  return {
    activityLabel: def.label,
    bondDelta,
    summary,
    trainee: {
      ...trainee,
      energy: nextEnergy,
      mood: nextMood,
      skillPoints: trainee.skillPoints + spGain,
      consecutiveTrainings: 0,
      history: appendHistory(trainee, {
        id: makeId('tr-rec'),
        dayNumber,
        period,
        kind: 'recreation',
        title: def.label,
        summary,
        energyDelta: nextEnergy - trainee.energy,
        skillPointsDelta: spGain,
        createdAt: nowIso,
      }),
    },
  };
}

export function visitShrine(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): { trainee: TraineeRecord; fortune: ShrineFortune; bondDelta: number; summary: string } {
  const fortune = pickWeighted(SHRINE_FORTUNES, rng);
  let nextConditions = [...trainee.activeConditions];
  let clearedNote = '';
  if (fortune.clearsMinorCondition) {
    const idx = nextConditions.findIndex((c) => c.severity === 'mild');
    if (idx >= 0) {
      clearedNote = ` Cleared ${nextConditions[idx].name}!`;
      nextConditions.splice(idx, 1);
    }
  }
  const nextEnergy = clamp(trainee.energy + fortune.energyDelta, 0, trainee.maxEnergy);
  const nextMood = shiftMood(trainee.mood, fortune.moodStep, nextConditions);
  const summary = `Drew ${fortune.jpLabel} (${fortune.label})! ${fortune.blessingNote}${clearedNote}`;

  return {
    fortune,
    bondDelta: fortune.bondDelta,
    summary,
    trainee: {
      ...trainee,
      energy: nextEnergy,
      mood: nextMood,
      skillPoints: trainee.skillPoints + fortune.skillPointsDelta,
      activeConditions: nextConditions,
      consecutiveTrainings: Math.max(0, trainee.consecutiveTrainings - 1),
      history: appendHistory(trainee, {
        id: makeId('tr-shr'),
        dayNumber,
        period,
        kind: 'shrine',
        title: `Shrine Omikuji: ${fortune.label}`,
        summary,
        energyDelta: nextEnergy - trainee.energy,
        skillPointsDelta: fortune.skillPointsDelta,
        createdAt: nowIso,
      }),
    },
  };
}

export function playCraneGame(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): { trainee: TraineeRecord; won: boolean; prize?: PlushiePrize; bondDelta: number; summary: string } {
  const won = rng() < 0.62;
  if (!won) {
    const nextMood = shiftMood(trainee.mood, 0, trainee.activeConditions);
    const summary = 'The claw brushed right past the plushie — close call, still shared a great laugh!';
    return {
      won: false,
      bondDelta: 0.7,
      summary,
      trainee: {
        ...trainee,
        mood: nextMood,
        skillPoints: trainee.skillPoints + 6,
        history: appendHistory(trainee, {
          id: makeId('tr-crn'),
          dayNumber,
          period,
          kind: 'crane-game',
          title: 'Crane Game (Missed)',
          summary,
          skillPointsDelta: 6,
          createdAt: nowIso,
        }),
      },
    };
  }

  const prize = pickWeighted(PLUSHIE_PRIZES, rng);
  const nextMood = shiftMood(trainee.mood, prize.moodStep, trainee.activeConditions);
  const summary = `Caught a ${prize.rarity.toUpperCase()} "${prize.name}"! Mood → ${MOOD_LABELS[nextMood]}, +${prize.skillPointsDelta} SP.`;
  return {
    won: true,
    prize,
    bondDelta: prize.bondDelta,
    summary,
    trainee: {
      ...trainee,
      mood: nextMood,
      skillPoints: trainee.skillPoints + prize.skillPointsDelta,
      history: appendHistory(trainee, {
        id: makeId('tr-crn'),
        dayNumber,
        period,
        kind: 'crane-game',
        title: `Crane Game: ${prize.name}`,
        summary,
        skillPointsDelta: prize.skillPointsDelta,
        createdAt: nowIso,
      }),
    },
  };
}

export function drawLottery(
  trainer: TrainerState,
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): {
  trainer: TrainerState;
  trainee: TraineeRecord;
  prize: LotteryPrize;
  wonHotSpringTicket: boolean;
  bondDelta: number;
  summary: string;
} {
  const prize = pickWeighted(LOTTERY_PRIZES, rng);
  const wonHotSpringTicket = Boolean(prize.grantsHotSpringTicket);
  const nextEnergy = clamp(trainee.energy + prize.energyDelta, 0, trainee.maxEnergy);
  const nextMood = shiftMood(trainee.mood, prize.moodStep, trainee.activeConditions);
  const summary = `${prize.tier}: ${prize.name}! ${prize.description}`;

  const nextTrainee: TraineeRecord = {
    ...trainee,
    energy: nextEnergy,
    mood: nextMood,
    skillPoints: trainee.skillPoints + prize.skillPointsDelta,
    history: appendHistory(trainee, {
      id: makeId('tr-lot'),
      dayNumber,
      period,
      kind: 'lottery',
      title: `Lottery: ${prize.name}`,
      summary,
      energyDelta: nextEnergy - trainee.energy,
      skillPointsDelta: prize.skillPointsDelta,
      createdAt: nowIso,
    }),
  };

  const nextInventory = {
    ...trainer.inventory,
    hotSpringTickets: trainer.inventory.hotSpringTickets + (wonHotSpringTicket ? 1 : 0),
    carrotVouchers: trainer.inventory.carrotVouchers + (prize.grantsCarrotVouchers || 0),
    lotteryRewards: [
      { id: prize.id, name: prize.name, tier: prize.tier, wonAt: nowIso, charId: trainee.charId },
      ...trainer.inventory.lotteryRewards,
    ].slice(0, 40),
  };

  return {
    prize,
    wonHotSpringTicket,
    bondDelta: prize.bondDelta,
    summary,
    trainee: nextTrainee,
    trainer: {
      ...trainer,
      inventory: nextInventory,
      lastLotteryDay: dayNumber,
      trainees: { ...trainer.trainees, [trainee.charId]: nextTrainee },
      totalActionsCompleted: trainer.totalActionsCompleted + 1,
    },
  };
}

export function parseRaceDistanceMeters(distanceStr: string): number {
  const m = String(distanceStr || '').replace(/,/g, '').match(/(\d{3,4})/);
  return m ? Number(m[1]) : 2000;
}

export function getDistanceCategory(distanceStr: string): 'sprint' | 'mile' | 'medium' | 'long' {
  const meters = parseRaceDistanceMeters(distanceStr);
  if (meters <= 1400) return 'sprint';
  if (meters <= 1800) return 'mile';
  if (meters <= 2400) return 'medium';
  return 'long';
}

export interface RaceSuitabilityReport {
  surfaceRank: AptitudeRank;
  distanceCategory: 'sprint' | 'mile' | 'medium' | 'long';
  distanceRank: AptitudeRank;
  styleRank: AptitudeRank;
  overallLabel: 'Ideal Match' | 'Strong Fit' | 'Challenging' | 'Poor Fit';
  scoreBonus: number;
  summary: string;
}

const SURFACE_ACCEL_MULT: Record<AptitudeRank, number> = {
  S: 1.05,
  A: 1.0,
  B: 0.9,
  C: 0.8,
  D: 0.7,
  E: 0.5,
  F: 0.3,
  G: 0.1,
};

const DISTANCE_SPEED_MULT: Record<AptitudeRank, number> = {
  S: 1.05,
  A: 1.0,
  B: 0.9,
  C: 0.8,
  D: 0.6,
  E: 0.4,
  F: 0.2,
  G: 0.1,
};

export function evaluateRaceSuitability(
  trainee: TraineeRecord,
  race: RaceEvent
): RaceSuitabilityReport {
  const char = getCharacterById(trainee.charId);
  const surfaceKey = race.surface.toLowerCase() === 'dirt' ? 'dirt' : 'turf';
  const distanceCategory = getDistanceCategory(race.distance);
  const styleKey =
    char?.runningStyle === 'Front'
      ? 'front'
      : char?.runningStyle === 'Pace'
        ? 'pace'
        : char?.runningStyle === 'Late'
          ? 'late'
          : 'end';

  const surfaceRank = trainee.aptitudes[surfaceKey];
  const distanceRank = trainee.aptitudes[distanceCategory];
  const styleRank = trainee.aptitudes[styleKey];

  const isOptimal = isAptitudeAtLeast(surfaceRank, 'A') && isAptitudeAtLeast(distanceRank, 'A');
  const isSolid = isAptitudeAtLeast(surfaceRank, 'B') && isAptitudeAtLeast(distanceRank, 'B');
  const isRough = !isAptitudeAtLeast(surfaceRank, 'D') || !isAptitudeAtLeast(distanceRank, 'D');

  const overallLabel: RaceSuitabilityReport['overallLabel'] = isOptimal
    ? 'Ideal Match'
    : isSolid
      ? 'Strong Fit'
      : isRough
        ? 'Poor Fit'
        : 'Challenging';

  const scoreBonus = Math.round(
    (SURFACE_ACCEL_MULT[surfaceRank] * DISTANCE_SPEED_MULT[distanceRank] - 0.6) * 140
  );

  return {
    surfaceRank,
    distanceCategory,
    distanceRank,
    styleRank,
    overallLabel,
    scoreBonus,
    summary: `${race.surface} (${surfaceRank}) · ${distanceCategory.toUpperCase()} (${distanceRank}) · ${char?.runningStyle || 'Pace'} (${styleRank})`,
  };
}

export function getUpcomingMatchingRaces(
  dayNumber: number,
  epochDateKey: string | undefined,
  trainee?: TraineeRecord,
  windowDays = 45
): Array<{ race: RaceEvent; daysAway: number; suitability?: RaceSuitabilityReport }> {
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const list = JRA_RACE_CALENDAR.map((race) => {
    const delta = getCyclicDayDelta(sim.month, sim.day, race.month, race.day);
    return {
      race,
      daysAway: delta,
      suitability: trainee ? evaluateRaceSuitability(trainee, race) : undefined,
    };
  })
    .filter((entry) => entry.daysAway >= 0 && entry.daysAway <= windowDays)
    .sort((a, b) => a.daysAway - b.daysAway);
  return list.slice(0, 12);
}

export function simulateRaceDay(params: {
  trainee: TraineeRecord;
  race: RaceEvent;
  encouragement: 'calm' | 'hype' | 'tactical';
  dayNumber: number;
  simDateKey?: string;
  rng?: () => number;
  nowIso?: string;
}): { trainee: TraineeRecord; outcome: RaceDayOutcome } {
  const { trainee, race, encouragement, dayNumber, simDateKey } = params;
  const rng = params.rng || Math.random;
  const nowIso = params.nowIso || new Date().toISOString();
  const char = getCharacterById(trainee.charId);
  const suitability = evaluateRaceSuitability(trainee, race);
  const distMeters = parseRaceDistanceMeters(race.distance);
  const moodMult = MOOD_RACE_MULTIPLIER[trainee.mood];
  const surfaceMult = SURFACE_ACCEL_MULT[suitability.surfaceRank];
  const distMult = DISTANCE_SPEED_MULT[suitability.distanceRank];

  // Skill activation chance scaled by Wit (classic GameTora formula flavor)
  const witFactor = Math.max(0.28, 1 - 90 / (trainee.stats.wit + 130));
  const triggeredSkills: string[] = [];
  let skillScoreBonus = 0;
  let staminaSaveTotal = 0;

  for (const skillId of trainee.learnedSkillIds) {
    const skill = SKILL_BY_ID[skillId];
    if (!skill) continue;
    const styleOk =
      !skill.preferredStyles ||
      (char?.runningStyle ? skill.preferredStyles.includes(char.runningStyle) : true);
    const distOk = !skill.preferredDistances || skill.preferredDistances.includes(suitability.distanceCategory);
    const surfOk =
      !skill.preferredSurface || skill.preferredSurface === race.surface.toLowerCase();
    if (!styleOk || !distOk || !surfOk) continue;

    const procChance = clamp(witFactor + (encouragement === 'tactical' ? 0.1 : 0), 0.25, 0.96);
    if (rng() < procChance) {
      triggeredSkills.push(skill.name);
      skillScoreBonus += skill.raceBonus;
      staminaSaveTotal += skill.staminaSave || 0;
    }
  }

  // Rushed (Kakari) check reduced by Wit + Calm encouragement + Focus/Concentration
  const hasFocus = trainee.learnedSkillIds.some((id) => id === 'focus' || id === 'concentration');
  const rushedChance = clamp(
    0.26 - trainee.stats.wit / 2200 - (encouragement === 'calm' ? 0.08 : 0) - (hasFocus ? 0.08 : 0),
    0.02,
    0.32
  );
  const rushedPenalty = rng() < rushedChance;

  // Stamina HP pool check scaled by distance
  const staminaRequired = Math.max(110, Math.round(distMeters * 0.088));
  const effectiveStamina = trainee.stats.stamina + staminaSaveTotal + (rushedPenalty ? -55 : 0);
  const staminaSufficient = effectiveStamina >= staminaRequired * 0.86;
  const staminaShortfallPenalty = staminaSufficient
    ? 0
    : Math.min(180, (staminaRequired * 0.86 - effectiveStamina) * 1.15);

  // Guts duel on final straight
  const gutsDuelTriggered = trainee.stats.guts >= 140 && rng() < 0.45 + (encouragement === 'hype' ? 0.2 : 0);
  const gutsBonus = gutsDuelTriggered ? Math.round(trainee.stats.guts * 0.16) : 0;

  // Effective rating scaled by surface (accel), distance (top speed) & mood
  const baseStatScore =
    trainee.stats.speed * 0.36 * distMult +
    trainee.stats.stamina * 0.22 +
    trainee.stats.power * 0.24 * surfaceMult +
    trainee.stats.guts * 0.1 +
    trainee.stats.wit * 0.08;

  const gradeTarget =
    race.grade === 'G1' ? 215 : race.grade === 'G2' ? 175 : race.grade === 'G3' ? 145 : 115;

  const encBonus =
    encouragement === 'hype' ? 18 : encouragement === 'tactical' ? 12 : 10;

  const luckVariance = (rng() - 0.42) * 58;
  const finalScore = Math.round(
    (baseStatScore + skillScoreBonus + gutsBonus + encBonus + luckVariance - staminaShortfallPenalty - (rushedPenalty ? 18 : 0)) *
      moodMult
  );

  const fieldSize = race.grade === 'G1' ? 18 : race.grade === 'G2' ? 16 : 14;
  const diff = finalScore - gradeTarget;
  let finishPosition: number;
  if (diff >= 55) finishPosition = 1;
  else if (diff >= 32) finishPosition = 2;
  else if (diff >= 12) finishPosition = 3;
  else if (diff >= -12) finishPosition = 4 + Math.floor(rng() * 3);
  else if (diff >= -40) finishPosition = 7 + Math.floor(rng() * 4);
  else finishPosition = clamp(11 + Math.floor(rng() * (fieldSize - 10)), 11, fieldSize);

  const status: RaceDayOutcome['status'] =
    finishPosition === 1 ? 'won' : finishPosition <= 3 ? 'placed' : 'lost';

  const winMult = status === 'won' ? 1.5 : status === 'placed' ? 1.1 : 0.7;
  const statGain: Partial<TraineeStats> = {
    speed: Math.round(6 * winMult),
    power: Math.round(5 * winMult),
    guts: Math.round((gutsDuelTriggered ? 7 : 4) * winMult),
  };
  const skillPointsGain = Math.round((race.grade === 'G1' ? 48 : race.grade === 'G2' ? 36 : 28) * winMult);
  const energyCost = race.grade === 'G1' ? 24 : 18;
  const bondDelta = status === 'won' ? 3.5 : status === 'placed' ? 1.8 : 0.8;
  const reputationDelta =
    status === 'won' ? (race.grade === 'G1' ? 9 : race.grade === 'G2' ? 5 : 3) : status === 'placed' ? 2 : 0.5;

  const eventKind: TrainerEventKind =
    status === 'won' ? 'race-win' : status === 'placed' ? 'race-placed' : 'race-lost';
  const reactionText = buildCharacterEventDmFallback(trainee.charId, eventKind, {
    raceName: race.name,
    finishPosition,
  });

  const nextStats: TraineeStats = {
    speed: clamp(trainee.stats.speed + (statGain.speed || 0), 50, 1200),
    stamina: trainee.stats.stamina,
    power: clamp(trainee.stats.power + (statGain.power || 0), 50, 1200),
    guts: clamp(trainee.stats.guts + (statGain.guts || 0), 50, 1200),
    wit: trainee.stats.wit,
  };
  const nextEnergy = clamp(trainee.energy - energyCost, 0, trainee.maxEnergy);
  const nextMood = shiftMood(trainee.mood, status === 'won' ? 1 : status === 'lost' ? -1 : 0, trainee.activeConditions);

  const outcome: RaceDayOutcome = {
    raceId: race.id,
    raceName: race.name,
    grade: race.grade,
    charId: trainee.charId,
    finishPosition,
    fieldSize,
    status,
    score: finalScore,
    staminaSufficient,
    triggeredSkills,
    rushedPenalty,
    gutsDuelTriggered,
    suitabilitySummary: suitability.summary,
    encouragementChoice: encouragement,
    reactionText,
    statGain,
    skillPointsGain,
    energyCost,
    bondDelta,
    reputationDelta,
    simDateKey,
    recordedAt: nowIso,
  };

  const nextTrainee: TraineeRecord = {
    ...trainee,
    stats: nextStats,
    energy: nextEnergy,
    mood: nextMood,
    skillPoints: trainee.skillPoints + skillPointsGain,
    totalRaces: trainee.totalRaces + 1,
    totalWins: trainee.totalWins + (status === 'won' ? 1 : 0),
    scheduledRaceId: undefined,
    history: appendHistory(trainee, {
      id: makeId('tr-race'),
      dayNumber,
      period: 'afternoon',
      kind: 'race',
      title: `${race.name} (${race.grade}) — #${finishPosition}`,
      summary: `Finished ${finishPosition}/${fieldSize} (${suitability.overallLabel}). ${
        triggeredSkills.length > 0 ? `Skills: ${triggeredSkills.join(', ')}. ` : ''
      }${!staminaSufficient ? 'Low stamina fade late. ' : ''}${rushedPenalty ? 'Rushed early. ' : ''}`,
      statDelta: statGain,
      energyDelta: nextEnergy - trainee.energy,
      skillPointsDelta: skillPointsGain,
      createdAt: nowIso,
    }),
  };

  return { trainee: nextTrainee, outcome };
}

/**
 * Character-voiced DM fallback reactions (strictly individual, alphabetical key order).
 * Used whenever Gemini isn't available AND as seed flavor for AI prompts.
 */
const CHARACTER_SPECIFIC_REACTIONS: Record<string, Partial<Record<TrainerEventKind, string>>> = {
  'admire-vega': {
    'recruitment-accepted': "…Fine. If you truly understand why I keep running toward those stars, don't make me regret trusting you.",
    'recruitment-declined': "I'm sorry. I can't put something this heavy in just anyone's hands yet.",
    'race-win': "We won. …Thank you for staying quiet beside me before the gate opened.",
    'crane-game': "Wait—you actually caught that plush? …I'm keeping it on my shelf.",
  },
  'gentildonna': {
    'recruitment-accepted': "Hmph. You finally demonstrated ambition worthy of my stride. Very well — let us shatter every standard at Tracen together.",
    'recruitment-declined': "You are earnest, I will grant you that. Return when your standing and conviction can match a champion who expects absolute dominance.",
    'training': "Acceptable effort, Trainer. Next session, raise the load — I did not come here to plateau.",
    'race-win': "Of course we prevailed. Still, that split on the backstretch can be sharpened further. Prepare my next schedule.",
    'hot-spring-ticket': "A golden Yukoma ticket? How unexpectedly charming. Clear a weekend — even strength deserves refinement.",
    'lottery': "A raffle? Well, I suppose even humble diversions can be entertaining in the right company.",
  },
  'gold-ship': {
    'recruitment-accepted': "WOOHOO! Contract sealed in invisible squid ink! Hope you packed snacks and backup ankles, Trainer!",
    'race-win': "BOOM! Victory lap straight through the carrot buffet! Tell the reporters I'm accepting bribes in yakisoba!",
    'training-failed': "Whoopsie, tripped over my own dramatic entrance! Call Tazuna before she figures out what I broke!",
    'hot-spring-ticket': "HOT SPRING TIME!! Pack the inflatable duck, we're invading Yukoma Inn at dawn!",
  },
  'haru-urara': {
    'recruitment-accepted': "Yayyy!! Let's run together tons and tons, Trainer! I promise to give my biggest smile every race!",
    'race-win': "WE WON!! Did you see?! I ran all the way to the front and never stopped grinning!",
    'race-lost': "Aww, not first today—but we ran super hard together! Next time I'll catch 'em for sure!",
    'crane-game': "Whoa!! You got the cute plushie! It's gonna cheer for me from my dorm bed!",
  },
  'ikuno-dictus': {
    'recruitment-accepted': "Understood, Trainer. Your planning is commendably orderly. Let us review our conditioning milestones carefully.",
    'training': "Excellent pacing on that set. Keeping our logs accurate is the surest path to durability.",
    'infirmary': "Thank you for scheduling the checkup promptly. Preventive care keeps a career intact.",
    'race-win': "Execution matched our race blueprint precisely. Let's analyze the final 400m before celebrating.",
    'recreation': "An unscheduled break was surprisingly restorative. I appreciate your attentiveness to balance.",
  },
  'mejiro-bright': {
    'recruitment-accepted': "Oh my… thank you ever so much, Trainer. Shall we walk forward gently at our own cozy pace?",
    'shrine': "What a serene breeze by the torii gate… I'm glad I could share that quiet wish with you.",
    'race-win': "Hehe, we actually finished first~ Thank you for never rushing me when I needed my rhythm.",
    'lottery': "Oh, look at the little wooden drum spin~ Whatever we win, it's lovely doing it together.",
    'hot-spring-ticket': "My goodness, a real hot spring voucher… How wonderful it will be to soak slowly and unwind together.",
  },
  'special-week': {
    'recruitment-accepted': "Thank you so much, Trainer! I'll work twice as hard to become the #1 Umamusume in Japan!",
    'race-win': "We did it!! Both of my moms are going to be so happy! Thank you for believing in me!",
    'recreation': "That meal was incredible! I feel like I could run ten extra laps right now!",
  },
  'tokai-teio': {
    'recruitment-accepted': "Hehe, smart choice signing the future undefeated legend! Let's go win everything together, Trainer!",
    'race-win': "Did you see that step on the final straight?! Nobody tops Team Teio today!",
    'infirmary': "Ugh, sitting still is boring… thanks for checking on me so fast, Trainer. I'll be bouncing back in no time!",
  },
};

export function buildCharacterEventDmFallback(
  charId: string,
  eventKind: TrainerEventKind,
  context: {
    statLabel?: string;
    raceName?: string;
    finishPosition?: number;
    prizeName?: string;
    activityLabel?: string;
    fortuneLabel?: string;
    pitchStyle?: string;
    reason?: string;
    planTitle?: string;
  } = {}
): string {
  const specific = CHARACTER_SPECIFIC_REACTIONS[charId]?.[eventKind];
  if (specific) return specific;

  const char = getCharacterById(charId);
  const name = char?.name || 'Uma';
  const styleHint = (char?.personality || '').split(',')[0].trim().toLowerCase();
  const catchLine = char?.catchphrase ? ` "${char.catchphrase}"` : '';

  switch (eventKind) {
    case 'recruitment-accepted':
      return `I'm glad you came to me with that ${context.pitchStyle || 'sincere'} pitch! Let's aim high together from today on, Trainer.${catchLine}`;
    case 'recruitment-declined':
      return `I appreciate you speaking up, though I'm not ready to sign just yet${context.reason ? ` — ${context.reason}` : ''}. Let's stay in touch and keep building trust.`;
    case 'training':
      return `Good ${context.statLabel || 'training'} block today! Feeling sharper already — let me know what's next on the board.`;
    case 'training-failed':
      return `Oof… today's ${context.statLabel || 'session'} didn't go as planned. Sorry for making you worry — I'll shake it off after resting.`;
    case 'injury':
      return `Ugh, I think I pushed a little too hard out there. Thanks for noticing right away — should we swing by the Infirmary?`;
    case 'rest':
      return `That rest day was honestly just what my legs needed. Feeling way lighter now — ready whenever you are!`;
    case 'infirmary':
      return `All patched up from the Infirmary checkup! Thanks for keeping an eye on my condition instead of rushing me back out.`;
    case 'skill':
      return `New technique is finally clicking into place! Can't wait to test it out on the track next race.`;
    case 'recreation':
      return `Thanks for today's ${context.activityLabel || 'outing'}! It felt really good to step away from the stopwatch for a bit — I'm glad we went together.`;
    case 'shrine':
      return `Still thinking about that ${context.fortuneLabel || 'fortune'} at the shrine earlier. Somehow everything feels calmer after going with you.`;
    case 'crane-game':
      return context.prizeName
        ? `No way, we actually won "${context.prizeName}"! I'm definitely keeping this right next to my desk.`
        : `Haha, that crane claw really fooled us! Let's get a rematch sometime soon.`;
    case 'lottery':
      return context.prizeName
        ? `That raffle spin was so fun — "${context.prizeName}" isn't bad at all! Let's celebrate back at camp.`
        : `Fun little break spinning the town lottery with you!`;
    case 'hot-spring-ticket':
      return `Wait — we ACTUALLY drew the Hot Spring Ticket?! I still can't believe it! Let's make sure we save it for a proper trip to Yukoma Inn!`;
    case 'race-win':
      return `1st place in the ${context.raceName || 'race'}! We pulled it off together, Trainer — thank you for calling the shot from the paddock!`;
    case 'race-placed':
      return `Top three finish (${context.finishPosition || 2}nd) in the ${context.raceName || 'race'}! So close to the crown — let's sharpen up and take 1st next time.`;
    case 'race-lost':
      return `${context.finishPosition ? `#${context.finishPosition}` : 'Tough finish'} in the ${context.raceName || 'race'} today… I'm frustrated, sure, but I'm not done. Help me come back stronger.`;
    case 'plan-completed':
      return `That ${context.planTitle || 'plan'} we just wrapped up was genuinely awesome${styleHint ? ` — definitely glad I spent time with someone who gets my pace` : ''}. Let's do something again soon!`;
    default:
      return `${name} smiles warmly. "Thanks for today, Trainer. Let's keep making great memories at Tracen!"`;
  }
}

export function getAllRecruitableCharacters(): UmamusumeCharacter[] {
  return UMAMUSUME_CHARACTERS.filter(isRecruitableUma).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}
