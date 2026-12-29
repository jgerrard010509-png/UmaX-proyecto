/**
 * UmaX 14-Dimension Relationship Architecture.
 *
 * All dimensions use a 0–100 numerical scale with distinct psychological meanings:
 *   - High Admiration does NOT automatically raise Romantic Interest.
 *   - High Trust does NOT automatically imply Devotion.
 *   - High Respect does NOT imply Emotional Closeness.
 *   - Attachment and Affection are tracked independently.
 *   - Jealousy can develop without Romantic Interest (e.g. rival/attention dynamics).
 *   - Longing rises during absence/time gaps instead of decaying.
 *   - Legacy `sexualInterest` properties on imported/old records are cleanly
 *     stripped while preserving all 14 remaining dimensions verbatim.
 */

export type RelationshipDimensionKey =
  | 'affection'
  | 'attachment'
  | 'comfort'
  | 'devotion'
  | 'emotionalCloseness'
  | 'intellectualConnection'
  | 'jealousy'
  | 'longing'
  | 'passion'
  | 'playfulness'
  | 'respect'
  | 'romanticInterest'
  | 'trust'
  | 'admiration';

export interface AdvancedRelationshipDimensions {
  affection: number;
  attachment: number;
  comfort: number;
  devotion: number;
  emotionalCloseness: number;
  intellectualConnection: number;
  jealousy: number;
  longing: number;
  passion: number;
  playfulness: number;
  respect: number;
  romanticInterest: number;
  trust: number;
  admiration: number;
  updatedAt?: string;
}

export type RelationshipInteractionType =
  | 'casual_chat'
  | 'deep_talk'
  | 'intellectual_discussion'
  | 'playful_teasing'
  | 'support_and_comfort'
  | 'training_guidance'
  | 'race_victory'
  | 'race_defeat_support'
  | 'shared_recreation'
  | 'gift_or_prize'
  | 'compliment_ability'
  | 'romantic_moment'
  | 'divided_attention'
  | 'kept_promise'
  | 'broken_promise'
  | 'time_apart'
  | 'sincere_apology'
  | 'public_apology'
  | 'reconciliation_mediation'
  | 'reconciliation_activity'
  | 'consistent_improvement'
  | 'boundary_violation_mild'
  | 'boundary_violation_moderate'
  | 'boundary_violation_severe';

export interface RelationshipDimensionDefinition {
  key: RelationshipDimensionKey;
  label: string;
  description: string;
  decaysOnNeglect: boolean;
  neglectDecayPerDay: number;
  risesOnAbsence?: boolean;
  absenceRisePerDay?: number;
}

export const RELATIONSHIP_DIMENSION_ORDER: RelationshipDimensionKey[] = [
  'affection',
  'attachment',
  'comfort',
  'devotion',
  'emotionalCloseness',
  'intellectualConnection',
  'jealousy',
  'longing',
  'passion',
  'playfulness',
  'respect',
  'romanticInterest',
  'trust',
  'admiration',
];

export const RELATIONSHIP_DIMENSION_DEFINITIONS: Record<
  RelationshipDimensionKey,
  RelationshipDimensionDefinition
> = {
  affection: {
    key: 'affection',
    label: 'Affection',
    description: 'Emotional warmth, tenderness, and genuine fondness.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.25,
  },
  attachment: {
    key: 'attachment',
    label: 'Attachment',
    description: 'Emotional attachment and the felt importance of someone’s presence.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.15,
  },
  comfort: {
    key: 'comfort',
    label: 'Comfort',
    description: 'Feeling relaxed, safe, unguarded, and at ease together.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.2,
  },
  devotion: {
    key: 'devotion',
    label: 'Devotion',
    description: 'Deep dedication, steadfast loyalty, and commitment.',
    decaysOnNeglect: false,
    neglectDecayPerDay: 0,
  },
  emotionalCloseness: {
    key: 'emotionalCloseness',
    label: 'Emotional Closeness',
    description: 'Willingness to open up and share vulnerable personal feelings.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.3,
  },
  intellectualConnection: {
    key: 'intellectualConnection',
    label: 'Intellectual Connection',
    description: 'Shared curiosity, strategy, and stimulating conversation.',
    decaysOnNeglect: false,
    neglectDecayPerDay: 0,
  },
  jealousy: {
    key: 'jealousy',
    label: 'Jealousy',
    description: 'Emotional tension around perceived competition or divided attention (does not require romance).',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.45,
  },
  longing: {
    key: 'longing',
    label: 'Longing',
    description: 'Missing someone’s presence during time apart.',
    decaysOnNeglect: false,
    neglectDecayPerDay: 0,
    risesOnAbsence: true,
    absenceRisePerDay: 0.8,
  },
  passion: {
    key: 'passion',
    label: 'Passion',
    description: 'Emotional intensity and enthusiastic energy directed toward the bond.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.35,
  },
  playfulness: {
    key: 'playfulness',
    label: 'Playfulness',
    description: 'Shared humor, teasing banter, and lighthearted fun.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.2,
  },
  respect: {
    key: 'respect',
    label: 'Respect',
    description: 'Recognition of abilities, integrity, decisions, and individuality.',
    decaysOnNeglect: false,
    neglectDecayPerDay: 0,
  },
  romanticInterest: {
    key: 'romanticInterest',
    label: 'Romantic Interest',
    description: 'Romantic attraction and sentimental interest, distinct from admiration or trust.',
    decaysOnNeglect: true,
    neglectDecayPerDay: 0.2,
  },
  trust: {
    key: 'trust',
    label: 'Trust',
    description: 'Confidence in another person’s intentions, reliability, and respect for boundaries.',
    decaysOnNeglect: false,
    neglectDecayPerDay: 0,
  },
  admiration: {
    key: 'admiration',
    label: 'Admiration',
    description: 'Appreciation of someone’s character, discipline, accomplishments, or spirit.',
    decaysOnNeglect: false,
    neglectDecayPerDay: 0,
  },
};

export type DimensionModifiers = Partial<Record<RelationshipDimensionKey, number>>;

export interface DimensionInteractionLog {
  lastType?: RelationshipInteractionType;
  repeatCount?: number;
  recentTypes?: RelationshipInteractionType[];
  lastDecayDay?: number;
  lastInteractionDay?: number;
  lastInteractionAt?: string;
}

/**
 * Base delta vectors per interaction type — intentionally orthogonal so dimensions
 * progress independently rather than moving together as a single bar.
 */
export const INTERACTION_BASE_DELTAS: Record<
  RelationshipInteractionType,
  Partial<Record<RelationshipDimensionKey, number>>
> = {
  casual_chat: { comfort: 1.5, playfulness: 1.1, affection: 0.9, emotionalCloseness: 0.4, longing: -3.0 },
  deep_talk: { emotionalCloseness: 3.0, trust: 2.0, attachment: 1.6, comfort: 1.3, longing: -4.0 },
  intellectual_discussion: { intellectualConnection: 3.4, respect: 1.9, admiration: 1.1 },
  playful_teasing: { playfulness: 3.0, comfort: 1.2, affection: 0.9 },
  support_and_comfort: { trust: 2.8, comfort: 2.8, emotionalCloseness: 2.0, affection: 1.5, longing: -2.0 },
  training_guidance: { respect: 2.5, admiration: 2.1, trust: 1.6, intellectualConnection: 1.2 },
  race_victory: { admiration: 3.2, devotion: 2.2, passion: 2.5, respect: 2.0, attachment: 1.4 },
  race_defeat_support: { trust: 3.0, emotionalCloseness: 2.5, devotion: 2.0, comfort: 1.8 },
  shared_recreation: { affection: 2.6, playfulness: 2.2, comfort: 2.4, attachment: 1.6, longing: -5.0 },
  gift_or_prize: { affection: 2.4, attachment: 1.4, playfulness: 1.0 },
  compliment_ability: { admiration: 3.0, respect: 2.2, comfort: 0.7 },
  romantic_moment: { romanticInterest: 2.8, passion: 2.4, affection: 1.9, emotionalCloseness: 1.3 },
  divided_attention: { jealousy: 4.5, attachment: 0.5, comfort: -0.9 },
  kept_promise: { trust: 3.2, respect: 2.2, devotion: 1.5 },
  broken_promise: { trust: -6.5, respect: -4.5, comfort: -4.0, affection: -2.0, devotion: -3.0 },
  time_apart: { longing: 3.5, comfort: -0.5, passion: -0.6 },
  sincere_apology: { trust: 2.2, comfort: 1.8, respect: 1.9, emotionalCloseness: 1.0 },
  public_apology: { respect: 2.8, trust: 2.0, admiration: 1.1 },
  reconciliation_mediation: { comfort: 2.4, trust: 1.9, emotionalCloseness: 1.1 },
  reconciliation_activity: { comfort: 2.7, trust: 2.5, affection: 1.6, playfulness: 1.2 },
  consistent_improvement: { trust: 3.2, respect: 2.6, comfort: 1.9, devotion: 0.9 },
  boundary_violation_mild: { trust: -5.5, comfort: -6.5, respect: -4.5, affection: -3.0, romanticInterest: -3.5 },
  boundary_violation_moderate: { trust: -11.0, comfort: -12.5, respect: -10.0, affection: -7.5, romanticInterest: -8.0, attachment: -3.0 },
  boundary_violation_severe: { trust: -18.0, comfort: -20.0, respect: -16.5, affection: -12.0, romanticInterest: -14.0, attachment: -7.5, devotion: -8.0 },
};

export function clampDimScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

export function createInitialAdvancedDimensions(nowIso = new Date().toISOString()): AdvancedRelationshipDimensions {
  return {
    affection: 0,
    attachment: 0,
    comfort: 0,
    devotion: 0,
    emotionalCloseness: 0,
    intellectualConnection: 0,
    jealousy: 0,
    longing: 0,
    passion: 0,
    playfulness: 0,
    respect: 0,
    romanticInterest: 0,
    trust: 0,
    admiration: 0,
    updatedAt: nowIso,
  };
}

/**
 * Normalizes any dimension record into the exact 14-dimension shape,
 * automatically stripping obsolete legacy properties (such as `sexualInterest`)
 * while preserving every remaining dimension's exact numeric value.
 */
export function normalizeAdvancedDimensions(
  dims?: Partial<AdvancedRelationshipDimensions> | Record<string, unknown>
): AdvancedRelationshipDimensions {
  const raw = dims as Record<string, unknown> | undefined;
  const base = createInitialAdvancedDimensions(
    typeof raw?.updatedAt === 'string' ? raw.updatedAt : undefined
  );
  if (!raw) return base;
  for (const key of RELATIONSHIP_DIMENSION_ORDER) {
    base[key] = clampDimScore(Number(raw[key] ?? 0));
  }
  return base;
}

/**
 * Diminishing-returns factor for repeated identical interactions so users cannot
 * farm relationship points by spamming the same message/activity type.
 */
const EVERYDAY_CONVERSATION_TYPES = new Set<RelationshipInteractionType>([
  'casual_chat',
  'playful_teasing',
  'support_and_comfort',
  'deep_talk',
  'shared_recreation',
  'training_guidance',
]);

export function computeDiminishingFactor(
  interactionType: RelationshipInteractionType,
  log?: DimensionInteractionLog,
  options?: { nowIso?: string; currentDay?: number }
): number {
  if (
    interactionType.startsWith('boundary_violation_') ||
    interactionType === 'broken_promise' ||
    interactionType === 'divided_attention' ||
    interactionType === 'time_apart'
  ) {
    // Negative consequences and absence do NOT soften with repetition.
    return 1;
  }

  // Reset repeat fatigue after a new simulation day or a meaningful real-time pause (45+ min).
  if (
    typeof options?.currentDay === 'number' &&
    typeof log?.lastInteractionDay === 'number' &&
    options.currentDay > log.lastInteractionDay
  ) {
    return 1.0;
  }
  if (options?.nowIso && log?.lastInteractionAt) {
    const prevMs = Date.parse(log.lastInteractionAt);
    const nowMs = Date.parse(options.nowIso);
    if (Number.isFinite(prevMs) && Number.isFinite(nowMs) && nowMs - prevMs >= 45 * 60 * 1000) {
      return 1.0;
    }
  }

  const consecutive = log?.lastType === interactionType ? log.repeatCount || 0 : 0;
  const recentHits = (log?.recentTypes || []).slice(-8).filter((t) => t === interactionType).length;
  const effectiveRepeats = Math.max(consecutive, Math.max(0, recentHits - 1));
  if (effectiveRepeats <= 0) return 1.0;

  if (EVERYDAY_CONVERSATION_TYPES.has(interactionType)) {
    if (effectiveRepeats === 1) return 0.85;
    if (effectiveRepeats === 2) return 0.7;
    if (effectiveRepeats === 3) return 0.58;
    if (effectiveRepeats === 4) return 0.5;
    return 0.45;
  }

  if (effectiveRepeats === 1) return 0.8;
  if (effectiveRepeats === 2) return 0.62;
  if (effectiveRepeats === 3) return 0.48;
  if (effectiveRepeats === 4) return 0.4;
  return 0.35;
}

/**
 * Applies an interaction delta across the 14 dimensions with character-specific
 * modifiers and diminishing returns.
 */
export function applyDimensionInteraction(params: {
  current?: Partial<AdvancedRelationshipDimensions> | Record<string, unknown>;
  interactionType: RelationshipInteractionType;
  modifiers?: DimensionModifiers;
  explicitDeltaOverrides?: Partial<Record<RelationshipDimensionKey, number>>;
  interactionLog?: DimensionInteractionLog;
  currentDay?: number;
  intensityMultiplier?: number;
  isProtected?: boolean;
  nowIso?: string;
}): {
  dimensions: AdvancedRelationshipDimensions;
  appliedDeltas: Partial<Record<RelationshipDimensionKey, number>>;
  nextLog: DimensionInteractionLog;
  diminishingFactor: number;
} {
  const nowIso = params.nowIso || new Date().toISOString();
  const dims = normalizeAdvancedDimensions(params.current);
  const effectiveInteractionType: RelationshipInteractionType =
    params.isProtected && params.interactionType === 'romantic_moment'
      ? 'shared_recreation'
      : params.interactionType;
  const baseVector =
    params.explicitDeltaOverrides || INTERACTION_BASE_DELTAS[effectiveInteractionType] || {};
  const diminishingFactor = params.explicitDeltaOverrides
    ? 1
    : computeDiminishingFactor(effectiveInteractionType, params.interactionLog, {
        nowIso,
        currentDay: params.currentDay,
      });
  const intensity = Number.isFinite(params.intensityMultiplier) ? params.intensityMultiplier! : 1;

  const appliedDeltas: Partial<Record<RelationshipDimensionKey, number>> = {};

  const trustFoundation = dims.trust;
  const closenessFoundation = dims.emotionalCloseness;
  const comfortFoundation = dims.comfort;
  const affectionFoundation = dims.affection;

  for (const key of RELATIONSHIP_DIMENSION_ORDER) {
    const rawDelta = baseVector[key];
    if (typeof rawDelta !== 'number' || rawDelta === 0) continue;

    // Hard safeguard: protected Junior Division characters NEVER gain romanticInterest
    // and their romanticInterest score always remains 0.
    if (params.isProtected && key === 'romanticInterest') {
      if (dims.romanticInterest !== 0) {
        dims.romanticInterest = 0;
      }
      continue;
    }

    const charMod = params.modifiers?.[key] ?? 1;
    let contextScale = 1.0;

    if (rawDelta > 0) {
      // Context-aware foundation scaling without merging dimensions:
      // - Devotion grows more readily once genuine trust & respect exist.
      // - Emotional Closeness opens up more naturally with existing comfort & trust.
      // - Romantic Interest responds warmly when mutual comfort/affection exist,
      //   and cautiously when trust is still very low.
      // - Respect & Trust grow steadily even from day 1.
      if (key === 'devotion') {
        contextScale = trustFoundation >= 35 ? 1.2 : trustFoundation >= 15 ? 1.0 : 0.72;
      } else if (key === 'emotionalCloseness') {
        contextScale = comfortFoundation >= 25 && trustFoundation >= 20 ? 1.18 : comfortFoundation < 8 ? 0.8 : 1.0;
      } else if (key === 'romanticInterest') {
        contextScale =
          trustFoundation >= 25 && (comfortFoundation >= 20 || affectionFoundation >= 20)
            ? 1.22
            : trustFoundation < 10
              ? 0.65
              : 1.0;
      } else if (key === 'passion') {
        contextScale = closenessFoundation >= 20 ? 1.15 : 0.9;
      } else if (key === 'longing') {
        contextScale = dims.attachment >= 20 || affectionFoundation >= 20 ? 1.15 : 0.75;
      }
    }

    const scaled =
      rawDelta < 0
        ? rawDelta * Math.max(0.65, charMod) * intensity
        : rawDelta * charMod * diminishingFactor * intensity * contextScale;

    const nextVal = clampDimScore(dims[key] + scaled);
    const actualDelta = Math.round((nextVal - dims[key]) * 10) / 10;
    dims[key] = nextVal;
    if (actualDelta !== 0) {
      appliedDeltas[key] = actualDelta;
    }
  }

  if (params.isProtected) {
    dims.romanticInterest = 0;
  }

  dims.updatedAt = nowIso;

  const prevLog = params.interactionLog || {};
  const isNewDayBreak =
    typeof params.currentDay === 'number' &&
    typeof prevLog.lastInteractionDay === 'number' &&
    params.currentDay > prevLog.lastInteractionDay;
  const isRealTimeBreak = (() => {
    if (!prevLog.lastInteractionAt) return false;
    const prevMs = Date.parse(prevLog.lastInteractionAt);
    const nowMs = Date.parse(nowIso);
    return Number.isFinite(prevMs) && Number.isFinite(nowMs) && nowMs - prevMs >= 45 * 60 * 1000;
  })();
  const resetWindow = isNewDayBreak || isRealTimeBreak;
  const repeatCount =
    !resetWindow && prevLog.lastType === params.interactionType
      ? (prevLog.repeatCount || 0) + 1
      : 1;
  const recentTypes = resetWindow
    ? [params.interactionType]
    : [...(prevLog.recentTypes || []), params.interactionType].slice(-12);

  return {
    dimensions: dims,
    appliedDeltas,
    diminishingFactor,
    nextLog: {
      lastType: params.interactionType,
      repeatCount,
      recentTypes,
      lastDecayDay: prevLog.lastDecayDay ?? params.currentDay,
      lastInteractionDay: params.currentDay ?? prevLog.lastInteractionDay,
      lastInteractionAt: nowIso,
    },
  };
}

/**
 * Applies realistic neglect decay for applicable dimensions and raises Longing
 * when a meaningful attachment/affection exists and days pass without interaction.
 */
export function applyNeglectDecay(params: {
  current?: Partial<AdvancedRelationshipDimensions> | Record<string, unknown>;
  daysSinceLastInteraction: number;
  longingModifier?: number;
  nowIso?: string;
}): {
  dimensions: AdvancedRelationshipDimensions;
  changed: boolean;
} {
  const days = Math.max(0, Math.floor(params.daysSinceLastInteraction));
  const dims = normalizeAdvancedDimensions(params.current);
  if (days < 2) {
    return { dimensions: dims, changed: false };
  }
  let changed = false;
  const effectiveDays = Math.min(days - 1, 21);

  for (const key of RELATIONSHIP_DIMENSION_ORDER) {
    const def = RELATIONSHIP_DIMENSION_DEFINITIONS[key];
    if (def.decaysOnNeglect && dims[key] > 0) {
      const next = clampDimScore(dims[key] - def.neglectDecayPerDay * effectiveDays);
      if (next !== dims[key]) {
        dims[key] = next;
        changed = true;
      }
    }
    if (
      def.risesOnAbsence &&
      key === 'longing' &&
      (dims.attachment >= 15 || dims.affection >= 20 || dims.romanticInterest >= 15)
    ) {
      const longingMod = params.longingModifier ?? 1;
      const cap = Math.min(100, Math.max(dims.attachment, dims.affection, dims.romanticInterest) + 10);
      const target = Math.min(
        cap,
        dims.longing + (def.absenceRisePerDay || 0.5) * effectiveDays * longingMod
      );
      const next = clampDimScore(target);
      if (next !== dims.longing) {
        dims.longing = next;
        changed = true;
      }
    }
  }

  if (changed) dims.updatedAt = params.nowIso || new Date().toISOString();
  return { dimensions: dims, changed };
}
