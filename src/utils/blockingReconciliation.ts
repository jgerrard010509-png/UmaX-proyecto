/**
 * UmaX 10.4 — Character-Driven Blocking, Deterioration Meter & Reconciliation Engine.
 *
 * Principles:
 *   - Deterioration meter ranges from 0–100 per user–character relationship (isolated).
 *   - Harmless compliments, ordinary friendship, and innocent banter NEVER raise it.
 *   - Repeated inappropriate interactions raise it according to severity, strike count,
 *     and each character's individual `violationGainMultiplier`.
 *   - Respectful interactions, kept promises, apologies, and reconciliation attempts
 *     reduce deterioration when not blocked.
 *   - At 100, the character independently blocks the user and explains why in character.
 *   - Reconciliation progress ranges from 0–100, with 5 methods:
 *       sincere_apology, public_apology, friend_mediation,
 *       reconciliation_activity, consistent_improvement
 *   - Reaching 100 does NOT guarantee acceptance — characters may accept, refuse,
 *     or request additional time depending on personality, attempt count, consistency,
 *     and sincerity.
 *   - Repeated insincere or copy-pasted apologies cause diminishing returns or setbacks.
 *   - Optional user blocking (`blockedByUser`) is completely independent and preserves
 *     all conversations, memories, Bond, and all 14 relationship dimensions verbatim.
 */

import { CHARACTER_BY_ID } from '../data/characters.js';
import {
  getBlockingReconciliationProfile,
  type BlockingReconciliationProfile,
} from '../data/relationships/blockingReconciliationProfiles.js';
import {
  applyDimensionInteraction,
  clampDimScore,
  type RelationshipInteractionType,
} from '../data/relationships/relationshipDimensions.js';
import { getProfileSafeModifiers } from '../data/relationships/characterRelationshipProfiles.js';
import type {
  CharacterRelation,
  ReconciliationAttemptRecord,
  ReconciliationMethod,
  ReconciliationOutcome,
  ReconciliationState,
} from '../types/social.js';
import type { BoundarySeverity } from './boundaryProtection.js';

export const DETERIORATION_MIN = 0;
export const DETERIORATION_MAX = 100;
export const RECONCILIATION_MIN = 0;
export const RECONCILIATION_MAX = 100;

export function clampMeter(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

export function createInitialReconciliationState(): ReconciliationState {
  return {
    progress: 0,
    attempts: 0,
    insincereStreak: 0,
    behaviorImprovementStreak: 0,
    history: [],
  };
}

export function normalizeReconciliationState(
  raw?: Partial<ReconciliationState> | null
): ReconciliationState {
  if (!raw || typeof raw !== 'object') return createInitialReconciliationState();
  return {
    progress: clampMeter(Number(raw.progress ?? 0)),
    attempts: Math.max(0, Math.floor(Number(raw.attempts ?? 0))),
    insincereStreak: Math.max(0, Math.floor(Number(raw.insincereStreak ?? 0))),
    behaviorImprovementStreak: Math.max(
      0,
      Math.floor(Number(raw.behaviorImprovementStreak ?? 0))
    ),
    publicApologyPostedAt:
      typeof raw.publicApologyPostedAt === 'string' ? raw.publicApologyPostedAt : undefined,
    reconciliationActivityCompletedAt:
      typeof raw.reconciliationActivityCompletedAt === 'string'
        ? raw.reconciliationActivityCompletedAt
        : undefined,
    pendingMediatorId:
      typeof raw.pendingMediatorId === 'string' ? raw.pendingMediatorId : undefined,
    lastAttemptAt: typeof raw.lastAttemptAt === 'string' ? raw.lastAttemptAt : undefined,
    lastAttemptDay:
      typeof raw.lastAttemptDay === 'number' && Number.isFinite(raw.lastAttemptDay)
        ? raw.lastAttemptDay
        : undefined,
    lastAttemptTextHash:
      typeof raw.lastAttemptTextHash === 'string' ? raw.lastAttemptTextHash : undefined,
    lastOutcome: raw.lastOutcome,
    history: Array.isArray(raw.history) ? raw.history.slice(-20) : [],
  };
}

/**
 * Computes how much a verified boundary violation raises the 0–100 deterioration meter.
 * Single mild mistakes never reach 100 on their own.
 */
export function computeDeteriorationDelta(params: {
  charId: string;
  severity: BoundarySeverity;
  strikes: number;
  isProtected?: boolean;
}): number {
  if (params.severity === 'none') return 0;
  const profile = getBlockingReconciliationProfile(params.charId);
  const strikeScale =
    params.strikes >= 4
      ? 1.55
      : params.strikes === 3
        ? 1.3
        : params.strikes === 2
          ? 1.12
          : 1.0;
  const base =
    params.severity === 'severe' ? 46 : params.severity === 'moderate' ? 30 : 16;
  const protectedBoost = params.isProtected ? 1.24 : 1.0;
  const raw = base * strikeScale * profile.violationGainMultiplier * protectedBoost;
  return Math.max(0, Math.min(85, Math.round(raw * 10) / 10));
}

/**
 * Computes deterioration reduction from respectful interactions, kept promises,
 * apologies, and recovery efforts when not currently blocked.
 */
export function computeRespectfulRecoveryDelta(params: {
  charId: string;
  interactionType?: RelationshipInteractionType;
  affinityDelta?: number;
}): number {
  const profile = getBlockingReconciliationProfile(params.charId);
  let base = 0;
  switch (params.interactionType) {
    case 'sincere_apology':
      base = 10;
      break;
    case 'public_apology':
      base = 11 * profile.publicApologyBonus;
      break;
    case 'reconciliation_mediation':
      base = 12 * profile.mediationBonus;
      break;
    case 'reconciliation_activity':
      base = 14;
      break;
    case 'consistent_improvement':
      base = 12;
      break;
    case 'kept_promise':
      base = 6;
      break;
    case 'support_and_comfort':
    case 'deep_talk':
      base = 4;
      break;
    case 'shared_recreation':
    case 'race_victory':
    case 'race_defeat_support':
      base = 3.5;
      break;
    case 'casual_chat':
    case 'compliment_ability':
    case 'training_guidance':
    case 'intellectual_discussion':
    case 'playful_teasing':
      base = 2;
      break;
    default:
      if ((params.affinityDelta ?? 0) > 0) base = Math.min(4, (params.affinityDelta ?? 0) * 1.5);
      break;
  }
  if (base <= 0) return 0;
  return -Math.round(base * profile.trustRecoveryRate * 10) / 10;
}

/**
 * Determines whether a character decides to independently block the user.
 */
export function shouldCharacterBlock(params: {
  charId: string;
  nextDeterioration: number;
  severity: BoundarySeverity;
  strikes: number;
}): boolean {
  if (params.severity === 'none') return false;
  const profile = getBlockingReconciliationProfile(params.charId);
  // Single harmless or mild mistake can NEVER block
  if (params.strikes < 2 && params.severity === 'mild') return false;
  return params.nextDeterioration >= profile.blockThreshold;
}

/**
 * Character-voiced message sent when a character independently blocks the user.
 */
export function buildCharacterBlockMessage(
  charId: string,
  reason?: string
): string {
  const char = CHARACTER_BY_ID[charId];
  const name = char?.name || 'I';
  const profile = getBlockingReconciliationProfile(charId);
  const cause = reason ? ` (${reason.replace(/\.$/, '')})` : '';

  switch (profile.temperament) {
    case 'proud':
      return `Enough. You ignored my boundaries repeatedly${cause}, and my patience is finished. I am blocking you until you demonstrate real accountability and respect.`;
    case 'shy':
      return `I... I really tried to ask you to stop${cause}. I feel too overwhelmed and unsafe to keep talking right now, so I'm blocking this chat for a while.`;
    case 'insecure':
      return `I told you when I wasn't comfortable${cause}, and it kept happening anyway... It makes me feel like my feelings don't matter to you. I have to block you for now.`;
    case 'distrustful':
      return `Repeated words mean nothing when actions ignore a clear "no"${cause}. I'm cutting contact and blocking you. Don't expect an easy reset.`;
    case 'protective':
      return `Boundaries are non-negotiable${cause}. Since you continued crossing them, I'm blocking this conversation to protect my space. Reflect on your conduct.`;
    case 'kind':
      return `I really hate doing this, because I want to get along... but ignoring my boundaries over and over${cause} hurt too much. I need to block you until you're ready to make things right respectfully.`;
    case 'direct':
    default:
      return `${name} here — I gave you clear warnings and you still crossed the line${cause}. I'm blocking you now. If you ever want to talk again, own it properly.`;
  }
}

/**
 * Character-voiced message sent after reconciliation succeeds and the character unblocks the user.
 */
export function buildUnblockSecondChanceMessage(
  charId: string,
  mediatorName?: string
): string {
  const char = CHARACTER_BY_ID[charId];
  const profile = getBlockingReconciliationProfile(charId);
  const via = mediatorName ? ` After listening to ${mediatorName} as well,` : '';

  switch (profile.temperament) {
    case 'proud':
      return `I have decided to lift the block.${via} Understand this is not forgetting what happened — it is a measured second opportunity. Show me consistent dignity and respect from here forward.`;
    case 'shy':
      return `Um... I'm unblocking our chat.${via} I'm still a little nervous, so let's take things slowly and kindly, okay? I want to give us another chance.`;
    case 'insecure':
      return `I... I thought about it for a long time.${via} I still have moments where I worry it won't last, but I want to believe you mean it. I'm unblocking you — please don't make me regret trusting again.`;
    case 'distrustful':
      return `Block lifted.${via} Don't read more into it than it is: you earned a second look, not instant trust. Keep your word and respect my lines, and we'll see.`;
    case 'protective':
      return `I'm reopening contact.${via} I appreciate you owning up properly. Let's keep our communication respectful and clear going forward — I'm giving you another chance.`;
    case 'kind':
      return `Hey... I'm unblocking you.${via} Everyone makes mistakes when they genuinely learn from them. Thank you for actually trying to make it right — let's start fresh on a respectful note.`;
    case 'direct':
    default:
      return `Alright, I lifted the block${char?.name ? ` on my end` : ''}.${via} You owned your mistake, so I'm giving you one fair second chance. Don't waste it.`;
  }
}

function hashTextSimple(raw: string): string {
  const norm = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  let h = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

const INSINCERE_APOLOGY_RE =
  /\b(whatever|my bad i guess|sorry you feel|sorry if you|just a joke|calm down|overreacting|too sensitive|not a big deal|get over it|chill out|lol sorry|bruh sorry|jk|stop crying|you made me|i didn't mean it like that bro|fine sorry)\b/i;

const SINCERE_APOLOGY_RE =
  /\b(sorry|apologize|apologies|regret|fault|wrong|crossed (?:a|your|the) line|disrespected|boundaries|accountability|promise to respect|won't happen again|understand why|hurt you|space|earn back|take responsibility|my mistake|truly|sincerely)\b/i;

export function assessApologySincerity(params: {
  message: string;
  method: ReconciliationMethod;
  previousHash?: string;
}): { sincere: boolean; score: number; repeatedCopy: boolean; reason?: string } {
  const clean = String(params.message || '').trim();
  const hash = hashTextSimple(clean);
  const repeatedCopy = Boolean(clean.length > 0 && params.previousHash && hash === params.previousHash);

  if (params.method === 'friend_mediation' || params.method === 'reconciliation_activity' || params.method === 'consistent_improvement') {
    if (INSINCERE_APOLOGY_RE.test(clean)) {
      return {
        sincere: false,
        score: -0.6,
        repeatedCopy,
        reason: 'Defensive or dismissive wording undercut the effort.',
      };
    }
    return { sincere: true, score: clean.length >= 20 ? 1.15 : 1.0, repeatedCopy: false };
  }

  if (clean.length < 10) {
    return {
      sincere: false,
      score: -0.4,
      repeatedCopy,
      reason: 'The apology felt too brief and dismissive.',
    };
  }
  if (INSINCERE_APOLOGY_RE.test(clean)) {
    return {
      sincere: false,
      score: -0.8,
      repeatedCopy,
      reason: 'Sounded defensive or dismissive rather than genuinely remorseful.',
    };
  }
  if (repeatedCopy) {
    return {
      sincere: false,
      score: -0.5,
      repeatedCopy: true,
      reason: 'Repeating the exact same apology felt copy-pasted and hollow.',
    };
  }

  const hits = clean.match(new RegExp(SINCERE_APOLOGY_RE.source, 'gi')) || [];
  const lengthBonus = clean.length >= 90 ? 0.3 : clean.length >= 40 ? 0.15 : 0;
  const score = Math.min(1.45, 0.75 + Math.min(0.4, hits.length * 0.12) + lengthBonus);
  return { sincere: true, score, repeatedCopy: false };
}

function buildReconciliationResponseText(params: {
  profile: BlockingReconciliationProfile;
  outcome: ReconciliationOutcome;
  method: ReconciliationMethod;
  sincere: boolean;
  mediatorName?: string;
  progress: number;
  repeatedCopy: boolean;
}): string {
  const { profile, outcome, method, sincere, mediatorName, repeatedCopy } = params;
  const med = mediatorName || 'our friend';

  if (outcome === 'accepted') {
    return buildUnblockSecondChanceMessage(profile.charId, mediatorName);
  }

  if (!sincere) {
    const repeatNote = repeatedCopy ? ' Copying the same message again only makes it worse.' : '';
    switch (profile.temperament) {
      case 'proud':
        return `Do not insult my intelligence with a hollow apology.${repeatNote} Come back when you actually understand respect.`;
      case 'insecure':
        return `That didn't sound like you really meant it...${repeatNote} It just makes me doubt whether anything would change.`;
      case 'shy':
        return `I... I don't think you're taking how uncomfortable I felt seriously.${repeatNote} Please don't rush me like that.`;
      case 'distrustful':
        return `Called it — empty words and zero ownership.${repeatNote} Save the excuses.`;
      default:
        return `That didn't come across as sincere at all.${repeatNote} Take a step back and actually own what happened.`;
    }
  }

  if (outcome === 'refused') {
    switch (profile.temperament) {
      case 'proud':
        return `I hear what you said, and I acknowledge the effort — yet I am not ready to forgive so lightly. My answer right now is no.`;
      case 'distrustful':
        return `A decent apology doesn't erase repeated crossings overnight. I'm refusing for now — prove you can stay respectful first.`;
      case 'insecure':
        return `I want to believe you, really... I'm just scared it'll go right back to how it felt before. I can't unblock yet.`;
      default:
        return `Even with effort behind it, I'm not ready to unblock you yet. It's going to take more than this to rebuild my trust.`;
    }
  }

  if (outcome === 'needs_time') {
    switch (profile.temperament) {
      case 'shy':
        return `Thank you for being gentler this time... I just need a little more quiet time to feel comfortable again.`;
      case 'proud':
        return `Your words carry more weight now, though I require additional time and steady conduct before lifting the block.`;
      case 'distrustful':
        return `Noted. Keep showing consistent restraint without pushing me — give it time and I'll reconsider.`;
      case 'insecure':
        return `I appreciate that you're trying properly... I still need a little more time to be sure it's real.`;
      default:
        return `That sounded genuine. Give me a little more time to think it over and keep respecting my space.`;
    }
  }

  // 'progressed'
  if (method === 'friend_mediation') {
    return `${med} spoke with me on your behalf and vouched that you're trying to do better. I'm listening a bit more openly now — keep going.`;
  }
  if (method === 'public_apology') {
    return profile.publicApologyBonus >= 1.15
      ? `Taking public responsibility showed real accountability. That genuinely moved the needle for me.`
      : `I saw your public apology... honestly I prefer quiet sincerity over attention, though I see you're trying.`;
  }
  if (method === 'reconciliation_activity') {
    return `Doing a structured, respectful make-up plan together helped ease some of the tension. We're not completely past it yet, though it helped.`;
  }
  if (method === 'consistent_improvement') {
    return `Giving space and consistently keeping things respectful actually means a lot more to me than rushing an apology.`;
  }
  return `I heard your apology and it felt more sincere than before. Keep backing it up with real respect.`;
}

export interface EvaluateReconciliationResult {
  outcome: ReconciliationOutcome;
  progressDelta: number;
  nextProgress: number;
  nextReconciliation: ReconciliationState;
  nextDeterioration: number;
  unblocked: boolean;
  responseText: string;
  mediatorNotice?: string;
  dimensionInteractionType: RelationshipInteractionType;
  bondDelta: number;
  nextRelation: CharacterRelation;
}

/**
 * Evaluates a reconciliation attempt for a character who has blocked the user.
 *
 * IMPORTANT: Reaching progress === 100 does NOT guarantee acceptance!
 * Proud, distrustful, guarded, or insecure characters can still refuse or ask
 * for more time depending on `minAttemptsBeforeAccept`, `requiresConsistency`,
 * insincerity streaks, and RNG roll weighted by difficulty & sincerity.
 */
export function evaluateReconciliationAttempt(params: {
  charId: string;
  relation: CharacterRelation;
  method: ReconciliationMethod;
  message?: string;
  mediatorCharId?: string;
  currentDay?: number;
  nowIso?: string;
  rng?: () => number;
}): EvaluateReconciliationResult {
  const nowIso = params.nowIso || new Date().toISOString();
  const rng = params.rng || Math.random;
  const profile = getBlockingReconciliationProfile(params.charId);
  const prevRec = normalizeReconciliationState(params.relation.reconciliation);
  const cleanMsg = String(params.message || '').trim();
  const msgHash = cleanMsg ? hashTextSimple(cleanMsg) : prevRec.lastAttemptTextHash;

  const sincerity = assessApologySincerity({
    message: cleanMsg,
    method: params.method,
    previousHash: prevRec.lastAttemptTextHash,
  });

  const mediatorChar =
    params.method === 'friend_mediation' && params.mediatorCharId
      ? CHARACTER_BY_ID[params.mediatorCharId]
      : undefined;
  const isPreferredMediator = Boolean(
    mediatorChar && profile.preferredMediators.includes(mediatorChar.id)
  );

  // Diminishing returns for spamming the exact same method repeatedly in sequence
  const recentSameMethod = prevRec.history
    .slice(-4)
    .filter((h) => h.method === params.method).length;
  const methodRepeatScale =
    params.method === 'consistent_improvement'
      ? 1.0
      : recentSameMethod >= 3
        ? 0.45
        : recentSameMethod === 2
          ? 0.65
          : recentSameMethod === 1
            ? 0.85
            : 1.0;

  let baseGain = 0;
  let dimType: RelationshipInteractionType = 'sincere_apology';

  switch (params.method) {
    case 'sincere_apology':
      baseGain = 24 * profile.privateApologyBonus;
      dimType = 'sincere_apology';
      break;
    case 'public_apology':
      baseGain = 28 * profile.publicApologyBonus;
      dimType = 'public_apology';
      break;
    case 'friend_mediation':
      baseGain = (isPreferredMediator ? 30 : 18) * profile.mediationBonus;
      dimType = 'reconciliation_mediation';
      break;
    case 'reconciliation_activity':
      baseGain = 32;
      dimType = 'reconciliation_activity';
      break;
    case 'consistent_improvement':
      baseGain = profile.requiresConsistency ? 34 : 26;
      dimType = 'consistent_improvement';
      break;
  }

  let progressDelta: number;
  if (sincerity.sincere) {
    const raw = (baseGain * sincerity.score * methodRepeatScale) / profile.reconciliationDifficulty;
    progressDelta = Math.max(4, Math.min(48, Math.round(raw * 10) / 10));
  } else {
    const penalty = (10 + Math.min(12, prevRec.insincereStreak * 4)) * (sincerity.repeatedCopy ? 1.2 : 1.0);
    progressDelta = -Math.round(penalty * 10) / 10;
  }

  const nextProgress = clampMeter(prevRec.progress + progressDelta);
  const nextAttempts = prevRec.attempts + 1;
  const nextInsincereStreak = sincerity.sincere ? 0 : prevRec.insincereStreak + 1;
  const nextConsistencyStreak =
    sincerity.sincere &&
    (params.method === 'consistent_improvement' ||
      params.method === 'reconciliation_activity' ||
      (params.currentDay !== undefined &&
        prevRec.lastAttemptDay !== undefined &&
        params.currentDay > prevRec.lastAttemptDay))
      ? prevRec.behaviorImprovementStreak + 1
      : sincerity.sincere
        ? prevRec.behaviorImprovementStreak
        : 0;

  let outcome: ReconciliationOutcome = 'progressed';
  let unblocked = false;

  if (!sincerity.sincere) {
    outcome = 'refused';
  } else if (nextProgress >= 100) {
    // Reaching 100 does NOT guarantee acceptance!
    const meetsAttempts = nextAttempts >= profile.minAttemptsBeforeAccept;
    const meetsConsistency =
      !profile.requiresConsistency ||
      nextConsistencyStreak >= 1 ||
      nextAttempts >= profile.minAttemptsBeforeAccept + 1;

    if (!meetsAttempts) {
      outcome = 'needs_time';
    } else if (!meetsConsistency) {
      outcome = rng() < 0.35 ? 'refused' : 'needs_time';
    } else {
      // Base acceptance chance weighted by personality difficulty, mediation, and sincerity
      const difficultyFactor = Math.max(0.32, Math.min(0.95, 1.18 - profile.reconciliationDifficulty * 0.4));
      const attemptBonus = Math.min(0.32, Math.max(0, nextAttempts - profile.minAttemptsBeforeAccept) * 0.14);
      const mediatorBoost = isPreferredMediator ? 0.12 : 0;
      const acceptProb = Math.min(0.96, difficultyFactor + attemptBonus + mediatorBoost);
      const roll = rng();
      if (roll < acceptProb) {
        outcome = 'accepted';
        unblocked = true;
      } else if (roll < acceptProb + (1 - acceptProb) * 0.65) {
        outcome = 'needs_time';
      } else {
        outcome = 'refused';
      }
    }
  } else if (nextProgress >= 75 && nextAttempts >= profile.minAttemptsBeforeAccept && !profile.requiresConsistency) {
    // Kind/forgiving characters with very strong progress may occasionally ask for just a touch more time
    if (profile.reconciliationDifficulty <= 0.9 && rng() < 0.2) {
      outcome = 'needs_time';
    }
  }

  const responseText = buildReconciliationResponseText({
    profile,
    outcome,
    method: params.method,
    sincere: sincerity.sincere,
    mediatorName: mediatorChar?.name,
    progress: nextProgress,
    repeatedCopy: sincerity.repeatedCopy,
  });

  const mediatorNotice =
    mediatorChar && params.method === 'friend_mediation'
      ? isPreferredMediator
        ? `${mediatorChar.name} knows ${profile.name} closely and agreed to pass along your sincere message.`
        : `${mediatorChar.name} agreed to put in a calm word with ${profile.name} for you.`
      : undefined;

  const attemptRecord: ReconciliationAttemptRecord = {
    id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    method: params.method,
    outcome,
    progressDelta,
    resultingProgress: nextProgress,
    mediatorCharId: mediatorChar?.id,
    summary:
      params.method === 'sincere_apology'
        ? 'Sent a sincere private apology'
        : params.method === 'public_apology'
          ? 'Published a public apology'
          : params.method === 'friend_mediation'
            ? `Asked ${mediatorChar?.name || 'a friend'} to help mediate`
            : params.method === 'reconciliation_activity'
              ? 'Requested a calm reconciliation activity'
              : 'Demonstrated consistent respectful behavior over time',
    responseText,
    sincere: sincerity.sincere,
    createdAt: nowIso,
  };

  const nextReconciliation: ReconciliationState = {
    progress: unblocked ? 0 : nextProgress,
    attempts: nextAttempts,
    insincereStreak: nextInsincereStreak,
    behaviorImprovementStreak: nextConsistencyStreak,
    publicApologyPostedAt:
      params.method === 'public_apology' && sincerity.sincere
        ? nowIso
        : prevRec.publicApologyPostedAt,
    reconciliationActivityCompletedAt:
      params.method === 'reconciliation_activity' && sincerity.sincere
        ? nowIso
        : prevRec.reconciliationActivityCompletedAt,
    pendingMediatorId:
      params.method === 'friend_mediation' ? mediatorChar?.id : prevRec.pendingMediatorId,
    lastAttemptAt: nowIso,
    lastAttemptDay: params.currentDay ?? prevRec.lastAttemptDay,
    lastAttemptTextHash: msgHash,
    lastOutcome: outcome,
    history: [...prevRec.history, attemptRecord].slice(-20),
  };

  // Update deterioration & dimensions cleanly
  const prevDeterioration = clampMeter(params.relation.deterioration ?? 0);
  const nextDeterioration = unblocked
    ? Math.max(0, Math.round(prevDeterioration * 0.35 * 10) / 10)
    : sincerity.sincere
      ? Math.max(0, clampMeter(prevDeterioration - Math.max(2, progressDelta * 0.25)))
      : clampMeter(Math.min(100, prevDeterioration + 6));

  const dimResult = sincerity.sincere
    ? applyDimensionInteraction({
        current: params.relation.advancedDimensions as unknown as Record<string, unknown> | undefined,
        interactionType: dimType,
        modifiers: getProfileSafeModifiers(params.charId),
        interactionLog: params.relation.dimensionInteractionLog,
        currentDay: params.currentDay,
        intensityMultiplier: unblocked ? 1.35 * profile.trustRecoveryRate : 0.7,
        nowIso,
      })
    : null;

  const bondDelta = !sincerity.sincere
    ? -2.0
    : unblocked
      ? 4.0
      : outcome === 'needs_time'
        ? 0.5
        : 0.8;
  const nextAffinity = Math.max(-100, Math.min(100, Math.round((params.relation.affinity + bondDelta) * 10) / 10));

  const nextRelation: CharacterRelation = {
    ...params.relation,
    affinity: nextAffinity,
    deterioration: nextDeterioration,
    blockedByCharacter: unblocked ? false : params.relation.blockedByCharacter,
    blockedByCharacterReason: unblocked ? undefined : params.relation.blockedByCharacterReason,
    statusLabel: unblocked
      ? nextAffinity < -15
        ? 'Cautious Acquaintances'
        : 'Starting Over'
      : params.relation.statusLabel,
    mood: unblocked ? 'Thoughtful' : !sincerity.sincere ? 'Disappointed' : outcome === 'needs_time' ? 'Hesitant' : 'Reflective',
    lastDelta: bondDelta,
    lastReason: unblocked
      ? 'Accepted reconciliation and reopened contact.'
      : !sincerity.sincere
        ? sincerity.reason || 'Insincere apology hurt reconciliation progress.'
        : outcome === 'needs_time'
          ? 'Asked for additional time before unblocking.'
          : outcome === 'refused'
            ? 'Refused reconciliation for now.'
            : 'Reconciliation progress improved.',
    reconciliation: nextReconciliation,
    ...(dimResult
      ? {
          advancedDimensions: dimResult.dimensions,
          dimensionInteractionLog: dimResult.nextLog,
        }
      : {}),
    lastInteractedAt: nowIso,
    memories: unblocked
      ? [
          ...(params.relation.memories || []),
          `Reconciled after a rough patch and gave you another chance (${attemptRecord.method.replace(/_/g, ' ')}).`,
        ].slice(-60)
      : params.relation.memories || [],
  };

  if (unblocked && nextRelation.boundaryStrikes && nextRelation.boundaryStrikes > 1) {
    // Keep partial memory of prior strikes so repeat future violations still matter,
    // while giving a meaningful fresh start.
    nextRelation.boundaryStrikes = Math.max(0, nextRelation.boundaryStrikes - 1);
  }

  return {
    outcome,
    progressDelta,
    nextProgress: unblocked ? 0 : nextProgress,
    nextReconciliation,
    nextDeterioration,
    unblocked,
    responseText,
    mediatorNotice,
    dimensionInteractionType: dimType,
    bondDelta,
    nextRelation,
  };
}

/**
 * Independent User Block / Unblock toggle.
 * Never deletes messages, memories, Bond, or any of the 14 relationship dimensions.
 */
export function applyUserBlockToggle(
  relation: CharacterRelation,
  blocked: boolean,
  nowIso: string = new Date().toISOString()
): CharacterRelation {
  return {
    ...relation,
    blockedByUser: blocked,
    blockedByUserAt: blocked ? nowIso : undefined,
  };
}

/**
 * Helper to check whether a character should be silenced from unsolicited DMs/notifications.
 */
export function isContactBlocked(relation?: CharacterRelation | null): boolean {
  if (!relation) return false;
  return Boolean(relation.blockedByCharacter || relation.blockedByUser);
}

/**
 * Utility to compute a gentle deterioration decay during healthy ongoing play.
 */
export function clampDeterioration(value?: number): number {
  return clampDimScore(value ?? 0);
}
