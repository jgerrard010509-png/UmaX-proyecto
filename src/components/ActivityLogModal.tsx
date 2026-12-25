import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import { formatBondDelta } from '../data/initialWorld';
import type { ActivityLogItem, PortraitStyle } from '../types/social';
import { formatCompactCount, formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

interface ActivityLogModalProps {
  activityLog: ActivityLogItem[];
  getPortraitStyle: (charId: string) => PortraitStyle;
  onSelectCharacter: (charId: string) => void;
  onClose: () => void;
}

type LogFilter = 'all' | 'post' | 'story' | 'dm' | 'plan' | 'event';

const FILTER_TABS: Array<{ id: LogFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'post', label: 'Posts' },
  { id: 'story', label: 'Stories' },
  { id: 'dm', label: 'DMs' },
  { id: 'plan', label: 'Plans' },
  { id: 'event', label: 'Events' },
];

export function ActivityLogModal({
  activityLog,
  getPortraitStyle,
  onSelectCharacter,
  onClose,
}: ActivityLogModalProps) {
  const [logFilter, setLogFilter] = useState<LogFilter>('all');

  const filteredLog = useMemo(() => {
    if (logFilter === 'all') return activityLog;
    if (logFilter === 'post') {
      return activityLog.filter((i) => i.kind === 'post' || i.kind === 'reply');
    }
    return activityLog.filter((i) => i.kind === logFilter);
  }, [activityLog, logFilter]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Activity Log"
    >
      <div
        className="w-full sm:max-w-[600px] max-h-[88dvh] bg-white dark:bg-[#0B0D10] sm:rounded-3xl rounded-t-3xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden flex flex-col shadow-2xl pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-[18px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
              Activity Log
            </h3>
            <p className="text-[12px] text-[#536471] dark:text-[#71767B]">
              Follower swings, Aura & Humor shifts, and relationship changes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#536471]"
            aria-label="Close activity log"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-5 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-1.5 overflow-x-auto">
          {FILTER_TABS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setLogFilter(f.id)}
              className={`px-3 py-1 rounded-full text-[12px] font-bold transition-colors whitespace-nowrap ${
                logFilter === f.id
                  ? 'bg-[#1D9BF0] text-white'
                  : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
          {filteredLog.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-[#536471] dark:text-[#71767B]">
              No activity logged yet. Post, comment on a story, text, or hang out with an Uma to see outcomes here.
            </div>
          ) : (
            filteredLog.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#14161A] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#1D9BF0]/12 text-[#1D9BF0]">
                        {item.kind}
                      </span>
                      <span className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                        {item.title}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-0.5">
                      Day {item.dayNumber} · {formatRelativeTime(item.createdAt)}
                    </div>
                  </div>
                  {typeof item.followerDelta === 'number' && item.followerDelta !== 0 && (
                    <span
                      className={`shrink-0 text-[12px] font-extrabold tabular-nums px-2 py-0.5 rounded-full ${
                        item.followerDelta > 0
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {item.followerDelta > 0
                        ? `+${formatCompactCount(item.followerDelta)}`
                        : formatCompactCount(item.followerDelta)}{' '}
                      followers
                    </span>
                  )}
                </div>

                {item.summary && (
                  <p className="text-[13px] text-[#0F1419] dark:text-[#D9DEE3] leading-snug">
                    {item.summary}
                  </p>
                )}

                {item.followerReason && (
                  <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] italic">
                    {item.followerReason}
                  </p>
                )}

                {((item.humorDelta ?? 0) !== 0 || (item.auraDelta ?? 0) !== 0) && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {(item.auraDelta ?? 0) !== 0 && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                          (item.auraDelta ?? 0) > 0
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                        }`}
                        title={item.auraReason}
                      >
                        Aura {(item.auraDelta ?? 0) > 0 ? '↑' : '↓'}{' '}
                        {Math.abs(item.auraDelta ?? 0).toFixed(1)}%
                      </span>
                    )}
                    {(item.humorDelta ?? 0) !== 0 && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                          (item.humorDelta ?? 0) > 0
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                        }`}
                        title={item.humorReason}
                      >
                        Humor {(item.humorDelta ?? 0) > 0 ? '↑' : '↓'}{' '}
                        {Math.abs(item.humorDelta ?? 0).toFixed(1)}%
                      </span>
                    )}
                  </div>
                )}

                {item.changes.length > 0 && (
                  <div className="pt-2 border-t border-[#EFF3F4] dark:border-[#2A2E33] space-y-2">
                    {item.changes.map((chg, idx) => {
                      const c = CHARACTER_BY_ID[chg.charId];
                      if (!c) return null;
                      return (
                        <button
                          key={`${chg.charId}-${idx}`}
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectCharacter(c.id);
                          }}
                          className="w-full flex items-start gap-2.5 text-left hover:opacity-90"
                        >
                          <CharacterAvatar
                            character={c}
                            portraitStyle={getPortraitStyle(c.id)}
                            size="xs"
                            className="mt-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                                {c.name}{' '}
                                <span className="font-normal text-[#536471] dark:text-[#71767B]">
                                  @{c.handle}
                                </span>
                              </span>
                              <span
                                className={`shrink-0 text-[12px] font-extrabold tabular-nums ${
                                  chg.delta > 0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : chg.delta < 0
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : 'text-[#536471]'
                                }`}
                              >
                                {formatBondDelta(chg.delta)}
                              </span>
                            </div>
                            {chg.reason && (
                              <p className="text-[11px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                                {chg.reason}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
