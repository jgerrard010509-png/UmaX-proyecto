/**
 * JRA / Twinkle Series Race Calendar Lorebook.
 *
 * Dedicated, chronologically ordered race database kept strictly separate from
 * `tracenAndRacecourses.ts` and `japaneseCalendar.ts`.
 *
 * Primary references:
 *   - GameTora Race Database: https://gametora.com/umamusume/races
 *   - Japan Racing Association (JRA): https://www.jra.go.jp/
 *   - Umamusume Wiki (lore context): https://umamusume.fandom.com/wiki/Category:Races
 *
 * Notes on accuracy:
 *   - `purseYen` always represents FIRST-PLACE (winner's) prize money, never total purse.
 *   - Unverified purses are explicitly marked `'Unavailable (varies by year)'` rather than guessed.
 *   - Real-world JRA weekend dates shift slightly each year, so weekday-floating races use
 *     `datePrecision: 'approximate'` and explain the typical scheduling window in `scheduleNotes`.
 */

import {
  buildHistoricalRaceContext,
  HISTORICAL_CAREER_RECORDS,
  HISTORICAL_G1_WINNERS,
  HISTORICAL_RIVALRIES,
  getHistoricalCareerByCharId,
  getHistoricalRivalriesForRace,
  getHistoricalWinnersForRace,
} from './historicalRaceRecords.js';

export {
  buildHistoricalRaceContext,
  HISTORICAL_CAREER_RECORDS,
  HISTORICAL_G1_WINNERS,
  HISTORICAL_RIVALRIES,
  getHistoricalCareerByCharId,
  getHistoricalRivalriesForRace,
  getHistoricalWinnersForRace,
};

export type RaceGrade = 'G1' | 'G2' | 'G3' | 'OP' | 'Pre-OP' | 'Debut';
export type RaceSurface = 'Turf' | 'Dirt';
export type RaceDatePrecision = 'exact' | 'approximate';

export interface RaceEvent {
  id: string;
  name: string;
  grade: RaceGrade;
  month: number; // 1..12
  day: number; // 1..31
  datePrecision: RaceDatePrecision;
  racetrack: string;
  surface: RaceSurface;
  distance: string;
  purseYen: string; // First-place prize money in JPY (or local display string for overseas races)
  loreContext: string; // Concise one-sentence lore/prestige summary
  scheduleNotes?: string;
  hashtag?: string;
  sourceRef?: string;
  // Update A — International & Grade metadata (optional for full backward compatibility)
  country?: string; // Defaults to 'Japan'
  region?: 'domestic' | 'international';
  purseDisplay?: string;
  courseNotes?: string;
  isFestival?: boolean;
  prestigeTier?: 'standard' | 'major' | 'flagship';
  // Update C — Global Calendar metadata & aliases
  distanceMeters?: number;
  distanceCategory?: 'Sprint' | 'Mile' | 'Medium' | 'Long';
  ageEligibility?: string;
  sexRestriction?: 'Open' | 'Fillies' | 'Fillies & Mares';
  gradeSystem?: 'JRA' | 'Group' | 'US-Graded';
  aliases?: string[];
}

/**
 * GameTora-inspired race grade badge classes:
 *   OP     -> Yellow
 *   G3     -> Green
 *   G2     -> Pink / Red
 *   G1     -> Blue
 *   Pre-OP -> Slate (non-graded)
 *   Debut  -> Indigo (non-graded)
 */
export function getRaceGradeBadgeClass(grade: string): string {
  switch (grade) {
    case 'G1':
    case 'Grade 1':
      return 'border-sky-500/60 bg-sky-500/20 text-sky-800 dark:text-sky-200';
    case 'G2':
    case 'Grade 2':
      return 'border-rose-500/60 bg-rose-500/20 text-rose-800 dark:text-rose-200';
    case 'G3':
    case 'Grade 3':
      return 'border-emerald-500/60 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200';
    case 'OP':
      return 'border-amber-500/60 bg-amber-400/25 text-amber-900 dark:text-amber-200';
    case 'Pre-OP':
      return 'border-slate-500/50 bg-slate-500/15 text-slate-700 dark:text-slate-300';
    case 'Debut':
      return 'border-indigo-500/50 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200';
    default:
      return 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-muted)]';
  }
}

export function getRaceGradeLabel(grade: string, country?: string): string {
  if (country === 'United States') {
    if (grade === 'G1') return 'Grade 1';
    if (grade === 'G2') return 'Grade 2';
    if (grade === 'G3') return 'Grade 3';
  }
  switch (grade) {
    case 'Debut':
      return 'DEBUT';
    case 'Pre-OP':
      return 'PRE-OP';
    default:
      return grade;
  }
}

export function parseRaceDistanceMeters(distance: string): number {
  const num = Number.parseInt(String(distance || '').replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(num) && num > 0 ? num : 1600;
}

export function getRaceDistanceCategory(
  distanceOrMeters: string | number
): 'Sprint' | 'Mile' | 'Medium' | 'Long' {
  const meters = typeof distanceOrMeters === 'number'
    ? distanceOrMeters
    : parseRaceDistanceMeters(distanceOrMeters);
  if (meters < 1500) return 'Sprint';
  if (meters < 1900) return 'Mile';
  if (meters < 2500) return 'Medium';
  return 'Long';
}

export const RACE_ID_ALIASES: Record<string, string> = {
  'japanese-derby': 'tokyo-yushun',
  'japanese-oaks': 'yushun-himba',
  'qe2-cup': 'queen-elizabeth-ii-cup',
  'qeii-cup': 'queen-elizabeth-ii-cup',
  'hk-qe2-cup': 'hk-qeii-cup',
  'arc': 'prix-arc-de-triomphe',
  'prix-de-larc-de-triomphe': 'prix-arc-de-triomphe',
  'tenno-sho-aut': 'tenno-sho-autumn',
  'tenno-sho-spr': 'tenno-sho-spring',
  'breeders-cup-fm-turf': 'breeders-cup-filly-mare-turf',
  'kyoto-queen-elizabeth-ii-cup': 'queen-elizabeth-ii-cup',
  'daily-hai-queen-cup': 'queen-cup',
  'sankei-sho-all-comers': 'all-comers',
  'tokinominoru-kinen': 'kyodo-news-hai',
  'deep-impact-kinen': 'yayoi-sho',
  'l-ormarins-kings-plate': 'lormarins-kings-plate',
  'prince-of-waless-stakes': 'prince-of-wales-stakes',
};

export function resolveCanonicalRaceId(raceId: string): string {
  const trimmed = String(raceId || '').trim();
  if (!trimmed) return '';
  return RACE_ID_ALIASES[trimmed] || RACE_ID_ALIASES[trimmed.toLowerCase()] || trimmed;
}

/**
 * Initial validated January anchor races (explicitly verified first against
 * GameTora & JRA 2025/2026 schedules before expanding Q1–Q4).
 */
export const JANUARY_ANCHOR_RACE_IDS = [
  'nakayama-kimpai',
  'nikkei-shinshun-hai',
  'american-jcc',
] as const;

export const JRA_RACE_CALENDAR: RaceEvent[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // Q1 — JANUARY TO MARCH
  // ═══════════════════════════════════════════════════════════════════════════

  // --- January ---
  {
    id: 'nakayama-kimpai',
    name: 'Nakayama Kimpai',
    grade: 'G3',
    month: 1,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥43,000,000',
    loreContext: 'Traditional New Year eastern opening handicap where older middle-distance contenders test their winter form over Nakayama’s steep hill.',
    scheduleNotes: 'JRA opening weekend (typically Jan 4–5); Senior Class Early January in Umamusume.',
    hashtag: 'NakayamaKimpai',
    sourceRef: 'JRA / GameTora (Nakayama 2000m Turf Right)',
  },
  {
    id: 'kyoto-kimpai',
    name: 'Kyoto Kimpai',
    grade: 'G3',
    month: 1,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥43,000,000',
    loreContext: 'Companion New Year western opening mile handicap setting the tone for the spring mile division.',
    scheduleNotes: 'Held same opening day as Nakayama Kimpai (Chukyo rotation in renovation years).',
    hashtag: 'KyotoKimpai',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'junior-cup',
    name: 'Junior Cup',
    grade: 'OP',
    month: 1,
    day: 6,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1600m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Early-January open-class mile fixture giving newly turned three-year-olds a springboard toward graded Classic preps.',
    scheduleNotes: 'JRA listed/open-class New Year fixture.',
    hashtag: 'JuniorCup',
    sourceRef: 'JRA',
  },
  {
    id: 'fairy-stakes',
    name: 'Fairy Stakes',
    grade: 'G3',
    month: 1,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥38,000,000',
    loreContext: 'Early-season mile showdown for three-year-old fillies aiming to punch an early ticket toward the Oka Sho.',
    scheduleNotes: 'Mid-January (around 2nd weekend of January).',
    hashtag: 'FairyStakes',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'shinzan-kinen',
    name: 'Shinzan Kinen',
    grade: 'G3',
    month: 1,
    day: 13,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥41,000,000',
    loreContext: 'Storied three-year-old mile named after Japan’s first post-war Triple Crown legend, often unveiling breakout Classic stars.',
    scheduleNotes: 'Mid-January (sometimes rotated to Chukyo depending on JRA track maintenance).',
    hashtag: 'ShinzanKinen',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'nikkei-shinshun-hai',
    name: 'Nikkei Shinshun Hai',
    grade: 'G2',
    month: 1,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥57,000,000',
    loreContext: 'Key winter staying handicap in western Japan where rising middle-distance runners face battle-tested veterans.',
    scheduleNotes: 'JRA mid-January (2400m at Kyoto; 2200m when hosted at Chukyo). Listed Senior Early January in GameTora.',
    hashtag: 'NikkeiShinshunHai',
    sourceRef: 'JRA / GameTora (Kyoto 2400m Turf Right)',
  },
  {
    id: 'keisei-hai',
    name: 'Keisei Hai',
    grade: 'G3',
    month: 1,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥41,000,000',
    loreContext: 'Run over the exact same 2000m Nakayama turf circuit as the Satsuki Sho, making it a prized early Classic reconnaissance test.',
    scheduleNotes: 'Mid-to-late January.',
    hashtag: 'KeiseiHai',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'american-jcc',
    name: 'American JCC',
    grade: 'G2',
    month: 1,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥62,000,000',
    loreContext: 'Prestigious late-January Nakayama outer-turf test celebrated for rewarding gritty stamina before the spring G1 campaign.',
    scheduleNotes: 'Late January (typically 4th Sunday of January); Senior Class Late January in GameTora.',
    hashtag: 'AJCC',
    sourceRef: 'JRA / GameTora (Nakayama 2200m Turf Right)',
  },

  // --- February ---
  {
    id: 'negishi-stakes',
    name: 'Negishi Stakes',
    grade: 'G3',
    month: 2,
    day: 2,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Dirt',
    distance: '1400m',
    purseYen: '¥40,000,000',
    loreContext: 'Sharp Tokyo dirt sprint-mile prep awarding a berth to the February Stakes for explosive late closers.',
    scheduleNotes: 'Early February.',
    hashtag: 'NegishiStakes',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'silk-road-stakes',
    name: 'Silk Road Stakes',
    grade: 'G3',
    month: 2,
    day: 2,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥41,000,000',
    loreContext: 'Winter turf sprint handicap setting the pecking order for contenders eyeing the Takamatsunomiya Kinen.',
    scheduleNotes: 'Early February.',
    hashtag: 'SilkRoadStakes',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'tokyo-shimbun-hai',
    name: 'Tokyo Shimbun Hai',
    grade: 'G3',
    month: 2,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥41,000,000',
    loreContext: 'Fast Tokyo mile showcasing true top-end speed down the long 525m home stretch ahead of spring G1 miles.',
    scheduleNotes: 'Early-to-mid February.',
    hashtag: 'TokyoShimbunHai',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'kisaragi-sho',
    name: 'Kisaragi Sho',
    grade: 'G3',
    month: 2,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥41,000,000',
    loreContext: 'Mid-winter three-year-old stepping stone where ambitious Classic prospects sharpen tactical turn of foot.',
    scheduleNotes: 'Early-to-mid February.',
    hashtag: 'KisaragiSho',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'queen-cup',
    name: 'Daily Hai Queen Cup',
    grade: 'G3',
    month: 2,
    day: 15,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥38,000,000',
    loreContext: 'Premier eastern Tokyo mile for three-year-old fillies measuring raw acceleration against future Triple Tiara rivals.',
    scheduleNotes: 'Mid-February (Saturday before Kyodo News Hai).',
    hashtag: 'QueenCup',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'kyodo-news-hai',
    name: 'Kyodo News Hai',
    grade: 'G3',
    month: 2,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥41,000,000',
    loreContext: 'Renowned Tokyo Classic gateway (Tokinominoru Kinen) that regularly crowns future Japanese Derby champions.',
    scheduleNotes: 'Mid-February.',
    hashtag: 'KyodoNewsHai',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'february-stakes',
    name: 'February Stakes',
    grade: 'G1',
    month: 2,
    day: 23,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Dirt',
    distance: '1600m',
    purseYen: '¥150,000,000',
    loreContext: 'Japan’s opening Grade 1 of the year, uniting turf-to-dirt converts and pure sand powerhouses over Tokyo’s demanding dirt mile.',
    scheduleNotes: 'Late February (typically 3rd or 4th Sunday of February). 2026 winner purse increased to ¥150M.',
    hashtag: 'FebruaryStakes',
    sourceRef: 'JRA (2026) / GameTora',
  },

  // --- March ---
  {
    id: 'tulip-sho',
    name: 'Tulip Sho',
    grade: 'G2',
    month: 3,
    day: 2,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥52,000,000',
    loreContext: 'Headline Oka Sho trial staged over the exact Hanshin mile where the year’s top fillies duel for spring favoritism.',
    scheduleNotes: 'Early March.',
    hashtag: 'TulipSho',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'yayoi-sho',
    name: 'Yayoi Sho',
    grade: 'G2',
    month: 3,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥54,000,000',
    loreContext: 'The premier Satsuki Sho trial over Nakayama’s 2000m course, officially honoring legendary champion Deep Impact.',
    scheduleNotes: 'Early-to-mid March.',
    hashtag: 'YayoiSho',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'fillies-revue',
    name: "Fillies' Revue",
    grade: 'G2',
    month: 3,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥52,000,000',
    loreContext: 'Fast-paced western Oka Sho trial demanding crisp cornering speed and stamina over Hanshin’s inner 1400m.',
    scheduleNotes: 'Early-to-mid March.',
    hashtag: 'FilliesRevue',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'spring-stakes',
    name: 'Spring Stakes',
    grade: 'G2',
    month: 3,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥54,000,000',
    loreContext: 'High-stakes eastern trial offering three automatic berths to the Satsuki Sho over Nakayama’s tight turns.',
    scheduleNotes: 'Mid-March.',
    hashtag: 'SpringStakes',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'hanshin-daishoten',
    name: 'Hanshin Daishoten',
    grade: 'G2',
    month: 3,
    day: 23,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '3000m',
    purseYen: '¥67,000,000',
    loreContext: 'Marathon 3000m test serving as western Japan’s definitive dress rehearsal for the Tenno Sho (Spring).',
    scheduleNotes: 'Late March.',
    hashtag: 'HanshinDaishoten',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'nikkei-sho',
    name: 'Nikkei Sho',
    grade: 'G2',
    month: 3,
    day: 29,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2500m',
    purseYen: '¥67,000,000',
    loreContext: 'Staged over the iconic Arima Kinen 2500m layout, rewarding tough stayers targeting the spring shield.',
    scheduleNotes: 'Late March.',
    hashtag: 'NikkeiSho',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'takamatsunomiya-kinen',
    name: 'Takamatsunomiya Kinen',
    grade: 'G1',
    month: 3,
    day: 30,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥170,000,000',
    loreContext: 'Japan’s spring sprint championship where pure bursts of acceleration clash up Chukyo’s punishing final hill.',
    scheduleNotes: 'Late March (typically last Sunday of March).',
    hashtag: 'TakamatsunomiyaKinen',
    sourceRef: 'JRA (2026) / GameTora',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Q2 — APRIL TO JUNE
  // ═══════════════════════════════════════════════════════════════════════════

  // --- April ---
  {
    id: 'osaka-hai',
    name: 'Osaka Hai',
    grade: 'G1',
    month: 4,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥300,000,000',
    loreContext: 'Opening leg of the Senior Spring Triple Crown where middle-distance aces battle over Hanshin’s demanding 2000m.',
    scheduleNotes: 'Late March or first Sunday of April (April 5 in 2026).',
    hashtag: 'OsakaHai',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'oka-sho',
    name: 'Oka Sho',
    grade: 'G1',
    month: 4,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥140,000,000',
    loreContext: 'First jewel of the Triple Tiara run beneath blooming cherry blossoms over Hanshin’s outer mile.',
    scheduleNotes: 'Second Sunday of April (April 12 in 2026).',
    hashtag: 'OkaSho',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'satsuki-sho',
    name: 'Satsuki Sho',
    grade: 'G1',
    month: 4,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥200,000,000',
    loreContext: 'First crown of the Classic Triple Crown traditionally said to be won by the fastest runner of her generation.',
    scheduleNotes: 'Mid-April Sunday (April 19 in 2026).',
    hashtag: 'SatsukiSho',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'aoba-sho',
    name: 'Aoba Sho',
    grade: 'G2',
    month: 4,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥54,000,000',
    loreContext: 'Tokyo 2400m trial giving late-blooming Classic challengers a direct shot at the Japanese Derby.',
    scheduleNotes: 'Late April (purse historically ¥54M–¥57M depending on year).',
    hashtag: 'AobaSho',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'sweetpea-stakes',
    name: 'Sweetpea Stakes',
    grade: 'OP',
    month: 4,
    day: 27,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Final Tokyo open-class Oaks qualifier for three-year-old fillies chasing the last ticket to the 2400m Classic.',
    scheduleNotes: 'Late April open/listed fixture.',
    hashtag: 'SweetpeaStakes',
    sourceRef: 'JRA',
  },

  // --- May ---
  {
    id: 'tenno-sho-spring',
    name: 'Tenno Sho (Spring)',
    grade: 'G1',
    month: 5,
    day: 3,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '3200m',
    purseYen: '¥300,000,000',
    loreContext: 'Japan’s revered 3200m staying marathon over Kyoto’s iconic Yodo slope, crowning the era’s supreme long-distance runner.',
    scheduleNotes: 'Golden Week Sunday (May 3 in 2026).',
    hashtag: 'TennoShoSpring',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'nhk-mile-cup',
    name: 'NHK Mile Cup',
    grade: 'G1',
    month: 5,
    day: 10,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥130,000,000',
    loreContext: 'Blistering three-year-old mile championship deciding the generation’s premier Tokyo Turf miler.',
    scheduleNotes: 'Early-to-mid May Sunday (May 10 in 2026).',
    hashtag: 'NHKMileCup',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'keio-hai-spring-cup',
    name: 'Keio Hai Spring Cup',
    grade: 'G2',
    month: 5,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥59,000,000',
    loreContext: 'Key Tokyo 1400m spring prep linking sharp sprinters and versatile milers on the road to the Yasuda Kinen.',
    scheduleNotes: 'Mid-May Saturday.',
    hashtag: 'KeioHaiSpringCup',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'victoria-mile',
    name: 'Victoria Mile',
    grade: 'G1',
    month: 5,
    day: 17,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥150,000,000',
    loreContext: 'Glamorous Tokyo mile championship spotlighting the fastest senior fillies and mares across Japan.',
    scheduleNotes: 'Mid-May Sunday (May 17 in 2026; 2026 winner purse increased to ¥150M).',
    hashtag: 'VictoriaMile',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'yushun-himba',
    name: 'Yushun Himba (Japanese Oaks)',
    grade: 'G1',
    month: 5,
    day: 24,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥150,000,000',
    loreContext: 'Second jewel of the Triple Tiara demanding poised stamina over Tokyo’s soaring 2400m Classic distance.',
    scheduleNotes: 'Late May Sunday (May 24 in 2026).',
    hashtag: 'JapaneseOaks',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'tokyo-yushun',
    name: 'Tokyo Yushun (Japanese Derby)',
    grade: 'G1',
    month: 5,
    day: 31,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥300,000,000',
    loreContext: 'The most coveted dream in Japanese racing, celebrated as the crown won by the luckiest and most brilliant Classic contender.',
    scheduleNotes: 'Final Sunday of May (May 31 in 2026).',
    hashtag: 'JapaneseDerby',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'meguro-kinen',
    name: 'Meguro Kinen',
    grade: 'G2',
    month: 5,
    day: 31,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2500m',
    purseYen: '¥57,000,000',
    loreContext: 'Traditional post-Derby staying handicap closing out Tokyo’s glorious Derby Sunday card.',
    scheduleNotes: 'Held same day as Tokyo Yushun.',
    hashtag: 'MeguroKinen',
    sourceRef: 'JRA / GameTora',
  },

  // --- June ---
  {
    id: 'yasuda-kinen',
    name: 'Yasuda Kinen',
    grade: 'G1',
    month: 6,
    day: 7,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥180,000,000',
    loreContext: 'Japan’s definitive open-age spring turf mile showdown testing raw finishing speed against international invaders.',
    scheduleNotes: 'First Sunday of June (June 7 in 2026).',
    hashtag: 'YasudaKinen',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'naruo-kinen',
    name: 'Naruo Kinen',
    grade: 'G3',
    month: 6,
    day: 7,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '2000m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Crisp early-June Hanshin middle-distance gauge frequently serving as a stepping stone to summer G3 honors.',
    scheduleNotes: 'Early June.',
    hashtag: 'NaruoKinen',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'takarazuka-kinen',
    name: 'Takarazuka Kinen',
    grade: 'G1',
    month: 6,
    day: 14,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥300,000,000',
    loreContext: 'The fan-voted Spring Grand Prix closing out the first half of the year with dream matchups over Hanshin’s 2200m turf.',
    scheduleNotes: 'Mid-to-late June Sunday (June 14 in 2026).',
    hashtag: 'TakarazukaKinen',
    sourceRef: 'JRA (2026) / GameTora',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Q3 — JULY TO SEPTEMBER
  // ═══════════════════════════════════════════════════════════════════════════

  // --- July ---
  {
    id: 'tanabata-sho',
    name: 'Tanabata Sho',
    grade: 'G3',
    month: 7,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Fukushima',
    surface: 'Turf',
    distance: '2000m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Midsummer Fukushima 2000m handicap brightening the local festival circuit with wide-open tactical surprises.',
    scheduleNotes: 'Early-to-mid July.',
    hashtag: 'TanabataSho',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'hakodate-nisai-stakes',
    name: 'Hakodate Nisai Stakes',
    grade: 'G3',
    month: 7,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Hakodate',
    surface: 'Turf',
    distance: '1200m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'The opening juvenile graded sprint of Japan’s cool Hokkaido summer swing.',
    scheduleNotes: 'Mid-July.',
    hashtag: 'HakodateNisai',
    sourceRef: 'JRA',
  },
  {
    id: 'queen-stakes',
    name: 'Queen Stakes',
    grade: 'G3',
    month: 7,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Sapporo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Northern summer showcase over Sapporo’s tight turf oval for seasoned fillies and mares.',
    scheduleNotes: 'Late July.',
    hashtag: 'QueenStakes',
    sourceRef: 'JRA / GameTora',
  },

  // --- August ---
  {
    id: 'sekiya-kinen',
    name: 'Sekiya Kinen',
    grade: 'G3',
    month: 8,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Niigata',
    surface: 'Turf',
    distance: '1600m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Summer mile test down Niigata’s sweeping outer straight favoring blistering closing kicks.',
    scheduleNotes: 'Early-to-mid August.',
    hashtag: 'SekiyaKinen',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'sapporo-kinen',
    name: 'Sapporo Kinen',
    grade: 'G2',
    month: 8,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Sapporo',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥70,000,000',
    loreContext: 'Crown jewel of the summer circuit — often dubbed a "super G2" for regularly attracting G1 champions to northern Japan.',
    scheduleNotes: 'Mid-August Sunday.',
    hashtag: 'SapporoKinen',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'niigata-nisai-stakes',
    name: 'Niigata Nisai Stakes',
    grade: 'G3',
    month: 8,
    day: 23,
    datePrecision: 'approximate',
    racetrack: 'Niigata',
    surface: 'Turf',
    distance: '1600m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'August juvenile mile testing promising newcomers down Niigata’s vast 659m straight.',
    scheduleNotes: 'Late August.',
    hashtag: 'NiigataNisai',
    sourceRef: 'JRA',
  },

  // --- September ---
  {
    id: 'rose-stakes',
    name: 'Rose Stakes',
    grade: 'G2',
    month: 9,
    day: 13,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥52,000,000',
    loreContext: 'Primary Shuka Sho trial reuniting spring Triple Tiara rivals at the dawn of the autumn season.',
    scheduleNotes: 'Mid-September (rotated between Hanshin 1800m and Chukyo 2000m depending on year).',
    hashtag: 'RoseStakes',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'all-comers',
    name: 'Sankei Sho All Comers',
    grade: 'G2',
    month: 9,
    day: 20,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥67,000,000',
    loreContext: 'Open autumn launching pad at Nakayama where returning stars shake off summer rest ahead of the Tenno Sho.',
    scheduleNotes: 'Late September.',
    hashtag: 'AllComers',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'st-lite-kinen',
    name: 'St. Lite Kinen',
    grade: 'G2',
    month: 9,
    day: 21,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥54,000,000',
    loreContext: 'Eastern Kikuka Sho trial named after Japan’s first Triple Crown winner, testing stamina over Nakayama’s rolling turns.',
    scheduleNotes: 'Mid-to-late September (Respect for the Aged Day weekend).',
    hashtag: 'StLiteKinen',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'kobe-shimbun-hai',
    name: 'Kobe Shimbun Hai',
    grade: 'G2',
    month: 9,
    day: 27,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥54,000,000',
    loreContext: 'Western Japan’s authoritative Kikuka Sho trial separating true 3000m stayers from fading spring sprinters.',
    scheduleNotes: 'Late September (Hanshin 2400m standard; Chukyo 2200m during maintenance).',
    hashtag: 'KobeShimbunHai',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'sprinters-stakes',
    name: 'Sprinters Stakes',
    grade: 'G1',
    month: 9,
    day: 27,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥170,000,000',
    loreContext: 'Autumn’s thunderous opening G1 crowning Japan’s fastest turf sprinter over Nakayama’s breathless 1200m dash.',
    scheduleNotes: 'Final Sunday of September (or first Sunday of October depending on year).',
    hashtag: 'SprintersStakes',
    sourceRef: 'JRA (2026) / GameTora',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Q4 — OCTOBER TO DECEMBER
  // ═══════════════════════════════════════════════════════════════════════════

  // --- October ---
  {
    id: 'mainichi-okan',
    name: 'Mainichi Okan',
    grade: 'G2',
    month: 10,
    day: 4,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥67,000,000',
    loreContext: 'Storied Tokyo 1800m super-G2 launchpad famed for iconic autumn showdowns en route to Tenno Sho (Autumn).',
    scheduleNotes: 'Early October Sunday.',
    hashtag: 'MainichiOkan',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'kyoto-daishoten',
    name: 'Kyoto Daishoten',
    grade: 'G2',
    month: 10,
    day: 11,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥54,000,000',
    loreContext: 'Classic Kyoto 2400m staying tune-up leading seasoned contenders toward the Japan Cup and Arima Kinen.',
    scheduleNotes: 'Early-to-mid October (recent baseline ¥54M–¥57M depending on year).',
    hashtag: 'KyotoDaishoten',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'shuka-sho',
    name: 'Shuka Sho',
    grade: 'G1',
    month: 10,
    day: 18,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥110,000,000',
    loreContext: 'Final jewel of the Triple Tiara contested around Kyoto’s sweeping inner 2000m turf circuit.',
    scheduleNotes: 'Mid-October Sunday (October 18 in 2026).',
    hashtag: 'ShukaSho',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'kikuka-sho',
    name: 'Kikuka Sho',
    grade: 'G1',
    month: 10,
    day: 25,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '3000m',
    purseYen: '¥200,000,000',
    loreContext: 'Final crown of the Classic Triple Crown — a grueling 3000m rite traditionally claimed by the strongest runner of the era.',
    scheduleNotes: 'Late October Sunday (October 25 in 2026).',
    hashtag: 'KikukaSho',
    sourceRef: 'JRA (2026) / GameTora',
  },

  // --- November ---
  {
    id: 'tenno-sho-autumn',
    name: 'Tenno Sho (Autumn)',
    grade: 'G1',
    month: 11,
    day: 1,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥300,000,000',
    loreContext: 'First leg of the Autumn Triple Crown where supreme middle-distance talent ignites Tokyo’s legendary 2000m straight.',
    scheduleNotes: 'Late October or November 1 Sunday (November 1 in 2026).',
    hashtag: 'TennoSho',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'queen-elizabeth-ii-cup',
    name: 'Queen Elizabeth II Cup',
    grade: 'G1',
    month: 11,
    day: 15,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥150,000,000',
    loreContext: 'Autumn’s premier generational battle uniting elite three-year-old fillies against veteran mares across Kyoto’s outer 2200m.',
    scheduleNotes: 'Mid-November Sunday (Nov 15 in 2026; 2026 JRA upgrade set first place at ¥150M).',
    hashtag: 'QE2Cup',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'mile-championship',
    name: 'Mile Championship',
    grade: 'G1',
    month: 11,
    day: 22,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥180,000,000',
    loreContext: 'Autumn’s definitive mile crown pitting soaring spring milers against bold sprint and middle-distance challengers.',
    scheduleNotes: 'Late November Sunday (November 22 in 2026).',
    hashtag: 'MileCS',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'japan-cup',
    name: 'Japan Cup',
    grade: 'G1',
    month: 11,
    day: 29,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2400m',
    purseYen: '¥500,000,000',
    loreContext: 'Japan’s colossal international 2400m showdown welcoming the world’s finest challengers onto Tokyo’s hallowed turf.',
    scheduleNotes: 'Final Sunday of November (November 29 in 2026). Excludes international bonuses.',
    hashtag: 'JapanCup',
    sourceRef: 'JRA (2026) / GameTora',
  },

  // --- December ---
  {
    id: 'stayers-stakes',
    name: 'Stayers Stakes',
    grade: 'G2',
    month: 12,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '3600m',
    purseYen: '¥62,000,000',
    loreContext: 'The longest flat race on the JRA calendar — a relentless 3600m iron-lung odyssey around Nakayama.',
    scheduleNotes: 'First Saturday of December.',
    hashtag: 'StayersStakes',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'champions-cup',
    name: 'Champions Cup',
    grade: 'G1',
    month: 12,
    day: 6,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Dirt',
    distance: '1800m',
    purseYen: '¥150,000,000',
    loreContext: 'Year-end dirt summit crowning Japan’s undisputed sand champion over Chukyo’s tough 1800m track.',
    scheduleNotes: 'First Sunday of December (December 6 in 2026).',
    hashtag: 'ChampionsCup',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'hanshin-juvenile-fillies',
    name: 'Hanshin Juvenile Fillies',
    grade: 'G1',
    month: 12,
    day: 13,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥75,000,000',
    loreContext: 'Premier winter championship crowning Japan’s top debut-generation filly before next spring’s Triple Tiara.',
    scheduleNotes: 'Second Sunday of December (December 13 in 2026).',
    hashtag: 'HanshinJF',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'asahi-hai-futurity-stakes',
    name: 'Asahi Hai Futurity Stakes',
    grade: 'G1',
    month: 12,
    day: 20,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥80,000,000',
    loreContext: 'Prestigious winter mile G1 unveiling next season’s rising Classic and mile stars.',
    scheduleNotes: 'Third Sunday of December (December 20 in 2026; Hanshin 1600m turf).',
    hashtag: 'AsahiHaiFS',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'hopeful-stakes',
    name: 'Hopeful Stakes',
    grade: 'G1',
    month: 12,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥80,000,000',
    loreContext: 'Late-December juvenile middle-distance test run over the exact Satsuki Sho 2000m circuit.',
    scheduleNotes: 'Late December (December 26 in 2026).',
    hashtag: 'HopefulStakes',
    sourceRef: 'JRA (2026) / GameTora',
  },
  {
    id: 'hanshin-cup',
    name: 'Hanshin Cup',
    grade: 'G2',
    month: 12,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥67,000,000',
    loreContext: 'High-class year-end sprint-mile showdown wrapping up western Japan’s graded calendar in electric style.',
    scheduleNotes: 'Late December.',
    hashtag: 'HanshinCup',
    sourceRef: 'JRA / GameTora',
  },
  {
    id: 'arima-kinen',
    name: 'Arima Kinen',
    grade: 'G1',
    month: 12,
    day: 27,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2500m',
    purseYen: '¥500,000,000',
    loreContext: 'Japan’s beloved fan-voted Year-End Grand Prix turning winter Nakayama into a roaring stage of legends and farewells.',
    scheduleNotes: 'Final Sunday of December (December 27 in 2026).',
    hashtag: 'ArimaKinen',
    sourceRef: 'JRA (2026) / GameTora',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'flagship',
  },
  // --- Ungraded Debut & Pre-OP Domestic Entry Fixtures (distinct from OP/G3/G2/G1) ---
  {
    id: 'nakayama-make-debut-jan',
    name: 'Nakayama Make Debut (Turf)',
    grade: 'Debut',
    month: 1,
    day: 1,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1600m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'First-step ungraded debut race giving newly signed Tracen trainees an authentic opening test under competition lights.',
    scheduleNotes: 'Year-opening domestic Debut card (non-graded).',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },
  {
    id: 'tokyo-pre-op-mile',
    name: 'Tokyo New Year Pre-OP Trial',
    grade: 'Pre-OP',
    month: 1,
    day: 10,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Non-graded 2-win/Pre-OP stepping stone bridging debut graduates toward Open and graded JRA competition.',
    scheduleNotes: 'Early-January Pre-OP conditional fixture (non-graded).',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },
  {
    id: 'hanshin-make-debut-dirt',
    name: 'Hanshin Make Debut (Dirt)',
    grade: 'Debut',
    month: 1,
    day: 18,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Dirt',
    distance: '1400m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Entry-level ungraded dirt debut giving sand specialists their first official racing experience.',
    scheduleNotes: 'Mid-January domestic dirt Debut card (non-graded).',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },
  {
    id: 'kyoto-pre-op-turf',
    name: 'Kyoto Spring Pre-OP Allowance',
    grade: 'Pre-OP',
    month: 2,
    day: 14,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2000m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Non-graded Pre-OP allowance test sharpening tactical speed before spring Open and G3 trials.',
    scheduleNotes: 'Mid-February Pre-OP conditional fixture (non-graded).',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },
  {
    id: 'tokyo-pre-op-autumn',
    name: 'Tokyo Autumn Pre-OP Allowance',
    grade: 'Pre-OP',
    month: 10,
    day: 10,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2000m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Non-graded autumn allowance fixture preparing developing runners for late-season graded starts.',
    scheduleNotes: 'Mid-October Pre-OP conditional fixture (non-graded).',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // UPDATE C — VERIFIED JRA G2 / G3 / OP / PRE-OP / DEBUT CALENDAR EXPANSION
  // Complete 12-month domestic JRA coverage verified against JRA & GameTora.
  // ═══════════════════════════════════════════════════════════════════════════

  // --- January Additions ---
  {
    id: 'wakagoma-stakes',
    name: 'Wakagoma Stakes',
    grade: 'OP',
    month: 1,
    day: 25,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2000m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Storied Kansai open-class 2000m stepping stone famously won by legends en route to spring Classics.',
    scheduleNotes: 'Late January Listed/OP fixture at Kyoto.',
    hashtag: 'WakagomaStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'procyon-stakes',
    name: 'Procyon Stakes',
    grade: 'G2',
    month: 1,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Dirt',
    distance: '1800m',
    purseYen: '¥55,000,000',
    loreContext: 'Winter JRA dirt centerpiece (upgraded to G2 route trial for the February Stakes).',
    scheduleNotes: 'Late January at Chukyo (historically 1400m summer sprint, shifted to winter 1800m G2 prep).',
    hashtag: 'ProcyonStakes',
    sourceRef: 'JRA (2025/2026 calendar)',
    ageEligibility: '4yo+',
  },
  {
    id: 'kokura-himba-stakes',
    name: 'Kokura Himba Stakes',
    grade: 'G3',
    month: 1,
    day: 25,
    datePrecision: 'approximate',
    racetrack: 'Kokura',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥38,000,000',
    loreContext: 'Winter filly-and-mare 2000m handicap staged around Kokura’s tight southern circuit.',
    scheduleNotes: 'Late January at Kokura.',
    hashtag: 'KokuraHimbaStakes',
    sourceRef: 'JRA',
    ageEligibility: '4yo+',
    sexRestriction: 'Fillies & Mares',
  },

  // --- February Additions ---
  {
    id: 'kyoto-kinen',
    name: 'Kyoto Kinen',
    grade: 'G2',
    month: 2,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥62,000,000',
    loreContext: 'Storied mid-winter 2200m heavyweight test where Classic and Arima Kinen stars launch spring campaigns.',
    scheduleNotes: 'Mid-February Sunday at Kyoto.',
    hashtag: 'KyotoKinen',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'diamond-stakes',
    name: 'Diamond Stakes',
    grade: 'G3',
    month: 2,
    day: 22,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '3400m',
    purseYen: '¥43,000,000',
    loreContext: 'Grueling 3400m Tokyo marathon handicap testing deep winter lung capacity.',
    scheduleNotes: 'Late February Saturday (February Stakes weekend).',
    hashtag: 'DiamondStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'hankyu-hai',
    name: 'Hankyu Hai',
    grade: 'G3',
    month: 2,
    day: 23,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥43,000,000',
    loreContext: 'Key western 1400m spring trial granting automatic Takamatsunomiya Kinen berth.',
    scheduleNotes: 'Late February at Hanshin.',
    hashtag: 'HankyuHai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'kokura-daishoten',
    name: 'Kokura Daishoten',
    grade: 'G3',
    month: 2,
    day: 23,
    datePrecision: 'approximate',
    racetrack: 'Kokura',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥43,000,000',
    loreContext: 'Lively southern handicap often delivering dramatic upsets across Kokura’s quick inner bends.',
    scheduleNotes: 'Late February Sunday at Kokura.',
    hashtag: 'KokuraDaishoten',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'ocean-stakes',
    name: 'Ocean Stakes',
    grade: 'G3',
    month: 3,
    day: 1,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥43,000,000',
    loreContext: 'High-speed eastern sprint trial punching automatic tickets to the Takamatsunomiya Kinen.',
    scheduleNotes: 'First Saturday of March (late Feb / early Mar).',
    hashtag: 'OceanStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },

  // --- March Additions ---
  {
    id: 'nakayama-kinen',
    name: 'Nakayama Kinen',
    grade: 'G2',
    month: 3,
    day: 2,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥67,000,000',
    loreContext: 'Prestigious early-spring super-G2 uniting G1 champions kicking off Osaka Hai and overseas spring tours.',
    scheduleNotes: 'Early March Sunday at Nakayama.',
    hashtag: 'NakayamaKinen',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'nakayama-himba-stakes',
    name: 'Nakayama Himba Stakes',
    grade: 'G3',
    month: 3,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥38,000,000',
    loreContext: 'Testing 1800m filly-and-mare handicap demanding balance up Nakayama’s steep home incline.',
    scheduleNotes: 'Early-to-mid March at Nakayama.',
    hashtag: 'NakayamaHimbaStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
    sexRestriction: 'Fillies & Mares',
  },
  {
    id: 'flower-cup',
    name: 'Flower Cup',
    grade: 'G3',
    month: 3,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥38,000,000',
    loreContext: 'Spring Nakayama 1800m test for developing three-year-old fillies targeting the Oaks.',
    scheduleNotes: 'Mid-March Saturday at Nakayama.',
    hashtag: 'FlowerCup',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
    sexRestriction: 'Fillies',
  },
  {
    id: 'falcon-stakes',
    name: 'Falcon Stakes',
    grade: 'G3',
    month: 3,
    day: 22,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥41,000,000',
    loreContext: 'Brisk 1400m Chukyo stepping stone feeding fast three-year-olds into the NHK Mile Cup.',
    scheduleNotes: 'Late March Saturday at Chukyo.',
    hashtag: 'FalconStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'mainichi-hai',
    name: 'Mainichi Hai',
    grade: 'G3',
    month: 3,
    day: 29,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥41,000,000',
    loreContext: 'Historic Hanshin spring mile-and-a-furlong showcase launching elite three-year-olds toward Tokyo.',
    scheduleNotes: 'Late March Saturday at Hanshin.',
    hashtag: 'MainichiHai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'march-stakes',
    name: 'March Stakes',
    grade: 'G3',
    month: 3,
    day: 30,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Dirt',
    distance: '1800m',
    purseYen: '¥38,000,000',
    loreContext: 'Rugged early-spring dirt handicap testing deep sand power over Nakayama’s hilly 1800m.',
    scheduleNotes: 'Late March Sunday at Nakayama.',
    hashtag: 'MarchStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'hanshin-make-debut-mar',
    name: 'Hanshin Spring Make Debut',
    grade: 'Debut',
    month: 3,
    day: 15,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1600m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Spring debut card on Hanshin’s outer mile welcoming fresh Tracen hopefuls.',
    scheduleNotes: 'Mid-March non-graded debut fixture.',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },

  // --- April Additions ---
  {
    id: 'lord-derby-challenge-trophy',
    name: 'Lord Derby Challenge Trophy',
    grade: 'G3',
    month: 4,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥41,000,000',
    loreContext: 'Blistering early-April Nakayama mile handicap opening spring’s championship mile series.',
    scheduleNotes: 'First week of April at Nakayama.',
    hashtag: 'LordDerbyCT',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'arlington-cup',
    name: 'Arlington Cup',
    grade: 'G3',
    month: 4,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥41,000,000',
    loreContext: 'Western three-year-old mile trial qualifying sharp closers for the NHK Mile Cup.',
    scheduleNotes: 'Mid-April Saturday at Hanshin.',
    hashtag: 'ArlingtonCup',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'new-zealand-trophy',
    name: 'New Zealand Trophy',
    grade: 'G2',
    month: 4,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥54,000,000',
    loreContext: 'Primary eastern three-year-old trial awarding automatic berths into Tokyo’s NHK Mile Cup.',
    scheduleNotes: 'Mid-April Saturday at Nakayama.',
    hashtag: 'NewZealandTrophy',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'antares-stakes',
    name: 'Antares Stakes',
    grade: 'G3',
    month: 4,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Dirt',
    distance: '1800m',
    purseYen: '¥38,000,000',
    loreContext: 'Hanshin spring dirt battle anchoring western sand contenders before summer series.',
    scheduleNotes: 'Mid-to-late April at Hanshin.',
    hashtag: 'AntaresStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'flora-stakes',
    name: 'Flora Stakes',
    grade: 'G2',
    month: 4,
    day: 27,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥52,000,000',
    loreContext: 'Headline eastern Oaks trial awarding top-three finishers priority entry to the Yushun Himba.',
    scheduleNotes: 'Late April Sunday at Tokyo.',
    hashtag: 'FloraStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
    sexRestriction: 'Fillies',
  },
  {
    id: 'tokyo-pre-op-sprint',
    name: 'Tokyo Spring Pre-OP Sprint',
    grade: 'Pre-OP',
    month: 4,
    day: 20,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1400m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Non-graded 1400m allowance card testing sharp closing bursts on fresh green Tokyo turf.',
    scheduleNotes: 'Mid-April Pre-OP conditional fixture (non-graded).',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },

  // --- May Additions ---
  {
    id: 'unicorn-stakes',
    name: 'Unicorn Stakes',
    grade: 'G3',
    month: 5,
    day: 3,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Dirt',
    distance: '1900m',
    purseYen: '¥37,000,000',
    loreContext: 'JRA’s premier three-year-old dirt G3 test staged at Kyoto as a spring dirt Classic gateway.',
    scheduleNotes: 'Early May Saturday at Kyoto.',
    hashtag: 'UnicornStakes',
    sourceRef: 'JRA',
    ageEligibility: '3yo',
  },
  {
    id: 'kyoto-shimbun-hai',
    name: 'Kyoto Shimbun Hai',
    grade: 'G2',
    month: 5,
    day: 10,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '2200m',
    purseYen: '¥54,000,000',
    loreContext: 'Historic Kansai Derby trial famous for producing resilient Fuchu champions from Kyoto’s 2200m bends.',
    scheduleNotes: 'Early-to-mid May Saturday at Kyoto.',
    hashtag: 'KyotoShimbunHai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'niigata-daishoten',
    name: 'Niigata Daishoten',
    grade: 'G3',
    month: 5,
    day: 17,
    datePrecision: 'approximate',
    racetrack: 'Niigata',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥43,000,000',
    loreContext: 'Sweeping left-handed 2000m handicap showcasing roaring late rallies down Niigata’s vast straight.',
    scheduleNotes: 'Mid-May at Niigata.',
    hashtag: 'NiigataDaishoten',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'heian-stakes',
    name: 'Heian Stakes',
    grade: 'G3',
    month: 5,
    day: 24,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Dirt',
    distance: '1900m',
    purseYen: '¥38,000,000',
    loreContext: 'Prestigious late-spring 1900m dirt benchmark staged across Kyoto’s deep sand circuit.',
    scheduleNotes: 'Late May Saturday at Kyoto.',
    hashtag: 'HeianStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '4yo+',
  },
  {
    id: 'aoi-stakes',
    name: 'Aoi Stakes',
    grade: 'G3',
    month: 5,
    day: 30,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥40,000,000',
    loreContext: 'Blazing three-year-old turf dash crowning the generation’s swiftest short-course speedster.',
    scheduleNotes: 'Late May Saturday (Derby weekend) at Kyoto.',
    hashtag: 'AoiStakes',
    sourceRef: 'JRA',
    ageEligibility: '3yo',
  },

  // --- June Additions ---
  {
    id: 'epsom-cup',
    name: 'Epsom Cup',
    grade: 'G3',
    month: 6,
    day: 14,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥43,000,000',
    loreContext: 'Sister fixture to Epsom Downs run over Tokyo’s rain-kissed early-summer 1800m straight.',
    scheduleNotes: 'Mid-June Sunday at Tokyo.',
    hashtag: 'EpsomCup',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'mermaid-stakes',
    name: 'Mermaid Stakes',
    grade: 'G3',
    month: 6,
    day: 14,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥38,000,000',
    loreContext: 'Popular summer handicap for fillies and mares packed with light-weight spoilers.',
    scheduleNotes: 'Mid-June Sunday at Hanshin (or Kyoto rotation).',
    hashtag: 'MermaidStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
    sexRestriction: 'Fillies & Mares',
  },
  {
    id: 'hakodate-sprint-stakes',
    name: 'Hakodate Sprint Stakes',
    grade: 'G3',
    month: 6,
    day: 21,
    datePrecision: 'approximate',
    racetrack: 'Hakodate',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥41,000,000',
    loreContext: 'Northern summer turf dash launching Japan’s Summer Sprint Series beside Hakodate’s sea breeze.',
    scheduleNotes: 'Mid-to-late June Sunday at Hakodate.',
    hashtag: 'HakodateSS',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'radio-nikkei-sho',
    name: 'Radio Nikkei Sho',
    grade: 'G3',
    month: 6,
    day: 28,
    datePrecision: 'approximate',
    racetrack: 'Fukushima',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥40,000,000',
    loreContext: 'Eastern summer 3yo handicap nicknamed the "Unhappiness Derby" for tough late-blooming challengers.',
    scheduleNotes: 'Late June Sunday at Fukushima.',
    hashtag: 'RadioNikkeiSho',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
  },
  {
    id: 'tokyo-summer-debut',
    name: 'Tokyo Summer Make Debut',
    grade: 'Debut',
    month: 6,
    day: 7,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Famous June Tokyo Junior debut unveiling promising newcomers under Fuchu’s summer sunshine.',
    scheduleNotes: 'Early June non-graded debut fixture.',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },

  // --- July Additions ---
  {
    id: 'cbc-sho',
    name: 'CBC Sho',
    grade: 'G3',
    month: 7,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥41,000,000',
    loreContext: 'Midsummer Nagoya sprint clash where blistering early fractions test Chukyo’s uphill straight.',
    scheduleNotes: 'Early July (sometimes Kokura rotation).',
    hashtag: 'CBCSho',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'ibis-summer-dash',
    name: 'Ibis Summer Dash',
    grade: 'G3',
    month: 7,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Niigata',
    surface: 'Turf',
    distance: '1000m',
    purseYen: '¥41,000,000',
    loreContext: 'JRA’s lone 1000m pure-straight dash down Niigata’s lightning-fast outer grandstand rail.',
    scheduleNotes: 'Late July Sunday at Niigata.',
    hashtag: 'IbisSummerDash',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'chukyo-kinen',
    name: 'Chukyo Kinen',
    grade: 'G3',
    month: 7,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥43,000,000',
    loreContext: 'Opening leg of the Summer Mile Series testing stamina and turn of foot across Chukyo’s rolling curves.',
    scheduleNotes: 'Late July Sunday at Chukyo (or Kokura rotation).',
    hashtag: 'ChukyoKinen',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'fukushima-pre-op-mile',
    name: 'Fukushima Summer Pre-OP Allowance',
    grade: 'Pre-OP',
    month: 7,
    day: 11,
    datePrecision: 'approximate',
    racetrack: 'Fukushima',
    surface: 'Turf',
    distance: '1800m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Mid-summer allowance card giving rising Tracen runners vital racing sharpness.',
    scheduleNotes: 'Early-to-mid July non-graded Pre-OP card.',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },

  // --- August Additions ---
  {
    id: 'elm-stakes',
    name: 'Elm Stakes',
    grade: 'G3',
    month: 8,
    day: 9,
    datePrecision: 'approximate',
    racetrack: 'Sapporo',
    surface: 'Dirt',
    distance: '1700m',
    purseYen: '¥38,000,000',
    loreContext: 'Rapid northern dirt 1700m showcase speeding around Sapporo’s tight sandy oval.',
    scheduleNotes: 'Early-to-mid August at Sapporo.',
    hashtag: 'ElmStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'kitakyushu-kinen',
    name: 'Kitakyushu Kinen',
    grade: 'G3',
    month: 8,
    day: 16,
    datePrecision: 'approximate',
    racetrack: 'Kokura',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥41,000,000',
    loreContext: 'Torrid summer Kyushu sprint where lightning gates often decide a photo-finish blitz.',
    scheduleNotes: 'Mid-August (also staged early July in recent JRA rotation).',
    hashtag: 'KitakyushuKinen',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'keeneland-cup',
    name: 'Keeneland Cup',
    grade: 'G3',
    month: 8,
    day: 23,
    datePrecision: 'approximate',
    racetrack: 'Sapporo',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥43,000,000',
    loreContext: 'Crucial Hokkaido springboard sending top summer sprinters directly into the G1 Sprinters Stakes.',
    scheduleNotes: 'Late August Sunday at Sapporo.',
    hashtag: 'KeenelandCup',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'sapporo-pre-op-turf',
    name: 'Sapporo Late Summer Pre-OP',
    grade: 'Pre-OP',
    month: 8,
    day: 29,
    datePrecision: 'approximate',
    racetrack: 'Sapporo',
    surface: 'Turf',
    distance: '2000m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'Cool Hokkaido 2000m non-graded allowance preparing fall challengers before returning south.',
    scheduleNotes: 'Late August non-graded Pre-OP fixture.',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },

  // --- September Additions ---
  {
    id: 'niigata-kinen',
    name: 'Niigata Kinen',
    grade: 'G3',
    month: 9,
    day: 6,
    datePrecision: 'approximate',
    racetrack: 'Niigata',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥43,000,000',
    loreContext: 'Summer 2000 Championship finale down Niigata’s dramatic 659m homestretch.',
    scheduleNotes: 'First Sunday of September at Niigata.',
    hashtag: 'NiigataKinen',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'shion-stakes',
    name: 'Shion Stakes',
    grade: 'G2',
    month: 9,
    day: 6,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥52,000,000',
    loreContext: 'Eastern G2 Shuka Sho trial giving rising three-year-old fillies an automatic ticket to Kyoto.',
    scheduleNotes: 'Early September Saturday at Nakayama.',
    hashtag: 'ShionStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo',
    sexRestriction: 'Fillies',
  },
  {
    id: 'centaur-stakes',
    name: 'Centaur Stakes',
    grade: 'G2',
    month: 9,
    day: 13,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥59,000,000',
    loreContext: 'Flagship western G2 trial launching Japan’s sharpest turf sprinters toward the Sprinters Stakes.',
    scheduleNotes: 'Mid-September Sunday at Hanshin (Chukyo rotation in certain years).',
    hashtag: 'CentaurStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'sirius-stakes',
    name: 'Sirius Stakes',
    grade: 'G3',
    month: 9,
    day: 26,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Dirt',
    distance: '2000m',
    purseYen: '¥38,000,000',
    loreContext: 'Testing 2000m autumn dirt handicap kicking off the road to the Champions Cup.',
    scheduleNotes: 'Late September Saturday at Hanshin.',
    hashtag: 'SiriusStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'nakayama-autumn-debut',
    name: 'Nakayama Autumn Make Debut',
    grade: 'Debut',
    month: 9,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1800m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'September debut fixture on Nakayama turf giving autumn newcomers their opening race.',
    scheduleNotes: 'Mid-September non-graded debut fixture.',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },

  // --- October Additions ---
  {
    id: 'saudi-arabia-royal-cup',
    name: 'Saudi Arabia Royal Cup',
    grade: 'G3',
    month: 10,
    day: 10,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥33,000,000',
    loreContext: 'Early-autumn juvenile mile showcase at Tokyo renowned for producing future G1 champions.',
    scheduleNotes: 'Early-to-mid October Saturday at Tokyo.',
    hashtag: 'SaudiArabiaRC',
    sourceRef: 'JRA',
    ageEligibility: '2yo',
  },
  {
    id: 'fuchu-himba-stakes',
    name: 'Fuchu Himba Stakes',
    grade: 'G2',
    month: 10,
    day: 17,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥55,000,000',
    loreContext: 'Prestigious Tokyo 1800m filly-and-mare trial sharpening form for the Queen Elizabeth II Cup.',
    scheduleNotes: 'Mid-October Saturday at Tokyo.',
    hashtag: 'FuchuHimbaStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
    sexRestriction: 'Fillies & Mares',
  },
  {
    id: 'artemis-stakes',
    name: 'Artemis Stakes',
    grade: 'G3',
    month: 10,
    day: 24,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥29,000,000',
    loreContext: 'Key Tokyo juvenile filly mile illuminating contenders bound for the Hanshin Juvenile Fillies.',
    scheduleNotes: 'Late October Saturday at Tokyo.',
    hashtag: 'ArtemisStakes',
    sourceRef: 'JRA',
    ageEligibility: '2yo',
    sexRestriction: 'Fillies',
  },
  {
    id: 'fuji-stakes',
    name: 'Fuji Stakes',
    grade: 'G2',
    month: 10,
    day: 24,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥59,000,000',
    loreContext: 'High-speed G2 Mile Championship trial staged across Tokyo’s long, punishing straight.',
    scheduleNotes: 'Late October Saturday at Tokyo.',
    hashtag: 'FujiStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'swan-stakes',
    name: 'Swan Stakes',
    grade: 'G2',
    month: 10,
    day: 31,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥59,000,000',
    loreContext: 'Kansai’s crisp 1400m trial linking speedsters and milers ahead of the Mile Championship.',
    scheduleNotes: 'Late October Saturday at Kyoto.',
    hashtag: 'SwanStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'fantasy-stakes',
    name: 'Fantasy Stakes',
    grade: 'G3',
    month: 10,
    day: 31,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥29,000,000',
    loreContext: 'Western autumn 1400m showcase unveiling rapid juvenile fillies before December G1s.',
    scheduleNotes: 'Late October / Early November at Kyoto.',
    hashtag: 'FantasyStakes',
    sourceRef: 'JRA',
    ageEligibility: '2yo',
    sexRestriction: 'Fillies',
  },

  // --- November Additions ---
  {
    id: 'keio-hai-nisai-stakes',
    name: 'Keio Hai Nisai Stakes',
    grade: 'G2',
    month: 11,
    day: 7,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1400m',
    purseYen: '¥38,000,000',
    loreContext: 'Sharp eastern 1400m juvenile battle setting early pace benchmarks toward Asahi Hai Futurity.',
    scheduleNotes: 'Early November Saturday at Tokyo.',
    hashtag: 'KeioHaiNisai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '2yo',
  },
  {
    id: 'musashino-stakes',
    name: 'Musashino Stakes',
    grade: 'G3',
    month: 11,
    day: 14,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Dirt',
    distance: '1600m',
    purseYen: '¥40,000,000',
    loreContext: 'Crucial Tokyo dirt mile feeding winter sand stars directly into the G1 Champions Cup.',
    scheduleNotes: 'Mid-November Saturday at Tokyo.',
    hashtag: 'MusashinoStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'daily-hai-nisai-stakes',
    name: 'Daily Hai Nisai Stakes',
    grade: 'G2',
    month: 11,
    day: 14,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥38,000,000',
    loreContext: 'Kyoto’s storied 1600m juvenile stepping stone famous for launching future Classic icons.',
    scheduleNotes: 'Mid-November Saturday at Kyoto.',
    hashtag: 'DailyHaiNisai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '2yo',
  },
  {
    id: 'fukushima-kinen',
    name: 'Fukushima Kinen',
    grade: 'G3',
    month: 11,
    day: 15,
    datePrecision: 'approximate',
    racetrack: 'Fukushima',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥43,000,000',
    loreContext: 'Late-autumn northern handicap famous for tight turns and fearless tactical moves.',
    scheduleNotes: 'Mid-November Sunday at Fukushima.',
    hashtag: 'FukushimaKinen',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'tokyo-sports-hai-nisai-stakes',
    name: 'Tokyo Sports Hai Nisai Stakes',
    grade: 'G2',
    month: 11,
    day: 21,
    datePrecision: 'approximate',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '1800m',
    purseYen: '¥38,000,000',
    loreContext: 'The premier two-year-old trial of autumn, boasting an extraordinary honor roll of future Derby legends.',
    scheduleNotes: 'Late November Saturday at Tokyo.',
    hashtag: 'TokyoSportsHaiNisai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '2yo',
  },
  {
    id: 'keihan-hai',
    name: 'Keihan Hai',
    grade: 'G3',
    month: 11,
    day: 29,
    datePrecision: 'approximate',
    racetrack: 'Kyoto',
    surface: 'Turf',
    distance: '1200m',
    purseYen: '¥41,000,000',
    loreContext: 'Crisp late-autumn Kyoto dash closing out Japan Cup Sunday in Kansai.',
    scheduleNotes: 'Final Sunday of November at Kyoto.',
    hashtag: 'KeihanHai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },

  // --- December Additions ---
  {
    id: 'challenge-cup',
    name: 'Challenge Cup',
    grade: 'G3',
    month: 12,
    day: 5,
    datePrecision: 'approximate',
    racetrack: 'Hanshin',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥43,000,000',
    loreContext: 'Early-December 2000m showdown testing middle-distance grit at Hanshin.',
    scheduleNotes: 'First weekend of December at Hanshin (or Kyoto rotation).',
    hashtag: 'ChallengeCup',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'chunichi-shimbun-hai',
    name: 'Chunichi Shimbun Hai',
    grade: 'G3',
    month: 12,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Chukyo',
    surface: 'Turf',
    distance: '2000m',
    purseYen: '¥43,000,000',
    loreContext: 'Chukyo’s winter 2000m handicap awarding crucial late-season momentum before year-end grand finales.',
    scheduleNotes: 'Second Saturday of December at Chukyo.',
    hashtag: 'ChunichiShimbunHai',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'capella-stakes',
    name: 'Capella Stakes',
    grade: 'G3',
    month: 12,
    day: 13,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Dirt',
    distance: '1200m',
    purseYen: '¥38,000,000',
    loreContext: 'Winter JRA dirt sprint championship blazing down Nakayama’s brisk 1200m sand lane.',
    scheduleNotes: 'Second Sunday of December at Nakayama.',
    hashtag: 'CapellaStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
  },
  {
    id: 'turquoise-stakes',
    name: 'Turquoise Stakes',
    grade: 'G3',
    month: 12,
    day: 19,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1600m',
    purseYen: '¥38,000,000',
    loreContext: 'Winter filly-and-mare mile handicap testing sharp early speed over Nakayama’s inner bends.',
    scheduleNotes: 'Third Saturday of December at Nakayama.',
    hashtag: 'TurquoiseStakes',
    sourceRef: 'JRA / GameTora',
    ageEligibility: '3yo+',
    sexRestriction: 'Fillies & Mares',
  },
  {
    id: 'nakayama-pre-op-dec',
    name: 'Nakayama Year-End Pre-OP',
    grade: 'Pre-OP',
    month: 12,
    day: 12,
    datePrecision: 'approximate',
    racetrack: 'Nakayama',
    surface: 'Turf',
    distance: '1800m',
    purseYen: 'Unavailable (varies by year)',
    loreContext: 'December non-graded allowance test preparing developing contenders for New Year graded campaigns.',
    scheduleNotes: 'Mid-December non-graded Pre-OP fixture.',
    country: 'Japan',
    region: 'domestic',
    prestigeTier: 'standard',
  },
];

// ── Date-diff utilities wrapping cleanly across months and Dec → Jan ─────────

const REF_YEAR = 2027; // Non-leap baseline UTC reference for cyclic month/day matching
const DAYS_IN_NON_LEAP_YEAR = 365;

function toCyclicDayIndex(month: number, day: number): number {
  const safeMonth = Math.max(1, Math.min(12, Math.floor(month || 1)));
  const maxDay = new Date(Date.UTC(REF_YEAR, safeMonth, 0)).getUTCDate();
  const safeDay = Math.max(1, Math.min(maxDay, Math.floor(day || 1)));
  const t0 = Date.UTC(REF_YEAR, 0, 1);
  const t = Date.UTC(REF_YEAR, safeMonth - 1, safeDay);
  return Math.round((t - t0) / 86_400_000);
}

/**
 * Computes signed cyclic day offset from (baseMonth, baseDay) to (targetMonth, targetDay).
 * Positive = upcoming, 0 = today, Negative = recent past.
 * Properly wraps across month boundaries AND December ↔ January.
 */
export function getCyclicDayDelta(
  baseMonth: number,
  baseDay: number,
  targetMonth: number,
  targetDay: number
): number {
  const b = toCyclicDayIndex(baseMonth, baseDay);
  const t = toCyclicDayIndex(targetMonth, targetDay);
  let delta = t - b;
  if (delta > DAYS_IN_NON_LEAP_YEAR / 2) delta -= DAYS_IN_NON_LEAP_YEAR;
  if (delta < -DAYS_IN_NON_LEAP_YEAR / 2) delta += DAYS_IN_NON_LEAP_YEAR;
  return delta;
}

export interface ActiveRaceContext {
  todaysRaces: RaceEvent[];
  upcomingMajorRaces: Array<RaceEvent & { daysUntil: number }>;
  recentResults: Array<RaceEvent & { daysAgo: number }>;
}

/**
 * Filters the JRA / Twinkle Series calendar relative to the universe's
 * current SIMULATED month & day (never the real-world clock):
 *   1. Today's Races (any grade scheduled on month/day)
 *   2. Upcoming Major Races (G1 & G2 within next 7 days)
 *   3. Recent Results (G1 & G2 within previous 2 days)
 */
export function getActiveRaceContext(month: number, day: number): ActiveRaceContext {
  const seenToday = new Set<string>();
  const seenUpcoming = new Set<string>();
  const seenRecent = new Set<string>();

  const todaysRaces: RaceEvent[] = [];
  const upcomingMajorRaces: Array<RaceEvent & { daysUntil: number }> = [];
  const recentResults: Array<RaceEvent & { daysAgo: number }> = [];

  for (const race of JRA_RACE_CALENDAR) {
    const delta = getCyclicDayDelta(month, day, race.month, race.day);
    if (delta === 0) {
      if (!seenToday.has(race.id)) {
        seenToday.add(race.id);
        todaysRaces.push(race);
      }
      continue;
    }

    const isMajor = race.grade === 'G1' || race.grade === 'G2';
    if (!isMajor) continue;

    if (delta > 0 && delta <= 7) {
      if (!seenUpcoming.has(race.id)) {
        seenUpcoming.add(race.id);
        upcomingMajorRaces.push({ ...race, daysUntil: delta });
      }
    } else if (delta < 0 && delta >= -2) {
      if (!seenRecent.has(race.id)) {
        seenRecent.add(race.id);
        recentResults.push({ ...race, daysAgo: Math.abs(delta) });
      }
    }
  }

  upcomingMajorRaces.sort((a, b) => a.daysUntil - b.daysUntil);
  recentResults.sort((a, b) => a.daysAgo - b.daysAgo);

  return { todaysRaces, upcomingMajorRaces, recentResults };
}

function formatCompactRaceLine(race: RaceEvent, timingTag: string): string {
  const pursePart = race.purseYen.startsWith('¥') ? ` · 1st ${race.purseYen}` : '';
  return `${race.name} (${race.grade}, ${race.racetrack} ${race.surface} ${race.distance}${pursePart}) — ${timingTag}`;
}

/**
 * Compact Gemini prompt context injected alongside the simulation calendar.
 * Returns empty string when no races are active today, upcoming in 7d, or recent in 2d
 * so zero unnecessary tokens are spent on quiet weeks.
 */
export function buildRacePromptContext(
  month: number,
  day: number,
  recordedResultsSummary?: string
): string {
  const ctx = getActiveRaceContext(month, day);
  if (
    ctx.todaysRaces.length === 0 &&
    ctx.upcomingMajorRaces.length === 0 &&
    ctx.recentResults.length === 0 &&
    !recordedResultsSummary
  ) {
    return '';
  }

  const lines: string[] = ['[TRACEN / JRA RACE CALENDAR — IN-UNIVERSE DATE]'];
  if (ctx.todaysRaces.length > 0) {
    lines.push(
      `- Today's Races: ${ctx.todaysRaces.map((r) => formatCompactRaceLine(r, 'TODAY')).join(' | ')}`
    );
  }
  if (ctx.upcomingMajorRaces.length > 0) {
    lines.push(
      `- Upcoming Major Races (next 7d): ${ctx.upcomingMajorRaces
        .map((r) => formatCompactRaceLine(r, `in ${r.daysUntil}d`))
        .join(' | ')}`
    );
  }
  if (ctx.recentResults.length > 0) {
    lines.push(
      `- Recent Major Races (past 2d): ${ctx.recentResults
        .map((r) => formatCompactRaceLine(r, `${r.daysAgo}d ago`))
        .join(' | ')}`
    );
  }

  // Immutable real-world historical context for active/upcoming G1 races
  const featuredG1 = [...ctx.todaysRaces, ...ctx.upcomingMajorRaces]
    .filter((r) => r.grade === 'G1')
    .slice(0, 2);
  const histLines = featuredG1
    .map((r) => {
      const h = buildHistoricalRaceContext(r.id, 3);
      return h ? `  * ${r.name} (real-world history, immutable): ${h}` : '';
    })
    .filter(Boolean);
  if (histLines.length > 0) {
    lines.push('- Historical JRA Reference (real-world archives — NEVER confuse with UmaX simulation outcomes):');
    lines.push(...histLines);
  }

  if (ctx.upcomingMajorRaces.length > 0 || ctx.todaysRaces.length > 0) {
    lines.push(
      '- Pre-Race Hype & Contenders: Sports accounts (ESPNTurf, SkySportsRacing, TurfPulse, URA_Press) and relevant trainees may occasionally share announcements, training prep, rivalry banter, or favorite-contender predictions referencing historical pedigree. Predictions MUST stay predictions — never present predicted winners as confirmed results or give characters knowledge of future outcomes. Not every character should talk about the same race.'
    );
  }
  if (recordedResultsSummary) {
    lines.push(`- Confirmed UmaX Simulation Race Outcomes (separate from history): ${recordedResultsSummary}`);
    lines.push(
      '- Post-Race Reactions: Only confirmed UmaX outcomes listed above are official in this universe! Winners may celebrate in-character (e.g., food-loving Umas thinking of feasts, fiercely proud Umas soaking it in, chaotic Umas pitching absurd plans, quiet Umas reflecting softly), defeated rivals may demand rematches, and journalists may recap the race & first-place purse without overwriting historical records.'
    );
  }
  lines.push(
    '- Only mention races organically when it fits the character or news broadcast (do NOT force race talk into every reply).',
    '- NEVER invent fake official race winners or claim an unrecorded character won a race. Only treat confirmed UmaX simulation race outcomes above as official results; otherwise stick to hype, prep, track conditions, purse chatter, or previews.'
  );
  return lines.join('\n');
}

export interface RaceTrendSuggestion {
  id: string;
  tag: string;
  category: string;
  postCount: number;
  summary: string;
}

/**
 * Generates contextual trending race hashtags strictly when the corresponding
 * race is approaching (<= 7d), today, just finished (<= 2d), or has a confirmed
 * UmaX simulation result recorded in the current universe.
 */
export function getTrendingHashtagsForSimDate(
  month: number,
  day: number,
  recordedRaceIds?: string[]
): RaceTrendSuggestion[] {
  const ctx = getActiveRaceContext(month, day);
  const out: RaceTrendSuggestion[] = [];
  const seen = new Set<string>();

  const pushRace = (race: RaceEvent, timing: string, baseCount: number) => {
    const tag = race.hashtag || race.name.replace(/[^A-Za-z0-9]/g, '');
    if (!tag || seen.has(tag.toLowerCase())) return;
    seen.add(tag.toLowerCase());
    out.push({
      id: `trend-race-${race.id}`,
      tag: tag.startsWith('#') ? tag : `#${tag}`,
      category: `Twinkle Series · ${getRaceGradeLabel(race.grade, race.country)}`,
      postCount: baseCount,
      summary: `${race.racetrack} ${race.surface} ${race.distance} (${timing})${race.purseYen.startsWith('¥') ? ` · 1st ${race.purseYen}` : ''}`,
    });
  };

  for (const r of ctx.todaysRaces) {
    pushRace(r, 'Race Day Today', r.grade === 'G1' ? 142000 : r.grade === 'G2' ? 68000 : 34000);
  }
  if (Array.isArray(recordedRaceIds)) {
    for (const rid of recordedRaceIds.slice(-2).reverse()) {
      const race = getRaceById(rid);
      if (race) {
        pushRace(race, 'Confirmed Result', race.grade === 'G1' ? 168000 : 76000);
      }
    }
  }
  for (const r of ctx.upcomingMajorRaces) {
    pushRace(
      r,
      `In ${r.daysUntil} day${r.daysUntil === 1 ? '' : 's'}`,
      r.grade === 'G1' ? 88000 : 41000
    );
  }
  for (const r of ctx.recentResults) {
    pushRace(
      r,
      `${r.daysAgo} day${r.daysAgo === 1 ? '' : 's'} ago`,
      r.grade === 'G1' ? 116000 : 49000
    );
  }

  return out.slice(0, 4);
}

export function getRaceById(raceId: string): RaceEvent | undefined {
  const canonicalId = resolveCanonicalRaceId(raceId);
  return JRA_RACE_CALENDAR.find(
    (r) => r.id === canonicalId || (Array.isArray(r.aliases) && r.aliases.includes(raceId))
  );
}

export function getRaceQuarterBreakdown(): Record<'Q1' | 'Q2' | 'Q3' | 'Q4', number> {
  const counts = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
  for (const r of JRA_RACE_CALENDAR) {
    if (r.month <= 3) counts.Q1 += 1;
    else if (r.month <= 6) counts.Q2 += 1;
    else if (r.month <= 9) counts.Q3 += 1;
    else counts.Q4 += 1;
  }
  return counts;
}
