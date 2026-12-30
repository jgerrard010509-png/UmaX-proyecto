import type {
  CharacterRelation,
  DirectMessage,
  RelationshipDimensions,
} from '../types/social.js';
import { cleanRelationshipLabel, normalizeRelationshipKey } from './relationshipTransitions.js';

export {
  RELATIONSHIP_DIMENSION_DEFINITIONS,
  RELATIONSHIP_DIMENSION_ORDER,
  applyDimensionInteraction,
  applyNeglectDecay,
  clampDimScore,
  computeDiminishingFactor,
  createInitialAdvancedDimensions,
  normalizeAdvancedDimensions,
  type AdvancedRelationshipDimensions,
  type DimensionInteractionLog,
  type DimensionModifiers,
  type RelationshipDimensionKey,
  type RelationshipInteractionType,
} from '../data/relationships/relationshipDimensions.js';
import {
  normalizeAdvancedDimensions as _normalizeAdvDims,
} from '../data/relationships/relationshipDimensions.js';
import { isProtectedCharacter } from '../data/relationships/protectedCharacters.js';
export { isProtectedCharacter } from '../data/relationships/protectedCharacters.js';

/**
 * Multi-dimensional relationship evaluator for UmaX (Part 5).
 *
 * Separates emotional trust, romantic chemistry, genuine athletic rivalry, and
 * real interpersonal conflict so that affectionate or playful conversations
 * NEVER spontaneously produce contradictory labels like "Secret Lovers & Rivals"
 * or "Hostile Crush" without authentic history supporting each dimension.
 */

const ROMANTIC_LABEL_RE = /\b(lover|lovers|romance|romantic|crush|smitten|sweetheart|partner|soulmate|intimate|devoted|date|dating)\b/i;
const RIVAL_LABEL_RE = /\b(rival|rivals|rivalry|frenemies|frenemy|nemesis|competitor|adversary)\b/i;
const CONFLICT_LABEL_RE = /\b(enem|enemy|enemies|hostile|bitter|hate|cold war|feud|furious|tension)\b/i;

const GENUINE_RIVALRY_EVIDENCE_RE =
  /\b(race(?:d|s)? (?:me|you|each other|head[- ]to[- ]head)|match race|scrimmage|rematch|beat (?:me|you|my time)|outrun|showdown|turf wager|finish line|challenge(?:d)? (?:me|you) to (?:a )?race|rival(?:ry)? on the track|faster than (?:me|you)|declared (?:a )?rivalry|accepted (?:my|your) challenge)\b/i;

const GENUINE_CONFLICT_EVIDENCE_RE =
  /\b(betray(?:ed|al)?|lied to|hurt (?:me|my feelings)|argued|huge fight|furious|stopped speaking|cold shoulder|hate(?:d|s)? (?:me|you)|fake creator|impersonat|insult(?:ed)?|disrespect(?:ed)?|snapped at|broke (?:my|your) promise|resent(?:s|ed)?|trust broken|grudge|apologize(?:d)? for (?:hurting|fighting|lying))\b/i;

const ROMANTIC_EVIDENCE_RE =
  /\b(love(?:d|s)? (?:you|me)|confess(?:ed)?|kiss(?:ed)?|date|romantic|crush|blush(?:ed|ing)?|heart race|miss(?:ed)? you|hold(?:ing)? hands|flirt(?:ed|ing)?|devoted|together forever|my beloved|secret lovers|affection)\b/i;

const FRIENDLY_TRUST_EVIDENCE_RE =
  /\b(trust(?:ed|s)?|thank(?:s|ed)?|grateful|support(?:ed)?|comfort(?:ed)?|opened up|secret|shared|laughed|ramen|coffee|stroll|studied|listened|kind|thoughtful|honest|warm)\b/i;

const PLAYFUL_TEASING_ONLY_RE =
  /\b(teas(?:e|ed|ing)|jok(?:e|ed|ing)|banter|sarcas(?:m|tic)|smirk|pout|playful(?:ly)?|goof(?:y|ing)|laugh(?:ed|ing))\b/i;

export interface RelationshipEvidenceSummary {
  hasGenuineRivalry: boolean;
  hasGenuineConflict: boolean;
  hasRomanticHistory: boolean;
  rivalryHits: number;
  conflictHits: number;
  romanticHits: number;
  trustHits: number;
}

export function analyzeRelationshipEvidence(params: {
  relation?: Pick<CharacterRelation, 'affinity' | 'memories' | 'lastReason' | 'statusLabel' | 'relationshipDimensions'>;
  recentMessages?: Array<Pick<DirectMessage, 'text' | 'senderId'>>;
}): RelationshipEvidenceSummary {
  const rel = params.relation;
  const affinity = Number(rel?.affinity ?? 0);
  const sources: string[] = [
    ...(rel?.memories || []),
    ...(rel?.lastReason ? [rel.lastReason] : []),
    ...((params.recentMessages || []).slice(-24).map((m) => m.text || '')),
  ];

  let rivalryHits = 0;
  let conflictHits = 0;
  let romanticHits = 0;
  let trustHits = 0;

  for (const raw of sources) {
    const text = String(raw || '');
    if (!text.trim()) continue;
    const isPlayfulOnly =
      PLAYFUL_TEASING_ONLY_RE.test(text) &&
      !GENUINE_CONFLICT_EVIDENCE_RE.test(text) &&
      !GENUINE_RIVALRY_EVIDENCE_RE.test(text);

    if (GENUINE_RIVALRY_EVIDENCE_RE.test(text)) rivalryHits++;
    if (!isPlayfulOnly && GENUINE_CONFLICT_EVIDENCE_RE.test(text)) conflictHits++;
    if (ROMANTIC_EVIDENCE_RE.test(text)) romanticHits++;
    if (FRIENDLY_TRUST_EVIDENCE_RE.test(text)) trustHits++;
  }

  const prevDims = rel?.relationshipDimensions;
  const hasGenuineRivalry =
    rivalryHits > 0 || (prevDims?.competitive ?? 0) >= 45;
  const hasGenuineConflict =
    conflictHits > 0 || affinity <= -15 || (prevDims?.conflict ?? 0) >= 40;
  const hasRomanticHistory =
    romanticHits > 0 ||
    (prevDims?.romantic ?? 0) >= 45 ||
    (ROMANTIC_LABEL_RE.test(rel?.statusLabel || '') && affinity >= 25);

  return {
    hasGenuineRivalry,
    hasGenuineConflict,
    hasRomanticHistory,
    rivalryHits,
    conflictHits,
    romanticHits,
    trustHits,
  };
}

export function clampDim(v: number): number {
  return Math.max(0, Math.min(100, Math.round((Number(v) || 0) * 10) / 10));
}

export function computeRelationshipDimensions(params: {
  relation?: Pick<CharacterRelation, 'affinity' | 'memories' | 'lastReason' | 'statusLabel' | 'relationshipDimensions'>;
  recentMessages?: Array<Pick<DirectMessage, 'text' | 'senderId'>>;
  nowIso?: string;
}): RelationshipDimensions {
  const rel = params.relation;
  const affinity = Number(rel?.affinity ?? 0);
  const prev = rel?.relationshipDimensions;
  const ev = analyzeRelationshipEvidence({ relation: rel, recentMessages: params.recentMessages });
  const label = (rel?.statusLabel || '').toLowerCase();

  const emotionalBase = Math.max(0, affinity) * 0.85 + Math.min(25, ev.trustHits * 4);
  const emotional = clampDim(
    prev ? Math.max(prev.emotional * 0.7 + emotionalBase * 0.3, emotionalBase) : emotionalBase
  );

  const labelRomanticBoost = ROMANTIC_LABEL_RE.test(label) && affinity >= 15 ? 35 : 0;
  const romanticTarget = Math.min(
    100,
    Math.max(0, affinity >= 20 ? (affinity - 10) * 0.65 : affinity * 0.3) +
      Math.min(45, ev.romanticHits * 12) +
      labelRomanticBoost
  );
  // Preserve valid romantic progress when already established and bond stays positive
  const romantic = clampDim(
    prev && affinity >= 10
      ? Math.max(prev.romantic, romanticTarget)
      : romanticTarget
  );

  const competitiveTarget = Math.min(
    100,
    ev.rivalryHits * 20 + (ev.rivalryHits > 0 && RIVAL_LABEL_RE.test(label) ? 20 : 0)
  );
  const competitive = clampDim(
    prev ? Math.max(prev.competitive * 0.9, competitiveTarget) : competitiveTarget
  );

  const negativeAffinityConflict = affinity < 0 ? Math.min(100, Math.abs(affinity) * 1.4) : 0;
  const conflictTarget = Math.min(100, negativeAffinityConflict + ev.conflictHits * 18);
  const conflict = clampDim(
    affinity >= 25 && ev.conflictHits === 0
      ? Math.min(conflictTarget, (prev?.conflict ?? 0) * 0.5)
      : conflictTarget
  );

  return {
    emotional,
    romantic,
    competitive,
    conflict,
    updatedAt: params.nowIso || new Date().toISOString(),
  };
}

/**
 * Checks whether a dynamic status label is contradictory given the actual
 * relationship dimensions & interaction history.
 */
export function isContradictoryRelationshipLabel(params: {
  label: string;
  affinity: number;
  dimensions?: RelationshipDimensions;
  evidence?: RelationshipEvidenceSummary;
}): { contradictory: boolean; reason?: string; suggestedReplacement?: string } {
  const clean = cleanRelationshipLabel(params.label);
  const lower = clean.toLowerCase();
  const hasRomantic = ROMANTIC_LABEL_RE.test(lower);
  const hasRival = RIVAL_LABEL_RE.test(lower);
  const hasConflict = CONFLICT_LABEL_RE.test(lower);
  const dims = params.dimensions;
  const ev = params.evidence;

  const rivalrySupported = Boolean(
    (dims && dims.competitive >= 35) || (ev && ev.rivalryHits > 0)
  );
  const conflictSupported = Boolean(
    (dims && dims.conflict >= 30) || (ev && ev.conflictHits > 0) || params.affinity <= -12
  );

  // Example: "Secret Lovers & Rivals" or "Lovers and Rivals" with zero real rivalry/conflict history
  if (hasRomantic && hasRival && !rivalrySupported) {
    const replacement =
      params.affinity >= 65
        ? /\bsecret\b/i.test(lower)
          ? 'Secret Lovers'
          : 'Devoted Lovers'
        : params.affinity >= 35
          ? 'Mutual Crush'
          : 'Affectionate Allies';
    return {
      contradictory: true,
      reason: 'No genuine competitive rivalry was found in interaction history to pair with a romantic label.',
      suggestedReplacement: replacement,
    };
  }

  // Romantic + hostile/enemy label without genuine unresolved conflict
  if (hasRomantic && hasConflict && !conflictSupported) {
    const replacement =
      params.affinity >= 60
        ? 'Close Lovers'
        : params.affinity >= 30
          ? 'Warming Crush'
          : 'Trusted Friends';
    return {
      contradictory: true,
      reason: 'No real hostility or conflict was found to pair with a romantic label.',
      suggestedReplacement: replacement,
    };
  }

  // "with tension" / "enemies" / "frenemies" when bond is warm and zero conflict occurred
  if (
    /\bwith tension\b/i.test(lower) &&
    params.affinity >= 20 &&
    !conflictSupported &&
    !rivalrySupported
  ) {
    const replacement = params.affinity >= 45 ? 'Close Allies' : 'Trusted Friends';
    return {
      contradictory: true,
      reason: 'Relationship is warm without genuine conflict or unresolved tension.',
      suggestedReplacement: replacement,
    };
  }

  // Bare "Rivals" / "Enemies" when positive bond & no competitive/conflict history
  if (
    hasRival &&
    !hasRomantic &&
    params.affinity >= 25 &&
    !rivalrySupported &&
    !conflictSupported
  ) {
    const replacement = params.affinity >= 45 ? 'Close Friends' : 'Friends';
    return {
      contradictory: true,
      reason: 'Bond is positive with no real track rivalry or conflict recorded.',
      suggestedReplacement: replacement,
    };
  }

  return { contradictory: false };
}

/**
 * Safely filters incoming AI-proposed relationship labels so they never introduce
 * unjustified rivalry/conflict onto a positive or romantic dynamic.
 */
export function sanitizeIncomingRelationshipLabel(params: {
  incomingTag?: string;
  currentStatusLabel?: string;
  affinity: number;
  relation?: Pick<CharacterRelation, 'affinity' | 'memories' | 'lastReason' | 'statusLabel' | 'relationshipDimensions'>;
  recentMessages?: Array<Pick<DirectMessage, 'text' | 'senderId'>>;
}): { label?: string; correctedFrom?: string; correctionReason?: string } {
  const clean = sanitizeFemaleCharacterRelationshipLabel(params.incomingTag || '');
  if (!clean) return {};
  // If the AI repeated the existing status label with only casing/spacing drift,
  // preserve it verbatim so we never trigger a false-positive transition notification.
  if (
    params.currentStatusLabel &&
    normalizeRelationshipKey(clean) === normalizeRelationshipKey(params.currentStatusLabel)
  ) {
    return { label: cleanRelationshipLabel(params.currentStatusLabel) };
  }
  const evidence = analyzeRelationshipEvidence({
    relation: params.relation,
    recentMessages: params.recentMessages,
  });
  const dimensions = computeRelationshipDimensions({
    relation: params.relation,
    recentMessages: params.recentMessages,
  });
  const check = isContradictoryRelationshipLabel({
    label: clean,
    affinity: params.affinity,
    dimensions,
    evidence,
  });
  if (check.contradictory && check.suggestedReplacement) {
    return {
      label: check.suggestedReplacement,
      correctedFrom: clean,
      correctionReason: check.reason,
    };
  }
  return { label: clean };
}

/**
 * Non-destructive recalculation for an existing relationship record (e.g.
 * "Recalculate" action in Character Profile). Preserves Bond, memories,
 * titles, and valid romantic progress while fixing contradictory labels.
 */
export function recalculateCharacterRelationship(params: {
  charId?: string;
  relation: CharacterRelation;
  recentMessages?: Array<Pick<DirectMessage, 'text' | 'senderId'>>;
  nowIso?: string;
}): {
  updated: boolean;
  nextRelation: CharacterRelation;
  previousLabel: string;
  nextLabel: string;
  explanation: string;
} {
  const { relation } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  const safeAdvancedDims = relation.advancedDimensions
    ? _normalizeAdvDims(relation.advancedDimensions as unknown as Record<string, unknown>)
    : undefined;
  const evidence = analyzeRelationshipEvidence({
    relation,
    recentMessages: params.recentMessages,
  });
  const dimensions = computeRelationshipDimensions({
    relation,
    recentMessages: params.recentMessages,
    nowIso,
  });
  const check = isContradictoryRelationshipLabel({
    label: relation.statusLabel,
    affinity: relation.affinity,
    dimensions,
    evidence,
  });

  if (!check.contradictory || !check.suggestedReplacement) {
    return {
      updated: false,
      nextRelation: {
        ...relation,
        ...(safeAdvancedDims ? { advancedDimensions: safeAdvancedDims } : {}),
        relationshipDimensions: dimensions,
      },
      previousLabel: relation.statusLabel,
      nextLabel: relation.statusLabel,
      explanation: 'Relationship label is consistent with your Bond and recorded history.',
    };
  }

  const labelChanged =
    normalizeRelationshipKey(relation.statusLabel) !==
    normalizeRelationshipKey(check.suggestedReplacement);

  return {
    updated: labelChanged,
    nextRelation: {
      ...relation,
      statusLabel: labelChanged ? check.suggestedReplacement : relation.statusLabel,
      ...(safeAdvancedDims ? { advancedDimensions: safeAdvancedDims } : {}),
      relationshipDimensions: dimensions,
      lastInteractedAt: nowIso,
    },
    previousLabel: relation.statusLabel,
    nextLabel: labelChanged ? check.suggestedReplacement : relation.statusLabel,
    explanation: check.reason || 'Adjusted relationship label to match actual interaction history.',
  };
}

const MALE_PARTNER_TERM_TEST_RE = /\b(boyfriend|husband|hubby|bf)\b/i;

/**
 * Ensures relationship labels for female Umamusume never introduce male partner
 * terms (boyfriend/husband). Romantic titles remain strictly appropriate
 * (girlfriend/wife/partner/lovers) when genuinely earned.
 */
export function sanitizeFemaleCharacterRelationshipLabel(label: string): string {
  const clean = cleanRelationshipLabel(label);
  if (!clean) return clean;
  if (!MALE_PARTNER_TERM_TEST_RE.test(clean)) return clean;
  return clean.replace(/\b(boyfriend|bf)\b/gi, 'Partner').replace(/\b(husband|hubby)\b/gi, 'Partner');
}

/**
 * Derives a nuanced, personality-safe dynamic relationship title from the 14
 * psychological relationship dimensions (never using boyfriend/husband terms
 * and never assigning romantic titles to protected characters).
 */
export function deriveDynamicRelationshipTitle(params: {
  charId?: string;
  affinity: number;
  advancedDimensions?: Partial<
    import('../data/relationships/relationshipDimensions.js').AdvancedRelationshipDimensions
  >;
  isTrainee?: boolean;
  hasGenuineConflict?: boolean;
  currentStatusLabel?: string;
}): string | undefined {
  const d = params.advancedDimensions;
  if (!d) return undefined;
  const protectedChar = params.charId ? isProtectedCharacter(params.charId) : false;
  const trust = Number(d.trust || 0);
  const comfort = Number(d.comfort || 0);
  const devotion = Number(d.devotion || 0);
  const admiration = Number(d.admiration || 0);
  const intellectual = Number(d.intellectualConnection || 0);
  const playfulness = Number(d.playfulness || 0);
  const closeness = Number(d.emotionalCloseness || 0);
  const respect = Number(d.respect || 0);
  const longing = Number(d.longing || 0);
  const attachment = Number(d.attachment || 0);
  const affection = Number(d.affection || 0);
  const passion = Number(d.passion || 0);
  const jealousy = Number(d.jealousy || 0);
  const romantic = protectedChar ? 0 : Number(d.romanticInterest || 0);

  if (params.hasGenuineConflict || params.affinity <= -15) return undefined;

  // Romantic tier (strictly blocked for protected characters)
  if (!protectedChar) {
    if (romantic >= 70 && trust >= 55 && devotion >= 50 && comfort >= 45) {
      return 'Established Romantic Partners';
    }
    if (romantic >= 45 && (passion >= 40 || jealousy >= 35 || longing >= 40)) {
      return 'Romantic Tension';
    }
    if (romantic >= 35 && longing >= 30 && (attachment >= 25 || affection >= 30)) {
      return 'Mutual Longing';
    }
  }

  // Deep non-romantic & loyalty-driven evolution
  if (devotion >= 60 && trust >= 50) {
    return params.isTrainee ? 'Deeply Devoted Duo' : 'Deep Devotion';
  }
  if (closeness >= 50 && trust >= 50 && comfort >= 45) {
    return 'Loyal Confidants';
  }
  if (longing >= 40 && (attachment >= 25 || affection >= 30) && trust >= 20) {
    return 'Mutual Longing';
  }
  if (intellectual >= 35 && respect >= 30 && romantic < 30) {
    return jealousy >= 25 ? 'Intellectual Rivals' : 'Strategic Allies';
  }
  if (playfulness >= 45 && comfort >= 35 && trust >= 25 && romantic < 35) {
    return 'Kindred Spirits';
  }
  if (admiration >= 35 && respect >= 25 && trust < 45) {
    return 'Growing Admiration';
  }
  if (trust >= 40 && comfort >= 35) {
    return params.isTrainee ? 'Trusted Trainer & Partner' : 'Trusted Companions';
  }

  return undefined;
}

/**
 * Evolves stale or outdated labels (such as "Strategic Allies with Tension")
 * smoothly after meaningful positive milestones: shared plans, outings, race wins,
 * or Trainer-Trainee bonding. Also evolves dynamically from the 14 relationship
 * dimensions while preserving genuine earned conflict or rivalry.
 */
export function evolveRelationshipLabelAfterMilestone(params: {
  charId?: string;
  relation: CharacterRelation;
  isTrainee?: boolean;
  milestoneKind: 'activity' | 'race-win' | 'recruitment' | 'bond-milestone';
  recentMessages?: Array<Pick<DirectMessage, 'text' | 'senderId'>>;
}): { changed: boolean; nextLabel: string; reason?: string } {
  const { relation, isTrainee, milestoneKind } = params;
  const raw = sanitizeFemaleCharacterRelationshipLabel(relation.statusLabel || '');
  const lower = raw.toLowerCase();
  const affinity = Number(relation.affinity || 0);
  const evidence = analyzeRelationshipEvidence({ relation, recentMessages: params.recentMessages });

  // Always strip male partner terms if any leaked in
  if (raw !== cleanRelationshipLabel(relation.statusLabel || '')) {
    return { changed: true, nextLabel: raw, reason: 'Aligned relationship term with canon female Uma Musume characters.' };
  }

  // Dynamic evolution from the 15 relationship dimensions
  const dimTitle = deriveDynamicRelationshipTitle({
    charId: params.charId,
    affinity,
    advancedDimensions: relation.advancedDimensions,
    isTrainee,
    hasGenuineConflict: evidence.hasGenuineConflict,
    currentStatusLabel: raw,
  });
  if (
    dimTitle &&
    normalizeRelationshipKey(dimTitle) !== normalizeRelationshipKey(raw)
  ) {
    return {
      changed: true,
      nextLabel: dimTitle,
      reason: `Relationship dimensions evolved smoothly into ${dimTitle}.`,
    };
  }

  // Resolve stale "with tension" / "guarded" labels once bond warms up & no active conflict exists
  const hasStaleTension =
    /\b(with tension|guarded|wary|awkward|strategic allies)\b/i.test(lower) &&
    affinity >= 18 &&
    !evidence.hasGenuineConflict;

  if (hasStaleTension) {
    const nextLabel = isTrainee
      ? affinity >= 55
        ? 'Devoted Trainer & Star'
        : affinity >= 35
          ? 'Trusted Trainer & Partner'
          : 'Synced Trainer & Trainee'
      : affinity >= 50
        ? 'Close Confidants'
        : affinity >= 30
          ? 'Trusted Friends'
          : 'Warm Allies';
    return {
      changed: normalizeRelationshipKey(nextLabel) !== normalizeRelationshipKey(raw),
      nextLabel,
      reason: `Positive ${milestoneKind.replace('-', ' ')} cleared outdated tension.`,
    };
  }

  // Promote plain acquaintance/neutral labels when becoming official Trainer-Trainee or hitting Bond thresholds
  if (isTrainee && /\b(stranger|online strangers|acquaintance|neutral|casual|polite|follower)\b/i.test(lower)) {
    return {
      changed: true,
      nextLabel:
        milestoneKind === 'recruitment'
          ? 'New Trainer Partnership'
          : affinity >= 45
            ? 'Trusted Trainer & Partner'
            : 'Professional Partners',
      reason: 'Recognized official Tracen Trainer partnership.',
    };
  }

  if (isTrainee && milestoneKind === 'race-win' && /\b(trainer & trainee|synced trainer & trainee|new trainer partnership|professional partners)\b/i.test(lower) && affinity >= 30) {
    return {
      changed: true,
      nextLabel: 'Winning Duo',
      reason: 'Earned victory together on Race Day.',
    };
  }

  return { changed: false, nextLabel: raw || relation.statusLabel };
}
