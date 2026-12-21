import { CheckCheck } from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import type { NotificationItem, PortraitStyle } from '../types/social';
import { formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  getPortraitStyle: (charId: string) => PortraitStyle;
  onMarkAllRead: () => void;
  onSelectCharacter: (charId: string) => void;
  onOpenDm: (charId: string) => void;
}

export function NotificationsView({
  notifications,
  getPortraitStyle,
  onMarkAllRead,
  onSelectCharacter,
  onOpenDm,
}: NotificationsViewProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="pb-20 lg:pb-8">
      <div className="px-4 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between text-[13px]">
        <span className="text-[#536471] dark:text-[#71767B]">
          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 font-semibold text-[#1D9BF0] hover:underline"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="px-6 py-16 text-center text-sm text-[#536471] dark:text-[#71767B]">
          No notifications yet.
        </div>
      ) : (
        <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
          {notifications.map((n) => {
            const isNpc = n.actorId === 'npc';
            const actor = isNpc ? undefined : CHARACTER_BY_ID[n.actorId];
            const actorName = isNpc ? n.npcAuthor?.name ?? 'Fan' : actor?.name ?? 'Tracen';
            return (
              <div
                key={n.id}
                onClick={() => {
                  if (!actor) return;
                  if (n.text.includes('message')) onOpenDm(actor.id);
                  else onSelectCharacter(actor.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && actor) onSelectCharacter(actor.id);
                }}
                className={`px-4 py-3 flex items-start gap-3 transition-colors hover:bg-[#F7F9F9] dark:hover:bg-[#080808] ${
                  !n.read ? 'bg-[#1D9BF0]/5' : ''
                }`}
              >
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
                    {formatRelativeTime(n.createdAt)}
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
