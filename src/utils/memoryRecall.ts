import type { NotificationItem } from '../types/social';
import { getZonedClockSnapshot, isValidTimezone } from './realTimeClock.js';

export interface SimpleThreadMessage {
  sender: string;
  text: string;
  mood?: string;
  createdAt?: string;
}

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const TEN_HOURS_MS = 10 * 60 * 60 * 1000;

export function formatTimeGapLabel(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalMinutes = Math.round(safeMs / 60_000);
  if (totalMinutes < 60) {
    return `${Math.max(1, totalMinutes)} minute${totalMinutes === 1 ? '' : 's'}`;
  }
  const totalHours = Math.round(safeMs / 3_600_000);
  if (totalHours < 36) {
    return `${totalHours} hour${totalHours === 1 ? '' : 's'}`;
  }
  const days = Math.round(safeMs / 86_400_000);
  return `${days} day${days === 1 ? '' : 's'}`;
}

export function formatLocalTimestampShort(iso: string, timezone?: string): string | null {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  const tz = timezone && isValidTimezone(timezone) ? timezone : 'UTC';
  const snap = getZonedClockSnapshot(new Date(ms), tz);
  return `${snap.weekday.slice(0, 3)} ${snap.formattedTime}`;
}

function getDateKeySafe(iso: string, timezone?: string): string | null {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  const tz = timezone && isValidTimezone(timezone) ? timezone : 'UTC';
  return getZonedClockSnapshot(new Date(ms), tz).dateKey;
}

function calendarDayDiff(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split('-').map(Number);
  const [ty, tm, td] = toDateKey.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 0;
  const fMs = Date.UTC(fy, fm - 1, fd);
  const tMs = Date.UTC(ty, tm - 1, td);
  return Math.round((tMs - fMs) / 86_400_000);
}

/**
 * Builds an explicit real-time temporal continuity directive based on how much
 * wall-clock time has elapsed since the previous message in the conversation.
 * Prevents stale "go to sleep!" or "you haven't eaten!" reminders after 6–10+ hours or overnight.
 */
export function buildTemporalContinuityDirective(params: {
  messages: SimpleThreadMessage[] | undefined;
  now?: Date;
  userTimezone?: string;
  isUserSender?: (m: SimpleThreadMessage) => boolean;
}): string {
  const list = Array.isArray(params.messages) ? params.messages : [];
  if (list.length === 0) return '';

  const now = params.now || new Date();
  const nowMs = now.getTime();
  const tz = params.userTimezone && isValidTimezone(params.userTimezone) ? params.userTimezone : 'UTC';
  const nowSnap = getZonedClockSnapshot(now, tz);
  const checkIsUser = params.isUserSender || ((m: SimpleThreadMessage) => m.sender === 'user');

  // Find the most recent message BEFORE the brand-new message being replied to
  // (ignoring messages timestamped within the last 2 minutes if they are the just-sent user turn).
  let prevMsg: SimpleThreadMessage | undefined;
  let prevMs = NaN;
  for (let i = list.length - 1; i >= 0; i--) {
    const candidate = list[i];
    if (!candidate?.createdAt) continue;
    const ms = Date.parse(candidate.createdAt);
    if (!Number.isFinite(ms)) continue;
    if (i === list.length - 1 && checkIsUser(candidate) && nowMs - ms < 120_000) {
      continue;
    }
    prevMsg = candidate;
    prevMs = ms;
    break;
  }

  if (!prevMsg || !Number.isFinite(prevMs) || prevMs >= nowMs) {
    return '';
  }

  const gapMs = nowMs - prevMs;
  const prevSnap = getZonedClockSnapshot(new Date(prevMs), tz);
  const dayDiff = calendarDayDiff(prevSnap.dateKey, nowSnap.dateKey);

  if (gapMs < TWO_HOURS_MS && dayDiff === 0) {
    return '';
  }

  const gapLabel = formatTimeGapLabel(gapMs);
  const prevDesc = `${prevSnap.weekday.slice(0, 3)}, ${prevSnap.formattedTime} (${prevSnap.timeOfDay})`;
  const nowDesc = `${nowSnap.weekday.slice(0, 3)}, ${nowSnap.formattedTime} (${nowSnap.timeOfDay})`;

  if (gapMs >= TEN_HOURS_MS || dayDiff >= 1) {
    const dayNote =
      dayDiff === 1
        ? 'It is the NEXT DAY.'
        : dayDiff > 1
          ? `${dayDiff} calendar days have passed.`
          : 'Many hours have passed.';
    return [
      `[REAL-TIME ELAPSED GAP — VERY IMPORTANT]`,
      `- ${gapLabel} have passed since the previous message (${prevDesc} -> now ${nowDesc}). ${dayNote}`,
      `- Because real time moved forward, DO NOT act like the earlier conversation happened seconds ago.`,
      `- If the previous message mentioned going to sleep, being tired late at night, or not having eaten yet, assume they already slept, woke up, and/or ate during those ${gapLabel} — do NOT tell them to go to sleep or scold them about not eating unless they explicitly say they STILL haven't right now!`,
      `- Match your greeting and energy naturally to the CURRENT time of day (${nowSnap.timeOfDay}, ${nowSnap.formattedTime}).`,
    ].join('\n');
  }

  if (gapMs >= SIX_HOURS_MS) {
    return [
      `[REAL-TIME ELAPSED GAP]`,
      `- ${gapLabel} have passed since the previous message (${prevDesc} -> now ${nowDesc}).`,
      `- Treat earlier immediate physical states (e.g. being hungry, about to eat, getting sleepy, heading to bed) as past context — do NOT repeat stale "go to sleep" or "go eat" reminders from ${gapLabel} ago unless the user brings it up again.`,
      `- Match the current time of day naturally (${nowSnap.timeOfDay}, ${nowSnap.formattedTime}).`,
    ].join('\n');
  }

  return [
    `[REAL-TIME ELAPSED GAP]`,
    `- About ${gapLabel} have passed since the previous message (${prevDesc} -> now ${nowDesc}). Keep your tone natural for the current time of day (${nowSnap.timeOfDay}).`,
  ].join('\n');
}

const ALWAYS_SALIENT_TOPICS_RE =
  /\b(creator|sahnenmann|developer-san|readme|readme\.md|easter\s*egg|secret\s*developer|screenshot|project|code|github|build|first\s*message|promise)\b/i;

const STOP_WORDS = new Set([
  'that', 'this', 'with', 'from', 'have', 'just', 'like', 'what', 'when', 'where',
  'your', 'youre', 'you', 'they', 'them', 'then', 'about', 'would', 'could', 'should',
  'there', 'their', 'here', 'been', 'were', 'really', 'gonna', 'wanna', 'still', 'right',
  'know', 'think', 'look', 'looking', 'already', 'before', 'again', 'never', 'always',
  'telling', 'told', 'said', 'saying', 'messing', 'didn', 'didnt', 'remember',
]);

function extractSearchKeywords(input: string): string[] {
  const words = (input || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}._-]+/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return Array.from(new Set(words)).slice(0, 14);
}

/**
 * Selects a context window combining recent messages + salient earlier messages
 * (keyword matches, creator/README continuity anchors, and opening thread context)
 * so characters remember facts discussed dozens or hundreds of messages ago.
 */
export function selectSalientThreadMessages<T extends SimpleThreadMessage>(
  messages: T[] | undefined,
  currentInput: string = '',
  options?: {
    recentLimit?: number;
    recallLimit?: number;
    includeOpeningAnchor?: boolean;
  }
): {
  recalledEarlier: T[];
  recent: T[];
} {
  const list = Array.isArray(messages) ? messages : [];
  const recentLimit = options?.recentLimit ?? 26;
  const recallLimit = options?.recallLimit ?? 8;
  const includeOpeningAnchor = options?.includeOpeningAnchor ?? true;

  if (list.length <= recentLimit) {
    return { recalledEarlier: [], recent: list };
  }

  const splitIdx = list.length - recentLimit;
  const older = list.slice(0, splitIdx);
  const recent = list.slice(splitIdx);
  const keywords = extractSearchKeywords(currentInput);

  const scored: Array<{ idx: number; msg: T; score: number }> = [];
  for (let i = 0; i < older.length; i++) {
    const m = older[i];
    const txt = (m.text || '').toLowerCase();
    if (!txt) continue;

    let score = 0;
    if (includeOpeningAnchor && i < 2) {
      score += 2;
    }
    if (ALWAYS_SALIENT_TOPICS_RE.test(txt)) {
      score += 5;
    }
    for (const kw of keywords) {
      if (txt.includes(kw)) {
        score += 4;
      }
    }
    if (score > 0) {
      scored.push({ idx: i, msg: m, score });
    }
  }

  if (scored.length === 0) {
    return { recalledEarlier: [], recent };
  }

  // Keep highest-scoring items up to recallLimit, then restore chronological order
  const chosenIndices = new Set(
    scored
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : b.idx - a.idx))
      .slice(0, recallLimit)
      .map((item) => item.idx)
  );

  const recalledEarlier = older.filter((_, idx) => chosenIndices.has(idx));
  return { recalledEarlier, recent };
}

/**
 * Formats salient earlier turns + recent turns cleanly for Gemini prompts,
 * optionally annotating real local timestamps and inserting time-gap dividers
 * whenever 2+ hours or a calendar day passes.
 */
export function formatThreadHistoryForPrompt<T extends SimpleThreadMessage>(params: {
  messages: T[] | undefined;
  currentInput?: string;
  speakerLabel: (m: T) => string;
  recentLimit?: number;
  recallLimit?: number;
  now?: Date;
  userTimezone?: string;
}): string {
  const { recalledEarlier, recent } = selectSalientThreadMessages(
    params.messages,
    params.currentInput || '',
    {
      recentLimit: params.recentLimit ?? 26,
      recallLimit: params.recallLimit ?? 8,
    }
  );
  if (recent.length === 0 && recalledEarlier.length === 0) {
    return '(first message)';
  }

  const formatLine = (m: T) => {
    if (m.createdAt && params.userTimezone) {
      const stamp = formatLocalTimestampShort(m.createdAt, params.userTimezone);
      if (stamp) return `[${stamp}] ${params.speakerLabel(m)}: ${m.text}`;
    }
    return `${params.speakerLabel(m)}: ${m.text}`;
  };

  const formatRecentWithGaps = (list: T[]): string => {
    const out: string[] = [];
    for (let i = 0; i < list.length; i++) {
      const curr = list[i];
      if (i > 0 && curr.createdAt && list[i - 1].createdAt) {
        const prevMs = Date.parse(list[i - 1].createdAt!);
        const currMs = Date.parse(curr.createdAt);
        if (Number.isFinite(prevMs) && Number.isFinite(currMs) && currMs > prevMs) {
          const gapMs = currMs - prevMs;
          const prevDay = getDateKeySafe(list[i - 1].createdAt!, params.userTimezone);
          const currDay = getDateKeySafe(curr.createdAt, params.userTimezone);
          const dayDiff = prevDay && currDay ? calendarDayDiff(prevDay, currDay) : 0;
          if (gapMs >= TWO_HOURS_MS || dayDiff >= 1) {
            const tz =
              params.userTimezone && isValidTimezone(params.userTimezone)
                ? params.userTimezone
                : 'UTC';
            const currSnap = getZonedClockSnapshot(new Date(currMs), tz);
            const dayTag = dayDiff === 1 ? 'next day · ' : dayDiff > 1 ? `${dayDiff} days later · ` : '';
            out.push(`--- ${formatTimeGapLabel(gapMs)} later (${dayTag}${currSnap.timeOfDay}) ---`);
          }
        }
      }
      out.push(formatLine(curr));
    }

    // If `now` is provided and the last message is already 2+ hours old (or previous day),
    // add a trailing divider so the model sees that real time has passed before this turn.
    if (params.now && list.length > 0) {
      const last = list[list.length - 1];
      if (last.createdAt) {
        const lastMs = Date.parse(last.createdAt);
        const nowMs = params.now.getTime();
        if (Number.isFinite(lastMs) && nowMs > lastMs) {
          const gapMs = nowMs - lastMs;
          const prevDay = getDateKeySafe(last.createdAt, params.userTimezone);
          const nowIso = params.now.toISOString();
          const nowDay = getDateKeySafe(nowIso, params.userTimezone);
          const dayDiff = prevDay && nowDay ? calendarDayDiff(prevDay, nowDay) : 0;
          if (gapMs >= TWO_HOURS_MS || dayDiff >= 1) {
            const tz =
              params.userTimezone && isValidTimezone(params.userTimezone)
                ? params.userTimezone
                : 'UTC';
            const nowSnap = getZonedClockSnapshot(params.now, tz);
            const dayTag = dayDiff === 1 ? 'next day · ' : dayDiff > 1 ? `${dayDiff} days later · ` : '';
            out.push(`--- ${formatTimeGapLabel(gapMs)} later — NOW (${dayTag}${nowSnap.timeOfDay}, ${nowSnap.formattedTime}) ---`);
          }
        }
      }
    }
    return out.join('\n');
  };

  const sections: string[] = [];
  if (recalledEarlier.length > 0) {
    sections.push(
      '[EARLIER MEMORABLE MESSAGES FROM THIS CONVERSATION]:\n' +
        recalledEarlier.map(formatLine).join('\n')
    );
  }
  if (recent.length > 0) {
    sections.push(
      (recalledEarlier.length > 0 ? '[RECENT MESSAGES]:\n' : '') +
        formatRecentWithGaps(recent)
    );
  }
  return sections.join('\n\n');
}

/**
 * Automatically captures concise continuity memories when the verified creator
 * shares README/easter-egg/project screenshots or clarifies creator proof so
 * future DMs, Plans, Events, and Group Chats remember them reliably.
 */
export function deriveVerifiedCreatorContinuityMemory(params: {
  isVerifiedCreator: boolean;
  userMessage: string;
  attachedImageCount: number;
  existingMemories?: string[];
  charId: string;
}): string | undefined {
  if (!params.isVerifiedCreator) return undefined;
  const text = (params.userMessage || '').trim();
  const memoriesText = (params.existingMemories || []).join(' ').toLowerCase();

  const mentionsReadme = /\b(readme|readme\.md|secret\s*developer|easter\s*egg)\b/i.test(text);
  if (mentionsReadme && !memoriesText.includes('readme')) {
    return params.charId === 'ikuno-dictus'
      ? 'Developer-san reminded me that I am featured in README.md with the Secret Developer Easter Egg.'
      : '@sahnenmann showed/told me about appearing in README.md and the UmaX project easter eggs.';
  }

  const mentionsScreenshotOrDevWork =
    params.attachedImageCount > 0 &&
    /\b(screenshot|code|repo|readme|dev|project|umax|build|proof|feature|update|editor)\b/i.test(text);
  if (mentionsScreenshotOrDevWork && !memoriesText.includes('development screenshot')) {
    return params.charId === 'ikuno-dictus'
      ? 'Developer-san sent me development screenshots and proof of UmaX project updates.'
      : '@sahnenmann sent me development screenshots showing UmaX project work.';
  }

  return undefined;
}

export type DisplayNotificationEntry =
  | {
      kind: 'grouped_reply';
      id: string;
      postId: string;
      dayNumber?: number;
      createdAt: string;
      read: boolean;
      actors: Array<{ actorId: string; npcAuthor?: NotificationItem['npcAuthor'] }>;
      latestActorId: string;
      latestNpcAuthor?: NotificationItem['npcAuthor'];
      latestReplyContent: string;
      sourceIds: string[];
    }
  | {
      kind: 'single';
      item: NotificationItem;
    };

/**
 * Groups reply notifications targeting the same postId into compact stacked-avatar rows
 * (preserving chronological newest-first position) while keeping follow, DM, activity,
 * and ungrouped notifications crisp and actionable.
 */
export function groupNotificationsForDisplay(
  notifications: NotificationItem[]
): DisplayNotificationEntry[] {
  const result: DisplayNotificationEntry[] = [];
  const replyGroupByPostKey = new Map<
    string,
    Extract<DisplayNotificationEntry, { kind: 'grouped_reply' }>
  >();

  for (const n of notifications) {
    if (n.type === 'reply' && n.postId) {
      const key = n.postId;
      let group = replyGroupByPostKey.get(key);
      const replyPreview = (n.replyContent || n.text || '')
        .replace(/^replied to (?:your post|you):\s*/i, '')
        .replace(/^["“]|["”]$/g, '')
        .trim();

      if (!group) {
        group = {
          kind: 'grouped_reply',
          id: `grp-${n.postId}-${n.id}`,
          postId: n.postId,
          dayNumber: n.dayNumber,
          createdAt: n.createdAt,
          read: n.read,
          actors: [{ actorId: n.actorId, npcAuthor: n.npcAuthor }],
          latestActorId: n.actorId,
          latestNpcAuthor: n.npcAuthor,
          latestReplyContent: replyPreview,
          sourceIds: [n.id],
        };
        replyGroupByPostKey.set(key, group);
        result.push(group);
      } else {
        const alreadyInActors = group.actors.some(
          (a) =>
            a.actorId === n.actorId &&
            (a.actorId !== 'npc' || a.npcAuthor?.handle === n.npcAuthor?.handle)
        );
        if (!alreadyInActors) {
          group.actors.push({ actorId: n.actorId, npcAuthor: n.npcAuthor });
        }
        group.sourceIds.push(n.id);
        if (!n.read) group.read = false;
        if (!group.dayNumber && n.dayNumber) group.dayNumber = n.dayNumber;
      }
      continue;
    }

    result.push({ kind: 'single', item: n });
  }

  return result;
}
