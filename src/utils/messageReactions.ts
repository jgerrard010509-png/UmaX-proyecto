import type { MessageReaction } from '../types/social.js';

/**
 * Pure immutable helpers for toggling, replacing, or removing emoji reactions
 * attached to a DM or group chat message without modifying message text.
 */
export function toggleUserReaction(
  existing: MessageReaction[] | undefined,
  emoji: string,
  actorId = 'user',
  actorName?: string,
  nowIso: string = new Date().toISOString()
): MessageReaction[] {
  const cleanEmoji = String(emoji || '').trim();
  const list = Array.isArray(existing) ? existing : [];
  if (!cleanEmoji) return list;

  const prev = list.find((r) => r.actorId === actorId);
  // Tapping the same reaction removes it
  if (prev && prev.emoji === cleanEmoji) {
    return list.filter((r) => r.actorId !== actorId);
  }
  // Changing reaction replaces the actor's previous reaction
  const withoutActor = list.filter((r) => r.actorId !== actorId);
  return [
    ...withoutActor,
    {
      emoji: cleanEmoji,
      actorId,
      ...(actorName ? { actorName } : {}),
      createdAt: nowIso,
    },
  ];
}

export function applyCharacterReaction(
  existing: MessageReaction[] | undefined,
  charId: string,
  emoji: string,
  actorName?: string,
  nowIso: string = new Date().toISOString()
): MessageReaction[] {
  const cleanEmoji = String(emoji || '').trim();
  const list = Array.isArray(existing) ? existing : [];
  if (!cleanEmoji || !charId) return list;
  const withoutActor = list.filter((r) => r.actorId !== charId);
  return [
    ...withoutActor,
    {
      emoji: cleanEmoji,
      actorId: charId,
      ...(actorName ? { actorName } : {}),
      createdAt: nowIso,
    },
  ];
}

export function groupReactionsByEmoji(
  reactions: MessageReaction[] | undefined
): Array<{ emoji: string; count: number; actors: MessageReaction[]; hasUser: boolean }> {
  const list = Array.isArray(reactions) ? reactions : [];
  const map = new Map<string, MessageReaction[]>();
  for (const r of list) {
    if (!r || !r.emoji) continue;
    const arr = map.get(r.emoji) || [];
    arr.push(r);
    map.set(r.emoji, arr);
  }
  return Array.from(map.entries()).map(([emoji, actors]) => ({
    emoji,
    count: actors.length,
    actors,
    hasUser: actors.some((a) => a.actorId === 'user'),
  }));
}
