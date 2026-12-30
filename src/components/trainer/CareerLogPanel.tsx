import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ScrollText } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import type { CareerLogEntry } from '../../types/social';

interface CareerLogPanelProps {
  entries: CareerLogEntry[];
  rosterCharIds: string[];
  compact?: boolean;
}

const CATEGORY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All Categories' },
  { value: 'training', label: 'Training' },
  { value: 'race', label: 'Races' },
  { value: 'international', label: 'International' },
  { value: 'travel', label: 'Overseas Travel' },
  { value: 'recreation', label: 'Outings' },
  { value: 'shrine', label: 'Shrine' },
  { value: 'crane-game', label: 'Crane Game' },
  { value: 'lottery', label: 'Lottery' },
  { value: 'infirmary', label: 'Infirmary' },
  { value: 'injury', label: 'Injuries' },
  { value: 'event', label: 'Events' },
  { value: 'objective', label: 'Objectives' },
  { value: 'romance', label: 'Story Route' },
  { value: 'retirement', label: 'Retirement' },
  { value: 'gift', label: 'Gifts / Items' },
  { value: 'scout', label: 'Scouting' },
  { value: 'rest', label: 'Rest Days' },
];

const PAGE_SIZE = 20;

export const CareerLogPanel: React.FC<CareerLogPanelProps> = ({
  entries,
  rosterCharIds,
  compact = false,
}) => {
  const [charFilter, setCharFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (charFilter !== 'all' && entry.charId !== charFilter) return false;
      if (categoryFilter !== 'all') {
        if (categoryFilter === 'gift') {
          if (entry.category !== 'gift' && entry.category !== 'item') return false;
        } else if (entry.category !== categoryFilter) {
          return false;
        }
      }
      return true;
    });
  }, [entries, charFilter, categoryFilter]);

  const displayed = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - displayed.length);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside
      className={`rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] flex flex-col ${
        compact ? 'max-h-[420px]' : 'lg:sticky lg:top-4 max-h-[calc(100vh-110px)]'
      }`}
    >
      <div className="px-3.5 py-3 border-b border-[var(--x-border)] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ScrollText className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <h3 className="font-bold text-sm text-[var(--x-text)] truncate">Career Log</h3>
          </div>
          <span className="text-[11px] font-semibold text-[var(--x-muted)] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={charFilter}
            onChange={(e) => {
              setCharFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter career log by character"
            className="w-full rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] px-2 py-1.5 text-xs text-[var(--x-text)]"
          >
            <option value="all">All Characters</option>
            {rosterCharIds.map((id) => (
              <option key={id} value={id}>
                {getCharacterById(id)?.name || id}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter career log by category"
            className="w-full rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] px-2 py-1.5 text-xs text-[var(--x-text)]"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {displayed.length === 0 ? (
          <p className="text-xs text-[var(--x-muted)] text-center py-8 px-3">
            No Career Log entries match these filters yet. Ambient sprite taps stay separate from this log.
          </p>
        ) : (
          displayed.map((entry) => {
            const char = entry.charId ? getCharacterById(entry.charId) : undefined;
            const speakerLabel =
              entry.speaker === 'tazuna'
                ? 'Tazuna Hayakawa'
                : entry.speaker === 'trainer'
                  ? 'You'
                  : entry.speaker === 'system'
                    ? 'Tracen Record'
                    : char?.name || 'Trainee';
            const hasLongContent = (entry.expandedDialogue && entry.expandedDialogue.length > 0) || entry.text.length > 140 || Boolean(entry.detail);
            const isExpanded = Boolean(expandedIds[entry.id]);

            return (
              <article
                key={entry.id}
                className="rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] p-2.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--x-text)] truncate">{speakerLabel}</span>
                  <span className="text-[11px] text-[var(--x-muted)] tabular-nums shrink-0">
                    Day {entry.dayNumber} · {entry.category}
                  </span>
                </div>
                <p className="font-semibold text-[var(--x-text)] leading-snug">{entry.title}</p>
                <p className="text-[var(--x-muted)] leading-relaxed whitespace-pre-wrap">
                  {hasLongContent && !isExpanded && entry.text.length > 140
                    ? `${entry.text.slice(0, 140)}…`
                    : entry.text}
                </p>
                {isExpanded && entry.detail && (
                  <p className="text-[11px] text-[var(--x-muted)] pt-1 border-t border-[var(--x-border)]">
                    {entry.detail}
                  </p>
                )}
                {isExpanded && entry.expandedDialogue && (
                  <blockquote className="text-[11px] italic text-[var(--x-text)] pt-1 border-t border-[var(--x-border)]">
                    “{entry.expandedDialogue}”
                  </blockquote>
                )}
                {hasLongContent && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(entry.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline pt-0.5"
                  >
                    {isExpanded ? (
                      <>
                        Collapse <ChevronUp className="w-3 h-3" />
                      </>
                    ) : (
                      <>
                        Expand <ChevronDown className="w-3 h-3" />
                      </>
                    )}
                  </button>
                )}
              </article>
            );
          })
        )}

        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="w-full py-2 rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] hover:bg-[var(--x-surface)] text-xs font-semibold text-[var(--x-text)] tabular-nums"
          >
            Load More ({remaining} older)
          </button>
        )}
      </div>
    </aside>
  );
};
