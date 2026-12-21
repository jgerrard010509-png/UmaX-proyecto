import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { GAMETORA_META } from '../data/gametoraMeta';
import type { CharacterRelation, PortraitStyle, UmamusumeCharacter } from '../types/social';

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

export function computeInitialReplyCount(likes: number, authorFollowers = 0): number {
  const fameBoost =
    authorFollowers >= 2_500_000
      ? 140
      : authorFollowers >= 1_000_000
        ? 65
        : authorFollowers >= 500_000
          ? 34
          : 18;
  const fromLikes = Math.round(likes / 90);
  return Math.max(20, Math.min(480, fameBoost + fromLikes));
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
  relation?: CharacterRelation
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
    affinity: roundBond(relation?.affinity ?? 0),
    statusLabel: relation?.statusLabel ?? 'Online Strangers',
    mood: relation?.mood,
    memories: relation?.memories?.slice(-8) ?? [],
  };
}
