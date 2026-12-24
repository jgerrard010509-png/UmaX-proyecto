/**
 * Verification badge & eligibility system (shared between client UI and Node server).
 *
 * Separation of powers:
 *  1. Exclusive Creator Verification ('creator'):
 *     - Strictly reserved for the authoritative creator account (`account.isCreator === true`)
 *       AND canonical handle `@sahnenmann`.
 *     - Secondary personas on the creator account (e.g. `@chudmaxxer636`) NEVER inherit
 *       the Creator badge or creator privileges.
 *     - Regular accounts can NEVER obtain the Creator badge via display names, handles, or saves.
 *
 *  2. Community Blue Verified Badge ('blue'):
 *     - Persona-scoped (tied to a specific persona + its `verifiedHandle`).
 *     - Configurable follower threshold (extensible tier map in `COMMUNITY_VERIFICATION_TIERS`).
 *     - Changing a persona's handle invalidates/resets regular Blue Verification so verification
 *       cannot be bypassed or transferred by renaming handles.
 *     - Server is authoritative for status transitions (`none` -> `pending` -> `approved` | `rejected`).
 */

import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../easter-eggs/CreatorRecognition.js';
import type {
  GlobalPersonaTemplate,
  PersonaVerificationState,
  UserPersona,
} from '../types/social.js';

export interface VerificationTierConfig {
  id: 'blue';
  label: string;
  badgeColor: string;
  minFollowers: number;
  description: string;
}

export const COMMUNITY_VERIFICATION_TIERS: Record<'blue', VerificationTierConfig> = {
  blue: {
    id: 'blue',
    label: 'Verified Account',
    badgeColor: '#1D9BF0',
    minFollowers: 25_000,
    description:
      'Blue checkmark for established community personas with sustained reach at Tracen.',
  },
};

export const DEFAULT_BLUE_VERIFICATION_THRESHOLD =
  COMMUNITY_VERIFICATION_TIERS.blue.minFollowers;

export type EffectivePersonaBadge = 'creator' | 'blue' | null;

export function isCanonicalCreatorPersonaHandle(handle?: string | null): boolean {
  if (!handle) return false;
  return normalizeIdentityToken(handle) === CREATOR_CANONICAL_HANDLE;
}

export function isEligibleForExclusiveCreatorBadge(params: {
  handle?: string | null;
  isAccountCreator?: boolean;
}): boolean {
  return Boolean(params.isAccountCreator) && isCanonicalCreatorPersonaHandle(params.handle);
}

/**
 * Determines which badge should render for a persona (`'creator'`, `'blue'`, or `null`).
 * Enforces strict separation between the creator account's official `@sahnenmann` persona
 * and secondary/community personas.
 */
export function getEffectivePersonaBadge(params: {
  persona?: Pick<UserPersona, 'handle' | 'followers' | 'verification'> | null;
  isAccountCreator?: boolean;
  followerThreshold?: number;
}): EffectivePersonaBadge {
  const persona = params.persona;
  if (!persona) return null;

  if (
    isEligibleForExclusiveCreatorBadge({
      handle: persona.handle,
      isAccountCreator: params.isAccountCreator,
    })
  ) {
    return 'creator';
  }

  // Secondary personas & regular accounts can NEVER hold creator handle verification
  if (
    isReservedCreatorHandle(persona.handle || '') ||
    normalizeIdentityToken(persona.handle || '') === CREATOR_CANONICAL_USERNAME
  ) {
    return null;
  }

  const v = persona.verification;
  if (!v || v.status !== 'approved') {
    return null;
  }

  const normalizedHandle = normalizeIdentityToken(persona.handle || '');
  const normalizedVerifiedHandle = normalizeIdentityToken(v.verifiedHandle || '');
  if (!normalizedHandle || normalizedHandle !== normalizedVerifiedHandle) {
    return null;
  }

  const requiredFollowers =
    typeof v.followerThresholdAtRequest === 'number' && v.followerThresholdAtRequest > 0
      ? v.followerThresholdAtRequest
      : params.followerThreshold ?? DEFAULT_BLUE_VERIFICATION_THRESHOLD;

  if ((persona.followers ?? 0) < requiredFollowers) {
    return null;
  }

  return 'blue';
}

export interface BlueVerificationEligibility {
  isCreatorPersona: boolean;
  eligible: boolean;
  currentFollowers: number;
  requiredFollowers: number;
  remainingFollowers: number;
  status: NonNullable<PersonaVerificationState['status']>;
  handleChangedSinceVerification: boolean;
  reason?: string;
}

export function evaluateBlueVerificationEligibility(params: {
  persona: Pick<UserPersona, 'displayName' | 'handle' | 'followers' | 'verification'>;
  isAccountCreator?: boolean;
  followerThreshold?: number;
}): BlueVerificationEligibility {
  const threshold = params.followerThreshold ?? DEFAULT_BLUE_VERIFICATION_THRESHOLD;
  const currentFollowers = Math.max(0, Math.round(params.persona.followers || 0));
  const isCreatorPersona = isEligibleForExclusiveCreatorBadge({
    handle: params.persona.handle,
    isAccountCreator: params.isAccountCreator,
  });

  if (isCreatorPersona) {
    return {
      isCreatorPersona: true,
      eligible: false,
      currentFollowers,
      requiredFollowers: threshold,
      remainingFollowers: 0,
      status: 'none',
      handleChangedSinceVerification: false,
      reason: `Official creator persona @${CREATOR_CANONICAL_HANDLE} already holds the exclusive Creator Verified badge.`,
    };
  }

  const v = params.persona.verification;
  const normHandle = normalizeIdentityToken(params.persona.handle || '');
  const normVerifiedHandle = normalizeIdentityToken(v?.verifiedHandle || '');
  const handleChangedSinceVerification = Boolean(
    v &&
      v.status &&
      v.status !== 'none' &&
      normVerifiedHandle &&
      normVerifiedHandle !== normHandle
  );

  const effectiveStatus: PersonaVerificationState['status'] = handleChangedSinceVerification
    ? 'none'
    : v?.status || 'none';

  const remainingFollowers = Math.max(0, threshold - currentFollowers);
  const eligible =
    Boolean(params.persona.displayName?.trim()) &&
    Boolean(normHandle) &&
    !isReservedCreatorHandle(params.persona.handle || '') &&
    normalizeIdentityToken(params.persona.handle || '') !== CREATOR_CANONICAL_USERNAME &&
    currentFollowers >= threshold;

  return {
    isCreatorPersona: false,
    eligible,
    currentFollowers,
    requiredFollowers: threshold,
    remainingFollowers,
    status: effectiveStatus,
    handleChangedSinceVerification,
    reason: handleChangedSinceVerification
      ? 'Handle changed after verification — verification status was reset.'
      : v?.reason,
  };
}

/**
 * Strips/resets regular Blue Verification whenever a persona's handle changes so
 * a verified badge cannot be carried over or bypassed via renaming.
 */
export function resetVerificationIfHandleChanged<
  T extends Pick<UserPersona, 'handle' | 'verification'> | Pick<GlobalPersonaTemplate, 'handle' | 'verification'>,
>(
  nextPersona: T,
  previousHandle?: string | null
): { persona: T; reset: boolean } {
  const nextNorm = normalizeIdentityToken(nextPersona.handle || '');
  const prevNorm = normalizeIdentityToken(previousHandle || '');
  const verifiedNorm = normalizeIdentityToken(nextPersona.verification?.verifiedHandle || '');

  const handleChangedFromPrev = Boolean(prevNorm && nextNorm !== prevNorm);
  const handleMismatchWithVerified = Boolean(
    nextPersona.verification &&
      nextPersona.verification.status !== 'none' &&
      (!verifiedNorm || verifiedNorm !== nextNorm)
  );

  if (!handleChangedFromPrev && !handleMismatchWithVerified) {
    return { persona: nextPersona, reset: false };
  }

  return {
    persona: {
      ...nextPersona,
      verification: undefined,
    },
    reset: Boolean(nextPersona.verification && nextPersona.verification.status !== 'none'),
  };
}
