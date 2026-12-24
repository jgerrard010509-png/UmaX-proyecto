import { CHARACTER_BY_ID } from '../data/characters';
import { getStatusLabelForAffinity } from '../data/initialWorld';
import {
  evaluateNewUnlockedTitles,
  getNewUnlockedTitleNotifications,
  mergeTitleProgress,
} from '../data/specialTitles';
import type {
  ActivityLogChange,
  CharacterRelation,
  CharacterTitleProgress,
  WorldState,
} from '../types/social';
import { roundBond } from './format';
import {
  computeRelationshipDimensions,
  sanitizeIncomingRelationshipLabel,
} from './relationshipDimensions';

export interface RelationshipTransition {
  charId: string;
  fromLabel: string;
  toLabel: string;
}

export interface RelationUpdateInput {
  authorId: string;
  affinityDelta?: number;
  relationshipTag?: string;
  mood?: string;
  memory?: string;
  reason?: string;
  followsUser?: boolean;
  currentlyFeeling?: string;
  knowsPrivateBio?: boolean;
  knowsCreator?: boolean;
  impersonationStrikes?: number;
  titleProgressDelta?: Partial<CharacterTitleProgress>;
}

/**
 * Canonicalizes a relationship label for equality comparison so minor
 * casing/spacing/trailing-punctuation drift never triggers false-positive
 * "relationship changed" notifications or state churn.
 */
export function normalizeRelationshipKey(label: string | undefined | null): string {
  return String(label || '')
    .trim()
    .replace(/[\u2018\u2019']/g, "'")
    .replace(/[._]+$/g, '')
    .replace(/\s*-\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function cleanRelationshipLabel(label: string | undefined | null): string {
  return String(label || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 48);
}

export function hasRelationshipLabelChanged(
  prevLabel: string | undefined | null,
  nextLabel: string | undefined | null
): boolean {
  const nextClean = cleanRelationshipLabel(nextLabel);
  if (!nextClean) return false;
  return normalizeRelationshipKey(prevLabel) !== normalizeRelationshipKey(nextClean);
}

/**
 * Resolves the next relationship label and whether a genuine transition occurred.
 * When an incoming label only differs by capitalization or whitespace (e.g.
 * "Strategic Allies With Tension" vs "Strategic Allies with tension"),
 * the existing canonical label is preserved and `changed` is `false`.
 */
export function resolveRelationshipTransition(params: {
  currentStatusLabel?: string;
  affinity: number;
  incomingTag?: string;
}): {
  nextStatus: string;
  changed: boolean;
  fromLabel: string;
  toLabel: string;
} {
  const fromLabel = cleanRelationshipLabel(params.currentStatusLabel) || 'Online Strangers';
  const incomingClean = cleanRelationshipLabel(params.incomingTag);

  if (incomingClean) {
    if (normalizeRelationshipKey(fromLabel) === normalizeRelationshipKey(incomingClean)) {
      return {
        nextStatus: fromLabel,
        changed: false,
        fromLabel,
        toLabel: fromLabel,
      };
    }
    return {
      nextStatus: incomingClean,
      changed: true,
      fromLabel,
      toLabel: incomingClean,
    };
  }

  const fallback = cleanRelationshipLabel(
    getStatusLabelForAffinity(params.affinity, fromLabel)
  ) || fromLabel;
  const changed = normalizeRelationshipKey(fromLabel) !== normalizeRelationshipKey(fallback);
  return {
    nextStatus: changed ? fallback : fromLabel,
    changed,
    fromLabel,
    toLabel: changed ? fallback : fromLabel,
  };
}

/**
 * Applies relation updates cleanly across any universe state, tracking genuine
 * relationship transitions separately from Affinity/Bond changes so UI toasts
 * and notifications never re-announce unchanged relationships.
 */
export function applyRelationUpdatesToMap(
  prevRelations: WorldState['relations'],
  updates: RelationUpdateInput[],
  nowIso: string = new Date().toISOString()
): {
  relations: WorldState['relations'];
  changes: ActivityLogChange[];
  newFollowers: string[];
  unlockedTitleMessages: string[];
  relationshipTransitions: RelationshipTransition[];
} {
  const next: WorldState['relations'] = { ...prevRelations };
  const changes: ActivityLogChange[] = [];
  const newFollowers: string[] = [];
  const unlockedTitleMessages: string[] = [];
  const relationshipTransitions: RelationshipTransition[] = [];

  for (const u of updates) {
    if (u.authorId === 'npc' || !CHARACTER_BY_ID[u.authorId]) continue;
    const cur: CharacterRelation = next[u.authorId] || {
      affinity: 0,
      statusLabel: 'Online Strangers',
      mood: 'Neutral',
      following: false,
      followsUser: false,
      memories: [],
    };
    const delta = roundBond(u.affinityDelta ?? 0);
    const affinity = roundBond(Math.max(-100, Math.min(100, cur.affinity + delta)));
    const memories =
      u.memory && !cur.memories.includes(u.memory)
        ? [...cur.memories, u.memory].slice(-24)
        : cur.memories;
    const nowFollows = Boolean(cur.followsUser || u.followsUser);
    if (nowFollows && !cur.followsUser) {
      newFollowers.push(u.authorId);
    }

    const sanitizedIncoming = u.relationshipTag
      ? sanitizeIncomingRelationshipLabel({
          incomingTag: u.relationshipTag,
          currentStatusLabel: cur.statusLabel,
          affinity,
          relation: { ...cur, affinity, memories },
        })
      : { label: undefined };

    const transition = resolveRelationshipTransition({
      currentStatusLabel: cur.statusLabel,
      affinity,
      incomingTag: sanitizedIncoming.label,
    });
    if (transition.changed) {
      relationshipTransitions.push({
        charId: u.authorId,
        fromLabel: transition.fromLabel,
        toLabel: transition.toLabel,
      });
    }

    const nowKnowsCreator = Boolean(cur.knowsCreator || u.knowsCreator);
    const nextStrikes =
      typeof u.impersonationStrikes === 'number'
        ? Math.max(cur.impersonationStrikes ?? 0, u.impersonationStrikes)
        : cur.impersonationStrikes;
    const nextTitleProgress = u.titleProgressDelta
      ? mergeTitleProgress(cur.titleProgress, u.titleProgressDelta)
      : cur.titleProgress;

    const nextRelBase: CharacterRelation = {
      ...cur,
      affinity,
      statusLabel: transition.nextStatus,
      mood: u.mood || cur.mood,
      followsUser: nowFollows,
      knowsPrivateBio: Boolean(cur.knowsPrivateBio || u.knowsPrivateBio),
      knowsCreator: nowKnowsCreator,
      creatorRevealedAt:
        nowKnowsCreator && !cur.knowsCreator ? nowIso : cur.creatorRevealedAt,
      impersonationStrikes: nextStrikes,
      lastImpersonationAt:
        typeof u.impersonationStrikes === 'number' &&
        u.impersonationStrikes > (cur.impersonationStrikes ?? 0)
          ? nowIso
          : cur.lastImpersonationAt,
      lastDelta: delta !== 0 ? delta : cur.lastDelta,
      lastReason: u.reason || cur.lastReason,
      currentlyFeeling: u.currentlyFeeling || cur.currentlyFeeling,
      memories,
      titleProgress: nextTitleProgress,
      relationshipDimensions: computeRelationshipDimensions({
        relation: {
          ...cur,
          affinity,
          statusLabel: transition.nextStatus,
          lastReason: u.reason || cur.lastReason,
          memories,
        },
        nowIso,
      }),
      lastInteractedAt: nowIso,
    };

    const prevTitles = cur.unlockedTitles;
    const nextTitles = evaluateNewUnlockedTitles(u.authorId, nextRelBase);
    const gainedMsgs = getNewUnlockedTitleNotifications(u.authorId, prevTitles, nextTitles);
    if (gainedMsgs.length > 0) {
      unlockedTitleMessages.push(...gainedMsgs);
    }

    next[u.authorId] = {
      ...nextRelBase,
      unlockedTitles: nextTitles,
    };

    if (delta !== 0 || u.reason || transition.changed) {
      changes.push({
        charId: u.authorId,
        delta,
        reason: u.reason,
        ...(transition.changed ? { statusLabel: transition.toLabel } : {}),
      });
    }
  }

  return {
    relations: next,
    changes,
    newFollowers,
    unlockedTitleMessages,
    relationshipTransitions,
  };
}
