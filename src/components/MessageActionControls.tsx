import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Reply, SmilePlus } from 'lucide-react';
import { EMOJI_QUICK_REACTIONS } from '../data/emojiCatalog';
import type { MessageReaction } from '../types/social';
import { groupReactionsByEmoji } from '../utils/messageReactions';

interface MessageOptionsMenuProps {
  isUser: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onReply: () => void;
  onReact: (emoji: string) => void;
  onOpenFullEmojiPicker?: () => void;
  userReactionEmoji?: string;
}

/**
 * Viewport-safe message options menu (Reply + Emoji Reactions).
 * Portaled into document.body with measured fixed coordinates so parent
 * CSS transforms/animations (e.g. animate-post-reveal) and overflow-hidden
 * scroll regions can NEVER trap, offset, or clip the menu.
 */
export function MessageOptionsMenu({
  isUser,
  open,
  onToggle,
  onClose,
  onReply,
  onReact,
  onOpenFullEmojiPicker,
  userReactionEmoji,
}: MessageOptionsMenuProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number; ready: boolean }>({
    top: 0,
    left: 0,
    ready: false,
  });

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vv = window.visualViewport;
    const vw = vv?.width ?? window.innerWidth;
    const vh = vv?.height ?? window.innerHeight;
    const offsetTop = vv?.offsetTop ?? 0;
    const offsetLeft = vv?.offsetLeft ?? 0;
    // Close cleanly if the trigger button scrolled completely outside the visible viewport
    if (rect.bottom < offsetTop || rect.top > offsetTop + vh) {
      onClose();
      return;
    }
    const menuEl = menuRef.current;
    const menuW = Math.min(276, Math.max(216, vw - 24));
    const menuH = menuEl?.offsetHeight || 104;
    // Prefer placing above the trigger button; flip below if near the top header
    const openAbove = rect.top - offsetTop > menuH + 64 || offsetTop + vh - rect.bottom < menuH + 24;
    const top = openAbove
      ? Math.max(offsetTop + 12, rect.top - menuH - 8)
      : Math.min(offsetTop + vh - menuH - 12, rect.bottom + 8);
    // Anchor right edge for user messages and left edge for character messages, then clamp inside viewport
    const desiredLeft = isUser ? rect.right - menuW : rect.left;
    const left = Math.max(offsetLeft + 12, Math.min(offsetLeft + vw - menuW - 12, desiredLeft));
    setCoords({ top, left, ready: true });
  }, [isUser, onClose]);

  useLayoutEffect(() => {
    if (!open) {
      setCoords((c) => (c.ready ? { ...c, ready: false } : c));
      return;
    }
    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.visualViewport?.addEventListener('resize', updatePosition);
    window.visualViewport?.addEventListener('scroll', updatePosition);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.visualViewport?.removeEventListener('resize', updatePosition);
      window.visualViewport?.removeEventListener('scroll', updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, onClose]);

  const menuPortal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              visibility: coords.ready ? 'visible' : 'hidden',
            }}
            className="fixed z-[120] w-[276px] max-w-[calc(100vw-24px)] rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336] bg-white dark:bg-[#16181C] shadow-2xl p-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-0.5 flex-wrap px-0.5 pb-1.5 mb-1 border-b border-[#EFF3F4] dark:border-[#2F3336]">
              {EMOJI_QUICK_REACTIONS.map((emoji) => {
                const active = userReactionEmoji === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    role="menuitem"
                    aria-label={`React with ${emoji}`}
                    onClick={() => {
                      onReact(emoji);
                      onClose();
                    }}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[16px] hover:bg-[#EFF3F4] dark:hover:bg-[#24272B] transition-transform active:scale-90 shrink-0 ${
                      active ? 'bg-[#1D9BF0]/15 ring-1 ring-[#1D9BF0]' : ''
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
              {onOpenFullEmojiPicker && (
                <button
                  type="button"
                  role="menuitem"
                  aria-label="More reaction emojis"
                  title="More emojis"
                  onClick={() => {
                    onClose();
                    onOpenFullEmojiPicker();
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#24272B] shrink-0"
                >
                  <SmilePlus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onReply();
                onClose();
              }}
              className="w-full px-2.5 py-1.5 rounded-xl flex items-center gap-2 text-[13px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#24272B] transition-colors"
            >
              <Reply className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
              <span>Reply</span>
            </button>
          </div>,
          document.body
        )
      : null;

  return (
    <div
      className={`relative shrink-0 self-center transition-opacity ${
        open
          ? 'opacity-100'
          : 'opacity-100 sm:opacity-0 sm:group-hover/msg:opacity-100 sm:focus-within:opacity-100'
      }`}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label="Message options"
        aria-haspopup="menu"
        aria-expanded={open}
        className="w-7 h-7 rounded-full flex items-center justify-center text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#202327] hover:text-[#0F1419] dark:hover:text-[#E7E9EA] transition-colors"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {menuPortal}
    </div>
  );
}

interface MessageReactionPillsProps {
  reactions?: MessageReaction[];
  isUser: boolean;
  onToggleUserReaction: (emoji: string) => void;
  resolveActorLabel: (actorId: string, actorName?: string) => string;
}

export function MessageReactionPills({
  reactions,
  isUser,
  onToggleUserReaction,
  resolveActorLabel,
}: MessageReactionPillsProps) {
  const groups = groupReactionsByEmoji(reactions);
  if (groups.length === 0) return null;

  return (
    <div
      className={`flex items-center gap-1 flex-wrap max-w-full mt-0.5 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {groups.map((g) => {
        const who = g.actors.map((a) => resolveActorLabel(a.actorId, a.actorName)).join(', ');
        return (
          <button
            key={g.emoji}
            type="button"
            onClick={() => onToggleUserReaction(g.emoji)}
            title={`Reacted by ${who}${g.hasUser ? ' (click to remove yours)' : ' (click to react)'}`}
            aria-label={`${g.emoji} reaction by ${who}`}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11.5px] leading-tight border transition-colors shrink-0 ${
              g.hasUser
                ? 'border-[#1D9BF0]/50 bg-[#1D9BF0]/12 text-[#0F1419] dark:text-white'
                : 'border-[#CFD9DE] dark:border-[#2F3336] bg-white dark:bg-[#16181C] text-[#536471] dark:text-[#A1A9B2] hover:bg-[#EFF3F4] dark:hover:bg-[#202327]'
            }`}
          >
            <span>{g.emoji}</span>
            {g.count > 1 && <span className="text-[10.5px] font-bold tabular-nums">{g.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
