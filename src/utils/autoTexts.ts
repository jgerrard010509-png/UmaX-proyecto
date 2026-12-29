/**
 * Auto-Text (Proactive DM) scheduling, cooldowns, inactivity detection, and topic-continuity helpers.
 *
 * Goals:
 *  - Never interrupt while the user is actively chatting with a character or recently active in their DM.
 *  - Enforce generous, configurable global AND per-character cooldowns with randomized jitter.
 *  - Provide extended conversation context so Auto-Texts naturally follow active topics rather than
 *    abruptly switching subjects or spamming repeats across tab switches/reloads.
 */

import type { DirectMessage } from '../types/social.js';

export interface AutoTextConfig {
  /** Minimum gap between ANY background Auto-Texts in the universe. */
  globalCooldownMs: number;
  /** Minimum gap before the SAME character can send another Auto-Text. */
  perCharacterCooldownMs: number;
  /** Minimum time since the user's or character's last message in a chat before Auto-Text triggers. */
  characterInactivityMs: number;
  /** Brief universal quiet window right after the user sends ANY DM so replies never collide. */
  recentAnyDmGraceMs: number;
  /** Minimum randomized delay between scheduler ticks. */
  schedulerMinIntervalMs: number;
  /** Maximum randomized delay between scheduler ticks. */
  schedulerMaxIntervalMs: number;
  /** Number of recent DM messages shared with the AI for conversational continuity. */
  contextMessageWindow: number;
}

export const AUTO_TEXT_CONFIG: AutoTextConfig = {
  globalCooldownMs: 15 * 60 * 1000, // 15 minutes globally
  perCharacterCooldownMs: 45 * 60 * 1000, // 45 minutes per character
  characterInactivityMs: 8 * 60 * 1000, // 8 minutes of thread inactivity
  recentAnyDmGraceMs: 4 * 60 * 1000, // 4 minutes after user sends any DM
  schedulerMinIntervalMs: 8 * 60 * 1000, // 8 minutes min randomized interval
  schedulerMaxIntervalMs: 14 * 60 * 1000, // 14 minutes max randomized interval
  contextMessageWindow: 14,
};

export type AutoTextBlockReason =
  | 'disabled'
  | 'in_flight'
  | 'tab_hidden'
  | 'global_cooldown'
  | 'recent_user_dm'
  | 'viewing_active_thread'
  | 'active_plan'
  | 'contact_blocked'
  | 'char_cooldown'
  | 'recent_conversation';

export interface AutoTextPersistedState {
  lastGlobalAutoTextAt?: string;
  lastCharAutoTextAt?: Record<string, string>;
  lastCharUserActivityAt?: Record<string, string>;
  lastAnyUserDmAt?: string;
}

export function parseIsoMs(iso?: string | null): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

export function getLatestThreadMessageMs(messages: DirectMessage[] = []): number {
  let latest = 0;
  for (const m of messages) {
    const t = parseIsoMs(m?.createdAt);
    if (t > latest) latest = t;
  }
  return latest;
}

export function computeNextRandomizedAutoTextDelayMs(
  rng: () => number = Math.random,
  config: AutoTextConfig = AUTO_TEXT_CONFIG
): number {
  const min = Math.max(1000, config.schedulerMinIntervalMs);
  const max = Math.max(min, config.schedulerMaxIntervalMs);
  return Math.round(min + rng() * (max - min));
}

export function evaluateGlobalAutoTextGate(params: {
  autoDmsEnabled: boolean;
  isInFlight: boolean;
  sendingDmCharId?: string | null;
  isDocumentHidden?: boolean;
  nowMs?: number;
  autoTextState?: AutoTextPersistedState;
  force?: boolean;
  config?: AutoTextConfig;
}): { allowed: boolean; reason?: AutoTextBlockReason } {
  const cfg = params.config || AUTO_TEXT_CONFIG;
  const now = params.nowMs ?? Date.now();

  if (!params.force && !params.autoDmsEnabled) {
    return { allowed: false, reason: 'disabled' };
  }
  if (params.isInFlight || Boolean(params.sendingDmCharId)) {
    return { allowed: false, reason: 'in_flight' };
  }
  if (params.force) {
    return { allowed: true };
  }
  if (params.isDocumentHidden) {
    return { allowed: false, reason: 'tab_hidden' };
  }

  const lastGlobalMs = parseIsoMs(params.autoTextState?.lastGlobalAutoTextAt);
  if (lastGlobalMs > 0 && now - lastGlobalMs < cfg.globalCooldownMs) {
    return { allowed: false, reason: 'global_cooldown' };
  }

  const lastAnyDmMs = parseIsoMs(params.autoTextState?.lastAnyUserDmAt);
  if (lastAnyDmMs > 0 && now - lastAnyDmMs < cfg.recentAnyDmGraceMs) {
    return { allowed: false, reason: 'recent_user_dm' };
  }

  return { allowed: true };
}

export function evaluateCharacterAutoTextEligibility(params: {
  charId: string;
  activeTab?: string;
  activeDmCharId?: string | null;
  activePlanCharIds?: Set<string>;
  relation?: { blockedByCharacter?: boolean; blockedByUser?: boolean };
  messages?: DirectMessage[];
  autoTextState?: AutoTextPersistedState;
  nowMs?: number;
  force?: boolean;
  config?: AutoTextConfig;
}): { allowed: boolean; reason?: AutoTextBlockReason } {
  const cfg = params.config || AUTO_TEXT_CONFIG;
  const now = params.nowMs ?? Date.now();

  if (params.relation?.blockedByCharacter || params.relation?.blockedByUser) {
    return { allowed: false, reason: 'contact_blocked' };
  }

  if (params.activePlanCharIds?.has(params.charId)) {
    return { allowed: false, reason: 'active_plan' };
  }

  if (params.force) {
    return { allowed: true };
  }

  // Never send an unprompted Auto-Text into the chat thread currently open in front of the user
  if (params.activeTab === 'messages' && params.activeDmCharId === params.charId) {
    return { allowed: false, reason: 'viewing_active_thread' };
  }

  const lastCharAutoMs = parseIsoMs(
    params.autoTextState?.lastCharAutoTextAt?.[params.charId]
  );
  if (lastCharAutoMs > 0 && now - lastCharAutoMs < cfg.perCharacterCooldownMs) {
    return { allowed: false, reason: 'char_cooldown' };
  }

  const lastUserActivityMs = parseIsoMs(
    params.autoTextState?.lastCharUserActivityAt?.[params.charId]
  );
  const lastThreadMsgMs = getLatestThreadMessageMs(params.messages || []);
  const latestActivityMs = Math.max(lastUserActivityMs, lastThreadMsgMs);

  if (latestActivityMs > 0 && now - latestActivityMs < cfg.characterInactivityMs) {
    return { allowed: false, reason: 'recent_conversation' };
  }

  return { allowed: true };
}

export function pickEligibleAutoTextCharacter(params: {
  candidateIds: string[];
  activeTab?: string;
  activeDmCharId?: string | null;
  activePlanCharIds?: Set<string>;
  relations?: Record<string, { blockedByCharacter?: boolean; blockedByUser?: boolean }>;
  dms: Record<string, DirectMessage[]>;
  autoTextState?: AutoTextPersistedState;
  nowMs?: number;
  force?: boolean;
  rng?: () => number;
  config?: AutoTextConfig;
}): string | null {
  const eligible = params.candidateIds.filter((charId) =>
    evaluateCharacterAutoTextEligibility({
      charId,
      activeTab: params.activeTab,
      activeDmCharId: params.activeDmCharId,
      activePlanCharIds: params.activePlanCharIds,
      relation: params.relations?.[charId],
      messages: params.dms[charId] || [],
      autoTextState: params.autoTextState,
      nowMs: params.nowMs,
      force: params.force,
      config: params.config,
    }).allowed
  );

  if (eligible.length === 0) return null;

  // Prefer characters who haven't sent an Auto-Text most recently (reduces repeats!)
  const sorted = [...eligible].sort((a, b) => {
    const ta = parseIsoMs(params.autoTextState?.lastCharAutoTextAt?.[a]);
    const tb = parseIsoMs(params.autoTextState?.lastCharAutoTextAt?.[b]);
    return ta - tb;
  });

  // Pick from the least-recently-auto-texted tier for natural variety
  const oldestTs = parseIsoMs(params.autoTextState?.lastCharAutoTextAt?.[sorted[0]]);
  const leastRecentTier = sorted.filter(
    (id) => parseIsoMs(params.autoTextState?.lastCharAutoTextAt?.[id]) <= oldestTs + 60_000
  );
  const rng = params.rng || Math.random;
  return leastRecentTier[Math.floor(rng() * leastRecentTier.length)] || sorted[0];
}

export function recordUserDmActivityState(
  prev: AutoTextPersistedState | undefined,
  charId: string,
  isoTimestamp: string
): AutoTextPersistedState {
  return {
    ...(prev || {}),
    lastAnyUserDmAt: isoTimestamp,
    lastCharUserActivityAt: {
      ...(prev?.lastCharUserActivityAt || {}),
      [charId]: isoTimestamp,
    },
  };
}

export function recordAutoTextDeliveryState(
  prev: AutoTextPersistedState | undefined,
  charId: string,
  isoTimestamp: string
): AutoTextPersistedState {
  return {
    ...(prev || {}),
    lastGlobalAutoTextAt: isoTimestamp,
    lastCharAutoTextAt: {
      ...(prev?.lastCharAutoTextAt || {}),
      [charId]: isoTimestamp,
    },
  };
}

export function mergeAutoTextPersistedStates(
  a?: AutoTextPersistedState,
  b?: AutoTextPersistedState
): AutoTextPersistedState | undefined {
  if (!a && !b) return undefined;
  const maxIso = (x?: string, y?: string): string | undefined => {
    const mx = parseIsoMs(x);
    const my = parseIsoMs(y);
    if (mx === 0 && my === 0) return undefined;
    return mx >= my ? x : y;
  };
  const mergeMap = (
    m1: Record<string, string> = {},
    m2: Record<string, string> = {}
  ): Record<string, string> | undefined => {
    const keys = new Set([...Object.keys(m1), ...Object.keys(m2)]);
    if (keys.size === 0) return undefined;
    const out: Record<string, string> = {};
    for (const k of keys) {
      const winner = maxIso(m1[k], m2[k]);
      if (winner) out[k] = winner;
    }
    return out;
  };
  return {
    lastGlobalAutoTextAt: maxIso(a?.lastGlobalAutoTextAt, b?.lastGlobalAutoTextAt),
    lastAnyUserDmAt: maxIso(a?.lastAnyUserDmAt, b?.lastAnyUserDmAt),
    lastCharAutoTextAt: mergeMap(a?.lastCharAutoTextAt, b?.lastCharAutoTextAt),
    lastCharUserActivityAt: mergeMap(a?.lastCharUserActivityAt, b?.lastCharUserActivityAt),
  };
}

export function buildAutoTextHistoryPayload(
  messages: DirectMessage[] = [],
  windowSize: number = AUTO_TEXT_CONFIG.contextMessageWindow
): Array<{ sender: 'user' | 'character'; text: string; createdAt?: string }> {
  return messages.slice(-windowSize).map((m) => ({
    sender: m.senderId === 'user' ? 'user' : 'character',
    text: m.text,
    createdAt: m.createdAt,
  }));
}
