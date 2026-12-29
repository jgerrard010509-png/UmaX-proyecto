import { CHARACTER_BY_ID } from '../data/characters';
import { getStatusLabelForAffinity } from '../data/initialWorld';
import {
  evaluateNewUnlockedTitles,
  getNewUnlockedTitleNotifications,
  mergeTitleProgress,
} from '../data/specialTitles';
import type {
  ActivityLogChange,
  ActivityLogDimensionChange,
  CharacterRelation,
  CharacterTitleProgress,
  WorldState,
} from '../types/social';
import { roundBond } from './format';
import {
  computeRelationshipDimensions,
  deriveDynamicRelationshipTitle,
  sanitizeIncomingRelationshipLabel,
} from './relationshipDimensions';
import { getProfileSafeModifiers } from '../data/relationships/characterRelationshipProfiles.js';
import {
  RELATIONSHIP_DIMENSION_DEFINITIONS,
  applyDimensionInteraction,
  normalizeAdvancedDimensions,
  type RelationshipDimensionKey,
  type RelationshipInteractionType,
} from '../data/relationships/relationshipDimensions.js';
import {
  clampMeter,
  computeDeteriorationDelta,
  computeRespectfulRecoveryDelta,
  normalizeReconciliationState,
} from './blockingReconciliation.js';
import { isProtectedCharacter } from '../data/relationships/protectedCharacters.js';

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
  interactionType?: RelationshipInteractionType;
  dimensionDeltas?: Partial<Record<RelationshipDimensionKey, number>>;
  boundaryStrikes?: number;
  lastBoundaryViolationAt?: string;
  deteriorationDelta?: number;
  blockedByCharacter?: boolean;
  blockedByCharacterReason?: string;
  currentDay?: number;
  triggerMessage?: string;
}

const PINNED_MEMORY_RE =
  /\b(creator|sahnenmann|developer-san|readme|easter\s*egg|secret\s*developer|screenshot|reconciled|recruited|first\s*message|promise|confessed)\b/i;

export function isPinnedMemory(memory: string): boolean {
  return PINNED_MEMORY_RE.test(memory || '');
}

/**
 * Merges character memories while preserving core milestone/creator/README memories
 * from ever being evicted by routine chat memories, up to `maxMemories` (default 60).
 */
export function mergePinnedMemories(
  existing: string[] | undefined,
  incoming: string | string[] | undefined,
  maxMemories = 60
): string[] {
  const base = Array.isArray(existing) ? existing.filter(Boolean) : [];
  const toAdd = Array.isArray(incoming)
    ? incoming.filter(Boolean)
    : incoming
      ? [incoming]
      : [];
  const merged = [...base];
  for (const item of toAdd) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const norm = clean.toLowerCase();
    if (!merged.some((m) => m.trim().toLowerCase() === norm)) {
      merged.push(clean);
    }
  }
  if (merged.length <= maxMemories) return merged;
  const pinned: string[] = [];
  const regular: string[] = [];
  for (const m of merged) {
    if (isPinnedMemory(m)) pinned.push(m);
    else regular.push(m);
  }
  const keptPinned = pinned.slice(-Math.min(pinned.length, Math.floor(maxMemories * 0.6)));
  const regularSlots = Math.max(0, maxMemories - keptPinned.length);
  const keptRegular = regular.slice(-regularSlots);
  // Keep original chronological relative ordering across preserved items
  const keepSet = new Set([...keptPinned, ...keptRegular]);
  return merged.filter((m) => keepSet.has(m)).slice(-maxMemories);
}

const INTERACTION_REASON_LABELS: Partial<Record<RelationshipInteractionType, string>> = {
  casual_chat: 'Natural casual conversation',
  deep_talk: 'Meaningful, vulnerable conversation',
  intellectual_discussion: 'Thoughtful discussion & shared perspective',
  playful_teasing: 'Playful banter & lighthearted teasing',
  support_and_comfort: 'Supportive and reassuring words',
  training_guidance: 'Helpful training advice & guidance',
  race_victory: 'Shared excitement after a strong race finish',
  race_defeat_support: 'Stood by her after a tough race result',
  shared_recreation: 'Shared quality time together',
  gift_or_prize: 'Thoughtful prize or gift moment',
  compliment_ability: 'Genuine recognition of her ability & effort',
  romantic_moment: 'Warm romantic chemistry',
  divided_attention: 'Perceived divided attention',
  kept_promise: 'Kept a promise reliably',
  broken_promise: 'Broke an important promise',
  time_apart: 'Time spent apart',
  sincere_apology: 'Sincere personal apology',
  public_apology: 'Accountable public apology',
  reconciliation_mediation: 'Friend-mediated reconciliation effort',
  reconciliation_activity: 'Low-pressure reconciliation time together',
  consistent_improvement: 'Consistent respectful conduct over time',
  boundary_violation_mild: 'Mild personal boundary discomfort',
  boundary_violation_moderate: 'Significant personal boundary violation',
  boundary_violation_severe: 'Severe personal boundary violation',
};

const NEGATIVE_INTERACTION_TYPES = new Set<RelationshipInteractionType>([
  'boundary_violation_mild',
  'boundary_violation_moderate',
  'boundary_violation_severe',
  'broken_promise',
  'divided_attention',
  'time_apart',
]);

const BOUNDARY_TEXT_CUE_RE =
  /\b(boundary|boundaries|violat(?:ed|es|ing|ion)|crude|sexual|explicit|inappropriate|uncomfortable|discomfort|creepy|disgust(?:ed|ing)?|gross|harass|offend(?:ed)?|safety warning|crossed (?:a|the|her) line|stunned by.*test)\b/i;

const PLAYFUL_META_BOUNDARY_RE =
  /\b(despite (?:the )?boundary warnings?|teas(?:ed|ing) playfully|playful(?:ly)?|jok(?:ed|ing) around|friendly banter|good-natured)\b/i;

const POSITIVE_DIMENSION_REASONS: Record<
  RelationshipDimensionKey,
  Partial<Record<RelationshipInteractionType, string>> & { default: string }
> = {
  affection: {
    casual_chat: 'Easy, friendly banter warmed her fondness toward you.',
    playful_teasing: 'Lighthearted teasing made her feel genuinely fond of chatting.',
    support_and_comfort: 'Your gentle reassurance deepened her warmth toward you.',
    shared_recreation: 'Spending unhurried time together boosted genuine fondness.',
    gift_or_prize: 'A thoughtful surprise brought a warm spark of fondness.',
    romantic_moment: 'Tender chemistry heightened her heartfelt fondness for you.',
    reconciliation_activity: 'Sharing a calm make-up outing softened tension into warmth.',
    default: 'Positive chemistry raised her warmth and fondness for you.',
  },
  attachment: {
    deep_talk: 'Opening up emotionally made your presence feel harder to replace.',
    race_victory: 'Celebrating a big race triumph together anchored your bond.',
    shared_recreation: 'Making fresh memories together deepened how much your presence matters.',
    gift_or_prize: 'Remembering what she enjoys strengthened her attachment to you.',
    divided_attention: 'Feeling sidelined briefly made her realize how much attention she craves.',
    default: 'Meaningful shared moments strengthened how attached she feels.',
  },
  comfort: {
    casual_chat: 'Relaxed, zero-pressure conversation helped her feel completely at ease.',
    playful_teasing: 'Knowing she can joke around safely raised her comfort with you.',
    support_and_comfort: 'Feeling genuinely cared for lowered her guard noticeably.',
    deep_talk: 'Being heard without judgment made her feel safer opening up.',
    shared_recreation: 'Low-key time together helped her unwind comfortably around you.',
    compliment_ability: 'Warm praise felt genuine rather than pushy, easing the mood.',
    sincere_apology: 'An honest, respectful apology eased some of the awkward tension.',
    reconciliation_mediation: 'A trusted friend vouching for you helped calm her unease.',
    reconciliation_activity: 'Keeping things gentle and respectful restored real comfort.',
    consistent_improvement: 'Steady respectful conduct helped her finally breathe easier.',
    default: 'Respectful, natural pacing helped her feel more at ease with you.',
  },
  devotion: {
    kept_promise: 'Following through on your word proved loyalty she can lean on.',
    race_victory: 'Sharing victory forged stronger team dedication and loyalty.',
    race_defeat_support: 'Standing by her even in defeat deepened fierce mutual loyalty.',
    consistent_improvement: 'Consistent effort over time slowly rebuilt long-term commitment.',
    default: 'Steady follow-through strengthened her long-term dedication.',
  },
  emotionalCloseness: {
    deep_talk: 'Sharing real thoughts drew her closer on a personal, vulnerable level.',
    support_and_comfort: 'Compassionate words narrowed the emotional distance between you.',
    race_defeat_support: 'Comforting her at a low moment created deeper emotional intimacy.',
    romantic_moment: 'Mutually tender phrasing brought your feelings closer together.',
    sincere_apology: 'Owning up plainly bridged a slice of the emotional gap.',
    reconciliation_mediation: 'Honest mediation helped reconnect feelings she kept guarded.',
    default: 'Sincere emotional exchange brought you both closer.',
  },
  intellectualConnection: {
    intellectual_discussion: 'Engaging ideas and tactics sparked sharp mental chemistry.',
    training_guidance: 'Clear, thoughtful strategy advice resonated with how she thinks.',
    default: 'Stimulating conversation aligned how you both think and strategize.',
  },
  jealousy: {
    divided_attention: 'Seeing attention split elsewhere stirred a noticeable pang of jealousy.',
    default: 'Concern over divided focus stirred competitive or emotional jealousy.',
  },
  longing: {
    time_apart: 'Time spent apart left her missing your conversations and presence.',
    default: 'Distance between check-ins made her miss talking with you.',
  },
  passion: {
    race_victory: 'Adrenaline and triumph lit up intense shared excitement and drive.',
    romantic_moment: 'Charged, affectionate chemistry sparked stronger emotional intensity.',
    default: 'High-stakes energy fired up her enthusiasm and drive toward your bond.',
  },
  playfulness: {
    playful_teasing: 'Quick wit and playful banter made teasing feel effortless.',
    casual_chat: 'Easygoing back-and-forth brought out her lighter, joking side.',
    shared_recreation: 'Having fun together unlocked a livelier, more playful mood.',
    gift_or_prize: 'A fun surprise brought out a bright, playful smile.',
    reconciliation_activity: 'Sharing a lighter moment helped break the lingering stiffness.',
    default: 'Shared humor brought out a lighter, more playful spark.',
  },
  respect: {
    training_guidance: 'Sound, practical guidance earned her genuine professional respect.',
    intellectual_discussion: 'Thoughtful reasoning made her respect your perspective more.',
    compliment_ability: 'Recognizing her discipline showed real appreciation for her craft.',
    kept_promise: 'Honoring your commitment elevated how seriously she respects you.',
    race_victory: 'Winning preparation proved your coaching and judgment work.',
    sincere_apology: 'Admitting fault without excuses restored a measure of respect.',
    public_apology: 'Taking public accountability showed real maturity and spine.',
    consistent_improvement: 'Proving change through steady actions rebuilt earned respect.',
    default: 'Thoughtful conduct raised her regard and respect for you.',
  },
  romanticInterest: {
    romantic_moment: 'Sweet, mutual chemistry nudged genuine romantic feelings forward.',
    default: 'Heartfelt chemistry warmed her romantic interest in you.',
  },
  trust: {
    deep_talk: 'Keeping personal conversation sincere strengthened her confidence in you.',
    support_and_comfort: 'Showing up with steady reassurance proved you are dependable.',
    training_guidance: 'Reliable advice reinforced confidence in your judgment.',
    race_defeat_support: 'Not abandoning her after a loss proved she can truly trust you.',
    kept_promise: 'Delivering on a promise made her trust your word far more.',
    sincere_apology: 'Accountable words began repairing her shaken confidence in you.',
    public_apology: 'Standing up publicly helped verify your apology was real.',
    reconciliation_mediation: 'Mediation reassured her that you were taking boundaries seriously.',
    reconciliation_activity: 'Honoring space throughout the plan rebuilt baseline trust.',
    consistent_improvement: 'Time-tested restraint proved you can be trusted with boundaries.',
    default: 'Dependable, respectful behavior strengthened her trust in you.',
  },
  admiration: {
    compliment_ability: 'Thoughtful recognition highlighted strengths she takes pride in.',
    training_guidance: 'Insightful coaching showed preparation she genuinely admires.',
    intellectual_discussion: 'Sharp, observant points earned her quiet admiration.',
    race_victory: 'Leading her to victory inspired real awe at your preparation.',
    public_apology: 'Facing criticism head-on earned grudging admiration for your courage.',
    default: 'Your composure and effort earned deeper admiration from her.',
  },
};

const NEGATIVE_DIMENSION_REASONS: Record<
  RelationshipDimensionKey,
  Partial<Record<RelationshipInteractionType, string>> & { default: string }
> = {
  affection: {
    boundary_violation_severe: 'Crude sexual advances turned any warmth into sharp revulsion.',
    boundary_violation_moderate: 'Pushing uncomfortable lines cooled her fondness right away.',
    boundary_violation_mild: 'Boundary-pushing phrasing dampened her warm feelings toward you.',
    broken_promise: 'Letting her down chilled the genuine fondness she felt.',
    default: 'Unwelcome tension cooled her fondness toward you.',
  },
  attachment: {
    boundary_violation_severe: 'Shock over severe boundary crossing made her pull away hard.',
    boundary_violation_moderate: 'Discomfort made her distance herself emotionally from the chat.',
    default: 'Emotional strain weakened how close or attached she feels.',
  },
  comfort: {
    boundary_violation_severe: 'Explicit or coercive phrasing immediately shattered her sense of safety.',
    boundary_violation_moderate: 'Suggestive or inappropriate advances made her deeply uncomfortable.',
    boundary_violation_mild: 'Overly forward phrasing broke the easy comfort of the chat.',
    broken_promise: 'Disappointment left the atmosphere tense and uneasy.',
    divided_attention: 'Feeling brushed aside made the interaction feel awkward.',
    time_apart: 'Going quiet made things feel slightly stiff upon returning.',
    default: 'She felt noticeably less safe and relaxed talking with you.',
  },
  devotion: {
    boundary_violation_severe: 'Severe disregard for boundaries fractured her loyalty and commitment.',
    broken_promise: 'Breaking faith directly weakened her long-term dedication.',
    default: 'Eroded trust undercut her willingness to stay committed.',
  },
  emotionalCloseness: {
    default: 'Discomfort made her close back up emotionally.',
  },
  intellectualConnection: {
    default: 'Tension derailed thoughtful conversation between you.',
  },
  jealousy: {
    default: 'Calmer reassurance eased earlier jealousy.',
  },
  longing: {
    casual_chat: 'Hearing from you satisfied the longing built up while apart.',
    deep_talk: 'Connecting meaningfully soothed the ache of being apart.',
    support_and_comfort: 'Your presence and care eased how much she had missed you.',
    shared_recreation: 'Spending real time together relieved the distance she felt.',
    default: 'Reconnecting eased the longing from time apart.',
  },
  passion: {
    time_apart: 'Silence dulled some of the recent spark and momentum.',
    default: 'A cold shift dampened emotional momentum and enthusiasm.',
  },
  playfulness: {
    default: 'A serious shift sidelined lighthearted banter for now.',
  },
  respect: {
    boundary_violation_severe: 'Explicit disrespect tanked her regard for your character.',
    boundary_violation_moderate: 'Ignoring clear personal limits lowered how she respects you.',
    boundary_violation_mild: 'Inappropriate framing chipped away at her respect for your judgment.',
    broken_promise: 'Failing to keep your word directly hurt her respect for you.',
    default: 'Poor conduct lowered how respectfully she views you.',
  },
  romanticInterest: {
    boundary_violation_severe: 'Crude boundary violations killed any trace of romantic warmth.',
    boundary_violation_moderate: 'Unwelcome pressure snuffed out romantic openness completely.',
    boundary_violation_mild: 'Suggestive overstepping turned romantic interest cold.',
    default: 'Awkward tension cooled romantic interest.',
  },
  trust: {
    boundary_violation_severe: 'Crossing explicit limits severely broke her trust in your intentions.',
    boundary_violation_moderate: 'Ignoring personal boundaries damaged her confidence that you listen.',
    boundary_violation_mild: 'Testing her limits left her noticeably more guarded with her trust.',
    broken_promise: 'Breaking a promise shook her confidence that she can count on you.',
    default: 'She feels far less confident trusting your intentions right now.',
  },
  admiration: {
    default: 'The misstep dimmed her admiration for how you carry yourself.',
  },
};

function buildDimensionSpecificReason(params: {
  dimension: RelationshipDimensionKey;
  delta: number;
  interactionType: RelationshipInteractionType;
  fallbackReason?: string;
}): string {
  const { dimension, delta, interactionType } = params;
  const table = delta >= 0 ? POSITIVE_DIMENSION_REASONS : NEGATIVE_DIMENSION_REASONS;
  const entry = table[dimension];
  return entry[interactionType] || entry.default || params.fallbackReason || 'Relationship shift';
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
  dimensionChanges: ActivityLogDimensionChange[];
  newFollowers: string[];
  unlockedTitleMessages: string[];
  relationshipTransitions: RelationshipTransition[];
} {
  const next: WorldState['relations'] = { ...prevRelations };
  const changes: ActivityLogChange[] = [];
  const dimensionChanges: ActivityLogDimensionChange[] = [];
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
    const memories = mergePinnedMemories(cur.memories, u.memory, 60);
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

    const protectedChar = isProtectedCharacter(u.authorId);
    const hasExplicitBoundaryStrike =
      typeof u.boundaryStrikes === 'number' && u.boundaryStrikes > (cur.boundaryStrikes ?? 0);
    const reasonIndicatesBoundary =
      hasExplicitBoundaryStrike ||
      (delta <= 0.1 &&
        !(PLAYFUL_META_BOUNDARY_RE.test(u.reason || '') && delta >= 0) &&
        BOUNDARY_TEXT_CUE_RE.test(u.reason || ''));
    const explicitDeltaNeg =
      u.dimensionDeltas &&
      Object.values(u.dimensionDeltas).some((v) => typeof v === 'number' && v < 0);

    let nextBoundaryStrikes =
      typeof u.boundaryStrikes === 'number'
        ? Math.max(cur.boundaryStrikes ?? 0, u.boundaryStrikes)
        : cur.boundaryStrikes;
    if (reasonIndicatesBoundary && typeof u.boundaryStrikes !== 'number') {
      nextBoundaryStrikes = (cur.boundaryStrikes ?? 0) + 1;
    }
    const boundaryIncreased =
      (nextBoundaryStrikes ?? 0) > (cur.boundaryStrikes ?? 0) || reasonIndicatesBoundary;

    // Resolve interaction type cleanly, ensuring negative Bond/boundary events NEVER
    // accidentally trigger positive dimension boosts (e.g. Trust/Respect/Romantic Interest rising!)
    let resolvedInteractionType: RelationshipInteractionType | undefined =
      u.interactionType || (u.dimensionDeltas ? 'casual_chat' : undefined);
    let effectiveExplicitDeltas = u.dimensionDeltas;

    if (
      resolvedInteractionType &&
      !NEGATIVE_INTERACTION_TYPES.has(resolvedInteractionType) &&
      !explicitDeltaNeg &&
      (delta < 0 || reasonIndicatesBoundary)
    ) {
      if (reasonIndicatesBoundary) {
        resolvedInteractionType = protectedChar
          ? 'boundary_violation_moderate'
          : 'boundary_violation_mild';
      } else {
        resolvedInteractionType = 'divided_attention';
        effectiveExplicitDeltas = {
          comfort: -Math.max(1.0, Math.min(4.0, Math.abs(delta) * 1.6)),
          trust: -Math.max(0.6, Math.min(3.0, Math.abs(delta) * 1.2)),
          respect: -Math.max(0.5, Math.min(2.5, Math.abs(delta) * 1.0)),
        };
      }
    }

    // Update 0–100 deterioration / boundary violation meter independently per character
    const prevDeterioration = clampMeter(cur.deterioration ?? 0);
    let deteriorationDelta = 0;
    if (typeof u.deteriorationDelta === 'number' && Number.isFinite(u.deteriorationDelta)) {
      deteriorationDelta = u.deteriorationDelta;
    } else if (reasonIndicatesBoundary) {
      deteriorationDelta = computeDeteriorationDelta({
        charId: u.authorId,
        severity: protectedChar ? 'moderate' : 'mild',
        strikes: nextBoundaryStrikes ?? 1,
        isProtected: protectedChar,
      });
    } else if (!boundaryIncreased && !cur.blockedByCharacter && prevDeterioration > 0) {
      // Respectful interactions gently reduce deterioration when not blocked
      deteriorationDelta = computeRespectfulRecoveryDelta({
        charId: u.authorId,
        interactionType: resolvedInteractionType,
        affinityDelta: delta,
      });
    }
    const nextDeterioration = clampMeter(prevDeterioration + deteriorationDelta);

    const becameBlockedByChar = Boolean(u.blockedByCharacter && !cur.blockedByCharacter);
    const nextBlockedByChar =
      typeof u.blockedByCharacter === 'boolean'
        ? u.blockedByCharacter
        : Boolean(cur.blockedByCharacter);

    const hasDimensionEvent = Boolean(resolvedInteractionType || effectiveExplicitDeltas);
    const positiveIntensity =
      !reasonIndicatesBoundary &&
      !boundaryIncreased &&
      resolvedInteractionType &&
      !NEGATIVE_INTERACTION_TYPES.has(resolvedInteractionType) &&
      delta > 0
        ? Math.min(1.65, 1.0 + Math.max(0, delta - 0.25) * 0.55)
        : 1.0;
    const dimResult =
      hasDimensionEvent && resolvedInteractionType
        ? applyDimensionInteraction({
            current: cur.advancedDimensions as unknown as Record<string, unknown> | undefined,
            interactionType: resolvedInteractionType,
            modifiers: getProfileSafeModifiers(u.authorId),
            explicitDeltaOverrides: effectiveExplicitDeltas,
            interactionLog: cur.dimensionInteractionLog,
            currentDay: u.currentDay,
            intensityMultiplier: positiveIntensity,
            isProtected: protectedChar,
            nowIso,
          })
        : null;

    // If no explicit AI tag arrived, allow meaningful 14-dimension milestones
    // to evolve stale labels dynamically (respecting protected-character safeguards).
    let finalTransition = transition;
    if (!sanitizedIncoming.label && dimResult) {
      const dimTitle = deriveDynamicRelationshipTitle({
        charId: u.authorId,
        affinity,
        advancedDimensions: dimResult.dimensions,
        currentStatusLabel: transition.nextStatus,
      });
      if (
        dimTitle &&
        normalizeRelationshipKey(dimTitle) !== normalizeRelationshipKey(cur.statusLabel)
      ) {
        finalTransition = {
          nextStatus: dimTitle,
          changed: true,
          fromLabel: cur.statusLabel,
          toLabel: dimTitle,
        };
        if (relationshipTransitions.length > 0 && relationshipTransitions[relationshipTransitions.length - 1].charId === u.authorId) {
          relationshipTransitions[relationshipTransitions.length - 1].toLabel = dimTitle;
        } else {
          relationshipTransitions.push({
            charId: u.authorId,
            fromLabel: cur.statusLabel,
            toLabel: dimTitle,
          });
        }
      }
    }

    const nextRelBase: CharacterRelation = {
      ...cur,
      affinity,
      statusLabel: finalTransition.nextStatus,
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
      boundaryStrikes: nextBoundaryStrikes,
      lastBoundaryViolationAt: boundaryIncreased
        ? u.lastBoundaryViolationAt || nowIso
        : cur.lastBoundaryViolationAt,
      deterioration: nextDeterioration > 0 || cur.deterioration !== undefined ? nextDeterioration : undefined,
      blockedByCharacter: nextBlockedByChar ? true : cur.blockedByCharacter === false ? false : undefined,
      blockedByCharacterAt: becameBlockedByChar
        ? nowIso
        : nextBlockedByChar
          ? cur.blockedByCharacterAt
          : undefined,
      blockedByCharacterReason: becameBlockedByChar
        ? u.blockedByCharacterReason || 'Repeated boundary violations'
        : nextBlockedByChar
          ? cur.blockedByCharacterReason
          : undefined,
      reconciliation: cur.reconciliation
        ? normalizeReconciliationState(cur.reconciliation)
        : undefined,
      lastDelta: delta !== 0 ? delta : cur.lastDelta,
      lastReason: u.reason || cur.lastReason,
      currentlyFeeling: u.currentlyFeeling || cur.currentlyFeeling,
      memories,
      titleProgress: nextTitleProgress,
      ...(dimResult
        ? {
            advancedDimensions: dimResult.dimensions,
            dimensionInteractionLog: dimResult.nextLog,
          }
        : cur.advancedDimensions
          ? {
              advancedDimensions: normalizeAdvancedDimensions(
                cur.advancedDimensions as unknown as Record<string, unknown>
              ),
            }
          : {}),
      relationshipDimensions: computeRelationshipDimensions({
        relation: {
          ...cur,
          affinity,
          statusLabel: finalTransition.nextStatus,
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

    if (delta !== 0 || u.reason || finalTransition.changed) {
      changes.push({
        charId: u.authorId,
        delta,
        reason: u.reason,
        ...(finalTransition.changed ? { statusLabel: finalTransition.toLabel } : {}),
      });
    }

    if (dimResult && resolvedInteractionType) {
      const cleanTrigger = u.triggerMessage
        ? u.triggerMessage.replace(/\s+/g, ' ').trim().slice(0, 120)
        : undefined;
      const fallbackReason =
        (u.reason && u.reason.trim()) ||
        INTERACTION_REASON_LABELS[resolvedInteractionType] ||
        'Relationship interaction';
      for (const [rawKey, rawDimDelta] of Object.entries(dimResult.appliedDeltas)) {
        const key = rawKey as RelationshipDimensionKey;
        const val = typeof rawDimDelta === 'number' ? Math.round(rawDimDelta * 10) / 10 : 0;
        if (val === 0) continue;
        const label = RELATIONSHIP_DIMENSION_DEFINITIONS[key]?.label || key;
        const dimReason = buildDimensionSpecificReason({
          dimension: key,
          delta: val,
          interactionType: resolvedInteractionType,
          fallbackReason,
        });
        dimensionChanges.push({
          charId: u.authorId,
          dimension: key,
          label,
          delta: val,
          ...(cleanTrigger ? { triggerMessage: cleanTrigger } : {}),
          reason: dimReason,
        });
      }
    }
  }

  return {
    relations: next,
    changes,
    dimensionChanges,
    newFollowers,
    unlockedTitleMessages,
    relationshipTransitions,
  };
}
