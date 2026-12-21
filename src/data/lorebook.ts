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
import {
  LORE_SPEECH_QUIRKS,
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
  LORE_SPEECH_QUIRKS,
  getBondProfileForCharacter,
  getBondStageInstruction,
  type BondProfile,
  type BondTemperament,
};

/** Full combined lorebook (kept for reference or full-world event scenes). */
export const TRACEN_WORLD_LOREBOOK = [
  '=== TRACEN ACADEMY WORLD LOREBOOK (modular edition, inspired by @uma_enjoyer) ===',
  LORE_WORLD_AND_DAILY_LIFE,
  LORE_TRACEN_AND_RACECOURSES,
  LORE_DORMS_AND_GROUPS,
  LORE_STAFF_AND_NPCS,
  LORE_SPEECH_QUIRKS,
].join('\n\n');

const CORE_COMPACT_WORLD = `=== TRACEN ACADEMY CORE LORE (inspired by @uma_enjoyer) ===
- ABSOLUTE RULE: Regular horses do NOT exist — only Umamusume (horse ears on top, long tails matching hair color, ~70 km/h sprint lanes, ear accessories on RIGHT ear for stallion-based & LEFT ear for mare-based except Fine Motion).
- Setting: Tracen Academy (Fuchu, Tokyo) — Ritto (leader Fuji Kiseki) & Miho (leader Hishi Amazon) dorms, Twinkle Series G1 circuit, Winning Live post-race concerts, Three Goddesses courtyard statue, hollow tree stump, "Lunatic/Catastrophe" gym machines, UmaX & Umasta social apps.
- Always stay strictly in English, natural, vivid, and 100% faithful to each character's personality, roommates, and quirks.`;

/**
 * Dynamically builds a lean, high-signal lorebook slice tailored to the current route,
 * active characters, and topic text — maximizing accuracy while keeping Gemini fast & snappy.
 */
export function buildDynamicLorebookContext(options: {
  mode: 'feed' | 'reply' | 'dm' | 'welcome' | 'event' | 'activity' | 'suggest';
  characterNames?: string[];
  characterIds?: string[];
  topicText?: string;
}): string {
  const haystack = `${options.topicText || ''} ${(options.characterNames || []).join(' ')} ${(
    options.characterIds || []
  ).join(' ')}`.toLowerCase();

  const sections: string[] = [CORE_COMPACT_WORLD];

  const includeWorld =
    options.mode === 'feed' ||
    options.mode === 'event' ||
    options.mode === 'activity' ||
    /\b(ear|tail|shoe|cleat|carrot|cafeteria|food|parfait|lane|festival|goddess|shrine|umasta|umax|medical|diet|phone|train)\b/.test(
      haystack
    );
  if (includeWorld) sections.push(LORE_WORLD_AND_DAILY_LIFE);

  const includeRacecourses =
    options.mode === 'event' ||
    options.mode === 'feed' ||
    options.mode === 'activity' ||
    /\b(g1|g2|g3|race|derby|arima|tenno|kikuka|satsuki|oka|oaks|shuka|japan cup|takarazuka|arc|longchamp|meydan|dubai|sha tin|breeders|turf|dirt|track|winning live|concert|gym|pool|curfew|campus|stump|summer camp|sprint|closer|surger|pace|front)\b/.test(
      haystack
    );
  if (includeRacecourses) sections.push(LORE_TRACEN_AND_RACECOURSES);

  const includeDorms =
    options.mode === 'dm' ||
    options.mode === 'welcome' ||
    options.mode === 'activity' ||
    options.mode === 'event' ||
    options.mode === 'feed' ||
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
  if (options.mode === 'event' || staffKeywords.test(haystack)) {
    sections.push(LORE_STAFF_AND_NPCS);
  }

  const includeSpeech =
    options.mode === 'dm' ||
    options.mode === 'welcome' ||
    options.mode === 'feed' ||
    options.mode === 'reply' ||
    options.mode === 'activity' ||
    options.mode === 'event';
  if (includeSpeech) {
    const matchKeys = Array.from(
      new Set([
        ...(options.characterNames || []).map((n) => n.toLowerCase().trim()),
        ...(options.characterIds || []).map((id) => id.toLowerCase().replace(/-/g, ' ').trim()),
      ])
    ).filter((k) => k.length >= 3);

    if (matchKeys.length > 0) {
      const matchingLines = LORE_SPEECH_QUIRKS.split('\n').filter((line) => {
        if (!line.startsWith('- ')) return false;
        const head = line.slice(2).split(':')[0].toLowerCase();
        return matchKeys.some((k) => head.includes(k) || k.includes(head));
      });
      if (matchingLines.length > 0) {
        sections.push(`[CHARACTER SPEECH QUIRKS]\n${matchingLines.join('\n')}`);
      }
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
