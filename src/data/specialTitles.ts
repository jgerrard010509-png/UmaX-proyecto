/**
 * Non-restrictive Special Titles & Character Recognition Registry.
 *
 * Philosophy:
 *  - Titles NEVER lock characters, features, plans, or energy behind progression gates.
 *  - All 175 characters remain freely accessible from Day 1 in every universe.
 *  - Connects the complete 175-character A–Z lorebook (`specialTitlesLorebook.ts`)
 *    with existing unlocked titles and progress tracking.
 *  - Strictly preserves Ikuno Dictus's exclusive distinction as the first character
 *    told about the real creator of UmaX (`alwaysPublic: true` across all universes).
 *  - Hidden titles remain concealed until legitimately earned via tracked progress.
 */

import type { CharacterRelation, CharacterTitleProgress } from '../types/social.js';
import {
  IKUNO_DICTUS_EXCLUSIVE_TITLE,
  SPECIAL_TITLES_LOREBOOK,
  getSpecialTitlesForCharId,
  type CharacterSpecialTitleEntry,
} from './lorebooks/specialTitlesLorebook.js';

export const IKUNO_SPECIAL_CREATOR_TITLE = IKUNO_DICTUS_EXCLUSIVE_TITLE;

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
      'Reserved distinction honoring Ikuno Dictus as the very first character who personally learned @sahnenmann is the real creator of UmaX.',
  },
  {
    id: 'verified-creator-confidant',
    title: 'Keeper of the Creator Secret',
    description:
      'Earned when a character learns through a verified DM reveal that @sahnenmann created UmaX.',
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

export type TitleProgressRelationSlice = Pick<
  CharacterRelation,
  'affinity' | 'knowsCreator' | 'knowsPrivateBio' | 'unlockedTitles' | 'memories' | 'titleProgress'
>;

export interface TitleRequirementProgress {
  label: string;
  current: number;
  target: number;
  met: boolean;
}

export interface EvaluatedCharacterTitle {
  id: string;
  title: string;
  description: string;
  requirementText: string;
  conditionType: string;
  matchMode: 'all' | 'any';
  unlocked: boolean;
  alwaysPublic: boolean;
  hidden: boolean;
  overallPct: number;
  steps: TitleRequirementProgress[];
  unlockMessage: string;
}

export function mergeTitleProgress(
  existing: CharacterTitleProgress | undefined,
  delta: Partial<CharacterTitleProgress> | undefined
): CharacterTitleProgress {
  const cur = existing || {};
  const inc = delta || {};
  return {
    dmCount: Math.max(0, (cur.dmCount ?? 0) + (inc.dmCount ?? 0)),
    replyCount: Math.max(0, (cur.replyCount ?? 0) + (inc.replyCount ?? 0)),
    groupChatCount: Math.max(0, (cur.groupChatCount ?? 0) + (inc.groupChatCount ?? 0)),
    eventCount: Math.max(0, (cur.eventCount ?? 0) + (inc.eventCount ?? 0)),
    activityCount: Math.max(0, (cur.activityCount ?? 0) + (inc.activityCount ?? 0)),
    raceInteractions: Math.max(0, (cur.raceInteractions ?? 0) + (inc.raceInteractions ?? 0)),
    hiddenTriggerMet: Boolean(cur.hiddenTriggerMet || inc.hiddenTriggerMet),
  };
}

/**
 * Evaluates a single lorebook title strictly against real tracked relation metrics.
 * Manual self-claims never bypass this check.
 */
export function evaluateLorebookTitle(
  entry: CharacterSpecialTitleEntry,
  relation: Partial<TitleProgressRelationSlice> | undefined
): { met: boolean; overallPct: number; steps: TitleRequirementProgress[] } {
  if (entry.alwaysPublic) {
    return {
      met: true,
      overallPct: 100,
      steps: [{ label: 'Exclusive distinction', current: 1, target: 1, met: true }],
    };
  }

  const req = entry.requirements || {};
  const p = relation?.titleProgress || {};
  const affinity = Math.max(0, Number(relation?.affinity ?? 0));
  const memoriesCount = Array.isArray(relation?.memories) ? relation.memories.length : 0;

  const steps: TitleRequirementProgress[] = [];
  if (req.minAffinity) {
    steps.push({
      label: `Bond ${req.minAffinity}%`,
      current: Math.min(req.minAffinity, Math.round(affinity)),
      target: req.minAffinity,
      met: affinity >= req.minAffinity,
    });
  }
  if (req.minDmTurns) {
    const val = p.dmCount ?? 0;
    steps.push({
      label: `${req.minDmTurns} DMs`,
      current: Math.min(req.minDmTurns, val),
      target: req.minDmTurns,
      met: val >= req.minDmTurns,
    });
  }
  if (req.minReplies) {
    const val = p.replyCount ?? 0;
    steps.push({
      label: `${req.minReplies} Replies`,
      current: Math.min(req.minReplies, val),
      target: req.minReplies,
      met: val >= req.minReplies,
    });
  }
  if (req.minMemories) {
    steps.push({
      label: `${req.minMemories} Memories`,
      current: Math.min(req.minMemories, memoriesCount),
      target: req.minMemories,
      met: memoriesCount >= req.minMemories,
    });
  }
  if (req.minEvents) {
    const val = p.eventCount ?? 0;
    steps.push({
      label: `${req.minEvents} Events`,
      current: Math.min(req.minEvents, val),
      target: req.minEvents,
      met: val >= req.minEvents,
    });
  }
  if (req.minGroupChats) {
    const val = p.groupChatCount ?? 0;
    steps.push({
      label: `${req.minGroupChats} Group Msgs`,
      current: Math.min(req.minGroupChats, val),
      target: req.minGroupChats,
      met: val >= req.minGroupChats,
    });
  }
  if (req.minActivities) {
    const val = p.activityCount ?? 0;
    steps.push({
      label: `${req.minActivities} Activities`,
      current: Math.min(req.minActivities, val),
      target: req.minActivities,
      met: val >= req.minActivities,
    });
  }
  if (req.minRaceInteractions) {
    const val = p.raceInteractions ?? 0;
    steps.push({
      label: `${req.minRaceInteractions} Race Moments`,
      current: Math.min(req.minRaceInteractions, val),
      target: req.minRaceInteractions,
      met: val >= req.minRaceInteractions,
    });
  }
  if (req.requiresPrivateBio) {
    const ok = Boolean(relation?.knowsPrivateBio);
    steps.push({
      label: 'Private Story Shared',
      current: ok ? 1 : 0,
      target: 1,
      met: ok,
    });
  }
  if (req.requiresCreatorReveal) {
    const ok = Boolean(relation?.knowsCreator);
    steps.push({
      label: 'Verified Creator Reveal',
      current: ok ? 1 : 0,
      target: 1,
      met: ok,
    });
  }
  if (req.requiresHiddenTrigger) {
    const ok = Boolean(p.hiddenTriggerMet);
    steps.push({
      label: 'Secret Moment',
      current: ok ? 1 : 0,
      target: 1,
      met: ok,
    });
  }

  if (steps.length === 0) {
    return { met: false, overallPct: 0, steps: [] };
  }

  const isAnyMode = entry.matchMode === 'any';
  const met = isAnyMode ? steps.some((s) => s.met) : steps.every((s) => s.met);
  if (isAnyMode) {
    const maxPct = steps.reduce(
      (mx, s) => Math.max(mx, Math.min(1, s.current / Math.max(1, s.target))),
      0
    );
    return { met, overallPct: met ? 100 : Math.round(maxPct * 100), steps };
  }
  const sumPct = steps.reduce((acc, s) => acc + Math.min(1, s.current / Math.max(1, s.target)), 0);
  const overallPct = Math.round((sumPct / steps.length) * 100);
  return { met, overallPct, steps };
}

/**
 * Computes any newly unlocked non-restrictive titles for a character relation
 * inside the current universe without modifying Bond or locking anything.
 * Preserves existing unlocked titles and prevents duplicates.
 */
export function evaluateNewUnlockedTitles(
  charId: string,
  relation: Pick<
    CharacterRelation,
    'affinity' | 'knowsCreator' | 'knowsPrivateBio' | 'unlockedTitles' | 'memories' | 'titleProgress'
  >
): string[] {
  const existing = new Set<string>(
    Array.isArray(relation.unlockedTitles) ? relation.unlockedTitles : []
  );
  const next: string[] = Array.from(existing);

  const grant = (title: string) => {
    const clean = title.trim();
    if (clean && !existing.has(clean)) {
      existing.add(clean);
      next.push(clean);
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

  // Evaluate unique character-specific lorebook titles
  for (const entry of getSpecialTitlesForCharId(charId)) {
    if (existing.has(entry.title)) continue;
    const res = evaluateLorebookTitle(entry, relation);
    if (res.met) {
      grant(entry.title);
    }
  }

  return next;
}

/**
 * Returns user-facing unlock notifications for titles newly gained between
 * `prevTitles` and `nextTitles`. Never duplicates notifications for already-earned titles.
 */
export function getNewUnlockedTitleNotifications(
  charId: string,
  prevTitles: string[] | undefined,
  nextTitles: string[]
): string[] {
  const prevSet = new Set<string>(Array.isArray(prevTitles) ? prevTitles : []);
  const alwaysPublic = new Set<string>(ALWAYS_PUBLIC_TITLES_BY_CHAR_ID[charId] || []);
  const lorebookByTitle = new Map(
    getSpecialTitlesForCharId(charId).map((e) => [e.title, e])
  );
  const messages: string[] = [];

  for (const title of nextTitles) {
    if (prevSet.has(title) || alwaysPublic.has(title)) continue;
    const entry = lorebookByTitle.get(title);
    if (entry) {
      messages.push(entry.unlockMessage);
    } else {
      messages.push(`New Special Title unlocked: "${title}"`);
    }
  }
  return messages;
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

/**
 * Returns rich title metadata + live progress for the character profile modal.
 * Hidden titles conceal their name, description, and exact unlock requirements
 * until actually unlocked.
 */
export function getCharacterTitleDetails(
  charId: string,
  relation?: Partial<TitleProgressRelationSlice>
): {
  publicBadges: Array<{ title: string; description: string; isExclusive: boolean }>;
  lorebookEntries: EvaluatedCharacterTitle[];
} {
  const displayed = getDisplayedCharacterTitles(charId, relation as Pick<CharacterRelation, 'unlockedTitles'>);
  const unlockedSet = new Set<string>(displayed);
  const charLorebook = getSpecialTitlesForCharId(charId);
  const globalByTitle = new Map(SPECIAL_TITLE_DEFINITIONS.map((d) => [d.title, d]));
  const lorebookByTitle = new Map(charLorebook.map((e) => [e.title, e]));
  const alwaysPublicSet = new Set<string>(ALWAYS_PUBLIC_TITLES_BY_CHAR_ID[charId] || []);

  const publicBadges = displayed.map((title) => {
    const lb = lorebookByTitle.get(title);
    const gl = globalByTitle.get(title);
    return {
      title,
      description: lb?.description || gl?.description || 'Earned special recognition title.',
      isExclusive: Boolean(lb?.alwaysPublic || alwaysPublicSet.has(title)),
    };
  });

  const lorebookEntries: EvaluatedCharacterTitle[] = charLorebook.map((entry) => {
    const evalRes = evaluateLorebookTitle(entry, relation);
    const unlocked = Boolean(entry.alwaysPublic || unlockedSet.has(entry.title) || evalRes.met);
    const hideDetails = Boolean(entry.hidden && !unlocked);

    return {
      id: entry.id,
      title: hideDetails ? 'Hidden Special Title' : entry.title,
      description: hideDetails
        ? 'An undisclosed title waiting to be discovered through genuine interactions with this character.'
        : entry.description,
      requirementText: hideDetails
        ? 'Requirements hidden until discovered.'
        : entry.requirementText,
      conditionType: entry.conditionType,
      matchMode: entry.matchMode === 'any' ? 'any' : 'all',
      unlocked,
      alwaysPublic: Boolean(entry.alwaysPublic),
      hidden: Boolean(entry.hidden),
      overallPct: unlocked ? 100 : hideDetails ? 0 : evalRes.overallPct,
      steps: hideDetails ? [] : evalRes.steps,
      unlockMessage: entry.unlockMessage,
    };
  });

  return { publicBadges, lorebookEntries };
}

export { SPECIAL_TITLES_LOREBOOK, getSpecialTitlesForCharId };
