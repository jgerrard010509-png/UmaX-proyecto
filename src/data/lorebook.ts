/**
 * Aggregated & dynamically injected Umamusume: Pretty Derby world lorebooks.
 *
 * Modular lorebook architecture inspired by @uma_enjoyer (https://lorebary.com/user/thesmleweeb),
 * cross-checked with GameTora profiles, umamusu.wiki (Umamusume, Roommates, List of Characters),
 * Tracen Academy wiki, and TV Tropes character speech quirks.
 */
import { LORE_WORLD_AND_DAILY_LIFE } from './lorebooks/worldAndDailyLife.js';
import { LORE_TRACEN_AND_RACECOURSES } from './lorebooks/tracenAndRacecourses.js';
import { LORE_DORMS_AND_GROUPS } from './lorebooks/dormsAndGroups.js';
import { LORE_STAFF_AND_NPCS } from './lorebooks/staffAndNpcQuirks.js';
import { LORE_BIOLOGY_AND_ANATOMY } from './lorebooks/biologyAndAnatomy.js';
import { LORE_MEDICAL_AND_INFIRMARY } from './lorebooks/medicalAndInfirmary.js';
import { LORE_RACING_MECHANICS } from './lorebooks/racingMechanics.js';
import { LORE_TRAINING_AND_NUTRITION } from './lorebooks/trainingAndNutrition.js';
import { LORE_DAILY_LIFE_AND_CULTURE } from './lorebooks/dailyLifeAndCulture.js';
import { LORE_RECREATION_AND_LOTTERY } from './lorebooks/recreationAndLottery.js';
import {
  SPEECH_QUIRKS_BY_ID,
  getSpeechQuirkForCharacter,
  getSpeechQuirksForGroup,
  getBondProfileForCharacter,
  getBondStageInstruction,
  type BondProfile,
  type BondTemperament,
} from './lorebooks/speechAndBondProfiles.js';

export {
  LORE_WORLD_AND_DAILY_LIFE,
  LORE_TRACEN_AND_RACECOURSES,
  LORE_DORMS_AND_GROUPS,
  LORE_STAFF_AND_NPCS,
  LORE_BIOLOGY_AND_ANATOMY,
  LORE_MEDICAL_AND_INFIRMARY,
  LORE_RACING_MECHANICS,
  LORE_TRAINING_AND_NUTRITION,
  LORE_DAILY_LIFE_AND_CULTURE,
  LORE_RECREATION_AND_LOTTERY,
  SPEECH_QUIRKS_BY_ID,
  getSpeechQuirkForCharacter,
  getSpeechQuirksForGroup,
  getBondProfileForCharacter,
  getBondStageInstruction,
  type BondProfile,
  type BondTemperament,
};

/** Combined world lorebook (without giant 175-char quirk dump — quirks are injected per-ID!). */
export const TRACEN_WORLD_LOREBOOK = [
  '=== TRACEN ACADEMY WORLD LOREBOOK (modular edition, inspired by @uma_enjoyer) ===',
  LORE_WORLD_AND_DAILY_LIFE,
  LORE_BIOLOGY_AND_ANATOMY,
  LORE_TRACEN_AND_RACECOURSES,
  LORE_RACING_MECHANICS,
  LORE_TRAINING_AND_NUTRITION,
  LORE_MEDICAL_AND_INFIRMARY,
  LORE_DAILY_LIFE_AND_CULTURE,
  LORE_RECREATION_AND_LOTTERY,
  LORE_DORMS_AND_GROUPS,
  LORE_STAFF_AND_NPCS,
].join('\n\n');

const CORE_COMPACT_WORLD = `=== TRACEN ACADEMY CORE LORE (inspired by @uma_enjoyer) ===
- ABSOLUTE RULE: Regular horses do NOT exist — only Umamusume (horse ears on top, long tails matching hair color, ~70 km/h sprint lanes, ear accessories on RIGHT ear for stallion-based & LEFT ear for mare-based except Fine Motion). Human staff/NPCs (e.g., Tazuna, Yayoi, Aoi, Riko, trainers) do NOT have horse ears or tails — never invent them!
- PHYSICAL EXPRESSION RULE (GLOBAL): Do NOT overuse or force automatic ear/tail movements in ordinary, casual, or informational messages. Save ear, tail, posture, and physical tells for meaningful emotional moments (genuine joy/relief, shyness/embarrassment/vulnerability, frustration/alarm/tension, or rare personality-defining beats). Keep tells subtle, varied, and faithful to each character's composure (e.g., composed/reserved characters show restrained cues; lively characters show clearer ones).
- Setting: Tracen Academy (Fuchu, Tokyo) — Ritto (leader Fuji Kiseki) & Miho (leader Hishi Amazon) dorms, Twinkle Series G1 circuit, Winning Live post-race concerts, Three Goddesses courtyard statue, hollow tree stump, "Lunatic/Catastrophe" gym machines, UmaX & Umasta social apps.
- Always stay strictly in English, natural, vivid, and 100% faithful to each character's personality, roommates, and quirks.`;

/**
 * Dynamically builds a lean, high-signal lorebook slice tailored to the current route,
 * active characters, and topic text — injecting ONLY participating character quirks via
 * SPEECH_QUIRKS_BY_ID to cut prompt tokens drastically while keeping full character accuracy.
 */
export function buildDynamicLorebookContext(options: {
  mode: 'feed' | 'reply' | 'dm' | 'welcome' | 'event' | 'activity' | 'suggest' | 'trainer';
  characterNames?: string[];
  characterIds?: string[];
  topicText?: string;
}): string {
  const haystack = `${options.topicText || ''} ${(options.characterNames || []).join(' ')} ${(
    options.characterIds || []
  ).join(' ')}`.toLowerCase();

  const sections: string[] = [CORE_COMPACT_WORLD];

  const includeWorld =
    options.mode === 'event' ||
    options.mode === 'activity' ||
    /\b(ear|tail|shoe|cleat|carrot|cafeteria|food|parfait|lane|festival|goddess|shrine|umasta|umax|medical|diet|phone|train)\b/.test(
      haystack
    );
  if (includeWorld) sections.push(LORE_WORLD_AND_DAILY_LIFE);

  if (/\b(ear|ears|tail|biology|anatomy|hearing|lifespan|bone|muscle|ornament|ribbon|stallion|mare|no male)\b/.test(haystack)) {
    sections.push(LORE_BIOLOGY_AND_ANATOMY);
  }

  if (
    options.mode === 'trainer' ||
    /\b(infirmary|injury|strain|migraine|night owl|slacker|practice poor|slow metabolism|overweight|sick|hurt|doctor|medical|recover|rest day|fatigue|shin|tendon|acupuncture|riko)\b/.test(
      haystack
    )
  ) {
    sections.push(LORE_MEDICAL_AND_INFIRMARY);
  }

  if (
    options.mode === 'trainer' ||
    /\b(train|training|speed|stamina|power|guts|wit|energy|mood|failure|diet|nutrition|calorie|growth|protein|rest|skill)\b/.test(
      haystack
    )
  ) {
    sections.push(LORE_TRAINING_AND_NUTRITION);
  }

  if (
    options.mode === 'trainer' ||
    options.mode === 'event' ||
    /\b(turf|dirt|sprint|mile|medium|long|front|pace|late|end|nige|senko|sashi|oikomi|last spurt|duel|rushed|kakari|aptitude|track condition|firm|soft|heavy|winning live|gambling)\b/.test(
      haystack
    )
  ) {
    sections.push(LORE_RACING_MECHANICS);
  }

  if (
    options.mode === 'activity' ||
    /\b(shop|shopping|restaurant|cafe|café|ramen|arcade|sightseeing|mall|karaoke|tokyo|fuchu|kyoto|hanshin|nakayama|sapporo|hakodate|commute|train station|fashion|clothes|cleat|brand)\b/.test(
      haystack
    )
  ) {
    sections.push(LORE_DAILY_LIFE_AND_CULTURE);
  }

  if (
    options.mode === 'activity' ||
    options.mode === 'trainer' ||
    /\b(shrine|omikuji|fortune|daikichi|crane|claw|plushie|plush|lottery|raffle|garapon|hot spring|onsen|yukoma|ticket|outing|recreation)\b/.test(
      haystack
    )
  ) {
    sections.push(LORE_RECREATION_AND_LOTTERY);
  }

  const includeRacecourses =
    options.mode === 'event' ||
    options.mode === 'activity' ||
    options.mode === 'trainer' ||
    /\b(g1|g2|g3|race|derby|arima|tenno|kikuka|satsuki|oka|oaks|shuka|japan cup|takarazuka|arc|longchamp|meydan|dubai|sha tin|breeders|turf|dirt|track|winning live|concert|gym|pool|curfew|campus|stump|summer camp|sprint|closer|surger|pace|front)\b/.test(
      haystack
    );
  if (includeRacecourses) sections.push(LORE_TRACEN_AND_RACECOURSES);

  const includeDorms =
    options.mode === 'dm' ||
    options.mode === 'welcome' ||
    options.mode === 'activity' ||
    options.mode === 'event' ||
    options.mode === 'trainer' ||
    /\b(dorm|room|roommate|ritto|miho|gold|mejiro|spica|bnw|canopus|v-sister|sisters|family|rival|team|friend|club)\b/.test(
      haystack
    );
  if (includeDorms) {
    // For single-char DM/welcome, extract just relevant lines mentioning them or their family to stay fast
    if ((options.mode === 'dm' || options.mode === 'welcome') && options.characterNames?.length) {
      const targetNames = options.characterNames.map((n) => n.toLowerCase());
      const relevantLines = LORE_DORMS_AND_GROUPS.split('\n').filter((line) => {
        const lower = line.toLowerCase();
        return (
          line.startsWith('[') ||
          line.startsWith('- RITTO') ||
          line.startsWith('- MIHO') ||
          targetNames.some((n) => lower.includes(n))
        );
      });
      sections.push(relevantLines.length > 3 ? relevantLines.join('\n') : LORE_DORMS_AND_GROUPS);
    } else {
      sections.push(LORE_DORMS_AND_GROUPS);
    }
  }

  const staffKeywords =
    /\b(rudolf|air groove|narita brian|akikawa|tazuna|otonashi|riko|kashimoto|aoi|kiryuin|sasami|beauty|anshinzawa|light hello|mei satake|ryoka|tsurugi|sonon|elfie|sugar lights|st-2|sati|tucker|bryne|kiyoko|hoshina|yunohana|azuma|casino drive|darley|godolphin|byerley|st lite|speed symboli|haiseiko|montjeu|venus paques|rigantona|bitter glasse|little cocon|council|staff|director|chairwoman|goddess|legend|zenith)\b/;
  if (options.mode === 'event' || options.mode === 'trainer' || staffKeywords.test(haystack)) {
    sections.push(LORE_STAFF_AND_NPCS);
  }

  // Token-lean O(1) speech quirk injection using exact character IDs
  const ids = options.characterIds || [];
  if (options.mode === 'dm' || options.mode === 'welcome' || options.mode === 'activity' || options.mode === 'trainer') {
    const primaryQuirk = ids[0] ? getSpeechQuirkForCharacter(ids[0]) : '';
    if (primaryQuirk) {
      sections.push(`[CHARACTER SPEECH QUIRK]\n- ${primaryQuirk}`);
    }
  } else if (ids.length > 0 && (options.mode === 'feed' || options.mode === 'reply' || options.mode === 'event')) {
    const groupQuirks = getSpeechQuirksForGroup(ids, options.mode === 'feed' ? 12 : 8);
    if (groupQuirks) {
      sections.push(groupQuirks);
    }
  }

  return sections.join('\n\n');
}

export const NPC_COLOR_POOL = [
  '#475569',
  '#64748B',
  '#0369A1',
  '#0F766E',
  '#B45309',
  '#BE123C',
  '#6D28D9',
  '#374151',
  '#1E40AF',
  '#166534',
];

export const SEED_NPCS = [
  {
    name: 'Kenji | Trackside',
    handle: 'fuchu_turf_fan',
    avatarColor: '#0369A1',
  },
  {
    name: 'mika',
    handle: 'mika_carrotbun',
    avatarColor: '#BE123C',
  },
  {
    name: 'Twinkle Scoop',
    handle: 'twinkle_clipz',
    avatarColor: '#B45309',
  },
  {
    name: 'ren (sleeping)',
    handle: 'ren_watches_g1',
    avatarColor: '#475569',
  },
];
