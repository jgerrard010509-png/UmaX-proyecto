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
  'almond-eye': {
    aptitudes: { turf: 'A', dirt: 'G', sprint: 'E', mile: 'A', medium: 'A', long: 'B', front: 'C', pace: 'A', late: 'A', end: 'E' },
    growthBonus: { speed: 15, stamina: 0, power: 10, guts: 0, wit: 5 },
    difficulty: 'exceptional',
    minBondRequired: 28,
    minReputationRequired: 42,
    recruitmentExpectation: 'Present an unmistakable championship vision worthy of rewriting racing history.',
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
    difficulty: override?.difficulty || difficulty,
    minBondRequired: override?.minBondRequired ?? minBondRequired,
    minReputationRequired: override?.minReputationRequired ?? minReputationRequired,
    recruitmentExpectation:
      override?.recruitmentExpectation ||
      `Respect ${char.name}’s personality (${char.personality.split(',')[0].trim()}) and match her ${char.runningStyle} racing philosophy.`,
    tazunaNote:
      override?.tazunaNote ||
      `${char.name} runs best as a ${char.runningStyle} contender on ${surfaceLabel} (${distLabels.join('/') || 'Medium'}). ${char.catchphrase}`,
    preferredPitchStyle: override?.preferredPitchStyle || preferredPitchStyle,
    favoriteRecreation: override?.favoriteRecreation || favoriteRecreation,
    recommendedForBeginners:
      override?.recommendedForBeginners ?? (difficulty === 'approachable'),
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
