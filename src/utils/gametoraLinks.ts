/**
 * Verified GameTora Character Profile URL Helper.
 *
 * Resolves external GameTora profile URLs strictly from GAMETORA_META entries
 * (verified 175/175 against live GameTora __NEXT_DATA__ charData pages).
 * Never guesses slugs from display names. Gracefully returns null if unmapped.
 */

import { GAMETORA_META } from '../data/gametoraMeta';

const GAMETORA_CHARACTER_URL_RE = /^https:\/\/gametora\.com\/umamusume\/characters\/[a-z0-9-]+$/;

/**
 * Known spelling/alias overrides mapping normalized IDs to canonical GAMETORA_META keys.
 */
const CHARACTER_ID_ALIASES: Record<string, string> = {
  'k.s.miracle': 'ks-miracle',
  ksmiracle: 'ks-miracle',
  't.m.opera-o': 'tm-opera-o',
  'tm-opera': 'tm-opera-o',
  'st2': 'st-2',
};

export function isValidGameToraCharacterUrl(url: string | undefined | null): url is string {
  return typeof url === 'string' && GAMETORA_CHARACTER_URL_RE.test(url.trim());
}

export function getVerifiedGameToraUrl(charId: string | undefined | null): string | null {
  if (!charId || typeof charId !== 'string') return null;
  const trimmed = charId.trim();
  const normalized = trimmed.toLowerCase();
  const resolvedId = CHARACTER_ID_ALIASES[normalized] || trimmed;
  const meta = GAMETORA_META[resolvedId] || GAMETORA_META[normalized];
  if (!meta?.galleryUrl) return null;
  const cleanUrl = meta.galleryUrl.trim();
  return isValidGameToraCharacterUrl(cleanUrl) ? cleanUrl : null;
}
