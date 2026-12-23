/**
 * Non-restrictive Special Titles & Character Recognition Registry.
 *
 * Philosophy:
 *  - Titles NEVER lock characters, features, plans, or energy behind progression gates.
 *  - All 175 characters remain freely accessible from Day 1 in every universe.
 *  - Titles simply celebrate meaningful relationship milestones and unique history,
 *    preserving Ikuno Dictus's exclusive distinction as the first character told
 *    about the real creator of UmaX.
 */

import type { CharacterRelation } from '../types/social.js';

export const IKUNO_SPECIAL_CREATOR_TITLE = "The Creator's Not-So-Secret Favorite";

export interface SpecialTitleDefinition {
  id: string;
  title: string;
  charId?: string; // Omit for titles earnable with any character
  description: string;
}

export const SPECIAL_TITLE_DEFINITIONS: SpecialTitleDefinition[] = [
  {
    id: 'ikuno-creator-favorite',
    title: IKUNO_SPECIAL_CREATOR_TITLE,
    charId: 'ikuno-dictus',
    description:
      'Reserved distinction honoring Ikuno Dictus as the very first character who personally learned @sahnemann is the real creator of UmaX.',
  },
  {
    id: 'verified-creator-confidant',
    title: 'Keeper of the Creator Secret',
    description:
      'Earned when a character learns through a verified DM reveal that @sahnemann created UmaX.',
  },
  {
    id: 'trusted-circle',
    title: 'Trusted Confidant',
    description: 'Earned through steady sincerity and reaching 40%+ Bond.',
  },
  {
    id: 'deep-bond',
    title: 'Heart of the Turf',
    description: 'Earned when Bond reaches 75%+ through memorable moments together.',
  },
  {
    id: 'private-bio-trusted',
    title: 'Behind the Profile',
    description: 'Earned when a character organically learns your private personal story.',
  },
];

export const ALWAYS_PUBLIC_TITLES_BY_CHAR_ID: Record<string, string[]> = {
  'ikuno-dictus': [IKUNO_SPECIAL_CREATOR_TITLE],
};

/**
 * Computes any newly unlocked non-restrictive titles for a character relation
 * inside the current universe without modifying Bond or locking anything.
 */
export function evaluateNewUnlockedTitles(
  charId: string,
  relation: Pick<
    CharacterRelation,
    'affinity' | 'knowsCreator' | 'knowsPrivateBio' | 'unlockedTitles'
  >
): string[] {
  const existing = new Set<string>(
    Array.isArray(relation.unlockedTitles) ? relation.unlockedTitles : []
  );
  const next: string[] = Array.from(existing);

  const grant = (title: string) => {
    if (!existing.has(title)) {
      existing.add(title);
      next.push(title);
    }
  };

  for (const pub of ALWAYS_PUBLIC_TITLES_BY_CHAR_ID[charId] || []) {
    grant(pub);
  }

  if (relation.knowsCreator) {
    if (charId === 'ikuno-dictus') {
      grant(IKUNO_SPECIAL_CREATOR_TITLE);
    } else {
      grant('Keeper of the Creator Secret');
    }
  }
  if ((relation.affinity ?? 0) >= 40) {
    grant('Trusted Confidant');
  }
  if ((relation.affinity ?? 0) >= 75) {
    grant('Heart of the Turf');
  }
  if (relation.knowsPrivateBio) {
    grant('Behind the Profile');
  }

  return next;
}

/**
 * Returns the deduplicated list of titles to display publicly on a character's
 * profile. Permanent character-level titles (e.g. Ikuno Dictus's exclusive title)
 * ALWAYS appear for every user across every universe regardless of unlock state.
 */
export function getDisplayedCharacterTitles(
  charId: string,
  relation?: Pick<CharacterRelation, 'unlockedTitles'>
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (title: string) => {
    const clean = typeof title === 'string' ? title.trim() : '';
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  };
  for (const pub of ALWAYS_PUBLIC_TITLES_BY_CHAR_ID[charId] || []) {
    add(pub);
  }
  if (Array.isArray(relation?.unlockedTitles)) {
    for (const t of relation.unlockedTitles) {
      add(t);
    }
  }
  return out;
}

