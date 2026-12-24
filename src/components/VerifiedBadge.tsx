import { BadgeCheck, ShieldCheck } from 'lucide-react';
import type { UserPersona } from '../types/social';
import {
  getEffectivePersonaBadge,
  type EffectivePersonaBadge,
} from '../utils/verification';

interface VerifiedBadgeProps {
  kind: EffectivePersonaBadge;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<VerifiedBadgeProps['size']>, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-[17px] h-[17px]',
};

/**
 * Renders either the Exclusive Creator Badge (`'creator'`) or the Community Blue Verified Badge (`'blue'`).
 * Never renders anything when `kind` is null.
 */
export function VerifiedBadge({
  kind,
  size = 'sm',
  className = '',
}: VerifiedBadgeProps) {
  if (!kind) return null;
  const dim = SIZE_CLASSES[size];

  if (kind === 'creator') {
    return (
      <span
        className={`inline-flex items-center shrink-0 ${className}`}
        title="Verified Official Creator (@sahnenmann)"
        aria-label="Verified official creator badge"
      >
        <ShieldCheck className={`${dim} text-amber-500 dark:text-amber-400`} />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center shrink-0 ${className}`}
      title="Verified Account"
      aria-label="Verified blue checkmark badge"
    >
      <BadgeCheck className={`${dim} text-[#1D9BF0]`} />
    </span>
  );
}

interface PersonaVerifiedBadgeProps {
  persona?: Pick<UserPersona, 'handle' | 'followers' | 'verification'> | null;
  isAccountCreator?: boolean;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export function PersonaVerifiedBadge({
  persona,
  isAccountCreator = false,
  size = 'sm',
  className = '',
}: PersonaVerifiedBadgeProps) {
  const kind = getEffectivePersonaBadge({
    persona,
    isAccountCreator,
  });
  return <VerifiedBadge kind={kind} size={size} className={className} />;
}
