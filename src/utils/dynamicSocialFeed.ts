/**
 * Dynamic Social Feed Lifecycle, Sports Coverage & Post-Race Reactions Engine.
 *
 * Pure, deterministic (hash-seeded), universe-isolated TypeScript module:
 *   - Evolves the Social Feed in lockstep with `dayNumber` & simulation dates.
 *   - Idempotent via `eventKey` + `SocialFeedLifecycleState.processedEventKeys`
 *     so reopening Posts or revisiting the same day NEVER creates duplicates.
 *   - Generates upcoming race previews & media coverage (ESPNTurf, SkySportsRacing,
 *     TurfPulse, URA_Press) grounded in JRA + International calendars & real history.
 *   - Generates accurate post-race media coverage, character-authentic trainee
 *     reactions, relationship-driven replies (friends, roommates, rivals, teammates),
 *     and selective prize-purse posts using ONLY actual race data (0 extra rewards).
 *   - Preserves historical timeline posts safely with windowing/archival support.
 */

import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters.js';
import {
  getHistoricalRivalriesForRace,
  getHistoricalWinnersForRace,
} from '../data/historicalRaceRecords.js';
import { SPEECH_QUIRKS_BY_ID } from '../data/lorebooks/speechAndBondProfiles.js';
import { MEDIA_ACCOUNTS, type MediaAccountDef } from '../data/mediaAccounts.js';
import {
  getRaceGradeLabel,
  getTrendingHashtagsForSimDate,
  resolveCanonicalRaceId,
  type RaceEvent,
} from '../data/racesLorebook.js';
import {
  getCharacterConnections,
  getDocumentedRivalsForCharacter,
  getRoommateIdsForCharacter,
} from '../data/relationships/characterConnections.js';
import { ALL_RACES_CALENDAR } from '../data/trainer/internationalRaces.js';
import type {
  CharacterRelation,
  PostItem,
  RaceDayOutcome,
  ReplyItem,
  SocialFeedLifecycleState,
  TraineeObjective,
  TraineeRecord,
  TrendItem,
  UmamusumeCharacter,
  WorldState,
} from '../types/social.js';
import { getConfirmedRaceIds } from './raceSeason.js';
import { DEFAULT_SIMULATION_START_DATE, dayNumberToSimDate } from './simulationCalendar.js';

export const MAX_RETAINED_FEED_POSTS = 400;
export const ACTIVE_FEED_WINDOW_DAYS = 14;
export const MIN_ACTIVE_FEED_POSTS = 16;

// ── Deterministic Seeded Hashing & Formatting Helpers ────────────────────────

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function seededPick<T>(items: readonly T[], seed: string): T {
  return items[hashString(seed) % items.length];
}

function seededFloat(seed: string): number {
  return (hashString(seed) % 10_000) / 10_000;
}

function mediaByHandle(handle: string): MediaAccountDef {
  return (
    MEDIA_ACCOUNTS.find((m) => m.handle.toLowerCase() === handle.toLowerCase()) || MEDIA_ACCOUNTS[0]
  );
}

const FAN_NPCS = [
  { name: 'kenji_turf', handle: 'fuchu_turf_fan', avatarColor: '#0369A1' },
  { name: 'hana', handle: 'hana_trackside', avatarColor: '#BE123C' },
  { name: 'Devon | TurfPod', handle: 'devon_g1picks', avatarColor: '#4F46E5' },
  { name: 'maya', handle: 'maya_splits', avatarColor: '#1D4ED8' },
  { name: 'kaito', handle: 'kaito_fuchu', avatarColor: '#047857' },
  { name: 'yumi', handle: 'yumi_dormtea', avatarColor: '#7C3AED' },
  { name: 'ren', handle: 'ren_paddock', avatarColor: '#D97706' },
  { name: 'sora_bio', handle: 'sora_notes', avatarColor: '#0F766E' },
  { name: 'daiki', handle: 'daiki_runs', avatarColor: '#166534' },
  { name: 'mika', handle: 'mika_carrotbun', avatarColor: '#DB2777' },
];

function scalePostMetrics(
  followers: number,
  isMedia: boolean,
  seed: string,
  importanceBoost = 1
): { likes: number; reposts: number; views: number; totalReplies: number } {
  // Reflect Tracen Academy's global broadcast audience plus organic UmaX discovery
  // so posts sit naturally alongside the starter timeline (tens to hundreds of thousands of likes).
  const rawFollowers = Math.max(24_000, followers || 180_000);
  const effectiveReach = isMedia ? 2_400_000 : Math.max(420_000, rawFollowers * 0.55 + 480_000);
  const r1 = seededFloat(`${seed}:m1`);
  const r2 = seededFloat(`${seed}:m2`);
  const ratio = (isMedia ? 0.048 + r1 * 0.036 : 0.058 + r1 * 0.056) * importanceBoost;
  const likes = Math.max(12_000, Math.min(540_000, Math.round(effectiveReach * ratio)));
  const reposts = Math.max(1_200, Math.min(82_000, Math.round(likes * (0.11 + r2 * 0.12))));
  const views = Math.max(likes * 8, Math.round(likes * (9 + r1 * 6)));
  const totalReplies = Math.max(42, Math.min(8400, Math.round(likes / 78)));
  return { likes, reposts, views, totalReplies };
}

function scaleReplyLikes(parentLikes: number, authorFollowers: number, isNpc: boolean, seed: string): number {
  const r = seededFloat(`${seed}:rl`);
  if (isNpc) {
    return Math.max(420, Math.min(38_000, Math.round(parentLikes * (0.04 + r * 0.07))));
  }
  const boost = authorFollowers >= 700_000 ? 0.34 : authorFollowers >= 250_000 ? 0.24 : 0.16;
  return Math.max(2_400, Math.min(Math.round(parentLikes * 0.78), Math.round(parentLikes * (boost + r * 0.16))));
}

function getCyclicDaysUntil(fromMonth: number, fromDay: number, toMonth: number, toDay: number): number {
  const yearRef = 2027;
  const a = Date.UTC(yearRef, fromMonth - 1, fromDay);
  let b = Date.UTC(yearRef, toMonth - 1, toDay);
  if (b < a) {
    b = Date.UTC(yearRef + 1, toMonth - 1, toDay);
  }
  return Math.round((b - a) / 86_400_000);
}

function cleanHashtag(raw: string): string {
  return raw.replace(/^#/, '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 32);
}

function raceHashtag(race: RaceEvent): string {
  const raw = race.hashtag || race.name.replace(/[^A-Za-z0-9]/g, '');
  return cleanHashtag(raw) || 'TwinkleSeries';
}

/**
 * Extracts verified first-place purse information strictly from the race object.
 * Never invents missing figures.
 */
export function getVerifiedRacePurseInfo(race: RaceEvent): {
  hasNumericPurse: boolean;
  displayLabel: string;
} {
  const rawDisplay = (race.purseDisplay || '').trim();
  const rawYen = (race.purseYen || '').trim();
  const candidates = [rawDisplay, rawYen].filter(Boolean);

  for (const val of candidates) {
    if (/unavailable|varies by year/i.test(val)) continue;
    if (/[¥$€£]/.test(val) && /\d/.test(val)) {
      return { hasNumericPurse: true, displayLabel: val };
    }
    if (/\d/.test(val) && /(?:USD|JPY|EUR|GBP|HKD|AED|SAR|AUD|M\b|K\b|million)/i.test(val)) {
      return { hasNumericPurse: true, displayLabel: val };
    }
  }
  if (rawDisplay && !/unavailable|varies by year|overseas purse/i.test(rawDisplay)) {
    return { hasNumericPurse: false, displayLabel: rawDisplay };
  }
  return { hasNumericPurse: false, displayLabel: '' };
}

// ── Historical Retention, Deduplication & Partitioning ───────────────────────

export function mergeAndRetainFeedPosts(
  incomingPosts: PostItem[],
  existingPosts: PostItem[],
  maxPosts = MAX_RETAINED_FEED_POSTS
): PostItem[] {
  const byId = new Map<string, PostItem>();
  const eventKeyToId = new Map<string, string>();

  const accept = (p: PostItem | undefined, fromIncoming: boolean) => {
    if (!p || typeof p.id !== 'string') return;
    if (p.eventKey) {
      const existingId = eventKeyToId.get(p.eventKey);
      if (existingId && existingId !== p.id) {
        if (!fromIncoming) return;
        // Keep existing post for idempotency when same eventKey is regenerated
        return;
      }
      eventKeyToId.set(p.eventKey, p.id);
    }
    if (!byId.has(p.id)) {
      byId.set(p.id, p);
    }
  };

  // Existing posts establish idempotency baseline; new posts fill remaining unique slots
  for (const p of existingPosts) accept(p, false);
  for (const p of incomingPosts) accept(p, true);

  const sorted = Array.from(byId.values()).sort((a, b) => {
    const dayDiff = (b.dayPosted ?? 1) - (a.dayPosted ?? 1);
    if (dayDiff !== 0) return dayDiff;
    return Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
  });

  if (sorted.length <= maxPosts) return sorted;

  const isPreservedHistory = (p: PostItem) =>
    p.authorId === 'user' ||
    Boolean(p.bookmarkedByUser) ||
    p.feedCategory === 'race-result' ||
    p.feedCategory === 'purse' ||
    p.feedCategory === 'event';

  const recentQuota = Math.max(150, Math.floor(maxPosts * 0.6));
  const recent = sorted.slice(0, recentQuota);
  const older = sorted.slice(recentQuota);
  const importantOlder = older.filter(isPreservedHistory);
  const routineOlder = older.filter((p) => !isPreservedHistory(p));
  const remaining = Math.max(0, maxPosts - recent.length);
  const keptOlder = [
    ...importantOlder.slice(0, remaining),
    ...routineOlder.slice(0, Math.max(0, remaining - Math.min(importantOlder.length, remaining))),
  ];

  return [...recent, ...keptOlder].sort((a, b) => {
    const dayDiff = (b.dayPosted ?? 1) - (a.dayPosted ?? 1);
    if (dayDiff !== 0) return dayDiff;
    return Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
  });
}

export interface PartitionedFeedView {
  activePosts: PostItem[];
  archivedPosts: PostItem[];
  cutoffDay: number;
}

/**
 * Separates recent/active timeline posts from older archived history without
 * deleting historical posts. Guarantees at least `minVisible` posts remain visible
 * in the active stream.
 */
export function partitionFeedPostsForDisplay(
  sortedPosts: PostItem[],
  currentDay: number,
  options?: { windowDays?: number; minVisible?: number; includeArchived?: boolean }
): PartitionedFeedView {
  const windowDays = options?.windowDays ?? ACTIVE_FEED_WINDOW_DAYS;
  const minVisible = options?.minVisible ?? MIN_ACTIVE_FEED_POSTS;
  const cutoffDay = Math.max(1, currentDay - windowDays + 1);

  if (options?.includeArchived || sortedPosts.length <= minVisible) {
    return {
      activePosts: sortedPosts,
      archivedPosts: [],
      cutoffDay,
    };
  }

  const activePosts: PostItem[] = [];
  const archivedPosts: PostItem[] = [];

  for (const post of sortedPosts) {
    const postDay = post.dayPosted ?? 1;
    if (postDay >= cutoffDay || activePosts.length < minVisible) {
      activePosts.push(post);
    } else {
      archivedPosts.push(post);
    }
  }

  return { activePosts, archivedPosts, cutoffDay };
}

// ── Character Voice, Trait & Relationship Helpers ────────────────────────────

type VoiceArchetype =
  | 'regal'
  | 'chaotic'
  | 'tsundere'
  | 'sunshine'
  | 'shy'
  | 'analytical'
  | 'foodie'
  | 'cool'
  | 'knight'
  | 'gyaru'
  | 'warm';

function inferVoiceArchetype(char: UmamusumeCharacter): VoiceArchetype {
  const id = char.id;
  if (['gold-ship', 'stay-gold', 'aston-machan', 'agnes-tachyon'].includes(id)) {
    return id === 'agnes-tachyon' ? 'analytical' : 'chaotic';
  }
  if (['oguri-cap', 'hishi-akebono', 'special-week', 'rice-shower'].includes(id) && id !== 'rice-shower') {
    return 'foodie';
  }
  if (['daitaku-helios', 'espoir-city', 'forever-young', 'tosen-jordan', 'smart-falcon'].includes(id)) {
    return 'gyaru';
  }
  if (['daiwa-scarlet', 'narita-brian', 'air-shakur', 'little-cocon', 'admire-groove'].includes(id)) {
    return 'tsundere';
  }
  if (['rice-shower', 'mejiro-dober', 'cheval-grand', 'haru-urara', 'happy-meek', 'admire-vega'].includes(id)) {
    return id === 'haru-urara' ? 'sunshine' : 'shy';
  }
  if (['biwa-hayahide', 'mihono-bourbon', 'zenno-rob-roy', 'ikuno-dictus'].includes(id)) {
    return 'analytical';
  }
  if (
    ['symboli-rudolf', 'mejiro-mcqueen', 'gentildonna', 'orfevre', 'fine-motion', 'satono-diamond', 'king-halo', 'tm-opera-o'].includes(id)
  ) {
    return 'regal';
  }
  if (['durandal', 'mejiro-ryan', 'bamboo-memory', 'biko-pegasus', 'yaeno-muteki'].includes(id)) {
    return 'knight';
  }

  const blob = `${char.personality} ${char.voiceStyle} ${SPEECH_QUIRKS_BY_ID[id] || ''}`.toLowerCase();
  if (/tsundere|prickly|guarded|icy|blunt|hmpf|hmph/.test(blob)) return 'tsundere';
  if (/gyaru|slang|wei!|influencer|fashion/.test(blob)) return 'gyaru';
  if (/food|eating|buffet|rice|snack|glutton|buono/.test(blob)) return 'foodie';
  if (/analytical|lab|data|glasses|calculator|precise|punctual/.test(blob)) return 'analytical';
  if (/shy|timid|hesitant|quiet|melancholy|soft-spoken/.test(blob)) return 'shy';
  if (/noble|aristocrat|regal|elegant|emperor|queen|perfection/.test(blob)) return 'regal';
  if (/chaotic|unhinged|trolling|eccentric/.test(blob)) return 'chaotic';
  if (/sunshine|energetic|festival|upbeat|cheerful|bright/.test(blob)) return 'sunshine';
  if (/knight|chivalrous|delinquent|disciplined|justice/.test(blob)) return 'knight';
  if (/stoic|cool|aloof|terse/.test(blob)) return 'cool';
  return 'warm';
}

function getCharacterSignOff(char: UmamusumeCharacter, seed: string): string {
  const map: Record<string, string[]> = {
    'haru-urara': [
      'Let’s keep smiling and sprinting together next time too!!',
      'Every step felt lighter with everyone cheering from the rails!!',
    ],
    'gold-ship': [
      'Anyway I’m registering my trophy under maritime law now.',
      'Nobody check my pre-race strat—it came to me in a dream involving yakisoba.',
    ],
    'oguri-cap': [
      'Right—time to find out if the cafeteria still has extra bowls.',
      'Giving everything on the turf really works up an honest appetite.',
    ],
    'daitaku-helios': [
      'Wei!! Today’s vibe was straight platinum tier 🔥',
      'Clip that final corner and send it straight to the group chat!!',
    ],
    'daiwa-scarlet': [
      'Remember this result—I’m aiming for #1 again next time too, hmph!',
      'Zero compromises from gate to wire—that’s how #1 runs!',
    ],
    'symboli-rudolf': [
      'May every stride honor the tradition we carry.',
      'Composure under pressure remains the truest mark of an Emperor.',
    ],
    'mejiro-mcqueen': [
      'A proper cool-down and black tea await back at the dorm.',
      'May the Mejiro name always be represented with grace down the straight.',
    ],
    'tm-opera-o': [
      'Hahaha! Even the breeze itself bowed before the Overlord’s curtain call!',
      'Another luminous act etched forever into turf history!',
    ],
    'rice-shower': [
      'Thank you so much for watching over me until the finish line…!',
      'If my run made even one person smile today, that means everything…',
    ],
    'tokai-teio': [
      'Did you see that final step?! Next race is gonna be even cooler!',
      'No wall can slow down the Teio Step when the crowd gets loud!!',
    ],
    'kitasan-black': [
      'Everyone’s cheers carried me all the way down the homestretch!',
      'I’ll keep running my heart out until every grandstand echoes!',
    ],
    'agnes-tachyon': [
      'Fascinating data from start to finish—now back to the lab with my notes.',
      'The hypothesis held up cleanly at full race tempo!',
    ],
    'el-condor-pasa': [
      '¡Olé! Next challenger, step right into the ring!',
      'With my mask on and fire in my stride, the world stage is waiting!',
    ],
    'king-halo': [
      'Ohohoho! Truly worthy of first-rate acclaim!',
      'Witness what happens when pure stubborn grit meets a first-rate kick!',
    ],
    'maruzensky': [
      'Feels just like shifting into overdrive on a coastal highway~',
      'Top gear all the way down the stretch—groovy finish!',
    ],
    'mayano-top-gun': [
      'Copy that! Flying high straight through the next turn~ ☆',
      'Target locked, wings steady—best flight yet!',
    ],
    'bamboo-memory': [
      'Discipline and spirit never fail—oss!',
      'Straightforward grit through the final furlong—oss!!',
    ],
    'copano-rickey': [
      'Looks like today’s lucky direction pointed straight to the wire 🍀',
      'Good feng shui and hard interval miles really do go hand in hand!',
    ],
    'curren-chan': [
      'Thanks for all the love in my feed today ♡ stay tuned~',
      'Cute finish, sharper split—see you in the next highlight reel ♡',
    ],
    'maurice': [
      'Steady form, sharper finish—let’s take on the world next.',
      'Quietly locking in when the gate opens makes all the difference.',
    ],
    'special-week': [
      'I promised my moms I’d become the #1 Umamusume in Japan—and I’m getting closer!',
      'Nothing beats running hard with everyone’s cheers echoing behind me!',
    ],
    'silence-suzuka': [
      'Nothing ahead but clean air and the next horizon… that’s where I belong.',
      'When the stride falls silent and the wind takes over, the finish comes fast.',
    ],
    'vodka': [
      'Full throttle down the straight—nothing cooler than crossing first in style!',
      'Didn’t even think about easing off the pedal today!',
    ],
  };
  if (map[char.id]) {
    return seededPick(map[char.id], `${seed}:signoff`);
  }
  const styleTag = char.tags?.[0] ? `${char.tags[0]} instincts` : `${char.runningStyle} cadence`;
  const styleFallbacks = [
    char.catchphrase,
    `Every session at ${char.dorm} paid off when it mattered—trusting my ${styleTag} paid dividends.`,
    `Carrying this momentum straight back to ${char.dorm} for tomorrow’s film check!`,
  ];
  return seededPick(styleFallbacks, `${seed}:signoff`);
}

interface ReactorCandidate {
  char: UmamusumeCharacter;
  role: 'friend' | 'roommate' | 'rival' | 'teammate';
  summary?: string;
}

function pickRelationshipReactors(
  subjectCharId: string,
  options: {
    encounteredRivalIds?: string[];
    relations?: Record<string, CharacterRelation>;
    excludeIds?: Set<string>;
    maxCount?: number;
    seed: string;
  }
): ReactorCandidate[] {
  const subject = CHARACTER_BY_ID[subjectCharId];
  if (!subject) return [];
  const exclude = new Set<string>([subjectCharId, ...(options.excludeIds || [])]);
  const maxCount = options.maxCount ?? 3;

  const roommateSet = new Set(getRoommateIdsForCharacter(subjectCharId));
  const documentedRivalSet = new Set(getDocumentedRivalsForCharacter(subjectCharId));
  const connections = getCharacterConnections(subjectCharId);
  const encounteredRivals = new Set(options.encounteredRivalIds || []);

  const pool: Array<{ cand: ReactorCandidate; priority: number }> = [];

  const pushCand = (id: string, role: ReactorCandidate['role'], priority: number, summary?: string) => {
    if (exclude.has(id)) return;
    const ch = CHARACTER_BY_ID[id];
    if (!ch) return;
    if (pool.some((p) => p.cand.char.id === id)) return;
    const relBoost = options.relations?.[id]?.following ? 8 : (options.relations?.[id]?.affinity ?? 0) > 20 ? 5 : 0;
    const tie = seededFloat(`${options.seed}:${id}`) * 4;
    pool.push({
      cand: { char: ch, role, summary },
      priority: priority + relBoost + tie,
    });
  };

  // Encountered rivals from today's actual field rank highest for race-specific banter
  for (const rid of encounteredRivals) {
    if (documentedRivalSet.has(rid)) {
      pushCand(rid, 'rival', 95, 'Faced in the same field today.');
    }
  }
  for (const roomId of roommateSet) {
    pushCand(roomId, 'roommate', 90, 'Dorm roommate.');
  }
  for (const conn of connections) {
    if (conn.categories.includes('roommate')) {
      pushCand(conn.targetId, 'roommate', 88, conn.summary);
    } else if (conn.categories.includes('friend')) {
      pushCand(conn.targetId, 'friend', 82, conn.summary);
    } else if (conn.categories.includes('rival')) {
      pushCand(conn.targetId, 'rival', 76, conn.summary);
    } else if (conn.categories.includes('teammate') || conn.categories.includes('generation')) {
      pushCand(conn.targetId, 'teammate', 64, conn.summary);
    }
  }
  for (const fid of subject.closeFriends || []) {
    pushCand(fid, roommateSet.has(fid) ? 'roommate' : 'friend', 80);
  }
  for (const rid of documentedRivalSet) {
    pushCand(rid, 'rival', 72);
  }

  return pool
    .sort((a, b) => b.priority - a.priority)
    .slice(0, maxCount)
    .map((x) => x.cand);
}

function normalizeReplyKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function pickUniqueReply(
  candidates: string[],
  seed: string,
  usedTexts?: Set<string>,
  fallbackPool: string[] = []
): string {
  const combined = [...candidates, ...fallbackPool];
  if (combined.length === 0) return '';
  const start = hashString(seed) % candidates.length;
  for (let i = 0; i < candidates.length; i++) {
    const pick = candidates[(start + i) % candidates.length];
    const key = normalizeReplyKey(pick);
    if (!usedTexts || !usedTexts.has(key)) {
      usedTexts?.add(key);
      return pick;
    }
  }
  for (let i = 0; i < fallbackPool.length; i++) {
    const pick = fallbackPool[(hashString(`${seed}:fb:${i}`) + i) % fallbackPool.length];
    const key = normalizeReplyKey(pick);
    if (!usedTexts || !usedTexts.has(key)) {
      usedTexts?.add(key);
      return pick;
    }
  }
  const chosen = combined[start % combined.length];
  usedTexts?.add(normalizeReplyKey(chosen));
  return chosen;
}

function formatReactorReplyContent(
  reactor: ReactorCandidate,
  subject: UmamusumeCharacter,
  ctx: {
    kind: 'win' | 'placed' | 'lost' | 'preview' | 'purse' | 'daily';
    race?: RaceEvent;
    finishPosition?: number;
    winnerLabel?: string;
    seed: string;
    usedTexts?: Set<string>;
  }
): string {
  const arch = inferVoiceArchetype(reactor.char);
  const raceName = ctx.race?.name || 'the race';
  const trackName = ctx.race?.racetrack || 'the track';
  const subjHandle = `@${subject.handle}`;
  const dormName = reactor.char.dorm || 'the dorm';
  const baseSeed = `${ctx.seed}:${reactor.char.id}`;

  if (ctx.kind === 'win') {
    const generalWinPool = [
      `Huge congratulations on winning ${raceName}, ${subjHandle}! All those late track sessions really showed on the final bend!`,
      `That surge down the stretch in ${raceName} was unreal, ${subjHandle}! Enjoy every second of that #1 finish!`,
      `Couldn’t help cheering from the stands when you pulled clear at ${trackName}, ${subjHandle}—what a win!`,
      `First place in ${raceName} looks so right on you, ${subjHandle}! Your pacing from start to wire was spotless.`,
      `You really owned ${trackName} today, ${subjHandle}! Congratulations on bringing ${raceName} home!`,
      `Still smiling watching that replay of ${raceName}, ${subjHandle}—you earned every roar from the crowd!`,
      `Sharp turn, zero hesitation, straight to the wire in ${raceName}. Well run, ${subjHandle}!`,
      `Save a slice of victory cake for the trackside crew too, ${subjHandle}—huge win in ${raceName}!`,
    ];
    if (reactor.role === 'roommate') {
      if (arch === 'tsundere') {
        return pickUniqueReply(
          [
            `Don't stay out bragging all night, ${subjHandle}—I already cleared space on the ${dormName} desk for your trophy. Good job today.`,
            `Hmph, took you long enough to wrap ${raceName} up, ${subjHandle}. Still… welcome home a winner, idiot.`,
            `I only cheered because I know how hard you practiced back at ${dormName}, ${subjHandle}! Congrats on #1.`,
          ],
          baseSeed,
          ctx.usedTexts,
          generalWinPool
        );
      }
      if (arch === 'foodie') {
        return pickUniqueReply(
          [
            `${subjHandle}!! We are turning ${dormName} into a celebration banquet tonight! Congrats on ${raceName}!`,
            `Winner buys extra melon bread on the walk back to ${dormName}, ${subjHandle}—no backing out after winning ${raceName}!`,
            `That finish in ${raceName} gave me chills AND made me hungry, ${subjHandle}! Feast night at ${dormName}!`,
          ],
          baseSeed,
          ctx.usedTexts,
          generalWinPool
        );
      }
      return pickUniqueReply(
        [
          `Watching you take ${raceName} from the railing had our whole dorm cheering, ${subjHandle}! Come back and rest your legs—tea’s already ready!`,
          `Our ${dormName} hallway is never gonna hear the end of ${raceName}, ${subjHandle}! So proud of you today!`,
          `Saw your smile crossing the line at ${trackName}, ${subjHandle}—that makes all those early alarms in ${dormName} worth it!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    if (reactor.role === 'rival') {
      if (arch === 'regal') {
        return pickUniqueReply(
          [
            `A splendid charge down the stretch in ${raceName}, ${subjHandle}. Enjoy the crown tonight—next time I intend to take it back.`,
            `Credit where it is due: ${raceName} was magnificently run, ${subjHandle}. Keep it polished until our next clash.`,
            `You commanded ${trackName} with admirable poise today, ${subjHandle}. I shall look forward to contesting the rematches.`,
          ],
          baseSeed,
          ctx.usedTexts,
          generalWinPool
        );
      }
      if (arch === 'tsundere') {
        return pickUniqueReply(
          [
            `Tch… that final kick in ${raceName} wasn’t half bad, ${subjHandle}. Don't get comfortable on top—our next clash isn't far off.`,
            `Fine, you had the better line in ${raceName}, ${subjHandle}. Just wait until I answer that next time we share a gate.`,
            `Don’t think winning ${raceName} puts you out of reach, ${subjHandle}! Next time I’m crossing that line first.`,
          ],
          baseSeed,
          ctx.usedTexts,
          generalWinPool
        );
      }
      if (arch === 'chaotic') {
        return pickUniqueReply(
          [
            `OI ${subjHandle}!! Who authorized you to sprint that fast in ${raceName}?! Saving my secret rematch turbo boost for next round!!`,
            `Whoa there, rocket boots!! ${subjHandle} blew the roof off ${trackName}—now I gotta train twice as wild to top that!`,
            `Respect for hijacking the spotlight in ${raceName}, ${subjHandle}!! Just wait till our next showdown!`,
          ],
          baseSeed,
          ctx.usedTexts,
          generalWinPool
        );
      }
      return pickUniqueReply(
        [
          `What a finish in ${raceName}, ${subjHandle}. You earned every cheer out there—I’ll sharpen my pace for our next duel!`,
          `Hats off on taking ${raceName}, ${subjHandle}. Watching that kick from the rail just lit a fire under my training too.`,
          `You raised the bar at ${trackName} today, ${subjHandle}. Enjoy the trophy—I’ll be chasing you next meet!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    // Close friend / teammate
    if (arch === 'shy') {
      return pickUniqueReply(
        [
          `You looked incredible out there, ${subjHandle}…! Watching you cross #1 in ${raceName} made me tear up a little.`,
          `I-I cheered so loud at ${trackName} I lost my voice, ${subjHandle}… congratulations on ${raceName}!`,
          `Seeing all your hard work shine in ${raceName} gave me so much courage too, ${subjHandle}.`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    if (arch === 'gyaru') {
      return pickUniqueReply(
        [
          `YOOO ${subjHandle} actually ate ${raceName} UP!! Bestie energy all day 🔥`,
          `Okay main character!! Crossing #1 at ${trackName} like that? We’re taking victory selfies ASAP, ${subjHandle}!`,
          `Period!! Nobody was catching that homestretch kick in ${raceName}, ${subjHandle}!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    if (arch === 'regal') {
      return pickUniqueReply(
        [
          `Bravo on a commanding victory in ${raceName}, ${subjHandle}. Every meter down the stretch spoke of true dedication.`,
          `Graceful pacing and a decisive finish at ${trackName}—well done, ${subjHandle}.`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    if (arch === 'tsundere') {
      return pickUniqueReply(
        [
          `Guess I can admit you looked cool winning ${raceName}, ${subjHandle}. Don’t let all those cheers go to your head!`,
          `Not bad at all at ${trackName}, ${subjHandle}—you better keep winning like that or I’ll never hear the end of it!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    if (arch === 'foodie') {
      return pickUniqueReply(
        [
          `YESSS ${subjHandle}!! Winning ${raceName} officially calls for parfaits after cooldown!`,
          `You flew through ${trackName} like a fresh carrot bun was waiting at the finish line, ${subjHandle}! Congrats!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    if (arch === 'chaotic') {
      return pickUniqueReply(
        [
          `BOOM!! ${subjHandle} cleared ${raceName} in absolute style! Encore victory lap when?!`,
          `The grandstands nearly lifted off when you hit top gear at ${trackName}, ${subjHandle}!!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalWinPool
      );
    }
    return pickUniqueReply(generalWinPool, baseSeed, ctx.usedTexts);
  }

  if (ctx.kind === 'placed') {
    const pos = ctx.finishPosition || 2;
    const generalPlacedPool = [
      `#${pos} in a field like ${raceName} is serious grit, ${subjHandle}—you were right in the thick of that homestretch battle!`,
      `Holding a podium spot (#${pos}) at ${trackName} takes real composure, ${subjHandle}. Great run!`,
      `That late push for #${pos} in ${raceName} had the whole rail leaning forward, ${subjHandle}!`,
      `Solid podium hardware from ${raceName}, ${subjHandle}—you’re knocking right on the door of #1!`,
    ];
    if (reactor.role === 'rival') {
      return pickUniqueReply(
        [
          `You pushed the pace hard for #${pos} in ${raceName}, ${subjHandle}. That finish was closer than the scoreboard looks.`,
          `Don’t mistake #${pos} at ${trackName} for slowing down, ${subjHandle}—I saw how fierce your stretch drive was.`,
          `A podium run like that in ${raceName} keeps the whole division sharp, ${subjHandle}. See you at the next gate.`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalPlacedPool
      );
    }
    if (reactor.role === 'roommate') {
      return pickUniqueReply(
        [
          `Podium #${pos} in ${raceName} is something to be proud of, ${subjHandle}! Let’s ice up and talk splits tonight.`,
          `Proud to welcome a ${raceName} podium finisher back to ${dormName}, ${subjHandle}! Nice run!`,
          `You stayed brave down the whole stretch at ${trackName} for #${pos}, ${subjHandle}—snacks are waiting in the room!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalPlacedPool
      );
    }
    return pickUniqueReply(generalPlacedPool, baseSeed, ctx.usedTexts);
  }

  if (ctx.kind === 'lost') {
    const pos = ctx.finishPosition || 6;
    const winner = ctx.winnerLabel || 'that field';
    const generalLostPool = [
      `Tough break in ${raceName}, ${subjHandle}, especially against ${winner}—keep your head up, your next stride will be sharper.`,
      `You ran honestly through the wire at ${trackName} (#${pos}), ${subjHandle}. One result never defines your form!`,
      `Shake off ${raceName}, ${subjHandle}—the lessons from running against ${winner} always pay off next race.`,
      `Sending good vibes after #${pos} in ${raceName}, ${subjHandle}. Next time the final straight falls your way!`,
    ];
    if (reactor.role === 'rival') {
      return pickUniqueReply(
        [
          `Finishing #${pos} in ${raceName} won’t hold you back long, ${subjHandle}. Shake it off—next gate won’t be easy for either of us.`,
          `I know you hate leaving ${trackName} at #${pos}, ${subjHandle}. Rest up and come back swinging.`,
          `${winner} had the edge today in ${raceName}, ${subjHandle}, nothing more. We both know you bounce back faster than anyone.`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalLostPool
      );
    }
    if (reactor.role === 'roommate') {
      return pickUniqueReply(
        [
          `You fought all the way to the wire for #${pos} in ${raceName}, ${subjHandle}. Hot dinner and rest back at ${dormName} tonight, okay?`,
          `Doesn’t matter what the board says at ${trackName}—we saw how hard you tried, ${subjHandle}. Door’s unlocked back at ${dormName}.`,
          `Let’s leave ${raceName} at the gate tonight, ${subjHandle}. Warm tea and a reset at ${dormName} will do wonders.`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalLostPool
      );
    }
    return pickUniqueReply(generalLostPool, baseSeed, ctx.usedTexts);
  }

  if (ctx.kind === 'purse') {
    const generalPursePool = [
      `Well earned after that run, ${subjHandle}—treat yourself properly for once!`,
      `Every yen of that ${raceName} prize reflects the miles you logged, ${subjHandle}!`,
      `Careful before the cafeteria hears you cashed a ${raceName} check, ${subjHandle} haha!`,
      `Smart spending or big feast—either way you earned every bit of it, ${subjHandle}!`,
    ];
    if (arch === 'tsundere') {
      return pickUniqueReply(
        [
          `Just make sure you actually save at least HALF of that before hitting the dessert shops, ${subjHandle}!!`,
          `Don’t blow the whole ${raceName} purse on impulse snacks, ${subjHandle}—though I guess a small celebration is fine.`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalPursePool
      );
    }
    if (arch === 'foodie') {
      return pickUniqueReply(
        [
          `${subjHandle} wait if you’re buying extra ramen toppings I am literally already putting my shoes on!!`,
          `Calling dibs on the victory parfait spot tonight, ${subjHandle}! ${raceName} treated us well!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalPursePool
      );
    }
    if (reactor.role === 'roommate') {
      return pickUniqueReply(
        [
          `Hahaha please tell me there’s a little snack budget left for your hardworking roommate, ${subjHandle}!`,
          `Back at ${dormName} we accept victory payouts in fancy tea bags and melon bread, ${subjHandle}!`,
        ],
        baseSeed,
        ctx.usedTexts,
        generalPursePool
      );
    }
    return pickUniqueReply(generalPursePool, baseSeed, ctx.usedTexts);
  }

  if (ctx.kind === 'preview') {
    if (reactor.role === 'rival') {
      return pickUniqueReply(
        [
          `Everyone’s circling ${raceName} on the calendar for a reason, ${subjHandle}. Let’s give the stands a battle worth remembering.`,
          `Don’t leave anything in reserve when ${raceName} breaks, ${subjHandle}—I’ll be tracking your silks every meter.`,
          `Ready to see what you bring to ${trackName} for ${raceName}, ${subjHandle}. No holding back.`,
        ],
        `${baseSeed}:prev`,
        ctx.usedTexts
      );
    }
    return pickUniqueReply(
      [
        `Count on me cheering loud when ${raceName} kicks off, ${subjHandle}!`,
        `Your final split times looked crisp this week, ${subjHandle}—go tear up ${raceName}!`,
        `Can’t wait to watch you shine at ${trackName}, ${subjHandle}!`,
      ],
      `${baseSeed}:prev`,
      ctx.usedTexts
    );
  }

  if (reactor.role === 'roommate') {
    return pickUniqueReply(
      [
        `Leave room at ${dormName} tonight, ${subjHandle}—we’re comparing training logs after dinner!`,
        `Honestly, hearing your alarms go off early at ${dormName} paid off—keep pacing smart, ${subjHandle}!`,
        `Tea’s steeping back at the room whenever you wrap cooldown, ${subjHandle}!`,
        `Just save me the window seat when we unwind at ${dormName} later, ${subjHandle}!`,
      ],
      `${baseSeed}:daily-rm`,
      ctx.usedTexts
    );
  }
  if (reactor.role === 'rival') {
    return pickUniqueReply(
      [
        `Looking sharp today, ${subjHandle}. Just don’t let up—I’m putting in double reps on my end too.`,
        `Saw your splits from trackside, ${subjHandle}. Next time we share a gate, neither of us holds back.`,
        `Keep polishing that stride, ${subjHandle}—it makes beating you on race day way sweeter.`,
        `Good rhythm out there today, ${subjHandle}. Hope you’re ready when our schedules cross again.`,
      ],
      `${baseSeed}:daily-riv`,
      ctx.usedTexts
    );
  }
  if (reactor.role === 'friend') {
    return pickUniqueReply(
      [
        `That sounds so much like you today, ${subjHandle}—save a seat at lunch later!`,
        `Right beside you on the rail whenever you need a sparring partner, ${subjHandle}!`,
        `Always love seeing your daily updates, ${subjHandle}—let’s crush tomorrow’s block too!`,
        `Checking in after training? Count me in for a cooldown walk later, ${subjHandle}!`,
      ],
      `${baseSeed}:daily-fr`,
      ctx.usedTexts
    );
  }

  return pickUniqueReply(
    [
      `Save some energy for tomorrow’s turf block, ${subjHandle}!`,
      `Honestly that sounds so on-brand for you today, ${subjHandle}.`,
      `Drop the split times next time too, ${subjHandle}!`,
      `Rooting for your week ahead, ${subjHandle}—keep that pace steady!`,
    ],
    `${baseSeed}:daily`,
    ctx.usedTexts
  );
}

// ── Active Trainee Race Context Helpers ──────────────────────────────────────

function getTraineeTargetRaceIds(trainer?: WorldState['trainer']): Map<string, string[]> {
  const raceToTraineeIds = new Map<string, string[]>();
  if (!trainer?.trainees) return raceToTraineeIds;

  const push = (raceId: string | undefined, charId: string) => {
    if (!raceId) return;
    const cid = resolveCanonicalRaceId(raceId);
    const list = raceToTraineeIds.get(cid) || [];
    if (!list.includes(charId)) list.push(charId);
    raceToTraineeIds.set(cid, list);
  };

  for (const [charId, tr] of Object.entries(trainer.trainees)) {
    if (
      !tr ||
      tr.careerStatus === 'retired-manual' ||
      tr.careerStatus === 'retired-injury' ||
      tr.careerStatus === 'completed-ura' ||
      tr.careerStatus === 'completed-scenario'
    ) {
      continue;
    }
    push(tr.scheduledRaceId, charId);
    for (const obj of tr.objectives || []) {
      if (obj.completed || obj.category !== 'career') continue;
      push(obj.targetRaceId, charId);
      for (const tid of obj.targetRaceIds || []) push(tid, charId);
    }
  }
  return raceToTraineeIds;
}

function findRacesForDayCoverage(
  simMonth: number,
  simDay: number,
  trainer?: WorldState['trainer']
): Array<{ race: RaceEvent; daysAway: number; targetCharIds: string[] }> {
  const targetMap = getTraineeTargetRaceIds(trainer);
  const activeCountries = new Set<string>(['Japan']);
  for (const tr of Object.values(trainer?.trainees || {})) {
    if (tr?.currentLocationCountry) activeCountries.add(tr.currentLocationCountry);
    if (tr?.overseasTrip?.active && tr.overseasTrip.country) activeCountries.add(tr.overseasTrip.country);
  }

  const hits: Array<{ race: RaceEvent; daysAway: number; targetCharIds: string[]; score: number }> = [];

  for (const race of ALL_RACES_CALENDAR) {
    const cid = resolveCanonicalRaceId(race.id);
    const targetCharIds = targetMap.get(cid) || [];
    const daysAway = getCyclicDaysUntil(simMonth, simDay, race.month, race.day);
    const country = race.country || 'Japan';

    const isMajorG1 = race.grade === 'G1';
    const isRelevantG2 =
      race.grade === 'G2' && (country === 'Japan' || activeCountries.has(country) || targetCharIds.length > 0);
    const isRelevantG3 =
      race.grade === 'G3' && (targetCharIds.length > 0 || (activeCountries.has(country) && country !== 'Japan'));

    let matchedWindow = false;
    if (isMajorG1 && (daysAway === 5 || daysAway === 2 || daysAway === 0)) {
      matchedWindow = true;
    } else if ((isRelevantG2 || targetCharIds.length > 0) && (daysAway === 3 || daysAway === 0)) {
      matchedWindow = true;
    } else if (isRelevantG3 && daysAway === 1) {
      matchedWindow = true;
    }

    if (!matchedWindow) continue;

    let score = race.grade === 'G1' ? 100 : race.grade === 'G2' ? 60 : 35;
    if (targetCharIds.length > 0) score += 80;
    if (daysAway === 0) score += 35;
    else if (daysAway === 2 || daysAway === 1) score += 18;
    if (activeCountries.has(country)) score += 20;

    hits.push({ race, daysAway, targetCharIds, score });
  }

  return hits
    .sort((a, b) => b.score - a.score || a.daysAway - b.daysAway)
    .slice(0, 2)
    .map(({ race, daysAway, targetCharIds }) => ({ race, daysAway, targetCharIds }));
}

function buildRacePreviewPostForDay(params: {
  race: RaceEvent;
  daysAway: number;
  targetCharIds: string[];
  dayNumber: number;
  simYear: number;
  createdAt: string;
}): { post: PostItem; eventKey: string } {
  const { race, daysAway, targetCharIds, dayNumber, simYear, createdAt } = params;
  const country = race.country || 'Japan';
  const isIntl = country !== 'Japan' || race.region === 'international';
  const gradeLabel = getRaceGradeLabel(race.grade, country);
  const seed = `preview:${race.id}:${simYear}:w${daysAway}:d${dayNumber}`;
  const eventKey = `race-preview:${race.id}:${simYear}:w${daysAway}`;

  const outlet = isIntl
    ? mediaByHandle('SkySportsRacing')
    : daysAway === 0
      ? mediaByHandle('URA_Press')
      : race.grade === 'G1'
        ? mediaByHandle('ESPNTurf')
        : mediaByHandle('TurfPulse');

  const histWinners = getHistoricalWinnersForRace(race.id);
  const histRivalries = getHistoricalRivalriesForRace(race.id);
  const histSample = histWinners.length > 0 ? seededPick(histWinners, `${seed}:hw`) : undefined;
  const histChamp = histSample?.winnerCharId ? CHARACTER_BY_ID[histSample.winnerCharId] : undefined;

  // Identify realistic contenders: player's targeted trainees first, else historical champs or generation stars
  const contenderChars: UmamusumeCharacter[] = [];
  for (const tid of targetCharIds) {
    const ch = CHARACTER_BY_ID[tid];
    if (ch && !contenderChars.some((c) => c.id === ch.id)) contenderChars.push(ch);
  }
  if (contenderChars.length > 0) {
    const rivalIds = getDocumentedRivalsForCharacter(contenderChars[0].id);
    for (const rid of rivalIds) {
      const rch = CHARACTER_BY_ID[rid];
      if (rch && !contenderChars.some((c) => c.id === rch.id)) {
        contenderChars.push(rch);
        break;
      }
    }
  }
  if (histChamp && !contenderChars.some((c) => c.id === histChamp.id)) {
    contenderChars.push(histChamp);
  }
  if (contenderChars.length < 2) {
    const surfaceTag = race.surface;
    const pool = UMAMUSUME_CHARACTERS.filter(
      (c) =>
        c.status !== 'npc' &&
        !contenderChars.some((x) => x.id === c.id) &&
        (surfaceTag !== 'Dirt' || c.tags.some((t) => /dirt|sand|mile|sprint/i.test(t)))
    );
    const picked = seededPick(pool.length > 0 ? pool : UMAMUSUME_CHARACTERS, `${seed}:contender`);
    contenderChars.push(picked);
  }

  const c1 = contenderChars[0];
  const c2 = contenderChars[1];
  const purseInfo = getVerifiedRacePurseInfo(race);
  const purseClause =
    purseInfo.hasNumericPurse ? ` First-place stakes sit at ${purseInfo.displayLabel}.` : '';
  const histNote =
    histRivalries.length > 0
      ? ` Analysts note echoes of ${histRivalries[0].title}.`
      : histSample
        ? ` Past archive highlight: ${histSample.winnerName} (${histSample.year}).`
        : '';
  const entryMentions =
    targetCharIds.length > 0 && c1
      ? ` Confirmed on the watch-sheet: @${c1.handle}${c2 ? ` alongside @${c2.handle}` : ''}.`
      : c1 && c2
        ? ` Early form watch centers on @${c1.handle} and @${c2.handle}.`
        : c1
          ? ` Spotlight tracking @${c1.handle}.`
          : '';

  let headline = '';
  if (daysAway === 0) {
    const raceDayHeadlines = [
      `RACE DAY BULLETIN — ${race.name} (${gradeLabel} · ${country}) kicks off today at ${race.racetrack} over ${race.surface} ${race.distance}.${entryMentions}${purseClause} Final paddock calls coming soon.`,
      `GATE OPEN SOON: ${race.name} (${gradeLabel}) takes center stage at ${race.racetrack} today (${race.surface} ${race.distance}).${entryMentions}${purseClause}${histNote}`,
      `TODAY AT ${race.racetrack.toUpperCase()}: Eyes lock onto ${race.name} (${gradeLabel} · ${country}).${entryMentions}${purseClause} Trackside anticipation is at fever pitch.`,
    ];
    headline = seededPick(raceDayHeadlines, `${seed}:h0`);
  } else if (daysAway <= 2) {
    const countdownHeadlines = [
      `FINAL COUNTDOWN (${daysAway}d) — ${race.name} (${gradeLabel}) at ${race.racetrack} (${race.surface} ${race.distance}). Final morning trackwork splits look sharp ahead of the gate.${entryMentions}${histNote}`,
      `${race.grade === 'G1' ? 'G1 SPOTLIGHT' : 'GRADED WATCH'} (${daysAway}d out): Excitement builds for ${race.name} (${gradeLabel}) at ${race.racetrack}.${entryMentions}${purseClause}${histNote}`,
      `${daysAway} DAYS UNTIL POST: Paddock analysts are zeroing in on ${race.name} (${gradeLabel} · ${race.distance} ${race.surface}).${entryMentions}${histNote}`,
    ];
    headline = seededPick(countdownHeadlines, `${seed}:h2`);
  } else {
    const leadupHeadlines = [
      `THIS WEEK ON THE CALENDAR (${daysAway}d out): ${race.name} (${gradeLabel} · ${country}) over ${race.racetrack}’s ${race.surface} ${race.distance} course.${entryMentions}${purseClause}${histNote}`,
      `${race.grade === 'G1' ? 'MAJOR G1 ANTICIPATION' : 'STAKES OUTLOOK'} (${daysAway}d): Prep workouts sharpen across Tracen ahead of ${race.name} at ${race.racetrack}.${entryMentions}${purseClause}${histNote}`,
      `EYES ON ${race.name.toUpperCase()} (${daysAway}d away): ${gradeLabel} tactics over ${race.racetrack}’s ${race.distance} ${race.surface} are already sparking debate.${entryMentions}${histNote}`,
    ];
    headline = seededPick(leadupHeadlines, `${seed}:h5`);
  }

  const metrics = scalePostMetrics(2_200_000, true, seed, race.grade === 'G1' ? 1.35 : 1.0);
  const replies: ReplyItem[] = [];

  if (c1) {
    const c1Words =
      daysAway === 0
        ? `Everything we drilled this week comes down to today’s gate at ${race.racetrack}. Ready to run my race.`
        : `Final adjustments for ${race.name} are right on schedule. See everyone at ${race.racetrack}!`;
    replies.push({
      id: `rep-${hashString(`${seed}:c1`).toString(36)}`,
      authorId: c1.id,
      content: c1Words,
      createdAt: new Date(Date.parse(createdAt) + 4_000).toISOString(),
      likes: scaleReplyLikes(metrics.likes, c1.baseFollowers, false, `${seed}:r1`),
      likedByUser: false,
    });
  }
  if (c2) {
    const rivals = c1 ? getDocumentedRivalsForCharacter(c1.id).includes(c2.id) : false;
    const c2Words = rivals && c1
      ? `Don’t think I’m letting @${c1.handle} steal the spotlight on ${race.racetrack}’s homestretch.`
      : `${race.racetrack} ${race.distance} never forgives slow starts—looking forward to a serious test.`;
    replies.push({
      id: `rep-${hashString(`${seed}:c2`).toString(36)}`,
      authorId: c2.id,
      content: c2Words,
      createdAt: new Date(Date.parse(createdAt) + 8_000).toISOString(),
      likes: scaleReplyLikes(metrics.likes, c2.baseFollowers, false, `${seed}:r2`),
      likedByUser: false,
    });
  }
  const fan = seededPick(FAN_NPCS, `${seed}:fan`);
  replies.push({
    id: `rep-${hashString(`${seed}:fan`).toString(36)}`,
    authorId: 'npc',
    npcAuthor: fan,
    content:
      daysAway === 0
        ? `${race.name} morning hype is unreal—${race.racetrack} grandstands are going to shake today`
        : `${c1 ? `${c1.name} ` : ''}at ${race.racetrack} over ${race.distance} is must-watch racing`,
    createdAt: new Date(Date.parse(createdAt) + 12_000).toISOString(),
    likes: scaleReplyLikes(metrics.likes, 0, true, `${seed}:rfan`),
    likedByUser: false,
  });

  const tag = raceHashtag(race);
  const post: PostItem = {
    id: `post-dyn-${hashString(eventKey).toString(36)}`,
    authorId: 'npc',
    npcAuthor: outlet,
    content: headline,
    createdAt,
    dayPosted: dayNumber,
    likes: metrics.likes,
    reposts: metrics.reposts,
    views: metrics.views,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: [tag, isIntl ? 'InternationalTurf' : 'TwinkleSeries'],
    eventTitle: `${race.name} Preview`,
    feedCategory: 'race-preview',
    raceId: race.id,
    eventKey,
    totalReplies: metrics.totalReplies,
    replies,
  };

  return { post, eventKey };
}

function pickNonRepeatingLine(
  candidates: readonly string[],
  recentTexts: string[],
  seed: string
): string {
  const valid = candidates.filter((c) => c.trim().length > 0);
  if (valid.length === 0) return '';
  if (recentTexts.length === 0) return seededPick(valid, seed);

  const recentPrefixes = new Set(recentTexts.map((t) => t.slice(0, 26).toLowerCase()));
  const recentFull = new Set(recentTexts.map((t) => t.toLowerCase()));

  const fresh = valid.filter(
    (c) => !recentFull.has(c.toLowerCase()) && !recentPrefixes.has(c.slice(0, 26).toLowerCase())
  );
  if (fresh.length > 0) return seededPick(fresh, `${seed}:fresh`);

  const recent5Prefixes = new Set(recentTexts.slice(0, 5).map((t) => t.slice(0, 26).toLowerCase()));
  const fresh5 = valid.filter(
    (c) => !recentFull.has(c.toLowerCase()) && !recent5Prefixes.has(c.slice(0, 26).toLowerCase())
  );
  if (fresh5.length > 0) return seededPick(fresh5, `${seed}:fresh5`);

  const recent2Prefixes = new Set(recentTexts.slice(0, 2).map((t) => t.slice(0, 26).toLowerCase()));
  const fresh2 = valid.filter(
    (c) => !recent2Prefixes.has(c.slice(0, 26).toLowerCase())
  );
  if (fresh2.length > 0) return seededPick(fresh2, `${seed}:fresh2`);

  const nonExact = valid.filter((c) => !recentFull.has(c.toLowerCase()));
  return seededPick(nonExact.length > 0 ? nonExact : valid, `${seed}:fallback`);
}

function formatTraineeStatLabel(stat?: string): string {
  switch (stat) {
    case 'speed':
      return 'top-end speed drills';
    case 'stamina':
      return 'long stamina tempo work';
    case 'power':
      return 'acceleration and hill bursts';
    case 'guts':
      return 'neck-and-neck grit blocks';
    case 'wit':
      return 'race-IQ film and pacing study';
    default:
      return 'track conditioning';
  }
}

function buildContextAwareTraineeLines(params: {
  author: UmamusumeCharacter;
  arch: VoiceArchetype;
  trRecord: TraineeRecord | undefined;
  sim: ReturnType<typeof dayNumberToSimDate>;
  world: WorldState;
}): string[] {
  const { author, arch, trRecord, sim, world } = params;
  const lines: string[] = [];
  if (!trRecord) return lines;

  // 1) Racing history reflections (wins, podiums, setbacks)
  const latestRace =
    trRecord.raceHistory && trRecord.raceHistory.length > 0
      ? trRecord.raceHistory[trRecord.raceHistory.length - 1]
      : undefined;
  if (latestRace) {
    if (latestRace.status === 'won') {
      if (arch === 'shy') {
        lines.push(
          `Still thinking back on crossing first in ${latestRace.raceName} at ${latestRace.racetrack}…! That feeling makes every morning lap at ${author.dorm} worth it.`
        );
      } else if (arch === 'tsundere') {
        lines.push(
          `Not that I’m still replaying our ${latestRace.raceName} win or anything—okay fine, the finish tape at ${latestRace.racetrack} was pretty decent.`
        );
      } else if (arch === 'analytical') {
        lines.push(
          `Post-race review of ${latestRace.raceName} (#1/${latestRace.fieldSize}): clean transition out of the final corner confirms our conditioning trajectory.`
        );
      } else {
        lines.push(
          `Still buzzing from ${latestRace.raceName} at ${latestRace.racetrack}! Now locking my sights onto whatever hurdle comes next (${trRecord.totalWins} career ${trRecord.totalWins === 1 ? 'win' : 'wins'} and counting!).`
        );
      }
    } else if (latestRace.status === 'placed') {
      lines.push(
        `Keeping that #${latestRace.finishPosition} finish in ${latestRace.raceName} taped inside my locker—so close to #1 at ${latestRace.racetrack}, I’m turning that hunger into today’s stride!`
      );
    } else {
      lines.push(
        `Looking honestly at our #${latestRace.finishPosition} run in ${latestRace.raceName} (${latestRace.racetrack})—every tough race shows exactly where to tighten up next.`
      );
    }
  }

  // 2) Upcoming scheduled race or target objective anticipation
  const nextTargetId =
    trRecord.scheduledRaceId ||
    trRecord.objectives?.find((o) => !o.completed && o.category === 'career')?.targetRaceId ||
    trRecord.targetGoalRaceId;
  if (nextTargetId) {
    const targetRace = ALL_RACES_CALENDAR.find((r) => r.id === resolveCanonicalRaceId(nextTargetId));
    if (targetRace) {
      lines.push(
        `Dialing in ${author.runningStyle.toLowerCase()} pace ahead of ${targetRace.name} (${targetRace.distance} ${targetRace.surface} at ${targetRace.racetrack})—every ${sim.weekday} drill counts toward that gate!`
      );
    }
  }

  // 3) Recent training / recreation / skill / objective activity
  const latestAct =
    trRecord.history && trRecord.history.length > 0
      ? trRecord.history[trRecord.history.length - 1]
      : undefined;
  if (latestAct) {
    if (latestAct.kind === 'training') {
      const statDesc = formatTraineeStatLabel(latestAct.stat);
      lines.push(
        `Wrapped ${statDesc} on ${sim.formattedMonthDay} with ${trRecord.mood.toLowerCase()} spirits—${author.dorm} cooldown feels earned tonight!`
      );
    } else if (latestAct.kind === 'skill' || latestAct.kind === 'evolve-skill') {
      lines.push(
        `Something finally clicked in timing practice—putting ${latestAct.title || 'a new race tactic'} straight into live pace simulations this week!`
      );
    } else if (latestAct.kind === 'shrine' || latestAct.kind === 'crane-game' || latestAct.kind === 'recreation') {
      lines.push(
        `Took a breather off the main track (${latestAct.title || 'campus outing'}) on ${sim.formattedMonthDay}—clearer head already helps my rhythm back on the turf!`
      );
    }
  }

  // 4) Achievements & user-trainer shoutouts when Bond/Affinity is warm
  if ((trRecord.g1Wins || 0) >= 1 && trRecord.learnedSkillIds.length > 0) {
    const userHandle = world.persona?.handle ? ` with @${world.persona.handle}` : '';
    lines.push(
      `Reviewing our trophy case (${trRecord.g1Wins} G1 ${trRecord.g1Wins === 1 ? 'crown' : 'crowns'})${userHandle} reminds me how far we’ve come since Day 1—still hungry for more!`
    );
  }

  // 5) Peak stat focus & personality trait angles
  const statPairs: Array<[string, number]> = [
    ['Speed', trRecord.stats.speed],
    ['Stamina', trRecord.stats.stamina],
    ['Power', trRecord.stats.power],
    ['Guts', trRecord.stats.guts],
    ['Wit', trRecord.stats.wit],
  ];
  statPairs.sort((a, b) => b[1] - a[1]);
  const topStat = statPairs[0];
  if (topStat && topStat[1] >= 150) {
    lines.push(
      `Putting my ${topStat[0].toLowerCase()} foundation to work on ${sim.weekday}—keeping ${author.runningStyle.toLowerCase()} form locked in all the way to the wire.`
    );
  }

  if (author.tags && author.tags.length > 0) {
    const mainTrait = author.tags[0];
    lines.push(
      `Back at ${author.dorm} logging notes on ${sim.formattedMonthDay}. Everybody calls it "${mainTrait}", I just call it showing up ready every ${sim.weekday}.`
    );
  }

  const nextObjective = trRecord.objectives?.find((o) => !o.completed);
  if (nextObjective) {
    lines.push(
      `Eyeing the next milestone on our whiteboard (${nextObjective.title})—one clean session at a time toward the gate!`
    );
  }

  return lines;
}

function buildDailyLivingPostForDay(params: {
  dayNumber: number;
  epoch: string;
  world: WorldState;
  createdAt: string;
  slot: number;
  existingPosts?: PostItem[];
}): { post: PostItem; eventKey: string } {
  const { dayNumber, epoch, world, createdAt, slot, existingPosts = [] } = params;
  const sim = dayNumberToSimDate(dayNumber, epoch);
  const eventKey = `daily-feed:${dayNumber}:s${slot}`;
  const seed = `${world.world?.name || 'umax'}:${eventKey}:${sim.dateKey}`;

  // Choose candidate pool weighted gently toward trainees, followed Umas, or vibrant cast
  const traineeIds = Object.keys(world.trainer?.trainees || {}).filter((id) => {
    const status = world.trainer?.trainees?.[id]?.careerStatus;
    return Boolean(CHARACTER_BY_ID[id]) && status !== 'retired-manual' && status !== 'retired-injury';
  });
  const followedIds = Object.entries(world.relations || {})
    .filter(([, r]) => r?.following)
    .map(([id]) => id)
    .filter((id) => Boolean(CHARACTER_BY_ID[id]));
  const activePoolIds = Array.from(new Set([...traineeIds, ...followedIds]));
  const playableRoster = UMAMUSUME_CHARACTERS.filter((c) => c.status !== 'npc');

  // Every ~3rd day / slot 1 can be a Tracen media/gossip campus dispatch for variety
  if (slot === 1 && dayNumber % 3 === 0) {
    const gossipOrLore = mediaByHandle(dayNumber % 6 === 0 ? 'TracenTea' : 'TracenAcademy');
    const u1 =
      activePoolIds.length > 0 && seededFloat(`${seed}:u1pref`) < 0.55
        ? CHARACTER_BY_ID[seededPick(activePoolIds, `${seed}:u1`)] || seededPick(playableRoster, `${seed}:u1b`)
        : seededPick(playableRoster, `${seed}:u1`);
    const u2Candidates = pickRelationshipReactors(u1.id, {
      relations: world.relations,
      maxCount: 2,
      seed: `${seed}:rel`,
    });
    const u2 = u2Candidates[0]?.char || seededPick(playableRoster.filter((c) => c.id !== u1.id), `${seed}:u2`);

    const isTea = gossipOrLore.mediaCategory === 'gossip';
    const content = isTea
      ? `${sim.formattedMonthDay} campus update: Trackside observers spotted @${u1.handle} and @${u2.handle} turning a routine ${sim.season.toLowerCase()} cooldown lap into an unscheduled sprint duel near the Fuchu trees.`
      : `${sim.formattedMonthDay} Academy Bulletin: Main track lanes rated crisp for ${sim.season} morning sessions. @${u1.handle} and @${u2.handle} logged clean interval blocks under clear ${sim.weekday} skies.`;
    const metrics = scalePostMetrics(2_200_000, true, seed);
    return {
      eventKey,
      post: {
        id: `post-dyn-${hashString(eventKey).toString(36)}`,
        authorId: 'npc',
        npcAuthor: gossipOrLore,
        content,
        createdAt,
        dayPosted: dayNumber,
        likes: metrics.likes,
        reposts: metrics.reposts,
        views: metrics.views,
        likedByUser: false,
        repostedByUser: false,
        bookmarkedByUser: false,
        hashtags: [isTea ? 'TracenTea' : 'TracenAcademy', `${sim.season}Prep`],
        feedCategory: 'media',
        eventKey,
        totalReplies: metrics.totalReplies,
        replies: [
          {
            id: `rep-${hashString(`${seed}:r1`).toString(36)}`,
            authorId: u1.id,
            content: isTea
              ? `Look, @${u2.handle} started accelerating near the bench first!!`
              : `Morning footing felt super responsive out there today.`,
            createdAt: new Date(Date.parse(createdAt) + 4_000).toISOString(),
            likes: scaleReplyLikes(metrics.likes, u1.baseFollowers, false, `${seed}:r1`),
            likedByUser: false,
          },
          {
            id: `rep-${hashString(`${seed}:r2`).toString(36)}`,
            authorId: u2.id,
            content: isTea
              ? `Nobody calls a friendly stride check a "duel" unless they got caught trying to win!`
              : `Great pacing session—let’s keep that rhythm through the weekend.`,
            createdAt: new Date(Date.parse(createdAt) + 9_000).toISOString(),
            likes: scaleReplyLikes(metrics.likes, u2.baseFollowers, false, `${seed}:r2`),
            likedByUser: false,
          },
        ],
      },
    };
  }

  const author =
    traineeIds.length > 0 && seededFloat(`${seed}:trpref`) < 0.52
      ? CHARACTER_BY_ID[seededPick(traineeIds, `${seed}:auth-tr`)] || seededPick(playableRoster, `${seed}:authb`)
      : activePoolIds.length > 0 && seededFloat(`${seed}:pref`) < 0.65
        ? CHARACTER_BY_ID[seededPick(activePoolIds, `${seed}:auth`)] || seededPick(playableRoster, `${seed}:authb`)
        : seededPick(playableRoster, `${seed}:auth`);

  const arch = inferVoiceArchetype(author);
  const trRecord = world.trainer?.trainees?.[author.id];
  const overseasCountry =
    trRecord?.overseasTrip?.active && trRecord.overseasTrip.country ? trRecord.overseasTrip.country : null;

  const dailyPromptsByArchetype: Record<VoiceArchetype, string[]> = {
    regal: [
      `${sim.formattedMonthDay} morning drills complete. Proper posture on the bends makes the whole ${sim.season.toLowerCase()} season fall into line.`,
      `Even on an ordinary ${sim.weekday} at ${author.dorm}, standards remain non-negotiable. Back to black tea and film study.`,
      `Watched three replays from the inner rail before breakfast—precision in the first furlong shapes the entire stretch.`,
      `Elegance at full speed comes from calm habits when nobody is in the stands.`,
    ],
    chaotic: [
      `Quick ${sim.weekday} survey: if I sprint backwards down the ${author.dorm} hall before lunch does that count as tactical cross-training?`,
      `Today’s forecast on ${sim.formattedMonthDay}: 100% chance of questionable training shortcuts and undefeated cafeteria luck.`,
      `Attempted to race my own shadow down the backstretch—photo finish went to the vending machine by a nose.`,
      `Breaking news from ${author.dorm}: whoever stole the last pudding owes me a 400m sprint duel by sunset!!`,
    ],
    tsundere: [
      `I’m NOT logging extra uphill sprints on a ${sim.weekday} just to show off—my split times simply demanded tightening. That’s all!`,
      `${sim.season} wind on the backstretch is annoying, not that it slowed my stride down today.`,
      `If anybody noticed me still stretching past curfew at ${author.dorm}, mind your own splits!`,
      `Fine, today’s ${author.runningStyle.toLowerCase()} drills weren’t awful—happy now?!`,
    ],
    sunshine: [
      `Good morning everyone!! ${sim.formattedMonthDay} turf smelled SO fresh today—felt like I could run three extra laps just for fun!`,
      `Smiling through every drill this ${sim.weekday}! Who’s grabbing honey toast at the cafeteria after cooldown?!`,
      `Just cheered on three teammates wrapping their time trials—Tracen track energy is unbeatable today!!`,
      `New laces tied, ${sim.season.toLowerCase()} breeze rolling in—let’s turn today’s sweat into tomorrow’s roar!!`,
    ],
    shy: [
      `Quiet ${sim.weekday} practice done… The ${sim.season.toLowerCase()} air on ${sim.formattedMonthDay} actually felt really calm out on the outer lane.`,
      `Writing down today’s pacing notes at ${author.dorm}. Step by step, I’ll keep improving…`,
      `Someone left a warm drink on my locker bench after interval drills today… thank you, whoever it was.`,
      `Practiced corner entry timing three times until my breathing finally settled—small wins count too.`,
    ],
    analytical: [
      `${sim.formattedMonthDay} track metrics: final 400m cadence improved smoothly against last week’s baseline. Conditioning curve looks promising.`,
      `Adjusting interval recovery ratios for ${sim.season} humidity. Data beats guesswork every single ${sim.weekday}.`,
      `Comparing ${author.runningStyle.toLowerCase()} split efficiency on firm vs yielding turf before next entry declarations.`,
      `Clean biomechanical feedback across today’s three sets—ready to push peak velocity slightly higher on Friday.`,
    ],
    foodie: [
      `Ran twelve crisp kilometers under ${sim.formattedMonthDay} skies—pretty sure that legally qualifies for a double lunch portion today.`,
      `Post-training aroma drifting from the ${author.dorm} kitchen right now has higher acceleration than my final kick.`,
      `Fuel check: three carrot buns before hill work, massive curry bowl after—my stamina bar approves.`,
      `Somebody mentioned limited-edition strawberry parfaits down by the station and my ${sim.weekday} cooldown pace accidentally hit sprint speed.`,
    ],
    gyaru: [
      `${sim.formattedMonthDay} vibe check ✨ nailed my morning drills AND still had time to swap playlists before second period!`,
      `Okay lowkey ${sim.weekday} turf hit different today?? Big ${sim.season} main-character energy incoming 🔥`,
      `Fresh ribbon, sharper kick, zero mid-lap drama—pretty much peak Tracen Tuesday right here ✨`,
      `Tell me why hill sprints feel 40% faster when the morning sun hits the ${author.dorm} courtyard just right!!`,
    ],
    knight: [
      `${sim.formattedMonthDay} morning duty logged without a single shortcut! Honing form for whatever gate awaits next.`,
      `A ${sim.weekday} spent polishing corner mechanics is never wasted. Keeping stride sharp and spirit steady!`,
      `Sweat dries cleanly when you know every rep protects your promise to the team.`,
      `Challenged the steepest slope behind Tracen until sunset—no backing down this ${sim.season.toLowerCase()}!`,
    ],
    cool: [
      `Wrapped ${sim.formattedMonthDay} turf sets early. Kept the split clean, skipped the noise.`,
      `${sim.season} air is crisp this ${sim.weekday}. Quiet track, solid cadence.`,
      `Two fast furlongs before dusk. Legs feel light.`,
      `Film reviewed, spikes wiped, schedule on track. Ready for tomorrow.`,
    ],
    warm: [
      `Finished ${sim.formattedMonthDay} practice feeling grateful for everyone pushing side-by-side on the main track today.`,
      `Warm tea and training logs back at ${author.dorm}—nothing beats a steady ${sim.weekday} leading into race season.`,
      `Laughing with friends between cooldown stretches reminds me why I love running at Tracen.`,
      `Steady breath, honest miles, and cheering teammates along the rail—that’s a good day in my book.`,
    ],
  };

  const contextLines = buildContextAwareTraineeLines({
    author,
    arch,
    trRecord,
    sim,
    world,
  });

  const authorRecentTexts = existingPosts
    .filter((p) => p.authorId === author.id)
    .slice(0, 14)
    .map((p) => p.content);
  const allRecentTexts = existingPosts.slice(0, 18).map((p) => p.content);

  let bodyText = '';
  if (overseasCountry) {
    bodyText = pickNonRepeatingLine(
      [
        `${sim.formattedMonthDay} dispatch from ${overseasCountry}: ${sim.season} training turf here has its own rhythm—still dialing in my stride every morning!`,
        `Morning work in ${overseasCountry} hits completely differently—longer bends, new air, same dream under the silks!`,
      ],
      [...authorRecentTexts, ...allRecentTexts],
      `${seed}:overseas`
    );
  } else if (contextLines.length > 0 && seededFloat(`${seed}:ctxpick`) < 0.65) {
    bodyText = pickNonRepeatingLine(
      [...contextLines, ...dailyPromptsByArchetype[arch]],
      [...authorRecentTexts, ...allRecentTexts],
      `${seed}:ctx`
    );
  } else {
    bodyText = pickNonRepeatingLine(
      [...dailyPromptsByArchetype[arch], ...contextLines],
      [...authorRecentTexts, ...allRecentTexts],
      `${seed}:line`
    );
  }

  const reactors = pickRelationshipReactors(author.id, {
    relations: world.relations,
    maxCount: 2,
    seed: `${seed}:reactors`,
  });
  const metrics = scalePostMetrics(author.baseFollowers, false, seed);
  const usedDailyReplyTexts = new Set<string>();
  const replies: ReplyItem[] = reactors.map((rc, idx) => ({
    id: `rep-${hashString(`${seed}:r${idx}`).toString(36)}`,
    authorId: rc.char.id,
    content: formatReactorReplyContent(rc, author, {
      kind: 'daily',
      seed: `${seed}:rc${idx}`,
      usedTexts: usedDailyReplyTexts,
    }),
    createdAt: new Date(Date.parse(createdAt) + (idx + 1) * 5_000).toISOString(),
    likes: scaleReplyLikes(metrics.likes, rc.char.baseFollowers, false, `${seed}:rl${idx}`),
    likedByUser: false,
  }));

  if (seededFloat(`${seed}:fanadd`) < 0.75) {
    const fan = seededPick(FAN_NPCS, `${seed}:fan`);
    replies.push({
      id: `rep-${hashString(`${seed}:rfan`).toString(36)}`,
      authorId: 'npc',
      npcAuthor: fan,
      content: `${author.name} checking in on Day ${dayNumber} keeps the whole timeline alive`,
      createdAt: new Date(Date.parse(createdAt) + 18_000).toISOString(),
      likes: scaleReplyLikes(metrics.likes, 0, true, `${seed}:rfan`),
      likedByUser: false,
    });
  }

  const tag = overseasCountry
    ? cleanHashtag(`${overseasCountry}Camp`)
    : `${sim.season}Training`;

  return {
    eventKey,
    post: {
      id: `post-dyn-${hashString(eventKey).toString(36)}`,
      authorId: author.id,
      content: bodyText,
      createdAt,
      dayPosted: dayNumber,
      likes: metrics.likes,
      reposts: metrics.reposts,
      views: metrics.views,
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: [tag, 'TracenDaily'],
      feedCategory: 'daily',
      eventKey,
      totalReplies: metrics.totalReplies,
      replies,
    },
  };
}

// ── Public Day Progression Synchronizer ──────────────────────────────────────

export function syncFeedForDayTransition(
  world: WorldState,
  params: {
    fromDay: number;
    toDay: number;
    nowIso?: string;
    periodLabel?: string;
  }
): {
  posts: PostItem[];
  trends: TrendItem[];
  feedLifecycle: SocialFeedLifecycleState;
  addedPosts: PostItem[];
} {
  const epoch = world.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
  const existingPosts = Array.isArray(world.posts) ? world.posts : [];
  const prevLifecycle = world.feedLifecycle;
  const processedKeys = new Set<string>([
    ...(prevLifecycle?.processedEventKeys || []),
    ...existingPosts.map((p) => p.eventKey).filter((k): k is string => Boolean(k)),
  ]);

  const toDay = Math.max(1, Math.floor(params.toDay));
  const lastSynced = Math.max(1, prevLifecycle?.lastSyncedDay ?? params.fromDay ?? 1);

  const nowMs = params.nowIso ? Date.parse(params.nowIso) : Date.now();
  const maxExistingMs = existingPosts.reduce((mx, p) => {
    const t = Date.parse(p.createdAt || '');
    return Number.isFinite(t) && t > mx ? t : mx;
  }, 0);
  const monotonicBaseMs = Math.max(nowMs, maxExistingMs + 1000);

  const createdPosts: PostItem[] = [];
  let seq = 0;
  const nextIso = () => new Date(monotonicBaseMs + seq++ * 25_000).toISOString();

  if (toDay > lastSynced) {
    const gap = toDay - lastSynced;
    const recentFullStart = Math.max(lastSynced + 1, toDay - 5);

    for (let d = lastSynced + 1; d <= toDay; d++) {
      const sim = dayNumberToSimDate(d, epoch);
      const isRecentWindow = d >= recentFullStart || gap <= 7;

      // 1) Upcoming race media coverage (runs across the full skipped span for key G1/trainee dates!)
      const raceHits = findRacesForDayCoverage(sim.month, sim.day, world.trainer);
      for (const hit of raceHits) {
        const previewKey = `race-preview:${hit.race.id}:${sim.year}:w${hit.daysAway}`;
        if (processedKeys.has(previewKey)) continue;
        const built = buildRacePreviewPostForDay({
          race: hit.race,
          daysAway: hit.daysAway,
          targetCharIds: hit.targetCharIds,
          dayNumber: d,
          simYear: sim.year,
          createdAt: nextIso(),
        });
        processedKeys.add(built.eventKey);
        createdPosts.push(built.post);
      }

      // 2) Living campus / character post (dense in recent days, spaced on long multi-day jumps)
      if (isRecentWindow || d % 2 === 0) {
        const k0 = `daily-feed:${d}:s0`;
        if (!processedKeys.has(k0)) {
          const built0 = buildDailyLivingPostForDay({
            dayNumber: d,
            epoch,
            world,
            createdAt: nextIso(),
            slot: 0,
            existingPosts: [...createdPosts, ...existingPosts],
          });
          processedKeys.add(built0.eventKey);
          createdPosts.push(built0.post);
        }
        // Extra campus beat every 3rd day or on the exact destination day
        if (d === toDay || d % 3 === 0) {
          const k1 = `daily-period:${d}:s1`;
          const k1Legacy = `daily-feed:${d}:s1`;
          if (!processedKeys.has(k1Legacy) && !processedKeys.has(k1)) {
            const built1 = buildDailyLivingPostForDay({
              dayNumber: d,
              epoch,
              world,
              createdAt: nextIso(),
              slot: 1,
              existingPosts: [...createdPosts, ...existingPosts],
            });
            processedKeys.add(built1.eventKey);
            createdPosts.push(built1.post);
          }
        }
      }
    }
  } else if (params.periodLabel && toDay === lastSynced) {
    // Same-day period skip (Morning -> Afternoon / Night): add at most 1 fresh pulse if not already generated
    const periodSlug = params.periodLabel.toLowerCase().replace(/[^a-z0-9]/g, '');
    const kPeriod = `daily-period:${toDay}:${periodSlug}`;
    if (!processedKeys.has(kPeriod)) {
      const sim = dayNumberToSimDate(toDay, epoch);
      const traineeIds = Object.keys(world.trainer?.trainees || {}).filter((id) => Boolean(CHARACTER_BY_ID[id]));
      const fallbackPool = traineeIds.length > 0 ? traineeIds : UMAMUSUME_CHARACTERS.filter((c) => c.status !== 'npc').map((c) => c.id);
      const authorId = seededPick(fallbackPool, `${kPeriod}:auth`);
      const author = CHARACTER_BY_ID[authorId];
      if (author) {
        const metrics = scalePostMetrics(author.baseFollowers, false, kPeriod);
        const recentTexts = existingPosts.filter((p) => p.authorId === author.id).slice(0, 10).map((p) => p.content);
        const periodBody = pickNonRepeatingLine(
          [
            `${sim.formattedMonthDay} (${params.periodLabel}) check-in: wrapping up this block at ${author.dorm}—legs feel steady heading into tomorrow.`,
            `${params.periodLabel} cooldown at ${author.dorm} done! Tweaking ${author.runningStyle.toLowerCase()} pace rhythm while watching evening splits.`,
            `Quick ${params.periodLabel.toLowerCase()} update on ${sim.formattedMonthDay}—stretches finished, hydration good, keeping focus locked for what’s next!`,
          ],
          recentTexts,
          `${kPeriod}:text`
        );
        processedKeys.add(kPeriod);
        createdPosts.push({
          id: `post-dyn-${hashString(kPeriod).toString(36)}`,
          authorId: author.id,
          content: periodBody,
          createdAt: nextIso(),
          dayPosted: toDay,
          likes: metrics.likes,
          reposts: metrics.reposts,
          views: metrics.views,
          likedByUser: false,
          repostedByUser: false,
          bookmarkedByUser: false,
          hashtags: ['TracenDaily', `${sim.season}Prep`],
          feedCategory: 'daily',
          eventKey: kPeriod,
          totalReplies: metrics.totalReplies,
          replies: [],
        });
      }
    }
  }

  const mergedPosts = mergeAndRetainFeedPosts(createdPosts, existingPosts);
  const targetSim = dayNumberToSimDate(toDay, epoch);
  const raceTrends = getTrendingHashtagsForSimDate(
    targetSim.month,
    targetSim.day,
    getConfirmedRaceIds(world.raceRecords)
  );
  const seenTags = new Set<string>();
  const mergedTrends = [...raceTrends, ...(world.trends || [])]
    .filter((t) => {
      const key = t.tag.toLowerCase();
      if (seenTags.has(key)) return false;
      seenTags.add(key);
      return true;
    })
    .slice(0, 6);

  return {
    posts: mergedPosts,
    trends: mergedTrends,
    feedLifecycle: {
      lastSyncedDay: Math.max(lastSynced, toDay),
      processedEventKeys: Array.from(processedKeys).slice(-600),
    },
    addedPosts: createdPosts,
  };
}

// ── Post-Race Media, Victory/Result & Purse Coverage ─────────────────────────

function composeCharacterPostRaceText(params: {
  char: UmamusumeCharacter;
  race: RaceEvent;
  outcome: RaceDayOutcome;
  relation?: CharacterRelation;
  userHandle?: string;
  newlyCompleted?: TraineeObjective[];
  recentAuthorTexts?: string[];
  seed: string;
}): string {
  const { char, race, outcome, relation, userHandle, newlyCompleted, recentAuthorTexts = [], seed } = params;
  const arch = inferVoiceArchetype(char);
  const pos = outcome.finishPosition;
  const field = outcome.fieldSize;
  const isIntl = Boolean(outcome.isInternational && outcome.country && outcome.country !== 'Japan');
  const placeTag = isIntl ? `${outcome.racetrack || race.racetrack} (${outcome.country})` : race.racetrack;
  const aff = relation?.affinity ?? 0;
  const styleCue = char.runningStyle.toLowerCase();
  const traitTag = char.tags?.[0] ? `${char.tags[0]} drive` : `${styleCue} timing`;
  const trainerCredit =
    userHandle && (aff >= 30 || relation?.following)
      ? ` Couldn’t have timed that final gear without @${userHandle} in my corner.`
      : '';
  const skillMention =
    outcome.triggeredSkills.length > 0
      ? ` When ${outcome.triggeredSkills[0].replace(/^★\s*/, '')} clicked on the turn, the lane just opened up.`
      : '';
  const objNote =
    newlyCompleted && newlyCompleted.length > 0
      ? ` Goal cleared: ${newlyCompleted[0].title}!`
      : '';
  const uniqueCharSeed = `${seed}:${char.id}:${race.id}`;

  if (outcome.status === 'won') {
    const signOff = getCharacterSignOff(char, uniqueCharSeed);
    const byArch: Record<VoiceArchetype, string[]> = {
      regal: [
        `${race.name} at ${placeTag} is ours—1st out of ${field}!${skillMention}${trainerCredit} ${signOff}`,
        `Crowned #1 in ${race.name} over ${placeTag}’s ${race.distance}. When poise meets ${traitTag}, the wire answers.${trainerCredit} ${signOff}`,
        `Honored to claim ${race.name} (#1/${field})! The roaring ${placeTag} stands and ${char.dorm} pride carried every stride.${skillMention} ${signOff}`,
      ],
      chaotic: [
        `WE TOOK #1 IN ${race.name.toUpperCase()}!! ${field} runners tried to stop the express at ${placeTag} and got left in the dust!! ${signOff}`,
        `BREAKING: ${char.name} wins ${race.name} at ${placeTag} (#1/${field})!! Somebody check if my hooves broke the turf clock!! ${signOff}`,
        `First across the wire at ${race.name}!! Even ${placeTag}’s turn marshals couldn’t predict that ${styleCue} turbo burst!! ${signOff}`,
      ],
      tsundere: [
        `1st place in ${race.name} at ${placeTag}… obviously! Not like I was nervous before the gate or anything!${skillMention}${trainerCredit} ${signOff}`,
        `Hmph—#1 out of ${field} in ${race.name}! Anyone who doubted our ${styleCue} split down ${placeTag} can check the photo finish!${trainerCredit} ${signOff}`,
        `Took the ${race.name} crown at ${placeTag}, happy?!${objNote} Now don’t expect me to celebrate too loudly before cooldown! ${signOff}`,
      ],
      sunshine: [
        `I WON ${race.name}!! Crossing #1 at ${placeTag} felt like flying!!${objNote}${trainerCredit} ${signOff}`,
        `WE DID IT!! #1 out of ${field} in ${race.name} at ${placeTag}!! Every smile from the rail powered my kick!! ${signOff}`,
        `${race.name} champion at ${placeTag}!! Heart racing, crowd roaring, ${styleCue} stride singing!!${skillMention} ${signOff}`,
      ],
      shy: [
        `We finished #1/${field} in ${race.name}…! My heart is still pounding walking off the ${placeTag} turf…${trainerCredit} ${signOff}`,
        `I… I actually crossed the wire first in ${race.name} at ${placeTag}…!${objNote} Thank you for believing in my quiet pace… ${signOff}`,
        `Walking off ${placeTag} with #1 in ${race.name} feels like a dream…${skillMention}${trainerCredit} ${signOff}`,
      ],
      analytical: [
        `Result confirmed: #1/${field} in ${race.name} (${placeTag} ${race.distance}).${skillMention}${trainerCredit} ${signOff}`,
        `Race telemetry verified: optimal ${styleCue} split execution netted 1st in ${race.name} at ${placeTag}.${objNote} ${signOff}`,
        `Captured ${race.name} (#1/${field}) over ${race.distance} at ${placeTag}. Margin held cleanly through the 200m mark.${trainerCredit} ${signOff}`,
      ],
      foodie: [
        `First place in ${race.name} at ${placeTag}!! My legs gave everything on the final stretch—now somebody point me toward dinner!! ${signOff}`,
        `Took #1/${field} in ${race.name}! Winning at ${placeTag} burns serious calories—tonight’s ${char.dorm} victory feast is non-negotiable!! ${signOff}`,
        `Crossed #1 in ${race.name} with my stomach already cheering louder than ${placeTag}’s grandstands!!${skillMention} ${signOff}`,
      ],
      gyaru: [
        `NO WAY WE JUST WENT #1 AT ${race.name.toUpperCase()} ✨ ${placeTag} crowd was literally screaming!!${trainerCredit} ${signOff}`,
        `1st out of ${field} in ${race.name} at ${placeTag}?! Main character arc officially unlocked 🔥${objNote} ${signOff}`,
        `Snatched the ${race.name} crown down ${placeTag}’s straight like it was a runway ✨${skillMention} ${signOff}`,
      ],
      knight: [
        `Victory claimed at ${race.name} (#1/${field})! Every rep on the track answered when ${placeTag}’s straight opened.${skillMention} ${signOff}`,
        `Stood firm and seized #1 in ${race.name} at ${placeTag}! Honor to every rival in the ${field}-runner field.${trainerCredit} ${signOff}`,
        `The ${race.name} banner flies for our corner tonight (#1/${field})! Proof that honest ${traitTag} carries through the wire. ${signOff}`,
      ],
      cool: [
        `${race.name} — 1st of ${field} at ${placeTag}.${skillMention}${trainerCredit} ${signOff}`,
        `Took ${race.name} (#1) cleanly down ${placeTag}’s ${race.distance}.${objNote} ${signOff}`,
        `First across the line in ${race.name} at ${placeTag}. Kept the ${styleCue} pace steady to the finish. ${signOff}`,
      ],
      warm: [
        `Won ${race.name} at ${placeTag}! Hearing everyone down the rail carried me straight across #1.${objNote}${trainerCredit} ${signOff}`,
        `We brought home #1/${field} in ${race.name}! Thank you to everyone back at ${char.dorm} and trackside today.${skillMention} ${signOff}`,
        `Taking ${race.name} at ${placeTag} means the world—every stride felt shared with all of you!${trainerCredit} ${signOff}`,
      ],
    };
    return pickNonRepeatingLine(byArch[arch], recentAuthorTexts, `${uniqueCharSeed}:win`);
  }

  if (outcome.status === 'placed') {
    const posStr = pos === 2 ? '2nd' : '3rd';
    const byArch: Record<VoiceArchetype, string[]> = {
      regal: [
        `Finished ${posStr} (${pos}/${field}) in ${race.name} at ${placeTag}. Podium earned, though next time I intend to stand one step higher.`,
        `Claimed #${pos}/${field} in ${race.name}. Respect to today’s winner—I’ll sharpen my ${styleCue} timing for our next meeting.`,
      ],
      chaotic: [
        `${posStr} place in ${race.name}?! Almost clipped first at ${placeTag}—mark my words, next wire is mine!!`,
        `Landed #${pos}/${field} in ${race.name}! Ran out of runway at ${placeTag} by a hair—extending the track next time!!`,
      ],
      tsundere: [
        `Hmph… ${posStr} out of ${field} in ${race.name} at ${placeTag}. Close isn’t #1—I’m cleaning up that final straight immediately.`,
        `Don’t praise me for #${pos}/${field} in ${race.name}! Next gate at ${placeTag}, nobody’s finishing ahead of me!`,
      ],
      sunshine: [
        `Got ${posStr} place (#${pos}/${field}) in ${race.name}! So close to the front—that battle down ${placeTag} was electric!`,
        `Podium #${pos}/${field} in ${race.name}!! That homestretch roar at ${placeTag} gave me chills—next time we reach #1!!`,
      ],
      shy: [
        `Placed #${pos}/${field} in ${race.name}… Thank you for cheering all the way through ${placeTag}’s stretch.`,
        `Finished #${pos} out of ${field} in ${race.name}… Wish I’d found one more ounce of speed near the pole, yet I’m grateful for the podium.`,
      ],
      analytical: [
        `Recorded #${pos}/${field} in ${race.name} (${placeTag}). Podium form holds; studying final-200m split to close the remaining gap.`,
        `Podium #${pos}/${field} in ${race.name} (${race.distance}). Telemetry points to slightly earlier ${styleCue} acceleration next entry.`,
      ],
      foodie: [
        `Podium #${pos} in ${race.name} at ${placeTag}! Left every ounce on the course—next time I’m fueling even harder for #1!`,
        `Took ${posStr} (#${pos}/${field}) in ${race.name}! Half a second away from #1—time for recovery snacks and extra stamina reps.`,
      ],
      gyaru: [
        `Snagged ${posStr} (#${pos}/${field}) in ${race.name} at ${placeTag}! So close to stealing #1—watch out next race though 🔥`,
        `Podium #${pos}/${field} in ${race.name} ✨ Missed the crown by inches at ${placeTag}, next drop’s ours for sure!`,
      ],
      knight: [
        `Fought into #${pos}/${field} in ${race.name}. Honored to share the ${placeTag} podium, hungry for the crown next time!`,
        `Secured ${posStr} (#${pos}/${field}) in ${race.name}. Good battle down ${placeTag}’s straight—back to drills tomorrow.`,
      ],
      cool: [
        `#${pos}/${field} in ${race.name} at ${placeTag}. Close finish—back to work tomorrow.`,
        `Placed ${posStr} (#${pos}/${field}) in ${race.name}. Narrow gap at the wire.`,
      ],
      warm: [
        `Brought home #${pos}/${field} in ${race.name} at ${placeTag}! A fierce race—grateful for all the cheers.${trainerCredit}`,
        `Earned ${posStr} (#${pos}/${field}) in ${race.name} today—proud of the fight and ready to chase 1st next time!`,
      ],
    };
    return pickNonRepeatingLine(byArch[arch], recentAuthorTexts, `${uniqueCharSeed}:placed`);
  }

  // Non-podium loss (#4..#N): strictly honest, never claims victory!
  const weatherNote =
    outcome.conditions?.trackCondition === 'Heavy' || outcome.conditions?.trackCondition === 'Soft'
      ? ` ${outcome.conditions.trackCondition} ground at ${placeTag} tested every stride.`
      : '';
  const byArch: Record<VoiceArchetype, string[]> = {
    regal: [
      `Finished #${pos}/${field} in ${race.name} at ${placeTag}.${weatherNote} Today belonged to sharper rivals—I’ll return far more composed.`,
      `Recorded #${pos}/${field} in ${race.name}.${weatherNote} Even bitter defeats leave clearer standards for tomorrow.`,
    ],
    chaotic: [
      `Oof, #${pos}/${field} in ${race.name}… Okay ${placeTag} humbled me today, rematch training starts after snacks.`,
      `Placed #${pos}/${field} in ${race.name} at ${placeTag}—look, even champions take a wild detour sometimes!!`,
    ],
    tsundere: [
      `#${pos} out of ${field} in ${race.name}… Don’t look at me like that! Today wasn’t my run, next time I’m taking it back!`,
      `Finished #${pos}/${field} in ${race.name}.${weatherNote} Remember this—next time at ${placeTag} won’t look anything like today!`,
    ],
    sunshine: [
      `Ended #${pos}/${field} in ${race.name} at ${placeTag}, but I kept running hard right through the wire! Gonna smile and train twice as smart!`,
      `Crossed #${pos}/${field} in ${race.name}.${weatherNote} Tough race, zero regrets—tomorrow’s morning lap starts with a grin!`,
    ],
    shy: [
      `I finished #${pos}/${field} in ${race.name}… Sorry to everyone who cheered at ${placeTag}… I’ll work harder so next time goes better.`,
      `Took #${pos} out of ${field} in ${race.name}…${weatherNote} My legs got heavy late—I’m going to rebuild my stamina patiently.`,
    ],
    analytical: [
      `Log: #${pos}/${field} in ${race.name} (${placeTag}).${weatherNote} Reviewing mid-race pacing and stamina reserve before the next entry.`,
      `Result #${pos}/${field} in ${race.name}. Insufficient late-stage reserve over ${race.distance}; recalibrating training blocks.`,
    ],
    foodie: [
      `Finished #${pos}/${field} in ${race.name}.${weatherNote} Empty tank past the 200m pole—need proper recovery and way more stamina prep.`,
      `Crossed #${pos}/${field} in ${race.name} at ${placeTag}. Ran completely out of fuel on the straight—time for hearty meals and hill miles.`,
    ],
    gyaru: [
      `Ugh #${pos}/${field} in ${race.name} at ${placeTag} wasn’t the script today 💀 Taking the lesson, bouncing back louder!`,
      `#${pos}/${field} in ${race.name}… okay rough L on paper, zero chance I stay down long ✨`,
    ],
    knight: [
      `Defeated at ${race.name} (#${pos}/${field}). No excuses—back to ${char.dorm} to rebuild my form from the ground up!`,
      `Took #${pos}/${field} in ${race.name}.${weatherNote} A true runner learns twice as much from a defeat as a triumph.`,
    ],
    cool: [
      `#${pos}/${field} in ${race.name}.${weatherNote} Fell short today. Adjusting.`,
      `Finished #${pos}/${field} at ${placeTag} (${race.name}). Back to work.`,
    ],
    warm: [
      `Finished #${pos}/${field} in ${race.name} at ${placeTag}.${weatherNote} Tough afternoon, but this race taught me what I need to sharpen next.`,
      `Crossed #${pos}/${field} in ${race.name}. Thank you for cheering right to the finish—I’ll come back stronger next gate!`,
    ],
  };
  return pickNonRepeatingLine(byArch[arch], recentAuthorTexts, `${uniqueCharSeed}:ownpost`);
}

function composeCharacterPursePostText(params: {
  char: UmamusumeCharacter;
  race: RaceEvent;
  purseLabel: string;
  finishPosition: number;
  seed: string;
}): { content: string; hashtag: string } {
  const { char, race, purseLabel, finishPosition, seed } = params;
  const arch = inferVoiceArchetype(char);
  const prizeRef =
    finishPosition === 1
      ? `${race.name} winner’s purse (${purseLabel})`
      : `my ${race.name} stakes share`;

  if (arch === 'foodie' || char.id === 'oguri-cap' || char.id === 'hishi-akebono') {
    return {
      hashtag: 'PostRaceFeast',
      content:
        finishPosition === 1
          ? `Looked at the ${prizeRef} notice and immediately started mapping every yakiniku grill and melon-bread bakery within twenty kilometers of ${char.dorm}.`
          : `Stakes payout from ${race.name} just hit—already reserving the biggest hotpot table at the cafeteria for the whole squad!`,
    };
  }
  if (char.id === 'tamamo-cross' || char.id === 'ines-fujin' || char.id === 'ikuno-dictus' || arch === 'analytical') {
    return {
      hashtag: 'SmartSavings',
      content:
        finishPosition === 1
          ? `Saw the ${prizeRef} figure—most of it goes straight into savings and back home, plus one fresh set of track spikes for next month.`
          : `Putting ${prizeRef} away carefully for family support and conditioning gear first. Celebrate modestly, prepare properly.`,
    };
  }
  if (arch === 'chaotic') {
    return {
      hashtag: 'FinancialDecisions',
      content:
        finishPosition === 1
          ? `Got the ${prizeRef} slip—someone talk me out of buying a custom gold-plated yakisoba cart for ${char.dorm} before sunset.`
          : `Just checked ${prizeRef}. Half for savings, half for emergency late-night convenience store sweeps!`,
    };
  }
  if (arch === 'gyaru') {
    return {
      hashtag: 'TreatTheSquad',
      content:
        finishPosition === 1
          ? `With ${prizeRef} officially in the bag, parfaits by Fuchu Station are ON ME tonight—nobody order a tiny glass!! ✨`
          : `Tapping ${prizeRef} for post-race boba & skincare restock for the roomies—we earned a glow-up night!`,
    };
  }
  if (arch === 'shy') {
    return {
      hashtag: 'ThankYouSupport',
      content:
        finishPosition === 1
          ? `Staring at the ${prizeRef} notice… I still can’t quite believe it. I want to buy warm snacks for the friends who stood by me through every practice.`
          : `Setting aside ${prizeRef} carefully—maybe a quiet strawberry cake for my roommate and fresh bandages for training.`,
    };
  }
  if (arch === 'regal') {
    return {
      hashtag: 'TrackStewardship',
      content:
        finishPosition === 1
          ? `Honored by the ${prizeRef}. Tonight I’ll host tea and seasonal sweets for our training circle before locking eyes on the next title.`
          : `Managing ${prizeRef} thoughtfully—excellence on the turf begins with caring well for one’s team.`,
    };
  }

  return seededPick(
    [
      {
        hashtag: 'RacePayout',
        content:
          finishPosition === 1
            ? `Seeing the ${prizeRef} hit after crossing first feels surreal! Half goes straight to savings, and the rest buys dinner for my closest pals at ${char.dorm}.`
            : `Receiving ${prizeRef} reminded me how much work went into today—treating my close friends to coffee before tomorrow’s drills!`,
      },
    ],
    `${seed}:purse`
  );
}

export function generatePostRaceSocialWave(
  world: WorldState,
  params: {
    trainee: TraineeRecord;
    race: RaceEvent;
    outcome: RaceDayOutcome;
    newlyCompletedObjectives?: TraineeObjective[];
    dayNumber: number;
    nowIso?: string;
    forcePursePost?: boolean;
  }
): {
  posts: PostItem[];
  trends: TrendItem[];
  feedLifecycle: SocialFeedLifecycleState;
  addedPosts: PostItem[];
} {
  const { trainee, race, outcome, newlyCompletedObjectives, dayNumber } = params;
  const char = CHARACTER_BY_ID[trainee.charId];
  const existingPosts = Array.isArray(world.posts) ? world.posts : [];
  const prevLifecycle = world.feedLifecycle;
  const processedKeys = new Set<string>([
    ...(prevLifecycle?.processedEventKeys || []),
    ...existingPosts.map((p) => p.eventKey).filter((k): k is string => Boolean(k)),
  ]);

  if (!char) {
    return {
      posts: existingPosts,
      trends: world.trends || [],
      feedLifecycle: prevLifecycle || { lastSyncedDay: dayNumber, processedEventKeys: Array.from(processedKeys) },
      addedPosts: [],
    };
  }

  const epoch = world.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
  const sim = dayNumberToSimDate(dayNumber, epoch);
  const occurrenceKey = outcome.occurrenceKey || `${race.id}::${sim.year}`;
  const baseKey = `race-outcome:${trainee.charId}:${occurrenceKey}:d${dayNumber}`;
  const mediaKey = `${baseKey}:media`;
  const traineeKey = `${baseKey}:trainee`;
  const purseKey = `${baseKey}:purse`;

  if (processedKeys.has(mediaKey) && processedKeys.has(traineeKey)) {
    return {
      posts: existingPosts,
      trends: world.trends || [],
      feedLifecycle: prevLifecycle || { lastSyncedDay: Math.max(1, dayNumber), processedEventKeys: Array.from(processedKeys) },
      addedPosts: [],
    };
  }

  const nowMs = params.nowIso ? Date.parse(params.nowIso) : Date.now();
  const maxExistingMs = existingPosts.reduce((mx, p) => {
    const t = Date.parse(p.createdAt || '');
    return Number.isFinite(t) && t > mx ? t : mx;
  }, 0);
  const baseMs = Math.max(nowMs, maxExistingMs + 1000);
  let slotIdx = 0;
  const nextIso = () => new Date(baseMs + slotIdx++ * 18_000).toISOString();

  const createdPosts: PostItem[] = [];
  const country = outcome.country || race.country || 'Japan';
  const gradeLabel = outcome.gradeLabel || getRaceGradeLabel(race.grade, country);
  const purseInfo = getVerifiedRacePurseInfo(race);
  const fieldOrder = outcome.fullFieldOrder || outcome.fieldPreview || [];
  const actualWinnerEntry =
    outcome.status === 'won'
      ? { name: char.name, charId: char.id, handle: char.handle }
      : fieldOrder.find((f) => f.finishPosition === 1) || fieldOrder[0];
  const winnerLabel =
    outcome.status === 'won'
      ? `@${char.handle}`
      : actualWinnerEntry?.charId && CHARACTER_BY_ID[actualWinnerEntry.charId]
        ? `@${CHARACTER_BY_ID[actualWinnerEntry.charId].handle}`
        : actualWinnerEntry?.name || 'the race favorite';

  const seed = `${baseKey}:${outcome.finishPosition}:${outcome.recordedAt}`;
  const reactors = pickRelationshipReactors(char.id, {
    encounteredRivalIds: outcome.encounteredRivalIds,
    relations: world.relations,
    maxCount: 3,
    seed,
  });

  // 1) Sports Media Coverage Post (always accurate to finishPosition)
  if (!processedKeys.has(mediaKey)) {
    const mediaTimestamp = nextIso();
    const outlet = outcome.isInternational
      ? mediaByHandle('SkySportsRacing')
      : race.grade === 'G1'
        ? mediaByHandle('ESPNTurf')
        : race.grade === 'Debut' || race.grade === 'Pre-OP'
          ? mediaByHandle('URA_Press')
          : mediaByHandle('TurfPulse');

    const purseSnippet =
      outcome.status === 'won' && purseInfo.hasNumericPurse
        ? ` Winner’s purse: ${purseInfo.displayLabel}.`
        : '';
    const conditionNote = outcome.conditions
      ? ` (${outcome.conditions.weather} / ${outcome.conditions.trackCondition} ${race.surface})`
      : '';
    const rivalAddon = outcome.rivalNote ? ` ${outcome.rivalNote}` : '';
    const milestoneAddon =
      newlyCompletedObjectives && newlyCompletedObjectives.length > 0 && outcome.status === 'won'
        ? ` Milestone cleared: ${newlyCompletedObjectives[0].title}.`
        : '';

    let mediaText = '';
    if (outcome.status === 'won') {
      const winMediaTemplates = [
        `FINAL RESULT — @${char.handle} storms to VICTORY in ${race.name} (${gradeLabel} · ${country}) at ${race.racetrack}! Crossed #1/${outcome.fieldSize} over ${race.distance}${conditionNote}.${purseSnippet}${rivalAddon}`,
        `${race.grade === 'G1' ? 'G1 CHAMPION CROWNED' : race.grade === 'Debut' ? 'MAIDEN BREAKTHROUGH' : 'TRACKSIDE BREAKING'}: @${char.handle} wins ${race.name} (${gradeLabel}) at ${race.racetrack}! ${char.runningStyle} tactics paid off down the ${race.distance} stretch (#1/${outcome.fieldSize})${conditionNote}.${purseSnippet}${milestoneAddon}`,
        `UNSTOPPABLE FINISH — @${char.handle} captures ${race.name} (${gradeLabel} · ${country}) in decisive fashion, holding off ${outcome.fieldSize - 1} rivals at ${race.racetrack}${conditionNote}.${purseSnippet}${rivalAddon}`,
        `CONGRATULATIONS TO @${char.handle}! A commanding #1/${outcome.fieldSize} performance in ${race.name} over ${race.racetrack}’s ${race.distance} ${race.surface} course.${purseSnippet}${rivalAddon}`,
      ];
      mediaText = seededPick(winMediaTemplates, `${mediaKey}:med`);
    } else if (outcome.status === 'placed') {
      const placedMediaTemplates = [
        `PODIUM RESULT — ${winnerLabel} takes ${race.name} (${gradeLabel}) at ${race.racetrack}, while @${char.handle} surges onto the podium in #${outcome.finishPosition}/${outcome.fieldSize} over ${race.distance}${conditionNote}.`,
        `${race.name} FINISH (${gradeLabel} · ${country}): ${winnerLabel} claims the crown at ${race.racetrack}; @${char.handle} battles cleanly into #${outcome.finishPosition}/${outcome.fieldSize}${conditionNote}.`,
        `PHOTO FINISH AT ${race.racetrack.toUpperCase()}: ${winnerLabel} edges clear in ${race.name}, with @${char.handle} securing a gritty #${outcome.finishPosition}/${outcome.fieldSize} podium spot.`,
      ];
      mediaText = seededPick(placedMediaTemplates, `${mediaKey}:med`);
    } else {
      const lostMediaTemplates = [
        `RACE RESULT — ${winnerLabel} captures ${race.name} (${gradeLabel}) at ${race.racetrack}${conditionNote}. @${char.handle} finished #${outcome.finishPosition}/${outcome.fieldSize} in the ${race.distance} test.`,
        `OFFICIAL WIRE (${race.name}): ${winnerLabel} prevails over ${race.racetrack}’s ${race.distance} ${race.surface}${conditionNote}, as @${char.handle} settles for #${outcome.finishPosition}/${outcome.fieldSize}.`,
        `GRADED WRAP — ${winnerLabel} takes top honors in ${race.name} (${gradeLabel}); @${char.handle} closes in #${outcome.finishPosition}/${outcome.fieldSize} after a demanding ${country} run.`,
      ];
      mediaText = seededPick(lostMediaTemplates, `${mediaKey}:med`);
    }

    const mediaMetrics = scalePostMetrics(2_200_000, true, `${seed}:med`, race.grade === 'G1' ? 1.45 : 1.1);
    const mediaReplies: ReplyItem[] = [];
    const usedMediaReplyTexts = new Set<string>();

    reactors.slice(0, 2).forEach((rc, idx) => {
      mediaReplies.push({
        id: `rep-${hashString(`${mediaKey}:r${idx}`).toString(36)}`,
        authorId: rc.char.id,
        content: formatReactorReplyContent(rc, char, {
          kind: outcome.status === 'won' ? 'win' : outcome.status === 'placed' ? 'placed' : 'lost',
          race,
          finishPosition: outcome.finishPosition,
          winnerLabel,
          seed: `${mediaKey}:rc${idx}`,
          usedTexts: usedMediaReplyTexts,
        }),
        createdAt: new Date(Date.parse(mediaTimestamp) + (idx + 1) * 4_000).toISOString(),
        likes: scaleReplyLikes(mediaMetrics.likes, rc.char.baseFollowers, false, `${mediaKey}:r${idx}`),
        likedByUser: false,
      });
    });

    const fan = seededPick(FAN_NPCS, `${mediaKey}:fan`);
    mediaReplies.push({
      id: `rep-${hashString(`${mediaKey}:fan`).toString(36)}`,
      authorId: 'npc',
      npcAuthor: fan,
      content:
        outcome.status === 'won'
          ? `${char.name} running away with ${race.name} on the final bend gave me chills!!`
          : outcome.status === 'placed'
            ? `Grit on the homestretch from ${char.name} to hold #${outcome.finishPosition} against ${race.name} pace!`
            : `Rough day in ${race.name} (#${outcome.finishPosition}) but ${char.name} ran honest splits through the wire`,
      createdAt: new Date(Date.parse(mediaTimestamp) + 12_000).toISOString(),
      likes: scaleReplyLikes(mediaMetrics.likes, 0, true, `${mediaKey}:rfan`),
      likedByUser: false,
    });

    processedKeys.add(mediaKey);
    createdPosts.push({
      id: `post-dyn-${hashString(mediaKey).toString(36)}`,
      authorId: 'npc',
      npcAuthor: outlet,
      content: mediaText,
      createdAt: mediaTimestamp,
      dayPosted: dayNumber,
      likes: mediaMetrics.likes,
      reposts: mediaMetrics.reposts,
      views: mediaMetrics.views,
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: [raceHashtag(race), outcome.status === 'won' ? 'WinnerCircle' : 'RaceResult'],
      eventTitle: `${race.name} Result`,
      feedCategory: 'race-result',
      raceId: race.id,
      eventKey: mediaKey,
      totalReplies: mediaMetrics.totalReplies,
      replies: mediaReplies,
    });
  }

  // 2) Trainee's Own Post-Race Post (Always on Win, Podium, or Major G1/G2/Debut/International runs)
  const shouldTraineePost =
    outcome.status === 'won' ||
    outcome.status === 'placed' ||
    race.grade === 'G1' ||
    race.grade === 'G2' ||
    race.grade === 'Debut' ||
    Boolean(outcome.isInternational);

  if (shouldTraineePost && !processedKeys.has(traineeKey)) {
    const ownTimestamp = nextIso();
    const recentAuthorTexts = existingPosts
      .filter((p) => p.authorId === char.id)
      .slice(0, 12)
      .map((p) => p.content);
    const ownText = composeCharacterPostRaceText({
      char,
      race,
      outcome,
      relation: world.relations?.[char.id],
      userHandle: world.persona?.handle,
      newlyCompleted: newlyCompletedObjectives,
      recentAuthorTexts,
      seed: traineeKey,
    });
    const ownMetrics = scalePostMetrics(
      char.baseFollowers,
      false,
      traineeKey,
      outcome.status === 'won' ? (race.grade === 'G1' ? 1.55 : 1.25) : 1.05
    );
    const usedOwnReplyTexts = new Set<string>();
    const ownReplies: ReplyItem[] = reactors.map((rc, idx) => ({
      id: `rep-${hashString(`${traineeKey}:r${idx}`).toString(36)}`,
      authorId: rc.char.id,
      content: formatReactorReplyContent(rc, char, {
        kind: outcome.status === 'won' ? 'win' : outcome.status === 'placed' ? 'placed' : 'lost',
        race,
        finishPosition: outcome.finishPosition,
        winnerLabel,
        seed: `${traineeKey}:rc${idx}`,
        usedTexts: usedOwnReplyTexts,
      }),
      createdAt: new Date(Date.parse(ownTimestamp) + (idx + 1) * 5_000).toISOString(),
      likes: scaleReplyLikes(ownMetrics.likes, rc.char.baseFollowers, false, `${traineeKey}:rl${idx}`),
      likedByUser: false,
    }));

    const fan2 = seededPick(FAN_NPCS, `${traineeKey}:fan`);
    ownReplies.push({
      id: `rep-${hashString(`${traineeKey}:fan`).toString(36)}`,
      authorId: 'npc',
      npcAuthor: fan2,
      content:
        outcome.status === 'won'
          ? `OUR CHAMPION!! Congrats on ${race.name}, ${char.name}!!`
          : `Always backing you ${char.name}—next gate is gonna be epic!`,
      createdAt: new Date(Date.parse(ownTimestamp) + 22_000).toISOString(),
      likes: scaleReplyLikes(ownMetrics.likes, 0, true, `${traineeKey}:rfan`),
      likedByUser: false,
    });

    processedKeys.add(traineeKey);
    createdPosts.push({
      id: `post-dyn-${hashString(traineeKey).toString(36)}`,
      authorId: char.id,
      content: ownText,
      createdAt: ownTimestamp,
      dayPosted: dayNumber,
      likes: ownMetrics.likes,
      reposts: ownMetrics.reposts,
      views: ownMetrics.views,
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: [raceHashtag(race), outcome.status === 'won' ? 'Victory' : 'NextRace'],
      eventTitle: `${race.name} Post-Race`,
      feedCategory: 'race-result',
      raceId: race.id,
      eventKey: traineeKey,
      totalReplies: ownMetrics.totalReplies,
      replies: ownReplies,
    });
  }

  // 3) Selective Race Purse / Prize Money Post (uses ONLY actual verified race purse; grants ZERO extra currency)
  const recentlyPostedPurse = existingPosts.some(
    (p) =>
      p.feedCategory === 'purse' &&
      p.authorId === char.id &&
      Math.abs((p.dayPosted ?? 1) - dayNumber) <= 3
  );
  const purseRoll = seededFloat(`${purseKey}:roll`);
  const eligiblePursePost =
    !processedKeys.has(purseKey) &&
    !recentlyPostedPurse &&
    outcome.finishPosition <= 3 &&
    purseInfo.hasNumericPurse &&
    (params.forcePursePost ||
      (outcome.finishPosition === 1 &&
        (race.grade === 'G1' ? purseRoll < 0.72 : race.grade === 'G2' || race.grade === 'G3' ? purseRoll < 0.45 : false)) ||
      (outcome.finishPosition <= 3 && race.grade === 'G1' && purseRoll < 0.25));

  if (eligiblePursePost) {
    const purseTimestamp = nextIso();
    const purseBody = composeCharacterPursePostText({
      char,
      race,
      purseLabel: purseInfo.displayLabel,
      finishPosition: outcome.finishPosition,
      seed: purseKey,
    });
    const purseMetrics = scalePostMetrics(char.baseFollowers, false, purseKey, 1.15);
    const purseReactors = reactors.slice(0, 2);
    const usedPurseReplyTexts = new Set<string>();
    const purseReplies: ReplyItem[] = purseReactors.map((rc, idx) => ({
      id: `rep-${hashString(`${purseKey}:r${idx}`).toString(36)}`,
      authorId: rc.char.id,
      content: formatReactorReplyContent(rc, char, {
        kind: 'purse',
        race,
        seed: `${purseKey}:rc${idx}`,
        usedTexts: usedPurseReplyTexts,
      }),
      createdAt: new Date(Date.parse(purseTimestamp) + (idx + 1) * 5_000).toISOString(),
      likes: scaleReplyLikes(purseMetrics.likes, rc.char.baseFollowers, false, `${purseKey}:rl${idx}`),
      likedByUser: false,
    }));

    processedKeys.add(purseKey);
    createdPosts.push({
      id: `post-dyn-${hashString(purseKey).toString(36)}`,
      authorId: char.id,
      content: purseBody.content,
      createdAt: purseTimestamp,
      dayPosted: dayNumber,
      likes: purseMetrics.likes,
      reposts: purseMetrics.reposts,
      views: purseMetrics.views,
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: [raceHashtag(race), purseBody.hashtag],
      eventTitle: `${race.name} Prize Purse`,
      feedCategory: 'purse',
      raceId: race.id,
      eventKey: purseKey,
      totalReplies: purseMetrics.totalReplies,
      replies: purseReplies,
    });
  }

  const mergedPosts = mergeAndRetainFeedPosts(createdPosts, existingPosts);
  const raceTrends = getTrendingHashtagsForSimDate(
    sim.month,
    sim.day,
    getConfirmedRaceIds(world.raceRecords)
  );
  const seenTags = new Set<string>();
  const mergedTrends = [...raceTrends, ...(world.trends || [])]
    .filter((t) => {
      const key = t.tag.toLowerCase();
      if (seenTags.has(key)) return false;
      seenTags.add(key);
      return true;
    })
    .slice(0, 6);

  return {
    posts: mergedPosts,
    trends: mergedTrends,
    feedLifecycle: {
      lastSyncedDay: Math.max(prevLifecycle?.lastSyncedDay ?? 1, dayNumber),
      processedEventKeys: Array.from(processedKeys).slice(-600),
    },
    addedPosts: createdPosts,
  };
}
