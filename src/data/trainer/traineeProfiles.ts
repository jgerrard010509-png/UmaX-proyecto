/**
 * Alphabetically Ordered (A–Z) Umamusume Trainee Profile Registry.
 *
 * Rules:
 *   - Staff members, scenario NPCs, and ordinary non-Uma characters (status === 'npc'
 *     or era === 'Tracen Staff & Rivals') are STRICTLY EXCLUDED from recruitment.
 *   - All character entries are organized strictly A–Z by display name / ID.
 *   - Researched GameTora aptitudes & stat growth bonuses are embedded for key
 *     canon characters (explicitly including Gentildonna, Ikuno Dictus, Mejiro Bright, etc.).
 *   - Recruitment difficulty reflects each character's canon standards & personality —
 *     Gentildonna is intentionally Exceptional / very demanding!
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { CHARACTER_RELATIONSHIP_PROFILE_BY_ID } from '../relationships/characterRelationshipProfiles.js';
import type {
  AptitudeRank,
  TraineeAptitudes,
  TraineeStats,
  TrainingStatKey,
  UmamusumeCharacter,
} from '../../types/social.js';

export type RecruitmentDifficulty =
  | 'approachable'
  | 'moderate'
  | 'selective'
  | 'demanding'
  | 'exceptional';

export interface TraineeProfileData {
  charId: string;
  name: string;
  aptitudes: TraineeAptitudes;
  growthBonus: Record<TrainingStatKey, number>; // Percentage bonus, e.g. 10 = +10%
  baseStats: TraineeStats;
  difficulty: RecruitmentDifficulty;
  minBondRequired: number;
  minReputationRequired: number;
  recruitmentExpectation: string;
  acceptTriggers: string;
  refusalTriggers: string;
  trainerShouldDemonstrate: string;
  tierRationale: string;
  tazunaNote: string;
  preferredPitchStyle: 'sincere' | 'ambitious' | 'analytical' | 'gentle' | 'bold';
  favoriteRecreation: string;
  recommendedForBeginners: boolean;
  sourceNote: 'gametora-verified' | 'canon-derived';
}

export function isRecruitableUma(char: UmamusumeCharacter | undefined | null): boolean {
  if (!char) return false;
  if (char.status === 'npc') return false;
  if (char.era === 'Tracen Staff & Rivals') return false;
  return true;
}

const DEFAULT_A_TURF_MEDIUM: TraineeAptitudes = {
  turf: 'A',
  dirt: 'G',
  sprint: 'F',
  mile: 'B',
  medium: 'A',
  long: 'B',
  front: 'C',
  pace: 'A',
  late: 'B',
  end: 'D',
};

/**
 * Researched & hand-tuned overrides (keys strictly alphabetical A–Z).
 */
const VERIFIED_PROFILE_OVERRIDES: Record<string, Partial<TraineeProfileData>> = {
  'admire-vega': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'D', medium: 'A', long: 'B', front: 'G', pace: 'D', late: 'B', end: 'A' },
    growthBonus: { speed: 10, stamina: 0, power: 20, guts: 0, wit: 0 },
    difficulty: 'selective',
    minBondRequired: 14,
    minReputationRequired: 20,
    recruitmentExpectation: 'Respect her solitude and prove you will not pry or treat her dream lightly.',
    tazunaNote: 'Admire Vega possesses explosive closing speed, though she keeps people at arm’s length. Quiet sincerity works best.',
    preferredPitchStyle: 'gentle',
    favoriteRecreation: 'crane-game',
    sourceNote: 'gametora-verified',
  },
  'agnes-digital': {
    aptitudes: { turf: 'A', dirt: 'A', sprint: 'F', mile: 'A', medium: 'A', long: 'G', front: 'G', pace: 'B', late: 'A', end: 'A' },
    growthBonus: { speed: 8, stamina: 8, power: 7, guts: 0, wit: 7 },
    difficulty: 'approachable',
    minBondRequired: 0,
    minReputationRequired: 0,
    recruitmentExpectation: 'Share genuine admiration for Umamusume and celebrate both Turf and Dirt stages!',
    tazunaNote: 'Rare Turf-and-Dirt A-aptitude generalist with boundless enthusiasm. Very welcoming to a passionate rookie Trainer.',
    preferredPitchStyle: 'sincere',
    recommendedForBeginners: true,
    favoriteRecreation: 'arcade',
    sourceNote: 'gametora-verified',
  },
  'agnes-tachyon': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'D', medium: 'A', long: 'B', front: 'C', pace: 'A', late: 'B', end: 'G' },
    growthBonus: { speed: 20, stamina: 0, power: 0, guts: 10, wit: 0 },
    difficulty: 'demanding',
    minBondRequired: 18,
    minReputationRequired: 25,
    recruitmentExpectation: 'Engage her intellect and treat training like a daring hypothesis worth testing.',
    tazunaNote: 'Brilliant but dangerously reckless with her own legs. She requires an analytical Trainer who actually checks her health.',
    preferredPitchStyle: 'analytical',
    favoriteRecreation: 'hangout',
    sourceNote: 'gametora-verified',
  },
  'daiichi-ruby': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'A', mile: 'A', medium: 'D', long: 'G', front: 'E', pace: 'B', late: 'A', end: 'A' },
    growthBonus: { speed: 10, stamina: 0, power: 10, guts: 0, wit: 10 },
    difficulty: 'exceptional',
    minBondRequired: 28,
    minReputationRequired: 42,
    recruitmentExpectation: 'Approach with impeccable conduct, clarity of purpose, and respect for her exacting aristocratic standards.',
    tierRationale: 'Exceptional due to strict household prestige and her demand for flawless composure rather than trophy count alone.',
    tazunaNote: 'Daiichi Ruby evaluates character and discipline long before entertaining a partnership. Flattery or impulsiveness fails immediately.',
    preferredPitchStyle: 'analytical',
    favoriteRecreation: 'shopping',
    sourceNote: 'canon-derived',
  },
  'almond-eye': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'E', mile: 'A', medium: 'A', long: 'B', front: 'C', pace: 'A', late: 'A', end: 'E' },
    growthBonus: { speed: 15, stamina: 0, power: 10, guts: 0, wit: 5 },
    difficulty: 'exceptional',
    minBondRequired: 28,
    minReputationRequired: 42,
    recruitmentExpectation: 'Present an unmistakable championship vision worthy of rewriting racing history.',
    tierRationale: 'Exceptional because her calm perfectionism expects a Trainer whose ambition and preparation match generational standards.',
    tazunaNote: 'Generational talent with sky-high expectations. She only partners with Trainers aiming for absolute greatness.',
    preferredPitchStyle: 'ambitious',
    favoriteRecreation: 'shopping',
    sourceNote: 'canon-derived',
  },
  'daiwa-scarlet': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'F', mile: 'A', medium: 'A', long: 'B', front: 'A', pace: 'A', late: 'E', end: 'G' },
    growthBonus: { speed: 10, stamina: 0, power: 0, guts: 20, wit: 0 },
    difficulty: 'moderate',
    minBondRequired: 6,
    minReputationRequired: 10,
    recruitmentExpectation: 'Acknowledge her drive to be #1 without flattering her half-heartedly.',
    tazunaNote: 'Driven perfectionist who thrives when given clear race targets and honest feedback. Strong beginner-to-intermediate pick.',
    preferredPitchStyle: 'ambitious',
    recommendedForBeginners: true,
    favoriteRecreation: 'restaurant',
    sourceNote: 'gametora-verified',
  },
  'el-condor-pasa': {
    aptitudes: { turf: 'A', dirt: 'B', sprint: 'F', mile: 'A', medium: 'A', long: 'B', front: 'E', pace: 'A', late: 'A', end: 'G' },
    growthBonus: { speed: 20, stamina: 0, power: 0, guts: 0, wit: 10 },
    difficulty: 'approachable',
    minBondRequired: 0,
    minReputationRequired: 0,
    recruitmentExpectation: 'Match her blazing competitive fire and dream big on the world stage!',
    tazunaNote: 'Versatile international dreamer with Turf/Dirt adaptability and contagious confidence.',
    preferredPitchStyle: 'bold',
    recommendedForBeginners: true,
    favoriteRecreation: 'restaurant',
    sourceNote: 'gametora-verified',
  },
  'gentildonna': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'A', medium: 'A', long: 'A', front: 'E', pace: 'A', late: 'G', end: 'G' },
    growthBonus: { speed: 10, stamina: 10, power: 10, guts: 0, wit: 0 },
    baseStats: { speed: 145, stamina: 125, power: 140, guts: 105, wit: 100 },
    difficulty: 'exceptional',
    minBondRequired: 35,
    minReputationRequired: 50,
    recruitmentExpectation:
      'She refuses mediocrity outright. You must earn substantial Bond, proven Trainer standing, and deliver an unapologetically ambitious pitch matching her crushing power and aristocratic standards.',
    tazunaNote:
      'Gentildonna is extraordinary — A-rank in Mile, Medium, and Long Turf with balanced +10% Speed/Stamina/Power growth. She rarely accepts new Trainers; build your reputation and trust first.',
    preferredPitchStyle: 'ambitious',
    favoriteRecreation: 'shopping',
    sourceNote: 'gametora-verified',
  },
  'gold-ship': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'C', medium: 'A', long: 'A', front: 'G', pace: 'B', late: 'B', end: 'A' },
    growthBonus: { speed: 0, stamina: 20, power: 10, guts: 0, wit: 0 },
    difficulty: 'moderate',
    minBondRequired: 4,
    minReputationRequired: 5,
    recruitmentExpectation: 'Roll with her absurd detours — being overly rigid bores her immediately.',
    tazunaNote: 'Staggering Stamina and End-Closer bursts, though you will need patience (and a stocked Infirmary card) to manage her whims.',
    preferredPitchStyle: 'bold',
    favoriteRecreation: 'arcade',
    sourceNote: 'gametora-verified',
  },
  'haru-urara': {
    aptitudes: { turf: 'G', dirt: 'A', sprint: 'A', mile: 'B', medium: 'G', long: 'G', front: 'G', pace: 'E', late: 'A', end: 'B' },
    growthBonus: { speed: 0, stamina: 0, power: 10, guts: 20, wit: 0 },
    difficulty: 'approachable',
    minBondRequired: 0,
    minReputationRequired: 0,
    recruitmentExpectation: 'Bring warmth, cheer, and a promise to keep running together no matter the scoreboard!',
    tazunaNote: 'Pure sunshine and our brightest Dirt Sprinter. An ideal first partnership for any newly licensed Trainer.',
    preferredPitchStyle: 'sincere',
    recommendedForBeginners: true,
    favoriteRecreation: 'crane-game',
    sourceNote: 'gametora-verified',
  },
  'ikuno-dictus': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'D', mile: 'A', medium: 'A', long: 'D', front: 'D', pace: 'A', late: 'A', end: 'D' },
    growthBonus: { speed: 0, stamina: 0, power: 0, guts: 20, wit: 10 },
    baseStats: { speed: 95, stamina: 100, power: 92, guts: 120, wit: 118 },
    difficulty: 'moderate',
    minBondRequired: 5,
    minReputationRequired: 8,
    recruitmentExpectation: 'Demonstrate organized planning, attentiveness to conditioning, and genuine respect for her durability.',
    tazunaNote:
      'Ikuno Dictus (+20% Guts, +10% Wit) is remarkably composed and observant. She values a Trainer with structured schedules and steady judgment.',
    preferredPitchStyle: 'analytical',
    recommendedForBeginners: true,
    favoriteRecreation: 'sightseeing',
    sourceNote: 'gametora-verified',
  },
  'maurice': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'E', mile: 'A', medium: 'A', long: 'G', front: 'D', pace: 'A', late: 'B', end: 'F' },
    growthBonus: { speed: 14, stamina: 0, power: 10, guts: 6, wit: 0 },
    baseStats: { speed: 112, stamina: 96, power: 114, guts: 104, wit: 98 },
    difficulty: 'moderate',
    minBondRequired: 8,
    minReputationRequired: 12,
    recruitmentExpectation: 'Stay patient through her slow early steps and build genuine mutual belief—her focus ignites when she runs for someone she trusts.',
    tazunaNote: 'Maurice (+14% Speed, +10% Power, +6% Guts) blooms extraordinarily across Mile and 2000m Turf. Gentle off-track, unstoppable once locked in.',
    preferredPitchStyle: 'gentle',
    recommendedForBeginners: true,
    favoriteRecreation: 'sightseeing',
    sourceNote: 'canon-derived',
  },
  'mejiro-bright': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'F', mile: 'C', medium: 'A', long: 'A', front: 'G', pace: 'D', late: 'A', end: 'A' },
    growthBonus: { speed: 0, stamina: 14, power: 0, guts: 8, wit: 8 },
    baseStats: { speed: 95, stamina: 118, power: 90, guts: 105, wit: 105 },
    difficulty: 'moderate',
    minBondRequired: 5,
    minReputationRequired: 8,
    recruitmentExpectation: 'Stay patient, gentle, and unhurried — rushing her destroys her wonderful natural rhythm.',
    tazunaNote:
      'Mejiro Bright excels in Medium and Long Turf (+14% Stamina, +8% Guts, +8% Wit). A serene, deeply earnest Late/End specialist.',
    preferredPitchStyle: 'gentle',
    favoriteRecreation: 'shrine',
    sourceNote: 'gametora-verified',
  },
  'mejiro-mcqueen': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'F', medium: 'A', long: 'A', front: 'B', pace: 'A', late: 'D', end: 'F' },
    growthBonus: { speed: 0, stamina: 20, power: 0, guts: 0, wit: 10 },
    difficulty: 'selective',
    minBondRequired: 12,
    minReputationRequired: 18,
    recruitmentExpectation: 'Honor the Mejiro family legacy with disciplined long-distance conditioning.',
    tazunaNote: 'Premier stayer with refined etiquette. Win her respect with methodical stamina planning.',
    preferredPitchStyle: 'analytical',
    favoriteRecreation: 'restaurant',
    sourceNote: 'gametora-verified',
  },
  'rice-shower': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'C', medium: 'A', long: 'A', front: 'G', pace: 'A', late: 'B', end: 'G' },
    growthBonus: { speed: 0, stamina: 10, power: 0, guts: 20, wit: 0 },
    baseStats: { speed: 100, stamina: 126, power: 92, guts: 118, wit: 96 },
    difficulty: 'moderate',
    minBondRequired: 6,
    minReputationRequired: 8,
    recruitmentExpectation: 'Offer gentle encouragement and steady belief — she shines brightest when cheered on sincerely.',
    tazunaNote: 'Rice Shower (+10% Stamina, +20% Guts) is a remarkable Medium/Long Turf stayer with fierce finishing resolve. Kindness and steady pacing bring out her very best.',
    preferredPitchStyle: 'gentle',
    recommendedForBeginners: true,
    favoriteRecreation: 'crane-game',
    sourceNote: 'gametora-verified',
  },
  'dream-journey': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'B', medium: 'A', long: 'A', front: 'G', pace: 'E', late: 'B', end: 'A' },
    growthBonus: { speed: 10, stamina: 10, power: 0, guts: 0, wit: 10 },
    difficulty: 'exceptional',
    minBondRequired: 30,
    minReputationRequired: 44,
    recruitmentExpectation: 'Stay composed beneath her razor-polite scrutiny and prove you will never betray her trust.',
    tierRationale: 'Exceptional due to extreme psychological guardedness and uncompromising standards for loyalty and discretion.',
    tazunaNote: 'Dream Journey reads people effortlessly; shallow enthusiasm earns an immediate polite refusal.',
    preferredPitchStyle: 'analytical',
    favoriteRecreation: 'shrine',
    sourceNote: 'canon-derived',
  },
  'mejiro-ramonu': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'E', mile: 'A', medium: 'A', long: 'C', front: 'C', pace: 'A', late: 'A', end: 'G' },
    growthBonus: { speed: 10, stamina: 0, power: 10, guts: 0, wit: 10 },
    difficulty: 'exceptional',
    minBondRequired: 30,
    minReputationRequired: 45,
    recruitmentExpectation: 'Offer quiet, unshakeable artistic vision — she rejects noisy hype and timid half-measures alike.',
    tierRationale: 'Exceptional because she treats racing as austere mastery and only consents to partners who earn silent awe.',
    tazunaNote: 'The original Triple Tiara stands aloof from ordinary flattery. Earn her attention through poise and substance.',
    preferredPitchStyle: 'ambitious',
    favoriteRecreation: 'sightseeing',
    sourceNote: 'canon-derived',
  },
  'narita-brian': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'B', medium: 'A', long: 'A', front: 'F', pace: 'A', late: 'A', end: 'D' },
    growthBonus: { speed: 10, stamina: 20, power: 0, guts: 0, wit: 0 },
    difficulty: 'exceptional',
    minBondRequired: 26,
    minReputationRequired: 40,
    recruitmentExpectation: 'Drop pleasantries and prove you can sharpen her hunger without ever trying to tame her fire.',
    tierRationale: 'Exceptional due to fierce solitary instincts and complete intolerance for soft or controlling Trainers.',
    tazunaNote: 'Narita Brian cares only for racing truth and formidable rivals. Meet her eye-to-eye without flinching.',
    preferredPitchStyle: 'bold',
    favoriteRecreation: 'sightseeing',
    sourceNote: 'canon-derived',
  },
  'oguri-cap': {
    aptitudes: { turf: 'A', dirt: 'B', sprint: 'E', mile: 'A', medium: 'A', long: 'B', front: 'F', pace: 'A', late: 'A', end: 'E' },
    growthBonus: { speed: 20, stamina: 0, power: 10, guts: 0, wit: 0 },
    difficulty: 'moderate',
    minBondRequired: 6,
    minReputationRequired: 10,
    recruitmentExpectation: 'Promise honest races and keep a generous cafeteria budget ready!',
    tazunaNote: 'Iconic Turf/Dirt monster with effortless acceleration. Quietly sincere and deeply loyal once teamed up.',
    preferredPitchStyle: 'sincere',
    recommendedForBeginners: true,
    favoriteRecreation: 'restaurant',
    sourceNote: 'gametora-verified',
  },
  'orfevre': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'G', mile: 'C', medium: 'A', long: 'A', front: 'G', pace: 'C', late: 'A', end: 'A' },
    growthBonus: { speed: 10, stamina: 10, power: 10, guts: 0, wit: 0 },
    difficulty: 'exceptional',
    minBondRequired: 32,
    minReputationRequired: 48,
    recruitmentExpectation: 'Kneel to nothing half-hearted — prove you possess the spine to guide a sovereign.',
    tazunaNote: 'Tyrannical brilliance on Medium and Long Turf. Only the most steadfast Trainers earn her nod.',
    preferredPitchStyle: 'bold',
    favoriteRecreation: 'sightseeing',
    sourceNote: 'canon-derived',
  },
  'silence-suzuka': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'D', mile: 'A', medium: 'A', long: 'E', front: 'A', pace: 'C', late: 'G', end: 'G' },
    growthBonus: { speed: 20, stamina: 0, power: 0, guts: 10, wit: 0 },
    difficulty: 'moderate',
    minBondRequired: 6,
    minReputationRequired: 10,
    recruitmentExpectation: 'Let her chase the front horizon without caging her stride.',
    tazunaNote: 'Unrivaled Front-Runner speed. Give her clear air and watch her disappear down the backstretch.',
    preferredPitchStyle: 'gentle',
    recommendedForBeginners: true,
    favoriteRecreation: 'sightseeing',
    sourceNote: 'gametora-verified',
  },
  'special-week': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'F', mile: 'C', medium: 'A', long: 'A', front: 'G', pace: 'A', late: 'A', end: 'C' },
    growthBonus: { speed: 0, stamina: 20, power: 0, guts: 0, wit: 10 },
    difficulty: 'approachable',
    minBondRequired: 0,
    minReputationRequired: 0,
    recruitmentExpectation: 'Support her heartfelt dream to become the #1 Umamusume in Japan!',
    tazunaNote: 'Balanced, hardworking, and deeply inspiring. One of my top recommendations for a first partnership.',
    preferredPitchStyle: 'sincere',
    recommendedForBeginners: true,
    favoriteRecreation: 'restaurant',
    sourceNote: 'gametora-verified',
  },
  'symboli-rudolf': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'E', mile: 'C', medium: 'A', long: 'A', front: 'B', pace: 'A', late: 'A', end: 'C' },
    growthBonus: { speed: 0, stamina: 20, power: 0, guts: 10, wit: 0 },
    difficulty: 'exceptional',
    minBondRequired: 26,
    minReputationRequired: 40,
    recruitmentExpectation: 'Show both strategic foresight and genuine character — the Emperor judges integrity above flash.',
    tazunaNote: 'Unparalleled Triple Crown dignity. A rewarding partnership once you earn her complete trust.',
    preferredPitchStyle: 'analytical',
    favoriteRecreation: 'shrine',
    sourceNote: 'gametora-verified',
  },
  'tm-opera-o': {
    aptitudes: { turf: 'A', dirt: 'E', sprint: 'G', mile: 'E', medium: 'A', long: 'A', front: 'G', pace: 'A', late: 'A', end: 'G' },
    growthBonus: { speed: 0, stamina: 20, power: 0, guts: 0, wit: 10 },
    difficulty: 'selective',
    minBondRequired: 10,
    minReputationRequired: 15,
    recruitmentExpectation: 'Embrace her theatrical grandiosity — the Overlord demands a co-star worthy of the stage!',
    tazunaNote: 'Magnificent stayer whose flair conceals relentless preparation. Respond with equal conviction.',
    preferredPitchStyle: 'bold',
    favoriteRecreation: 'sightseeing',
    sourceNote: 'gametora-verified',
  },
  'tokai-teio': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'F', mile: 'E', medium: 'A', long: 'B', front: 'D', pace: 'A', late: 'C', end: 'E' },
    growthBonus: { speed: 20, stamina: 10, power: 0, guts: 0, wit: 0 },
    difficulty: 'approachable',
    minBondRequired: 0,
    minReputationRequired: 5,
    recruitmentExpectation: 'Believe in her bright dream and stay by her side through every comeback.',
    tazunaNote: 'Joyful, agile Medium specialist with boundless bounce and championship ambitions.',
    preferredPitchStyle: 'sincere',
    recommendedForBeginners: true,
    favoriteRecreation: 'arcade',
    sourceNote: 'gametora-verified',
  },
  'vodka': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'F', mile: 'A', medium: 'A', long: 'F', front: 'C', pace: 'B', late: 'A', end: 'F' },
    growthBonus: { speed: 10, stamina: 0, power: 20, guts: 0, wit: 0 },
    difficulty: 'approachable',
    minBondRequired: 2,
    minReputationRequired: 0,
    recruitmentExpectation: 'Match her cool, fearless swagger and never underestimate her kick on the straight.',
    tazunaNote: 'Explosive Power-driven Mile/Medium racer with a pure heart underneath the tough talk.',
    preferredPitchStyle: 'bold',
    recommendedForBeginners: true,
    favoriteRecreation: 'shopping',
    sourceNote: 'gametora-verified',
  },
};

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function stripSafeguardingFromRecruitmentText(raw: string): string {
  const parts = raw
    .replace(/\.+$/, '')
    .split(',')
    .map((s) => s.trim())
    .filter(
      (part) =>
        part.length > 0 &&
        !/\b(inappropriate|suggestive|creepy|sleazy|sexual|explicit|propositions?)\b/i.test(part)
    );
  if (parts.length === 0) {
    return 'Pushing too hard before earning trust or ignoring her personal pace.';
  }
  const cleaned = parts.join(', ');
  return cleaned.endsWith('.') ? cleaned : `${cleaned}.`;
}

function buildSynthesizedProfile(char: UmamusumeCharacter): TraineeProfileData {
  const tagsLower = char.tags.join(' ').toLowerCase();
  const persLower = char.personality.toLowerCase();
  const bioLower = char.bio.toLowerCase();
  const h = hashSeed(char.id);

  const isDirtSpecialist =
    char.era === 'Dirt & Sprint' && /dirt|sand|mud|opi|oi|nar/.test(`${tagsLower} ${bioLower}`);
  const isSprinter = /sprint|short|speed/.test(`${tagsLower} ${bioLower}`);
  const isStayer = /stayer|long|kikuka|tenno|endurance/.test(`${tagsLower} ${bioLower}`);
  const isDual = /turf.*dirt|dirt.*turf|both/.test(`${tagsLower} ${bioLower}`);

  const aptitudes: TraineeAptitudes = {
    ...DEFAULT_A_TURF_MEDIUM,
    turf: isDirtSpecialist && !isDual ? 'D' : 'A',
    dirt: isDirtSpecialist || isDual ? 'A' : h % 6 === 0 ? 'D' : 'G',
    sprint: isSprinter ? 'A' : 'E',
    mile: isSprinter ? 'B' : 'A',
    medium: isSprinter ? 'E' : 'A',
    long: isStayer ? 'A' : isSprinter ? 'G' : 'B',
    front: char.runningStyle === 'Front' ? 'A' : 'D',
    pace: char.runningStyle === 'Pace' ? 'A' : 'C',
    late: char.runningStyle === 'Late' ? 'A' : 'C',
    end: char.runningStyle === 'End' ? 'A' : 'E',
  };

  const primaryStat: TrainingStatKey =
    char.runningStyle === 'Front'
      ? 'speed'
      : char.runningStyle === 'Pace'
        ? 'power'
        : char.runningStyle === 'Late'
          ? 'stamina'
          : 'guts';
  const secondaryStat: TrainingStatKey = h % 2 === 0 ? 'wit' : isStayer ? 'stamina' : 'speed';
  const growthBonus: Record<TrainingStatKey, number> = {
    speed: 0,
    stamina: 0,
    power: 0,
    guts: 0,
    wit: 0,
  };
  growthBonus[primaryStat] += 20;
  growthBonus[secondaryStat] += 10;

  let difficulty: RecruitmentDifficulty = 'moderate';
  let minBondRequired = 6;
  let minReputationRequired = 10;
  if (/aloof|icy|perfection|emperor|sovereign|tyrant|legend|prodigy|dominant|overwhelming/.test(persLower)) {
    difficulty = 'demanding';
    minBondRequired = 18;
    minReputationRequired = 28;
  } else if (/guarded|tsundere|shy|reserved|proud|strict|cool|skeptic/.test(persLower)) {
    difficulty = 'selective';
    minBondRequired = 12;
    minReputationRequired = 18;
  } else if (/cheerful|friendly|warm|bright|sunshine|eager|wholesome|earnest|bubbly|gentle/.test(persLower)) {
    difficulty = 'approachable';
    minBondRequired = 0;
    minReputationRequired = 0;
  }

  const preferredPitchStyle: TraineeProfileData['preferredPitchStyle'] =
    /analytical|sharp|methodical|strateg|schedule|glasses/.test(persLower)
      ? 'analytical'
      : /shy|gentle|quiet|soft|timid/.test(persLower)
        ? 'gentle'
        : /bold|fiery|loud|swagger|hero|rival/.test(persLower)
          ? 'bold'
          : /proud|ambiti|perfection|emperor|ace|queen/.test(persLower)
            ? 'ambitious'
            : 'sincere';

  const favPool = ['shopping', 'restaurant', 'arcade', 'sightseeing', 'shrine', 'crane-game'];
  const favoriteRecreation = favPool[h % favPool.length];

  const surfaceLabel: string =
    aptitudes.dirt === 'A' && aptitudes.turf === 'A'
      ? 'Turf & Dirt'
      : aptitudes.dirt === 'A'
        ? 'Dirt'
        : 'Turf';
  const distLabels: string[] = [];
  if (aptitudes.sprint === 'A') distLabels.push('Sprint');
  if (aptitudes.mile === 'A') distLabels.push('Mile');
  if (aptitudes.medium === 'A') distLabels.push('Medium');
  if (aptitudes.long === 'A') distLabels.push('Long');

  const override = VERIFIED_PROFILE_OVERRIDES[char.id];
  const relProfile = CHARACTER_RELATIONSHIP_PROFILE_BY_ID[char.id];
  const resolvedDifficulty = override?.difficulty || difficulty;
  const resolvedMinBond = override?.minBondRequired ?? minBondRequired;
  const resolvedMinRep = override?.minReputationRequired ?? minReputationRequired;
  const resolvedPitchStyle = override?.preferredPitchStyle || preferredPitchStyle;

  const acceptTriggers =
    override?.acceptTriggers ||
    (relProfile
      ? `${relProfile.preferredInteractions}`
      : `Match ${char.name}’s ${resolvedPitchStyle} outlook and respect her ${char.runningStyle} rhythm.`);
  const refusalTriggers =
    override?.refusalTriggers ||
    (relProfile
      ? stripSafeguardingFromRecruitmentText(relProfile.dislikedInteractions)
      : `Pushing too hard before earning trust or ignoring her personal pace.`);
  const trainerShouldDemonstrate =
    override?.trainerShouldDemonstrate ||
    (relProfile
      ? `${relProfile.admirationAndRespectTriggers}`
      : `Steady follow-through, clear planning, and genuine care for her conditioning.`);
  const tierRationale =
    override?.tierRationale ||
    (resolvedDifficulty === 'exceptional'
      ? `Exceptional: ${char.name} maintains uncompromising trust and standing standards (${resolvedMinBond}+ Bond, ${resolvedMinRep}+ Rep).`
      : resolvedDifficulty === 'demanding'
        ? `Demanding: ${char.name} tests reliability and compatibility closely before committing (${resolvedMinBond}+ Bond, ${resolvedMinRep}+ Rep).`
        : resolvedDifficulty === 'selective'
          ? `Selective: ${char.name} warms selectively and values proven respect over quick pitches.`
          : resolvedDifficulty === 'moderate'
            ? `Moderate: ${char.name} welcomes sincere preparation and clear communication.`
            : `Approachable: ${char.name} is open to beginning a partnership with a respectful, dedicated Trainer.`);

  return {
    charId: char.id,
    name: char.name,
    aptitudes: override?.aptitudes || aptitudes,
    growthBonus: override?.growthBonus || growthBonus,
    baseStats: override?.baseStats || {
      speed: 92 + (h % 20),
      stamina: 90 + ((h >> 3) % 20),
      power: 90 + ((h >> 5) % 20),
      guts: 88 + ((h >> 7) % 18),
      wit: 90 + ((h >> 9) % 20),
    },
    difficulty: resolvedDifficulty,
    minBondRequired: resolvedMinBond,
    minReputationRequired: resolvedMinRep,
    recruitmentExpectation:
      override?.recruitmentExpectation ||
      (relProfile
        ? `${relProfile.trustTendency} To earn her trust, lean into ${resolvedPitchStyle} communication and show ${relProfile.admirationAndRespectTriggers.toLowerCase()}`
        : `Demonstrate ${resolvedPitchStyle} commitment aligned with ${char.name}’s ${char.runningStyle} racing philosophy.`),
    acceptTriggers,
    refusalTriggers,
    trainerShouldDemonstrate,
    tierRationale,
    tazunaNote:
      override?.tazunaNote ||
      (relProfile
        ? `${char.name} is a ${char.runningStyle} contender on ${surfaceLabel} (${distLabels.join('/') || 'Medium'}). ${relProfile.socialPreferences} ${relProfile.communicationStyle}`
        : `${char.name} runs best as a ${char.runningStyle} contender on ${surfaceLabel} (${distLabels.join('/') || 'Medium'}). ${char.catchphrase}`),
    preferredPitchStyle: resolvedPitchStyle,
    favoriteRecreation: override?.favoriteRecreation || favoriteRecreation,
    recommendedForBeginners:
      override?.recommendedForBeginners ?? (resolvedDifficulty === 'approachable'),
    sourceNote: override?.sourceNote || 'canon-derived',
  };
}

/**
 * Strictly alphabetically ordered (A–Z) array of ALL recruitable Umamusume trainee profiles.
 * Excludes every NPC/staff character cleanly.
 */
export const TRAINEE_PROFILES_LIST: TraineeProfileData[] = UMAMUSUME_CHARACTERS.filter(
  isRecruitableUma
)
  .map(buildSynthesizedProfile)
  .sort((a, b) => a.name.localeCompare(b.name));

export const TRAINEE_PROFILE_BY_ID: Record<string, TraineeProfileData> = Object.fromEntries(
  TRAINEE_PROFILES_LIST.map((p) => [p.charId, p])
);

/**
 * Deterministic-yet-rotating shuffled helper (keeps underlying A–Z registries untouched!).
 */
function seededOrder<T extends { charId: string }>(items: T[], seed: number): T[] {
  return [...items]
    .map((item) => ({
      item,
      score: hashSeed(`${item.charId}:${seed}`),
    }))
    .sort((a, b) => a.score - b.score)
    .map((x) => x.item);
}

/**
 * Dynamic, progression-aware Tazuna Hayakawa recommendations (Phase 7).
 * - Excludes already-recruited trainees & all NPCs/staff.
 * - Avoids routinely recommending Exceptional/Demanding stars to rookie Trainers.
 * - Varies smoothly across seeds/refreshes instead of returning a fixed static list.
 */
export function getDynamicTazunaRecommendations(params: {
  recruitedIds?: Iterable<string>;
  reputation?: number;
  seed?: number;
  count?: number;
  excludeIds?: Iterable<string>;
} = {}): TraineeProfileData[] {
  const recruitedSet = new Set(params.recruitedIds || []);
  const excludeSet = new Set(params.excludeIds || []);
  const rep = Number.isFinite(params.reputation) ? Number(params.reputation) : 0;
  const count = Math.max(1, Math.min(10, Math.floor(params.count ?? 6)));
  const seed = Number.isFinite(params.seed) ? Math.floor(Number(params.seed)) : Math.floor(Date.now() / 60_000);

  const eligible = TRAINEE_PROFILES_LIST.filter(
    (p) => !recruitedSet.has(p.charId) && !excludeSet.has(p.charId)
  );
  if (eligible.length <= count) return eligible;

  const rookiePool = eligible.filter(
    (p) => p.difficulty === 'approachable' || p.difficulty === 'moderate'
  );
  const midPool = eligible.filter(
    (p) => p.difficulty === 'moderate' || p.difficulty === 'selective'
  );
  const advancedPool = eligible.filter(
    (p) => p.difficulty === 'selective' || p.difficulty === 'demanding'
  );
  const elitePool = eligible.filter((p) => p.difficulty === 'exceptional');

  const picks: TraineeProfileData[] = [];
  const used = new Set<string>();
  const addFrom = (pool: TraineeProfileData[], limit: number, salt: number) => {
    for (const p of seededOrder(pool, seed + salt)) {
      if (picks.length >= count || limit <= 0) break;
      if (used.has(p.charId)) continue;
      used.add(p.charId);
      picks.push(p);
      limit--;
    }
  };

  if (rep < 20) {
    // Rookie Trainer: welcoming approachable & moderate partners — zero routine Exceptional suggestions!
    addFrom(rookiePool, Math.max(4, count - 1), 11);
    addFrom(midPool, count - picks.length, 29);
  } else if (rep < 45) {
    // Developing Trainer: balanced mix of approachable/moderate/selective and a stretch demanding pick
    addFrom(midPool, Math.ceil(count * 0.5), 37);
    addFrom(rookiePool, Math.floor(count * 0.25), 53);
    addFrom(advancedPool, count - picks.length, 71);
  } else {
    // Established Trainer: selective, demanding, and occasional exceptional contenders
    addFrom(advancedPool, Math.ceil(count * 0.5), 89);
    addFrom(elitePool, 1, 103);
    addFrom(midPool, count - picks.length, 131);
  }

  // Top up gracefully if any tier was exhausted
  addFrom(eligible, count - picks.length, 157);
  return picks.slice(0, count);
}

/**
 * Rotating Scout pool selector (Phase 8).
 * - Excludes recruited trainees and NPCs/staff.
 * - Avoids showing the exact same list twice in a row against `previousPoolIds`.
 * - Keeps underlying `TRAINEE_PROFILES_LIST` strictly A–Z untouched.
 */
export function selectRotatingScoutPool(params: {
  recruitedIds?: Iterable<string>;
  reputation?: number;
  previousPoolIds?: string[];
  refreshCount?: number;
  size?: number;
} = {}): {
  pool: TraineeProfileData[];
  poolIds: string[];
  nextRefreshCount: number;
} {
  const recruitedSet = new Set(params.recruitedIds || []);
  const prevSet = new Set(params.previousPoolIds || []);
  const size = Math.max(3, Math.min(12, Math.floor(params.size ?? 6)));
  const nextRefreshCount = Math.max(1, Math.floor((params.refreshCount || 0) + 1));

  const unrecruited = TRAINEE_PROFILES_LIST.filter((p) => !recruitedSet.has(p.charId));
  if (unrecruited.length <= size) {
    return {
      pool: unrecruited,
      poolIds: unrecruited.map((p) => p.charId),
      nextRefreshCount,
    };
  }

  const baseSeed = nextRefreshCount * 97 + Math.floor(Number(params.reputation || 0) * 13);
  // First pass: prefer characters NOT in previousPoolIds so refreshes always feel genuinely new
  const freshPool = getDynamicTazunaRecommendations({
    recruitedIds: recruitedSet,
    reputation: params.reputation,
    seed: baseSeed,
    count: size,
    excludeIds: prevSet,
  });

  let finalPool = freshPool;
  if (finalPool.length < size) {
    const used = new Set(finalPool.map((p) => p.charId));
    for (const p of seededOrder(unrecruited, baseSeed + 211)) {
      if (finalPool.length >= size) break;
      if (!used.has(p.charId)) {
        finalPool.push(p);
        used.add(p.charId);
      }
    }
  }

  // Guarantee non-identical order/composition if enough candidates exist
  const finalIds = finalPool.map((p) => p.charId);
  if (
    prevSet.size > 0 &&
    finalIds.length === prevSet.size &&
    finalIds.every((id) => prevSet.has(id))
  ) {
    finalPool = seededOrder(unrecruited, baseSeed + 409).slice(0, size);
  }

  return {
    pool: finalPool,
    poolIds: finalPool.map((p) => p.charId),
    nextRefreshCount,
  };
}

/**
 * @deprecated Prefer `getDynamicTazunaRecommendations()` for live progression-aware recommendations.
 * Kept solely for backward compatibility with any external script references.
 */
export const TAZUNA_DEFAULT_RECOMMENDATIONS = [
  'special-week',
  'tokai-teio',
  'haru-urara',
  'agnes-digital',
  'ikuno-dictus',
  'daiwa-scarlet',
] as const;

export function getBestAptitudeLabel(rank: AptitudeRank): string {
  switch (rank) {
    case 'S':
      return 'Mastery (+5%)';
    case 'A':
      return 'Optimal (100%)';
    case 'B':
      return 'Solid';
    case 'C':
      return 'Fair';
    case 'D':
      return 'Weak';
    default:
      return 'Unsuited';
  }
}

export function getDifficultyBadgeColor(difficulty: RecruitmentDifficulty): string {
  switch (difficulty) {
    case 'approachable':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
    case 'moderate':
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25';
    case 'selective':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25';
    case 'demanding':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/25';
    case 'exceptional':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25';
  }
}
