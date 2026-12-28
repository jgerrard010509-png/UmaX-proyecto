/**
 * Individual A–Z Blocking & Reconciliation Personality Registry (all 146 recruitable Umamusume).
 *
 * Every profile derives directly from `characterRelationshipProfiles.ts` traits,
 * `emotionalOpenness`, `boundaryStyle`, and canon companion ties so each character
 * reacts uniquely to boundary violations, deterioration, apologies, public accountability,
 * mutual-friend mediation, and consistent improvement over time.
 *
 * Strictly sorted alphabetically A–Z by display name.
 * Non-recruitable Staff/NPC entries receive clean personality-derived fallbacks.
 */

import { CHARACTER_BY_ID } from '../characters.js';
import {
  CHARACTER_RELATIONSHIP_PROFILES_LIST,
  getCharacterRelationshipProfile,
  type BoundaryResponseStyle,
  type CharacterRelationshipProfile,
} from './characterRelationshipProfiles.js';
import { isProtectedCharacter } from './protectedCharacters.js';

export interface BlockingReconciliationProfile {
  charId: string;
  name: string;
  /** Threshold on the 0–100 deterioration meter required before the character blocks (normally 100). */
  blockThreshold: number;
  /** Individual multiplier for how fast repeated violations increase deterioration (0.7–1.45). */
  violationGainMultiplier: number;
  /** Individual difficulty of reconciliation (0.6 = very receptive, 1.85 = very difficult). */
  reconciliationDifficulty: number;
  /** Minimum reconciliation attempts required before the character will accept unblocking. */
  minAttemptsBeforeAccept: number;
  /** If true, distrustful/guarded characters expect behavioral consistency over time. */
  requiresConsistency: boolean;
  /** Bonus multiplier for public apologies (proud/image-conscious value it; shy prefer private). */
  publicApologyBonus: number;
  /** Bonus multiplier for private sincere apologies. */
  privateApologyBonus: number;
  /** Bonus multiplier for mutual friend mediation. */
  mediationBonus: number;
  /** How quickly trust/comfort recover per positive interaction after unblocking (0.7–1.35). */
  trustRecoveryRate: number;
  /** Up to 3 canon companions or teammates who are strong mutual-friend mediators. */
  preferredMediators: string[];
  /** Distinct personality archetype summary driving refusal/reconciliation tone. */
  temperament:
    | 'proud'
    | 'shy'
    | 'insecure'
    | 'kind'
    | 'distrustful'
    | 'direct'
    | 'protective';
  /** Short human-readable note explaining how this character approaches reconciliation. */
  reconciliationNote: string;
}

// Explicit canon-aligned tuning & mediator overrides for notable characters.
// Still combined seamlessly with each character's full profile in characterRelationshipProfiles.ts.
const CANON_RECONCILIATION_OVERRIDES: Record<
  string,
  Partial<
    Pick<
      BlockingReconciliationProfile,
      | 'reconciliationDifficulty'
      | 'minAttemptsBeforeAccept'
      | 'requiresConsistency'
      | 'publicApologyBonus'
      | 'privateApologyBonus'
      | 'mediationBonus'
      | 'trustRecoveryRate'
      | 'preferredMediators'
      | 'temperament'
      | 'reconciliationNote'
      | 'violationGainMultiplier'
    >
  >
> = {
  'agnes-tachyon': {
    temperament: 'distrustful',
    reconciliationDifficulty: 1.4,
    requiresConsistency: true,
    preferredMediators: ['manhattan-cafe', 'jungle-pocket', 'daiwa-scarlet'],
    reconciliationNote: 'Skeptical of empty words; expects measurable, consistent respect over time.',
  },
  'air-groove': {
    temperament: 'proud',
    reconciliationDifficulty: 1.55,
    minAttemptsBeforeAccept: 2,
    publicApologyBonus: 1.35,
    preferredMediators: ['symboli-rudolf', 'narita-brian', 'hishi-amazon'],
    reconciliationNote: 'Demands accountability, dignity, and visible maturity before reopening trust.',
  },
  'air-shakur': {
    temperament: 'distrustful',
    reconciliationDifficulty: 1.65,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    publicApologyBonus: 0.75,
    preferredMediators: ['fine-motion', 'gold-city', 'mejiro-mcqueen'],
    reconciliationNote: 'Strongly dislikes performative apologies; only consistent action moves her.',
  },
  'almond-eye': {
    temperament: 'direct',
    violationGainMultiplier: 1.25,
    reconciliationDifficulty: 1.5,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    preferredMediators: ['lucky-lilac', 'daring-tact', 'kiseki'],
    reconciliationNote: 'Sets crisp standards and expects calm, respectful consistency to rebuild trust.',
  },
  'daiichi-ruby': {
    temperament: 'proud',
    reconciliationDifficulty: 1.75,
    minAttemptsBeforeAccept: 3,
    requiresConsistency: true,
    publicApologyBonus: 1.3,
    preferredMediators: ['ks-miracle', 'daitaku-helios', 'mejiro-palmer'],
    reconciliationNote: 'Impeccable family pride makes reconciliation slow and earned strictly through honor.',
  },
  'daiwa-scarlet': {
    temperament: 'proud',
    reconciliationDifficulty: 1.35,
    minAttemptsBeforeAccept: 2,
    publicApologyBonus: 1.15,
    preferredMediators: ['vodka', 'aston-machan', 'agnes-tachyon'],
    reconciliationNote: 'Prickly when embarrassed or disrespected, though honest directness eventually lands.',
  },
  'dream-journey': {
    temperament: 'distrustful',
    reconciliationDifficulty: 1.8,
    minAttemptsBeforeAccept: 3,
    requiresConsistency: true,
    publicApologyBonus: 0.8,
    preferredMediators: ['orfevre', 'gold-ship', 'nakayama-festa'],
    reconciliationNote: 'Deeply guarded beneath polite poise; remembers every broken boundary for a long time.',
  },
  'gentildonna': {
    temperament: 'proud',
    violationGainMultiplier: 1.2,
    reconciliationDifficulty: 1.85,
    minAttemptsBeforeAccept: 3,
    requiresConsistency: true,
    publicApologyBonus: 1.35,
    preferredMediators: ['verxina', 'win-variation', 'orfevre'],
    reconciliationNote: 'Formidable pride and exacting standards — requires repeated proof of genuine respect.',
  },
  'gold-ship': {
    temperament: 'direct',
    reconciliationDifficulty: 1.15,
    mediationBonus: 1.25,
    preferredMediators: ['mejiro-mcqueen', 'nakayama-festa', 'just-a-way'],
    reconciliationNote: 'Jokes easily, yet gets dead serious about broken boundaries until you own up straight.',
  },
  'haru-urara': {
    temperament: 'kind',
    violationGainMultiplier: 1.25,
    reconciliationDifficulty: 0.85,
    minAttemptsBeforeAccept: 1,
    publicApologyBonus: 0.9,
    privateApologyBonus: 1.25,
    mediationBonus: 1.3,
    trustRecoveryRate: 1.2,
    preferredMediators: ['king-halo', 'rice-shower', 'seiun-sky'],
    reconciliationNote: 'Warm and quick to forgive genuine remorse, though still strictly protected against boundary pushes.',
  },
  'hishi-akebono': {
    temperament: 'kind',
    violationGainMultiplier: 1.2,
    reconciliationDifficulty: 0.8,
    minAttemptsBeforeAccept: 1,
    privateApologyBonus: 1.2,
    mediationBonus: 1.25,
    trustRecoveryRate: 1.2,
    preferredMediators: ['biko-pegasus', 'maruzensky', 'taiki-shuttle'],
    reconciliationNote: 'Gentle and appreciative of heartfelt apologies paired with respectful behavior.',
  },
  'ikuno-dictus': {
    temperament: 'distrustful',
    reconciliationDifficulty: 1.45,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    publicApologyBonus: 1.1,
    preferredMediators: ['mejiro-mcqueen', 'nice-nature', 'matikanetannhauser'],
    reconciliationNote: 'Evaluates conduct systematically; needs documented consistency rather than flattery.',
  },
  'king-halo': {
    temperament: 'proud',
    reconciliationDifficulty: 1.4,
    minAttemptsBeforeAccept: 2,
    publicApologyBonus: 1.3,
    preferredMediators: ['haru-urara', 'seiun-sky', 'special-week'],
    reconciliationNote: 'Values visible respect and owning up publicly when honor is hurt.',
  },
  'maruzensky': {
    temperament: 'kind',
    reconciliationDifficulty: 0.9,
    minAttemptsBeforeAccept: 1,
    privateApologyBonus: 1.2,
    trustRecoveryRate: 1.25,
    preferredMediators: ['special-week', 'rice-shower', 'mejiro-mcqueen'],
    reconciliationNote: 'Straightforward and forgiving once she sees sincere accountability and zero repeat behavior.',
  },
  'mejiro-bright': {
    temperament: 'kind',
    reconciliationDifficulty: 0.9,
    minAttemptsBeforeAccept: 1,
    privateApologyBonus: 1.25,
    publicApologyBonus: 0.85,
    preferredMediators: ['mejiro-mcqueen', 'mejiro-dober', 'mejiro-ryan'],
    reconciliationNote: 'Soft-spoken and patient, yet quietly asks for genuine gentleness before relaxing again.',
  },
  'mejiro-dober': {
    temperament: 'insecure',
    reconciliationDifficulty: 1.45,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    publicApologyBonus: 0.7,
    privateApologyBonus: 1.2,
    mediationBonus: 1.35,
    preferredMediators: ['mejiro-ryan', 'mejiro-bright', 'mejiro-mcqueen'],
    reconciliationNote: 'Doubts whether sudden apologies are real; calm private reassurance and trusted friends help most.',
  },
  'mejiro-mcqueen': {
    temperament: 'proud',
    reconciliationDifficulty: 1.5,
    minAttemptsBeforeAccept: 2,
    publicApologyBonus: 1.3,
    preferredMediators: ['gold-ship', 'tokai-teio', 'ikuno-dictus'],
    reconciliationNote: 'Upholds Mejiro dignity and expects formal sincerity and steady restraint afterward.',
  },
  'mejiro-ramonu': {
    temperament: 'proud',
    reconciliationDifficulty: 1.85,
    minAttemptsBeforeAccept: 3,
    requiresConsistency: true,
    publicApologyBonus: 1.25,
    preferredMediators: ['mejiro-ardor', 'mejiro-palmer', 'mejiro-mcqueen'],
    reconciliationNote: 'Rarely reconsiders a severed boundary without extraordinary sincerity and time.',
  },
  'narita-brian': {
    temperament: 'distrustful',
    reconciliationDifficulty: 1.65,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    publicApologyBonus: 0.85,
    preferredMediators: ['biwa-hayahide', 'hishi-amazon', 'symboli-rudolf'],
    reconciliationNote: 'Unimpressed by excuses or crowds; prove change through quiet, consistent respect.',
  },
  'nishino-flower': {
    temperament: 'shy',
    violationGainMultiplier: 1.3,
    reconciliationDifficulty: 1.2,
    minAttemptsBeforeAccept: 2,
    publicApologyBonus: 0.65,
    privateApologyBonus: 1.2,
    mediationBonus: 1.35,
    preferredMediators: ['seiun-sky', 'sakura-bakushin-o', 'biko-pegasus'],
    reconciliationNote: 'Quietly hurt by boundary violations and prefers gentle time and trusted friends helping mediate.',
  },
  'orfevre': {
    temperament: 'proud',
    violationGainMultiplier: 1.2,
    reconciliationDifficulty: 1.85,
    minAttemptsBeforeAccept: 3,
    requiresConsistency: true,
    publicApologyBonus: 1.4,
    preferredMediators: ['dream-journey', 'gold-ship', 'win-variation'],
    reconciliationNote: 'Demands total deference, public accountability, and unwavering proof before granting mercy.',
  },
  'rice-shower': {
    temperament: 'insecure',
    reconciliationDifficulty: 1.35,
    minAttemptsBeforeAccept: 2,
    publicApologyBonus: 0.65,
    privateApologyBonus: 1.25,
    mediationBonus: 1.4,
    preferredMediators: ['mihono-bourbon', 'haru-urara', 'maruzensky'],
    reconciliationNote: 'Worries she caused the conflict or that the apology is hollow; gentle patience and Bourbon or Urara help.',
  },
  'sakura-bakushin-o': {
    temperament: 'direct',
    reconciliationDifficulty: 0.95,
    minAttemptsBeforeAccept: 1,
    publicApologyBonus: 1.2,
    preferredMediators: ['nishino-flower', 'special-week', 'tokai-teio'],
    reconciliationNote: 'Accepts earnest Class-Rep-approved accountability and clear promises to stay respectful.',
  },
  'seiun-sky': {
    temperament: 'distrustful',
    reconciliationDifficulty: 1.25,
    requiresConsistency: true,
    publicApologyBonus: 0.85,
    preferredMediators: ['nishino-flower', 'king-halo', 'special-week'],
    reconciliationNote: 'Smiles off small things, yet reads insincerity effortlessly and waits to see real change.',
  },
  'special-week': {
    temperament: 'kind',
    reconciliationDifficulty: 0.8,
    minAttemptsBeforeAccept: 1,
    privateApologyBonus: 1.25,
    mediationBonus: 1.2,
    trustRecoveryRate: 1.25,
    preferredMediators: ['silence-suzuka', 'tokai-teio', 'grass-wonder'],
    reconciliationNote: 'Open-hearted and appreciative of honest apologies, though repeat disrespect truly hurts her.',
  },
  'super-creek': {
    temperament: 'kind',
    reconciliationDifficulty: 0.95,
    minAttemptsBeforeAccept: 1,
    privateApologyBonus: 1.2,
    trustRecoveryRate: 1.2,
    preferredMediators: ['tamamo-cross', 'oguri-cap', 'inari-one'],
    reconciliationNote: 'Warm and forgiving when sincerity is clear, yet firm when someone ignores clear boundaries.',
  },
  'symboli-rudolf': {
    temperament: 'proud',
    reconciliationDifficulty: 1.6,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    publicApologyBonus: 1.35,
    preferredMediators: ['air-groove', 'tokai-teio', 'narita-brian'],
    reconciliationNote: 'Expects principled accountability, proper conduct, and sustained dignity.',
  },
  'tamamo-cross': {
    temperament: 'proud',
    reconciliationDifficulty: 1.25,
    minAttemptsBeforeAccept: 2,
    preferredMediators: ['oguri-cap', 'super-creek', 'inari-one'],
    reconciliationNote: 'Bluntly calls out fake apologies, yet respects straight talk when you own your mistake.',
  },
  'tokai-teio': {
    temperament: 'kind',
    reconciliationDifficulty: 0.9,
    minAttemptsBeforeAccept: 1,
    mediationBonus: 1.25,
    trustRecoveryRate: 1.2,
    preferredMediators: ['mejiro-mcqueen', 'symboli-rudolf', 'special-week'],
    reconciliationNote: 'Takes genuine hurt personally, yet welcomes honest make-up efforts quickly.',
  },
  'vodka': {
    temperament: 'direct',
    reconciliationDifficulty: 1.2,
    minAttemptsBeforeAccept: 1,
    publicApologyBonus: 1.05,
    preferredMediators: ['daiwa-scarlet', 'aston-machan', 'tanino-gimlet'],
    reconciliationNote: 'Wants direct, no-excuse accountability instead of dramatic excuses.',
  },
  'wonder-acute': {
    temperament: 'kind',
    reconciliationDifficulty: 0.95,
    minAttemptsBeforeAccept: 1,
    privateApologyBonus: 1.25,
    trustRecoveryRate: 1.15,
    preferredMediators: ['copano-rickey', 'hokko-tarumae', 'smart-falcon'],
    reconciliationNote: 'Patient and wise; appreciates quiet sincerity and genuine reflection.',
  },
};

function deriveTemperamentFromProfile(
  profile: CharacterRelationshipProfile
): BlockingReconciliationProfile['temperament'] {
  const bStyle: BoundaryResponseStyle = profile.boundaryStyle;
  const open = profile.emotionalOpenness;
  const traitsLower = `${profile.canonTraits} ${profile.trustTendency} ${profile.personalBoundaries}`.toLowerCase();

  if (bStyle === 'cold_regal' || /\bproud|pride|royal|noble|regal|empress|sovereign|digni/.test(traitsLower)) {
    return 'proud';
  }
  if (bStyle === 'shy_firm' && /\binsecure|anxious|guilt|doubt|burden|scared|worry/.test(traitsLower)) {
    return 'insecure';
  }
  if (bStyle === 'shy_firm' || (open === 'guarded' && /\bshy|quiet|soft|timid|hesitant/.test(traitsLower))) {
    return 'shy';
  }
  if (open === 'guarded' || /\bskeptical|distrust|guarded|suspicious|wary|aloof/.test(traitsLower)) {
    return 'distrustful';
  }
  if (bStyle === 'protective_stern') {
    return 'protective';
  }
  if (bStyle === 'uncomfortable_cheerful' || open === 'open' || open === 'expressive') {
    return 'kind';
  }
  return 'direct';
}

function deriveMediatorsFromDorm(charId: string): string[] {
  const char = CHARACTER_BY_ID[charId];
  if (!char) return [];
  const candidates = CHARACTER_RELATIONSHIP_PROFILES_LIST.filter((p) => {
    if (p.charId === charId) return false;
    const other = CHARACTER_BY_ID[p.charId];
    return other && other.dorm === char.dorm;
  });
  // Deterministic selection based on charId hash so every character keeps stable A–Z companions
  let hash = 0;
  for (let i = 0; i < charId.length; i++) {
    hash = (hash * 31 + charId.charCodeAt(i)) >>> 0;
  }
  const picks: string[] = [];
  if (candidates.length === 0) return picks;
  for (let step = 0; step < Math.min(3, candidates.length); step++) {
    const idx = (hash + step * 17) % candidates.length;
    const id = candidates[idx].charId;
    if (!picks.includes(id)) picks.push(id);
  }
  return picks;
}

function buildProfileEntry(profile: CharacterRelationshipProfile): BlockingReconciliationProfile {
  const override = CANON_RECONCILIATION_OVERRIDES[profile.charId] || {};
  const temperament = override.temperament || deriveTemperamentFromProfile(profile);
  const protectedChar = isProtectedCharacter(profile.charId);

  const baseDifficulty: Record<BlockingReconciliationProfile['temperament'], number> = {
    proud: 1.5,
    distrustful: 1.45,
    insecure: 1.3,
    shy: 1.2,
    protective: 1.25,
    direct: 1.05,
    kind: 0.85,
  };
  const baseViolationGain: Record<BlockingReconciliationProfile['temperament'], number> = {
    proud: 1.15,
    distrustful: 1.15,
    insecure: 1.1,
    shy: 1.1,
    protective: 1.15,
    direct: 1.0,
    kind: 0.9,
  };
  const basePublicBonus: Record<BlockingReconciliationProfile['temperament'], number> = {
    proud: 1.28,
    distrustful: 0.85,
    insecure: 0.72,
    shy: 0.68,
    protective: 1.1,
    direct: 1.05,
    kind: 0.95,
  };
  const basePrivateBonus: Record<BlockingReconciliationProfile['temperament'], number> = {
    proud: 0.95,
    distrustful: 1.0,
    insecure: 1.22,
    shy: 1.24,
    protective: 1.05,
    direct: 1.1,
    kind: 1.22,
  };
  const baseNote: Record<BlockingReconciliationProfile['temperament'], string> = {
    proud: `${profile.name} takes disrespect personally and expects sincere accountability and dignity before unblocking.`,
    distrustful: `${profile.name} doubts quick apologies and waits for steady, respectful behavior over time.`,
    insecure: `${profile.name} may question whether an apology is genuine; calm private reassurance helps her trust again.`,
    shy: `${profile.name} needs extra patience, gentle space, and quiet sincerity rather than public pressure.`,
    protective: `${profile.name} prioritizes safe, respectful conduct and needs clear proof that boundaries will be honored.`,
    direct: `${profile.name} prefers blunt, excuse-free honesty and straightforward proof of respect.`,
    kind: `${profile.name} is open to heartfelt remorse, though repeated boundary violations still take real repair.`,
  };

  // Derive slight individual variance from relationship profile trust/comfort modifiers
  const trustMod = profile.modifiers.trust ?? 1.0;
  const comfortMod = profile.modifiers.comfort ?? 1.0;
  const opennessShift =
    profile.emotionalOpenness === 'guarded'
      ? 0.14
      : profile.emotionalOpenness === 'selective'
        ? 0.06
        : profile.emotionalOpenness === 'open'
          ? -0.06
          : profile.emotionalOpenness === 'expressive'
            ? -0.08
            : 0;

  const computedDifficulty = Math.max(
    0.6,
    Math.min(1.85, Math.round((baseDifficulty[temperament] + opennessShift + (1 - trustMod) * 0.25) * 100) / 100)
  );
  const computedViolationGain = Math.max(
    0.75,
    Math.min(1.4, Math.round((baseViolationGain[temperament] + (protectedChar ? 0.18 : 0) + (1 - comfortMod) * 0.1) * 100) / 100)
  );
  const computedMinAttempts =
    override.minAttemptsBeforeAccept ??
    (computedDifficulty >= 1.55 ? 3 : computedDifficulty >= 1.2 ? 2 : 1);
  const computedRequiresConsistency =
    override.requiresConsistency ?? (temperament === 'distrustful' || temperament === 'proud' && computedDifficulty >= 1.5 || temperament === 'insecure');

  const rawMediators = override.preferredMediators || deriveMediatorsFromDorm(profile.charId);
  const validMediators = rawMediators
    .filter((id) => id !== profile.charId && Boolean(CHARACTER_BY_ID[id]))
    .slice(0, 3);

  return {
    charId: profile.charId,
    name: profile.name,
    blockThreshold: 100,
    violationGainMultiplier: override.violationGainMultiplier ?? computedViolationGain,
    reconciliationDifficulty: override.reconciliationDifficulty ?? computedDifficulty,
    minAttemptsBeforeAccept: computedMinAttempts,
    requiresConsistency: computedRequiresConsistency,
    publicApologyBonus: override.publicApologyBonus ?? basePublicBonus[temperament],
    privateApologyBonus: override.privateApologyBonus ?? basePrivateBonus[temperament],
    mediationBonus:
      override.mediationBonus ??
      (temperament === 'shy' || temperament === 'insecure' ? 1.3 : temperament === 'proud' ? 1.05 : 1.15),
    trustRecoveryRate:
      override.trustRecoveryRate ??
      Math.max(0.7, Math.min(1.35, Math.round((0.95 + (trustMod - 1) * 0.4 + (temperament === 'kind' ? 0.2 : temperament === 'proud' ? -0.15 : 0)) * 100) / 100)),
    preferredMediators: validMediators,
    temperament,
    reconciliationNote: override.reconciliationNote ?? baseNote[temperament],
  };
}

/**
 * Complete A–Z registry of blocking & reconciliation profiles for all 146 Umamusume.
 */
export const BLOCKING_RECONCILIATION_PROFILES_LIST: BlockingReconciliationProfile[] =
  CHARACTER_RELATIONSHIP_PROFILES_LIST.map(buildProfileEntry).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

export const BLOCKING_RECONCILIATION_PROFILE_BY_ID: Record<string, BlockingReconciliationProfile> =
  Object.fromEntries(BLOCKING_RECONCILIATION_PROFILES_LIST.map((p) => [p.charId, p]));

export function getBlockingReconciliationProfile(charId: string): BlockingReconciliationProfile {
  const existing = BLOCKING_RECONCILIATION_PROFILE_BY_ID[charId];
  if (existing) return existing;

  // Safe personality-aligned fallback for non-recruitable Staff/NPC characters
  const relProfile = getCharacterRelationshipProfile(charId);
  if (relProfile) return buildProfileEntry(relProfile);
  const char = CHARACTER_BY_ID[charId];
  const name = char?.name || charId;
  return {
    charId,
    name,
    blockThreshold: 100,
    violationGainMultiplier: 1.05,
    reconciliationDifficulty: 1.2,
    minAttemptsBeforeAccept: 2,
    requiresConsistency: true,
    publicApologyBonus: 1.1,
    privateApologyBonus: 1.1,
    mediationBonus: 1.05,
    trustRecoveryRate: 1.0,
    preferredMediators: [],
    temperament: 'protective',
    reconciliationNote: `${name} expects professional, respectful conduct before reopening normal contact.`,
  };
}
