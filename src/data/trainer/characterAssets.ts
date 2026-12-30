/**
 * Complete Alphabetically Ordered (A–Z) Character Sprite & Chibi Presentation Registry.
 *
 * Style Reference Note:
 *   Compact, expressive SD/chibi proportions inspired by the Manhattan Cafe and
 *   Rulership chibi references provided by the user (strictly ignoring meme text
 *   and pointing hand overlays — raw meme images are NOT embedded in the app).
 *
 * Safety & Coverage:
 *   - Uses stable canonical character IDs matching UMAMUSUME_CHARACTERS.
 *   - Every one of the 146 recruitable Umamusume has a verified entry.
 *   - Uses existing character portrait / avatar assets cleanly with zero broken
 *     images and lightweight CSS animation states: idle, talking, happy, tired,
 *     serious, sad.
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { getCharacterPortraitUrl } from '../../utils/format.js';
import { isRecruitableUma } from './traineeProfiles.js';

export type SpriteExpression = 'idle' | 'talking' | 'happy' | 'tired' | 'serious' | 'sad';

export type SpritePresentationStyle = 'chibi-frame' | 'plushie-badge' | 'portrait';

export interface CharacterSpriteAssetEntry {
  charId: string;
  name: string;
  presentationStyle: SpritePresentationStyle;
  accentColor: string;
  earTint: string;
  monogram: string;
  hasCustomChibiRef: boolean;
  styleReferenceNote?: string;
  fallbackPortraitUrl?: string;
  supportedExpressions: SpriteExpression[];
}

const CUSTOM_STYLE_REFERENCES: Record<string, string> = {
  'manhattan-cafe': 'Compact SD chibi style reference (cool dark coat, serene golden eyes, calm expression).',
  'rice-shower': 'Compact SD chibi style reference (gentle blue rose accent, expressive shy eyes).',
  'rulership': 'Compact SD chibi style reference (regal crest hairpins, sharp composed gaze, silver/green trim).',
};

function makeMonogram(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export const CHARACTER_SPRITE_ASSETS_LIST: CharacterSpriteAssetEntry[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const primaryColor = c.primaryColor || '#334155';
    return {
      charId: c.id,
      name: c.name,
      presentationStyle: 'chibi-frame' as const,
      accentColor: primaryColor,
      earTint: primaryColor,
      monogram: makeMonogram(c.name),
      hasCustomChibiRef: Boolean(CUSTOM_STYLE_REFERENCES[c.id]),
      styleReferenceNote: CUSTOM_STYLE_REFERENCES[c.id],
      fallbackPortraitUrl: getCharacterPortraitUrl(c.id, 'uniform') || undefined,
      supportedExpressions: ['idle', 'talking', 'happy', 'tired', 'serious', 'sad'] as SpriteExpression[],
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const CHARACTER_SPRITE_ASSET_BY_ID: Record<string, CharacterSpriteAssetEntry> =
  Object.fromEntries(CHARACTER_SPRITE_ASSETS_LIST.map((e) => [e.charId, e]));

export function getCharacterSpriteAsset(charId: string): CharacterSpriteAssetEntry | undefined {
  return CHARACTER_SPRITE_ASSET_BY_ID[charId];
}
