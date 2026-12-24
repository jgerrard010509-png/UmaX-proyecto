import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  EMOJI_CATEGORIES,
  loadRecentEmojis,
  recordRecentEmoji,
  searchEmojiCatalog,
  type EmojiCategoryId,
} from '../data/emojiCatalog';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  anchorClassName?: string;
}

export function EmojiPicker({ onSelect, onClose, anchorClassName }: EmojiPickerProps) {
  const [category, setCategory] = useState<EmojiCategoryId>('smileys');
  const [query, setQuery] = useState('');
  const [recents, setRecents] = useState<string[]>(() => loadRecentEmojis());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    searchInputRef.current?.focus();
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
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
  }, [onClose]);

  const items = useMemo(() => {
    if (query.trim()) {
      return searchEmojiCatalog(query);
    }
    if (category === 'recent') {
      return recents.map((emoji) => ({
        emoji,
        name: emoji,
        category: 'smileys' as const,
        keywords: [],
      }));
    }
    return searchEmojiCatalog('', category);
  }, [query, category, recents]);

  const handlePick = (emoji: string) => {
    const next = recordRecentEmoji(emoji);
    setRecents(next);
    onSelect(emoji);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label="Emoji picker"
      className={
        anchorClassName ||
        'absolute bottom-full left-2 mb-2 z-[65] w-[300px] sm:w-[336px] max-w-[calc(100vw-24px)] rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336] bg-white dark:bg-[#121417] shadow-2xl overflow-hidden flex flex-col'
      }
    >
      {/* Search bar */}
      <div className="p-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-[#536471] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search emoji (e.g. wilted rose, sleep, Bulgaria)..."
            aria-label="Search emojis"
            className="w-full pl-8 pr-7 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[12.5px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear emoji search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#536471] hover:text-[#0F1419] dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close emoji picker"
          className="p-1.5 rounded-full text-[#536471] hover:bg-[#EFF3F4] dark:hover:bg-[#202327] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Category Tabs */}
      {!query.trim() && (
        <div
          role="tablist"
          aria-label="Emoji categories"
          className="flex items-center gap-0.5 px-1.5 py-1 border-b border-[#EFF3F4] dark:border-[#2F3336] overflow-x-auto no-scrollbar"
        >
          {EMOJI_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={cat.label}
                title={cat.label}
                onClick={() => setCategory(cat.id)}
                className={`px-2 py-1 rounded-lg text-[15px] transition-colors shrink-0 ${
                  active
                    ? 'bg-[#1D9BF0]/15 ring-1 ring-[#1D9BF0]/40'
                    : 'hover:bg-[#EFF3F4] dark:hover:bg-[#202327]'
                }`}
              >
                {cat.icon}
              </button>
            );
          })}
        </div>
      )}

      {/* Emoji Grid */}
      <div className="h-[220px] overflow-y-auto custom-scrollbar p-2">
        {items.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center text-[12px] text-[#536471] dark:text-[#71767B] px-4">
            {category === 'recent' && !query.trim()
              ? 'Emojis you pick will appear here for quick access.'
              : `No emojis found for "${query.trim()}".`}
          </div>
        ) : (
          <div className="grid grid-cols-7 sm:grid-cols-8 gap-0.5">
            {items.map((item, idx) => (
              <button
                key={`${item.emoji}-${item.name}-${idx}`}
                type="button"
                onClick={() => handlePick(item.emoji)}
                title={item.name}
                aria-label={item.name}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-[20px] leading-none hover:bg-[#EFF3F4] dark:hover:bg-[#202327] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] transition-transform active:scale-90"
              >
                {item.emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
