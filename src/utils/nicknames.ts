import type { CharacterRelation, UmamusumeCharacter } from '../types/social.js';
import { getBondProfileForCharacter } from '../data/lorebooks/speechAndBondProfiles.js';

/**
 * Custom Character Nickname System (Part 2).
 *
 * Nicknames are strictly conversation-layer display labels stored on
 * `CharacterRelation.nickname`. They NEVER mutate official character names,
 * IDs, lorebooks, memories, or historical message authorship.
 */

export type NicknameTone =
  | 'neutral'
  | 'friendly'
  | 'playful'
  | 'affectionate'
  | 'romantic';

export interface NicknameValidationResult {
  ok: boolean;
  sanitized: string;
  tone: NicknameTone;
  requiredBond: number;
  error?: string;
}

export const NICKNAME_MAX_LEN = 24;

export const NICKNAME_BOND_GATES: Record<NicknameTone, number> = {
  neutral: 10,
  friendly: 15,
  playful: 25,
  affectionate: 40,
  romantic: 65,
};

export const NICKNAME_UNLOCK_BOND = NICKNAME_BOND_GATES.neutral;

const ROMANTIC_NICKNAME_RE =
  /\b(my love|love|beloved|sweetheart|darling|honey|baby|babe|my heart|my dear|wifey|wife|queen of my heart|soulmate|angel|my princess|my queen|lover|boo|mi amor|mon amour|koibito|anata)\b/i;

const AFFECTIONATE_NICKNAME_RE =
  /\b(dear|cutie|cute|sweetie|sweet|precious|sunshine|starlight|cupcake|peach|cherry|bunny|pookie|favorite|my fav|best girl|adorable|cuddle|snuggle|lil angel|dearest)\b/i;

const PLAYFUL_NICKNAME_RE =
  /\b(nerd|dork|goof|goofball|gremlin|menace|trouble|tease|brat|grumpy|sleepyhead|slowpoke|speedy|turbo|chaos|shorty|boss|chef|professor|captain|mad scientist|egghead|showoff|drama queen|silly|dummy|clumsy|bean|potato|nugget|carrot thief|munchkin|rascal|goober)\b/i;

const FRIENDLY_NICKNAME_RE =
  /\b(buddy|pal|bestie|bro|sis|friend|partner|ace|champ|buddy|mate|homie|chief|star|hero|legend|mvp|sidekick|teammate|coach|pro|genius|champ|superstar|twin)\b/i;

/**
 * Classifies a custom nickname's social tone so Bond-based gating matches
 * the existing Status-AI Bond system cleanly.
 */
export function classifyNicknameTone(rawNickname: string): NicknameTone {
  const clean = sanitizeNickname(rawNickname);
  if (!clean) return 'neutral';
  if (ROMANTIC_NICKNAME_RE.test(clean)) return 'romantic';
  if (AFFECTIONATE_NICKNAME_RE.test(clean)) return 'affectionate';
  if (PLAYFUL_NICKNAME_RE.test(clean)) return 'playful';
  if (FRIENDLY_NICKNAME_RE.test(clean)) return 'friendly';
  // Check heart/kiss emojis as affectionate/romantic signals
  if (/[\u{1F495}-\u{1F49F}\u2764\u{1F970}\u{1F618}\u{1F48B}\u{1F48D}]/u.test(clean)) {
    return 'affectionate';
  }
  return 'neutral';
}

export function sanitizeNickname(raw: string): string {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NICKNAME_MAX_LEN);
}

/**
 * Returns the Bond threshold required for a nickname tone, calibrated slightly
 * by character temperament (e.g., guarded/tsundere characters warm up to
 * teasing/affectionate nicknames more slowly).
 */
export function getRequiredBondForNickname(
  tone: NicknameTone,
  character?: Pick<UmamusumeCharacter, 'id' | 'personality'>,
  relation?: Pick<CharacterRelation, 'affinity' | 'statusLabel' | 'mood'>
): number {
  const base = NICKNAME_BOND_GATES[tone];
  if (!character || tone === 'neutral') return base;
  const profile = getBondProfileForCharacter({
    id: character.id,
    personality: character.personality,
    statusLabel: relation?.statusLabel,
    mood: relation?.mood,
    affinity: relation?.affinity,
  });
  if (profile.tier === 'hard') {
    if (tone === 'playful') return base + 8;
    if (tone === 'affectionate') return base + 10;
    if (tone === 'romantic') return Math.min(80, base + 5);
  }
  if (profile.tier === 'easy') {
    if (tone === 'friendly') return Math.max(5, base - 4);
    if (tone === 'playful') return Math.max(12, base - 4);
    if (tone === 'affectionate') return Math.max(30, base - 5);
  }
  return base;
}

export function validateCustomNickname(params: {
  rawNickname: string;
  character: Pick<UmamusumeCharacter, 'id' | 'name' | 'personality'>;
  relation?: Pick<CharacterRelation, 'affinity' | 'statusLabel' | 'mood'>;
}): NicknameValidationResult {
  const sanitized = sanitizeNickname(params.rawNickname);
  if (!sanitized) {
    return {
      ok: false,
      sanitized: '',
      tone: 'neutral',
      requiredBond: 0,
      error: 'Enter a nickname or choose Reset to restore the official name.',
    };
  }
  if (sanitized.length < 2) {
    return {
      ok: false,
      sanitized,
      tone: 'neutral',
      requiredBond: 0,
      error: 'Nickname must be at least 2 characters.',
    };
  }
  // Reject offensive/slur/harmful attempts or bracket prompt-injection tags
  if (/^\[.*\]$|<script|system:|ignore previous/i.test(sanitized)) {
    return {
      ok: false,
      sanitized,
      tone: 'neutral',
      requiredBond: 0,
      error: 'That nickname format is not allowed.',
    };
  }

  const tone = classifyNicknameTone(sanitized);
  const currentBond = Number(params.relation?.affinity ?? 0);
  const statusLower = (params.relation?.statusLabel || '').toLowerCase();
  const isRomanticMilestone =
    /\b(lover|lovers|crush|soulmate|sweetheart|partner|romantic)\b/.test(statusLower) &&
    currentBond >= 45;
  const requiredBond = getRequiredBondForNickname(tone, params.character, params.relation);

  if (tone === 'romantic' && isRomanticMilestone) {
    return { ok: true, sanitized, tone, requiredBond };
  }

  if (currentBond < requiredBond) {
    const labelMap: Record<NicknameTone, string> = {
      neutral: 'neutral',
      friendly: 'friendly',
      playful: 'playful/teasing',
      affectionate: 'affectionate',
      romantic: 'romantic',
    };
    return {
      ok: false,
      sanitized,
      tone,
      requiredBond,
      error:
        tone === 'neutral'
          ? `Custom nicknames for ${params.character.name} unlock at ${requiredBond}% Bond (currently ${currentBond.toFixed(1)}%).`
          : `A ${labelMap[tone]} nickname for ${params.character.name} unlocks at ${requiredBond}% Bond (currently ${currentBond.toFixed(1)}%).`,
    };
  }

  return { ok: true, sanitized, tone, requiredBond };
}

/**
 * Conversation-only display name resolver. Never mutates the character object.
 */
export function getConversationDisplayName(
  character: Pick<UmamusumeCharacter, 'name'>,
  relation?: Pick<CharacterRelation, 'nickname'>
): string {
  const nick = relation?.nickname?.trim();
  return nick ? nick : character.name;
}

/**
 * Builds the exact system notification message emitted when a user sets,
 * changes, or clears a character's custom nickname.
 * Uses the authenticated account username & handle when available.
 */
export function formatNicknameSystemNotice(params: {
  actorUsername: string;
  characterHandle: string;
  characterName: string;
  previousNickname?: string;
  nextNickname?: string;
}): string {
  const actor = (params.actorUsername || 'user').trim();
  const handle = `@${String(params.characterHandle || '').replace(/^@+/, '')}`;
  const prev = params.previousNickname?.trim();
  const next = params.nextNickname?.trim();

  if (!next) {
    if (prev) {
      return `${actor} removed "${handle}" nickname "${prev}" (restored ${params.characterName})`;
    }
    return `${actor} restored "${handle}" official name (${params.characterName})`;
  }
  if (prev && prev !== next) {
    return `${actor} has changed "${handle}" nickname from "${prev}" to "${next}"`;
  }
  return `${actor} has changed "${handle}" nickname to "${next}"`;
}
