import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarHeart,
  ChevronDown,
  ChevronUp,
  Compass,
  Flame,
  HeartHandshake,
  Laugh,
  MessageSquare,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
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

type LogFilter = 'all' | 'post' | 'story' | 'plan' | 'event' | 'relations';

const FILTER_TABS: Array<{ id: LogFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'post', label: 'Posts' },
  { id: 'story', label: 'Stories' },
  { id: 'plan', label: 'Activities' },
  { id: 'event', label: 'Events' },
  { id: 'relations', label: 'Relations' },
];

const KIND_LABELS: Record<ActivityLogItem['kind'], string> = {
  post: 'Post',
  reply: 'Reply',
  story: 'Story',
  dm: 'Direct Message',
  plan: 'Activity',
  event: 'Event',
};

function renderKindIcon(kind: ActivityLogItem['kind']) {
  switch (kind) {
    case 'event':
      return <Sparkles className="w-3.5 h-3.5 text-sky-400" />;
    case 'plan':
      return <CalendarHeart className="w-3.5 h-3.5 text-amber-400" />;
    case 'dm':
      return <MessageSquare className="w-3.5 h-3.5 text-[#1D9BF0]" />;
    case 'story':
      return <Compass className="w-3.5 h-3.5 text-fuchsia-400" />;
    default:
      return <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
  }
}

export function ActivityLogModal({
  activityLog,
  getPortraitStyle,
  onSelectCharacter,
  onClose,
}: ActivityLogModalProps) {
  const [logFilter, setLogFilter] = useState<LogFilter>('all');
  const [hideDms, setHideDms] = useState(false);
  const [expandedDims, setExpandedDims] = useState<Record<string, boolean>>({});

  const filteredLog = useMemo(() => {
    return activityLog.filter((item) => {
      if (hideDms && item.kind === 'dm') return false;
      if (logFilter === 'all') return true;
      if (logFilter === 'post') return item.kind === 'post' || item.kind === 'reply';
      if (logFilter === 'relations') {
        return (item.dimensionChanges?.length ?? 0) > 0 || item.changes.length > 0;
      }
      return item.kind === logFilter;
    });
  }, [activityLog, logFilter, hideDms]);

  const toggleDims = (itemId: string, defaultOpen: boolean) => {
    setExpandedDims((prev) => ({
      ...prev,
      [itemId]: prev[itemId] !== undefined ? !prev[itemId] : !defaultOpen,
    }));
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Activity Log"
    >
      <div
        className="w-full sm:max-w-[640px] max-h-[92dvh] bg-white dark:bg-[#0B0D10] sm:rounded-3xl rounded-t-3xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden flex flex-col shadow-2xl pb-[env(safe-area-inset-bottom)] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-2 -ml-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#0F1419] dark:text-[#E7E9EA]"
              aria-label="Back"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                Activity Log
              </h3>
              <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] truncate">
                Outcomes, Aura & Humor shifts, Bond & 14 relationship dimensions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#536471]"
            aria-label="Close activity log"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Filter Bar + Hide DMs Toggle */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 py-0.5">
            {FILTER_TABS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLogFilter(f.id)}
                className={`min-h-[34px] px-3.5 py-1 rounded-full text-[12.5px] font-bold transition-colors whitespace-nowrap ${
                  logFilter === f.id
                    ? 'bg-[#0F1419] text-white dark:bg-[#E7E9EA] dark:text-[#0F1419]'
                    : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#A1A9B2] hover:text-[#0F1419] dark:hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="shrink-0 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#536471] dark:text-[#A1A9B2] cursor-pointer select-none pl-2 border-l border-[#EFF3F4] dark:border-[#2F3336] min-h-[34px]">
            <input
              type="checkbox"
              checked={hideDms}
              onChange={(e) => setHideDms(e.target.checked)}
              className="w-4 h-4 rounded accent-[#1D9BF0] cursor-pointer"
            />
            <span>Hide DMs</span>
          </label>
        </div>

        {/* Timeline Stream */}
        <div className="flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-3.5 sm:p-5 space-y-5">
          {filteredLog.length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-[#536471] dark:text-[#8B98A5]">
              No activity logged yet. Post, comment on a story, text, or complete an activity or event to see detailed outcomes here.
            </div>
          ) : (
            filteredLog.map((item, itemIdx) => {
              const featuredCharId =
                item.featuredCharId ||
                item.changes[0]?.charId ||
                item.dimensionChanges?.[0]?.charId;
              const featuredChar = featuredCharId ? CHARACTER_BY_ID[featuredCharId] : undefined;
              const featuredBondChange = featuredCharId
                ? item.changes.find((c) => c.charId === featuredCharId)
                : item.changes[0];

              const netBond = item.changes.reduce((sum, c) => sum + c.delta, 0);
              const netDim = (item.dimensionChanges || []).reduce((sum, d) => sum + d.delta, 0);
              const netScore =
                (item.followerDelta ?? 0) +
                (item.auraDelta ?? 0) * 10 +
                (item.humorDelta ?? 0) * 10 +
                (item.reputationDelta ?? 0) * 5 +
                netBond * 10 +
                netDim * 4;
              const isNegativeOutcome = netScore < -0.05;

              const outcomeCardClass = isNegativeOutcome
                ? 'bg-rose-500/8 dark:bg-[#241217] border-rose-500/35'
                : 'bg-emerald-500/8 dark:bg-[#0F3325] border-emerald-500/35';

              const dimList = item.dimensionChanges || [];
              const defaultDimsOpen = itemIdx < 2 && dimList.length > 0;
              const isDimsOpen =
                expandedDims[item.id] !== undefined ? expandedDims[item.id] : defaultDimsOpen;

              const hasPromptBlock = Boolean(item.promptText || item.userActionText || item.title);

              return (
                <article key={item.id} className="space-y-1.5">
                  <div className="flex gap-2.5 sm:gap-3">
                    {/* Left Vertical Timeline Rail */}
                    <div className="flex flex-col items-center shrink-0 pt-1">
                      <div className="w-7 h-7 rounded-full bg-[#EFF3F4] dark:bg-[#1B1F26] border border-[#CFD9DE] dark:border-[#2F3336] flex items-center justify-center">
                        {renderKindIcon(item.kind)}
                      </div>
                      <div className="w-[2px] flex-1 my-1 border-l-2 border-dashed border-[#CFD9DE] dark:border-[#38444D]" />
                      <div
                        className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${
                          isNegativeOutcome
                            ? 'bg-rose-500/15 border-rose-500/40 text-rose-500'
                            : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                        }`}
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Right Content Column: Premise Card + Outcome Card */}
                    <div className="flex-1 min-w-0 space-y-2.5">
                      {/* Premise / Action Block */}
                      {hasPromptBlock && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-bold text-[#536471] dark:text-[#8B98A5]">
                              {KIND_LABELS[item.kind]}
                            </span>
                            {typeof item.followerDelta === 'number' && item.followerDelta !== 0 && (
                              <span
                                className={`text-[11.5px] font-extrabold tabular-nums ${
                                  item.followerDelta > 0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {item.followerDelta > 0
                                  ? `+${formatCompactCount(item.followerDelta)}`
                                  : formatCompactCount(item.followerDelta)}{' '}
                                followers
                              </span>
                            )}
                          </div>
                          <div className="p-3.5 rounded-2xl bg-[#F7F9F9] dark:bg-[#1C1F24] border border-[#EFF3F4] dark:border-[#2F3336] space-y-1.5">
                            <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] leading-snug break-words">
                              {item.title}
                            </div>
                            {item.promptText &&
                              item.promptText.trim() !== (item.title || '').trim() && (
                                <p className="text-[13.5px] text-[#3B4854] dark:text-[#D1D6DC] leading-relaxed break-words">
                                  {item.promptText}
                                </p>
                              )}
                            {item.userActionText && (
                              <p className="text-[12.5px] text-[#536471] dark:text-[#9CA3AF] pt-1 border-t border-[#EFF3F4] dark:border-[#2A2F37] break-words">
                                {item.kind === 'dm'
                                  ? item.userActionText
                                  : `Action: ${item.userActionText}`}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Status AI-Style Outcome Card */}
                      <div className="space-y-1">
                        <div className="text-[12.5px] font-bold text-[#536471] dark:text-[#8B98A5]">
                          Outcome
                        </div>
                        <div className={`p-3.5 sm:p-4 rounded-2xl border space-y-3 ${outcomeCardClass}`}>
                          {/* Featured Character / Metric Header */}
                          {(featuredChar || typeof item.followerDelta === 'number') && (
                            <div className="flex items-center justify-between gap-2.5">
                              {featuredChar ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onSelectCharacter(featuredChar.id);
                                  }}
                                  className="flex items-center gap-2 min-w-0 text-left hover:opacity-90"
                                >
                                  <CharacterAvatar
                                    character={featuredChar}
                                    portraitStyle={getPortraitStyle(featuredChar.id)}
                                    size="xs"
                                  />
                                  <span className="text-[14px] font-extrabold text-[#0F1419] dark:text-white truncate">
                                    @{featuredChar.handle}
                                  </span>
                                  {featuredBondChange && featuredBondChange.delta !== 0 && (
                                    <span
                                      className={`text-[13.5px] font-extrabold tabular-nums shrink-0 ${
                                        featuredBondChange.delta > 0
                                          ? 'text-emerald-600 dark:text-[#34D399]'
                                          : 'text-rose-600 dark:text-rose-400'
                                      }`}
                                    >
                                      {formatBondDelta(featuredBondChange.delta)}
                                    </span>
                                  )}
                                </button>
                              ) : (
                                <span className="text-[13.5px] font-extrabold text-[#0F1419] dark:text-white">
                                  Timeline Reaction
                                </span>
                              )}
                              {featuredChar && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onSelectCharacter(featuredChar.id);
                                  }}
                                  className="shrink-0 relative"
                                  title={`View ${featuredChar.name}`}
                                >
                                  <CharacterAvatar
                                    character={featuredChar}
                                    portraitStyle={getPortraitStyle(featuredChar.id)}
                                    size="xs"
                                  />
                                  <span
                                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border border-white dark:border-[#0F3325] flex items-center justify-center ${
                                      (featuredBondChange?.delta ?? 0) < 0
                                        ? 'bg-rose-500 text-white'
                                        : 'bg-emerald-500 text-white'
                                    }`}
                                  >
                                    {(featuredBondChange?.delta ?? 0) < 0 ? (
                                      <ArrowDown className="w-2 h-2 stroke-[3]" />
                                    ) : (
                                      <ArrowUp className="w-2 h-2 stroke-[3]" />
                                    )}
                                  </span>
                                </button>
                              )}
                            </div>
                          )}

                          {/* Narrative Outcome Summary */}
                          {item.summary && (
                            <p className="text-[13.5px] text-[#0F1419] dark:text-[#ECF2EF] leading-relaxed break-words">
                              {item.summary}
                            </p>
                          )}

                          {/* Metric Rows: Followers, Trainer Standing, Humor, Aura, Bond */}
                          <div className="space-y-2.5 pt-1">
                            {typeof item.followerDelta === 'number' && item.followerDelta !== 0 && (
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between gap-2 text-[13px] font-bold">
                                  <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-white">
                                    <Users className="w-4 h-4 text-sky-400 shrink-0" />
                                    Followers
                                  </span>
                                  <span
                                    className={`tabular-nums ${
                                      item.followerDelta > 0
                                        ? 'text-emerald-600 dark:text-[#34D399]'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }`}
                                  >
                                    {item.followerDelta > 0
                                      ? `+${formatCompactCount(item.followerDelta)}`
                                      : formatCompactCount(item.followerDelta)}
                                  </span>
                                </div>
                                {item.followerReason && (
                                  <p className="text-[12px] text-[#536471] dark:text-[#B5CEC2] pl-5.5 leading-snug">
                                    {item.followerReason}
                                  </p>
                                )}
                              </div>
                            )}

                            {typeof item.reputationDelta === 'number' &&
                              item.reputationDelta !== 0 && (
                                <div className="space-y-0.5">
                                  <div className="flex items-center justify-between gap-2 text-[13px] font-bold">
                                    <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-white">
                                      <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                                      Trainer Standing
                                    </span>
                                    <span
                                      className={`tabular-nums ${
                                        item.reputationDelta > 0
                                          ? 'text-emerald-600 dark:text-[#34D399]'
                                          : 'text-rose-600 dark:text-rose-400'
                                      }`}
                                    >
                                      {item.reputationDelta > 0
                                        ? `+${item.reputationDelta}`
                                        : item.reputationDelta}
                                    </span>
                                  </div>
                                  {item.reputationReason && (
                                    <p className="text-[12px] text-[#536471] dark:text-[#B5CEC2] pl-5.5 leading-snug">
                                      {item.reputationReason}
                                    </p>
                                  )}
                                </div>
                              )}

                            {typeof item.humorDelta === 'number' && item.humorDelta !== 0 && (
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between gap-2 text-[13px] font-bold">
                                  <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-white">
                                    <Laugh className="w-4 h-4 text-amber-400 shrink-0" />
                                    Humor
                                  </span>
                                  <span
                                    className={`tabular-nums ${
                                      item.humorDelta > 0
                                        ? 'text-emerald-600 dark:text-[#34D399]'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }`}
                                  >
                                    {item.humorDelta > 0 ? '+' : '-'}
                                    {Math.abs(item.humorDelta).toFixed(1)}%
                                  </span>
                                </div>
                                {item.humorReason && (
                                  <p className="text-[12px] text-[#536471] dark:text-[#B5CEC2] pl-5.5 leading-snug">
                                    {item.humorReason}
                                  </p>
                                )}
                              </div>
                            )}

                            {typeof item.auraDelta === 'number' && item.auraDelta !== 0 && (
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between gap-2 text-[13px] font-bold">
                                  <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-white">
                                    <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                                    Aura
                                  </span>
                                  <span
                                    className={`tabular-nums ${
                                      item.auraDelta > 0
                                        ? 'text-emerald-600 dark:text-[#34D399]'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }`}
                                  >
                                    {item.auraDelta > 0 ? '+' : '-'}
                                    {Math.abs(item.auraDelta).toFixed(1)}%
                                  </span>
                                </div>
                                {item.auraReason && (
                                  <p className="text-[12px] text-[#536471] dark:text-[#B5CEC2] pl-5.5 leading-snug">
                                    {item.auraReason}
                                  </p>
                                )}
                              </div>
                            )}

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
                                  className="w-full text-left space-y-0.5 hover:opacity-90"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 min-w-0">
                                      <CharacterAvatar
                                        character={c}
                                        portraitStyle={getPortraitStyle(c.id)}
                                        size="xs"
                                      />
                                      <span className="text-[13px] font-bold text-[#0F1419] dark:text-white truncate">
                                        @{c.handle}
                                      </span>
                                      {chg.statusLabel && (
                                        <span className="text-[11px] font-semibold text-[#536471] dark:text-[#9FD6BF] truncate">
                                          · {chg.statusLabel}
                                        </span>
                                      )}
                                    </span>
                                    <span
                                      className={`shrink-0 text-[13px] font-extrabold tabular-nums ${
                                        chg.delta > 0
                                          ? 'text-emerald-600 dark:text-[#34D399]'
                                          : chg.delta < 0
                                            ? 'text-rose-600 dark:text-rose-400'
                                            : 'text-[#536471]'
                                      }`}
                                    >
                                      {formatBondDelta(chg.delta)}
                                    </span>
                                  </div>
                                  {chg.reason && (
                                    <p className="text-[12px] text-[#536471] dark:text-[#B5CEC2] pl-5.5 leading-snug">
                                      {chg.reason}
                                    </p>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Expandable 14 Relationship Dimension Shifts */}
                          {dimList.length > 0 && (
                            <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2">
                              {isDimsOpen && (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#536471] dark:text-[#9FD6BF]">
                                    <HeartHandshake className="w-3.5 h-3.5" />
                                    14-Dimension Relationship Shifts
                                  </div>
                                  {dimList.map((dc, dIdx) => {
                                    const charObj = CHARACTER_BY_ID[dc.charId];
                                    const pos = dc.delta > 0;
                                    const deltaDisplay = `${pos ? '+' : ''}${Number.isInteger(dc.delta) ? dc.delta : dc.delta.toFixed(1)}`;
                                    return (
                                      <div
                                        key={`${dc.charId}-${dc.dimension}-${dIdx}`}
                                        className="px-2.5 py-2 rounded-xl bg-black/[0.04] dark:bg-black/25 space-y-0.5"
                                      >
                                        <div className="flex items-center justify-between gap-2 text-[12.5px] font-bold">
                                          <span className="text-[#0F1419] dark:text-white truncate">
                                            {dc.label}
                                            {charObj && (
                                              <span className="font-normal text-[#536471] dark:text-[#9FD6BF]">
                                                {' '}
                                                · {charObj.name}
                                              </span>
                                            )}
                                          </span>
                                          <span
                                            className={`shrink-0 tabular-nums font-extrabold ${
                                              pos
                                                ? 'text-emerald-600 dark:text-[#34D399]'
                                                : 'text-rose-600 dark:text-rose-400'
                                            }`}
                                          >
                                            {deltaDisplay}
                                          </span>
                                        </div>
                                        <p className="text-[11.5px] text-[#3B4854] dark:text-[#CBE3D8] leading-snug">
                                          {dc.reason}
                                        </p>
                                        {dc.triggerMessage && (
                                          <p className="text-[11px] text-[#536471] dark:text-[#8FB9A8] italic truncate">
                                            Message: “{dc.triggerMessage}”
                                          </p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleDims(item.id, defaultDimsOpen)}
                                className="inline-flex items-center gap-1 min-h-[32px] text-[12px] font-semibold text-[#3B4854] dark:text-[#B5CEC2] hover:text-[#0F1419] dark:hover:text-white transition-colors"
                              >
                                {isDimsOpen ? (
                                  <>
                                    <span>View less</span>
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  </>
                                ) : (
                                  <>
                                    <span>
                                      View more ({dimList.length} dimension{' '}
                                      {dimList.length === 1 ? 'shift' : 'shifts'})
                                    </span>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Timestamp Footer */}
                      <div className="text-[11.5px] text-[#536471] dark:text-[#71767B] pt-0.5">
                        Day {item.dayNumber} · {formatRelativeTime(item.createdAt)}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
