import { useMemo, type ReactNode } from 'react';
import {
  CalendarHeart,
  CheckCheck,
  MessageSquare,
  Reply,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import type { NotificationItem, PortraitStyle } from '../types/social';
import { formatRelativeTime } from '../utils/format';
import { groupNotificationsForDisplay } from '../utils/memoryRecall';
import { CharacterAvatar } from './CharacterAvatar';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  getPortraitStyle: (charId: string) => PortraitStyle;
  onMarkAllRead: () => void;
  onSelectCharacter: (charId: string) => void;
  onOpenDm: (charId: string) => void;
  onSelectPost?: (postId: string) => void;
}

function renderWithMentions(text: string): ReactNode {
  const parts = (text || '').split(/(@[A-Za-z0-9_]+)/g);
  return parts.map((part, idx) =>
    /^@[A-Za-z0-9_]+$/.test(part) ? (
      <span key={idx} className="text-[#1D9BF0] font-semibold">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

function resolveActorName(
  actorId: string,
  npcAuthor?: NotificationItem['npcAuthor']
): string {
  if (actorId === 'npc') return npcAuthor?.name ?? 'Fan';
  return CHARACTER_BY_ID[actorId]?.name ?? 'Tracen';
}

function formatGroupedReplyHeadline(names: string[]): string {
  if (names.length === 0) return 'Someone replied to you';
  if (names.length === 1) return `${names[0]} replied to you`;
  if (names.length === 2) return `${names[0]} and ${names[1]} replied to you`;
  if (names.length === 3) return `${names[0]}, ${names[1]}, and ${names[2]} replied to you`;
  const others = names.length - 3;
  return `${names[0]}, ${names[1]}, ${names[2]} and ${others} ${
    others === 1 ? 'other' : 'others'
  } replied to you`;
}

export function NotificationsView({
  notifications,
  getPortraitStyle,
  onMarkAllRead,
  onSelectCharacter,
  onOpenDm,
  onSelectPost,
}: NotificationsViewProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;
  const entries = useMemo(() => groupNotificationsForDisplay(notifications), [notifications]);

  return (
    <div className="pb-8">
      <div className="px-4 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between text-[13px]">
        <span className="text-[#536471] dark:text-[#71767B]">
          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 min-h-[32px] font-semibold text-[#1D9BF0] hover:underline"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="px-6 py-16 text-center text-sm text-[#536471] dark:text-[#71767B]">
          No notifications yet.
        </div>
      ) : (
        <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
          {entries.map((entry) => {
            if (entry.kind === 'grouped_reply') {
              const actorNames = entry.actors.map((a) =>
                resolveActorName(a.actorId, a.npcAuthor)
              );
              const visibleAvatars = entry.actors.slice(0, 3);
              const extraCount = Math.max(0, entry.actors.length - 3);
              const latestActorName = resolveActorName(
                entry.latestActorId,
                entry.latestNpcAuthor
              );

              const handleOpen = () => {
                if (onSelectPost && entry.postId) {
                  onSelectPost(entry.postId);
                  return;
                }
                const firstRealChar = entry.actors.find(
                  (a) => a.actorId !== 'npc' && Boolean(CHARACTER_BY_ID[a.actorId])
                );
                if (firstRealChar) onSelectCharacter(firstRealChar.actorId);
              };

              return (
                <div
                  key={entry.id}
                  onClick={handleOpen}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpen();
                    }
                  }}
                  className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-[#F7F9F9] dark:hover:bg-[#0B0D10] ${
                    !entry.read ? 'bg-[#1D9BF0]/6' : ''
                  }`}
                >
                  <div className="w-7 flex justify-end pt-1 shrink-0 text-[#1D9BF0]">
                    <Reply className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    {/* Stacked Avatars + Overflow Counter */}
                    <div className="flex items-center -space-x-2">
                      {visibleAvatars.map((a, idx) => {
                        const charObj =
                          a.actorId !== 'npc' ? CHARACTER_BY_ID[a.actorId] : undefined;
                        return (
                          <div
                            key={`${a.actorId}-${idx}`}
                            className="rounded-full ring-2 ring-white dark:ring-black"
                          >
                            <CharacterAvatar
                              character={charObj}
                              npcAuthor={a.actorId === 'npc' ? a.npcAuthor : undefined}
                              portraitStyle={charObj ? getPortraitStyle(charObj.id) : 'racing'}
                              size="sm"
                            />
                          </div>
                        );
                      })}
                      {extraCount > 0 && (
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#EFF3F4] dark:bg-[#202327] ring-2 ring-white dark:ring-black text-[12px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] tabular-nums">
                          +{extraCount}
                        </span>
                      )}
                    </div>

                    {/* Headline */}
                    <div className="text-[14.5px] leading-snug text-[#0F1419] dark:text-[#E7E9EA]">
                      <span className="font-bold">
                        {formatGroupedReplyHeadline(actorNames)}
                      </span>
                      <span className="text-[#536471] dark:text-[#71767B] font-normal">
                        {typeof entry.dayNumber === 'number'
                          ? ` · Day ${entry.dayNumber}`
                          : ` · ${formatRelativeTime(entry.createdAt)}`}
                      </span>
                    </div>

                    {/* Latest Reply Preview */}
                    {entry.latestReplyContent && (
                      <p className="text-[13.5px] text-[#536471] dark:text-[#A1A9B2] leading-snug line-clamp-2 break-words">
                        <span className="font-semibold text-[#0F1419] dark:text-[#D6D9DB]">
                          {latestActorName}:
                        </span>{' '}
                        {renderWithMentions(entry.latestReplyContent)}
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            const n = entry.item;
            const isNpc = n.actorId === 'npc';
            const actor = isNpc ? undefined : CHARACTER_BY_ID[n.actorId];
            const actorName = resolveActorName(n.actorId, n.npcAuthor);

            if (n.type === 'follow' && actor) {
              const previewBio = actor.bio || actor.catchphrase;
              return (
                <div
                  key={n.id}
                  onClick={() => onSelectCharacter(actor.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCharacter(actor.id);
                    }
                  }}
                  className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-[#F7F9F9] dark:hover:bg-[#0B0D10] ${
                    !n.read ? 'bg-[#1D9BF0]/6' : ''
                  }`}
                >
                  <div className="w-7 flex justify-end pt-1 shrink-0 text-[#1D9BF0]">
                    <UserPlus className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <CharacterAvatar
                      character={actor}
                      portraitStyle={getPortraitStyle(actor.id)}
                      size="sm"
                    />
                    <div className="text-[14.5px] leading-snug text-[#0F1419] dark:text-[#E7E9EA]">
                      <span className="font-bold">{actor.name}</span>{' '}
                      <span className="font-semibold">
                        {n.text.includes('back')
                          ? 'is following you back'
                          : 'is now following you'}
                      </span>
                      <span className="text-[#536471] dark:text-[#71767B] font-normal">
                        {typeof n.dayNumber === 'number'
                          ? ` · Day ${n.dayNumber}`
                          : ` · ${formatRelativeTime(n.createdAt)}`}
                      </span>
                    </div>
                    {previewBio && (
                      <p className="text-[13.5px] text-[#536471] dark:text-[#A1A9B2] leading-snug line-clamp-2 break-words">
                        {previewBio}
                      </p>
                    )}
                    <div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDm(actor.id);
                        }}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#EFF3F4] dark:bg-[#202327] hover:bg-[#E2E8EB] dark:hover:bg-[#2B3036] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] transition-colors"
                      >
                        Message
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            const iconEl =
              n.type === 'dm' ? (
                <MessageSquare className="w-4 h-4 text-[#1D9BF0]" />
              ) : n.type === 'activity' ? (
                <CalendarHeart className="w-4 h-4 text-amber-400" />
              ) : n.type === 'event' ? (
                <Sparkles className="w-4 h-4 text-sky-400" />
              ) : (
                <Reply className="w-4 h-4 text-[#1D9BF0]" />
              );

            const handleSingleClick = () => {
              if (n.postId && onSelectPost) {
                onSelectPost(n.postId);
                return;
              }
              if (!actor) return;
              if (n.type === 'dm' || n.text.includes('message')) {
                onOpenDm(actor.id);
              } else {
                onSelectCharacter(actor.id);
              }
            };

            return (
              <div
                key={n.id}
                onClick={handleSingleClick}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSingleClick();
                  }
                }}
                className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-[#F7F9F9] dark:hover:bg-[#0B0D10] ${
                  !n.read ? 'bg-[#1D9BF0]/6' : ''
                }`}
              >
                <div className="w-7 flex justify-end pt-1 shrink-0">{iconEl}</div>
                <CharacterAvatar
                  character={actor}
                  npcAuthor={isNpc ? n.npcAuthor : undefined}
                  portraitStyle={actor ? getPortraitStyle(actor.id) : 'racing'}
                  size="sm"
                />
                <div className="min-w-0 flex-1 text-[14px]">
                  <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                    {actorName}
                  </span>{' '}
                  <span className="text-[#0F1419] dark:text-[#D6D9DB]">{n.text}</span>
                  <div className="mt-0.5 text-[12px] text-[#536471] dark:text-[#71767B]">
                    {typeof n.dayNumber === 'number'
                      ? `Day ${n.dayNumber} · ${formatRelativeTime(n.createdAt)}`
                      : formatRelativeTime(n.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
