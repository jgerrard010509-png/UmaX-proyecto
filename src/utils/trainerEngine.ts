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
import {
  JRA_RACE_CALENDAR,
  getForwardCyclicDayDelta,
  getRaceDistanceCategory,
  getRaceGradeLabel,
  resolveCanonicalRaceId,
  type RaceEvent,
} from '../data/racesLorebook.js';
import {
  ALL_RACES_CALENDAR,
  COUNTRY_RACING_PROFILES,
  INTERNATIONAL_INVITATION_TEMPLATES,
  getAnyRaceById,
  getCharacterInternationalDialogue,
} from '../data/trainer/internationalRaces.js';
import {
  CRANE_GAME_ROUNDS,
  INVENTORY_ITEM_CATALOG,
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
  EVOLVED_SKILL_BY_ID,
  SKILL_BY_ID,
  canEvolveSkill,
  canLearnSkill,
  isAptitudeAtLeast,
} from '../data/trainer/skillsCatalog.js';
import { generateRaceField } from '../data/trainer/mobRunners.js';
import { getCharacterRaceVictoryMessage } from '../data/trainer/raceVictoryMessages.js';
import {
  getCharacterRaceLostMessage,
  getCharacterRacePlacedMessage,
} from '../data/trainer/raceDefeatMessages.js';
import {
  TRAINEE_PROFILE_BY_ID,
  getDynamicTazunaRecommendations,
  isRecruitableUma,
  selectRotatingScoutPool,
  type TraineeProfileData,
} from '../data/trainer/traineeProfiles.js';

import {
  GIANT_CHARACTER_PLUSHIES,
  GIANT_PLUSHIE_BY_CHAR_ID,
  ORDINARY_CHARACTER_PLUSHIES,
  ORDINARY_PLUSHIE_BY_CHAR_ID,
  pickNonRepeatingOwnPlushieReaction,
} from '../data/trainer/plushieCatalog.js';
import {
  CHARACTER_OBJECTIVES_BY_ID,
  buildInitialObjectivesForTrainee,
} from '../data/trainer/characterObjectives.js';
import { ROMANTIC_ROUTE_BY_ID, type RouteSceneDefinition } from '../data/trainer/romanticRoutes.js';
import { TRAINING_DIALOGUE_BY_ID } from '../data/trainer/trainingDialogue.js';
import { isProtectedCharacter } from '../data/relationships/protectedCharacters.js';
import { getDocumentedRivalsForCharacter } from '../data/relationships/characterConnections.js';
import type { RelationshipDimensionKey } from '../data/relationships/relationshipDimensions.js';

export { getDynamicTazunaRecommendations, selectRotatingScoutPool };
import type {
  AptitudeRank,
  CareerEventHistoryRecord,
  CareerLogEntry,
  CraneGameRoundResult,
  CraneGameSessionResult,
  DailyActionState,
  DynamicCareerEvent,
  DynamicCareerEventChoice,
  InjurySeverity,
  InternationalInvitation,
  ItemRarity,
  NegativeConditionId,
  OverseasTripState,
  PlushieCollectionEntry,
  RaceConditions,
  RaceDayOutcome,
  RaceHistoryRecord,
  RaceInjuryAssessment,
  RomanticRouteProgress,
  SavedPaddockCall,
  ScenarioId,
  TraineeActiveCondition,
  TraineeCareerStatus,
  TraineeMood,
  TraineeObjective,
  TraineeRecord,
  TraineeStats,
  TrainerInventoryItem,
  TrainerState,
  TrainerTempEffect,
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
  | 'career-ending-injury'
  | 'retired'
  | 'scenario-completed'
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
  | 'overseas-arrival'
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

export type MedicalConditionId =
  | 'practice-poor'
  | 'migraine'
  | 'night-owl'
  | 'slacker'
  | 'slow-metabolism'
  | 'minor-strain';

export const CONDITION_CATALOG: Record<
  MedicalConditionId,
  Omit<TraineeActiveCondition, 'detectedDay' | 'recoveryDaysRemaining' | 'inInfirmary'>
> = {
  'practice-poor': {
    id: 'practice-poor',
    name: 'Practice Poor',
    effectSummary: 'Raises training failure risk (+6% failure penalty).',
    severity: 'mild',
    injurySeverity: 'temp-condition',
    isMedicalCondition: true,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsRequired: 1,
    source: 'canon',
  },
  migraine: {
    id: 'migraine',
    name: 'Migraine',
    effectSummary: 'Prevents mood from rising until treated in the Infirmary.',
    severity: 'moderate',
    injurySeverity: 'temp-condition',
    isMedicalCondition: true,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsRequired: 1,
    source: 'canon',
  },
  'night-owl': {
    id: 'night-owl',
    name: 'Night Owl',
    effectSummary: 'Poor sleep drains -10 energy when pushing consecutive sessions.',
    severity: 'mild',
    injurySeverity: 'temp-condition',
    isMedicalCondition: true,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsRequired: 1,
    source: 'canon',
  },
  slacker: {
    id: 'slacker',
    name: 'Slacker',
    effectSummary: 'Risk of zoning out and gaining reduced value from training.',
    severity: 'mild',
    injurySeverity: 'temp-condition',
    isMedicalCondition: true,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsRequired: 1,
    source: 'canon',
  },
  'slow-metabolism': {
    id: 'slow-metabolism',
    name: 'Slow Metabolism',
    effectSummary: 'Speed training gains are halved until cleared at the Infirmary.',
    severity: 'moderate',
    injurySeverity: 'temp-condition',
    isMedicalCondition: true,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsRequired: 1,
    source: 'canon',
  },
  'minor-strain': {
    id: 'minor-strain',
    name: 'Minor Strain',
    effectSummary: 'Overworked leg tension — extra failure risk and energy fatigue until treated.',
    severity: 'serious',
    injurySeverity: 'moderate-injury',
    isMedicalCondition: true,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsRequired: 2,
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

export const DAILY_LIMITS = {
  maxTurnsPerDay: 3,
  maxTrainingsPerDay: 2,
  maxRecreationsPerDay: 1,
  maxSpecialRecreationsPerDay: 1,
  maxInfirmaryPerDay: 1,
} as const;

export const SCENARIO_LABELS: Record<ScenarioId, string> = {
  'ura-finals': 'URA Finals',
  'unity-cup': 'Unity Cup (Aoharu Hai)',
  'make-a-new-track': 'Make a New Track',
  'grand-live': 'Grand Live',
  'grand-masters': 'Grand Masters',
};

export type TrainerActionKind =
  | 'training'
  | 'rest'
  | 'infirmary'
  | 'recreation'
  | 'shrine'
  | 'crane-game'
  | 'lottery'
  | 'race';

export type TrainerActionBlockCode =
  | 'ok'
  | 'retired'
  | 'injured'
  | 'day-full'
  | 'training-limit'
  | 'recreation-limit'
  | 'special-recreation-limit'
  | 'infirmary-limit'
  | 'infirmary-ineligible'
  | 'race-done'
  | 'energy-depleted'
  | 'mandatory-race-due';

export function isTraineeRetired(trainee: Pick<TraineeRecord, 'careerStatus'> | undefined): boolean {
  if (!trainee) return false;
  return (
    trainee.careerStatus === 'retired-manual' ||
    trainee.careerStatus === 'retired-injury' ||
    trainee.careerStatus === 'completed-ura' ||
    trainee.careerStatus === 'completed-scenario'
  );
}

export const NEGATIVE_SKILL_REMOVE_SP_COST = 50;

export const RACETRACK_HANDEDNESS: Record<string, 'left' | 'right'> = {
  // Japan (Left / Counter-Clockwise)
  Tokyo: 'left',
  Chukyo: 'left',
  Niigata: 'left',
  Kawasaki: 'left',
  Morioka: 'left',
  Funabashi: 'left',
  // Japan (Right / Clockwise)
  Nakayama: 'right',
  Hanshin: 'right',
  Kyoto: 'right',
  Fukushima: 'right',
  Kokura: 'right',
  Sapporo: 'right',
  Hakodate: 'right',
  Oi: 'right',
  Mombetsu: 'right',
  'Rotating NAR Track': 'right',
  // USA (Left)
  Aqueduct: 'left',
  'Belmont Park': 'left',
  'Churchill Downs': 'left',
  'Colonial Downs': 'left',
  'Del Mar': 'left',
  'Gulfstream Park': 'left',
  Keeneland: 'left',
  Pimlico: 'left',
  'Rotating US Host Track': 'left',
  'Santa Anita': 'left',
  Saratoga: 'left',
  // UAE / Saudi Arabia (Left)
  Meydan: 'left',
  'King Abdulaziz (Riyadh)': 'left',
  // Hong Kong (Right)
  'Sha Tin': 'right',
  'Happy Valley': 'right',
  // France
  ParisLongchamp: 'right',
  Chantilly: 'right',
  Deauville: 'right',
  'Saint-Cloud': 'left',
  // UK & Ireland
  Ascot: 'right',
  Goodwood: 'right',
  Newmarket: 'right',
  Sandown: 'right',
  Windsor: 'right',
  'The Curragh': 'right',
  York: 'left',
  Doncaster: 'left',
  'Epsom Downs': 'left',
  Newbury: 'left',
  Haydock: 'left',
  Leopardstown: 'left',
  // Germany
  'Baden-Baden (Iffezheim)': 'left',
  Cologne: 'left',
  Dusseldorf: 'left',
  'Hamburg-Horn': 'left',
  Munich: 'left',
  Hoppegarten: 'right',
  // Australia & New Zealand
  Caulfield: 'left',
  Flemington: 'left',
  'Moonee Valley': 'left',
  Randwick: 'right',
  Rosehill: 'right',
  'Eagle Farm': 'right',
  Ellerslie: 'right',
  'Pukekohe Park': 'right',
  Awapuni: 'left',
  Hastings: 'left',
  'Riccarton Park': 'left',
  'Te Rapa': 'left',
  Trentham: 'left',
  // South Africa
  'Greyville (South Africa)': 'right',
  Turffontein: 'right',
  Kenilworth: 'left',
};

export function getRacetrackHandedness(racetrack?: string): 'left' | 'right' {
  if (!racetrack) return 'right';
  return RACETRACK_HANDEDNESS[racetrack] || 'right';
}

export function getRaceSeason(month: number): 'Spring' | 'Summer' | 'Fall' | 'Winter' {
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Fall';
  return 'Winter';
}

function slugifyTrackForId(track: string): string {
  return track
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createRaceNegativeCondition(params: {
  id: NegativeConditionId;
  name: string;
  effectSummary: string;
  affectedStat: TrainingStatKey;
  statPenalty?: number;
  raceContextTag: string;
  detectedDay: number;
  narrativeNote?: string;
}): TraineeActiveCondition {
  const penalty = params.statPenalty ?? 40;
  return {
    id: params.id,
    name: params.name,
    effectSummary: params.effectSummary,
    detectedDay: params.detectedDay,
    severity: 'mild',
    isMedicalCondition: true,
    isCareerEnding: false,
    blocksTraining: false,
    blocksRacing: false,
    treatmentVisitsCompleted: 0,
    treatmentVisitsRequired: 1,
    recoveryDaysRemaining: 99,
    source: 'gameplay',
    category: 'race-negative',
    isPurpleSkill: true,
    affectedStat: params.affectedStat,
    statPenalty: penalty,
    raceContextTag: params.raceContextTag,
    removableWithSp: true,
    removeSpCost: NEGATIVE_SKILL_REMOVE_SP_COST,
    narrativeNote: params.narrativeNote,
  };
}

export function isNegativeRaceCondition(c: TraineeActiveCondition): boolean {
  return Boolean(c.isPurpleSkill || c.category === 'race-negative');
}

export function getTraineeNegativeSkills(trainee: TraineeRecord): TraineeActiveCondition[] {
  return (trainee.activeConditions || []).filter(isNegativeRaceCondition);
}

export function getTraineeStatModifiers(trainee: TraineeRecord): {
  penalties: Record<TrainingStatKey, number>;
  reasonsByStat: Record<TrainingStatKey, string[]>;
} {
  const penalties: Record<TrainingStatKey, number> = {
    speed: 0,
    stamina: 0,
    power: 0,
    guts: 0,
    wit: 0,
  };
  const reasonsByStat: Record<TrainingStatKey, string[]> = {
    speed: [],
    stamina: [],
    power: [],
    guts: [],
    wit: [],
  };
  for (const cond of trainee.activeConditions || []) {
    if (!cond.affectedStat) continue;
    const pen = Math.max(0, cond.statPenalty ?? (isNegativeRaceCondition(cond) ? 40 : 0));
    if (pen <= 0) continue;
    penalties[cond.affectedStat] += pen;
    reasonsByStat[cond.affectedStat].push(`${cond.name} (-${pen})`);
  }
  return { penalties, reasonsByStat };
}

export const NORMAL_STAT_CAP = 1200;
export const MAX_OVERCAP_STAT = 2000;

export const SCENARIO_STAT_CAP_BONUS: Record<ScenarioId, number> = {
  'ura-finals': 0,
  'unity-cup': 100,
  'make-a-new-track': 200,
  'grand-live': 300,
  'grand-masters': 400,
};

export interface StatCapBreakdown {
  normalCap: number;
  effectiveCap: number;
  overcapBonus: number;
  sources: string[];
}

export function getTraineeStatCapBreakdown(
  trainee: TraineeRecord,
  stat: TrainingStatKey
): StatCapBreakdown {
  let bonus = 0;
  const sources: string[] = [];

  const scenarioId = trainee.scenarioId || 'ura-finals';
  const scenarioBonus = SCENARIO_STAT_CAP_BONUS[scenarioId] || 0;
  if (scenarioBonus > 0) {
    bonus += scenarioBonus;
    sources.push(`${SCENARIO_LABELS[scenarioId]} (+${scenarioBonus})`);
  }

  if (
    trainee.careerStatus === 'completed-ura' ||
    trainee.careerStatus === 'completed-scenario'
  ) {
    bonus += 100;
    sources.push('Completed Career Scenario (+100)');
  }

  if ((trainee.g1Wins || 0) >= 3) {
    bonus += 100;
    sources.push('Triple G1 Breakthrough (+100)');
  }

  const perStatBonus = trainee.statCapBonuses?.[stat] || 0;
  if (perStatBonus > 0) {
    bonus += perStatBonus;
    sources.push(`Stat Limit Break (+${perStatBonus})`);
  }

  const tempCapMod = (trainee.tempEffects || []).reduce(
    (sum, eff) => sum + (eff.statCapMod || 0),
    0
  );
  if (tempCapMod > 0) {
    bonus += tempCapMod;
    sources.push(`Temporary Overcap Effect (+${tempCapMod})`);
  }

  let effectiveCap = clamp(
    NORMAL_STAT_CAP + bonus,
    NORMAL_STAT_CAP,
    MAX_OVERCAP_STAT
  );
  const explicitOverride = trainee.statCaps?.[stat];
  if (typeof explicitOverride === 'number' && Number.isFinite(explicitOverride)) {
    const clampedOverride = clamp(
      Math.round(explicitOverride),
      NORMAL_STAT_CAP,
      MAX_OVERCAP_STAT
    );
    if (clampedOverride > effectiveCap) {
      effectiveCap = clampedOverride;
      sources.push(`Custom Stat Cap (${clampedOverride})`);
    }
  }

  return {
    normalCap: NORMAL_STAT_CAP,
    effectiveCap,
    overcapBonus: Math.max(0, effectiveCap - NORMAL_STAT_CAP),
    sources,
  };
}

export function getTraineeStatCap(
  trainee: TraineeRecord,
  stat: TrainingStatKey
): number {
  return getTraineeStatCapBreakdown(trainee, stat).effectiveCap;
}

export function getTraineeStatCaps(trainee: TraineeRecord): TraineeStats {
  return {
    speed: getTraineeStatCap(trainee, 'speed'),
    stamina: getTraineeStatCap(trainee, 'stamina'),
    power: getTraineeStatCap(trainee, 'power'),
    guts: getTraineeStatCap(trainee, 'guts'),
    wit: getTraineeStatCap(trainee, 'wit'),
  };
}

function applyStatDeltaWithCap(
  currentValue: number,
  delta: number,
  cap: number
): number {
  const safeCurrent = Number.isFinite(currentValue) ? currentValue : 50;
  const effectiveCeiling = Math.max(cap, safeCurrent);
  return clamp(Math.round(safeCurrent + delta), 50, effectiveCeiling);
}

export const MAX_FACILITY_LEVEL = 5;
// Cumulative successful sessions required to reach Lv 1..5 (~5-6 successful sessions per level)
export const FACILITY_LEVEL_XP_THRESHOLDS = [0, 5, 11, 17, 23] as const;
export const FACILITY_GAIN_MULTIPLIER: Record<number, number> = {
  1: 1.0,
  2: 1.14,
  3: 1.28,
  4: 1.44,
  5: 1.62,
};

function createDefaultFacilityLevels(): Record<TrainingStatKey, number> {
  return { speed: 1, stamina: 1, power: 1, guts: 1, wit: 1 };
}

function createDefaultFacilityXp(): Record<TrainingStatKey, number> {
  return { speed: 0, stamina: 0, power: 0, guts: 0, wit: 0 };
}

function computeLevelFromFacilityXp(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp));
  let lvl = 1;
  for (let i = 1; i < FACILITY_LEVEL_XP_THRESHOLDS.length; i++) {
    if (safeXp >= FACILITY_LEVEL_XP_THRESHOLDS[i]) {
      lvl = i + 1;
    }
  }
  return clamp(lvl, 1, MAX_FACILITY_LEVEL);
}

/**
 * Summer Camp runs every year across early June through late August (months 6..8).
 * Computed purely from simulated calendar date so year rollovers and universe switches
 * always activate/restore cleanly without ever mutating saved normal facility levels.
 */
export function isSummerCampActive(
  dayNumber: number,
  epochDateKey?: string
): boolean {
  const sim = dayNumberToSimDate(Math.max(1, dayNumber), epochDateKey);
  return sim.month >= 6 && sim.month <= 8;
}

export function getSummerCampStatus(
  dayNumber: number,
  epochDateKey?: string
): {
  active: boolean;
  month: number;
  day: number;
  year: number;
  label: string;
} {
  const sim = dayNumberToSimDate(Math.max(1, dayNumber), epochDateKey);
  const active = sim.month >= 6 && sim.month <= 8;
  return {
    active,
    month: sim.month,
    day: sim.day,
    year: sim.year,
    label: active
      ? `Summer Camp Active (${sim.formattedMonthDay}) · All Facilities Boosted to Lv. 5`
      : 'Tracen Standard Facilities',
  };
}

export interface NormalFacilityStatState {
  level: number;
  totalXp: number;
  xpInLevel: number;
  xpForNextLevel: number;
  isMax: boolean;
}

export function getTraineeNormalFacilityState(
  trainee: TraineeRecord,
  stat: TrainingStatKey
): NormalFacilityStatState {
  const rawSavedLevel = clamp(
    Math.floor(trainee.facilityLevels?.[stat] ?? 1),
    1,
    MAX_FACILITY_LEVEL
  );
  const rawXp = Math.max(0, Math.floor(trainee.facilityXp?.[stat] ?? 0));
  const minXpForSavedLevel = FACILITY_LEVEL_XP_THRESHOLDS[rawSavedLevel - 1] ?? 0;
  const totalXp = Math.max(rawXp, minXpForSavedLevel);
  const level = Math.max(rawSavedLevel, computeLevelFromFacilityXp(totalXp));
  const isMax = level >= MAX_FACILITY_LEVEL;
  if (isMax) {
    return { level: MAX_FACILITY_LEVEL, totalXp, xpInLevel: 0, xpForNextLevel: 0, isMax: true };
  }
  const curThresh = FACILITY_LEVEL_XP_THRESHOLDS[level - 1] ?? 0;
  const nextThresh = FACILITY_LEVEL_XP_THRESHOLDS[level] ?? curThresh + 6;
  return {
    level,
    totalXp,
    xpInLevel: Math.max(0, totalXp - curThresh),
    xpForNextLevel: Math.max(1, nextThresh - curThresh),
    isMax: false,
  };
}

export interface EffectiveFacilityLevelInfo extends NormalFacilityStatState {
  effectiveLevel: number;
  savedLevel: number;
  isSummerCampActive: boolean;
  isSummerCampBoosted: boolean;
  gainMultiplier: number;
}

export function getEffectiveFacilityLevel(
  trainee: TraineeRecord,
  stat: TrainingStatKey,
  dayNumber = 1,
  epochDateKey?: string
): EffectiveFacilityLevelInfo {
  const normal = getTraineeNormalFacilityState(trainee, stat);
  const summerActive = isSummerCampActive(dayNumber, epochDateKey);
  const effectiveLevel = summerActive ? MAX_FACILITY_LEVEL : normal.level;
  return {
    ...normal,
    effectiveLevel,
    savedLevel: normal.level,
    isSummerCampActive: summerActive,
    isSummerCampBoosted: summerActive && normal.level < MAX_FACILITY_LEVEL,
    gainMultiplier: FACILITY_GAIN_MULTIPLIER[effectiveLevel] ?? 1.0,
  };
}

function scaleRaceStatForScore(value: number): number {
  if (value <= NORMAL_STAT_CAP) return value;
  return NORMAL_STAT_CAP + (value - NORMAL_STAT_CAP) * 0.75;
}

export function getTraineeEffectiveStats(trainee: TraineeRecord): TraineeStats {
  const { penalties } = getTraineeStatModifiers(trainee);
  return {
    speed: Math.max(1, trainee.stats.speed - penalties.speed),
    stamina: Math.max(1, trainee.stats.stamina - penalties.stamina),
    power: Math.max(1, trainee.stats.power - penalties.power),
    guts: Math.max(1, trainee.stats.guts - penalties.guts),
    wit: Math.max(1, trainee.stats.wit - penalties.wit),
  };
}

export function removeNegativeSkillWithSp(
  trainee: TraineeRecord,
  conditionId: string,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  nowIso = new Date().toISOString()
): {
  ok: boolean;
  reason?: string;
  trainee: TraineeRecord;
  removedCondition?: TraineeActiveCondition;
  spSpent: number;
  remainingSp: number;
  summary: string;
} {
  const conditions = trainee.activeConditions || [];
  const targetIdx = conditions.findIndex(
    (c) => c.id === conditionId && isNegativeRaceCondition(c)
  );
  if (targetIdx < 0) {
    return {
      ok: false,
      reason: 'This negative race condition is not active on this trainee.',
      trainee,
      spSpent: 0,
      remainingSp: trainee.skillPoints,
      summary: 'Negative skill not found on trainee.',
    };
  }
  const target = conditions[targetIdx];
  const cost = target.removeSpCost ?? NEGATIVE_SKILL_REMOVE_SP_COST;
  if (trainee.skillPoints < cost) {
    return {
      ok: false,
      reason: `Requires ${cost} SP to clear "${target.name}" (currently ${trainee.skillPoints} SP).`,
      trainee,
      spSpent: 0,
      remainingSp: trainee.skillPoints,
      summary: `Insufficient SP (${trainee.skillPoints}/${cost} SP).`,
    };
  }

  const nextConditions = conditions.filter((_, idx) => idx !== targetIdx);
  const nextSp = trainee.skillPoints - cost;
  const statLabel = target.affectedStat ? STAT_LABELS[target.affectedStat] : 'Race Form';
  const summary = `Cleared negative skill "${target.name}" for ${cost} SP (+${target.statPenalty || 40} ${statLabel} restored).`;

  return {
    ok: true,
    trainee: {
      ...trainee,
      skillPoints: nextSp,
      activeConditions: nextConditions,
      history: appendHistory(trainee, {
        id: makeId('tr-nskl'),
        dayNumber,
        period,
        kind: 'skill',
        title: `Cleared Negative Skill: ${target.name}`,
        summary,
        skillPointsDelta: -cost,
        createdAt: nowIso,
      }),
    },
    removedCondition: target,
    spSpent: cost,
    remainingSp: nextSp,
    summary,
  };
}

export function canVisitInfirmary(trainee: TraineeRecord | undefined): { ok: boolean; reason?: string } {
  if (!trainee) return { ok: false, reason: 'Select an active trainee first.' };
  if (trainee.careerStatus === 'retired-injury') {
    return { ok: false, reason: 'Career-ending injury is permanent for racing. Ongoing recovery is tracked in her profile.' };
  }
  if (isTraineeRetired(trainee)) {
    return { ok: false, reason: 'This trainee has completed her active racing career.' };
  }
  const hasActiveAssessment = Boolean(
    trainee.activeInjuryAssessment &&
      !trainee.activeInjuryAssessment.cleared &&
      !trainee.activeInjuryAssessment.isCareerEnding
  );
  const medicalConditions = (trainee.activeConditions || []).filter(
    (c) => (c.isMedicalCondition !== false || isNegativeRaceCondition(c)) && !c.isCareerEnding
  );
  if (!hasActiveAssessment && medicalConditions.length === 0) {
    return {
      ok: false,
      reason: 'No active injury or negative condition — normal fatigue is recovered with a Rest Day or Outing.',
    };
  }
  return { ok: true };
}

export function createDailyActionState(dayNumber: number): DailyActionState {
  return {
    dayNumber: Math.max(1, dayNumber),
    turnsUsed: 0,
    maxTurnsPerDay: DAILY_LIMITS.maxTurnsPerDay,
    trainingCount: 0,
    maxTrainingsPerDay: DAILY_LIMITS.maxTrainingsPerDay,
    recreationCount: 0,
    maxRecreationsPerDay: DAILY_LIMITS.maxRecreationsPerDay,
    specialRecreationDone: false,
    specialRecreationType: undefined,
    maxSpecialRecreationsPerDay: DAILY_LIMITS.maxSpecialRecreationsPerDay,
    infirmaryCount: 0,
    maxInfirmaryPerDay: DAILY_LIMITS.maxInfirmaryPerDay,
    shrineDone: false,
    craneDone: false,
    lotteryDone: false,
    raceDone: false,
    restDone: false,
  };
}

export function getDailyActionState(trainer: TrainerState, dayNumber: number): DailyActionState {
  const safeDay = Math.max(1, dayNumber);
  if (!trainer.dailyActions || trainer.dailyActions.dayNumber !== safeDay) {
    const fresh = createDailyActionState(safeDay);
    if (trainer.lastShrineDay === safeDay) {
      fresh.shrineDone = true;
      fresh.specialRecreationDone = true;
      fresh.specialRecreationType = 'shrine';
    }
    if (trainer.lastCraneDay === safeDay) {
      fresh.craneDone = true;
      fresh.specialRecreationDone = true;
      fresh.specialRecreationType = fresh.specialRecreationType || 'crane-game';
    }
    if (trainer.lastLotteryDay === safeDay) {
      fresh.lotteryDone = true;
      fresh.specialRecreationDone = true;
      fresh.specialRecreationType = fresh.specialRecreationType || 'lottery';
    }
    if (trainer.lastSpecialRecreationDay === safeDay) {
      fresh.specialRecreationDone = true;
    }
    return fresh;
  }
  const shrineDone = Boolean(trainer.dailyActions.shrineDone || trainer.lastShrineDay === safeDay);
  const craneDone = Boolean(trainer.dailyActions.craneDone || trainer.lastCraneDay === safeDay);
  const lotteryDone = Boolean(trainer.dailyActions.lotteryDone || trainer.lastLotteryDay === safeDay);
  const specialDone = Boolean(
    trainer.dailyActions.specialRecreationDone ||
      trainer.lastSpecialRecreationDay === safeDay ||
      shrineDone ||
      craneDone ||
      lotteryDone
  );
  const inferredType =
    trainer.dailyActions.specialRecreationType ||
    (shrineDone ? 'shrine' : craneDone ? 'crane-game' : lotteryDone ? 'lottery' : undefined);
  return {
    ...trainer.dailyActions,
    maxTurnsPerDay: DAILY_LIMITS.maxTurnsPerDay,
    maxTrainingsPerDay: DAILY_LIMITS.maxTrainingsPerDay,
    maxRecreationsPerDay: DAILY_LIMITS.maxRecreationsPerDay,
    maxSpecialRecreationsPerDay: DAILY_LIMITS.maxSpecialRecreationsPerDay,
    maxInfirmaryPerDay: DAILY_LIMITS.maxInfirmaryPerDay,
    shrineDone,
    craneDone,
    lotteryDone,
    specialRecreationDone: specialDone,
    specialRecreationType: inferredType,
  };
}

export function canPerformTrainerAction(
  trainer: TrainerState,
  action: TrainerActionKind,
  dayNumber: number,
  trainee?: TraineeRecord,
  epochDateKey?: string,
  stat?: TrainingStatKey
): { ok: boolean; code: TrainerActionBlockCode; reason?: string; daily: DailyActionState } {
  const daily = getDailyActionState(trainer, dayNumber);
  if (epochDateKey && (action === 'training' || action === 'rest')) {
    const dueRaces = getMandatoryCareerRacesDueToday(trainer, dayNumber, epochDateKey);
    const blockingDueRaces = dueRaces.filter((d) => {
      if (d.eligibility.code === 'injured') return false;
      // Restore original Debut flow: allow both daily training sessions & outings BEFORE Make Debut,
      // while keeping Rest and Next Day advancement locked until Debut is completed.
      if (
        action === 'training' &&
        (d.race.grade === 'Debut' || d.objectiveId.startsWith('debut-gate-'))
      ) {
        return false;
      }
      return true;
    });
    const allowWitEnergyRecovery =
      action === 'training' && stat === 'wit' && Boolean(trainee && trainee.energy < 15);
    if (blockingDueRaces.length > 0 && !allowWitEnergyRecovery) {
      return {
        ok: false,
        code: 'mandatory-race-due',
        reason: formatMandatoryRaceBlockMessage(blockingDueRaces),
        daily,
      };
    }
  }
  if (action === 'rest') {
    return { ok: true, code: 'ok', daily };
  }
  if (trainee && isTraineeRetired(trainee) && action !== 'recreation') {
    return {
      ok: false,
      code: 'retired',
      reason: 'This Umamusume has retired or completed her active racing career.',
      daily,
    };
  }
  if (action === 'infirmary') {
    if (daily.infirmaryCount >= daily.maxInfirmaryPerDay) {
      return {
        ok: false,
        code: 'infirmary-limit',
        reason: `Infirmary visit already used today (1/day). Rest Day advances the calendar for follow-up care.`,
        daily,
      };
    }
    if (trainee) {
      const med = canVisitInfirmary(trainee);
      if (!med.ok) {
        return { ok: false, code: 'infirmary-ineligible', reason: med.reason, daily };
      }
    }
  }
  if (action === 'race') {
    if (daily.raceDone) {
      return {
        ok: false,
        code: 'race-done',
        reason: 'Already ran a race today (1 race per day). Rest Day advances to the next day.',
        daily,
      };
    }
    if (trainee && getTraineeInjuryStatus(trainee).blocksRacing) {
      const inj = getTraineeInjuryStatus(trainee);
      return {
        ok: false,
        code: 'injured',
        reason: inj.diagnosis
          ? `Medical hold (${inj.diagnosis}): recovery required before entering a race.`
          : 'Medical hold: treat her injury in the Infirmary before entering a race.',
        daily,
      };
    }
    if (trainee && trainee.energy < 15) {
      return {
        ok: false,
        code: 'energy-depleted',
        reason: 'Low energy (< 15). Take a Rest Day or use an energy item before entering a race.',
        daily,
      };
    }
    return { ok: true, code: 'ok', daily };
  }
  if (action === 'training' && trainee) {
    if (stat) {
      const injuryRule = canTrainStatWhileInjured(trainee, stat);
      if (!injuryRule.ok) {
        return {
          ok: false,
          code: 'injured',
          reason: injuryRule.reason || 'Medical hold: active injury restricts this drill until recovery progresses.',
          daily,
        };
      }
    } else if (trainee.activeConditions.some((c) => c.blocksTraining) && !trainee.activeInjuryAssessment) {
      return {
        ok: false,
        code: 'injured',
        reason: 'Medical hold: active injury blocks training until treated in the Infirmary.',
        daily,
      };
    }
    if (trainee.energy <= 0 && stat !== 'wit') {
      return {
        ok: false,
        code: 'energy-depleted',
        reason: 'Energy is depleted (0%). Take a Rest Day, Outing, or light Wit study before physical training.',
        daily,
      };
    }
  }
  if (daily.turnsUsed >= daily.maxTurnsPerDay) {
    return {
      ok: false,
      code: 'day-full',
      reason: `Today's schedule is full (${daily.turnsUsed}/${daily.maxTurnsPerDay} turns used). Take a Rest Day to advance to Day ${dayNumber + 1}!`,
      daily,
    };
  }
  if (action === 'training' && daily.trainingCount >= daily.maxTrainingsPerDay) {
    return {
      ok: false,
      code: 'training-limit',
      reason: `Daily training limit reached (${daily.trainingCount}/${daily.maxTrainingsPerDay}). Rest or enjoy an outing, then advance to Day ${dayNumber + 1}.`,
      daily,
    };
  }
  if (action === 'recreation' && daily.recreationCount >= daily.maxRecreationsPerDay) {
    return {
      ok: false,
      code: 'recreation-limit',
      reason: `Everyday outing limit reached (${daily.recreationCount}/${daily.maxRecreationsPerDay}/day). Rest to advance to Day ${dayNumber + 1}.`,
      daily,
    };
  }
  if (action === 'shrine' || action === 'crane-game' || action === 'lottery') {
    if (daily.specialRecreationDone) {
      const usedLabel =
        daily.specialRecreationType === 'shrine'
          ? 'Shrine Visit'
          : daily.specialRecreationType === 'crane-game'
            ? 'Crane Game'
            : daily.specialRecreationType === 'lottery'
              ? 'Town Lottery'
              : 'Special Outing';
      return {
        ok: false,
        code: 'special-recreation-limit',
        reason: `Daily special recreation already used (${usedLabel} — 1/1 shared across Shrine, Crane Game & Lottery). Rest to advance to Day ${dayNumber + 1}.`,
        daily,
      };
    }
  }
  return { ok: true, code: 'ok', daily };
}

export function recordTrainerAction(
  trainer: TrainerState,
  action: TrainerActionKind,
  dayNumber: number
): DailyActionState {
  const daily = getDailyActionState(trainer, dayNumber);
  if (action === 'rest') {
    return {
      ...daily,
      turnsUsed: Math.min(daily.maxTurnsPerDay, daily.turnsUsed + 1),
      restDone: true,
    };
  }
  const isSpecial = action === 'shrine' || action === 'crane-game' || action === 'lottery';
  const consumesTurn = action !== 'race';
  return {
    ...daily,
    turnsUsed: consumesTurn ? daily.turnsUsed + 1 : daily.turnsUsed,
    trainingCount: daily.trainingCount + (action === 'training' ? 1 : 0),
    recreationCount: daily.recreationCount + (action === 'recreation' ? 1 : 0),
    infirmaryCount: daily.infirmaryCount + (action === 'infirmary' ? 1 : 0),
    specialRecreationDone: daily.specialRecreationDone || isSpecial,
    specialRecreationType: isSpecial ? action : daily.specialRecreationType,
    shrineDone: daily.shrineDone || action === 'shrine',
    craneDone: daily.craneDone || action === 'crane-game',
    lotteryDone: daily.lotteryDone || action === 'lottery',
    raceDone: daily.raceDone || action === 'race',
  };
}

export function appendCareerLog(
  trainer: TrainerState,
  entry: Omit<CareerLogEntry, 'id' | 'createdAt'> & { createdAt?: string }
): CareerLogEntry[] {
  const existing = trainer.careerLog || [];
  if (entry.dedupeKey && existing.some((item) => item.dedupeKey === entry.dedupeKey)) {
    return existing;
  }
  const created: CareerLogEntry = {
    id: makeId('clog'),
    createdAt: entry.createdAt || new Date().toISOString(),
    dayNumber: entry.dayNumber,
    simDateKey: entry.simDateKey,
    period: entry.period,
    speaker: entry.speaker,
    charId: entry.charId,
    category: entry.category,
    title: entry.title,
    text: entry.text,
    detail: entry.detail,
    expandedDialogue: entry.expandedDialogue,
    dedupeKey: entry.dedupeKey,
  };
  return [created, ...existing].slice(0, 500);
}

export interface MandatoryRaceDueInfo {
  charId: string;
  charName: string;
  objectiveId: string;
  objectiveTitle: string;
  race: RaceEvent;
  eligibility: RaceEligibilityResult;
  blockedReason?: string;
}

/**
 * Inspects every active (non-retired) trainee and returns any incomplete
 * mandatory career objective races scheduled on TODAY's simulated date.
 */
export function getMandatoryCareerRacesDueToday(
  trainer: TrainerState,
  dayNumber: number,
  epochDateKey?: string
): MandatoryRaceDueInfo[] {
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const due: MandatoryRaceDueInfo[] = [];

  for (const rawTr of Object.values(trainer.trainees || {})) {
    const tr = initializeTraineeExtras(rawTr);
    if (isTraineeRetired(tr)) continue;
    const char = getCharacterById(tr.charId);
    const charName = char?.name || tr.charId;
    const seenRaceIds = new Set<string>();

    for (const obj of tr.objectives || []) {
      if (obj.category !== 'career' || obj.completed) continue;
      const isMandatory = obj.isMandatory ?? Boolean(obj.targetRaceId || obj.targetRaceIds?.length);
      if (!isMandatory) continue;

      const completedSet = new Set((obj.completedRaceIds || []).map(resolveCanonicalRaceId));
      const candidateIds =
        obj.targetRaceIds && obj.targetRaceIds.length > 0
          ? obj.targetRaceIds.map(resolveCanonicalRaceId).filter((id) => !completedSet.has(id))
          : obj.targetRaceId
            ? [resolveCanonicalRaceId(obj.targetRaceId)]
            : [];

      for (const raceId of candidateIds) {
        if (!raceId || seenRaceIds.has(raceId)) continue;
        const race = getAnyRaceById(raceId);
        if (!race) continue;
        const delta = getForwardCyclicDayDelta(sim.month, sim.day, race.month, race.day);
        if (delta !== 0) continue;

        const occurrenceKey = getRaceOccurrenceKey(race.id, sim.year);
        const alreadyRanThisYear =
          (tr.completedRaceOccurrenceKeys || []).includes(occurrenceKey) ||
          (tr.raceHistory || []).some(
            (r) => resolveCanonicalRaceId(r.raceId) === race.id && r.year === sim.year
          );
        if (alreadyRanThisYear) continue;

        seenRaceIds.add(race.id);
        const eligibility = getRaceEligibility({
          trainee: tr,
          race,
          dayNumber,
          epochDateKey,
          trainer,
        });
        due.push({
          charId: tr.charId,
          charName,
          objectiveId: obj.id,
          objectiveTitle: obj.title,
          race,
          eligibility,
          blockedReason: eligibility.canEnter ? undefined : eligibility.reason || eligibility.label,
        });
      }
    }

    // Mandatory Make Debut deadline guard for EVERY active trainee who has not debuted yet
    if (!hasCompletedDebut(tr)) {
      const debutRace = getScheduledDebutRaceForTrainee(tr, epochDateKey);
      if (debutRace && !seenRaceIds.has(debutRace.id)) {
        const delta = getForwardCyclicDayDelta(sim.month, sim.day, debutRace.month, debutRace.day);
        const occurrenceKey = getRaceOccurrenceKey(debutRace.id, sim.year);
        const alreadyRanThisYear =
          (tr.completedRaceOccurrenceKeys || []).includes(occurrenceKey) ||
          (tr.raceHistory || []).some(
            (r) => resolveCanonicalRaceId(r.raceId) === debutRace.id && r.year === sim.year
          );
        if (delta === 0 && !alreadyRanThisYear) {
          seenRaceIds.add(debutRace.id);
          const eligibility = getRaceEligibility({
            trainee: tr,
            race: debutRace,
            dayNumber,
            epochDateKey,
            trainer,
          });
          due.push({
            charId: tr.charId,
            charName,
            objectiveId: `debut-gate-${tr.charId}`,
            objectiveTitle: 'Complete Scheduled Make Debut (Unlocks G3/G2/G1 Races)',
            race: debutRace,
            eligibility,
            blockedReason: eligibility.canEnter ? undefined : eligibility.reason || eligibility.label,
          });
        }
      }
    }
  }

  return due;
}

export function formatMandatoryRaceBlockMessage(dueRaces: MandatoryRaceDueInfo[]): string {
  if (dueRaces.length === 0) return '';
  const first = dueRaces[0];
  const gradeLabel = getRaceGradeLabel(first.race.grade, first.race.country);
  const raceCountry = first.race.country || 'Japan';
  if (first.blockedReason) {
    const needsTravelHint =
      raceCountry !== 'Japan' && /currently in|travel to|wrong country|in japan/i.test(first.blockedReason)
        ? ` Check International Invitations on Race Day to accept & travel to ${raceCountry}.`
        : '';
    return `Mandatory Race Day TODAY: ${first.charName} has ${first.race.name} (${gradeLabel} · ${raceCountry}) for "${first.objectiveTitle}", but entry is currently blocked — ${first.blockedReason}${needsTravelHint}`;
  }
  const extraCount = dueRaces.length - 1;
  const onlyDebutDue = dueRaces.every(
    (d) => d.race.grade === 'Debut' || d.objectiveId.startsWith('debut-gate-')
  );
  return onlyDebutDue
    ? `Mandatory Make Debut TODAY: ${first.charName} must run ${first.race.name} (${gradeLabel} · ${raceCountry})${extraCount > 0 ? ` (+${extraCount} more)` : ''}. Complete training & outings first if desired, then enter the Debut on Race Day before resting or advancing.`
    : `Mandatory Race Day TODAY: ${first.charName} must compete in ${first.race.name} (${gradeLabel} · ${raceCountry}) for "${first.objectiveTitle}"${extraCount > 0 ? ` (+${extraCount} more)` : ''}. Go to Race Day to run the race before resting, training, or advancing.`;
}

export function canAdvanceTrainerDay(
  trainer: TrainerState,
  currentDay: number,
  epochDateKey?: string
): { allowed: boolean; reason?: string; dueRaces: MandatoryRaceDueInfo[]; medicalHoldCanDefer?: boolean } {
  const dueRaces = getMandatoryCareerRacesDueToday(trainer, currentDay, epochDateKey);
  if (dueRaces.length === 0) {
    return { allowed: true, dueRaces: [], medicalHoldCanDefer: false };
  }
  const medicalHoldCanDefer = dueRaces.every((d) => d.eligibility.code === 'injured');
  return {
    allowed: false,
    reason: formatMandatoryRaceBlockMessage(dueRaces),
    dueRaces,
    medicalHoldCanDefer,
  };
}

/**
 * Advances every trainee's temporary buffs/debuffs (e.g. Shrine Omikuji),
 * ticks down medical recovery across calendar days, and resets daily action slots
 * when advancing to nextDay. Ongoing untreated legacy injuries persist until cleared.
 */
export function advanceTrainerDay(
  trainer: TrainerState,
  nextDay: number,
  options?: { currentDay?: number; epochDateKey?: string; forceSkipMandatory?: boolean }
): TrainerState {
  if (options?.epochDateKey && !options.forceSkipMandatory) {
    const checkDay = options.currentDay ?? Math.max(1, nextDay - 1);
    const guard = canAdvanceTrainerDay(trainer, checkDay, options.epochDateKey);
    if (!guard.allowed && !guard.medicalHoldCanDefer) {
      throw new Error(guard.reason || 'Cannot advance day while a mandatory career race is due today.');
    }
  }

  const nextSim = dayNumberToSimDate(nextDay, options?.epochDateKey);
  const nextTrainees: Record<string, TraineeRecord> = {};
  for (const [id, rawTr] of Object.entries(trainer.trainees)) {
    const tr = initializeTraineeExtras(rawTr);
    const nextTempEffects = (tr.tempEffects || [])
      .map((eff) => ({ ...eff, daysRemaining: eff.daysRemaining - 1 }))
      .filter((eff) => eff.daysRemaining > 0);

    let nextAssessment: RaceInjuryAssessment | null | undefined = tr.activeInjuryAssessment || null;
    let nextInjuryHistory = Array.isArray(tr.raceInjuryHistory) ? [...tr.raceInjuryHistory] : [];
    let injuryClearedToday: RaceInjuryAssessment | null = null;

    if (nextAssessment && !nextAssessment.cleared && !nextAssessment.isCareerEnding) {
      const step = nextAssessment.inInfirmary ? 2 : 1;
      const remainingDays = Math.max(0, nextAssessment.recoveryDaysRemaining - step);
      const nextProgress = Math.min(
        nextAssessment.estimatedRecoveryDays,
        nextAssessment.recoveryProgressDays + step
      );
      if (remainingDays <= 0) {
        const clearedRecord: RaceInjuryAssessment = {
          ...nextAssessment,
          recoveryDaysRemaining: 0,
          recoveryProgressDays: nextAssessment.estimatedRecoveryDays,
          cleared: true,
          clearedDay: nextDay,
          reassessmentNote: `Medical hold cleared on Day ${nextDay} following full recovery.`,
        };
        injuryClearedToday = clearedRecord;
        nextAssessment = null;
        nextInjuryHistory = nextInjuryHistory.map((item) =>
          item.id === clearedRecord.id ? clearedRecord : item
        );
      } else {
        nextAssessment = {
          ...nextAssessment,
          recoveryDaysRemaining: remainingDays,
          recoveryProgressDays: nextProgress,
        };
        nextInjuryHistory = nextInjuryHistory.map((item) =>
          item.id === nextAssessment!.id ? nextAssessment! : item
        );
      }
    }

    const nextConditions = (tr.activeConditions || [])
      .map((c) => {
        if (c.isCareerEnding) return c;
        if (injuryClearedToday && c.name === injuryClearedToday.diagnosis) {
          return { ...c, recoveryDaysRemaining: 0 };
        }
        if (nextAssessment && c.name === nextAssessment.diagnosis) {
          return { ...c, recoveryDaysRemaining: nextAssessment.recoveryDaysRemaining };
        }
        if (c.inInfirmary) {
          return { ...c, recoveryDaysRemaining: Math.max(0, c.recoveryDaysRemaining - 1) };
        }
        return c;
      })
      .filter((c) => {
        if (injuryClearedToday && c.name === injuryClearedToday.diagnosis) return false;
        if (c.inInfirmary && !c.isCareerEnding && c.recoveryDaysRemaining <= 0) return false;
        return true;
      });

    // Tick active overseas trip acclimation & guard against premature forced return
    let nextTrip: OverseasTripState | null | undefined = tr.overseasTrip;
    let nextLocation = tr.currentLocationCountry || 'Japan';
    let nextHistory = tr.history;
    if (injuryClearedToday) {
      nextHistory = appendHistory(
        { ...tr, history: nextHistory },
        {
          id: makeId('tr-recov'),
          dayNumber: nextDay,
          period: 'morning',
          kind: 'infirmary',
          title: `Recovered from Injury: ${injuryClearedToday.diagnosis}`,
          summary: `${injuryClearedToday.diagnosis} has fully healed and medical clearance for racing is restored.`,
          createdAt: new Date().toISOString(),
        }
      );
    }
    if (nextTrip && nextTrip.active) {
      const nextAcclimation = Math.min(100, (nextTrip.acclimationLevel || 0) + 25);
      if (nextDay >= nextTrip.returnDay) {
        const tripCountry = nextTrip.country;
        const tripDuration = nextTrip.returnDay - nextTrip.departDay;
        const completedRaceIds = new Set(
          (tr.raceHistory || []).map((r) => resolveCanonicalRaceId(r.raceId))
        );
        const upcomingCampaignRaceSoon =
          tripDuration < 180 &&
          ((nextTrip.targetRaceIds || []).some((tId) => {
            const cId = resolveCanonicalRaceId(tId);
            if (completedRaceIds.has(cId)) return false;
            const race = getAnyRaceById(cId);
            if (!race || (race.country || 'Japan') !== tripCountry) return false;
            const delta = getForwardCyclicDayDelta(nextSim.month, nextSim.day, race.month, race.day);
            return delta >= 0 && delta <= 21;
          }) ||
            (tr.objectives || []).some((obj) => {
              if (obj.category !== 'career' || obj.completed) return false;
              const objCompleted = new Set((obj.completedRaceIds || []).map(resolveCanonicalRaceId));
              const ids = obj.targetRaceIds?.length
                ? obj.targetRaceIds.map(resolveCanonicalRaceId).filter((r) => !objCompleted.has(r))
                : obj.targetRaceId
                  ? [resolveCanonicalRaceId(obj.targetRaceId)]
                  : [];
              return ids.some((cId) => {
                const race = getAnyRaceById(cId);
                if (!race || (race.country || 'Japan') !== tripCountry) return false;
                const delta = getForwardCyclicDayDelta(nextSim.month, nextSim.day, race.month, race.day);
                const isMandatory = obj.isMandatory ?? Boolean(obj.targetRaceId || obj.targetRaceIds?.length);
                return delta >= 0 && delta <= (isMandatory ? 30 : 21);
              });
            }));

        if (upcomingCampaignRaceSoon) {
          nextTrip = {
            ...nextTrip,
            returnDay: nextTrip.returnDay + 14,
            extendedDaysCount: (nextTrip.extendedDaysCount || 0) + 14,
            acclimationLevel: nextAcclimation,
          };
        } else {
          const returnLine = getCharacterInternationalDialogue(tr.charId, 'return', {
            country: tripCountry,
          });
          nextTrip = null;
          nextLocation = 'Japan';
          nextHistory = appendHistory(
            { ...tr, history: nextHistory },
            {
              id: makeId('tr-ret-jp'),
              dayNumber: nextDay,
              period: 'morning',
              kind: 'travel',
              title: `Returned from ${tripCountry}`,
              summary: `Completed the overseas campaign in ${tripCountry} and returned safely to Tracen Academy. "${returnLine}"`,
              createdAt: new Date().toISOString(),
            }
          );
        }
      } else {
        nextTrip = {
          ...nextTrip,
          acclimationLevel: nextAcclimation,
        };
      }
    }

    const updatedBase: TraineeRecord = {
      ...tr,
      tempEffects: nextTempEffects,
      activeConditions: nextConditions,
      activeInjuryAssessment: nextAssessment,
      raceInjuryHistory: nextInjuryHistory,
      careerStatus:
        isTraineeRetired(tr)
          ? tr.careerStatus
          : nextConditions.some((c) => c.blocksTraining || c.blocksRacing) ||
              Boolean(nextAssessment && !nextAssessment.cleared)
            ? 'injured-sidelined'
            : 'active',
      overseasTrip: nextTrip,
      currentLocationCountry: nextLocation,
      history: nextHistory,
      dailyResetDay: nextDay,
      dailyTrainingCount: 0,
      dailyRecreationCount: 0,
      dailyInfirmaryCount: 0,
    };

    // Proactively surface invitations for approaching mandatory overseas career objectives
    const inviteRes = generateInternationalInvitationsForTrainee({
      trainee: updatedBase,
      reputation: trainer.reputation || 0,
      dayNumber: nextDay,
      epochDateKey: options?.epochDateKey,
      mandatoryOnly: true,
    });
    nextTrainees[id] = inviteRes.trainee;
  }
  return {
    ...trainer,
    trainees: nextTrainees,
    dailyActions: createDailyActionState(nextDay),
  };
}

export function addInventoryItem(
  trainer: TrainerState,
  itemId: string,
  quantity = 1,
  options?: {
    charId?: string;
    size?: 'ordinary' | 'giant';
    nameOverride?: string;
    rarityOverride?: ItemRarity;
    categoryOverride?: TrainerInventoryItem['category'];
    descriptionOverride?: string;
    effectSummaryOverride?: string;
    sourceOverride?: TrainerInventoryItem['source'];
    nowIso?: string;
  }
): TrainerInventoryItem[] {
  const nowIso = options?.nowIso || new Date().toISOString();
  const existingItems = Array.isArray(trainer.inventory.items) ? [...trainer.inventory.items] : [];
  const def = INVENTORY_ITEM_CATALOG[itemId];
  const idx = existingItems.findIndex((it) => it.id === itemId && it.charId === options?.charId);
  if (idx >= 0) {
    existingItems[idx] = {
      ...existingItems[idx],
      quantity: existingItems[idx].quantity + Math.max(1, quantity),
    };
    return existingItems;
  }
  const newItem: TrainerInventoryItem = def
    ? {
        id: def.id,
        name: options?.nameOverride || def.name,
        category: options?.categoryOverride || def.category,
        rarity: options?.rarityOverride || def.rarity,
        description: options?.descriptionOverride || def.description,
        quantity: Math.max(1, quantity),
        effectSummary: options?.effectSummaryOverride || def.effectSummary,
        source: options?.sourceOverride || def.source,
        charId: options?.charId,
        size: options?.size,
        obtainedAt: nowIso,
        energyRestore: def.energyRestore,
        moodStep: def.moodStep,
        skillPointsBonus: def.skillPointsBonus,
        bondBonus: def.bondBonus,
        statBonus: def.statBonus ? { ...def.statBonus } : undefined,
        clearsMinorCondition: def.clearsMinorCondition,
        triggersSpecialEvent: def.triggersSpecialEvent,
      }
    : {
        id: itemId,
        name: options?.nameOverride || itemId,
        category: options?.categoryOverride || (options?.sourceOverride === 'crane-game' ? 'plushie' : 'collectible'),
        rarity: options?.rarityOverride || 'common',
        description: options?.descriptionOverride || 'Keepsake collected during your Tracen Academy career.',
        effectSummary: options?.effectSummaryOverride,
        quantity: Math.max(1, quantity),
        source: options?.sourceOverride || 'crane-game',
        charId: options?.charId,
        size: options?.size,
        obtainedAt: nowIso,
      };
  return [newItem, ...existingItems];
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
      items: [],
      plushieCollection: {},
      giftsGiven: 0,
    },
    totalActionsCompleted: 0,
    pendingActivityFollowups: [],
    lastScoutPoolIds: [],
    scoutRefreshCount: 0,
    dailyActions: createDailyActionState(1),
    careerLog: [],
    activeCareerEvent: null,
    completedEventIds: [],
    eventHistory: [],
    eventCooldowns: {},
    paddockCallsByRace: {},
    celebratedEvents: { valentineYears: {}, birthdayYears: {} },
    seenOwnPlushieMessages: {},
    lastEventAppearedCharIds: [],
  };
}

export function initializeTraineeExtras(tr: TraineeRecord): TraineeRecord {
  const routeDef = ROMANTIC_ROUTE_BY_ID[tr.charId];
  const initialRoute: RomanticRouteProgress = tr.romanticRoute || {
    charId: tr.charId,
    eligible: routeDef ? routeDef.eligible : !isProtectedCharacter(tr.charId),
    blockedReason: routeDef?.blockedReason,
    currentStage: 'professional-partnership',
    completedSceneIds: [],
    chosenOptionIds: {},
  };
  const raceHistory = Array.isArray(tr.raceHistory) ? tr.raceHistory : [];
  const completedKeys = Array.isArray(tr.completedRaceOccurrenceKeys)
    ? tr.completedRaceOccurrenceKeys
    : [];
  const g1WinsFromHistory = raceHistory.filter((r) => r.status === 'won' && r.grade === 'G1').length;
  const intlWinsFromHistory = raceHistory.filter((r) => r.status === 'won' && r.isInternational).length;
  const secondsFromHistory = raceHistory.filter((r) => r.finishPosition === 2).length;
  const thirdsFromHistory = raceHistory.filter((r) => r.finishPosition === 3).length;
  const othersFromHistory = raceHistory.filter((r) => r.finishPosition > 3).length;

  const canonicalCareerList = CHARACTER_OBJECTIVES_BY_ID[tr.charId]?.career || [];
  const canonicalCareerById = new Map(canonicalCareerList.map((o) => [o.id, o]));
  const baseObjectives =
    Array.isArray(tr.objectives) && tr.objectives.length > 0
      ? tr.objectives.map((obj) => {
          if (obj.category !== 'career') return obj;
          const canonical = canonicalCareerById.get(obj.id);
          const targetRaceId = obj.targetRaceId
            ? resolveCanonicalRaceId(obj.targetRaceId)
            : canonical?.targetRaceId
              ? resolveCanonicalRaceId(canonical.targetRaceId)
              : undefined;
          const rawTargetIds = obj.targetRaceIds?.length
            ? obj.targetRaceIds
            : canonical?.targetRaceIds;
          const targetRaceIds = rawTargetIds?.map(resolveCanonicalRaceId);
          const wonInHistory = targetRaceIds
            ? targetRaceIds.filter((tid) =>
                raceHistory.some((r) => resolveCanonicalRaceId(r.raceId) === tid && r.status === 'won')
              )
            : undefined;
          const existingCompletedIds = Array.isArray(obj.completedRaceIds)
            ? obj.completedRaceIds.map(resolveCanonicalRaceId)
            : [];
          const completedRaceIds = targetRaceIds
            ? Array.from(new Set([...existingCompletedIds, ...(wonInHistory || [])]))
            : obj.completedRaceIds;
          const progressTarget = targetRaceIds?.length
            ? Math.max(obj.progressTarget || 1, targetRaceIds.length)
            : (obj.progressTarget ?? canonical?.progressTarget);
          const isMandatory =
            obj.isMandatory ??
            canonical?.isMandatory ??
            Boolean(targetRaceId || (targetRaceIds && targetRaceIds.length > 0));
          return {
            ...obj,
            targetRaceId,
            targetRaceIds,
            completedRaceIds,
            progressTarget,
            isMandatory,
            historicalNote: obj.historicalNote ?? canonical?.historicalNote,
          };
        })
      : buildInitialObjectivesForTrainee(tr.charId);
  const existingCareerIds = new Set(baseObjectives.map((o) => o.id));
  const missingHistoricalCareer =
    Array.isArray(tr.objectives) && tr.objectives.length >= 5
      ? canonicalCareerList
          .filter((o) => Boolean(o.historicalNote) && !existingCareerIds.has(o.id))
          .map((o) => ({
            ...o,
            revealed: true,
            completed: false,
            progressCurrent: 0,
            completedRaceIds: o.targetRaceIds ? [] : o.completedRaceIds,
            isMandatory: o.isMandatory ?? Boolean(o.targetRaceId || o.targetRaceIds?.length),
          }))
      : [];
  const hydratedObjectives = [...baseObjectives, ...missingHistoricalCareer];

  const nextFacilityLevels = createDefaultFacilityLevels();
  const nextFacilityXp = createDefaultFacilityXp();
  for (const statKey of ['speed', 'stamina', 'power', 'guts', 'wit'] as TrainingStatKey[]) {
    const rawXp = Math.max(0, Math.floor(tr.facilityXp?.[statKey] ?? 0));
    const rawLvl = clamp(Math.floor(tr.facilityLevels?.[statKey] ?? 1), 1, MAX_FACILITY_LEVEL);
    const minXp = FACILITY_LEVEL_XP_THRESHOLDS[rawLvl - 1] ?? 0;
    const syncedXp = Math.max(rawXp, minXp);
    nextFacilityXp[statKey] = syncedXp;
    nextFacilityLevels[statKey] = Math.max(rawLvl, computeLevelFromFacilityXp(syncedXp));
  }

  return {
    ...tr,
    facilityLevels: nextFacilityLevels,
    facilityXp: nextFacilityXp,
    careerId: tr.careerId || `career-${tr.charId}-${tr.recruitedDay || 1}`,
    scenarioId: tr.scenarioId || 'ura-finals',
    careerStatus: tr.careerStatus || 'active',
    partnershipLabel: tr.partnershipLabel || 'New Trainer Partnership',
    objectives: hydratedObjectives,
    romanticRoute: initialRoute,
    ownPlushieReactionsSeen: Array.isArray(tr.ownPlushieReactionsSeen)
      ? tr.ownPlushieReactionsSeen
      : [],
    postCareerMilestones: Array.isArray(tr.postCareerMilestones)
      ? tr.postCareerMilestones
      : [],
    raceHistory,
    completedRaceOccurrenceKeys: completedKeys,
    g1Wins: Math.max(tr.g1Wins ?? 0, g1WinsFromHistory),
    internationalWins: Math.max(tr.internationalWins ?? 0, intlWinsFromHistory),
    secondPlaces: Math.max(tr.secondPlaces ?? 0, secondsFromHistory),
    thirdPlaces: Math.max(tr.thirdPlaces ?? 0, thirdsFromHistory),
    otherPlacements: Math.max(tr.otherPlacements ?? 0, othersFromHistory),
    currentLocationCountry: tr.overseasTrip?.active
      ? tr.overseasTrip.country
      : tr.currentLocationCountry || 'Japan',
    overseasTrip: tr.overseasTrip ?? null,
    internationalInvitations: Array.isArray(tr.internationalInvitations)
      ? tr.internationalInvitations
      : [],
    activeInjuryAssessment: tr.activeInjuryAssessment ?? null,
    raceInjuryHistory: Array.isArray(tr.raceInjuryHistory) ? tr.raceInjuryHistory : [],
    lastInjuryRaceDay: typeof tr.lastInjuryRaceDay === 'number' ? tr.lastInjuryRaceDay : undefined,
  };
}

export function ensureTrainerState(state: Pick<WorldState, 'trainer'>): TrainerState {
  const base = createInitialTrainerState();
  const existing = state.trainer;
  if (!existing) return base;
  const hydratedTrainees: Record<string, TraineeRecord> = {};
  for (const [id, tr] of Object.entries(existing.trainees || {})) {
    hydratedTrainees[id] = initializeTraineeExtras(tr);
  }
  return {
    ...base,
    ...existing,
    reputation: Number.isFinite(existing.reputation) ? clamp(existing.reputation, 0, 100) : 0,
    scoutAttempts: { ...(existing.scoutAttempts || {}) },
    trainees: hydratedTrainees,
    inventory: {
      hotSpringTickets: Math.max(0, Number(existing.inventory?.hotSpringTickets || 0)),
      plushies: Array.isArray(existing.inventory?.plushies) ? [...existing.inventory.plushies] : [],
      lotteryRewards: Array.isArray(existing.inventory?.lotteryRewards)
        ? [...existing.inventory.lotteryRewards]
        : [],
      carrotVouchers: Math.max(0, Number(existing.inventory?.carrotVouchers || 0)),
      items: Array.isArray(existing.inventory?.items) ? [...existing.inventory.items] : [],
      plushieCollection: existing.inventory?.plushieCollection
        ? { ...existing.inventory.plushieCollection }
        : {},
      giftsGiven: Math.max(0, Number(existing.inventory?.giftsGiven || 0)),
    },
    totalActionsCompleted: Math.max(0, Number(existing.totalActionsCompleted || 0)),
    pendingActivityFollowups: Array.isArray(existing.pendingActivityFollowups)
      ? [...existing.pendingActivityFollowups]
      : [],
    lastScoutPoolIds: Array.isArray(existing.lastScoutPoolIds)
      ? [...existing.lastScoutPoolIds]
      : [],
    scoutRefreshCount: Math.max(0, Number(existing.scoutRefreshCount || 0)),
    dailyActions: existing.dailyActions
      ? getDailyActionState({ ...base, ...existing }, existing.dailyActions.dayNumber)
      : createDailyActionState(1),
    careerLog: Array.isArray(existing.careerLog) ? [...existing.careerLog] : [],
    activeCareerEvent: existing.activeCareerEvent || null,
    completedEventIds: Array.isArray(existing.completedEventIds) ? [...existing.completedEventIds] : [],
    eventHistory: Array.isArray(existing.eventHistory) ? [...existing.eventHistory] : [],
    eventCooldowns: existing.eventCooldowns ? { ...existing.eventCooldowns } : {},
    paddockCallsByRace: existing.paddockCallsByRace ? { ...existing.paddockCallsByRace } : {},
    celebratedEvents: existing.celebratedEvents
      ? {
          valentineYears: { ...(existing.celebratedEvents.valentineYears || {}) },
          birthdayYears: { ...(existing.celebratedEvents.birthdayYears || {}) },
        }
      : { valentineYears: {}, birthdayYears: {} },
    seenOwnPlushieMessages: existing.seenOwnPlushieMessages
      ? { ...existing.seenOwnPlushieMessages }
      : {},
    lastEventAppearedCharIds: Array.isArray(existing.lastEventAppearedCharIds)
      ? [...existing.lastEventAppearedCharIds]
      : [],
  };
}

export function getTraineeProfile(charId: string): TraineeProfileData | undefined {
  return TRAINEE_PROFILE_BY_ID[charId];
}

export function createTraineeRecord(
  charId: string,
  dayNumber: number,
  recruitmentMethod: TraineeRecord['recruitmentMethod'],
  nowIso = new Date().toISOString(),
  scenarioId: ScenarioId = 'ura-finals'
): TraineeRecord {
  const char = getCharacterById(charId);
  if (!char || !isRecruitableUma(char)) {
    throw new Error(`Character "${charId}" is not an eligible Umamusume trainee.`);
  }
  const profile = TRAINEE_PROFILE_BY_ID[charId];
  if (!profile) {
    throw new Error(`No trainee profile registered for "${charId}".`);
  }

  return initializeTraineeExtras({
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
    careerId: `career-${charId}-${Math.max(1, dayNumber)}-${Date.now().toString(36).slice(-4)}`,
    scenarioId,
    careerStatus: 'active',
    partnershipLabel: 'New Trainer Partnership',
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
  });
}

const TAZUNA_WELCOME_STORAGE_KEY = 'umax:tazuna-welcome-template-idx';
let lastTazunaWelcomeTemplateIndex: number | null = null;

export const TAZUNA_WELCOME_TEMPLATE_COUNT = 7;

function readLastTazunaWelcomeTemplateIndex(): number | null {
  if (lastTazunaWelcomeTemplateIndex !== null) return lastTazunaWelcomeTemplateIndex;
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage;
    const raw = ls?.getItem(TAZUNA_WELCOME_STORAGE_KEY);
    if (raw !== null && raw !== undefined && raw !== '') {
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < TAZUNA_WELCOME_TEMPLATE_COUNT) {
        lastTazunaWelcomeTemplateIndex = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore storage access errors in non-browser/private contexts
  }
  return null;
}

function writeLastTazunaWelcomeTemplateIndex(index: number): void {
  lastTazunaWelcomeTemplateIndex = index;
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage;
    ls?.setItem(TAZUNA_WELCOME_STORAGE_KEY, String(index));
  } catch {
    // Ignore storage access errors in non-browser/private contexts
  }
}

function pickNextTazunaWelcomeTemplateIndex(
  explicitIndex?: number,
  deterministicSeed?: number,
  avoidConsecutive: boolean = true
): number {
  if (typeof explicitIndex === 'number' && Number.isFinite(explicitIndex)) {
    const normalized =
      ((Math.floor(explicitIndex) % TAZUNA_WELCOME_TEMPLATE_COUNT) + TAZUNA_WELCOME_TEMPLATE_COUNT) %
      TAZUNA_WELCOME_TEMPLATE_COUNT;
    writeLastTazunaWelcomeTemplateIndex(normalized);
    return normalized;
  }

  const prev = avoidConsecutive ? readLastTazunaWelcomeTemplateIndex() : null;
  const candidates: number[] = [];
  for (let i = 0; i < TAZUNA_WELCOME_TEMPLATE_COUNT; i++) {
    if (i !== prev) candidates.push(i);
  }
  const pool = candidates.length > 0 ? candidates : [0];

  let chosen: number;
  if (typeof deterministicSeed === 'number' && Number.isFinite(deterministicSeed)) {
    chosen = pool[Math.abs(Math.floor(deterministicSeed)) % pool.length];
  } else {
    chosen = pool[Math.floor(Math.random() * pool.length)];
  }
  writeLastTazunaWelcomeTemplateIndex(chosen);
  return chosen;
}

function hashSeedString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildTazunaOnboardingMessage(
  trainerName: string,
  options?: {
    recruitedIds?: Iterable<string>;
    reputation?: number;
    seed?: number;
    templateIndex?: number;
    avoidConsecutive?: boolean;
  }
): string {
  const effectiveSeed =
    typeof options?.seed === 'number' && Number.isFinite(options.seed)
      ? Math.floor(options.seed)
      : Math.floor(Date.now() % 1_000_000) + Math.floor(Math.random() * 100_000);

  const dynamicPicks = getDynamicTazunaRecommendations({
    recruitedIds: options?.recruitedIds,
    reputation: options?.reputation ?? 0,
    seed: effectiveSeed,
    count: 4,
  });
  const recNames = dynamicPicks.map((p) => p.name).join(', ');
  const rep = Math.round(options?.reputation ?? 0);

  const templateIdx = pickNextTazunaWelcomeTemplateIndex(
    options?.templateIndex,
    options?.seed,
    options?.avoidConsecutive !== false
  );

  const lowRepLines = [
    `Since you are starting fresh with your new license (Rep ${rep}), building trust with approachable contenders first is the smartest route — formidable stars like Gentildonna expect serious standing and conviction before saying yes.`,
    `At the start of your tenure (Rep ${rep}), pairing up with grounded, approachable runners will build your rhythm nicely — elite names like Gentildonna only listen once your reputation speaks for itself.`,
    `Because your record is newly minted (Rep ${rep}), earning trust with receptive contenders is the wisest first stride — commanding champions such as Gentildonna wait for proven standing before committing.`,
    `With a fresh Trainer badge (Rep ${rep}), focusing on open-hearted prospects first will set you up well — towering contenders like Gentildonna demand real conviction and standing before nodding yes.`,
    `Starting out at Rep ${rep}, steady rapport with approachable Umamusume goes much further than chasing prestige early — figures like Gentildonna expect a well-tested reputation before signing.`,
    `Right now at Rep ${rep}, taking time with welcoming contenders gives you the best foundation — powerhouse runners like Gentildonna only answer Trainers whose standing is already beyond doubt.`,
    `While your dossier begins at Rep ${rep}, cultivating reliable early partnerships is the surest path forward — uncompromising legends like Gentildonna hold out for proven grit and standing.`,
  ];

  const highRepLines = [
    `With your current standing (Rep ${rep}), you can consider ambitious prospects alongside dependable partners.`,
    `Given your established standing (Rep ${rep}), both rising talents and more selective contenders are well within reach.`,
    `Your reputation (Rep ${rep}) already carries weight around Tracen, so feel free to approach demanding prospects alongside steady favorites.`,
    `With Rep ${rep} behind your name, you have plenty of room to balance ambitious scouting pitches with dependable teammates.`,
    `At Rep ${rep}, doors open much more easily — don't shy away from pairing high-aiming contenders with reliable anchors.`,
    `Seeing you at Rep ${rep}, you can confidently weigh prestigious prospects as well as warm, steady partners.`,
    `Backed by Rep ${rep}, you are in a fine position to court both ambitious stars and faithful track companions.`,
  ];

  const recLines = recNames
    ? [
        `Right now, ${recNames} stand out as strong matches to check in with first. `,
        `On today's scouting sheet, ${recNames} look especially promising for an early conversation. `,
        `From the current roster, ${recNames} are terrific candidates to meet with first. `,
        `If you'd like immediate leads, ${recNames} stand out as natural fits to approach first. `,
        `A few names catching my eye for your roster right now are ${recNames}. `,
        `Early scouting notes point toward ${recNames} as great Umamusume to reach out to first. `,
        `For your opening round of meetings, ${recNames} would be wonderful prospects to check in with first. `,
      ]
    : new Array(TAZUNA_WELCOME_TEMPLATE_COUNT).fill('');

  const standingLine = (rep < 20 ? lowRepLines : highRepLines)[templateIdx];
  const recLine = recLines[templateIdx];

  const templates = [
    `Congratulations on receiving your official Tracen Academy Trainer license, ${trainerName}! ` +
      `Welcome to the team. Remember our academy motto: "Eclipse first, the rest nowhere." ` +
      `Whenever you're ready, open the Training Hub to review potential trainees, request an introduction, ` +
      `or ask me about any specific Umamusume's aptitudes and temperament. ${recLine}${standingLine} Please don't hesitate to message me anytime!`,

    `Good day, Trainer ${trainerName} — your Tracen Academy credentials have officially cleared, and your desk is all set! ` +
      `As we always keep close to heart here: "Eclipse first, the rest nowhere." ` +
      `Head over to the Training Hub whenever you'd like to inspect prospective trainees' aptitudes, talk through their temperaments with me, ` +
      `or ask me to arrange an introduction. ${recLine}${standingLine} I'll be right here at the secretary's desk if you need a hand!`,

    `Welcome to Tracen Academy, ${trainerName}! Seeing a brand-new Trainer walk onto these grounds always brings fresh energy to the morning breeze. ` +
      `Our guiding creed remains timeless: "Eclipse first, the rest nowhere." ` +
      `When you open the Training Hub, you can scout potential partners, check each Umamusume's aptitudes and temperament with me, ` +
      `or request a formal introduction. ${recLine}${standingLine} Wishing you an unforgettable start — message me anytime!`,

    `Everything on your Trainer registration is signed, stamped, and ready to go, ${trainerName}! ` +
      `Allow me to formally welcome you to Tracen Academy, where every stride honors our motto: "Eclipse first, the rest nowhere." ` +
      `Your Training Hub is ready so you can review candidate profiles, ask me about any runner's temperament or preferred distance, ` +
      `or request an introduction before making your pitch. ${recLine}${standingLine} My door — and inbox — are always open!`,

    `A very warm welcome to Tracen Academy, ${trainerName}! Between you and me, even seasoned staff still get goosebumps watching a new partnership take shape on the turf. ` +
      `Hold fast to our motto: "Eclipse first, the rest nowhere." ` +
      `Whenever you step into the Training Hub, feel free to study prospective trainees' aptitudes, lean on me for temperament insights, ` +
      `or ask me to introduce you first. ${recLine}${standingLine} Drop me a message anytime you'd like a second opinion!`,

    `Congratulations and welcome aboard, ${trainerName}! Tracen Academy's gates are officially open to you as a licensed Trainer. ` +
      `Keep our proud academy motto beside you on every decision: "Eclipse first, the rest nowhere." ` +
      `Open the Training Hub once you're settled to browse prospective trainees, request an introduction, ` +
      `or check with me on anyone's aptitudes and personality. ${recLine}${standingLine} Let's make your opening season one to remember!`,

    `Welcome home to Tracen Academy, Trainer ${trainerName}! I've just finished organizing your onboarding packet and scouting notes. ` +
      `Remember what carries every runner across the line here: "Eclipse first, the rest nowhere." ` +
      `Step into the Training Hub whenever you're ready to review prospective trainees, inquire about a runner's aptitudes and temperament, ` +
      `or ask for my introduction. ${recLine}${standingLine} Please message me anytime you need guidance — no question is too small!`,
  ];

  return templates[templateIdx];
}

export const TAZUNA_CHAR_ID = 'tazuna-hayakawa';

function isTazunaOnboardingDmMessage(m: WorldState['dms'][string][number] | undefined): boolean {
  return Boolean(
    m &&
      m.senderId === TAZUNA_CHAR_ID &&
      (m.id.startsWith('dm-tazuna-onboard') ||
        /official tracen academy trainer license|eclipse first, the rest nowhere/i.test(m.text || ''))
  );
}

export function hasTazunaOnboardingDm(dms: WorldState['dms'] | undefined): boolean {
  const thread = dms?.[TAZUNA_CHAR_ID];
  if (!Array.isArray(thread) || thread.length === 0) return false;
  return thread.some((m) => isTazunaOnboardingDmMessage(m));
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
  const existingOnboardMsg = existingThread.find((m) => isTazunaOnboardingDmMessage(m));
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
    const worldEntropy = hashSeedString(
      `${prev.world?.id || ''}:${prev.world?.createdAt || ''}:${prev.starterCharId || ''}:${prev.persona?.handle || ''}`
    );
    const dynamicSeed =
      (worldEntropy % 100_000) +
      (Math.floor(nowMs) % 10_000) +
      Math.floor(Math.random() * 100_000) +
      (prev.dayNumber || 1);
    const introText = buildTazunaOnboardingMessage(prev.persona.displayName || 'Trainer', {
      recruitedIds: Object.keys(nextTrainer.trainees),
      reputation: nextTrainer.reputation,
      seed: dynamicSeed,
      avoidConsecutive: true,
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

export function validatePitchCharacterMatch(params: {
  selectedCharId: string;
  pitchOwnerCharId?: string | null;
  pitchNote?: string;
}): { ok: boolean; mismatch: boolean; reason?: string } {
  const note = (params.pitchNote || '').trim();
  if (!note) return { ok: true, mismatch: false };
  if (params.pitchOwnerCharId && params.pitchOwnerCharId !== params.selectedCharId) {
    const ownerName = getCharacterById(params.pitchOwnerCharId)?.name || params.pitchOwnerCharId;
    const selectedName = getCharacterById(params.selectedCharId)?.name || params.selectedCharId;
    return {
      ok: false,
      mismatch: true,
      reason: `This pitch was written for ${ownerName}, not ${selectedName}. Clear or regenerate the pitch before recruiting.`,
    };
  }
  return { ok: true, mismatch: false };
}

export interface RecruitmentEvaluationInput {
  char: UmamusumeCharacter;
  bond: number;
  reputation: number;
  pitchStyle: PitchStyle;
  pitchNote?: string;
  pitchOwnerCharId?: string | null;
  tazunaIntro: boolean;
  existingTraineeIds: string[];
  alreadyRecruited: boolean;
  previousAttempts?: number;
  lastAttemptDay?: number;
  currentDay?: number;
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
  cooldownUntilDay?: number;
}

export function previewRecruitmentChance(
  input: Omit<RecruitmentEvaluationInput, 'rng'>
): { chancePercent: number; pitchQualityLabel: string; blockedReason?: string } {
  const { char, bond, reputation, pitchStyle, pitchNote, tazunaIntro, alreadyRecruited } = input;
  if (alreadyRecruited) return { chancePercent: 100, pitchQualityLabel: 'Signed' };
  if (!isRecruitableUma(char)) return { chancePercent: 0, pitchQualityLabel: 'Not eligible', blockedReason: 'Staff/NPC' };
  const profile = TRAINEE_PROFILE_BY_ID[char.id];
  if (!profile) return { chancePercent: 0, pitchQualityLabel: 'Unavailable' };

  const noteLen = (pitchNote || '').trim().length;
  const noteBonus = noteLen === 0 ? -16 : noteLen < 20 ? -4 : noteLen < 55 ? 7 : 12;
  const pitchQualityLabel =
    noteLen === 0
      ? 'Empty pitch (-16%)'
      : noteLen < 20
        ? 'Brief pitch (-4%)'
        : noteLen < 55
          ? 'Thoughtful (+7%)'
          : 'Compelling (+12%)';

  const currentDay = input.currentDay ?? 1;
  if (input.lastAttemptDay && currentDay < input.lastAttemptDay + 1 && (input.previousAttempts || 0) >= 1) {
    return {
      chancePercent: 0,
      pitchQualityLabel,
      blockedReason: `Already pitched on Day ${input.lastAttemptDay}. Give her space until Day ${input.lastAttemptDay + 1}.`,
    };
  }

  const isStyleMatch = pitchStyle === profile.preferredPitchStyle;
  const introBonus = tazunaIntro ? 6 : 0;
  const effectiveBond = bond + (tazunaIntro ? 2 : 0);
  const effectiveRep = reputation + (tazunaIntro ? 3 : 0);
  const missingBond = Math.max(0, profile.minBondRequired - effectiveBond);
  const missingRep = Math.max(0, profile.minReputationRequired - effectiveRep);

  if (
    (profile.difficulty === 'exceptional' || profile.difficulty === 'demanding') &&
    (missingBond > 4 || missingRep > 8)
  ) {
    return {
      chancePercent: clamp(Math.round(8 - missingBond * 0.2 - missingRep * 0.15), 2, 12),
      pitchQualityLabel,
      blockedReason: `Needs ~${profile.minBondRequired} Bond & ~${profile.minReputationRequired} Rep.`,
    };
  }

  const baseChanceByDifficulty: Record<TraineeProfileData['difficulty'], number> = {
    approachable: 66,
    moderate: 48,
    selective: 34,
    demanding: 22,
    exceptional: 14,
  };

  const attemptPenalty = Math.min(20, Math.max(0, (input.previousAttempts || 0) * 6));
  let chance = baseChanceByDifficulty[profile.difficulty];
  chance += Math.min(24, (bond - profile.minBondRequired) * 0.9);
  chance += Math.min(22, (reputation - profile.minReputationRequired) * 0.65);
  chance += isStyleMatch ? 14 : -12;
  chance += introBonus + noteBonus - attemptPenalty;
  if (input.existingTraineeIds.length >= 4 && reputation < 35) {
    chance -= 10;
  }

  return {
    chancePercent: clamp(Math.round(chance), 3, 92),
    pitchQualityLabel,
  };
}

export function evaluateRecruitmentAttempt(
  input: RecruitmentEvaluationInput
): RecruitmentEvaluationResult {
  const { char, bond, reputation, pitchStyle, pitchNote, tazunaIntro, alreadyRecruited } = input;
  const rng = input.rng || Math.random;
  const currentDay = input.currentDay ?? 1;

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

  const pitchCheck = validatePitchCharacterMatch({
    selectedCharId: char.id,
    pitchOwnerCharId: input.pitchOwnerCharId,
    pitchNote,
  });
  if (!pitchCheck.ok) {
    return {
      accepted: false,
      outcome: 'deferred',
      chancePercent: 0,
      reason: pitchCheck.reason || 'Pitch character mismatch.',
      bondDelta: 0,
      reputationDelta: 0,
      dmReaction: `${char.name} blinks in confusion. "Wait… it sounds like that pitch was written for someone else, Trainer. Want to rewrite it for me?"`,
    };
  }

  // Prevent spam-pitching the same Uma multiple times on the same day
  if (input.lastAttemptDay && currentDay < input.lastAttemptDay + 1 && (input.previousAttempts || 0) >= 1) {
    return {
      accepted: false,
      outcome: 'deferred',
      chancePercent: 0,
      reason: `${char.name} is still thinking over your pitch from today. Give her space until Day ${input.lastAttemptDay + 1}.`,
      bondDelta: -0.2,
      reputationDelta: 0,
      cooldownUntilDay: input.lastAttemptDay + 1,
      dmReaction: `${char.name} raises a hand gently. "Please let me think about what you said earlier before pitching again, Trainer."`,
    };
  }

  const isStyleMatch = pitchStyle === profile.preferredPitchStyle;
  const noteLen = (pitchNote || '').trim().length;
  const preview = previewRecruitmentChance(input);

  // Enforce strict baseline gates for demanding / exceptional stars (e.g. Gentildonna)
  const effectiveBond = bond + (tazunaIntro ? 2 : 0);
  const effectiveRep = reputation + (tazunaIntro ? 3 : 0);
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
      chancePercent: preview.chancePercent,
      reason: `${char.name} requires ${gapText}.`,
      bondDelta: noteLen === 0 ? -0.3 : isStyleMatch ? 0.8 : 0.2,
      reputationDelta: 0,
      cooldownUntilDay: currentDay + 1,
      dmReaction: buildCharacterEventDmFallback(char.id, 'recruitment-declined', {
        pitchStyle,
        reason: gapText,
      }),
    };
  }

  const chancePercent = preview.chancePercent;
  const roll = rng() * 100;

  if (roll < chancePercent) {
    return {
      accepted: true,
      outcome: 'accepted',
      chancePercent,
      reason: `${char.name} accepted your ${pitchStyle} pitch! (${chancePercent}% odds)`,
      bondDelta: profile.difficulty === 'exceptional' ? 4.0 : 2.4,
      reputationDelta: profile.difficulty === 'exceptional' ? 5 : 2,
      dmReaction: buildCharacterEventDmFallback(char.id, 'recruitment-accepted', { pitchStyle }),
    };
  }

  const outcome = chancePercent >= 42 ? 'deferred' : 'declined';
  const reason =
    noteLen === 0
      ? `${char.name} felt your empty pitch lacked sincerity — write a personal note or generate an AI pitch next time! (${chancePercent}% odds)`
      : !isStyleMatch
        ? `${char.name} wasn't convinced by a ${pitchStyle} approach (prefers ${profile.preferredPitchStyle}). (${chancePercent}% odds)`
        : `${char.name} wants to see more consistency and trust before signing. (${chancePercent}% odds)`;

  return {
    accepted: false,
    outcome,
    chancePercent,
    reason,
    bondDelta: noteLen === 0 ? -0.3 : isStyleMatch ? 0.6 : 0.1,
    reputationDelta: 0,
    cooldownUntilDay: currentDay + 1,
    dmReaction: buildCharacterEventDmFallback(char.id, 'recruitment-declined', {
      pitchStyle,
      reason,
    }),
  };
}

export interface TraineeInjuryStatus {
  hasInjury: boolean;
  isRetiredByInjury: boolean;
  severity: RaceInjuryAssessment['severity'] | null;
  diagnosis?: string;
  blocksRacing: boolean;
  blocksPhysicalTraining: boolean;
  recoveryDaysRemaining: number;
  estimatedRecoveryDays: number;
  assessment: RaceInjuryAssessment | null;
}

export function getTraineeInjuryStatus(trainee: TraineeRecord | undefined): TraineeInjuryStatus {
  if (!trainee) {
    return {
      hasInjury: false,
      isRetiredByInjury: false,
      severity: null,
      blocksRacing: false,
      blocksPhysicalTraining: false,
      recoveryDaysRemaining: 0,
      estimatedRecoveryDays: 0,
      assessment: null,
    };
  }
  const assessment =
    trainee.activeInjuryAssessment && !trainee.activeInjuryAssessment.cleared
      ? trainee.activeInjuryAssessment
      : null;
  const legacyInjuryCond = (trainee.activeConditions || []).find(
    (c) => c.isCareerEnding || c.blocksRacing || c.blocksTraining || c.id === 'minor-strain'
  );
  const isRetiredByInjury =
    trainee.careerStatus === 'retired-injury' ||
    Boolean(assessment?.isCareerEnding) ||
    Boolean(legacyInjuryCond?.isCareerEnding);

  if (assessment) {
    return {
      hasInjury: true,
      isRetiredByInjury,
      severity: assessment.severity,
      diagnosis: assessment.diagnosis,
      blocksRacing: true,
      blocksPhysicalTraining:
        assessment.severity === 'severe-injury' || assessment.severity === 'career-ending',
      recoveryDaysRemaining: assessment.recoveryDaysRemaining,
      estimatedRecoveryDays: assessment.estimatedRecoveryDays,
      assessment,
    };
  }

  if (legacyInjuryCond) {
    const sev: RaceInjuryAssessment['severity'] = legacyInjuryCond.isCareerEnding
      ? 'career-ending'
      : legacyInjuryCond.injurySeverity === 'severe-injury'
        ? 'severe-injury'
        : legacyInjuryCond.injurySeverity === 'moderate-injury'
          ? 'moderate-injury'
          : 'minor-injury';
    return {
      hasInjury: true,
      isRetiredByInjury,
      severity: sev,
      diagnosis: legacyInjuryCond.name,
      blocksRacing: Boolean(legacyInjuryCond.blocksRacing || isRetiredByInjury),
      blocksPhysicalTraining: Boolean(legacyInjuryCond.blocksTraining || sev === 'severe-injury' || isRetiredByInjury),
      recoveryDaysRemaining: Math.max(0, legacyInjuryCond.recoveryDaysRemaining || 0),
      estimatedRecoveryDays: Math.max(1, legacyInjuryCond.recoveryDaysRemaining || 2),
      assessment: null,
    };
  }

  return {
    hasInjury: false,
    isRetiredByInjury,
    severity: null,
    blocksRacing: false,
    blocksPhysicalTraining: false,
    recoveryDaysRemaining: 0,
    estimatedRecoveryDays: 0,
    assessment: null,
  };
}

export function canTrainStatWhileInjured(
  trainee: TraineeRecord,
  stat: TrainingStatKey
): {
  ok: boolean;
  extraEnergyCost: number;
  failurePenalty: number;
  warning?: string;
  reason?: string;
} {
  if (isTraineeRetired(trainee)) {
    return {
      ok: false,
      extraEnergyCost: 0,
      failurePenalty: 0,
      reason: 'This Umamusume has retired or completed her active racing career.',
    };
  }
  const inj = getTraineeInjuryStatus(trainee);
  if (!inj.hasInjury) {
    return { ok: true, extraEnergyCost: 0, failurePenalty: 0 };
  }
  if (stat === 'wit') {
    return {
      ok: true,
      extraEnergyCost: 0,
      failurePenalty: 0,
      warning: 'Safe during recovery: Wit study focuses on tactics and race film without physical strain.',
    };
  }
  if (inj.blocksPhysicalTraining || inj.severity === 'severe-injury') {
    return {
      ok: false,
      extraEnergyCost: 0,
      failurePenalty: 0,
      reason: `Medical Hold (${inj.diagnosis || 'Severe Injury'}): physical track drills are paused for safety. Wit study, Infirmary visits, and Rest Days remain open.`,
    };
  }
  if (inj.severity === 'moderate-injury') {
    return {
      ok: true,
      extraEnergyCost: 14,
      failurePenalty: 15,
      warning: `Moderate Injury Caution (${inj.diagnosis || 'Injury'}): +14 extra Energy cost & +15% failure risk. Wit study is safer.`,
    };
  }
  return {
    ok: true,
    extraEnergyCost: 8,
    failurePenalty: 8,
    warning: `Minor Injury Caution (${inj.diagnosis || 'Minor Strain'}): +8 extra Energy cost & +8% failure risk. Wit study is gentler.`,
  };
}

export function evaluatePostRaceInjury(params: {
  trainee: TraineeRecord;
  race: RaceEvent;
  conditions: RaceConditions;
  distMeters: number;
  staminaSufficient: boolean;
  rushedPenalty: boolean;
  dayNumber: number;
  rng: () => number;
  nowIso: string;
}): RaceInjuryAssessment | null {
  const {
    trainee,
    race,
    conditions,
    distMeters,
    staminaSufficient,
    rushedPenalty,
    dayNumber,
    rng,
    nowIso,
  } = params;

  if (race.grade === 'Debut') return null;
  if (isTraineeRetired(trainee)) return null;
  if (getTraineeInjuryStatus(trainee).hasInjury) return null;
  if (typeof trainee.lastInjuryRaceDay === 'number' && dayNumber - trainee.lastInjuryRaceDay < 6) {
    return null;
  }

  let chance = 0.004;
  if (trainee.energy < 40) chance += (40 - trainee.energy) * 0.0022;
  if (conditions.trackCondition === 'Heavy') chance += 0.028;
  else if (conditions.trackCondition === 'Soft') chance += 0.012;
  if (!staminaSufficient) chance += 0.024;
  if (rushedPenalty) chance += 0.015;
  if (distMeters >= 2400) chance += 0.008;
  if ((trainee.consecutiveTrainings || 0) >= 3) chance += 0.01;
  chance = clamp(chance, 0, 0.18);

  if (rng() >= chance) {
    return null;
  }

  const severityRoll = rng();
  const isCareerEnding =
    trainee.energy <= 15 &&
    !staminaSufficient &&
    (trainee.consecutiveTrainings || 0) >= 3 &&
    severityRoll < 0.025;

  const severity: RaceInjuryAssessment['severity'] = isCareerEnding
    ? 'career-ending'
    : severityRoll < 0.62
      ? 'minor-injury'
      : severityRoll < 0.9
        ? 'moderate-injury'
        : 'severe-injury';

  const char = getCharacterById(trainee.charId);
  const charName = char?.name || trainee.charId;
  const factors: string[] = [];
  if (trainee.energy < 40) factors.push(`low starting energy (${trainee.energy}/100)`);
  if (conditions.trackCondition === 'Heavy' || conditions.trackCondition === 'Soft') {
    factors.push(`${conditions.trackCondition.toLowerCase()} ${race.surface.toLowerCase()} footing`);
  }
  if (!staminaSufficient) factors.push('late-race stamina exhaustion');
  if (rushedPenalty) factors.push('early-race tension (Rushed)');
  if (distMeters >= 2400) factors.push(`long-distance load (${race.distance})`);
  const factorSummary = factors.length > 0 ? factors.join(', ') : 'intense race-pace strain';

  if (severity === 'career-ending') {
    return {
      id: makeId('inj'),
      conditionId: 'minor-strain',
      diagnosis: 'Structural Suspensory Ligament Injury',
      severity: 'career-ending',
      occurredDay: dayNumber,
      raceId: race.id,
      raceName: race.name,
      explanation: `Post-race veterinary examination after ${race.name} detected a serious non-fatal structural strain linked to ${factorSummary}. ${charName} is safe, but doctors advised permanent retirement from competitive racing.`,
      recommendedTreatment:
        'Immediate transition to supportive long-term recovery, light walking, and post-racing academy life.',
      trainingGuidance:
        'Competitive track training and race entries are permanently retired to protect long-term well-being. Social DMs, story chapters, and career records remain active.',
      estimatedRecoveryDays: 0,
      recoveryDaysRemaining: 0,
      recoveryProgressDays: 0,
      isCareerEnding: true,
      recordedAt: nowIso,
    };
  }

  if (severity === 'severe-injury') {
    const est = 5 + (distMeters >= 2400 ? 2 : 1);
    return {
      id: makeId('inj'),
      conditionId: 'minor-strain',
      diagnosis: 'Deep Flexor Tendon Strain',
      severity: 'severe-injury',
      occurredDay: dayNumber,
      raceId: race.id,
      raceName: race.name,
      explanation: `Sustained inflammation along the lower tendon following ${race.name} (${factorSummary}). Racing is locked until medical clearance.`,
      recommendedTreatment:
        'Multiple Tracen Infirmary hydrotherapy sessions (2–3 visits) paired with consecutive Rest Days.',
      trainingGuidance:
        'Physical track drills (Speed, Stamina, Power, Guts) are placed on medical hold. Wit tactical study remains safe.',
      estimatedRecoveryDays: est,
      recoveryDaysRemaining: est,
      recoveryProgressDays: 0,
      isCareerEnding: false,
      recordedAt: nowIso,
    };
  }

  if (severity === 'moderate-injury') {
    const est = 3 + (conditions.trackCondition === 'Heavy' ? 2 : 1);
    return {
      id: makeId('inj'),
      conditionId: 'minor-strain',
      diagnosis: 'Shin Splint Tenderness & Muscular Soreness',
      severity: 'moderate-injury',
      occurredDay: dayNumber,
      raceId: race.id,
      raceName: race.name,
      explanation: `Experienced pronounced lower-leg tenderness after ${race.name} due to ${factorSummary}. Racing is locked until cleared.`,
      recommendedTreatment:
        'Two Tracen Infirmary checkups or sustained Rest Days with gentle icing and recovery care.',
      trainingGuidance:
        'Physical drills remain permitted with extra energy cost and higher failure risk (+14 Energy, +15% fail risk). Wit classroom study is strongly recommended.',
      estimatedRecoveryDays: est,
      recoveryDaysRemaining: est,
      recoveryProgressDays: 0,
      isCareerEnding: false,
      recordedAt: nowIso,
    };
  }

  return {
    id: makeId('inj'),
    conditionId: 'minor-strain',
    diagnosis: 'Mild Fetlock Bruising',
    severity: 'minor-injury',
    occurredDay: dayNumber,
    raceId: race.id,
    raceName: race.name,
    explanation: `Picked up minor bruising during ${race.name} (${factorSummary}). Racing is temporarily paused for preventive recovery.`,
    recommendedTreatment:
      'One Tracen Infirmary treatment or 2–3 Rest Days will clear the medical hold.',
    trainingGuidance:
      'Light conditioning is possible with mild extra effort (+8 Energy, +8% fail risk); Wit study carries zero injury penalty.',
    estimatedRecoveryDays: 3,
    recoveryDaysRemaining: 3,
    recoveryProgressDays: 0,
    isCareerEnding: false,
    recordedAt: nowIso,
  };
}

export function reassessTraineeMedicalCondition(
  trainee: TraineeRecord,
  dayNumber: number,
  nowIso = new Date().toISOString()
): {
  trainee: TraineeRecord;
  assessment: RaceInjuryAssessment | null;
  note: string;
} {
  const tr = initializeTraineeExtras(trainee);
  const current = tr.activeInjuryAssessment;
  if (!current || current.cleared) {
    return {
      trainee: tr,
      assessment: null,
      note: 'No active race injury on record — cleared for full training and racing.',
    };
  }
  const charName = getCharacterById(tr.charId)?.name || tr.charId;
  if (current.isCareerEnding) {
    const note = `Reassessment (Day ${dayNumber}): ${charName} is resting comfortably in non-competitive life. Competitive racing remains permanently retired for her safety.`;
    const updated: RaceInjuryAssessment = {
      ...current,
      lastReassessedDay: dayNumber,
      reassessmentNote: note,
    };
    return {
      trainee: {
        ...tr,
        activeInjuryAssessment: updated,
        raceInjuryHistory: (tr.raceInjuryHistory || []).map((item) =>
          item.id === updated.id ? updated : item
        ),
      },
      assessment: updated,
      note,
    };
  }

  const remaining = Math.max(0, current.recoveryDaysRemaining);
  const note =
    remaining <= 1
      ? `Reassessment (Day ${dayNumber}): ${current.diagnosis} is nearly healed (~${remaining}d remaining). One Infirmary visit or Rest Day should restore clearance.`
      : `Reassessment (Day ${dayNumber}): ${current.diagnosis} recovery ${current.recoveryProgressDays}/${current.estimatedRecoveryDays} days complete (${remaining}d remaining). Keep focusing on Infirmary care, Rest Days, or Wit study.`;

  const updated: RaceInjuryAssessment = {
    ...current,
    lastReassessedDay: dayNumber,
    reassessmentNote: note,
  };
  return {
    trainee: {
      ...tr,
      activeInjuryAssessment: updated,
      raceInjuryHistory: (tr.raceInjuryHistory || []).map((item) =>
        item.id === updated.id ? updated : item
      ),
      history: appendHistory(tr, {
        id: makeId('tr-medcheck'),
        dayNumber,
        period: 'afternoon',
        kind: 'infirmary',
        title: `Medical Reassessment: ${current.diagnosis}`,
        summary: note,
        createdAt: nowIso,
      }),
    },
    assessment: updated,
    note,
  };
}

export function calculateTrainingFailureRate(
  energy: number,
  activeConditions: TraineeActiveCondition[],
  stat: TrainingStatKey,
  tempEffects: TrainerTempEffect[] = [],
  activeInjuryAssessment: RaceInjuryAssessment | null = null
): number {
  const tempFailMod = tempEffects.reduce((sum, e) => sum + (e.failureRateMod || 0), 0);
  if (stat === 'wit') {
    const base = energy >= 30 ? 0 : Math.min(28, Math.round((30 - energy) * 0.8));
    return clamp(base + Math.round(tempFailMod * 0.5), 0, 65);
  }
  let rate = 0;
  if (energy < 50) {
    rate = Math.round(((50 - energy) / 50) ** 1.45 * 78);
  }
  if (activeConditions.some((c) => c.id === 'practice-poor')) rate += 6;
  const hasActiveAssessment = Boolean(activeInjuryAssessment && !activeInjuryAssessment.cleared);
  if (hasActiveAssessment && activeInjuryAssessment) {
    if (activeInjuryAssessment.severity === 'severe-injury') rate += 25;
    else if (activeInjuryAssessment.severity === 'moderate-injury') rate += 15;
    else if (activeInjuryAssessment.severity === 'minor-injury') rate += 8;
  } else if (activeConditions.some((c) => c.id === 'minor-strain')) {
    rate += 12;
  }
  rate += tempFailMod;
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
  injurySeverity?: InjurySeverity;
  careerEnding?: boolean;
  facilityLevelBefore?: number;
  facilityLevelAfter?: number;
  facilityLeveledUp?: boolean;
  effectiveFacilityLevel?: number;
  isSummerCamp?: boolean;
  summary: string;
}

/**
 * Transitions a trainee to a retired / post-career state (manual or injury).
 * STRICT RULE: Never fatal. Preserves all career history, relationships, and DMs.
 */
export function retireTrainee(
  trainee: TraineeRecord,
  mode: 'manual' | 'injury',
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  reason?: string,
  nowIso = new Date().toISOString()
): {
  trainee: TraineeRecord;
  dmMessage: string;
  summary: string;
  objectiveResult: ReturnType<typeof evaluateTraineeObjectives>;
} {
  const char = getCharacterById(trainee.charId);
  const name = char?.name || trainee.charId;
  const pool = TRAINING_DIALOGUE_BY_ID[trainee.charId];
  const nextStatus: TraineeCareerStatus = mode === 'injury' ? 'retired-injury' : 'retired-manual';
  const defaultReason =
    mode === 'injury'
      ? `Medical evaluation advised stepping away from competitive racing permanently to protect ${name}’s long-term health.`
      : `${name} concluded her active competitive racing career on her own terms with gratitude.`;
  const finalReason = (reason || defaultReason).trim();
  const dmMessage =
    mode === 'injury'
      ? pool?.onCareerEnding?.[0] ||
        `The doctor said I have to step away from racing for good… Thank you for protecting my future, Trainer. I'm okay, and I'm still here with you.`
      : pool?.onRetired?.[0] ||
        `Thank you for every morning lap and race call, Trainer. Stepping off the entry sheet feels bittersweet — let's keep making memories together!`;
  const summary =
    mode === 'injury'
      ? `${name} retired from competitive racing due to a non-fatal career-ending injury. Her health and history remain protected.`
      : `${name} retired from active racing. Career history, DMs, and relationships remain preserved.`;

  const updated: TraineeRecord = {
    ...initializeTraineeExtras(trainee),
    careerStatus: nextStatus,
    retirementReason: finalReason,
    retiredAt: nowIso,
    retiredDay: Math.max(1, dayNumber),
    careerEndInjuryName: mode === 'injury' ? trainee.careerEndInjuryName || 'Severe Tendon / Structural Strain' : trainee.careerEndInjuryName,
    careerEndInjurySummary: mode === 'injury' ? finalReason : trainee.careerEndInjurySummary,
    scheduledRaceId: undefined,
    history: appendHistory(trainee, {
      id: makeId('tr-ret'),
      dayNumber,
      period,
      kind: 'retirement',
      title: mode === 'injury' ? 'Medical Retirement (Non-Fatal)' : 'Career Retirement',
      summary,
      createdAt: nowIso,
    }),
  };

  const objectiveResult = evaluateTraineeObjectives(updated, dayNumber);
  return { trainee: objectiveResult.trainee, dmMessage, summary, objectiveResult };
}

export function completeScenario(
  trainee: TraineeRecord,
  scenarioId: ScenarioId,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  nowIso = new Date().toISOString()
): {
  trainee: TraineeRecord;
  dmMessage: string;
  summary: string;
  objectiveResult: ReturnType<typeof evaluateTraineeObjectives>;
} {
  const char = getCharacterById(trainee.charId);
  const name = char?.name || trainee.charId;
  const label = SCENARIO_LABELS[scenarioId] || scenarioId;
  const status: TraineeCareerStatus = scenarioId === 'ura-finals' ? 'completed-ura' : 'completed-scenario';
  const summary = `${name} completed the ${label} career scenario! Post-career story chapters and memories are now unlocked.`;
  const dmMessage = `We finished the ${label} together, Trainer! Every race, setback, and laugh brought us here — thank you for believing in me!`;

  const updated: TraineeRecord = {
    ...initializeTraineeExtras(trainee),
    scenarioId,
    careerStatus: status,
    completedScenarioAt: nowIso,
    retiredDay: trainee.retiredDay || Math.max(1, dayNumber),
    postCareerMilestones: Array.from(new Set([...(trainee.postCareerMilestones || []), `completed-${scenarioId}`])),
    scheduledRaceId: undefined,
    history: appendHistory(trainee, {
      id: makeId('tr-scn'),
      dayNumber,
      period,
      kind: 'objective',
      title: `Scenario Completed: ${label}`,
      summary,
      createdAt: nowIso,
    }),
  };

  const objectiveResult = evaluateTraineeObjectives(updated, dayNumber);
  return { trainee: objectiveResult.trainee, dmMessage, summary, objectiveResult };
}

export interface ObjectiveCompletionReward {
  statDelta: Partial<TraineeStats>;
  skillPointsDelta: number;
  bondDelta: number;
  reputationDelta: number;
  moodStep: number;
  dimensionDeltas: Partial<Record<RelationshipDimensionKey, number>>;
  summary: string;
}

export function getObjectiveCompletionReward(
  obj: Pick<TraineeObjective, 'id' | 'category' | 'title' | 'description' | 'targetRaceId' | 'targetRaceIds' | 'isMandatory' | 'progressTarget'>
): ObjectiveCompletionReward {
  let statDelta: Partial<TraineeStats> = {};
  let skillPointsDelta = 15;
  let bondDelta = 1.5;
  let reputationDelta = 1.0;
  let moodStep = 0;
  let dimensionDeltas: Partial<Record<RelationshipDimensionKey, number>> = { trust: 2 };

  if (obj.category === 'career') {
    const linkedRaces = [
      ...(obj.targetRaceId ? [getAnyRaceById(resolveCanonicalRaceId(obj.targetRaceId))] : []),
      ...((obj.targetRaceIds || []).map((id) => getAnyRaceById(resolveCanonicalRaceId(id)))),
    ].filter(Boolean);
    const hasG1 = linkedRaces.some((r) => r?.grade === 'G1');
    const isMajorMilestone =
      (obj.targetRaceIds && obj.targetRaceIds.length >= 2) ||
      hasG1 ||
      (obj.progressTarget ?? 0) >= 4;

    if (isMajorMilestone) {
      statDelta = { speed: 8, stamina: 6, power: 6, guts: 5, wit: 5 };
      skillPointsDelta = 35;
      bondDelta = 2.5;
      reputationDelta = 3.0;
      moodStep = 1;
      dimensionDeltas = { respect: 4, trust: 4, admiration: 4 };
    } else if (obj.isMandatory || linkedRaces.length > 0) {
      statDelta = { speed: 5, power: 4, guts: 3 };
      skillPointsDelta = 22;
      bondDelta = 1.6;
      reputationDelta = 1.5;
      moodStep = 0;
      dimensionDeltas = { respect: 3, trust: 3 };
    } else {
      statDelta = { speed: 4, stamina: 4, guts: 2 };
      skillPointsDelta = 18;
      bondDelta = 1.3;
      reputationDelta = 1.2;
      dimensionDeltas = { trust: 3, respect: 2 };
    }
  } else if (obj.category === 'personal') {
    const text = `${obj.title} ${obj.description}`.toLowerCase();
    const isTrainingFocus =
      /(pace|schedule|notebook|practice|stretch|alarm|routine|drill|form|sprint|warm-up|sleep|rest)/i.test(text);
    if (isTrainingFocus) {
      statDelta = { speed: 3, stamina: 3, wit: 3 };
      skillPointsDelta = 18;
      bondDelta = 1.6;
      reputationDelta = 0.6;
      moodStep = 0;
      dimensionDeltas = { trust: 3, respect: 3, comfort: 2 };
    } else {
      statDelta = { wit: 3, guts: 2 };
      skillPointsDelta = 14;
      bondDelta = 2.2;
      reputationDelta = 0.5;
      moodStep = 1;
      dimensionDeltas = { comfort: 4, affection: 3, trust: 3 };
    }
  } else if (obj.category === 'hidden') {
    statDelta = { speed: 6, stamina: 6, power: 6, guts: 6, wit: 6 };
    skillPointsDelta = 35;
    bondDelta = 2.5;
    reputationDelta = 2.5;
    moodStep = 1;
    dimensionDeltas = { emotionalCloseness: 4, admiration: 4, devotion: 3 };
  } else {
    // Legacy objective
    statDelta = {};
    skillPointsDelta = 30;
    bondDelta = 3.0;
    reputationDelta = 4.0;
    moodStep = 1;
    dimensionDeltas = { devotion: 5, trust: 4, comfort: 4 };
  }

  const statParts = (['speed', 'stamina', 'power', 'guts', 'wit'] as TrainingStatKey[])
    .filter((k) => (statDelta[k] || 0) > 0)
    .map((k) => `+${statDelta[k]} ${STAT_LABELS[k]}`);
  const summaryParts = [
    ...statParts,
    `+${skillPointsDelta} SP`,
    `+${bondDelta.toFixed(1)} Bond`,
    ...(moodStep > 0 ? ['+Mood'] : []),
  ];

  return {
    statDelta,
    skillPointsDelta,
    bondDelta,
    reputationDelta,
    moodStep,
    dimensionDeltas,
    summary: summaryParts.join(' · '),
  };
}

export function evaluateTraineeObjectives(
  trainee: TraineeRecord,
  dayNumber: number,
  context?: { outingsCount?: number; hasOwnPlushie?: boolean; affinity?: number }
): {
  trainee: TraineeRecord;
  newlyCompleted: TraineeObjective[];
  totalSkillPointsDelta: number;
  totalBondDelta: number;
  totalReputationDelta: number;
  relationDimensionDeltas: Partial<Record<RelationshipDimensionKey, number>>;
  rewardSummaries: string[];
} {
  const base = initializeTraineeExtras(trainee);
  const newlyCompleted: TraineeObjective[] = [];
  const claimedSet = new Set<string>(base.claimedObjectiveIds || []);
  let totalSkillPointsDelta = 0;
  let totalBondDelta = 0;
  let totalReputationDelta = 0;
  let totalMoodStep = 0;
  const relationDimensionDeltas: Partial<Record<RelationshipDimensionKey, number>> = {};
  const rewardSummaries: string[] = [];
  const nextStats: TraineeStats = { ...base.stats };

  const raceHistory = base.raceHistory || [];
  const nextObjectives = (base.objectives || []).map((obj) => {
    const next = { ...obj };
    if (!next.completed) {
      if (obj.category === 'career') {
        if (obj.id === 'gs-c10') {
          const ranTakarazuka = raceHistory.some(
            (r) => resolveCanonicalRaceId(r.raceId) === 'takarazuka-kinen'
          );
          const nonFirstCount =
            (base.secondPlaces || 0) + (base.thirdPlaces || 0) + (base.otherPlacements || 0);
          const bouncedBackAfterSetback =
            (nonFirstCount >= 1 && base.totalWins >= 1) ||
            (ranTakarazuka && base.totalWins >= 2);
          const steadyDominance =
            base.totalWins >= 4 && (base.mood === 'Great' || base.mood === 'Good');
          const cleared = bouncedBackAfterSetback || steadyDominance;
          next.progressCurrent = cleared ? 1 : 0;
          if (cleared) {
            next.completed = true;
            next.completedDay = dayNumber;
            newlyCompleted.push(next);
          }
        } else if (obj.id === 'orf-c11') {
          const daishotenRuns = raceHistory.filter(
            (r) => resolveCanonicalRaceId(r.raceId) === 'hanshin-daishoten'
          );
          const ralliedTopTwo = daishotenRuns.some(
            (r) => r.status === 'won' || r.finishPosition <= 2
          );
          next.progressCurrent = ralliedTopTwo ? 1 : 0;
          if (ralliedTopTwo) {
            next.completed = true;
            next.completedDay = dayNumber;
            newlyCompleted.push(next);
          }
        } else if (obj.targetRaceIds && obj.targetRaceIds.length > 0) {
          const targets = obj.targetRaceIds.map(resolveCanonicalRaceId);
          const wonIds = targets.filter((tId) =>
            raceHistory.some((r) => resolveCanonicalRaceId(r.raceId) === tId && r.status === 'won')
          );
          const target = obj.progressTarget || targets.length;
          next.completedRaceIds = wonIds;
          next.progressCurrent = Math.min(target, wonIds.length);
          if (wonIds.length >= target) {
            next.completed = true;
            next.completedDay = dayNumber;
            newlyCompleted.push(next);
          }
        } else if (obj.targetRaceId) {
          const target = obj.progressTarget || 1;
          const canonicalTarget = resolveCanonicalRaceId(obj.targetRaceId);
          const wonTarget = raceHistory.some(
            (r) => resolveCanonicalRaceId(r.raceId) === canonicalTarget && r.status === 'won'
          );
          const ranTarget = raceHistory.some(
            (r) => resolveCanonicalRaceId(r.raceId) === canonicalTarget
          );
          next.progressCurrent = wonTarget ? target : ranTarget ? Math.max(0, target - 1) : 0;
          if (wonTarget) {
            next.completed = true;
            next.completedDay = dayNumber;
            newlyCompleted.push(next);
          }
        } else {
          const target = obj.progressTarget || 1;
          next.progressCurrent = Math.min(target, base.totalWins);
          if (base.totalWins >= target) {
            next.completed = true;
            next.completedDay = dayNumber;
            newlyCompleted.push(next);
          }
        }
      } else if (obj.category === 'personal') {
        const outings =
          context?.outingsCount ??
          base.history.filter(
            (h) =>
              h.kind === 'recreation' ||
              h.kind === 'shrine' ||
              h.kind === 'crane-game' ||
              h.kind === 'lottery'
          ).length;
        const target = obj.progressTarget || 2;
        next.progressCurrent = Math.min(target, outings);
        if (outings >= target || (context?.affinity ?? 0) >= 30) {
          next.completed = true;
          next.completedDay = dayNumber;
          newlyCompleted.push(next);
        }
      } else if (obj.category === 'hidden') {
        const healthyBlock = base.totalTrainings >= 6 && base.activeConditions.length === 0;
        const ownPlush = Boolean(context?.hasOwnPlushie || (base.ownPlushieReactionsSeen?.length || 0) > 0);
        const intlWin = (base.internationalWins ?? 0) > 0;
        if (healthyBlock || ownPlush || intlWin || (context?.affinity ?? 0) >= 45) {
          next.revealed = true;
          next.completed = true;
          next.completedDay = dayNumber;
          newlyCompleted.push(next);
        }
      } else if (obj.category === 'legacy') {
        if (isTraineeRetired(base)) {
          next.completed = true;
          next.completedDay = dayNumber;
          newlyCompleted.push(next);
        }
      }
    }

    // Strict duplicate-reward protection: grant completion rewards at most ONCE per objective ID
    if (next.completed && !next.rewardClaimed && !claimedSet.has(next.id)) {
      const reward = getObjectiveCompletionReward(next);
      for (const statKey of ['speed', 'stamina', 'power', 'guts', 'wit'] as TrainingStatKey[]) {
        const d = reward.statDelta[statKey] || 0;
        if (d > 0) {
          nextStats[statKey] = applyStatDeltaWithCap(
            nextStats[statKey],
            d,
            getTraineeStatCap(base, statKey)
          );
        }
      }
      totalSkillPointsDelta += reward.skillPointsDelta;
      totalBondDelta = Math.round((totalBondDelta + reward.bondDelta) * 10) / 10;
      totalReputationDelta = Math.round((totalReputationDelta + reward.reputationDelta) * 10) / 10;
      totalMoodStep += reward.moodStep;
      for (const [dim, delta] of Object.entries(reward.dimensionDeltas) as Array<
        [RelationshipDimensionKey, number]
      >) {
        if (typeof delta === 'number') {
          relationDimensionDeltas[dim] = (relationDimensionDeltas[dim] || 0) + delta;
        }
      }
      next.rewardClaimed = true;
      next.rewardSummary = reward.summary;
      claimedSet.add(next.id);
      rewardSummaries.push(`${next.title}: ${reward.summary}`);
    }
    return next;
  });

  const nextMood = totalMoodStep > 0 ? shiftMood(base.mood, totalMoodStep, base.activeConditions) : base.mood;

  return {
    trainee: {
      ...base,
      stats: nextStats,
      mood: nextMood,
      skillPoints: base.skillPoints + totalSkillPointsDelta,
      objectives: nextObjectives,
      claimedObjectiveIds: Array.from(claimedSet),
    },
    newlyCompleted,
    totalSkillPointsDelta,
    totalBondDelta,
    totalReputationDelta,
    relationDimensionDeltas,
    rewardSummaries,
  };
}

export interface RomanticRouteEvaluation {
  eligible: boolean;
  blockedReason?: string;
  routeTitle: string;
  routeTheme: string;
  currentStage: RomanticRouteProgress['currentStage'];
  nextScene?: RouteSceneDefinition;
  canAdvanceNextScene: boolean;
  lockReasons: string[];
  progress: RomanticRouteProgress;
}

export function getRomanticRouteStatus(params: {
  trainee: TraineeRecord;
  bond: number;
  dimensions?: Partial<Record<RelationshipDimensionKey, number>>;
}): RomanticRouteEvaluation {
  const tr = initializeTraineeExtras(params.trainee);
  const def = ROMANTIC_ROUTE_BY_ID[tr.charId];
  const progress = tr.romanticRoute!;
  if (!def || !def.eligible || isProtectedCharacter(tr.charId)) {
    return {
      eligible: false,
      blockedReason:
        def?.blockedReason ||
        'Protected Junior Division character — strictly platonic mentorship and friendship only.',
      routeTitle: def?.routeTitle || 'Mentorship & Friendship',
      routeTheme: def?.routeTheme || 'Wholesome growth and mutual encouragement.',
      currentStage: 'professional-partnership',
      canAdvanceNextScene: false,
      lockReasons: ['Romantic routes are disabled for protected characters.'],
      progress: { ...progress, eligible: false },
    };
  }

  const nextScene = def.scenes.find((s) => !progress.completedSceneIds.includes(s.id));
  const lockReasons: string[] = [];
  if (nextScene) {
    if (params.bond < nextScene.requiredBond) {
      lockReasons.push(`Requires Bond ${nextScene.requiredBond}+ (currently ${Math.round(params.bond)}).`);
    }
    if (nextScene.requiresPostCareer && !isTraineeRetired(tr)) {
      lockReasons.push('Unlocks after completing a career scenario or retiring.');
    }
    for (const [dim, needed] of Object.entries(nextScene.requiredDimensions) as Array<[RelationshipDimensionKey, number]>) {
      const currentVal = params.dimensions?.[dim] ?? 0;
      if (currentVal < needed) {
        lockReasons.push(`Requires ${dim} ${needed}+ (currently ${Math.round(currentVal)}).`);
      }
    }
  }

  return {
    eligible: true,
    routeTitle: def.routeTitle,
    routeTheme: def.routeTheme,
    currentStage: progress.currentStage,
    nextScene,
    canAdvanceNextScene: Boolean(nextScene && lockReasons.length === 0),
    lockReasons,
    progress,
  };
}

export function advanceRomanticRouteScene(params: {
  trainee: TraineeRecord;
  sceneId: string;
  choiceId: string;
  bond: number;
  dimensions?: Partial<Record<RelationshipDimensionKey, number>>;
  dayNumber: number;
  period: 'morning' | 'afternoon' | 'night';
  nowIso?: string;
}): {
  ok: boolean;
  reason?: string;
  trainee: TraineeRecord;
  dimensionShifts: Partial<Record<RelationshipDimensionKey, number>>;
  outcomeText: string;
  endingKind?: 'romantic' | 'friendship' | 'professional';
} {
  const nowIso = params.nowIso || new Date().toISOString();
  const status = getRomanticRouteStatus({
    trainee: params.trainee,
    bond: params.bond,
    dimensions: params.dimensions,
  });
  if (!status.eligible) {
    return {
      ok: false,
      reason: status.blockedReason,
      trainee: params.trainee,
      dimensionShifts: {},
      outcomeText: status.blockedReason || 'Romantic route unavailable.',
    };
  }
  const scene = status.nextScene;
  if (!scene || scene.id !== params.sceneId) {
    return {
      ok: false,
      reason: 'That chapter is not currently active.',
      trainee: params.trainee,
      dimensionShifts: {},
      outcomeText: 'Chapter unavailable.',
    };
  }
  if (!status.canAdvanceNextScene) {
    return {
      ok: false,
      reason: status.lockReasons[0] || 'Requirements not yet met.',
      trainee: params.trainee,
      dimensionShifts: {},
      outcomeText: status.lockReasons.join(' '),
    };
  }
  const choice = scene.choices.find((c) => c.id === params.choiceId) || scene.choices[0];
  const def = ROMANTIC_ROUTE_BY_ID[params.trainee.charId];
  const completedSceneIds = [...status.progress.completedSceneIds, scene.id];
  const nextPending = def.scenes.find((s) => !completedSceneIds.includes(s.id));
  const nextStage = nextPending ? nextPending.stage : 'romantic-ending';
  const endingTitle = choice.setsEndingKind
    ? choice.setsEndingKind === 'romantic'
      ? `${status.routeTitle} (Romantic Ending)`
      : choice.setsEndingKind === 'friendship'
        ? `Lifelong Confidants (Friendship Ending)`
        : `Legend & Trainer (Professional Ending)`
    : status.progress.endingTitle;

  const updated: TraineeRecord = {
    ...params.trainee,
    romanticRoute: {
      ...status.progress,
      currentStage: nextStage,
      completedSceneIds,
      chosenOptionIds: {
        ...status.progress.chosenOptionIds,
        [scene.id]: choice.id,
      },
      endingId: choice.setsEndingKind ? `${params.trainee.charId}-${choice.setsEndingKind}` : status.progress.endingId,
      endingTitle,
      endingKind: choice.setsEndingKind || status.progress.endingKind,
      updatedAt: nowIso,
    },
    history: appendHistory(params.trainee, {
      id: makeId('tr-rom'),
      dayNumber: params.dayNumber,
      period: params.period,
      kind: 'romance',
      title: `Story Chapter: ${scene.title}`,
      summary: choice.outcomeText,
      createdAt: nowIso,
    }),
  };

  return {
    ok: true,
    trainee: updated,
    dimensionShifts: choice.dimensionShifts,
    outcomeText: choice.outcomeText,
    endingKind: choice.setsEndingKind,
  };
}

export function performTrainingSession(
  trainee: TraineeRecord,
  stat: TrainingStatKey,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString(),
  options?: { epochDateKey?: string }
): TrainingSessionResult {
  const char = getCharacterById(trainee.charId);
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];
  const injuryTrainCheck = canTrainStatWhileInjured(trainee, stat);
  const failureRate = calculateTrainingFailureRate(
    trainee.energy,
    trainee.activeConditions,
    stat,
    trainee.tempEffects || [],
    trainee.activeInjuryAssessment ?? null
  );

  const hasNightOwl = trainee.activeConditions.some((c) => c.id === 'night-owl');
  const hasSlacker = trainee.activeConditions.some((c) => c.id === 'slacker');
  const hasSlowMetabolism = trainee.activeConditions.some((c) => c.id === 'slow-metabolism');

  // Base energy delta (rebalanced 3-turn economy; Wit slightly restores energy)
  const baseEnergyCost: Record<TrainingStatKey, number> = {
    speed: -24,
    stamina: -23,
    power: -24,
    guts: -25,
    wit: 6,
  };

  let energyDelta = baseEnergyCost[stat];
  if (injuryTrainCheck.extraEnergyCost > 0 && stat !== 'wit') {
    energyDelta -= injuryTrainCheck.extraEnergyCost;
  }
  if (hasNightOwl && trainee.consecutiveTrainings >= 1 && stat !== 'wit') {
    energyDelta -= 10;
  }

  const failed = rng() * 100 < failureRate;

  if (failed) {
    const statLoss = -Math.min(trainee.stats[stat], 6 + Math.floor(rng() * 5));
    const statDelta: Partial<TraineeStats> = { [stat]: statLoss };
    const nextStats: TraineeStats = {
      ...trainee.stats,
      [stat]: applyStatDeltaWithCap(
        trainee.stats[stat],
        statLoss,
        getTraineeStatCap(trainee, stat)
      ),
    };
    const nextConditions = [...trainee.activeConditions];
    let newCondition: TraineeActiveCondition | undefined;

    // Overwork / failure risk classifies fatigue vs temp condition vs injury severity
    const condRoll = rng();
    const prevSeriousCount = nextConditions.filter((c) => c.severity === 'serious').length;
    const isCareerEndingRoll =
      trainee.energy <= 10 && prevSeriousCount >= 1 && trainee.consecutiveTrainings >= 4 && condRoll < 0.04;

    if (isCareerEndingRoll) {
      const charName = char?.name || trainee.charId;
      const injuryName = 'Severe Ligament Structural Injury';
      const injuryNote = `Repeated high-risk training at critically low energy caused a non-fatal career-ending injury. Doctors advised ${charName} to retire safely from competitive racing.`;
      const ceTrainee: TraineeRecord = {
        ...trainee,
        stats: nextStats,
        energy: clamp(trainee.energy + Math.round(energyDelta * 0.5), 0, trainee.maxEnergy),
        mood: shiftMood(trainee.mood, -2, nextConditions),
        careerEndInjuryName: injuryName,
        careerEndInjurySummary: injuryNote,
        activeConditions: [
          ...nextConditions,
          {
            id: 'minor-strain',
            name: injuryName,
            effectSummary: 'Non-fatal career-ending injury. Competitive racing ended permanently; recovery & social life continue safely.',
            detectedDay: dayNumber,
            severity: 'serious',
            injurySeverity: 'career-ending',
            isMedicalCondition: true,
            isCareerEnding: true,
            blocksTraining: true,
            blocksRacing: true,
            treatmentVisitsCompleted: 0,
            treatmentVisitsRequired: 0,
            recoveryDaysRemaining: 0,
            narrativeNote: injuryNote,
            source: 'gameplay',
          },
        ],
      };
      const retired = retireTrainee(ceTrainee, 'injury', dayNumber, period, injuryNote, nowIso);
      return {
        trainee: retired.trainee,
        failed: true,
        failureRate,
        statDelta,
        energyDelta: retired.trainee.energy - trainee.energy,
        skillPointsDelta: 0,
        bondDelta: 0,
        reputationDelta: 0,
        injurySeverity: 'career-ending',
        careerEnding: true,
        summary: retired.summary,
      };
    }

    let injurySeverity: InjurySeverity = 'temp-condition';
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
      const blocks = condId === 'minor-strain' && trainee.energy < 16;
      injurySeverity = blocks
        ? 'severe-injury'
        : condId === 'minor-strain'
          ? 'moderate-injury'
          : 'temp-condition';
      newCondition = {
        ...def,
        detectedDay: dayNumber,
        injurySeverity,
        isMedicalCondition: true,
        blocksTraining: blocks,
        blocksRacing: blocks,
        treatmentVisitsCompleted: 0,
        treatmentVisitsRequired: blocks ? 2 : def.treatmentVisitsRequired || 1,
        recoveryDaysRemaining: blocks ? 3 : condId === 'minor-strain' ? 2 : 1,
      };
      nextConditions.push(newCondition);
    }

    const nextMood = shiftMood(trainee.mood, -1, nextConditions);
    const nextEnergy = clamp(trainee.energy + Math.round(energyDelta * 0.5), 0, trainee.maxEnergy);
    const summary = newCondition
      ? `${STAT_LABELS[stat]} session stumbled (${statLoss}) and triggered ${newCondition.name}${newCondition.blocksTraining ? ' (medical hold — Infirmary required)' : ''}.`
      : `${STAT_LABELS[stat]} session went awry (${statLoss}) due to fatigue. Mood dipped to ${MOOD_LABELS[nextMood]}.`;

    const nextTrainee: TraineeRecord = {
      ...trainee,
      stats: nextStats,
      energy: nextEnergy,
      mood: nextMood,
      careerStatus: nextConditions.some((c) => c.blocksTraining || c.blocksRacing) ? 'injured-sidelined' : trainee.careerStatus || 'active',
      activeConditions: nextConditions,
      consecutiveTrainings: trainee.consecutiveTrainings + 1,
      totalTrainings: trainee.totalTrainings + 1,
      lastTrainedDay: dayNumber,
      lastTrainedPeriod: period,
      history: appendHistory(trainee, {
        id: makeId('tr-fail'),
        dayNumber,
        period,
        kind: newCondition?.blocksTraining ? 'injury' : 'training',
        stat,
        title: newCondition?.blocksTraining ? `Injury: ${newCondition.name}` : `${STAT_LABELS[stat]} Training Failed`,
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
      injurySeverity: newCondition ? injurySeverity : 'fatigue',
      careerEnding: false,
      summary,
    };
  }

  // Successful session — apply growth bonus, mood multiplier, facility level & Summer Camp multiplier
  const facilityInfo = getEffectiveFacilityLevel(trainee, stat, dayNumber, options?.epochDateKey);
  const growthPct = profile?.growthBonus[stat] || 0;
  const moodMult = MOOD_TRAINING_MULTIPLIER[trainee.mood];
  const slackerPenalty = hasSlacker && rng() < 0.35 ? 0.55 : 1;
  const metabPenalty = hasSlowMetabolism && stat === 'speed' ? 0.5 : 1;

  const tempGainMod = (trainee.tempEffects || []).reduce((sum, e) => sum + (e.trainingGainMod || 0), 0);
  const gainMult = Math.max(0.5, 1 + tempGainMod);

  const primaryGain = Math.max(
    4,
    Math.round(
      (15 + Math.floor(rng() * 7)) *
        (1 + growthPct / 100) *
        moodMult *
        slackerPenalty *
        metabPenalty *
        gainMult *
        facilityInfo.gainMultiplier
    )
  );

  const secondaryMap: Record<TrainingStatKey, TrainingStatKey> = {
    speed: 'power',
    stamina: 'guts',
    power: 'stamina',
    guts: 'speed',
    wit: 'speed',
  };
  const secondaryStat = secondaryMap[stat];
  const secondaryFacilityMult = 1 + (facilityInfo.effectiveLevel - 1) * 0.08;
  const secondaryGain = Math.max(
    2,
    Math.round((5 + Math.floor(rng() * 4)) * moodMult * slackerPenalty * secondaryFacilityMult)
  );
  const skillPointsDelta = Math.round((stat === 'wit' ? 16 : 10) + Math.floor(rng() * 6));

  // Advance ONLY saved normal facility XP & level (never overwrite saved normal levels with Summer Camp's Lv 5)
  const nextFacilityXpMap = {
    ...createDefaultFacilityXp(),
    ...(trainee.facilityXp || {}),
  };
  const nextFacilityLevelMap = {
    ...createDefaultFacilityLevels(),
    ...(trainee.facilityLevels || {}),
  };
  const prevSavedLevel = facilityInfo.savedLevel;
  const nextStatXp = facilityInfo.totalXp + 1;
  const nextSavedLevel = Math.max(prevSavedLevel, computeLevelFromFacilityXp(nextStatXp));
  nextFacilityXpMap[stat] = nextStatXp;
  nextFacilityLevelMap[stat] = nextSavedLevel;
  const facilityLeveledUp = nextSavedLevel > prevSavedLevel;

  const primaryCap = getTraineeStatCap(trainee, stat);
  const secondaryCap = getTraineeStatCap(trainee, secondaryStat);
  const nextPrimaryVal = applyStatDeltaWithCap(trainee.stats[stat], primaryGain, primaryCap);
  const nextSecondaryVal = applyStatDeltaWithCap(
    trainee.stats[secondaryStat],
    secondaryGain,
    secondaryCap
  );
  const actualPrimaryGain = nextPrimaryVal - trainee.stats[stat];
  const actualSecondaryGain = nextSecondaryVal - trainee.stats[secondaryStat];

  const statDelta: Partial<TraineeStats> = {
    [stat]: actualPrimaryGain,
    [secondaryStat]: actualSecondaryGain,
  };
  const nextStats: TraineeStats = {
    ...trainee.stats,
    [stat]: nextPrimaryVal,
    [secondaryStat]: nextSecondaryVal,
  };

  // Chance of mild overwork condition if pushing past 4+ consecutive sessions at low energy
  const nextConditions = [...trainee.activeConditions];
  let newCondition: TraineeActiveCondition | undefined;
  if (trainee.consecutiveTrainings >= 4 && trainee.energy < 40 && stat !== 'wit' && rng() < 0.35) {
    const pickId: MedicalConditionId = rng() < 0.5 ? 'night-owl' : 'slow-metabolism';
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
  const facilityTag = facilityInfo.isSummerCampBoosted
    ? `Summer Camp Lv. 5`
    : `Lv. ${facilityInfo.effectiveLevel}`;
  const summary =
    `${char?.name || trainee.charId} completed ${STAT_LABELS[stat]} training [${facilityTag}] ` +
    `(+${actualPrimaryGain} ${STAT_LABELS[stat]}, +${actualSecondaryGain} ${STAT_LABELS[secondaryStat]}, +${skillPointsDelta} SP)` +
    (facilityLeveledUp ? ` · ${STAT_LABELS[stat]} Facility reached Lv. ${nextSavedLevel}!` : '') +
    (newCondition ? ` — warning: developed ${newCondition.name}.` : '.');

  const nextTrainee: TraineeRecord = {
    ...trainee,
    stats: nextStats,
    facilityLevels: nextFacilityLevelMap,
    facilityXp: nextFacilityXpMap,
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
      title: `${STAT_LABELS[stat]} Training (${facilityTag})`,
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
    facilityLevelBefore: prevSavedLevel,
    facilityLevelAfter: nextSavedLevel,
    facilityLeveledUp,
    effectiveFacilityLevel: facilityInfo.effectiveLevel,
    isSummerCamp: facilityInfo.isSummerCampActive,
    summary,
  };
}

export type RestOutcomeTier = 'sleep-deprived' | 'all-refreshed' | 'well-rested';

export const REST_OUTCOME_CONFIG: Record<
  RestOutcomeTier,
  { label: string; energyGain: number; moodBoost: number }
> = {
  'sleep-deprived': { label: 'Sleep Deprived', energyGain: 30, moodBoost: 0 },
  'all-refreshed': { label: 'All Refreshed', energyGain: 50, moodBoost: 0 },
  'well-rested': { label: 'Well-Rested', energyGain: 70, moodBoost: 1 },
};

export function performRestDay(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): {
  trainee: TraineeRecord;
  energyDelta: number;
  outcome: RestOutcomeTier;
  outcomeLabel: string;
  newCondition?: TraineeActiveCondition;
  curedNames: string[];
  summary: string;
} {
  const roll = rng();
  const outcome: RestOutcomeTier =
    roll < 0.2 ? 'sleep-deprived' : roll < 0.78 ? 'all-refreshed' : 'well-rested';
  const cfg = REST_OUTCOME_CONFIG[outcome];
  const nextEnergy = clamp(trainee.energy + cfg.energyGain, 0, trainee.maxEnergy);
  const actualDelta = nextEnergy - trainee.energy;

  let nextConditions = [...trainee.activeConditions];
  let newCondition: TraineeActiveCondition | undefined;
  const curedNames: string[] = [];

  if (outcome === 'sleep-deprived') {
    // Night Owl triggers rarely and ONLY when Sleep Deprived (~15% of Sleep Deprived = ~3% overall)
    if (!nextConditions.some((c) => c.id === 'night-owl') && rng() < 0.15) {
      newCondition = {
        ...CONDITION_CATALOG['night-owl'],
        detectedDay: dayNumber,
        recoveryDaysRemaining: 1,
      };
      nextConditions.push(newCondition);
    }
  } else {
    // Probabilistic condition recovery on All Refreshed & Well-Rested, scaled by severity
    const remaining: TraineeActiveCondition[] = [];
    for (const cond of nextConditions) {
      if (cond.isCareerEnding || cond.blocksTraining || cond.blocksRacing) {
        remaining.push(cond);
        continue;
      }
      const cureChance =
        outcome === 'well-rested'
          ? cond.severity === 'mild'
            ? 0.55
            : cond.severity === 'moderate'
              ? 0.32
              : 0.15
          : cond.severity === 'mild'
            ? 0.25
            : cond.severity === 'moderate'
              ? 0.12
              : 0.05;
      if (rng() < cureChance) {
        curedNames.push(cond.name);
      } else {
        remaining.push(cond);
      }
    }
    nextConditions = remaining;
  }

  const nextMood =
    cfg.moodBoost > 0
      ? shiftMood(trainee.mood, cfg.moodBoost, nextConditions)
      : curedNames.length > 0
        ? shiftMood(trainee.mood, 0, nextConditions)
        : trainee.mood;

  const curedText =
    curedNames.length > 0 ? ` and naturally recovered from ${curedNames.join(', ')}` : '';
  const summary =
    outcome === 'well-rested'
      ? `Well-Rested! Deep sleep recovered +${actualDelta} Energy, boosted mood to ${MOOD_LABELS[nextMood]}${curedText}.`
      : outcome === 'all-refreshed'
        ? `All Refreshed! Solid sleep recovered +${actualDelta} Energy${curedText}.`
        : newCondition
          ? `Sleep Deprived — restless sleep recovered +${actualDelta} Energy and triggered Night Owl.`
          : `Sleep Deprived — restless sleep only recovered +${actualDelta} Energy.`;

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
        title: `Rest Day (${cfg.label})`,
        summary,
        energyDelta: actualDelta,
        createdAt: nowIso,
      }),
    },
    energyDelta: actualDelta,
    outcome,
    outcomeLabel: cfg.label,
    newCondition,
    curedNames,
    summary,
  };
}

export function visitInfirmary(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): {
  ok: boolean;
  reason?: string;
  trainee: TraineeRecord;
  curedNames: string[];
  treatmentFailed: boolean;
  energyDelta: number;
  summary: string;
} {
  const eligibility = canVisitInfirmary(trainee);
  if (!eligibility.ok) {
    return {
      ok: false,
      reason: eligibility.reason,
      trainee,
      curedNames: [],
      treatmentFailed: false,
      energyDelta: 0,
      summary: eligibility.reason || 'Infirmary visit is not needed right now.',
    };
  }

  const prevConditions = trainee.activeConditions;
  const treatmentRoll = rng();
  // ~18% treatment failure rate: condition persists while still offering small +10..15 Energy recovery
  if (treatmentRoll >= 0.82) {
    const smallEnergyGain = 10 + Math.floor(rng() * 6); // +10 to +15
    const nextEnergy = clamp(trainee.energy + smallEnergyGain, 0, trainee.maxEnergy);
    const energyDelta = nextEnergy - trainee.energy;
    const activeNames = prevConditions.map((c) => c.name).filter(Boolean);
    const condLabel =
      activeNames.length > 0
        ? activeNames.join(', ')
        : trainee.activeInjuryAssessment?.diagnosis || 'active condition';
    const summary = `Infirmary treatment failed to clear ${condLabel} this visit, though brief bed rest restored +${energyDelta} Energy.`;

    return {
      ok: true,
      trainee: {
        ...trainee,
        energy: nextEnergy,
        consecutiveTrainings: 0,
        lastInfirmaryDay: dayNumber,
        history: appendHistory(trainee, {
          id: makeId('tr-inf'),
          dayNumber,
          period,
          kind: 'infirmary',
          title: 'Infirmary Care (Incomplete)',
          summary,
          energyDelta,
          createdAt: nowIso,
        }),
      },
      curedNames: [],
      treatmentFailed: true,
      energyDelta,
      summary,
    };
  }

  const curedNames: string[] = [];
  const remaining: TraineeActiveCondition[] = [];

  for (const cond of prevConditions) {
    if (cond.isCareerEnding) {
      remaining.push(cond);
      continue;
    }
    const visitsDone = (cond.treatmentVisitsCompleted || 0) + 1;
    const visitsReq = cond.treatmentVisitsRequired || (cond.severity === 'serious' ? 2 : 1);
    const cleared =
      isNegativeRaceCondition(cond) ||
      visitsDone >= visitsReq ||
      (cond.severity !== 'serious' && !trainee.activeInjuryAssessment && rng() < 0.92);
    if (cleared) {
      curedNames.push(cond.name);
    } else {
      remaining.push({
        ...cond,
        treatmentVisitsCompleted: visitsDone,
        treatmentVisitsRequired: visitsReq,
        recoveryDaysRemaining: Math.max(1, cond.recoveryDaysRemaining - 2),
        inInfirmary: true,
      });
    }
  }

  let nextAssessment = trainee.activeInjuryAssessment ?? null;
  let nextInjuryHistory = Array.isArray(trainee.raceInjuryHistory) ? [...trainee.raceInjuryHistory] : [];
  if (nextAssessment && !nextAssessment.cleared && !nextAssessment.isCareerEnding) {
    const matchedRemaining = remaining.find((c) => c.name === nextAssessment!.diagnosis);
    if (!matchedRemaining) {
      const clearedAssessment: RaceInjuryAssessment = {
        ...nextAssessment,
        inInfirmary: true,
        recoveryDaysRemaining: 0,
        recoveryProgressDays: nextAssessment.estimatedRecoveryDays,
        cleared: true,
        clearedDay: dayNumber,
        reassessmentNote: `Cleared at Tracen Infirmary on Day ${dayNumber}.`,
      };
      nextInjuryHistory = nextInjuryHistory.map((item) =>
        item.id === clearedAssessment.id ? clearedAssessment : item
      );
      if (!curedNames.includes(nextAssessment.diagnosis)) {
        curedNames.push(nextAssessment.diagnosis);
      }
      nextAssessment = null;
    } else {
      const acceleratedProgress = Math.min(
        nextAssessment.estimatedRecoveryDays,
        nextAssessment.recoveryProgressDays + 2
      );
      const updatedAssessment: RaceInjuryAssessment = {
        ...nextAssessment,
        inInfirmary: true,
        recoveryProgressDays: acceleratedProgress,
        recoveryDaysRemaining: Math.max(1, matchedRemaining.recoveryDaysRemaining),
        reassessmentNote: `Infirmary treatment completed on Day ${dayNumber}; recovery accelerated.`,
      };
      nextInjuryHistory = nextInjuryHistory.map((item) =>
        item.id === updatedAssessment.id ? updatedAssessment : item
      );
      nextAssessment = updatedAssessment;
    }
  }

  const nextEnergy = clamp(trainee.energy + 18, 0, trainee.maxEnergy);
  const nextMood = curedNames.length > 0 ? shiftMood(trainee.mood, 1, remaining) : trainee.mood;
  const energyDelta = nextEnergy - trainee.energy;
  const stillBlocked =
    remaining.some((c) => c.blocksTraining || c.blocksRacing) ||
    Boolean(nextAssessment && !nextAssessment.cleared);

  const summary =
    curedNames.length > 0
      ? `Infirmary treatment cleared ${curedNames.join(', ')} and restored +${energyDelta} Energy.`
      : `Treatment progressed (+${energyDelta} Energy). Follow-up care recommended on the next day.`;

  return {
    ok: true,
    trainee: {
      ...trainee,
      energy: nextEnergy,
      mood: nextMood,
      careerStatus: isTraineeRetired(trainee)
        ? trainee.careerStatus
        : stillBlocked
          ? 'injured-sidelined'
          : 'active',
      activeConditions: remaining,
      activeInjuryAssessment: nextAssessment,
      raceInjuryHistory: nextInjuryHistory,
      consecutiveTrainings: 0,
      lastInfirmaryDay: dayNumber,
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
    treatmentFailed: false,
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

export function evolveTraineeSkill(
  trainee: TraineeRecord,
  evolvedSkillId: string,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  nowIso = new Date().toISOString()
): { ok: boolean; reason?: string; trainee: TraineeRecord; summary: string } {
  const evo = EVOLVED_SKILL_BY_ID[evolvedSkillId];
  if (!evo) {
    return { ok: false, reason: 'Evolved skill not found.', trainee, summary: 'Evolved skill not found.' };
  }
  const currentEvolved = trainee.evolvedSkillIds || [];
  const check = canEvolveSkill(evo, {
    stats: trainee.stats,
    skillPoints: trainee.skillPoints,
    learnedSkillIds: trainee.learnedSkillIds,
    evolvedSkillIds: currentEvolved,
    totalWins: trainee.totalWins,
  });
  if (!check.ok) {
    return { ok: false, reason: check.reason, trainee, summary: check.reason || 'Cannot evolve skill.' };
  }
  const summary = `Evolved skill into "${evo.name}" (${evo.evolutionCostSp} SP) — ${evo.effectSummary}`;
  return {
    ok: true,
    summary,
    trainee: {
      ...trainee,
      skillPoints: trainee.skillPoints - evo.evolutionCostSp,
      evolvedSkillIds: [...currentEvolved, evo.id],
      history: appendHistory(trainee, {
        id: makeId('tr-evo'),
        dayNumber,
        period,
        kind: 'evolve-skill',
        title: `Skill Evolved: ${evo.name}`,
        summary,
        skillPointsDelta: -evo.evolutionCostSp,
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
  const bondDelta = Math.round((def.bondDelta + (isFavorite ? 0.5 : 0)) * 10) / 10;
  const spGain = def.skillPointsDelta + (isFavorite ? 6 : 0);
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
  const nextConditions = [...trainee.activeConditions];
  let clearedNote = '';
  if (fortune.clearsMinorCondition || fortune.tempEffect.kind === 'buff') {
    const idx = nextConditions.findIndex(
      (c) => (fortune.clearsMinorCondition && c.severity === 'mild') || isNegativeRaceCondition(c)
    );
    if (idx >= 0) {
      clearedNote = ` Cleared ${nextConditions[idx].name}!`;
      nextConditions.splice(idx, 1);
    }
  }
  const nextTempEffects: TrainerTempEffect[] = [
    ...(trainee.tempEffects || []).filter((e) => e.source !== 'shrine'),
    {
      ...fortune.tempEffect,
      source: 'shrine',
      appliedDay: dayNumber,
    },
  ];
  const nextEnergy = clamp(trainee.energy + fortune.energyDelta, 0, trainee.maxEnergy);
  const nextMood = shiftMood(trainee.mood, fortune.moodStep, nextConditions);
  const energyWord = nextEnergy - trainee.energy >= 0 ? `+${nextEnergy - trainee.energy}` : `${nextEnergy - trainee.energy}`;
  const summary =
    `Drew ${fortune.jpLabel} (${fortune.label})! ${fortune.blessingNote} ` +
    `(${energyWord} Energy, Mood → ${MOOD_LABELS[nextMood]})${clearedNote}`;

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
      tempEffects: nextTempEffects,
      consecutiveTrainings: fortune.tempEffect.kind === 'buff' ? Math.max(0, trainee.consecutiveTrainings - 1) : trainee.consecutiveTrainings,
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

function pickPlushieForRound(
  traineeCharId: string,
  size: 'ordinary' | 'giant',
  rng: () => number,
  options?: {
    recentCharIds?: string[];
    sessionCharCounts?: Record<string, number>;
  }
): {
  id: string;
  name: string;
  size: 'ordinary' | 'giant';
  rarity: ItemRarity;
  charId: string;
  isOwnPlushie?: boolean;
} {
  const char = getCharacterById(traineeCharId);
  const pool = size === 'giant' ? GIANT_CHARACTER_PLUSHIES : ORDINARY_CHARACTER_PLUSHIES;
  const friendSet = new Set(char?.closeFriends || []);
  const recentCharIds = options?.recentCharIds || [];
  const sessionCharCounts = options?.sessionCharCounts || {};

  // Build smoothed cross-session recency penalties (most recent 12 catches) so the
  // full 147-character roster stays genuinely varied without forced rotations.
  const recentRankMap = new Map<string, number>();
  for (let i = 0; i < recentCharIds.length; i++) {
    const cid = recentCharIds[i];
    if (cid && !recentRankMap.has(cid)) {
      recentRankMap.set(cid, i);
    }
  }

  let nonTraineeWeightTotal = 0;
  const baseWeighted = pool.map((entry) => {
    const sessionCount = sessionCharCounts[entry.charId] || 0;
    const recentRank = recentRankMap.get(entry.charId);
    if (entry.charId === traineeCharId) {
      return { entry, baseWeight: 0, sessionCount, recentRank };
    }
    let w = Math.max(1, entry.weight);
    // Subtle affinity bump for close friends without letting 1-4 friends monopolize grabs
    if (friendSet.has(entry.charId)) {
      w *= 1.85;
    }
    // Soft probabilistic dampening for within-session duplicates
    if (sessionCount > 0) {
      w *= Math.pow(0.16, sessionCount);
    }
    // Soft cross-session recency dampening so the same plushies don't repeat endlessly
    if (typeof recentRank === 'number') {
      if (recentRank < 3) w *= 0.25;
      else if (recentRank < 8) w *= 0.48;
      else if (recentRank < 12) w *= 0.72;
    }
    nonTraineeWeightTotal += w;
    return { entry, baseWeight: w, sessionCount, recentRank };
  });

  // Give the current trainee a meaningful elevated chance (~13.5% ordinary / ~15% giant baseline)
  // while keeping the entire cast strongly relevant and softening repeat trainee drops cleanly.
  const targetTraineeShare = size === 'giant' ? 0.15 : 0.135;
  const weightedPool = baseWeighted.map(({ entry, baseWeight, sessionCount, recentRank }) => {
    if (entry.charId !== traineeCharId) {
      return { ...entry, weight: Math.max(0.05, baseWeight) };
    }
    let ownWeight =
      nonTraineeWeightTotal > 0
        ? (nonTraineeWeightTotal * targetTraineeShare) / (1 - targetTraineeShare)
        : Math.max(1, entry.weight * 8);
    if (sessionCount > 0) {
      ownWeight *= Math.pow(0.3, sessionCount);
    }
    if (typeof recentRank === 'number' && recentRank < 3) {
      ownWeight *= 0.6;
    }
    return { ...entry, weight: Math.max(0.5, ownWeight) };
  });

  const pick = pickWeighted(weightedPool, rng);
  return {
    id: pick.id,
    name: pick.name,
    size: pick.size,
    rarity: pick.rarity,
    charId: pick.charId,
    isOwnPlushie: pick.charId === traineeCharId,
  };
}

/**
 * Full 3-round Umamusume Crane Game session:
 *   - Supports misses, single grabs, connected plushies (2–5 in one round!), and rare Giant plushies.
 *   - Tracks Ordinary Cuties vs Giant Cuties vs Total Prizes.
 *   - Updates plushie collection tracker & unified inventory items.
 */
export function playCraneGameSession(
  trainer: TrainerState,
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): {
  trainer: TrainerState;
  trainee: TraineeRecord;
  session: CraneGameSessionResult;
} {
  const rounds: CraneGameRoundResult[] = [];
  const allCaught: CraneGameRoundResult['caught'] = [];
  const recentCharIds = (trainer.inventory?.plushies || [])
    .slice(0, 12)
    .map((p) => p.charId)
    .filter((id): id is string => Boolean(id));
  const sessionCharCounts: Record<string, number> = {};
  const recordSessionPick = (picked: { charId: string }) => {
    sessionCharCounts[picked.charId] = (sessionCharCounts[picked.charId] || 0) + 1;
  };
  let ordinaryCount = 0;
  let giantCount = 0;

  for (let r = 1; r <= CRANE_GAME_ROUNDS; r++) {
    const roll = rng();
    if (roll < 0.28) {
      rounds.push({
        round: r,
        outcome: 'miss',
        caught: [],
        description: `Round ${r}: The claw swayed wide and dropped empty-handed.`,
      });
    } else if (roll < 0.40) {
      const giant = pickPlushieForRound(trainee.charId, 'giant', rng, {
        recentCharIds,
        sessionCharCounts,
      });
      recordSessionPick(giant);
      const bonusSmall =
        rng() < 0.45
          ? [
              pickPlushieForRound(trainee.charId, 'ordinary', rng, {
                recentCharIds,
                sessionCharCounts,
              }),
            ]
          : [];
      for (const b of bonusSmall) recordSessionPick(b);
      const caught = [giant, ...bonusSmall];
      giantCount += 1;
      ordinaryCount += bonusSmall.length;
      allCaught.push(...caught);
      rounds.push({
        round: r,
        outcome: 'giant',
        caught,
        description:
          bonusSmall.length > 0
            ? `Round ${r}: GIANT CATCH! Hooked ${giant.name} plus a bonus ${bonusSmall[0].name}!`
            : `Round ${r}: GIANT CATCH! Hauled up ${giant.name}!`,
      });
    } else if (roll < 0.68) {
      const chainCount = 2 + Math.floor(rng() * 4); // 2 to 5 connected plushies!
      const caught: CraneGameRoundResult['caught'] = [];
      for (let i = 0; i < chainCount; i++) {
        const nextPick = pickPlushieForRound(trainee.charId, 'ordinary', rng, {
          recentCharIds,
          sessionCharCounts,
        });
        recordSessionPick(nextPick);
        caught.push(nextPick);
      }
      ordinaryCount += caught.length;
      allCaught.push(...caught);
      rounds.push({
        round: r,
        outcome: 'connected',
        caught,
        description: `Round ${r}: Connected Chain! Pulled ${caught.length} Ordinary Cuties in a single grab!`,
      });
    } else {
      const single = pickPlushieForRound(trainee.charId, 'ordinary', rng, {
        recentCharIds,
        sessionCharCounts,
      });
      recordSessionPick(single);
      ordinaryCount += 1;
      allCaught.push(single);
      rounds.push({
        round: r,
        outcome: 'single',
        caught: [single],
        description: `Round ${r}: Clean grab! Caught ${single.name}.`,
      });
    }
  }

  const totalPrizes = ordinaryCount + giantCount;
  const tier: CraneGameSessionResult['tier'] =
    giantCount >= 1 || totalPrizes >= 5
      ? 'big-win'
      : totalPrizes >= 1
        ? 'small-success'
        : 'miss';

  const moodStep = tier === 'big-win' ? 2 : tier === 'small-success' ? 1 : 0;
  const skillPointsDelta = tier === 'big-win' ? 28 + giantCount * 8 : tier === 'small-success' ? 10 + totalPrizes * 2 : 4;
  const bondDelta = tier === 'big-win' ? 2.0 : tier === 'small-success' ? 1.0 : 0.4;
  const nextMood = shiftMood(trainee.mood, moodStep, trainee.activeConditions);

  const char = getCharacterById(trainee.charId);
  const gotOwn = allCaught.some((c) => c.isOwnPlushie);
  const seenGlobal = trainer.seenOwnPlushieMessages?.[trainee.charId] || [];
  const seenLocal = trainee.ownPlushieReactionsSeen || [];
  const mergedSeen = Array.from(new Set([...seenGlobal, ...seenLocal]));
  let ownPlushieReactionId: string | undefined;
  let reactionText: string;

  if (gotOwn) {
    const picked = pickNonRepeatingOwnPlushieReaction(trainee.charId, char?.name || trainee.charId, mergedSeen);
    ownPlushieReactionId = picked.id;
    reactionText = picked.text;
  } else if (tier === 'big-win') {
    reactionText = `BIG WIN! ${ordinaryCount} Ordinary, ${giantCount} Giant — ${totalPrizes} character plushies total! ${char?.name || 'Your trainee'} can barely hold them all!`;
  } else if (tier === 'small-success') {
    reactionText = `Nice catch! Won ${totalPrizes} plushie${totalPrizes === 1 ? '' : 's'} (${allCaught.map((c) => c.name).slice(0, 2).join(', ')}).`;
  } else {
    reactionText = `Three swings and three close drops — still a fun breather by the arcade!`;
  }

  const nextConditions = [...trainee.activeConditions];
  let craneClearedNote = '';
  if (tier === 'big-win' || gotOwn) {
    const negIdx = nextConditions.findIndex((c) => isNegativeRaceCondition(c));
    if (negIdx >= 0) {
      craneClearedNote = ` Cleared negative condition ${nextConditions[negIdx].name}!`;
      nextConditions.splice(negIdx, 1);
    }
  }

  const summary =
    tier === 'miss'
      ? `Crane Game (3 rounds): 0 prizes — shared a laugh at the arcade.`
      : `Crane Game ${tier === 'big-win' ? 'BIG WIN!' : 'Success'}: ${ordinaryCount} Ordinary, ${giantCount} Giant (${totalPrizes} total).${craneClearedNote}`;

  const nextOwnSeen = ownPlushieReactionId
    ? Array.from(new Set([...seenLocal, ownPlushieReactionId]))
    : seenLocal;

  const nextTrainee: TraineeRecord = {
    ...trainee,
    mood: nextMood,
    skillPoints: trainee.skillPoints + skillPointsDelta,
    activeConditions: nextConditions,
    ownPlushieReactionsSeen: nextOwnSeen,
    history: appendHistory(trainee, {
      id: makeId('tr-crn'),
      dayNumber,
      period,
      kind: 'crane-game',
      title: `Crane Game (${totalPrizes} prize${totalPrizes === 1 ? '' : 's'})`,
      summary,
      skillPointsDelta,
      createdAt: nowIso,
    }),
  };

  // Update inventory plushies + collection tracker + unified items
  const nextCollection: Record<string, PlushieCollectionEntry> = {
    ...(trainer.inventory.plushieCollection || {}),
  };
  let nextItems = Array.isArray(trainer.inventory.items) ? [...trainer.inventory.items] : [];
  const newPlushieRecords = allCaught.map((p) => {
    const prevCol = nextCollection[p.id];
    nextCollection[p.id] = prevCol
      ? { ...prevCol, count: prevCol.count + 1, lastWonAt: nowIso }
      : {
          id: p.id,
          name: p.name,
          size: p.size,
          rarity: p.rarity,
          charId: p.charId,
          count: 1,
          giftedCount: 0,
          firstWonAt: nowIso,
          lastWonAt: nowIso,
        };
    const tempTrainer: TrainerState = { ...trainer, inventory: { ...trainer.inventory, items: nextItems } };
    nextItems = addInventoryItem(tempTrainer, p.id, 1, {
      charId: p.charId,
      size: p.size,
      nameOverride: p.name,
      categoryOverride: 'plushie',
      rarityOverride: p.rarity,
      descriptionOverride:
        p.size === 'giant'
          ? `Rare oversized Crane Game plushie of ${(p.charId && getCharacterById(p.charId)?.name) || p.charId || p.name}!`
          : `Collectible Crane Game plushie of ${(p.charId && getCharacterById(p.charId)?.name) || p.charId || p.name} — keep or gift it!`,
      effectSummaryOverride:
        p.charId === trainee.charId
          ? 'Gift to matching Uma for huge Mood, +20 SP & +2.4 Bond boost.'
          : 'Gift to any trainee for Mood boost, +8 SP & +1.0 Bond (+20 SP / +2.4 Bond for matching Uma!).',
      sourceOverride: 'crane-game',
      nowIso,
    });
    return {
      id: p.id,
      name: p.name,
      rarity: p.rarity,
      size: p.size,
      wonAt: nowIso,
      charId: p.charId,
    };
  });

  const nextSeenMap = { ...(trainer.seenOwnPlushieMessages || {}) };
  if (ownPlushieReactionId) {
    nextSeenMap[trainee.charId] = Array.from(new Set([...seenGlobal, ownPlushieReactionId]));
  }

  const nextTrainer: TrainerState = {
    ...trainer,
    lastCraneDay: dayNumber,
    lastSpecialRecreationDay: dayNumber,
    seenOwnPlushieMessages: nextSeenMap,
    trainees: { ...trainer.trainees, [trainee.charId]: nextTrainee },
    inventory: {
      ...trainer.inventory,
      plushies: [...newPlushieRecords, ...trainer.inventory.plushies].slice(0, 200),
      plushieCollection: nextCollection,
      items: nextItems,
    },
    totalActionsCompleted: trainer.totalActionsCompleted + 1,
  };

  return {
    trainer: nextTrainer,
    trainee: nextTrainee,
    session: {
      rounds,
      ordinaryCount,
      giantCount,
      totalPrizes,
      tier,
      reactionText,
      ownPlushieWon: gotOwn,
      ownPlushieReactionId,
      moodStep,
      skillPointsDelta,
      bondDelta,
      summary,
    },
  };
}

/** Backwards-compatible single-call wrapper used by legacy tests/callers */
export function playCraneGame(
  trainee: TraineeRecord,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  rng: () => number = Math.random,
  nowIso = new Date().toISOString()
): { trainee: TraineeRecord; won: boolean; prize?: PlushiePrize; bondDelta: number; summary: string } {
  const dummyTrainer = createInitialTrainerState();
  const { session, trainee: nextTrainee } = playCraneGameSession(dummyTrainer, trainee, dayNumber, period, rng, nowIso);
  const firstCaught = session.rounds.flatMap((r) => r.caught)[0];
  return {
    trainee: nextTrainee,
    won: session.totalPrizes > 0,
    prize: firstCaught
      ? {
          id: firstCaught.id,
          name: firstCaught.name,
          size: firstCaught.size,
          rarity: firstCaught.rarity,
          weight: 10,
          moodStep: session.moodStep,
          skillPointsDelta: session.skillPointsDelta,
          bondDelta: session.bondDelta,
          charId: firstCaught.charId || trainee.charId,
        }
      : undefined,
    bondDelta: session.bondDelta,
    summary: session.summary,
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
  const nextConditions = [...trainee.activeConditions];
  let lotteryClearedNote = '';
  if (
    wonHotSpringTicket ||
    prize.tier === 'Secret Prize' ||
    prize.tier === 'Mythical Grand Prize' ||
    prize.tier === 'Legendary Prize' ||
    prize.tier === 'Epic Prize' ||
    prize.tier === 'Super Rare Prize' ||
    prize.tier === '1st Prize' ||
    prize.tier === '2nd Prize'
  ) {
    const negIdx = nextConditions.findIndex((c) => isNegativeRaceCondition(c));
    if (negIdx >= 0) {
      lotteryClearedNote = ` Cleared negative condition ${nextConditions[negIdx].name}!`;
      nextConditions.splice(negIdx, 1);
    }
  }
  const summary = `${prize.tier}: ${prize.name}! ${prize.description}${lotteryClearedNote}`;

  const nextTrainee: TraineeRecord = {
    ...trainee,
    energy: nextEnergy,
    mood: nextMood,
    skillPoints: trainee.skillPoints + prize.skillPointsDelta,
    activeConditions: nextConditions,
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

  let nextItems = Array.isArray(trainer.inventory.items) ? [...trainer.inventory.items] : [];
  if (prize.itemId) {
    nextItems = addInventoryItem({ ...trainer, inventory: { ...trainer.inventory, items: nextItems } }, prize.itemId, 1, { nowIso });
  }
  if (prize.grantsCarrotVouchers) {
    nextItems = addInventoryItem({ ...trainer, inventory: { ...trainer.inventory, items: nextItems } }, 'carrot-voucher', prize.grantsCarrotVouchers, { nowIso });
  }

  const nextInventory = {
    ...trainer.inventory,
    hotSpringTickets: trainer.inventory.hotSpringTickets + (wonHotSpringTicket ? 1 : 0),
    carrotVouchers: trainer.inventory.carrotVouchers + (prize.grantsCarrotVouchers || 0),
    items: nextItems,
    lotteryRewards: [
      { id: prize.id, name: prize.name, tier: prize.tier, rarity: prize.rarity, wonAt: nowIso, charId: trainee.charId },
      ...trainer.inventory.lotteryRewards,
    ].slice(0, 80),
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
      lastSpecialRecreationDay: dayNumber,
      trainees: { ...trainer.trainees, [trainee.charId]: nextTrainee },
      totalActionsCompleted: trainer.totalActionsCompleted + 1,
    },
  };
}

export function useInventoryItemOnTrainee(
  trainer: TrainerState,
  trainee: TraineeRecord,
  itemId: string,
  dayNumber: number,
  period: 'morning' | 'afternoon' | 'night',
  nowIso = new Date().toISOString()
): { ok: boolean; reason?: string; trainer: TrainerState; trainee: TraineeRecord; bondDelta: number; summary: string } {
  const items = Array.isArray(trainer.inventory.items) ? [...trainer.inventory.items] : [];
  const idx = items.findIndex((i) => i.id === itemId && i.quantity > 0);
  if (idx < 0) {
    return { ok: false, reason: 'Item not in inventory.', trainer, trainee, bondDelta: 0, summary: 'Item not available.' };
  }
  const item = items[idx];
  const isPlushieGift = item.source === 'crane-game';
  const isMatchingCharacter = Boolean(item.charId && item.charId === trainee.charId);
  const char = getCharacterById(trainee.charId);

  const energyDelta = item.energyRestore || 0;
  const moodStep = (item.moodStep || 0) + (isPlushieGift ? (isMatchingCharacter ? 2 : 1) : 0);
  const spGain = (item.skillPointsBonus || 0) + (isPlushieGift ? (isMatchingCharacter ? 20 : 8) : 0);
  const bondDelta =
    (item.bondBonus || 0) + (isPlushieGift ? (isMatchingCharacter ? 2.4 : 1.0) : 0);

  const nextConditions = [...trainee.activeConditions];
  let clearedNote = '';
  if (item.clearsMinorCondition) {
    const cIdx = nextConditions.findIndex((c) => c.severity === 'mild');
    if (cIdx >= 0) {
      clearedNote = ` Cleared ${nextConditions[cIdx].name}!`;
      nextConditions.splice(cIdx, 1);
    }
  }

  const nextStats: TraineeStats = { ...trainee.stats };
  if (item.statBonus) {
    for (const key of ['speed', 'stamina', 'power', 'guts', 'wit'] as TrainingStatKey[]) {
      if (item.statBonus[key]) {
        nextStats[key] = applyStatDeltaWithCap(
          nextStats[key],
          item.statBonus[key] || 0,
          getTraineeStatCap(trainee, key)
        );
      }
    }
  }

  const nextEnergy = clamp(trainee.energy + energyDelta, 0, trainee.maxEnergy);
  const nextMood = shiftMood(trainee.mood, moodStep, nextConditions);

  const nextItems =
    item.quantity <= 1
      ? items.filter((_, i) => i !== idx)
      : items.map((it, i) => (i === idx ? { ...it, quantity: it.quantity - 1 } : it));

  const nextCollection = { ...(trainer.inventory.plushieCollection || {}) };
  if (isPlushieGift && nextCollection[item.id]) {
    nextCollection[item.id] = {
      ...nextCollection[item.id],
      giftedCount: (nextCollection[item.id].giftedCount || 0) + 1,
    };
  }

  let ownReactionText = '';
  const nextSeenGlobal = { ...(trainer.seenOwnPlushieMessages || {}) };
  let nextOwnSeenLocal = trainee.ownPlushieReactionsSeen || [];
  if (isMatchingCharacter) {
    const mergedSeen = Array.from(new Set([...(nextSeenGlobal[trainee.charId] || []), ...nextOwnSeenLocal]));
    const picked = pickNonRepeatingOwnPlushieReaction(trainee.charId, char?.name || trainee.charId, mergedSeen);
    ownReactionText = ` "${picked.text}"`;
    nextOwnSeenLocal = Array.from(new Set([...nextOwnSeenLocal, picked.id]));
    nextSeenGlobal[trainee.charId] = Array.from(new Set([...(nextSeenGlobal[trainee.charId] || []), picked.id]));
  }

  const summary = isMatchingCharacter
    ? `Gifted "${item.name}" to ${char?.name || trainee.charId}!${ownReactionText} (+${spGain} SP, Mood → ${MOOD_LABELS[nextMood]}, +${bondDelta.toFixed(1)} Bond)`
    : isPlushieGift
      ? `Gifted "${item.name}" to ${char?.name || trainee.charId}! (+${spGain} SP, Mood → ${MOOD_LABELS[nextMood]}, +${bondDelta.toFixed(1)} Bond)`
      : `Used "${item.name}" on ${char?.name || trainee.charId}: +${nextEnergy - trainee.energy} Energy, Mood → ${MOOD_LABELS[nextMood]}${spGain ? `, +${spGain} SP` : ''}.${clearedNote}`;

  const nextTrainee: TraineeRecord = {
    ...trainee,
    stats: nextStats,
    energy: nextEnergy,
    mood: nextMood,
    skillPoints: trainee.skillPoints + spGain,
    activeConditions: nextConditions,
    ownPlushieReactionsSeen: nextOwnSeenLocal,
    history: appendHistory(trainee, {
      id: makeId('tr-itm'),
      dayNumber,
      period,
      kind: isPlushieGift || item.category === 'gift' ? 'gift' : 'item',
      title: `${isPlushieGift ? 'Gifted' : 'Used'}: ${item.name}`,
      summary,
      statDelta: item.statBonus,
      energyDelta: nextEnergy - trainee.energy,
      skillPointsDelta: spGain,
      createdAt: nowIso,
    }),
  };

  return {
    ok: true,
    bondDelta,
    summary,
    trainee: nextTrainee,
    trainer: {
      ...trainer,
      seenOwnPlushieMessages: nextSeenGlobal,
      trainees: { ...trainer.trainees, [trainee.charId]: nextTrainee },
      inventory: {
        ...trainer.inventory,
        items: nextItems,
        plushieCollection: nextCollection,
        hotSpringTickets:
          item.id === 'hot-spring-ticket'
            ? Math.max(0, trainer.inventory.hotSpringTickets - 1)
            : trainer.inventory.hotSpringTickets,
        carrotVouchers:
          item.id === 'carrot-voucher'
            ? Math.max(0, trainer.inventory.carrotVouchers - 1)
            : trainer.inventory.carrotVouchers,
        giftsGiven: (trainer.inventory.giftsGiven || 0) + (isPlushieGift || item.category === 'gift' ? 1 : 0),
      },
    },
  };
}

export function resolveCareerEventChoice(params: {
  trainer: TrainerState;
  trainee: TraineeRecord;
  event: DynamicCareerEvent;
  choiceId: string;
  dayNumber: number;
  period: 'morning' | 'afternoon' | 'night';
  nowIso?: string;
}): {
  ok: boolean;
  trainer: TrainerState;
  trainee: TraineeRecord;
  choice?: DynamicCareerEventChoice;
  bondDelta: number;
  reputationDelta: number;
  summary: string;
} {
  const { trainer, trainee, event, choiceId, dayNumber, period } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  // Anti-farming guard: never resolve or pay out the same event instance twice
  const alreadyClaimed =
    event.rewardClaimed ||
    (trainer.eventHistory || []).some((h) => h.instanceId === event.id && h.rewardClaimed);
  if (alreadyClaimed) {
    return {
      ok: false,
      trainer: { ...trainer, activeCareerEvent: null },
      trainee,
      bondDelta: 0,
      reputationDelta: 0,
      summary: 'This event reward was already claimed.',
    };
  }
  const choice = event.choices.find((c) => c.id === choiceId) || event.choices[0];
  if (!choice) {
    return { ok: false, trainer, trainee, bondDelta: 0, reputationDelta: 0, summary: 'Invalid choice.' };
  }
  const nextStats: TraineeStats = { ...trainee.stats };
  if (choice.statDelta) {
    for (const key of ['speed', 'stamina', 'power', 'guts', 'wit'] as TrainingStatKey[]) {
      if (choice.statDelta[key]) {
        nextStats[key] = applyStatDeltaWithCap(
          nextStats[key],
          choice.statDelta[key] || 0,
          getTraineeStatCap(trainee, key)
        );
      }
    }
  }
  const nextEnergy = clamp(trainee.energy + (choice.energyDelta || 0), 0, trainee.maxEnergy);
  const nextConditions = [...trainee.activeConditions];
  if (choice.clearsMinorCondition) {
    const idx = nextConditions.findIndex((c) => c.severity === 'mild');
    if (idx >= 0) nextConditions.splice(idx, 1);
  }
  const nextMood = shiftMood(trainee.mood, choice.moodStep || 0, nextConditions);
  const spGain = choice.skillPointsDelta || 0;
  const bondDelta = choice.bondDelta || 0;
  const repDelta = choice.reputationDelta || 0;

  let nextItems = Array.isArray(trainer.inventory.items) ? [...trainer.inventory.items] : [];
  if (choice.grantsItemId) {
    nextItems = addInventoryItem({ ...trainer, inventory: { ...trainer.inventory, items: nextItems } }, choice.grantsItemId, 1, { nowIso });
  }

  const nextTrainee: TraineeRecord = {
    ...trainee,
    stats: nextStats,
    energy: nextEnergy,
    mood: nextMood,
    skillPoints: trainee.skillPoints + spGain,
    activeConditions: nextConditions,
    history: appendHistory(trainee, {
      id: makeId('tr-ev'),
      dayNumber,
      period,
      kind: event.kind === 'valentine' || event.kind === 'birthday' ? 'seasonal' : 'event',
      title: event.title,
      summary: choice.outcomeText,
      statDelta: choice.statDelta,
      energyDelta: nextEnergy - trainee.energy,
      skillPointsDelta: spGain,
      createdAt: nowIso,
    }),
  };

  const completedIds = event.isSecret && !trainer.completedEventIds?.includes(event.templateId)
    ? [...(trainer.completedEventIds || []), event.templateId]
    : trainer.completedEventIds || [];

  const historyRecord: CareerEventHistoryRecord = {
    instanceId: event.id,
    templateId: event.templateId,
    charId: trainee.charId,
    careerId: event.careerId || trainee.careerId,
    scenarioId: event.scenarioId || trainee.scenarioId,
    dayNumber,
    status: 'resolved',
    selectedChoiceId: choice.id,
    rewardClaimed: true,
    resolvedAt: nowIso,
  };

  const cooldownKey = `${trainee.charId}:${event.templateId}`;
  const nextCooldowns = {
    ...(trainer.eventCooldowns || {}),
    [cooldownKey]: event.cooldownUntilDay || dayNumber + 3,
  };

  const nextTrainer: TrainerState = {
    ...trainer,
    reputation: clamp(trainer.reputation + repDelta, 0, 100),
    trainees: { ...trainer.trainees, [trainee.charId]: nextTrainee },
    inventory: { ...trainer.inventory, items: nextItems },
    activeCareerEvent: null,
    completedEventIds: completedIds,
    eventHistory: [historyRecord, ...(trainer.eventHistory || [])].slice(0, 200),
    eventCooldowns: nextCooldowns,
    lastCareerEventCheckDay: dayNumber,
    lastEventAppearedCharIds: [trainee.charId, ...(trainer.lastEventAppearedCharIds || []).filter((id) => id !== trainee.charId)].slice(0, 4),
    careerLog: appendCareerLog(trainer, {
      dayNumber,
      period,
      speaker: 'trainee',
      charId: trainee.charId,
      category: event.kind === 'valentine' || event.kind === 'birthday' ? 'seasonal' : 'event',
      title: event.title,
      text: choice.outcomeText,
      createdAt: nowIso,
    }),
  };

  return {
    ok: true,
    trainer: nextTrainer,
    trainee: nextTrainee,
    choice,
    bondDelta,
    reputationDelta: repDelta,
    summary: choice.outcomeText,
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

export interface RacePreparationWarning {
  id: string;
  severity: 'warning' | 'caution';
  title: string;
  detail: string;
}

export function getRacePreparationWarnings(
  trainee: TraineeRecord,
  race: RaceEvent,
  dayNumber: number,
  epochDateKey?: string
): RacePreparationWarning[] {
  const warnings: RacePreparationWarning[] = [];
  const suitability = evaluateRaceSuitability(trainee, race);
  const effectiveStats = getTraineeEffectiveStats(trainee);
  const handedness = getRacetrackHandedness(race.racetrack);
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const season = getRaceSeason(race.month || sim.month);
  const distMeters = parseRaceDistanceMeters(race.distance);
  const courseSlug = slugifyTrackForId(race.racetrack);

  if (!isAptitudeAtLeast(suitability.surfaceRank, 'B')) {
    warnings.push({
      id: 'warn-surface',
      severity: 'warning',
      title: `Low ${race.surface} Aptitude (${suitability.surfaceRank})`,
      detail: `${race.surface} rating is below B, increasing acceleration drag and underperformance risk.`,
    });
  }
  if (!isAptitudeAtLeast(suitability.distanceRank, 'B')) {
    warnings.push({
      id: 'warn-distance',
      severity: 'warning',
      title: `Low ${suitability.distanceCategory.toUpperCase()} Aptitude (${suitability.distanceRank})`,
      detail: `${race.distance} falls outside her strong distance band — finishing poorly here could instill "${suitability.distanceCategory[0].toUpperCase() + suitability.distanceCategory.slice(1)} ×".`,
    });
  }

  for (const cond of getTraineeNegativeSkills(trainee)) {
    const matchesHand =
      (cond.id === 'right-handed-x' && handedness === 'right') ||
      (cond.id === 'left-handed-x' && handedness === 'left');
    const matchesSeason = cond.id === `${season.toLowerCase()}-runner-x`;
    const matchesCourse = cond.id === `course-${courseSlug}-x`;
    const matchesDistance = cond.id === `${suitability.distanceCategory}-x`;
    const weatherDependent = cond.id === 'wet-conditions-x' || cond.id === 'heavy-track-x';

    if (matchesHand || matchesSeason || matchesCourse || matchesDistance || weatherDependent) {
      warnings.push({
        id: `warn-neg-${cond.id}`,
        severity: 'warning',
        title: `Active Negative Skill: ${cond.name}`,
        detail: weatherDependent
          ? `${cond.effectSummary} — dangerous if race-day conditions turn wet or heavy.`
          : `${cond.effectSummary} directly penalizes this ${race.racetrack} (${handedness}-handed, ${season}) entry.`,
      });
    }
  }

  const requiredStamina = Math.max(95, Math.round(distMeters * 0.056 * 0.85));
  if (effectiveStats.stamina < requiredStamina) {
    warnings.push({
      id: 'warn-stamina',
      severity: 'caution',
      title: `Low Stamina for ${race.distance}`,
      detail: `Effective Stamina (${effectiveStats.stamina}) is below recommended ~${requiredStamina} — risk of late-race fade.`,
    });
  }

  if (trainee.energy < 35) {
    warnings.push({
      id: 'warn-energy',
      severity: 'caution',
      title: `Low Energy (${trainee.energy}/${trainee.maxEnergy})`,
      detail: 'Racing below 35 Energy incurs mild fatigue drag.',
    });
  }

  return warnings;
}

export function getRaceOccurrenceKey(raceId: string, year: number): string {
  return `${raceId}::${year}`;
}

export function hasCompletedDebut(trainee: TraineeRecord): boolean {
  const history = Array.isArray(trainee.raceHistory) ? trainee.raceHistory : [];
  if (history.some((r) => r.grade === 'Debut')) return true;
  // Backward compatibility: pre-existing trainees who already ran graded races before the debut gate existed
  if (history.some((r) => r.grade === 'G1' || r.grade === 'G2' || r.grade === 'G3')) return true;
  return false;
}

export function getScheduledDebutRaceForTrainee(
  trainee: TraineeRecord,
  epochDateKey?: string
): RaceEvent | undefined {
  // 1) Prefer an explicit Debut career objective race if authored
  for (const obj of trainee.objectives || []) {
    if (obj.category !== 'career' || obj.completed) continue;
    const ids = [
      ...(obj.targetRaceId ? [resolveCanonicalRaceId(obj.targetRaceId)] : []),
      ...(obj.targetRaceIds || []).map(resolveCanonicalRaceId),
    ];
    for (const id of ids) {
      const r = getAnyRaceById(id);
      if (r && r.grade === 'Debut') return r;
    }
  }

  // 2) Otherwise choose the earliest scheduled Japanese Debut race on or after her recruitment date
  const debutRaces = JRA_RACE_CALENDAR.filter((r) => r.grade === 'Debut');
  if (debutRaces.length === 0) return undefined;
  const profile = getTraineeProfile(trainee.charId);
  const prefersDirt =
    profile?.aptitudes.dirt === 'A' && profile?.aptitudes.turf !== 'A';
  const surfaceMatches = debutRaces.filter((r) =>
    prefersDirt ? r.surface === 'Dirt' : r.surface === 'Turf'
  );
  const pool = surfaceMatches.length > 0 ? surfaceMatches : debutRaces;
  const recruitSim = dayNumberToSimDate(Math.max(1, trainee.recruitedDay || 1), epochDateKey);
  return [...pool].sort(
    (a, b) =>
      getForwardCyclicDayDelta(recruitSim.month, recruitSim.day, a.month, a.day) -
      getForwardCyclicDayDelta(recruitSim.month, recruitSim.day, b.month, b.day)
  )[0];
}

export type RaceEligibilityBlockCode =
  | 'ok'
  | 'retired'
  | 'injured'
  | 'already-completed'
  | 'future-race'
  | 'past-race'
  | 'wrong-country'
  | 'debut-required'
  | 'race-done-today'
  | 'day-full'
  | 'energy-depleted';

export interface RaceEligibilityResult {
  canEnter: boolean;
  code: RaceEligibilityBlockCode;
  label: string;
  reason?: string;
  daysAway: number;
  signedDayOffset: number;
  occurrenceKey: string;
  year: number;
}

/**
 * Signed day difference inside the current simulation year or cyclic upcoming window:
 *   0  -> Today! (Only runnable day)
 *  >0  -> Upcoming in X days (Locked)
 *  <0  -> Already passed this season (unless near year wrap where it counts as next year's race)
 */
function getRaceDayStatus(simMonth: number, simDay: number, raceMonth: number, raceDay: number): {
  daysAway: number;
  signedDayOffset: number;
  isPastThisSeason: boolean;
} {
  const daysAway = getForwardCyclicDayDelta(simMonth, simDay, raceMonth, raceDay);
  if (daysAway === 0) return { daysAway: 0, signedDayOffset: 0, isPastThisSeason: false };
  // If cyclic daysAway is > 275, the race date occurred earlier within the past ~90 days
  if (daysAway > 275) {
    return { daysAway, signedDayOffset: daysAway - 365, isPastThisSeason: true };
  }
  return { daysAway, signedDayOffset: daysAway, isPastThisSeason: false };
}

export function getRaceEligibility(params: {
  trainee: TraineeRecord;
  race: RaceEvent;
  dayNumber: number;
  epochDateKey?: string;
  trainer?: TrainerState;
}): RaceEligibilityResult {
  const { trainee, race, dayNumber, epochDateKey, trainer } = params;
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const occurrenceKey = getRaceOccurrenceKey(race.id, sim.year);
  const { daysAway, signedDayOffset, isPastThisSeason } = getRaceDayStatus(
    sim.month,
    sim.day,
    race.month,
    race.day
  );
  const raceCountry = race.country || 'Japan';
  const traineeCountry = trainee.overseasTrip?.active
    ? trainee.overseasTrip.country
    : trainee.currentLocationCountry || 'Japan';

  if (isTraineeRetired(trainee)) {
    return {
      canEnter: false,
      code: 'retired',
      label: 'Retired',
      reason: 'This trainee has completed her active racing career.',
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  if ((trainee.completedRaceOccurrenceKeys || []).includes(occurrenceKey)) {
    return {
      canEnter: false,
      code: 'already-completed',
      label: 'Completed',
      reason: `Already competed in ${race.name} (${sim.year}). Each race occurrence can only be run once per trainee.`,
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  if (raceCountry !== traineeCountry) {
    return {
      canEnter: false,
      code: 'wrong-country',
      label: `Overseas (${raceCountry})`,
      reason:
        raceCountry === 'Japan'
          ? `Currently campaigning in ${traineeCountry}. Return to Japan to enter domestic races.`
          : `Requires traveling to ${raceCountry} (currently in ${traineeCountry}). Accept an international invitation to travel.`,
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  if (isPastThisSeason) {
    return {
      canEnter: false,
      code: 'past-race',
      label: 'Past',
      reason: `${race.name} has already passed this season (${Math.abs(signedDayOffset)}d ago).`,
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  if (daysAway > 0) {
    return {
      canEnter: false,
      code: 'future-race',
      label: `Locked (in ${daysAway}d)`,
      reason: `${race.name} is scheduled in ${daysAway} day${daysAway === 1 ? '' : 's'}. You can only enter a race on race day.`,
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  const injStatus = getTraineeInjuryStatus(trainee);
  if (injStatus.blocksRacing) {
    return {
      canEnter: false,
      code: 'injured',
      label: 'Medical Hold',
      reason: injStatus.diagnosis
        ? `Medical Hold (${injStatus.diagnosis}${injStatus.recoveryDaysRemaining > 0 ? `, ~${injStatus.recoveryDaysRemaining}d recovery remaining` : ''}). Racing is locked until cleared.`
        : 'Active injury blocks racing until cleared at the Infirmary.',
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  if (
    (race.grade === 'G1' || race.grade === 'G2' || race.grade === 'G3') &&
    !hasCompletedDebut(trainee)
  ) {
    return {
      canEnter: false,
      code: 'debut-required',
      label: 'Debut Required',
      reason:
        'Complete your scheduled Make Debut before entering G3, G2, or G1 races.',
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  if (trainer) {
    const daily = getDailyActionState(trainer, dayNumber);
    if (daily.raceDone) {
      return {
        canEnter: false,
        code: 'race-done-today',
        label: 'Race Done Today',
        reason: 'Already ran a race today (1 race per day).',
        daysAway,
        signedDayOffset,
        occurrenceKey,
        year: sim.year,
      };
    }
    // Races are intentionally separated from daily activity turns (0/3, 2/3, or 3/3 turns may still race).
  }
  if (trainee.energy < 15) {
    return {
      canEnter: false,
      code: 'energy-depleted',
      label: 'Low Energy (<15)',
      reason: 'Energy is too low (< 15) to safely enter a race. Take a Rest Day or use an energy item first.',
      daysAway,
      signedDayOffset,
      occurrenceKey,
      year: sim.year,
    };
  }
  return {
    canEnter: true,
    code: 'ok',
    label: 'Today!',
    daysAway: 0,
    signedDayOffset: 0,
    occurrenceKey,
    year: sim.year,
  };
}

export interface CareerRaceStats {
  totalRaces: number;
  wins: number;
  secondPlaces: number;
  thirdPlaces: number;
  otherPlacements: number;
  winRate: number;
  podiumRate: number;
  g1Wins: number;
  internationalWins: number;
  domesticWins: number;
  bestGradeWon: string | null;
  personalRecords: {
    highestScore: number;
    shortestDistanceWon: string | null;
    longestDistanceWon: string | null;
    countriesRaced: string[];
  };
}

export function computeCareerRaceStats(trainee: TraineeRecord): CareerRaceStats {
  const history = Array.isArray(trainee.raceHistory) ? trainee.raceHistory : [];
  const totalRaces = Math.max(trainee.totalRaces || 0, history.length);
  const winsFromHist = history.filter((r) => r.finishPosition === 1).length;
  const wins = Math.max(trainee.totalWins || 0, winsFromHist);
  const secondPlaces = Math.max(
    trainee.secondPlaces || 0,
    history.filter((r) => r.finishPosition === 2).length
  );
  const thirdPlaces = Math.max(
    trainee.thirdPlaces || 0,
    history.filter((r) => r.finishPosition === 3).length
  );
  const otherPlacements = Math.max(
    trainee.otherPlacements || 0,
    history.filter((r) => r.finishPosition > 3).length
  );
  const g1Wins = Math.max(
    trainee.g1Wins || 0,
    history.filter((r) => r.finishPosition === 1 && r.grade === 'G1').length
  );
  const internationalWins = Math.max(
    trainee.internationalWins || 0,
    history.filter((r) => r.finishPosition === 1 && r.isInternational).length
  );
  const domesticWins = Math.max(0, wins - internationalWins);

  const gradeRank: Record<string, number> = {
    G1: 6,
    'Grade 1': 6,
    G2: 5,
    'Grade 2': 5,
    G3: 4,
    'Grade 3': 4,
    OP: 3,
    'Pre-OP': 2,
    Debut: 1,
  };
  let bestGradeWon: string | null = null;
  let bestRank = 0;
  let highestScore = 0;
  let shortestMeters = Infinity;
  let shortestDistanceWon: string | null = null;
  let longestMeters = 0;
  let longestDistanceWon: string | null = null;
  const countrySet = new Set<string>();

  for (const r of history) {
    countrySet.add(r.country || 'Japan');
    if (r.score > highestScore) highestScore = r.score;
    if (r.finishPosition === 1) {
      const formattedGrade = r.gradeLabel || getRaceGradeLabel(r.grade, r.country);
      const rank = gradeRank[r.grade] || gradeRank[formattedGrade] || 0;
      if (rank > bestRank) {
        bestRank = rank;
        bestGradeWon = formattedGrade;
      }
      const m = parseRaceDistanceMeters(r.distance);
      if (m < shortestMeters) {
        shortestMeters = m;
        shortestDistanceWon = r.distance;
      }
      if (m > longestMeters) {
        longestMeters = m;
        longestDistanceWon = r.distance;
      }
    }
  }

  return {
    totalRaces,
    wins,
    secondPlaces,
    thirdPlaces,
    otherPlacements,
    winRate: totalRaces > 0 ? Math.round((wins / totalRaces) * 1000) / 10 : 0,
    podiumRate:
      totalRaces > 0
        ? Math.round(((wins + secondPlaces + thirdPlaces) / totalRaces) * 1000) / 10
        : 0,
    g1Wins,
    internationalWins,
    domesticWins,
    bestGradeWon,
    personalRecords: {
      highestScore,
      shortestDistanceWon,
      longestDistanceWon,
      countriesRaced: Array.from(countrySet),
    },
  };
}

export function getUpcomingMatchingRaces(
  dayNumber: number,
  epochDateKey: string | undefined,
  trainee?: TraineeRecord,
  windowDays = 45,
  options?: { country?: string | 'all'; trainer?: TrainerState; maxResults?: number }
): Array<{
  race: RaceEvent;
  daysAway: number;
  occurrenceKey: string;
  alreadyCompleted: boolean;
  suitability?: RaceSuitabilityReport;
  eligibility?: RaceEligibilityResult;
}> {
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const countryFilter = options?.country;
  const maxResults = options?.maxResults ?? 16;

  const sourceCalendar =
    countryFilter === 'all'
      ? ALL_RACES_CALENDAR
      : countryFilter
        ? ALL_RACES_CALENDAR.filter((r) => (r.country || 'Japan') === countryFilter)
        : ALL_RACES_CALENDAR.filter((r) => (r.country || 'Japan') === 'Japan');

  const list = sourceCalendar
    .map((race) => {
      const delta = getForwardCyclicDayDelta(sim.month, sim.day, race.month, race.day);
      const occurrenceKey = getRaceOccurrenceKey(race.id, sim.year);
      const alreadyCompleted = Boolean(
        trainee && (trainee.completedRaceOccurrenceKeys || []).includes(occurrenceKey)
      );
      return {
        race,
        daysAway: delta,
        occurrenceKey,
        alreadyCompleted,
        suitability: trainee ? evaluateRaceSuitability(trainee, race) : undefined,
        eligibility: trainee
          ? getRaceEligibility({
              trainee,
              race,
              dayNumber,
              epochDateKey,
              trainer: options?.trainer,
            })
          : undefined,
      };
    })
    .filter((entry) => entry.daysAway >= 0 && entry.daysAway <= windowDays)
    .sort((a, b) => a.daysAway - b.daysAway);
  return list.slice(0, maxResults);
}

// Re-export calendar lookup so callers can resolve domestic & international races uniformly
export { getAnyRaceById, JRA_RACE_CALENDAR };

export function getPaddockCallKey(charId: string, raceId: string): string {
  return `${charId}::${raceId}`;
}

export function getSavedPaddockCall(
  trainer: TrainerState,
  charId: string,
  raceId: string
): SavedPaddockCall | undefined {
  return trainer.paddockCallsByRace?.[getPaddockCallKey(charId, raceId)];
}

export function lockPaddockCall(
  trainer: TrainerState,
  params: {
    charId: string;
    raceId: string;
    choice: 'calm' | 'hype' | 'tactical';
    dayNumber: number;
    nowIso?: string;
  }
): { ok: boolean; alreadyLocked?: boolean; trainer: TrainerState; call: SavedPaddockCall; reason?: string } {
  const key = getPaddockCallKey(params.charId, params.raceId);
  const existing = trainer.paddockCallsByRace?.[key];
  if (existing?.locked) {
    return {
      ok: false,
      alreadyLocked: true,
      trainer,
      call: existing,
      reason: `Paddock call already locked (${existing.choice.toUpperCase()}) for this race.`,
    };
  }
  const call: SavedPaddockCall = {
    raceId: params.raceId,
    charId: params.charId,
    choice: params.choice,
    dayNumber: params.dayNumber,
    locked: true,
    createdAt: params.nowIso || new Date().toISOString(),
  };
  return {
    ok: true,
    call,
    trainer: {
      ...trainer,
      paddockCallsByRace: {
        ...(trainer.paddockCallsByRace || {}),
        [key]: call,
      },
    },
  };
}

export function generateRaceConditions(rng: () => number): RaceConditions {
  const wRoll = rng();
  const weather: RaceConditions['weather'] =
    wRoll < 0.52 ? 'Sunny' : wRoll < 0.78 ? 'Cloudy' : wRoll < 0.94 ? 'Rainy' : 'Snowy';
  const trackCondition: RaceConditions['trackCondition'] =
    weather === 'Sunny'
      ? rng() < 0.85
        ? 'Firm'
        : 'Good'
      : weather === 'Cloudy'
        ? rng() < 0.55
          ? 'Firm'
          : 'Good'
        : rng() < 0.55
          ? 'Soft'
          : 'Heavy';
  const pRoll = rng();
  const paceTempo: RaceConditions['paceTempo'] =
    pRoll < 0.25 ? 'Slow' : pRoll < 0.75 ? 'Standard' : 'High';
  return { weather, trackCondition, paceTempo };
}

export function simulateRaceDay(params: {
  trainee: TraineeRecord;
  race: RaceEvent;
  encouragement: 'calm' | 'hype' | 'tactical';
  paddockCallLocked?: boolean;
  dayNumber: number;
  epochDateKey?: string;
  simDateKey?: string;
  affinity?: number;
  rng?: () => number;
  nowIso?: string;
}): {
  trainee: TraineeRecord;
  outcome: RaceDayOutcome;
  objectiveResult: ReturnType<typeof evaluateTraineeObjectives>;
} {
  const { trainee, race, encouragement, dayNumber, epochDateKey, simDateKey } = params;
  const rng = params.rng || Math.random;
  const nowIso = params.nowIso || new Date().toISOString();
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const raceCountry = race.country || 'Japan';
  const isInternational = raceCountry !== 'Japan' || race.region === 'international';
  const occurrenceKey = getRaceOccurrenceKey(race.id, sim.year);
  const char = getCharacterById(trainee.charId);
  const suitability = evaluateRaceSuitability(trainee, race);
  const distMeters = parseRaceDistanceMeters(race.distance);
  const effectiveStats = getTraineeEffectiveStats(trainee);
  const handedness = getRacetrackHandedness(race.racetrack);
  const season = getRaceSeason(race.month || sim.month);
  const moodMult = MOOD_RACE_MULTIPLIER[trainee.mood];
  const surfaceMult = SURFACE_ACCEL_MULT[suitability.surfaceRank];
  const distMult = DISTANCE_SPEED_MULT[suitability.distanceRank];
  const conditions = generateRaceConditions(rng);

  // Build active skill pool where Evolved Skills upgrade their base skills
  const evolvedIds = trainee.evolvedSkillIds || [];
  const supersededBaseIds = new Set(
    evolvedIds.map((eid) => EVOLVED_SKILL_BY_ID[eid]?.baseSkillId).filter(Boolean) as string[]
  );

  // Skill activation chance scaled by effective Wit
  const witFactor = Math.max(0.32, 1 - 85 / (effectiveStats.wit + 140));
  const triggeredSkills: string[] = [];
  let skillScoreBonus = 0;
  let staminaSaveTotal = 0;

  for (const evoId of evolvedIds) {
    const evo = EVOLVED_SKILL_BY_ID[evoId];
    if (!evo) continue;
    const styleOk =
      !evo.preferredStyles || (char?.runningStyle ? evo.preferredStyles.includes(char.runningStyle) : true);
    const distOk = !evo.preferredDistances || evo.preferredDistances.includes(suitability.distanceCategory);
    if (!styleOk || !distOk) continue;
    const procChance = clamp(witFactor + (encouragement === 'tactical' ? 0.14 : 0.05), 0.35, 0.98);
    if (rng() < procChance) {
      triggeredSkills.push(`★ ${evo.name}`);
      skillScoreBonus += evo.raceBonus;
      staminaSaveTotal += evo.staminaSave || 0;
    }
  }

  for (const skillId of trainee.learnedSkillIds) {
    if (supersededBaseIds.has(skillId)) continue;
    const skill = SKILL_BY_ID[skillId];
    if (!skill) continue;
    const styleOk =
      !skill.preferredStyles ||
      (char?.runningStyle ? skill.preferredStyles.includes(char.runningStyle) : true);
    const distOk = !skill.preferredDistances || skill.preferredDistances.includes(suitability.distanceCategory);
    const surfOk =
      !skill.preferredSurface || skill.preferredSurface === race.surface.toLowerCase();
    if (!styleOk || !distOk || !surfOk) continue;

    const procChance = clamp(witFactor + (encouragement === 'tactical' ? 0.12 : 0), 0.3, 0.96);
    if (rng() < procChance) {
      triggeredSkills.push(skill.name);
      skillScoreBonus += skill.raceBonus;
      staminaSaveTotal += skill.staminaSave || 0;
    }
  }

  // Rushed (Kakari) check reduced by Wit + Calm call + Focus/Concentration
  const hasFocus =
    trainee.learnedSkillIds.some((id) => id === 'focus' || id === 'concentration') ||
    evolvedIds.includes('evo-zero-doubt');
  const rushedChance = clamp(
    0.22 - effectiveStats.wit / 2400 - (encouragement === 'calm' ? 0.09 : 0) - (hasFocus ? 0.08 : 0),
    0.01,
    0.28
  );
  const rushedPenalty = rng() < rushedChance;

  // Wet/Heavy track condition effect (softened by Power & Wet Track Resilience)
  const hasWetSavvy = trainee.learnedSkillIds.includes('wet-track-savvy');
  const trackPenalty =
    conditions.trackCondition === 'Heavy'
      ? hasWetSavvy ? 2 : Math.max(4, 14 - Math.round(effectiveStats.power / 40))
      : conditions.trackCondition === 'Soft'
        ? hasWetSavvy ? 0 : Math.max(2, 7 - Math.round(effectiveStats.power / 60))
        : 0;

  // Balanced Stamina HP check using effective stamina (reflects -40 Stamina negative conditions!)
  const paceStaminaMult =
    conditions.paceTempo === 'High' ? 1.08 : conditions.paceTempo === 'Slow' ? 0.92 : 1.0;
  const staminaRequired = Math.max(95, Math.round(distMeters * 0.056 * paceStaminaMult));
  const effectiveStamina = effectiveStats.stamina + staminaSaveTotal + (rushedPenalty ? -30 : 0);
  const staminaSufficient = effectiveStamina >= staminaRequired * 0.85;
  const staminaShortfallPenalty = staminaSufficient
    ? 0
    : Math.min(72, Math.round((staminaRequired * 0.85 - effectiveStamina) * 0.65));

  // Guts duel on final straight
  const gutsDuelTriggered =
    effectiveStats.guts >= 100 && rng() < 0.38 + (encouragement === 'hype' ? 0.22 : 0);
  const gutsBonus = gutsDuelTriggered ? Math.round(effectiveStats.guts * 0.14) : 0;

  // Overseas acclimation adjustment
  let acclimationMod = 0;
  if (isInternational) {
    const accl = trainee.overseasTrip?.active && trainee.overseasTrip.country === raceCountry
      ? trainee.overseasTrip.acclimationLevel
      : 50;
    if (accl < 70) {
      acclimationMod = -Math.round((70 - accl) * 0.28);
    } else if (accl >= 90) {
      acclimationMod = 6;
    }
  }

  // Raw base stat rating vs effective stat rating (scales cleanly up to 1,200 and beyond with smooth overcap returns)
  const rawStatScore = Math.round(
    scaleRaceStatForScore(trainee.stats.speed) * 0.35 * distMult +
      scaleRaceStatForScore(trainee.stats.stamina) * 0.23 +
      scaleRaceStatForScore(trainee.stats.power) * 0.22 * surfaceMult +
      scaleRaceStatForScore(trainee.stats.guts) * 0.11 +
      scaleRaceStatForScore(trainee.stats.wit) * 0.09
  );
  const effectiveStatScore = Math.round(
    scaleRaceStatForScore(effectiveStats.speed) * 0.35 * distMult +
      scaleRaceStatForScore(effectiveStats.stamina) * 0.23 +
      scaleRaceStatForScore(effectiveStats.power) * 0.22 * surfaceMult +
      scaleRaceStatForScore(effectiveStats.guts) * 0.11 +
      scaleRaceStatForScore(effectiveStats.wit) * 0.09
  );
  const negativeStatScorePenalty = Math.max(0, rawStatScore - effectiveStatScore);

  // Additional contextual drag if an active purple negative condition specifically matches today's track/weather/season
  const courseSlug = slugifyTrackForId(race.racetrack);
  const matchingNegativeNames: string[] = [];
  let contextualNegativePenalty = 0;
  for (const cond of getTraineeNegativeSkills(trainee)) {
    const matchesHand =
      (cond.id === 'right-handed-x' && handedness === 'right') ||
      (cond.id === 'left-handed-x' && handedness === 'left');
    const matchesWeather =
      cond.id === 'wet-conditions-x' &&
      (conditions.weather === 'Rainy' || conditions.weather === 'Snowy');
    const matchesTrack =
      cond.id === 'heavy-track-x' &&
      (conditions.trackCondition === 'Heavy' || conditions.trackCondition === 'Soft');
    const matchesSeason = cond.id === `${season.toLowerCase()}-runner-x`;
    const matchesCourse = cond.id === `course-${courseSlug}-x`;
    const matchesDist = cond.id === `${suitability.distanceCategory}-x`;
    if (matchesHand || matchesWeather || matchesTrack || matchesSeason || matchesCourse || matchesDist) {
      matchingNegativeNames.push(cond.name);
      contextualNegativePenalty += 6;
    }
  }

  const baseStatScore = rawStatScore;
  const fatiguePenalty = trainee.energy < 25 ? 16 : trainee.energy < 40 ? 7 : 0;
  const tempRaceMod = (trainee.tempEffects || []).reduce((sum, e) => sum + (e.raceScoreMod || 0), 0);

  const gradeTarget =
    race.grade === 'G1'
      ? isInternational ? 196 : 185
      : race.grade === 'G2'
        ? isInternational ? 162 : 152
        : race.grade === 'G3'
          ? 128
          : race.grade === 'OP'
            ? 112
            : race.grade === 'Pre-OP'
              ? 96
              : 84;

  const encBonus = encouragement === 'hype' ? 14 : encouragement === 'tactical' ? 12 : 10;
  const luckVariance = Math.round((rng() - 0.45) * 44);

  const rawTotal =
    baseStatScore +
    skillScoreBonus +
    gutsBonus +
    encBonus +
    tempRaceMod +
    acclimationMod +
    luckVariance -
    negativeStatScorePenalty -
    contextualNegativePenalty -
    staminaShortfallPenalty -
    trackPenalty -
    fatiguePenalty -
    (rushedPenalty ? 14 : 0);

  const finalScore = Math.max(40, Math.round(rawTotal * moodMult));
  const fieldSize = race.grade === 'G1' ? 18 : race.grade === 'G2' ? 16 : race.grade === 'Debut' ? 12 : 14;

  // Generate authentic rival & mob field (excluding prohibited scenario NPCs)
  const { entries: opponents, notableRivalName } = generateRaceField({
    race,
    trainee,
    fieldSize,
    gradeTarget,
    rng,
  });

  // Intentional simulator guarantee: manually entered Make Debut always wins 1st place cleanly
  const topOpponentScore = opponents.reduce((max, o) => Math.max(max, o.estimatedScore), 0);
  const debutGuaranteedScore =
    race.grade === 'Debut' ? Math.max(finalScore, topOpponentScore + 12) : finalScore;

  const ranked = [
    {
      name: char?.name || trainee.charId,
      charId: trainee.charId,
      isMob: false,
      runningStyle: char?.runningStyle || 'Pace',
      estimatedScore: debutGuaranteedScore,
    },
    ...opponents,
  ]
    .sort((a, b) => b.estimatedScore - a.estimatedScore)
    .map((entry, idx) => ({ ...entry, finishPosition: idx + 1 }));

  const traineeEntry = ranked.find((r) => r.charId === trainee.charId);
  const finishPosition =
    race.grade === 'Debut'
      ? 1
      : traineeEntry?.finishPosition || Math.min(fieldSize, Math.max(1, Math.round(fieldSize / 2)));

  const status: RaceDayOutcome['status'] =
    finishPosition === 1 ? 'won' : finishPosition <= 3 ? 'placed' : 'lost';

  // Scaled rewards for EVERY race (including optional, G2, G3, OP, Pre-OP, Debut & International)
  const formattedGrade = getRaceGradeLabel(race.grade, raceCountry);
  const distanceCategory = getRaceDistanceCategory(distMeters);
  const placementMult =
    finishPosition === 1 ? 1.5 : finishPosition <= 3 ? 1.15 : finishPosition <= 5 ? 0.85 : 0.65;
  const intlMult = isInternational ? 1.18 : 1.0;
  const gradeSpBase =
    race.grade === 'G1'
      ? 54
      : race.grade === 'G2'
        ? 40
        : race.grade === 'G3'
          ? 32
          : race.grade === 'OP'
            ? 24
            : race.grade === 'Pre-OP'
              ? 19
              : 20;
  const gradeStatBase =
    race.grade === 'G1'
      ? 7
      : race.grade === 'G2'
        ? 6
        : race.grade === 'G3'
          ? 5
          : 4;

  const statGain: Partial<TraineeStats> = {
    speed: Math.max(2, Math.round(gradeStatBase * placementMult * intlMult)),
    power: Math.max(2, Math.round((gradeStatBase - 1 + (race.surface === 'Dirt' ? 1 : 0)) * placementMult * intlMult)),
    guts: Math.max(1, Math.round((gutsDuelTriggered ? 6 : 3.5) * placementMult)),
    ...(distanceCategory === 'Long' || distanceCategory === 'Medium'
      ? { stamina: Math.max(1, Math.round(3 * placementMult)) }
      : {}),
  };
  const skillPointsGain = Math.max(10, Math.round(gradeSpBase * placementMult * intlMult));
  const energyCost = race.grade === 'G1' ? (isInternational ? 26 : 24) : race.grade === 'G2' ? 20 : 18;
  const bondDelta =
    finishPosition === 1
      ? race.grade === 'G1'
        ? isInternational ? 3.5 : 3.0
        : isInternational ? 2.6 : 2.2
      : finishPosition <= 3
        ? 1.5
        : finishPosition <= 5
          ? 1.0
          : 0.7;
  const reputationDelta =
    finishPosition === 1
      ? race.grade === 'G1'
        ? isInternational ? 12 : 8
        : race.grade === 'G2'
          ? isInternational ? 7 : 5
          : 3
      : finishPosition <= 3
        ? isInternational ? 3.5 : 2
        : 0.5;

  // Negative Race Condition roll ONLY on 6th place or lower at ~20% chance; NEVER consecutive-race fatigue
  const existingConditionIds = new Set((trainee.activeConditions || []).map((c) => c.id));
  let negativeConditionAcquired: TraineeActiveCondition | undefined;
  const nextConditions = [...(trainee.activeConditions || [])];

  if (finishPosition >= 6 && rng() < 0.2) {
    const candidates: TraineeActiveCondition[] = [];
    // Handedness (never contradictory)
    if (handedness === 'right' && !existingConditionIds.has('right-handed-x') && !existingConditionIds.has('left-handed-x')) {
      candidates.push(
        createRaceNegativeCondition({
          id: 'right-handed-x',
          name: 'Right-Handed ×',
          effectSummary: 'Decreases Speed (-40) on right-handed tracks after struggling on clockwise bends.',
          affectedStat: 'speed',
          raceContextTag: `${race.racetrack} (Right-Handed)`,
          detectedDay: dayNumber,
          narrativeNote: `Struggled holding stride on ${race.racetrack}’s right-handed turns.`,
        })
      );
    } else if (handedness === 'left' && !existingConditionIds.has('left-handed-x') && !existingConditionIds.has('right-handed-x')) {
      candidates.push(
        createRaceNegativeCondition({
          id: 'left-handed-x',
          name: 'Left-Handed ×',
          effectSummary: 'Decreases Speed (-40) on left-handed tracks after losing balance on counter-clockwise bends.',
          affectedStat: 'speed',
          raceContextTag: `${race.racetrack} (Left-Handed)`,
          detectedDay: dayNumber,
          narrativeNote: `Felt off-balance around ${race.racetrack}’s left-handed corners.`,
        })
      );
    }
    // Weather (Rainy/Snowy)
    if ((conditions.weather === 'Rainy' || conditions.weather === 'Snowy') && !hasWetSavvy && !existingConditionIds.has('wet-conditions-x')) {
      candidates.push(
        createRaceNegativeCondition({
          id: 'wet-conditions-x',
          name: 'Wet Conditions ×',
          effectSummary: 'Decreases Power (-40) in wet weather after slipping under heavy skies.',
          affectedStat: 'power',
          raceContextTag: `${conditions.weather} (${race.name})`,
          detectedDay: dayNumber,
          narrativeNote: `Tiring footing under ${conditions.weather.toLowerCase()} skies rattled her confidence.`,
        })
      );
    }
    // Track condition (Soft/Heavy)
    if ((conditions.trackCondition === 'Heavy' || conditions.trackCondition === 'Soft') && !hasWetSavvy && !existingConditionIds.has('heavy-track-x')) {
      candidates.push(
        createRaceNegativeCondition({
          id: 'heavy-track-x',
          name: 'Heavy Track ×',
          effectSummary: 'Decreases Power (-40) when turf or dirt kicks up deep and slow.',
          affectedStat: 'power',
          raceContextTag: `${conditions.trackCondition} Track`,
          detectedDay: dayNumber,
          narrativeNote: `Got bogged down in ${conditions.trackCondition.toLowerCase()} ground at ${race.racetrack}.`,
        })
      );
    }
    // Season mismatch
    const seasonId = `${season.toLowerCase()}-runner-x` as NegativeConditionId;
    if (!existingConditionIds.has(seasonId)) {
      candidates.push(
        createRaceNegativeCondition({
          id: seasonId,
          name: `${season} Runner ×`,
          effectSummary: `Decreases Speed (-40) during ${season} fixtures after an off-form seasonal run.`,
          affectedStat: 'speed',
          raceContextTag: `${season} Season`,
          detectedDay: dayNumber,
          narrativeNote: `${season} racing conditions left her stride feeling sluggish.`,
        })
      );
    }
    // Unfamiliar racetrack course condition
    const courseId = `course-${courseSlug}-x` as NegativeConditionId;
    if (!existingConditionIds.has(courseId)) {
      candidates.push(
        createRaceNegativeCondition({
          id: courseId,
          name: `${race.racetrack} ×`,
          effectSummary: `Decreases Stamina (-40) when adapting to ${race.racetrack}’s layout and slopes.`,
          affectedStat: 'stamina',
          raceContextTag: race.racetrack,
          detectedDay: dayNumber,
          narrativeNote: `${race.racetrack}’s unfamiliar course undulations drained her late finish.`,
        })
      );
    }
    // Unfavorable distance aptitude (C or lower)
    if (!isAptitudeAtLeast(suitability.distanceRank, 'B')) {
      const distId = `${suitability.distanceCategory}-x` as NegativeConditionId;
      const distTitle = `${suitability.distanceCategory[0].toUpperCase() + suitability.distanceCategory.slice(1)} ×`;
      if (!existingConditionIds.has(distId)) {
        candidates.push(
          createRaceNegativeCondition({
            id: distId,
            name: distTitle,
            effectSummary: `Decreases Speed (-40) over ${suitability.distanceCategory.toUpperCase()} distances until reconditioned.`,
            affectedStat: 'speed',
            raceContextTag: `${race.distance} (${suitability.distanceRank} aptitude)`,
            detectedDay: dayNumber,
            narrativeNote: `Pacing discomfort over ${race.distance} left hesitation at the ${suitability.distanceCategory} trip.`,
          })
        );
      }
    }

    if (candidates.length > 0) {
      const chosen = candidates[Math.floor(rng() * candidates.length) % candidates.length];
      negativeConditionAcquired = chosen;
      nextConditions.push(chosen);
    }
  }

  const reactionText = isInternational
    ? getCharacterInternationalDialogue(
        trainee.charId,
        status === 'won' ? 'win' : 'lose',
        { country: raceCountry, raceName: race.name, finishPosition }
      )
    : buildCharacterEventDmFallback(
        trainee.charId,
        status === 'won' ? 'race-win' : status === 'placed' ? 'race-placed' : 'race-lost',
        { raceName: race.name, finishPosition }
      );

  const nextStats: TraineeStats = {
    speed: applyStatDeltaWithCap(trainee.stats.speed, statGain.speed || 0, getTraineeStatCap(trainee, 'speed')),
    stamina: applyStatDeltaWithCap(trainee.stats.stamina, statGain.stamina || 0, getTraineeStatCap(trainee, 'stamina')),
    power: applyStatDeltaWithCap(trainee.stats.power, statGain.power || 0, getTraineeStatCap(trainee, 'power')),
    guts: applyStatDeltaWithCap(trainee.stats.guts, statGain.guts || 0, getTraineeStatCap(trainee, 'guts')),
    wit: applyStatDeltaWithCap(trainee.stats.wit, statGain.wit || 0, getTraineeStatCap(trainee, 'wit')),
  };
  const nextEnergy = clamp(trainee.energy - energyCost, 0, trainee.maxEnergy);
  const nextMood = shiftMood(
    trainee.mood,
    status === 'won' ? 1 : status === 'lost' && finishPosition >= 10 ? -1 : 0,
    nextConditions
  );

  const scoreBreakdown: Array<{ label: string; value: number }> = [
    { label: 'Core Stats & Aptitude', value: baseStatScore },
    ...(negativeStatScorePenalty > 0
      ? [{ label: 'Negative Skill Stat Penalty', value: -negativeStatScorePenalty }]
      : []),
    ...(contextualNegativePenalty > 0
      ? [{ label: `Course/Condition Mismatch (${matchingNegativeNames.join(', ')})`, value: -contextualNegativePenalty }]
      : []),
    ...(skillScoreBonus > 0 ? [{ label: 'Triggered Skills', value: skillScoreBonus }] : []),
    ...(gutsBonus > 0 ? [{ label: 'Guts Final Duel', value: gutsBonus }] : []),
    { label: `Paddock Call (${encouragement})`, value: encBonus },
    ...(tempRaceMod !== 0 ? [{ label: 'Shrine / Condition Effect', value: tempRaceMod }] : []),
    ...(acclimationMod !== 0
      ? [{ label: `Overseas Acclimation (${raceCountry})`, value: acclimationMod }]
      : []),
    ...(staminaShortfallPenalty > 0 ? [{ label: 'Late Stamina Fade', value: -staminaShortfallPenalty }] : []),
    ...(trackPenalty > 0 ? [{ label: `${conditions.trackCondition} Track Penalty`, value: -trackPenalty }] : []),
    ...(fatiguePenalty > 0 ? [{ label: 'Low Energy Fatigue', value: -fatiguePenalty }] : []),
    ...(rushedPenalty ? [{ label: 'Rushed (Kakari)', value: -14 }] : []),
    { label: 'Race Variance', value: luckVariance },
  ];

  const milestoneTag =
    status === 'won' && isInternational && race.grade === 'G1'
      ? 'International G1 Triumph'
      : status === 'won' && race.grade === 'G1'
        ? 'G1 Victory'
        : status === 'won' && (trainee.totalWins || 0) === 0
          ? 'Maiden Victory'
          : isInternational && status === 'placed'
            ? 'Overseas Podium'
            : undefined;

  const documentedRivalSet = new Set(getDocumentedRivalsForCharacter(trainee.charId));
  const encounteredRivalEntries = ranked.filter(
    (r) => !r.isMob && r.charId && documentedRivalSet.has(r.charId)
  );
  const encounteredRivalIds = encounteredRivalEntries.map((r) => r.charId!);

  const primaryRivalEntry = encounteredRivalEntries[0];
  const rivalNote = primaryRivalEntry
    ? finishPosition < (primaryRivalEntry.finishPosition || 99)
      ? `Outkicked rival ${primaryRivalEntry.name} (#${primaryRivalEntry.finishPosition}) in the ${fieldSize}-runner field!`
      : `Tracked rival ${primaryRivalEntry.name} (#${primaryRivalEntry.finishPosition}) across ${race.racetrack}!`
    : notableRivalName
      ? finishPosition === 1
        ? `Outkicked ${notableRivalName} and the ${fieldSize}-runner field!`
        : `Notable contender in the field: ${notableRivalName}.`
      : undefined;

  const notableRivals = ranked
    .filter((r) => !r.isMob && r.charId !== trainee.charId)
    .slice(0, 4)
    .map((r) => r.name);

  // Authoritative single-roll post-race injury check (NEVER rolled on replay/skip/refresh)
  const injuryAssessment = evaluatePostRaceInjury({
    trainee,
    race,
    conditions,
    distMeters,
    staminaSufficient,
    rushedPenalty,
    dayNumber,
    rng,
    nowIso,
  });

  if (injuryAssessment) {
    const visitsReq =
      injuryAssessment.severity === 'career-ending'
        ? 0
        : injuryAssessment.severity === 'severe-injury'
          ? 2
          : injuryAssessment.severity === 'moderate-injury'
            ? 2
            : 1;
    nextConditions.push({
      id: injuryAssessment.conditionId,
      name: injuryAssessment.diagnosis,
      effectSummary: injuryAssessment.recommendedTreatment,
      detectedDay: dayNumber,
      severity:
        injuryAssessment.severity === 'minor-injury'
          ? 'mild'
          : injuryAssessment.severity === 'moderate-injury'
            ? 'moderate'
            : 'serious',
      injurySeverity: injuryAssessment.severity,
      isMedicalCondition: true,
      isCareerEnding: injuryAssessment.isCareerEnding,
      blocksTraining: injuryAssessment.isCareerEnding,
      blocksRacing: true,
      treatmentVisitsCompleted: 0,
      treatmentVisitsRequired: visitsReq,
      recoveryDaysRemaining: injuryAssessment.estimatedRecoveryDays,
      narrativeNote: injuryAssessment.explanation,
      source: 'gameplay',
    });
  }

  const historyRecord: RaceHistoryRecord = {
    id: makeId('rh'),
    occurrenceKey,
    raceId: race.id,
    raceName: race.name,
    grade: race.grade,
    gradeLabel: formattedGrade,
    country: raceCountry,
    racetrack: race.racetrack,
    surface: race.surface,
    distance: race.distance,
    distanceMeters: distMeters,
    distanceCategory,
    isInternational,
    year: sim.year,
    month: sim.month,
    day: sim.day,
    dayNumber,
    simDateKey: simDateKey || sim.dateKey,
    finishPosition,
    fieldSize,
    status,
    notableRivals,
    triggeredSkills,
    rewards: {
      skillPointsGain,
      bondDelta,
      reputationDelta,
      statGain,
      purseDisplay: race.purseDisplay || race.purseYen,
    },
    conditions,
    encouragementChoice: encouragement,
    score: finalScore,
    scoreBreakdown,
    milestoneTag,
    negativeConditionAcquired,
    injurySustained: injuryAssessment || undefined,
    encounteredRivalIds,
    recordedAt: nowIso,
  };

  const outcome: RaceDayOutcome = {
    raceId: race.id,
    raceName: race.name,
    grade: race.grade,
    gradeLabel: formattedGrade,
    charId: trainee.charId,
    finishPosition,
    fieldSize,
    status,
    score: finalScore,
    staminaSufficient,
    staminaRequired,
    effectiveStamina,
    triggeredSkills,
    rushedPenalty,
    gutsDuelTriggered,
    suitabilitySummary: suitability.summary,
    encouragementChoice: encouragement,
    paddockCallLocked: params.paddockCallLocked,
    conditions,
    fieldPreview: ranked.slice(0, 8),
    fullFieldOrder: ranked,
    scoreBreakdown,
    rivalNote,
    reactionText,
    statGain,
    skillPointsGain,
    energyCost,
    bondDelta,
    reputationDelta,
    simDateKey: simDateKey || sim.dateKey,
    recordedAt: nowIso,
    country: raceCountry,
    racetrack: race.racetrack,
    surface: race.surface,
    distance: race.distance,
    distanceMeters: distMeters,
    distanceCategory,
    isInternational,
    occurrenceKey,
    year: sim.year,
    month: sim.month,
    day: sim.day,
    milestoneTag,
    purseDisplay: race.purseDisplay || race.purseYen,
    negativeConditionAcquired,
    injurySustained: injuryAssessment || undefined,
    encounteredRivalIds,
  };

  const prevRaceHistory = Array.isArray(trainee.raceHistory) ? trainee.raceHistory : [];
  const prevKeys = Array.isArray(trainee.completedRaceOccurrenceKeys)
    ? trainee.completedRaceOccurrenceKeys
    : [];
  const nextKeys = prevKeys.includes(occurrenceKey) ? prevKeys : [...prevKeys, occurrenceKey];

  let nextHistoryTimeline = appendHistory(trainee, {
    id: makeId('tr-race'),
    dayNumber,
    period: 'afternoon',
    kind: isInternational ? 'international' : 'race',
    title: `${race.name} (${formattedGrade}) — #${finishPosition}`,
    summary: `${raceCountry} · ${race.racetrack} (${race.surface} ${race.distance}) · Finished ${finishPosition}/${fieldSize} (${conditions.weather} / ${conditions.trackCondition} · ${suitability.overallLabel}) · +${skillPointsGain} SP, +${bondDelta.toFixed(1)} Bond.${
      triggeredSkills.length > 0 ? ` Skills: ${triggeredSkills.join(', ')}.` : ''
    }${!staminaSufficient ? ' Low stamina fade late.' : ''}${rushedPenalty ? ' Rushed early.' : ''}${
      negativeConditionAcquired ? ` Negative Skill Acquired: ${negativeConditionAcquired.name}.` : ''
    }${injuryAssessment ? ` Medical Hold: ${injuryAssessment.diagnosis} (${injuryAssessment.severity}).` : ''}`,
    statDelta: statGain,
    energyDelta: nextEnergy - trainee.energy,
    skillPointsDelta: skillPointsGain,
    createdAt: nowIso,
  });

  if (injuryAssessment) {
    nextHistoryTimeline = appendHistory(
      { ...trainee, history: nextHistoryTimeline },
      {
        id: makeId('tr-inj'),
        dayNumber,
        period: 'afternoon',
        kind: 'injury',
        title: `Post-Race Medical Assessment: ${injuryAssessment.diagnosis}`,
        summary: `${injuryAssessment.explanation} ${injuryAssessment.recommendedTreatment}`,
        createdAt: nowIso,
      }
    );
  }

  let preObjectiveTrainee: TraineeRecord = {
    ...trainee,
    stats: nextStats,
    energy: nextEnergy,
    mood: nextMood,
    skillPoints: trainee.skillPoints + skillPointsGain,
    careerStatus: injuryAssessment
      ? injuryAssessment.isCareerEnding
        ? 'retired-injury'
        : 'injured-sidelined'
      : trainee.careerStatus,
    activeConditions: nextConditions,
    activeInjuryAssessment: injuryAssessment || trainee.activeInjuryAssessment || null,
    raceInjuryHistory: injuryAssessment
      ? [injuryAssessment, ...(trainee.raceInjuryHistory || [])].slice(0, 40)
      : trainee.raceInjuryHistory,
    lastInjuryRaceDay: injuryAssessment ? dayNumber : trainee.lastInjuryRaceDay,
    totalRaces: trainee.totalRaces + 1,
    totalWins: trainee.totalWins + (status === 'won' ? 1 : 0),
    g1Wins: (trainee.g1Wins || 0) + (status === 'won' && race.grade === 'G1' ? 1 : 0),
    internationalWins:
      (trainee.internationalWins || 0) + (status === 'won' && isInternational ? 1 : 0),
    secondPlaces: (trainee.secondPlaces || 0) + (finishPosition === 2 ? 1 : 0),
    thirdPlaces: (trainee.thirdPlaces || 0) + (finishPosition === 3 ? 1 : 0),
    otherPlacements: (trainee.otherPlacements || 0) + (finishPosition > 3 ? 1 : 0),
    raceHistory: [historyRecord, ...prevRaceHistory].slice(0, 200),
    completedRaceOccurrenceKeys: nextKeys,
    lastRaceDay: dayNumber,
    scheduledRaceId: undefined,
    history: nextHistoryTimeline,
  };

  if (injuryAssessment?.isCareerEnding) {
    const retiredRes = retireTrainee(
      {
        ...preObjectiveTrainee,
        careerEndInjuryName: injuryAssessment.diagnosis,
        careerEndInjurySummary: injuryAssessment.explanation,
      },
      'injury',
      dayNumber,
      'afternoon',
      injuryAssessment.explanation,
      nowIso
    );
    preObjectiveTrainee = retiredRes.trainee;
  }

  const objectiveResult = evaluateTraineeObjectives(preObjectiveTrainee, dayNumber, {
    affinity: params.affinity,
  });
  if (objectiveResult.newlyCompleted.length > 0 && objectiveResult.trainee.raceHistory?.[0]) {
    objectiveResult.trainee.raceHistory[0] = {
      ...objectiveResult.trainee.raceHistory[0],
      completedObjectiveTitles: objectiveResult.newlyCompleted.map((o) => o.title),
    };
  }
  if (objectiveResult.newlyCompleted.length > 0) {
    outcome.completedObjectiveTitles = objectiveResult.newlyCompleted.map((o) => o.title);
  }

  return {
    trainee: objectiveResult.trainee,
    outcome,
    objectiveResult,
  };
}

// ── International Invitations & Overseas Travel Lifecycle ────────────────────

export interface UpcomingMandatoryOverseasRace {
  objectiveId: string;
  objectiveTitle: string;
  race: RaceEvent;
  country: string;
  daysUntil: number;
}

export function getUpcomingMandatoryOverseasRaces(
  trainee: TraineeRecord,
  dayNumber: number,
  epochDateKey?: string,
  windowDays = 120
): UpcomingMandatoryOverseasRace[] {
  const base = initializeTraineeExtras(trainee);
  if (isTraineeRetired(base)) return [];
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const seenRaceIds = new Set<string>();
  const upcoming: UpcomingMandatoryOverseasRace[] = [];

  for (const obj of base.objectives || []) {
    if (obj.category !== 'career' || obj.completed) continue;
    const isMandatory = obj.isMandatory ?? Boolean(obj.targetRaceId || obj.targetRaceIds?.length);
    if (!isMandatory) continue;

    const completedSet = new Set((obj.completedRaceIds || []).map(resolveCanonicalRaceId));
    const candidateIds =
      obj.targetRaceIds && obj.targetRaceIds.length > 0
        ? obj.targetRaceIds.map(resolveCanonicalRaceId).filter((id) => !completedSet.has(id))
        : obj.targetRaceId
          ? [resolveCanonicalRaceId(obj.targetRaceId)]
          : [];

    for (const raceId of candidateIds) {
      if (!raceId || seenRaceIds.has(raceId)) continue;
      const race = getAnyRaceById(raceId);
      if (!race) continue;
      const country = race.country || 'Japan';
      if (country === 'Japan') continue;

      const occurrenceKey = getRaceOccurrenceKey(race.id, sim.year);
      const alreadyRanThisYear =
        (base.completedRaceOccurrenceKeys || []).includes(occurrenceKey) ||
        (base.raceHistory || []).some(
          (r) => resolveCanonicalRaceId(r.raceId) === race.id && r.year === sim.year
        );
      if (alreadyRanThisYear) continue;

      const daysUntil = getForwardCyclicDayDelta(sim.month, sim.day, race.month, race.day);
      if (daysUntil >= 0 && daysUntil <= windowDays) {
        seenRaceIds.add(race.id);
        upcoming.push({
          objectiveId: obj.id,
          objectiveTitle: obj.title,
          race,
          country,
          daysUntil,
        });
      }
    }
  }

  return upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
}

export function generateInternationalInvitationsForTrainee(params: {
  trainee: TraineeRecord;
  reputation: number;
  dayNumber: number;
  epochDateKey?: string;
  mandatoryOnly?: boolean;
  forceRefreshMandatory?: boolean;
}): { trainee: TraineeRecord; newInvitations: InternationalInvitation[] } {
  const { reputation, dayNumber, epochDateKey, mandatoryOnly, forceRefreshMandatory } = params;
  const base = initializeTraineeExtras(params.trainee);
  if (isTraineeRetired(base)) {
    return { trainee: base, newInvitations: [] };
  }
  const existing = base.internationalInvitations || [];
  // Drop stale pending/discussed invitations whose expiry has passed UNLESS they are mandatory & still needed
  const prunedExisting = existing.filter((i) => {
    if (i.status === 'accepted' || i.status === 'completed' || i.status === 'declined') return true;
    if (i.isMandatoryForObjective) return true;
    return i.expiresDay >= dayNumber;
  });

  const activeInvs = prunedExisting.filter(
    (i) => i.status === 'pending' || i.status === 'discussed' || i.status === 'accepted'
  );
  const activeTitles = new Set(activeInvs.map((i) => i.title));
  const activeRaceIds = new Set(
    activeInvs.flatMap((i) => (i.targetRaceIds || []).map(resolveCanonicalRaceId))
  );
  const declinedRaceCooldown = new Set(
    prunedExisting
      .filter((i) => i.status === 'declined' && dayNumber - i.issuedDay < 14 && !forceRefreshMandatory)
      .flatMap((i) => (i.targetRaceIds || []).map(resolveCanonicalRaceId))
  );
  const newInvitations: InternationalInvitation[] = [];

  // Pass 1: Mandatory overseas career objectives (never crowded out by optional cap or rep gates)
  const upcomingMandatory = getUpcomingMandatoryOverseasRaces(base, dayNumber, epochDateKey, 120);
  const byCountry = new Map<string, UpcomingMandatoryOverseasRace[]>();
  for (const entry of upcomingMandatory) {
    if (activeRaceIds.has(entry.race.id)) continue;
    // Allow re-surfacing declined mandatory invites once the race is within 60 days or manually refreshed
    if (declinedRaceCooldown.has(entry.race.id) && entry.daysUntil > 60) continue;
    const list = byCountry.get(entry.country) || [];
    list.push(entry);
    byCountry.set(entry.country, list);
  }

  for (const [country, entries] of byCountry.entries()) {
    const entryRaceIds = entries.map((e) => e.race.id);
    const linkedObjectiveIds = [...new Set(entries.map((e) => e.objectiveId))];
    const maxDelta = Math.max(...entries.map((e) => e.daysUntil));
    const minDelta = Math.min(...entries.map((e) => e.daysUntil));
    const matchingTpl = INTERNATIONAL_INVITATION_TEMPLATES.find(
      (tpl) =>
        tpl.country === country &&
        entryRaceIds.every((id) => tpl.targetRaceIds.map(resolveCanonicalRaceId).includes(id))
    );

    const raceNames = entries.map((e) => e.race.name).join(' & ');
    const objNames = [...new Set(entries.map((e) => e.objectiveTitle))].join('; ');
    const mergedTargetIds = matchingTpl
      ? [...new Set([...matchingTpl.targetRaceIds.map(resolveCanonicalRaceId), ...entryRaceIds])]
      : entryRaceIds;
    const stayDays = Math.max(
      matchingTpl?.seasonLengthDays || 45,
      maxDelta + 21
    );
    const baseTitle =
      matchingTpl?.title ||
      (entries.length > 1
        ? `${country} Mandatory Career Campaign`
        : `${entries[0].race.name} Official Entry`);
    const title = activeTitles.has(baseTitle) ? `${baseTitle} (Objective)` : baseTitle;

    const inv: InternationalInvitation = {
      id: makeId('inv'),
      charId: base.charId,
      invitationType: entries.length > 1 ? 'tournament' : matchingTpl?.invitationType || 'single-race',
      title,
      country,
      description:
        matchingTpl?.description ||
        `Official international entry covering mandatory career objective race(s): ${raceNames} in ${country}.`,
      targetRaceIds: mergedTargetIds,
      issuedDay: dayNumber,
      expiresDay: Math.max(dayNumber + 30, dayNumber + maxDelta + 1),
      travelDurationDays: COUNTRY_RACING_PROFILES[country]?.travelDays || 2,
      seasonLengthDays: stayDays,
      status: 'pending',
      prestigeReason:
        minDelta === 0
          ? `Urgent mandatory career objective TODAY (${objNames}).`
          : `Mandatory career objective in ${minDelta}d (${objNames}).`,
      reactionLine: getCharacterInternationalDialogue(base.charId, 'invitation', {
        country,
        raceName: entries[0].race.name,
      }),
      linkedObjectiveIds,
      isMandatoryForObjective: true,
    };
    activeTitles.add(title);
    for (const rId of mergedTargetIds) activeRaceIds.add(rId);
    newInvitations.push(inv);
  }

  // Pass 2: Standard optional/prestige invitation templates (keeps 4-invite cap for optional offers)
  if (!mandatoryOnly) {
    const optionalActiveCount = prunedExisting.filter(
      (i) => !i.isMandatoryForObjective && (i.status === 'pending' || i.status === 'discussed')
    ).length;
    let addedOptional = 0;

    for (const tpl of INTERNATIONAL_INVITATION_TEMPLATES) {
      if (activeTitles.has(tpl.title)) continue;
      const isPreferred = Boolean(tpl.preferredCharIds?.includes(base.charId));
      const repReq = isPreferred ? Math.max(0, tpl.minRep - 8) : tpl.minRep;
      const winReq = isPreferred ? 0 : tpl.minWins;
      if (reputation < repReq && (base.totalWins || 0) < winReq + 1 && !isPreferred) continue;
      if ((base.totalWins || 0) < winReq) continue;
      if (optionalActiveCount + addedOptional >= 4) break;

      const inv: InternationalInvitation = {
        id: makeId('inv'),
        charId: base.charId,
        invitationType: tpl.invitationType,
        title: tpl.title,
        country: tpl.country,
        description: tpl.description,
        targetRaceIds: [...tpl.targetRaceIds],
        issuedDay: dayNumber,
        expiresDay: dayNumber + 30,
        travelDurationDays: COUNTRY_RACING_PROFILES[tpl.country]?.travelDays || 2,
        seasonLengthDays: tpl.seasonLengthDays,
        status: 'pending',
        prestigeReason: isPreferred
          ? `Special character invitation inspired by ${getCharacterById(base.charId)?.name || base.charId}’s real-world overseas legacy.`
          : tpl.prestigeReason,
        reactionLine: getCharacterInternationalDialogue(base.charId, 'invitation', {
          country: tpl.country,
        }),
      };
      activeTitles.add(tpl.title);
      newInvitations.push(inv);
      addedOptional++;
    }
  }

  const unchanged = newInvitations.length === 0 && prunedExisting.length === existing.length;
  if (unchanged) {
    return { trainee: base, newInvitations: [] };
  }

  // Always preserve active mandatory invitations when capping history size at 24
  const combined = [...newInvitations, ...prunedExisting];
  const mandatoryKeep = combined.filter(
    (i) => i.isMandatoryForObjective && (i.status === 'pending' || i.status === 'discussed' || i.status === 'accepted')
  );
  const mandatoryIds = new Set(mandatoryKeep.map((i) => i.id));
  const restKeep = combined.filter((i) => !mandatoryIds.has(i.id));
  const finalInvs = [...mandatoryKeep, ...restKeep].slice(0, Math.max(24, mandatoryKeep.length));

  return {
    trainee: {
      ...base,
      internationalInvitations: finalInvs,
    },
    newInvitations,
  };
}

export function discussInternationalInvitation(
  trainee: TraineeRecord,
  invitationId: string
): { ok: boolean; trainee: TraineeRecord; dialogue: string; invitation?: InternationalInvitation; reason?: string } {
  const base = initializeTraineeExtras(trainee);
  const inv = (base.internationalInvitations || []).find((i) => i.id === invitationId);
  if (!inv) {
    return { ok: false, trainee: base, dialogue: '', reason: 'Invitation not found.' };
  }
  const firstRace = inv.targetRaceIds[0] ? getAnyRaceById(inv.targetRaceIds[0]) : undefined;
  const dialogue = getCharacterInternationalDialogue(base.charId, 'discuss', {
    country: inv.country,
    raceName: firstRace?.name || inv.title,
  });
  const profile = COUNTRY_RACING_PROFILES[inv.country];
  const note = profile
    ? `Travel fatigue: -${profile.travelFatigue} Energy · Acclimation: ~${profile.travelDays}d · ${profile.atmosphereNote}`
    : '';
  const nextInvs = (base.internationalInvitations || []).map((i) =>
    i.id === invitationId
      ? {
          ...i,
          status: i.status === 'pending' ? ('discussed' as const) : i.status,
          discussionNote: note,
          reactionLine: dialogue,
        }
      : i
  );
  return {
    ok: true,
    trainee: { ...base, internationalInvitations: nextInvs },
    dialogue,
    invitation: nextInvs.find((i) => i.id === invitationId),
  };
}

export function acceptInternationalInvitation(params: {
  trainee: TraineeRecord;
  invitationId: string;
  dayNumber: number;
  nowIso?: string;
}): {
  ok: boolean;
  trainee: TraineeRecord;
  dialogue: string;
  trip?: OverseasTripState;
  energyCost: number;
  reason?: string;
} {
  const { invitationId, dayNumber } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  const base = initializeTraineeExtras(params.trainee);
  if (isTraineeRetired(base)) {
    return {
      ok: false,
      trainee: base,
      dialogue: '',
      energyCost: 0,
      reason: 'Retired trainees cannot embark on new racing expeditions.',
    };
  }
  const blockingInjury = (base.activeConditions || []).find((c) => c.blocksRacing);
  if (blockingInjury) {
    return {
      ok: false,
      trainee: base,
      dialogue: '',
      energyCost: 0,
      reason: `Cannot depart while sidelined with ${blockingInjury.name}. Visit the Infirmary to recover before international travel.`,
    };
  }
  const inv = (base.internationalInvitations || []).find((i) => i.id === invitationId);
  if (!inv) {
    return { ok: false, trainee: base, dialogue: '', energyCost: 0, reason: 'Invitation not found.' };
  }
  if (inv.status === 'declined' || inv.status === 'completed') {
    return {
      ok: false,
      trainee: base,
      dialogue: '',
      energyCost: 0,
      reason: `Invitation is already ${inv.status}.`,
    };
  }

  // Already overseas in a different country: require returning first
  if (base.overseasTrip?.active && base.overseasTrip.country !== inv.country) {
    return {
      ok: false,
      trainee: base,
      dialogue: '',
      energyCost: 0,
      reason: `Already traveling in ${base.overseasTrip.country}. Return to Japan before accepting an overseas tour to ${inv.country}.`,
    };
  }

  // Already overseas in the SAME country: seamlessly extend stay with zero redundant flight fatigue
  if (base.overseasTrip?.active && base.overseasTrip.country === inv.country) {
    const mergedTargetIds = [
      ...new Set([
        ...(base.overseasTrip.targetRaceIds || []).map(resolveCanonicalRaceId),
        ...(inv.targetRaceIds || []).map(resolveCanonicalRaceId),
      ]),
    ];
    const desiredReturn = dayNumber + inv.seasonLengthDays;
    const nextReturnDay = Math.max(base.overseasTrip.returnDay, desiredReturn);
    const addedDays = Math.max(0, nextReturnDay - base.overseasTrip.returnDay);
    const trip: OverseasTripState = {
      ...base.overseasTrip,
      invitationId: inv.id,
      returnDay: nextReturnDay,
      targetRaceIds: mergedTargetIds,
      extendedDaysCount: (base.overseasTrip.extendedDaysCount || 0) + addedDays,
    };
    const acceptLine = getCharacterInternationalDialogue(base.charId, 'accept', {
      country: inv.country,
    });
    const nextInvs = (base.internationalInvitations || []).map((i) =>
      i.id === invitationId ? { ...i, status: 'accepted' as const, reactionLine: acceptLine } : i
    );
    const nextTrainee: TraineeRecord = {
      ...base,
      overseasTrip: trip,
      internationalInvitations: nextInvs,
      history: appendHistory(base, {
        id: makeId('tr-ov-ext'),
        dayNumber,
        period: 'morning',
        kind: 'travel',
        title: `Added ${inv.title} in ${inv.country}`,
        summary: `Already based in ${inv.country} — added target races with 0 extra travel fatigue (return Day ${nextReturnDay}). "${acceptLine}"`,
        energyDelta: 0,
        createdAt: nowIso,
      }),
    };
    return {
      ok: true,
      trainee: nextTrainee,
      dialogue: acceptLine,
      trip,
      energyCost: 0,
    };
  }

  const profile = COUNTRY_RACING_PROFILES[inv.country];
  const energyCost = profile?.travelFatigue ?? 18;
  const acceptLine = getCharacterInternationalDialogue(base.charId, 'accept', {
    country: inv.country,
  });
  const arriveLine = getCharacterInternationalDialogue(base.charId, 'arrive', {
    country: inv.country,
  });

  const trip: OverseasTripState = {
    active: true,
    country: inv.country,
    invitationId: inv.id,
    seasonLabel: inv.title,
    departDay: dayNumber,
    returnDay: dayNumber + inv.seasonLengthDays,
    targetRaceIds: [...inv.targetRaceIds],
    acclimationLevel: Math.max(25, 100 - energyCost * 2),
    travelFatigueApplied: true,
    culturalNotes: profile
      ? [profile.traditionSummary, profile.atmosphereNote]
      : [`Overseas campaign based in ${inv.country}.`],
    arrivalReaction: arriveLine,
  };

  const nextInvs = (base.internationalInvitations || []).map((i) =>
    i.id === invitationId ? { ...i, status: 'accepted' as const, reactionLine: acceptLine } : i
  );
  const nextEnergy = clamp(base.energy - energyCost, 0, base.maxEnergy);
  const fatigueNote =
    nextEnergy === 0
      ? ' (Exhausted after travel — consider resting or using an energy item before racing!)'
      : '';

  const nextTrainee: TraineeRecord = {
    ...base,
    energy: nextEnergy,
    currentLocationCountry: inv.country,
    overseasTrip: trip,
    internationalInvitations: nextInvs,
    history: appendHistory(base, {
      id: makeId('tr-ov'),
      dayNumber,
      period: 'morning',
      kind: 'travel',
      title: `Departed for ${inv.country}`,
      summary: `${inv.title}: arrived in ${inv.country} (-${base.energy - nextEnergy} Energy travel fatigue, Acclimation ${trip.acclimationLevel}%).${fatigueNote} "${arriveLine}"`,
      energyDelta: nextEnergy - base.energy,
      createdAt: nowIso,
    }),
  };

  return {
    ok: true,
    trainee: nextTrainee,
    dialogue: `${acceptLine} — ${arriveLine}${fatigueNote}`,
    trip,
    energyCost: base.energy - nextEnergy,
  };
}

export function declineInternationalInvitation(
  trainee: TraineeRecord,
  invitationId: string
): { ok: boolean; trainee: TraineeRecord; dialogue: string; reason?: string } {
  const base = initializeTraineeExtras(trainee);
  const inv = (base.internationalInvitations || []).find((i) => i.id === invitationId);
  if (!inv) {
    return { ok: false, trainee: base, dialogue: '', reason: 'Invitation not found.' };
  }
  const dialogue = getCharacterInternationalDialogue(base.charId, 'decline', {
    country: inv.country,
  });
  const nextInvs = (base.internationalInvitations || []).map((i) =>
    i.id === invitationId ? { ...i, status: 'declined' as const, reactionLine: dialogue } : i
  );
  return {
    ok: true,
    trainee: { ...base, internationalInvitations: nextInvs },
    dialogue,
  };
}

export function returnFromOverseasTrip(
  trainee: TraineeRecord,
  dayNumber: number,
  nowIso = new Date().toISOString()
): { ok: boolean; trainee: TraineeRecord; dialogue: string; previousCountry?: string; reason?: string } {
  const base = initializeTraineeExtras(trainee);
  if (!base.overseasTrip?.active) {
    return {
      ok: false,
      trainee: base,
      dialogue: '',
      reason: 'Trainee is already in Japan.',
    };
  }
  const previousCountry = base.overseasTrip.country;
  const invId = base.overseasTrip.invitationId;
  const dialogue = getCharacterInternationalDialogue(base.charId, 'return', {
    country: previousCountry,
  });
  const nextInvs = (base.internationalInvitations || []).map((i) =>
    i.id === invId ? { ...i, status: 'completed' as const } : i
  );
  const nextTrainee: TraineeRecord = {
    ...base,
    currentLocationCountry: 'Japan',
    overseasTrip: null,
    internationalInvitations: nextInvs,
    history: appendHistory(base, {
      id: makeId('tr-ret-jp'),
      dayNumber,
      period: 'morning',
      kind: 'travel',
      title: `Returned from ${previousCountry}`,
      summary: `Returned home to Tracen Academy after campaigning in ${previousCountry}. "${dialogue}"`,
      createdAt: nowIso,
    }),
  };
  return { ok: true, trainee: nextTrainee, dialogue, previousCountry };
}

export function extendOverseasTrip(
  trainee: TraineeRecord,
  extraDays = 30,
  dayNumber = 1,
  nowIso = new Date().toISOString()
): { ok: boolean; trainee: TraineeRecord; newReturnDay?: number; addedDays: number; reason?: string } {
  const base = initializeTraineeExtras(trainee);
  if (!base.overseasTrip?.active) {
    return {
      ok: false,
      trainee: base,
      addedDays: 0,
      reason: 'Trainee is not currently on an overseas campaign.',
    };
  }
  const safeExtra = Math.max(7, Math.min(90, Math.round(extraDays)));
  const newReturnDay = base.overseasTrip.returnDay + safeExtra;
  const nextTrip: OverseasTripState = {
    ...base.overseasTrip,
    returnDay: newReturnDay,
    extendedDaysCount: (base.overseasTrip.extendedDaysCount || 0) + safeExtra,
  };
  const nextTrainee: TraineeRecord = {
    ...base,
    overseasTrip: nextTrip,
    history: appendHistory(base, {
      id: makeId('tr-ext-ov'),
      dayNumber,
      period: 'morning',
      kind: 'travel',
      title: `Extended Stay in ${base.overseasTrip.country}`,
      summary: `Extended overseas training camp in ${base.overseasTrip.country} by +${safeExtra} days (new scheduled return: Day ${newReturnDay}).`,
      createdAt: nowIso,
    }),
  };
  return { ok: true, trainee: nextTrainee, newReturnDay, addedDays: safeExtra };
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
  'rice-shower': {
    'recruitment-accepted': "R-really? You want Rice on your team…? Okay… Rice will run with everything she has so we can make everyone smile!",
    'training': "That felt really steady! I think my stride down the backstretch is getting stronger.",
    'race-win': "We won…! Everyone is cheering for us, Trainer! I'm so glad I kept running forward!",
    'race-placed': "Top three! My legs held strong down the hill — let's build on this for the very next race!",
    'race-lost': "That was a tough field today, though I felt stronger around the final turn. Let's check the pacing notes and try again!",
    'crane-game': "W-wah, these plushies are so adorable… thank you for coming to the arcade with me!",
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
    country?: string;
    racetrack?: string;
  } = {}
): string {
  if (eventKind === 'overseas-arrival') {
    const dest = context.country || 'France';
    return getCharacterInternationalDialogue(charId, 'arrive', { country: dest });
  }

  const isRaceOutcomeEvent =
    eventKind === 'race-win' || eventKind === 'race-placed' || eventKind === 'race-lost';
  const specific = !isRaceOutcomeEvent
    ? CHARACTER_SPECIFIC_REACTIONS[charId]?.[eventKind]
    : undefined;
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
      return `Oof… today's ${context.statLabel || 'session'} didn't go as planned. Shake it off after a quick breather and we'll nail it next round.`;
    case 'injury':
      return TRAINING_DIALOGUE_BY_ID[charId]?.onInjury?.[0] || `Ugh, I think I pushed a little too hard out there. Thanks for noticing right away — should we swing by the Infirmary?`;
    case 'career-ending-injury':
      return TRAINING_DIALOGUE_BY_ID[charId]?.onCareerEnding?.[0] || `The doctor said I need to step away from competitive racing for good… Thank you for staying beside me. I'm safe, and we can figure out what comes next together.`;
    case 'retired':
      return TRAINING_DIALOGUE_BY_ID[charId]?.onRetired?.[0] || `Even off the entry sheet, I still love visiting the track with you, Trainer. Let's keep writing our next chapter together!`;
    case 'scenario-completed':
      return `We finished the whole scenario together, Trainer! Every race and quiet evening led right here — thank you for everything.`;
    case 'rest':
      return `That rest day was honestly just what my legs needed. Feeling way lighter now — ready whenever you are!`;
    case 'infirmary':
      return `All patched up from the Infirmary checkup! Thanks for keeping an eye on my condition instead of rushing me back out.`;
    case 'skill':
      return `New technique is finally clicking into place! Can't wait to test it out on the track next race.`;
    case 'recreation':
      return `Thanks for today's ${context.activityLabel || 'outing'}${context.country && context.country !== 'Japan' ? ` in ${context.country}` : ''}! It felt really good to step away from the stopwatch for a bit — I'm glad we went together.`;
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
      return (
        getCharacterRaceVictoryMessage(charId, context.raceName || 'race') ||
        `1st place in the ${context.raceName || 'race'}! We pulled it off together, Trainer — every lap of work showed right at the wire.`
      );
    case 'race-placed':
      return (
        getCharacterRacePlacedMessage(charId, context.raceName || 'race', context.finishPosition || 2) ||
        `Top three finish (#${context.finishPosition || 2}) in the ${context.raceName || 'race'}! So close to the crown — let's sharpen up and take 1st next time.`
      );
    case 'race-lost': {
      const uniqueLoss = getCharacterRaceLostMessage(
        charId,
        context.raceName || 'race',
        context.finishPosition || 4
      );
      if (uniqueLoss) return uniqueLoss;
      return `#${context.finishPosition || '—'} in the ${context.raceName || 'race'} today. Good benchmark against tough rivals — let's check our split notes and bounce back sharper.`;
    }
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
