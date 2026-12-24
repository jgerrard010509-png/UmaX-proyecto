/**
 * Shared saved persona management & deletion helpers (client + tests).
 *
 * Safeguards:
 *  - Official creator identity (@sahnenmann) is strictly protected from deletion.
 *  - Deleting the currently active persona automatically switches to a valid remaining persona
 *    before completing deletion (prefers @sahnenmann for the creator account).
 *  - Never leaves an account/universe without a valid active persona.
 *  - Preserves all conversations, DMs, Bond, memories, titles, and universes.
 */

import { isCanonicalCreatorPersonaHandle } from './verification.js';
import type { GlobalPersonaTemplate, UserPersona, WorldState } from '../types/social.js';

export function normalizePersonaHandleKey(handle?: string | null): string {
  return String(handle || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase();
}

export function isProtectedCreatorPersona(
  persona: Pick<UserPersona, 'handle'> | null | undefined,
  isAccountCreator: boolean
): boolean {
  if (!persona) return false;
  return Boolean(isAccountCreator) && isCanonicalCreatorPersonaHandle(persona.handle);
}

export function deduplicateSavedPersonasList(list: UserPersona[]): UserPersona[] {
  const score = (p: UserPersona) =>
    (p.avatarUrl ? 4 : 0) +
    (p.bannerUrl ? 3 : 0) +
    (p.description?.trim() ? 3 : 0) +
    (p.bio?.trim() ? 2 : 0) +
    (p.verification?.status === 'approved' ? 2 : 0);

  const byHandle = new Map<string, UserPersona>();
  for (const p of list || []) {
    if (!p || !p.handle) continue;
    const key = normalizePersonaHandleKey(p.handle);
    if (!key) continue;
    const existing = byHandle.get(key);
    if (!existing || score(p) > score(existing)) {
      byHandle.set(key, p);
    }
  }
  return Array.from(byHandle.values());
}

export interface DeletePersonaCheck {
  allowed: boolean;
  reason?: string;
  isActive: boolean;
  fallbackPersona?: UserPersona;
}

export function selectFallbackPersonaAfterDeletion(
  remaining: UserPersona[],
  isAccountCreator: boolean
): UserPersona | undefined {
  if (remaining.length === 0) return undefined;
  if (isAccountCreator) {
    const creatorPersona = remaining.find((p) =>
      isCanonicalCreatorPersonaHandle(p.handle)
    );
    if (creatorPersona) return creatorPersona;
  }
  return remaining[0];
}

export function canDeleteSavedPersona(params: {
  savedPersonas: UserPersona[];
  activePersona: UserPersona;
  targetPersona: Pick<UserPersona, 'handle' | 'displayName'>;
  isAccountCreator: boolean;
}): DeletePersonaCheck {
  const targetKey = normalizePersonaHandleKey(params.targetPersona.handle);
  const activeKey = normalizePersonaHandleKey(params.activePersona.handle);
  const isActive = Boolean(targetKey && targetKey === activeKey);

  if (!targetKey) {
    return { allowed: false, isActive, reason: 'Invalid persona handle.' };
  }

  if (isProtectedCreatorPersona(params.targetPersona, params.isAccountCreator)) {
    return {
      allowed: false,
      isActive,
      reason: 'The official creator identity (@sahnenmann) is protected and cannot be deleted.',
    };
  }

  const deduped = deduplicateSavedPersonasList(params.savedPersonas);
  const remaining = deduped.filter(
    (p) => normalizePersonaHandleKey(p.handle) !== targetKey
  );

  // Ensure the active persona always remains valid (either kept, or another saved persona exists to switch to)
  const activeExistsInRemaining = remaining.some(
    (p) => normalizePersonaHandleKey(p.handle) === activeKey
  );
  const fallbackPersona = isActive
    ? selectFallbackPersonaAfterDeletion(remaining, params.isAccountCreator)
    : activeExistsInRemaining
      ? params.activePersona
      : selectFallbackPersonaAfterDeletion(remaining, params.isAccountCreator);

  if (isActive && !fallbackPersona) {
    return {
      allowed: false,
      isActive,
      reason:
        'At least one active persona is required. Create or switch to another persona before deleting this one.',
    };
  }

  if (remaining.length === 0 && deduped.length <= 1) {
    return {
      allowed: false,
      isActive,
      reason:
        'Cannot delete your last remaining saved persona. Create another persona first.',
    };
  }

  return {
    allowed: true,
    isActive,
    fallbackPersona,
  };
}

export function findMatchingGlobalPersonaTemplate(
  target: Pick<UserPersona, 'handle' | 'displayName'>,
  globalPersonas: GlobalPersonaTemplate[],
  isAccountCreator: boolean
): GlobalPersonaTemplate | undefined {
  const targetHandle = normalizePersonaHandleKey(target.handle);
  if (!targetHandle) return undefined;
  return (globalPersonas || []).find((tpl) => {
    const tplHandle = normalizePersonaHandleKey(tpl.handle);
    if (tplHandle === targetHandle) return true;
    if (isAccountCreator && isCanonicalCreatorPersonaHandle(target.handle)) {
      return isCanonicalCreatorPersonaHandle(tpl.handle);
    }
    return false;
  });
}

export function deleteSavedPersonaFromWorldState(params: {
  state: WorldState;
  targetHandle: string;
  isAccountCreator: boolean;
}):
  | {
      ok: true;
      nextState: WorldState;
      switchedToFallback?: UserPersona;
      deletedHandleKey: string;
    }
  | { ok: false; error: string } {
  const targetKey = normalizePersonaHandleKey(params.targetHandle);
  const deduped = deduplicateSavedPersonasList([
    ...(params.state.savedPersonas || []),
    ...(params.state.persona ? [params.state.persona] : []),
  ]);

  const targetObj =
    deduped.find((p) => normalizePersonaHandleKey(p.handle) === targetKey) ||
    params.state.persona;

  const check = canDeleteSavedPersona({
    savedPersonas: deduped,
    activePersona: params.state.persona,
    targetPersona: targetObj,
    isAccountCreator: params.isAccountCreator,
  });

  if (!check.allowed) {
    return { ok: false, error: check.reason || 'Cannot delete this persona.' };
  }

  const remaining = deduped.filter(
    (p) => normalizePersonaHandleKey(p.handle) !== targetKey
  );
  const switchedToFallback = check.isActive ? check.fallbackPersona : undefined;
  const nextActivePersona = switchedToFallback || params.state.persona;

  const tombstones = new Set<string>(
    (params.state.deletedSavedPersonaHandles || []).map(normalizePersonaHandleKey).filter(Boolean)
  );
  tombstones.add(targetKey);

  const nextState: WorldState = {
    ...params.state,
    persona: nextActivePersona,
    savedPersonas: remaining,
    deletedSavedPersonaHandles: Array.from(tombstones),
  };

  return {
    ok: true,
    nextState,
    switchedToFallback,
    deletedHandleKey: targetKey,
  };
}
