import type { NotificationItem } from '../types/social';

export interface SimpleThreadMessage {
  sender: string;
  text: string;
  mood?: string;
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
 * Formats salient earlier turns + recent turns cleanly for Gemini prompts.
 */
export function formatThreadHistoryForPrompt<T extends SimpleThreadMessage>(params: {
  messages: T[] | undefined;
  currentInput?: string;
  speakerLabel: (m: T) => string;
  recentLimit?: number;
  recallLimit?: number;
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
  const sections: string[] = [];
  if (recalledEarlier.length > 0) {
    sections.push(
      '[EARLIER MEMORABLE MESSAGES FROM THIS CONVERSATION]:\n' +
        recalledEarlier.map((m) => `${params.speakerLabel(m)}: ${m.text}`).join('\n')
    );
  }
  if (recent.length > 0) {
    sections.push(
      (recalledEarlier.length > 0 ? '[RECENT MESSAGES]:\n' : '') +
        recent.map((m) => `${params.speakerLabel(m)}: ${m.text}`).join('\n')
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
