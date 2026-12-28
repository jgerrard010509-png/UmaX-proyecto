import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { GAMETORA_META } from '../data/gametoraMeta';
import type { ActivityPlan, CharacterRelation, PortraitStyle, UmamusumeCharacter } from '../types/social';

export function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.max(0, Math.round(n)));
}

export function roundBond(n: number): number {
  return Math.round((Number(n) || 0) * 10) / 10;
}

export function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d`;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function ordinalSuffix(day: number): string {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export function formatBirthday(raw?: string): string {
  if (!raw) return '';
  const m = raw.trim().match(/^(\d{1,2})\s*[/\-]\s*(\d{1,2})$/);
  if (!m) return raw;
  const month = Number(m[1]);
  const day = Number(m[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return raw;
  return `${ordinalSuffix(day)} ${MONTH_NAMES[month - 1]}`;
}

export function computeRealisticFollowingCount(c: UmamusumeCharacter): number {
  let hash = 0;
  for (let i = 0; i < c.id.length; i++) hash = (hash * 31 + c.id.charCodeAt(i)) | 0;
  const seed = Math.abs(hash);
  if (c.id === 'curren-chan') return 268;
  if (c.id === 'smart-falcon' || c.id === 'daitaku-helios' || c.id === 'mayano-top-gun') {
    return 180 + (seed % 95);
  }
  if (c.id === 'gold-city' || c.id === 'vivlos') return 140 + (seed % 85);
  if (c.status === 'npc') return 35 + (seed % 90);
  if (c.baseFollowers >= 700_000) return 62 + (seed % 110);
  return 28 + (seed % 95);
}

export function getCharacterFollowingList(c: UmamusumeCharacter): UmamusumeCharacter[] {
  const seen = new Set<string>([c.id]);
  const list: UmamusumeCharacter[] = [];
  const push = (item?: UmamusumeCharacter) => {
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      list.push(item);
    }
  };
  for (const fid of c.closeFriends) push(CHARACTER_BY_ID[fid]);
  // Add same dorm / same era classmates to round out the list
  for (const other of UMAMUSUME_CHARACTERS) {
    if (list.length >= 16) break;
    if (other.dorm === c.dorm && other.era === c.era) push(other);
  }
  for (const other of UMAMUSUME_CHARACTERS) {
    if (list.length >= 16) break;
    if (other.dorm === c.dorm) push(other);
  }
  return list;
}

export function computeScaledPostMetrics(
  followers: number,
  isMediaPost = false
): { likes: number; reposts: number; views: number } {
  const effectiveFollowers = isMediaPost ? 2_200_000 : Math.max(25_000, followers || 250_000);
  const ratio = isMediaPost
    ? 0.025 + Math.random() * 0.045
    : 0.018 + Math.random() * 0.036;
  const likes = Math.max(950, Math.min(480_000, Math.round(effectiveFollowers * ratio)));
  const reposts = Math.max(85, Math.min(72_000, Math.round(likes * (0.09 + Math.random() * 0.11))));
  const views = Math.max(likes * 8, Math.round(likes * (11 + Math.random() * 9)));
  return { likes, reposts, views };
}

export function computeInitialReplyCount(likes: number, authorFollowers = 0): number {
  const fameBoost =
    authorFollowers >= 2_500_000
      ? 1250
      : authorFollowers >= 1_500_000
        ? 680
        : authorFollowers >= 900_000
          ? 340
          : authorFollowers >= 400_000
            ? 160
            : authorFollowers >= 150_000
              ? 68
              : 24;
  const fromLikes = Math.round(likes / 65);
  const jitter = 0.85 + Math.random() * 0.35;
  return Math.max(24, Math.min(8500, Math.round((fameBoost + fromLikes) * jitter)));
}

export function resolveCharacterFromMention(rawHandleOrSlug: string): UmamusumeCharacter | undefined {
  const clean = rawHandleOrSlug.replace(/^@/, '').trim().toLowerCase();
  if (!clean) return undefined;
  const slug = clean.replace(/_/g, '-');
  const spaced = clean.replace(/[_-]+/g, ' ');
  return UMAMUSUME_CHARACTERS.find(
    (c) =>
      c.handle.toLowerCase() === clean ||
      c.id.toLowerCase() === slug ||
      c.name.toLowerCase() === spaced ||
      c.name.toLowerCase().replace(/[^a-z0-9]/g, '') === clean.replace(/[^a-z0-9]/g, '')
  );
}

export function extractMentionedCharacterIds(text: string): string[] {
  const matches = text.match(/@([A-Za-z0-9_]+)/g) || [];
  const ids = new Set<string>();
  for (const m of matches) {
    const found = resolveCharacterFromMention(m);
    if (found) ids.add(found.id);
  }
  return Array.from(ids);
}

export function getLiveFollowerCount(
  charId: string,
  umaFollowerCounts?: Record<string, number>
): number {
  const override = umaFollowerCounts?.[charId];
  if (typeof override === 'number' && Number.isFinite(override) && override > 0) {
    return Math.round(override);
  }
  return CHARACTER_BY_ID[charId]?.baseFollowers ?? 0;
}

export function bumpUmaFollowerCounts(
  prevCounts: Record<string, number> | undefined,
  options: {
    daysPassed?: number;
    featuredIds?: string[];
    viralBoostIds?: string[];
  } = {}
): Record<string, number> {
  const next: Record<string, number> = { ...(prevCounts || {}) };
  const days = Math.max(0, options.daysPassed ?? 0);
  const featured = new Set(options.featuredIds || []);
  const viral = new Set(options.viralBoostIds || []);

  for (const c of UMAMUSUME_CHARACTERS) {
    const base = c.baseFollowers || 20_000;
    const cur = next[c.id] && next[c.id] > 0 ? next[c.id] : base;
    let delta = 0;

    // Steady daily growth scaled naturally by popularity tier
    if (days > 0) {
      const rate =
        base >= 2_500_000
          ? 0.0022 + Math.random() * 0.0028
          : base >= 1_000_000
            ? 0.0018 + Math.random() * 0.0024
            : base >= 400_000
              ? 0.0014 + Math.random() * 0.0022
              : 0.0009 + Math.random() * 0.0024;
      delta += Math.round(cur * rate * days);
    }

    // Small bump for posting / refreshing / event spotlight
    if (featured.has(c.id)) {
      const rate = base >= 1_000_000 ? 0.0008 + Math.random() * 0.0015 : 0.0012 + Math.random() * 0.0028;
      delta += Math.max(120, Math.round(cur * rate));
    }

    // Bigger surge for viral event posts (or occasional tiny dip)
    if (viral.has(c.id)) {
      delta += Math.max(450, Math.round(cur * (0.003 + Math.random() * 0.005)));
    }

    if (delta !== 0) {
      next[c.id] = Math.max(Math.round(base * 0.95), cur + delta);
    }
  }
  return next;
}

export function computeRealisticCommentLikes(params: {
  playerFollowers: number;
  parentLikes?: number;
  isViral?: boolean;
  hasPopularReply?: boolean;
}): number {
  const { playerFollowers, parentLikes = 1000, isViral = false, hasPopularReply = false } = params;
  const fromFollowers = Math.max(4, playerFollowers * (0.0012 + Math.random() * 0.0028));
  const fromParent = Math.max(6, parentLikes * (0.003 + Math.random() * 0.007));
  const viralMult = isViral ? 1.8 + Math.random() * 1.4 : 1;
  const replyBoost = hasPopularReply ? 1.5 + Math.random() * 1.2 : 1;
  const raw = (fromFollowers * 0.45 + fromParent * 0.55) * viralMult * replyBoost;
  return Math.max(8, Math.min(85_000, Math.round(raw)));
}

export function isCloseToPlayer(relation?: CharacterRelation): boolean {
  if (!relation) return false;
  if ((relation.affinity ?? 0) >= 12) return true;
  if (relation.following && relation.followsUser) return true;
  const lbl = (relation.statusLabel || '').toLowerCase();
  return /friend|bestie|crush|lover|spicy|rival|mentor|mentee/.test(lbl);
}

export function getContextAwareThought(
  char?: UmamusumeCharacter,
  relation?: CharacterRelation,
  storyThoughtText?: string
): string | undefined {
  if (!char) return undefined;
  if (relation?.currentlyFeeling?.trim()) {
    return relation.currentlyFeeling.trim();
  }
  if (storyThoughtText?.trim()) {
    return storyThoughtText.trim();
  }
  if (isCloseToPlayer(relation) && relation?.lastReason?.trim()) {
    return relation.lastReason.trim();
  }
  // Self-focused, character-appropriate thoughts when bond is low / stranger
  const firstFriend = char.closeFriends?.[0] ? CHARACTER_BY_ID[char.closeFriends[0]]?.name : undefined;
  const pool = [
    `Need to tighten my final 400m split before the next turf trial.`,
    firstFriend
      ? `Wonder what ${firstFriend} is up to after afternoon cooldown...`
      : `Still thinking about that new dessert special in the cafeteria.`,
    `My legs feel light today — might sneak in one extra lap before sunset.`,
    `Scrolling through race highlights instead of finishing my dorm worksheets.`,
    `If the weather holds up tomorrow, morning practice is going to feel amazing.`,
  ];
  let hash = 0;
  for (let i = 0; i < char.id.length; i++) hash = (hash * 31 + char.id.charCodeAt(i)) | 0;
  return pool[Math.abs(hash) % pool.length];
}

export function dedupeActivities(list: ActivityPlan[]): ActivityPlan[] {
  const seenIds = new Set<string>();
  const seenCompletedKeys = new Set<string>();
  const out: ActivityPlan[] = [];
  for (const act of list) {
    if (!act || !act.id || seenIds.has(act.id)) continue;
    if (act.status === 'completed') {
      const timeBucket = Math.floor(new Date(act.completedAt || act.createdAt || 0).getTime() / 60_000);
      const compKey = `${act.charId}|${act.title.trim().toLowerCase()}|${timeBucket}`;
      if (seenCompletedKeys.has(compKey)) continue;
      seenCompletedKeys.add(compKey);
    }
    seenIds.add(act.id);
    out.push(act);
  }
  return out;
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#([A-Za-z0-9_]+)/g) || [];
  return Array.from(new Set(matches.map((m) => m.slice(1)))).slice(0, 4);
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@([A-Za-z0-9_]+)/g) || [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
}

export function getCharacterPortraitUrl(
  charId: string,
  style: PortraitStyle = 'racing',
  highRes = false
): string | undefined {
  const meta = GAMETORA_META[charId];
  if (!meta) return undefined;
  switch (style) {
    case 'uniform':
      return meta.uniformUrl;
    case 'casual':
      return highRes && meta.casualFullUrl ? meta.casualFullUrl : meta.casualUrl;
    case 'icon':
      return meta.iconUrl;
    case 'racing':
    default:
      return meta.racingUrl;
  }
}

export function getCharacterSupportArt(charId: string, index = 0): string | undefined {
  const urls = GAMETORA_META[charId]?.supportArtUrls;
  if (!urls || urls.length === 0) return undefined;
  return urls[index % urls.length];
}

export function pickCandidateCharacters(params: {
  count: number;
  textHint?: string;
  preferredIds?: string[];
  relations: Record<string, CharacterRelation>;
}): UmamusumeCharacter[] {
  const { count, textHint = '', preferredIds = [], relations } = params;
  const selected = new Map<string, UmamusumeCharacter>();
  const add = (c: UmamusumeCharacter | undefined) => {
    if (c && !selected.has(c.id)) selected.set(c.id, c);
  };

  // 1. Direct @mentions or name matches in hint
  const lower = textHint.toLowerCase();
  const mentions = extractMentions(textHint);
  for (const m of mentions) {
    const found = UMAMUSUME_CHARACTERS.find((c) => c.handle.toLowerCase() === m);
    add(found);
  }
  if (lower.length > 2) {
    for (const c of UMAMUSUME_CHARACTERS) {
      if (selected.size >= count) break;
      const first = c.name.split(' ')[0].toLowerCase();
      if (
        lower.includes(c.name.toLowerCase()) ||
        (first.length >= 4 && lower.includes(first))
      ) {
        add(c);
      }
    }
  }

  // 2. Preferred IDs (thread authors, close friends)
  for (const id of preferredIds) {
    if (selected.size >= count) break;
    add(CHARACTER_BY_ID[id]);
    const friends = CHARACTER_BY_ID[id]?.closeFriends ?? [];
    for (const fid of friends) {
      if (selected.size >= count) break;
      if (Math.random() < 0.65) add(CHARACTER_BY_ID[fid]);
    }
  }

  // 3. Mix of followed favorites, strong relationships (enemies/rivals/lovers/crush/spicy), + discovery across all 175 characters
  const notablePool = UMAMUSUME_CHARACTERS.filter((c) => {
    const rel = relations[c.id];
    if (!rel) return false;
    const lbl = (rel.statusLabel || '').toLowerCase();
    return (
      lbl.includes('lover') ||
      lbl.includes('crush') ||
      lbl.includes('spicy') ||
      lbl.includes('enem') ||
      lbl.includes('rival') ||
      lbl.includes('bestie') ||
      lbl.includes('mentor') ||
      rel.following
    );
  });
  const shuffledNotable = [...notablePool].sort(() => Math.random() - 0.5);
  const targetNotable = Math.min(Math.ceil(count * 0.5), shuffledNotable.length);
  for (const c of shuffledNotable.slice(0, targetNotable)) {
    if (selected.size >= count) break;
    add(c);
  }

  // Pull friends of selected characters so banter stays authentic
  for (const c of Array.from(selected.values())) {
    if (selected.size >= count) break;
    for (const fid of c.closeFriends) {
      if (selected.size >= count) break;
      if (Math.random() < 0.45) add(CHARACTER_BY_ID[fid]);
    }
  }

  // Fill remainder randomly from all 175 characters
  const fullShuffled = [...UMAMUSUME_CHARACTERS].sort(() => Math.random() - 0.5);
  for (const c of fullShuffled) {
    if (selected.size >= count) break;
    add(c);
  }

  return Array.from(selected.values()).slice(0, count);
}

export function serializeCharacterBrief(
  c: UmamusumeCharacter,
  relation?: CharacterRelation,
  liveFollowers?: number
) {
  const meta = GAMETORA_META[c.id];
  const lore = meta?.lore;
  const facts: string[] = [];
  if (lore?.class) facts.push(`class: ${lore.class}`);
  if (lore?.dorm) facts.push(`dorm: ${lore.dorm}`);
  if (meta?.height) facts.push(`height: ${meta.height}cm`);
  if (lore?.strong) facts.push(`good at: ${lore.strong}`);
  if (lore?.weak) facts.push(`weakness: ${lore.weak}`);
  if (lore?.ears) facts.push(`ears: ${lore.ears}`);
  if (lore?.tail) facts.push(`tail: ${lore.tail}`);
  if (lore?.secrets?.length) facts.push(`trivia: ${lore.secrets[0]}`);

  return {
    id: c.id,
    name: c.name,
    handle: c.handle,
    dorm: c.dorm,
    era: c.era,
    personality: c.personality,
    voiceStyle: c.voiceStyle,
    catchphrase: lore?.selfIntro ? lore.selfIntro.slice(0, 140) : c.catchphrase,
    closeFriends: c.closeFriends,
    loreFacts: facts.join(' | '),
    followers: liveFollowers ?? c.baseFollowers,
    affinity: roundBond(relation?.affinity ?? 0),
    statusLabel: relation?.statusLabel ?? 'Online Strangers',
    mood: relation?.mood,
    following: Boolean(relation?.following),
    followsUser: Boolean(relation?.followsUser),
    knowsPrivateBio: Boolean(
      relation?.knowsPrivateBio ||
        (relation?.affinity ?? 0) >= 25 ||
        /friend|bestie|crush|lover|spicy|mentor|mentee/.test((relation?.statusLabel || '').toLowerCase())
    ),
    knowsCreator: Boolean(relation?.knowsCreator),
    impersonationStrikes: relation?.impersonationStrikes ?? 0,
    boundaryStrikes: relation?.boundaryStrikes ?? 0,
    deterioration: relation?.deterioration ?? 0,
    blockedByCharacter: Boolean(relation?.blockedByCharacter),
    blockedByUser: Boolean(relation?.blockedByUser),
    memories: (() => {
      const mems = relation?.memories || [];
      if (mems.length <= 45) return mems;
      const pinned = mems.filter((m) =>
        /\b(creator|sahnenmann|developer-san|readme|easter\s*egg|secret\s*developer|screenshot|reconciled|recruited|first\s*message|promise|confessed)\b/i.test(m)
      );
      const keptPinned = pinned.slice(-Math.min(pinned.length, 25));
      const pinnedSet = new Set(keptPinned);
      const regularSlots = Math.max(0, 45 - keptPinned.length);
      const keptRegular = mems.filter((m) => !pinnedSet.has(m)).slice(-regularSlots);
      const keepSet = new Set([...keptPinned, ...keptRegular]);
      return mems.filter((m) => keepSet.has(m)).slice(-45);
    })(),
    ...(relation?.nickname ? { nickname: relation.nickname } : {}),
    ...(relation?.relationshipDimensions
      ? { relationshipDimensions: relation.relationshipDimensions }
      : {}),
  };
}
