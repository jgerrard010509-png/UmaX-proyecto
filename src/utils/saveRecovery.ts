import { evaluateNewUnlockedTitles } from '../data/specialTitles';
import type {
  ActivityPlan,
  CharacterRelation,
  CharacterTitleProgress,
  DirectMessage,
  GroupChat,
  PostItem,
  SocialFeedLifecycleState,
  UniverseSummary,
  WorldState,
} from '../types/social';

/**
 * Browser `fetch(..., { keepalive: true })` rejects bodies larger than 64 KiB
 * immediately with `TypeError: Failed to fetch`. Keep a safe margin below 64 KiB.
 */
export const KEEPALIVE_SAFE_BYTE_LIMIT = 56 * 1024;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type SaveErrorKind = 'network' | 'auth' | 'conflict' | 'server' | 'validation' | 'unknown';

export interface ClassifiedSaveError {
  kind: SaveErrorKind;
  retryable: boolean;
  status?: number;
  code?: string;
  userMessage: string;
}

export function getUnsavedDraftStorageKey(userId: string, universeId: string): string {
  return `umax_unsaved_draft_${userId}_${universeId}`;
}

export function measureUtf8ByteLength(input: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(input).byteLength;
  }
  return input.length * 2;
}

export function classifySaveError(err: unknown): ClassifiedSaveError {
  const apiErr = (err || {}) as {
    name?: string;
    message?: string;
    status?: number;
    code?: string;
  };
  const msg = typeof apiErr.message === 'string' ? apiErr.message : '';
  const lower = msg.toLowerCase();
  const status = typeof apiErr.status === 'number' ? apiErr.status : undefined;

  if (status === 409 || apiErr.code === 'VERSION_CONFLICT') {
    return {
      kind: 'conflict',
      retryable: false,
      status: 409,
      code: apiErr.code,
      userMessage: msg || 'Server has a newer save for this universe.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      kind: 'auth',
      retryable: false,
      status,
      code: apiErr.code,
      userMessage:
        status === 401
          ? 'Session expired — sign in again to sync cached changes'
          : msg || 'Permission check blocked saving this update',
    };
  }
  if (status === 400 || status === 413 || status === 422) {
    return {
      kind: 'validation',
      retryable: false,
      status,
      code: apiErr.code,
      userMessage: msg || `Save rejected (${status})`,
    };
  }
  if (typeof status === 'number' && status >= 500) {
    return {
      kind: 'server',
      retryable: true,
      status,
      code: apiErr.code,
      userMessage: msg || `Server temporarily unavailable (${status})`,
    };
  }
  if (
    err instanceof TypeError ||
    lower.includes('failed to fetch') ||
    lower.includes('load failed') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('econnrefused') ||
    lower.includes('timeout') ||
    lower.includes('aborted')
  ) {
    return {
      kind: 'network',
      retryable: true,
      status,
      code: apiErr.code,
      userMessage: msg || 'Network connection interrupted',
    };
  }
  return {
    kind: 'unknown',
    retryable: false,
    status,
    code: apiErr.code,
    userMessage: msg || 'Could not save your universe progress to the server.',
  };
}

export function mergeChronologicalItems<T extends { id: string; createdAt?: string }>(
  baseItems: T[] = [],
  extraItems: T[] = []
): T[] {
  const map = new Map<string, { item: T; order: number }>();
  let order = 0;
  for (const m of baseItems) {
    if (m && typeof m.id === 'string') map.set(m.id, { item: m, order: order++ });
  }
  for (const m of extraItems) {
    if (m && typeof m.id === 'string') {
      const prev = map.get(m.id);
      map.set(m.id, { item: m, order: prev ? prev.order : order++ });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => {
      const ta = a.item.createdAt ? Date.parse(a.item.createdAt) : 0;
      const tb = b.item.createdAt ? Date.parse(b.item.createdAt) : 0;
      if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta - tb;
      return a.order - b.order;
    })
    .map((e) => e.item);
}

export function mergeFeedPostsNonDestructively(
  basePosts: PostItem[] = [],
  extraPosts: PostItem[] = [],
  maxPosts = 400
): PostItem[] {
  const byId = new Map<string, PostItem>();
  const seenEventKeys = new Set<string>();
  const accept = (p: PostItem | undefined, preferIncoming: boolean) => {
    if (!p || typeof p.id !== 'string') return;
    if (p.eventKey) {
      const existingByKey = Array.from(byId.values()).find((x) => x.eventKey === p.eventKey);
      if (existingByKey && existingByKey.id !== p.id) {
        if (!preferIncoming) return;
        byId.delete(existingByKey.id);
      }
      seenEventKeys.add(p.eventKey);
    }
    const prev = byId.get(p.id);
    if (!prev) {
      byId.set(p.id, p);
      return;
    }
    const replies = mergeChronologicalItems(prev.replies || [], p.replies || []);
    byId.set(p.id, {
      ...(preferIncoming ? { ...prev, ...p } : { ...p, ...prev }),
      replies,
      likes: Math.max(prev.likes ?? 0, p.likes ?? 0),
      reposts: Math.max(prev.reposts ?? 0, p.reposts ?? 0),
      likedByUser: preferIncoming ? p.likedByUser : Boolean(prev.likedByUser || p.likedByUser),
      repostedByUser: preferIncoming ? p.repostedByUser : Boolean(prev.repostedByUser || p.repostedByUser),
      bookmarkedByUser: preferIncoming
        ? p.bookmarkedByUser
        : Boolean(prev.bookmarkedByUser || p.bookmarkedByUser),
    });
  };
  for (const p of basePosts) accept(p, false);
  for (const p of extraPosts) accept(p, true);

  const sorted = Array.from(byId.values()).sort((a, b) => {
    const dayDiff = (b.dayPosted ?? 1) - (a.dayPosted ?? 1);
    if (dayDiff !== 0) return dayDiff;
    return Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
  });
  if (sorted.length <= maxPosts) return sorted;

  const isImportant = (p: PostItem) =>
    p.authorId === 'user' ||
    Boolean(p.bookmarkedByUser) ||
    p.feedCategory === 'race-result' ||
    p.feedCategory === 'purse' ||
    p.feedCategory === 'event';
  const keepRecentCount = Math.min(sorted.length, Math.max(120, Math.floor(maxPosts * 0.6)));
  const recentSlice = sorted.slice(0, keepRecentCount);
  const olderSlice = sorted.slice(keepRecentCount);
  const importantOlder = olderSlice.filter(isImportant);
  const routineOlder = olderSlice.filter((p) => !isImportant(p));
  const remainingSlots = Math.max(0, maxPosts - recentSlice.length);
  const keptOlder = [
    ...importantOlder.slice(0, remainingSlots),
    ...routineOlder.slice(0, Math.max(0, remainingSlots - Math.min(importantOlder.length, remainingSlots))),
  ].sort((a, b) => {
    const dayDiff = (b.dayPosted ?? 1) - (a.dayPosted ?? 1);
    if (dayDiff !== 0) return dayDiff;
    return Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
  });
  return [...recentSlice, ...keptOlder];
}

export function mergeFeedLifecycleStates(
  a?: SocialFeedLifecycleState,
  b?: SocialFeedLifecycleState
): SocialFeedLifecycleState | undefined {
  if (!a && !b) return undefined;
  const keys = Array.from(
    new Set([...(a?.processedEventKeys || []), ...(b?.processedEventKeys || [])])
  ).slice(-600);
  return {
    lastSyncedDay: Math.max(a?.lastSyncedDay ?? 1, b?.lastSyncedDay ?? 1),
    processedEventKeys: keys,
  };
}

function maxTitleProgress(
  a: CharacterTitleProgress | undefined,
  b: CharacterTitleProgress | undefined
): CharacterTitleProgress | undefined {
  if (!a && !b) return undefined;
  return {
    dmCount: Math.max(a?.dmCount ?? 0, b?.dmCount ?? 0),
    replyCount: Math.max(a?.replyCount ?? 0, b?.replyCount ?? 0),
    groupChatCount: Math.max(a?.groupChatCount ?? 0, b?.groupChatCount ?? 0),
    eventCount: Math.max(a?.eventCount ?? 0, b?.eventCount ?? 0),
    activityCount: Math.max(a?.activityCount ?? 0, b?.activityCount ?? 0),
    raceInteractions: Math.max(a?.raceInteractions ?? 0, b?.raceInteractions ?? 0),
    hiddenTriggerMet: Boolean(a?.hiddenTriggerMet || b?.hiddenTriggerMet),
  };
}

function isNonDefaultRelation(rel: CharacterRelation | undefined): boolean {
  if (!rel) return false;
  return Boolean(
    (rel.affinity ?? 0) !== 0 ||
      rel.following ||
      rel.followsUser ||
      rel.knowsCreator ||
      rel.knowsPrivateBio ||
      (rel.memories?.length || 0) > 0 ||
      (rel.unlockedTitles?.length || 0) > 0 ||
      Boolean(rel.titleProgress) ||
      (rel.statusLabel && rel.statusLabel !== 'Online Strangers') ||
      Boolean(rel.lastInteractedAt)
  );
}

export function extractTouchedRelations(
  relations: WorldState['relations'] | undefined
): WorldState['relations'] {
  const touched: WorldState['relations'] = {};
  for (const [cid, rel] of Object.entries(relations || {})) {
    if (isNonDefaultRelation(rel)) {
      touched[cid] = rel;
    }
  }
  return touched;
}

function statusRank(status: ActivityPlan['status'] | undefined): number {
  if (status === 'completed') return 3;
  if (status === 'active') return 2;
  return 1;
}

export function mergeActivitiesList(
  baseList: ActivityPlan[] = [],
  extraList: ActivityPlan[] = []
): { activities: ActivityPlan[]; recoveredTurns: number } {
  const map = new Map<string, ActivityPlan>();
  const order: string[] = [];
  let recoveredTurns = 0;

  for (const act of baseList) {
    if (!act?.id) continue;
    if (!map.has(act.id)) order.push(act.id);
    map.set(act.id, act);
  }

  for (const inc of extraList) {
    if (!inc?.id) continue;
    const prev = map.get(inc.id);
    if (!prev) {
      order.unshift(inc.id);
      map.set(inc.id, inc);
      recoveredTurns += inc.turns?.length || 1;
      continue;
    }
    const prevTurns = Array.isArray(prev.turns) ? prev.turns : [];
    const incTurns = Array.isArray(inc.turns) ? inc.turns : [];
    const useIncTurns = incTurns.length > prevTurns.length;
    const nextStatus: ActivityPlan['status'] =
      statusRank(inc.status) >= statusRank(prev.status) ? inc.status : prev.status;
    if (useIncTurns) {
      recoveredTurns += incTurns.length - prevTurns.length;
    }
    const merged: ActivityPlan = {
      ...(useIncTurns ? { ...prev, ...inc } : { ...inc, ...prev }),
      status: nextStatus,
      turns: useIncTurns ? incTurns : prevTurns,
      suggestedChoices:
        nextStatus === 'completed'
          ? []
          : useIncTurns
            ? inc.suggestedChoices ?? prev.suggestedChoices
            : prev.suggestedChoices ?? inc.suggestedChoices,
      startedAt: prev.startedAt || inc.startedAt,
      completedAt: nextStatus === 'completed' ? inc.completedAt || prev.completedAt : undefined,
      pendingBondDelta:
        nextStatus === 'completed'
          ? 0
          : useIncTurns
            ? inc.pendingBondDelta ?? prev.pendingBondDelta
            : prev.pendingBondDelta ?? inc.pendingBondDelta,
    };
    map.set(inc.id, merged);
  }

  return {
    activities: order.map((id) => map.get(id)!).filter(Boolean).slice(0, 40),
    recoveredTurns,
  };
}

export interface UnsavedDraftPayload {
  universeId: string;
  universeName?: string;
  updatedAt: string;
  dms: Record<string, DirectMessage[]>;
  groupChats: GroupChat[];
  activities?: ActivityPlan[];
  relations?: Record<string, CharacterRelation>;
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/**
 * Saves an emergency local backup of critical universe progress (DMs, group chats,
 * active/planned activities with turns, Bond/relationship/title state, universe name)
 * when saving or navigating away.
 * NEVER stores authentication tokens, passwords, or recovery codes.
 */
export function saveUnsavedDraftToStorage(
  userId: string | undefined,
  universeId: string | null,
  snap: WorldState,
  storage: StorageLike | null = defaultStorage()
): boolean {
  if (!userId || !universeId || !storage) return false;
  try {
    const payload: UnsavedDraftPayload = {
      universeId,
      universeName: snap.world?.name,
      updatedAt: new Date().toISOString(),
      dms: snap.dms || {},
      groupChats: (snap.groupChats || []).map((g) => ({
        id: g.id,
        name: g.name,
        memberIds: g.memberIds,
        messages: g.messages || [],
        createdAt: g.createdAt,
        lastMoodSummary: g.lastMoodSummary,
        lastDeltas: g.lastDeltas,
      })),
      activities: Array.isArray(snap.activities) ? snap.activities.slice(0, 40) : [],
      relations: extractTouchedRelations(snap.relations),
    };
    storage.setItem(getUnsavedDraftStorageKey(userId, universeId), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearUnsavedDraftFromStorage(
  userId: string | undefined,
  universeId: string | null,
  storage: StorageLike | null = defaultStorage()
): void {
  if (!userId || !universeId || !storage) return;
  try {
    storage.removeItem(getUnsavedDraftStorageKey(userId, universeId));
  } catch {
    // ignore storage errors
  }
}

function mergeTwoRelations(
  charId: string,
  baseRel: CharacterRelation | undefined,
  extraRel: CharacterRelation
): { relation: CharacterRelation; changed: boolean } {
  if (!baseRel) {
    return {
      relation: {
        ...extraRel,
        unlockedTitles: evaluateNewUnlockedTitles(charId, extraRel),
      },
      changed: isNonDefaultRelation(extraRel),
    };
  }
  const baseTs = baseRel.lastInteractedAt ? Date.parse(baseRel.lastInteractedAt) : 0;
  const extraTs = extraRel.lastInteractedAt ? Date.parse(extraRel.lastInteractedAt) : 0;
  const extraIsNewer = extraTs > baseTs;

  const mergedAffinity = extraIsNewer
    ? extraRel.affinity
    : Math.max(baseRel.affinity ?? 0, extraRel.affinity ?? 0);
  const mergedStatus = extraIsNewer && extraRel.statusLabel
    ? extraRel.statusLabel
    : baseRel.statusLabel;
  const mergedMemories = Array.from(
    new Set([...(baseRel.memories || []), ...(extraRel.memories || [])])
  );
  const mergedKnowsCreator = Boolean(baseRel.knowsCreator || extraRel.knowsCreator);
  const mergedKnowsPrivateBio = Boolean(baseRel.knowsPrivateBio || extraRel.knowsPrivateBio);
  const mergedProgress = maxTitleProgress(baseRel.titleProgress, extraRel.titleProgress);
  const seedTitles = Array.from(
    new Set([...(baseRel.unlockedTitles || []), ...(extraRel.unlockedTitles || [])])
  );

  const candidate: CharacterRelation = {
    ...(extraIsNewer ? { ...baseRel, ...extraRel } : { ...extraRel, ...baseRel }),
    affinity: mergedAffinity,
    statusLabel: mergedStatus,
    following: Boolean(baseRel.following || extraRel.following),
    followsUser: Boolean(baseRel.followsUser || extraRel.followsUser),
    knowsCreator: mergedKnowsCreator,
    creatorRevealedAt: extraRel.creatorRevealedAt || baseRel.creatorRevealedAt,
    knowsPrivateBio: mergedKnowsPrivateBio,
    memories: mergedMemories,
    titleProgress: mergedProgress,
    unlockedTitles: seedTitles,
  };
  candidate.unlockedTitles = evaluateNewUnlockedTitles(charId, candidate);

  const changed =
    candidate.affinity !== baseRel.affinity ||
    candidate.statusLabel !== baseRel.statusLabel ||
    candidate.knowsCreator !== baseRel.knowsCreator ||
    candidate.knowsPrivateBio !== baseRel.knowsPrivateBio ||
    candidate.memories.length > (baseRel.memories?.length ?? 0) ||
    candidate.unlockedTitles.length > (baseRel.unlockedTitles?.length ?? 0) ||
    JSON.stringify(candidate.titleProgress || {}) !== JSON.stringify(baseRel.titleProgress || {});

  return { relation: candidate, changed };
}

export function mergeUnsavedDraftIntoState(
  userId: string,
  universeId: string,
  hydrated: WorldState,
  storage: StorageLike | null = defaultStorage()
): { state: WorldState; recoveredCount: number } {
  if (!storage) return { state: hydrated, recoveredCount: 0 };
  try {
    const raw = storage.getItem(getUnsavedDraftStorageKey(userId, universeId));
    if (!raw) return { state: hydrated, recoveredCount: 0 };
    const draft = JSON.parse(raw) as Partial<UnsavedDraftPayload>;
    if (!draft || draft.universeId !== universeId) {
      return { state: hydrated, recoveredCount: 0 };
    }

    let recoveredCount = 0;
    const mergedDms: Record<string, DirectMessage[]> = { ...(hydrated.dms || {}) };
    for (const [cid, draftThread] of Object.entries(draft.dms || {})) {
      if (!Array.isArray(draftThread) || draftThread.length === 0) continue;
      const existingThread = mergedDms[cid] || [];
      const existingIds = new Set(existingThread.map((m) => m.id));
      const missing = draftThread.filter((m) => m && m.id && !existingIds.has(m.id));
      if (missing.length > 0) {
        recoveredCount += missing.length;
        mergedDms[cid] = mergeChronologicalItems(existingThread, draftThread);
      }
    }

    const existingGroups = Array.isArray(hydrated.groupChats) ? [...hydrated.groupChats] : [];
    const groupById = new Map(existingGroups.map((g) => [g.id, g]));
    for (const dg of draft.groupChats || []) {
      if (!dg || !dg.id) continue;
      const prevG = groupById.get(dg.id);
      if (!prevG) {
        recoveredCount += dg.messages?.length || 1;
        groupById.set(dg.id, dg);
      } else {
        const prevIds = new Set((prevG.messages || []).map((m) => m.id));
        const missing = (dg.messages || []).filter((m) => m && m.id && !prevIds.has(m.id));
        if (missing.length > 0) {
          recoveredCount += missing.length;
          groupById.set(dg.id, {
            ...prevG,
            messages: mergeChronologicalItems(prevG.messages || [], dg.messages || []),
          });
        }
      }
    }

    const mergedActs = Array.isArray(draft.activities) && draft.activities.length > 0
      ? mergeActivitiesList(hydrated.activities || [], draft.activities)
      : { activities: hydrated.activities || [], recoveredTurns: 0 };
    if (mergedActs.recoveredTurns > 0) {
      recoveredCount += mergedActs.recoveredTurns;
    }

    const mergedRelations: WorldState['relations'] = { ...(hydrated.relations || {}) };
    for (const [cid, draftRel] of Object.entries(draft.relations || {})) {
      if (!draftRel) continue;
      const res = mergeTwoRelations(cid, mergedRelations[cid], draftRel);
      if (res.changed) {
        recoveredCount += 1;
        mergedRelations[cid] = res.relation;
      }
    }

    if (recoveredCount === 0) {
      clearUnsavedDraftFromStorage(userId, universeId, storage);
      return { state: hydrated, recoveredCount: 0 };
    }

    return {
      state: {
        ...hydrated,
        dms: mergedDms,
        groupChats: Array.from(groupById.values()),
        activities: mergedActs.activities,
        relations: mergedRelations,
      },
      recoveredCount,
    };
  } catch {
    return { state: hydrated, recoveredCount: 0 };
  }
}

export function reconcileConflictWorldState(
  serverState: WorldState,
  localState: WorldState
): WorldState {
  const mergedDms: Record<string, DirectMessage[]> = { ...(localState.dms || {}) };
  for (const [cid, sThread] of Object.entries(serverState.dms || {})) {
    mergedDms[cid] = mergeChronologicalItems(sThread || [], mergedDms[cid] || []);
  }

  const groupById = new Map<string, GroupChat>();
  for (const sg of serverState.groupChats || []) {
    if (sg?.id) groupById.set(sg.id, sg);
  }
  for (const lg of localState.groupChats || []) {
    if (!lg?.id) continue;
    const sg = groupById.get(lg.id);
    groupById.set(
      lg.id,
      sg
        ? {
            ...sg,
            ...lg,
            messages: mergeChronologicalItems(sg.messages || [], lg.messages || []),
          }
        : lg
    );
  }

  const mergedRelations: WorldState['relations'] = {
    ...(serverState.relations || {}),
    ...(localState.relations || {}),
  };
  for (const [cid, sRel] of Object.entries(serverState.relations || {})) {
    const lRel = mergedRelations[cid];
    if (!lRel) {
      mergedRelations[cid] = sRel;
      continue;
    }
    const baseProgress = maxTitleProgress(sRel.titleProgress, lRel.titleProgress);
    const merged: CharacterRelation = {
      ...lRel,
      affinity: Math.max(sRel.affinity ?? 0, lRel.affinity ?? 0),
      knowsCreator: Boolean(sRel.knowsCreator || lRel.knowsCreator),
      creatorRevealedAt: lRel.creatorRevealedAt || sRel.creatorRevealedAt,
      knowsPrivateBio: Boolean(sRel.knowsPrivateBio || lRel.knowsPrivateBio),
      unlockedTitles: Array.from(
        new Set([...(sRel.unlockedTitles || []), ...(lRel.unlockedTitles || [])])
      ),
      memories: Array.from(new Set([...(sRel.memories || []), ...(lRel.memories || [])])),
      ...(baseProgress ? { titleProgress: baseProgress } : {}),
    };
    merged.unlockedTitles = evaluateNewUnlockedTitles(cid, merged);
    mergedRelations[cid] = merged;
  }

  const mergedActs = mergeActivitiesList(serverState.activities || [], localState.activities || []);
  const mergedPosts = mergeFeedPostsNonDestructively(serverState.posts || [], localState.posts || []);
  const mergedLifecycle = mergeFeedLifecycleStates(
    serverState.feedLifecycle,
    localState.feedLifecycle
  );

  return {
    ...serverState,
    ...localState,
    dayNumber: Math.max(serverState.dayNumber || 1, localState.dayNumber || 1),
    posts: mergedPosts,
    ...(mergedLifecycle ? { feedLifecycle: mergedLifecycle } : {}),
    world: {
      ...(localState.world || serverState.world),
      name: serverState.world?.name || localState.world?.name || 'UmaX',
    },
    dms: mergedDms,
    groupChats: Array.from(groupById.values()),
    activities: mergedActs.activities,
    relations: mergedRelations,
  };
}

/**
 * Selects a keepalive-safe payload when a page is unloading (`pagehide`/`beforeunload`).
 * - If full serialized patch fits under 56 KiB -> keepalive with full state.
 * - Otherwise builds a compact delta (`dms`, `groupChats`, `activities`, touched `relations`) and checks 56 KiB.
 * - If even the compact delta exceeds 56 KiB -> returns `{ patch, useKeepalive: false }` so the
 *   browser does not reject with `TypeError: Failed to fetch` (local draft already safeguards recovery).
 */
export function prepareKeepaliveSafeSavePatch(
  snapshot: WorldState,
  expectedRevision?: number
): {
  patch: {
    state: WorldState | Partial<WorldState>;
    expectedRevision?: number;
  };
  useKeepalive: boolean;
} {
  const fullPatch = {
    state: snapshot,
    ...(typeof expectedRevision === 'number' ? { expectedRevision } : {}),
  };
  if (measureUtf8ByteLength(JSON.stringify(fullPatch)) <= KEEPALIVE_SAFE_BYTE_LIMIT) {
    return { patch: fullPatch, useKeepalive: true };
  }

  const compactState: Partial<WorldState> = {
    dms: snapshot.dms || {},
    groupChats: snapshot.groupChats || [],
    activities: Array.isArray(snapshot.activities) ? snapshot.activities.slice(0, 40) : [],
    relations: extractTouchedRelations(snapshot.relations),
    totalActions: snapshot.totalActions,
  };
  const compactPatch = {
    state: compactState,
    ...(typeof expectedRevision === 'number' ? { expectedRevision } : {}),
  };
  if (measureUtf8ByteLength(JSON.stringify(compactPatch)) <= KEEPALIVE_SAFE_BYTE_LIMIT) {
    return { patch: compactPatch, useKeepalive: true };
  }

  return { patch: fullPatch, useKeepalive: false };
}

export interface SaveUniverseApiAdapter {
  saveUniverse(
    universeId: string,
    patch: {
      name?: string;
      state?: WorldState | Partial<WorldState>;
      expectedRevision?: number;
      allowDestructiveReset?: boolean;
    },
    options?: { keepalive?: boolean }
  ): Promise<{ universe: UniverseSummary }>;
}

export interface PersistOutcome {
  ok: boolean;
  universe?: UniverseSummary;
  reconciledState?: WorldState;
  error?: ClassifiedSaveError;
  attempts: number;
}

/**
 * Serialized, retry-capable save helper with 409 conflict reconciliation and
 * guaranteed local draft preservation when the server is unreachable.
 */
export async function executeUniverseSaveWithRecovery(params: {
  adapter: SaveUniverseApiAdapter;
  userId?: string;
  universeId: string;
  snapshot: WorldState;
  expectedRevision?: number;
  allowDestructiveReset?: boolean;
  isUnloadFlush?: boolean;
  retryDelaysMs?: number[];
  storage?: StorageLike | null;
  onRevisionUpdate?: (rev: number) => void;
}): Promise<PersistOutcome> {
  const storage = params.storage === undefined ? defaultStorage() : params.storage;
  const retryDelays = params.isUnloadFlush ? [] : (params.retryDelaysMs ?? [250, 750]);

  let requestPatch: {
    state: WorldState | Partial<WorldState>;
    expectedRevision?: number;
    allowDestructiveReset?: boolean;
  } = {
    state: params.snapshot,
    ...(typeof params.expectedRevision === 'number'
      ? { expectedRevision: params.expectedRevision }
      : {}),
    ...(params.allowDestructiveReset ? { allowDestructiveReset: true } : {}),
  };
  let useKeepalive = false;
  if (params.isUnloadFlush && !params.allowDestructiveReset) {
    const safe = prepareKeepaliveSafeSavePatch(params.snapshot, params.expectedRevision);
    requestPatch = safe.patch;
    useKeepalive = safe.useKeepalive;
  }

  let attempts = 0;
  let lastErr: unknown = null;

  for (let i = 0; i <= retryDelays.length; i++) {
    if (i > 0) {
      await new Promise((r) => setTimeout(r, retryDelays[i - 1]));
    }
    attempts += 1;
    try {
      const res = await params.adapter.saveUniverse(
        params.universeId,
        requestPatch,
        useKeepalive ? { keepalive: true } : undefined
      );
      if (typeof res.universe.revision === 'number') {
        params.onRevisionUpdate?.(res.universe.revision);
      } else if (typeof params.expectedRevision === 'number') {
        params.onRevisionUpdate?.(params.expectedRevision + 1);
      }
      clearUnsavedDraftFromStorage(params.userId, params.universeId, storage);
      return { ok: true, universe: res.universe, attempts };
    } catch (err) {
      lastErr = err;
      const apiErr = err as Error & {
        status?: number;
        code?: string;
        latestUniverse?: UniverseSummary;
        latestState?: WorldState;
      };
      if (
        apiErr.status === 409 &&
        apiErr.code === 'VERSION_CONFLICT' &&
        apiErr.latestUniverse &&
        apiErr.latestState &&
        !params.allowDestructiveReset
      ) {
        const latestRev =
          apiErr.latestUniverse.revision ??
          (params.expectedRevision ? params.expectedRevision + 1 : 2);
        params.onRevisionUpdate?.(latestRev);
        const reconciled = reconcileConflictWorldState(apiErr.latestState, params.snapshot);
        try {
          attempts += 1;
          const retryRes = await params.adapter.saveUniverse(params.universeId, {
            state: reconciled,
            expectedRevision: latestRev,
          });
          if (typeof retryRes.universe.revision === 'number') {
            params.onRevisionUpdate?.(retryRes.universe.revision);
          }
          clearUnsavedDraftFromStorage(params.userId, params.universeId, storage);
          return {
            ok: true,
            universe: retryRes.universe,
            reconciledState: reconciled,
            attempts,
          };
        } catch (conflictRetryErr) {
          saveUnsavedDraftToStorage(params.userId, params.universeId, reconciled, storage);
          return {
            ok: false,
            error: classifySaveError(conflictRetryErr),
            attempts,
          };
        }
      }

      const classified = classifySaveError(err);
      if (!classified.retryable) {
        break;
      }
    }
  }

  saveUnsavedDraftToStorage(params.userId, params.universeId, params.snapshot, storage);
  return {
    ok: false,
    error: classifySaveError(lastErr),
    attempts,
  };
}
