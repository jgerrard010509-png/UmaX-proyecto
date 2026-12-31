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
  const effectiveFollowers = isMedia ? 2_200_000 : Math.max(30_000, followers || 260_000);
  const r1 = seededFloat(`${seed}:m1`);
  const r2 = seededFloat(`${seed}:m2`);
  const ratio = (isMedia ? 0.022 + r1 * 0.038 : 0.016 + r1 * 0.034) * importanceBoost;
  const likes = Math.max(640, Math.min(540_000, Math.round(effectiveFollowers * ratio)));
  const reposts = Math.max(70, Math.min(82_000, Math.round(likes * (0.09 + r2 * 0.11))));
  const views = Math.max(likes * 8, Math.round(likes * (11 + r1 * 8)));
  const totalReplies = Math.max(12, Math.min(7200, Math.round(likes / 62)));
  return { likes, reposts, views, totalReplies };
}

function scaleReplyLikes(parentLikes: number, authorFollowers: number, isNpc: boolean, seed: string): number {
  const r = seededFloat(`${seed}:rl`);
  if (isNpc) {
    return Math.max(24, Math.min(18_000, Math.round(parentLikes * (0.025 + r * 0.045))));
  }
  const boost = authorFollowers >= 700_000 ? 0.24 : authorFollowers >= 300_000 ? 0.15 : 0.09;
  return Math.max(85, Math.min(Math.round(parentLikes * 0.72), Math.round(parentLikes * (boost + r * 0.12))));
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

function getCharacterSignOff(char: UmamusumeCharacter): string {
  const map: Record<string, string> = {
    'haru-urara': 'Let’s keep smiling and sprinting together next time too!!',
    'gold-ship': 'Anyway I’m registering my trophy under maritime law now.',
    'oguri-cap': 'Right—time to find out if the cafeteria still has extra bowls.',
    'daitaku-helios': 'Wei!! Today’s vibe was straight platinum tier 🔥',
    'daiwa-scarlet': 'Remember this result—I’m aiming for #1 again next time too, hmph!',
    'symboli-rudolf': 'May every stride honor the tradition we carry.',
    'mejiro-mcqueen': 'A proper cool-down and black tea await back at the dorm.',
    'tm-opera-o': 'Hahaha! Even the breeze itself bowed before the Overlord’s curtain call!',
    'rice-shower': 'Thank you so much for watching over me until the finish line…!',
    'tokai-teio': 'Did you see that final step?! Next race is gonna be even cooler!',
    'kitasan-black': 'Everyone’s cheers carried me all the way down the homestretch!',
    'agnes-tachyon': 'Fascinating data from start to finish—now back to the lab with my notes.',
    'el-condor-pasa': '¡Olé! Next challenger, step right into the ring!',
    'king-halo': 'Ohohoho! Truly worthy of first-rate acclaim!',
    'maruzensky': 'Feels just like shifting into overdrive on a coastal highway~',
    'mayano-top-gun': 'Copy that! Flying high straight through the next turn~ ☆',
    'bamboo-memory': 'Discipline and spirit never fail—oss!',
    'copano-rickey': 'Looks like today’s lucky direction pointed straight to the wire 🍀',
    'curren-chan': 'Thanks for all the love in my feed today ♡ stay tuned~',
    'maurice': 'Steady form, sharper finish—let’s take on the world next.',
  };
  return map[char.id] || char.catchphrase;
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

function formatReactorReplyContent(
  reactor: ReactorCandidate,
  subject: UmamusumeCharacter,
  ctx: {
    kind: 'win' | 'placed' | 'lost' | 'preview' | 'purse' | 'daily';
    race?: RaceEvent;
    finishPosition?: number;
    winnerLabel?: string;
    seed: string;
  }
): string {
  const arch = inferVoiceArchetype(reactor.char);
  const raceName = ctx.race?.name || 'the race';
  const subjHandle = `@${subject.handle}`;

  if (ctx.kind === 'win') {
    if (reactor.role === 'roommate') {
      if (arch === 'tsundere') {
        return `Don't stay out bragging all night, ${subjHandle}—I already cleared space on the ${reactor.char.dorm} desk for your trophy. Good job today.`;
      }
      if (arch === 'foodie') {
        return `${subjHandle}!! We are turning ${reactor.char.dorm} into a celebration banquet tonight! Congrats on ${raceName}!`;
      }
      return `Watching you take ${raceName} from the railing had our whole dorm cheering, ${subjHandle}! Come back and rest your legs—tea’s already ready!`;
    }
    if (reactor.role === 'rival') {
      if (arch === 'regal') {
        return `A splendid charge down the stretch in ${raceName}, ${subjHandle}. Enjoy the crown tonight—next time I intend to take it back.`;
      }
      if (arch === 'tsundere') {
        return `Tch… that final kick in ${raceName} wasn’t half bad, ${subjHandle}. Don't get comfortable on top—our next clash isn't far off.`;
      }
      if (arch === 'chaotic') {
        return `OI ${subjHandle}!! Who authorized you to sprint that fast in ${raceName}?! Saving my secret rematch turbo boost for next round!!`;
      }
      return `What a finish in ${raceName}, ${subjHandle}. You earned every cheer out there—I’ll sharpen my pace for our next duel!`;
    }
    // Close friend / teammate
    if (arch === 'shy') {
      return `You looked incredible out there, ${subjHandle}…! Watching you cross #1 in ${raceName} made me tear up a little.`;
    }
    if (arch === 'gyaru') {
      return `YOOO ${subjHandle} actually ate ${raceName} UP!! Bestie energy all day 🔥`;
    }
    return `Huge congratulations on winning ${raceName}, ${subjHandle}! All those late track sessions really showed on the final bend!`;
  }

  if (ctx.kind === 'placed') {
    const pos = ctx.finishPosition || 2;
    if (reactor.role === 'rival') {
      return `You pushed the pace hard for #${pos} in ${raceName}, ${subjHandle}. That finish was closer than the scoreboard looks.`;
    }
    if (reactor.role === 'roommate') {
      return `Podium #${pos} in ${raceName} is something to be proud of, ${subjHandle}! Let’s ice up and talk splits tonight.`;
    }
    return `#${pos} in a field like ${raceName} is serious grit, ${subjHandle}—you were right in the thick of that homestretch battle!`;
  }

  if (ctx.kind === 'lost') {
    const pos = ctx.finishPosition || 6;
    if (reactor.role === 'rival') {
      return `Finishing #${pos} in ${raceName} won’t hold you back long, ${subjHandle}. Shake it off—next gate won’t be easy for either of us.`;
    }
    if (reactor.role === 'roommate') {
      return `You fought all the way to the wire for #${pos} in ${raceName}, ${subjHandle}. Hot dinner and rest back at ${reactor.char.dorm} tonight, okay?`;
    }
    return `Tough break in ${raceName}, ${subjHandle}, especially against ${ctx.winnerLabel || 'that field'}—keep your head up, your next stride will be sharper.`;
  }

  if (ctx.kind === 'purse') {
    if (arch === 'tsundere') {
      return `Just make sure you actually save at least HALF of that before hitting the dessert shops, ${subjHandle}!!`;
    }
    if (arch === 'foodie') {
      return `${subjHandle} wait if you’re buying extra ramen toppings I am literally already putting my shoes on!!`;
    }
    if (reactor.role === 'roommate') {
      return `Hahaha please tell me there’s a little snack budget left for your hardworking roommate, ${subjHandle}!`;
    }
    return `Well earned after that run, ${subjHandle}—treat yourself properly for once!`;
  }

  if (ctx.kind === 'preview') {
    if (reactor.role === 'rival') {
      return `Everyone’s circling ${raceName} on the calendar for a reason, ${subjHandle}. Let’s give the stands a battle worth remembering.`;
    }
    return `Count on me cheering loud when ${raceName} kicks off, ${subjHandle}!`;
  }

  return seededPick(
    [
      `Save some energy for tomorrow’s turf block, ${subjHandle}!`,
      `Honestly that sounds so on-brand for you today, ${subjHandle}.`,
      `Drop the split times next time too, ${subjHandle}!`,
    ],
    `${ctx.seed}:${reactor.char.id}`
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
    headline = `RACE DAY BULLETIN — ${race.name} (${gradeLabel}) kicks off today at ${race.racetrack} (${country}, ${race.surface} ${race.distance}).${entryMentions}${purseClause} Final paddock calls coming soon.`;
  } else if (daysAway <= 2) {
    headline = `FINAL COUNTDOWN (${daysAway}d) — ${race.name} (${gradeLabel}) at ${race.racetrack} (${race.surface} ${race.distance}). Final morning trackwork splits look sharp ahead of the gate.${entryMentions}${histNote}`;
  } else {
    headline = `THIS WEEK ON THE CALENDAR (${daysAway}d out): ${race.name} (${gradeLabel} · ${country}) over ${race.racetrack}’s ${race.surface} ${race.distance} course.${entryMentions}${purseClause}${histNote}`;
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

function buildDailyLivingPostForDay(params: {
  dayNumber: number;
  epoch: string;
  world: WorldState;
  createdAt: string;
  slot: number;
}): { post: PostItem; eventKey: string } {
  const { dayNumber, epoch, world, createdAt, slot } = params;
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
    activePoolIds.length > 0 && seededFloat(`${seed}:pref`) < 0.65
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
    ],
    chaotic: [
      `Quick ${sim.weekday} survey: if I sprint backwards down the ${author.dorm} hall before lunch does that count as tactical cross-training?`,
      `Today’s forecast on ${sim.formattedMonthDay}: 100% chance of questionable training shortcuts and undefeated cafeteria luck.`,
    ],
    tsundere: [
      `I’m NOT logging extra uphill sprints on a ${sim.weekday} just to show off—my split times simply demanded tightening. That’s all!`,
      `${sim.season} wind on the backstretch is annoying, not that it slowed my stride down today.`,
    ],
    sunshine: [
      `Good morning everyone!! ${sim.formattedMonthDay} turf smelled SO fresh today—felt like I could run three extra laps just for fun!`,
      `Smiling through every drill this ${sim.weekday}! Who’s grabbing honey toast at the cafeteria after cooldown?!`,
    ],
    shy: [
      `Quiet ${sim.weekday} practice done… The ${sim.season.toLowerCase()} air on ${sim.formattedMonthDay} actually felt really calm out on the outer lane.`,
      `Writing down today’s pacing notes at ${author.dorm}. Step by step, I’ll keep improving…`,
    ],
    analytical: [
      `${sim.formattedMonthDay} track metrics: final 400m cadence improved smoothly against last week’s baseline. Conditioning curve looks promising.`,
      `Adjusting interval recovery ratios for ${sim.season} humidity. Data beats guesswork every single ${sim.weekday}.`,
    ],
    foodie: [
      `Ran twelve crisp kilometers under ${sim.formattedMonthDay} skies—pretty sure that legally qualifies for a double lunch portion today.`,
      `Post-training aroma drifting from the ${author.dorm} kitchen right now has higher acceleration than my final kick.`,
    ],
    gyaru: [
      `${sim.formattedMonthDay} vibe check ✨ nailed my morning drills AND still had time to swap playlists before second period!`,
      `Okay lowkey ${sim.weekday} turf hit different today?? Big ${sim.season} main-character energy incoming 🔥`,
    ],
    knight: [
      `${sim.formattedMonthDay} morning duty logged without a single shortcut! Honing form for whatever gate awaits next.`,
      `A ${sim.weekday} spent polishing corner mechanics is never wasted. Keeping stride sharp and spirit steady!`,
    ],
    cool: [
      `Wrapped ${sim.formattedMonthDay} turf sets early. Kept the split clean, skipped the noise.`,
      `${sim.season} air is crisp this ${sim.weekday}. Quiet track, solid cadence.`,
    ],
    warm: [
      `Finished ${sim.formattedMonthDay} practice feeling grateful for everyone pushing side-by-side on the main track today.`,
      `Warm tea and training logs back at ${author.dorm}—nothing beats a steady ${sim.weekday} leading into race season.`,
    ],
  };

  let bodyText = seededPick(dailyPromptsByArchetype[arch], `${seed}:line`);
  if (overseasCountry) {
    bodyText = `${sim.formattedMonthDay} dispatch from ${overseasCountry}: ${sim.season} training turf here has its own rhythm—still dialing in my stride every morning!`;
  }

  const reactors = pickRelationshipReactors(author.id, {
    relations: world.relations,
    maxCount: 2,
    seed: `${seed}:reactors`,
  });
  const metrics = scalePostMetrics(author.baseFollowers, false, seed);
  const replies: ReplyItem[] = reactors.map((rc, idx) => ({
    id: `rep-${hashString(`${seed}:r${idx}`).toString(36)}`,
    authorId: rc.char.id,
    content: formatReactorReplyContent(rc, author, { kind: 'daily', seed: `${seed}:rc${idx}` }),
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
          });
          processedKeys.add(built0.eventKey);
          createdPosts.push(built0.post);
        }
        // Extra campus beat every 3rd day or on the exact destination day
        if (d === toDay || d % 3 === 0) {
          const k1 = `daily-feed:${d}:s1`;
          if (!processedKeys.has(k1)) {
            const built1 = buildDailyLivingPostForDay({
              dayNumber: d,
              epoch,
              world,
              createdAt: nextIso(),
              slot: 1,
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
        processedKeys.add(kPeriod);
        createdPosts.push({
          id: `post-dyn-${hashString(kPeriod).toString(36)}`,
          authorId: author.id,
          content: `${sim.formattedMonthDay} (${params.periodLabel}) check-in: wrapping up this block at ${author.dorm}—legs feel steady heading into tonight.`,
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
  seed: string;
}): string {
  const { char, race, outcome, relation, userHandle, newlyCompleted, seed } = params;
  const arch = inferVoiceArchetype(char);
  const pos = outcome.finishPosition;
  const field = outcome.fieldSize;
  const isIntl = Boolean(outcome.isInternational && outcome.country && outcome.country !== 'Japan');
  const placeTag = isIntl ? `${outcome.racetrack || race.racetrack} (${outcome.country})` : race.racetrack;
  const aff = relation?.affinity ?? 0;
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

  if (outcome.status === 'won') {
    const signOff = getCharacterSignOff(char);
    const byArch: Record<VoiceArchetype, string> = {
      regal: `${race.name} at ${placeTag} is ours—1st out of ${field}!${skillMention}${trainerCredit} ${signOff}`,
      chaotic: `WE TOOK #1 IN ${race.name.toUpperCase()}!! ${field} runners tried to stop the express at ${placeTag} and got left in the dust!! ${signOff}`,
      tsundere: `1st place in ${race.name} at ${placeTag}… obviously! Not like I was nervous before the gate or anything!${skillMention}${trainerCredit}`,
      sunshine: `I WON ${race.name}!! Crossing #1 at ${placeTag} felt like flying!!${objNote}${trainerCredit} ${signOff}`,
      shy: `We finished #1/${field} in ${race.name}…! My heart is still pounding walking off the ${placeTag} turf…${trainerCredit} ${signOff}`,
      analytical: `Result confirmed: #1/${field} in ${race.name} (${placeTag} ${race.distance}).${skillMention}${trainerCredit}`,
      foodie: `First place in ${race.name} at ${placeTag}!! My legs gave everything on the final stretch—now somebody point me toward dinner!!`,
      gyaru: `NO WAY WE JUST WENT #1 AT ${race.name.toUpperCase()} ✨ ${placeTag} crowd was literally screaming!!${trainerCredit} ${signOff}`,
      knight: `Victory claimed at ${race.name} (#1/${field})! Every rep on the track answered when ${placeTag}’s straight opened.${skillMention}`,
      cool: `${race.name} — 1st of ${field} at ${placeTag}.${skillMention}${trainerCredit}`,
      warm: `Won ${race.name} at ${placeTag}! Hearing everyone down the rail carried me straight across #1.${objNote}${trainerCredit}`,
    };
    return byArch[arch];
  }

  if (outcome.status === 'placed') {
    const posStr = pos === 2 ? '2nd' : '3rd';
    const byArch: Record<VoiceArchetype, string> = {
      regal: `Finished ${posStr} (${pos}/${field}) in ${race.name} at ${placeTag}. Podium earned, though next time I intend to stand one step higher.`,
      chaotic: `${posStr} place in ${race.name}?! Almost clipped first at ${placeTag}—mark my words, next wire is mine!!`,
      tsundere: `Hmph… ${posStr} out of ${field} in ${race.name} at ${placeTag}. Close isn’t #1—I’m cleaning up that final straight immediately.`,
      sunshine: `Got ${posStr} place (#${pos}/${field}) in ${race.name}! So close to the front—that battle down ${placeTag} was electric!`,
      shy: `Placed #${pos}/${field} in ${race.name}… Thank you for cheering all the way through ${placeTag}’s stretch.`,
      analytical: `Recorded #${pos}/${field} in ${race.name} (${placeTag}). Podium form holds; studying final-200m split to close the remaining gap.`,
      foodie: `Podium #${pos} in ${race.name} at ${placeTag}! Left every ounce on the course—next time I’m fueling even harder for #1!`,
      gyaru: `Snagged ${posStr} in ${race.name} at ${placeTag}! So close to stealing #1—watch out next race though 🔥`,
      knight: `Fought into #${pos}/${field} in ${race.name}. Honored to share the ${placeTag} podium, hungry for the crown next time!`,
      cool: `#${pos}/${field} in ${race.name} at ${placeTag}. Close finish—back to work tomorrow.`,
      warm: `Brought home #${pos}/${field} in ${race.name} at ${placeTag}! A fierce race—grateful for all the cheers.${trainerCredit}`,
    };
    return byArch[arch];
  }

  // Non-podium loss (#4..#N): strictly honest, never claims victory!
  const weatherNote =
    outcome.conditions?.trackCondition === 'Heavy' || outcome.conditions?.trackCondition === 'Soft'
      ? ` ${outcome.conditions.trackCondition} ground at ${placeTag} tested every stride.`
      : '';
  const byArch: Record<VoiceArchetype, string> = {
    regal: `Finished #${pos}/${field} in ${race.name} at ${placeTag}.${weatherNote} Today belonged to sharper rivals—I’ll return far more composed.`,
    chaotic: `Oof, #${pos}/${field} in ${race.name}… Okay ${placeTag} humbled me today, rematch training starts after snacks.`,
    tsundere: `#${pos} out of ${field} in ${race.name}… Don’t look at me like that! Today wasn’t my run, next time I’m taking it back!`,
    sunshine: `Ended #${pos}/${field} in ${race.name} at ${placeTag}, but I kept running hard right through the wire! Gonna smile and train twice as smart!`,
    shy: `I finished #${pos}/${field} in ${race.name}… Sorry to everyone who cheered at ${placeTag}… I’ll work harder so next time goes better.`,
    analytical: `Log: #${pos}/${field} in ${race.name} (${placeTag}).${weatherNote} Reviewing mid-race pacing and stamina reserve before the next entry.`,
    foodie: `Finished #${pos}/${field} in ${race.name}.${weatherNote} Empty tank past the 200m pole—need proper recovery and way more stamina prep.`,
    gyaru: `Ugh #${pos}/${field} in ${race.name} at ${placeTag} wasn’t the script today 💀 Taking the lesson, bouncing back louder!`,
    knight: `Defeated at ${race.name} (#${pos}/${field}). No excuses—back to ${char.dorm} to rebuild my form from the ground up!`,
    cool: `#${pos}/${field} in ${race.name}.${weatherNote} Fell short today. Adjusting.`,
    warm: `Finished #${pos}/${field} in ${race.name} at ${placeTag}.${weatherNote} Tough afternoon, but this race taught me what I need to sharpen next.`,
  };
  return seededPick([byArch[arch]], `${seed}:ownpost`);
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

    let mediaText = '';
    if (outcome.status === 'won') {
      mediaText = `FINAL RESULT — @${char.handle} storms to VICTORY in ${race.name} (${gradeLabel} · ${country}) at ${race.racetrack}! Crossed #1/${outcome.fieldSize} over ${race.distance}${conditionNote}.${purseSnippet}${outcome.rivalNote ? ` ${outcome.rivalNote}` : ''}`;
    } else if (outcome.status === 'placed') {
      mediaText = `PODIUM RESULT — ${winnerLabel} takes ${race.name} (${gradeLabel}) at ${race.racetrack}, while @${char.handle} surges onto the podium in #${outcome.finishPosition}/${outcome.fieldSize} over ${race.distance}${conditionNote}.`;
    } else {
      mediaText = `RACE RESULT — ${winnerLabel} captures ${race.name} (${gradeLabel}) at ${race.racetrack}${conditionNote}. @${char.handle} finished #${outcome.finishPosition}/${outcome.fieldSize} in the ${race.distance} test.`;
    }

    const mediaMetrics = scalePostMetrics(2_200_000, true, `${seed}:med`, race.grade === 'G1' ? 1.45 : 1.1);
    const mediaReplies: ReplyItem[] = [];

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
    const ownText = composeCharacterPostRaceText({
      char,
      race,
      outcome,
      relation: world.relations?.[char.id],
      userHandle: world.persona?.handle,
      newlyCompleted: newlyCompletedObjectives,
      seed: traineeKey,
    });
    const ownMetrics = scalePostMetrics(
      char.baseFollowers,
      false,
      traineeKey,
      outcome.status === 'won' ? (race.grade === 'G1' ? 1.55 : 1.25) : 1.05
    );
    const ownReplies: ReplyItem[] = reactors.map((rc, idx) => ({
      id: `rep-${hashString(`${traineeKey}:r${idx}`).toString(36)}`,
      authorId: rc.char.id,
      content: formatReactorReplyContent(rc, char, {
        kind: outcome.status === 'won' ? 'win' : outcome.status === 'placed' ? 'placed' : 'lost',
        race,
        finishPosition: outcome.finishPosition,
        winnerLabel,
        seed: `${traineeKey}:rc${idx}`,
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
    const purseReplies: ReplyItem[] = purseReactors.map((rc, idx) => ({
      id: `rep-${hashString(`${purseKey}:r${idx}`).toString(36)}`,
      authorId: rc.char.id,
      content: formatReactorReplyContent(rc, char, {
        kind: 'purse',
        race,
        seed: `${purseKey}:rc${idx}`,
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
