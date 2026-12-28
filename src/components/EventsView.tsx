import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Loader2,
  Megaphone,
  Play,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { pickRandomScenarios, type QuickScenarioDef } from '../data/starterFeedPool';
import type {
  CharacterRelation,
  PortraitStyle,
  UserPersona,
  WorldEventItem,
  WorldPreset,
} from '../types/social';
import { formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

function pickConnectedEventCast(
  relations?: Record<string, CharacterRelation>,
  starterCharId?: string,
  excludeIds: string[] = []
): string[] {
  const rels = relations || {};
  const mutualIds = Object.keys(rels).filter(
    (id) => CHARACTER_BY_ID[id] && rels[id]?.following && rels[id]?.followsUser
  );
  const connectedIds = Object.keys(rels).filter(
    (id) =>
      CHARACTER_BY_ID[id] &&
      (rels[id]?.following ||
        rels[id]?.followsUser ||
        (rels[id]?.affinity ?? 0) > 0 ||
        (rels[id]?.memories?.length ?? 0) > 0)
  );
  const pool =
    mutualIds.length > 0
      ? mutualIds
      : connectedIds.length > 0
        ? connectedIds
        : starterCharId && CHARACTER_BY_ID[starterCharId]
          ? [starterCharId]
          : [];

  if (pool.length === 0) {
    // Final fallback: 2 random characters from the 175 roster (never hardcoded trio)
    return [...UMAMUSUME_CHARACTERS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 2)
      .map((c) => c.id);
  }

  const excludeSet = new Set(excludeIds);
  const freshPool = pool.filter((id) => !excludeSet.has(id));
  const source = freshPool.length > 0 ? freshPool : pool;
  const targetCount = Math.min(source.length, Math.min(3, Math.max(1, source.length)));
  return [...source].sort(() => Math.random() - 0.5).slice(0, targetCount);
}

interface EventsViewProps {
  currentWorld: WorldPreset;
  events: WorldEventItem[];
  userPersona?: UserPersona;
  relations?: Record<string, CharacterRelation>;
  starterCharId?: string;
  prefillCastIds?: string[] | null;
  onClearPrefillCast?: () => void;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onSwitchWorld: (world: WorldPreset) => void;
  onTriggerEvent: (params: {
    title: string;
    description: string;
    tone: WorldEventItem['tone'];
    castIds?: string[];
  }) => Promise<void>;
  onStartInteractiveEvent: (params: {
    title: string;
    description: string;
    tone: WorldEventItem['tone'];
    castIds: string[];
  }) => Promise<void>;
  onSendInteractiveEventAction: (eventId: string, actionText: string) => Promise<void>;
  onCloseInteractiveEvent: (eventId: string) => void;
  onExitToMain?: () => void;
  onSuggestIdea: (castIds: string[]) => Promise<{
    title: string;
    description?: string;
    tone?: string;
  } | null>;
  onGenerateScenarios?: (excludeTitles: string[], count?: number) => Promise<QuickScenarioDef[]>;
  isTriggering: boolean;
  isPlayingEvent: boolean;
}

const TONES: Array<{ id: WorldEventItem['tone']; label: string }> = [
  { id: 'hype', label: 'Hype' },
  { id: 'chaos', label: 'Chaos' },
  { id: 'wholesome', label: 'Wholesome' },
  { id: 'drama', label: 'Drama' },
  { id: 'spicy', label: 'Spicy' },
  { id: 'slice', label: 'Slice of life' },
];

export function EventsView({
  currentWorld,
  events,
  userPersona,
  relations,
  starterCharId,
  prefillCastIds,
  onClearPrefillCast,
  getPortraitStyle,
  onSwitchWorld,
  onTriggerEvent,
  onStartInteractiveEvent,
  onSendInteractiveEventAction,
  onCloseInteractiveEvent,
  onExitToMain,
  onSuggestIdea,
  onGenerateScenarios,
  isTriggering,
  isPlayingEvent,
}: EventsViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tone, setTone] = useState<WorldEventItem['tone']>('hype');
  const [castIds, setCastIds] = useState<string[]>(() =>
    pickConnectedEventCast(relations, starterCharId)
  );
  const [castQuery, setCastQuery] = useState('');
  const [actionDraft, setActionDraft] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [quickScenarios, setQuickScenarios] = useState<QuickScenarioDef[]>(() =>
    pickRandomScenarios([], 4)
  );
  const [isRefreshingScenarios, setIsRefreshingScenarios] = useState(false);
  const [showChoices, setShowChoices] = useState(true);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefillCastIds && prefillCastIds.length > 0) {
      setCastIds(prefillCastIds.slice(0, 4));
      onClearPrefillCast?.();
    }
  }, [prefillCastIds, onClearPrefillCast]);

  const refreshAllScenarios = async () => {
    if (isRefreshingScenarios) return;
    setIsRefreshingScenarios(true);
    const exclude = quickScenarios.map((s) => s.title);
    try {
      if (onGenerateScenarios) {
        const fresh = await onGenerateScenarios(exclude, 4);
        if (fresh.length > 0) {
          setQuickScenarios(fresh);
          return;
        }
      }
      setQuickScenarios(pickRandomScenarios(exclude, 4));
    } finally {
      setIsRefreshingScenarios(false);
    }
  };

  const replacePlayedScenario = (playedTitle: string) => {
    const exclude = quickScenarios.map((s) => s.title);
    const replacement = pickRandomScenarios(exclude, 1)[0];
    if (replacement) {
      setQuickScenarios((prev) =>
        prev.map((s) => (s.title === playedTitle ? replacement : s))
      );
    }
    // Also attempt a fresh AI replacement quietly in the background
    if (onGenerateScenarios) {
      onGenerateScenarios([...exclude, replacement?.title || ''], 1)
        .then((fresh) => {
          if (fresh[0]) {
            setQuickScenarios((prev) =>
              prev.map((s) =>
                replacement && s.title === replacement.title ? fresh[0] : s
              )
            );
          }
        })
        .catch(() => {
          // keep local lore-grounded replacement
        });
    }
  };

  const activeInteractive = events.find((e) => e.active);
  const activeTurnCount = activeInteractive?.turns?.length ?? 0;

  const handleExitToMain = () => {
    if (onExitToMain) {
      onExitToMain();
    } else if (activeInteractive) {
      onCloseInteractiveEvent(activeInteractive.id);
    }
  };

  useEffect(() => {
    if (!activeInteractive) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleExitToMain();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(activeInteractive), onExitToMain]);

  useEffect(() => {
    if (!activeInteractive || activeTurnCount === 0) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeInteractive?.id, activeTurnCount, isPlayingEvent]);

  const castResults = useMemo(() => {
    const q = castQuery.trim().toLowerCase();
    if (!q) return [];
    return UMAMUSUME_CHARACTERS.filter(
      (c) =>
        !castIds.includes(c.id) &&
        (c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [castQuery, castIds]);

  const toggleCast = (id: string) => {
    setCastIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 4
          ? [...prev, id]
          : prev
    );
  };

  if (activeInteractive) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeInteractive.title}
        className="fixed inset-0 z-50 h-[100dvh] w-full bg-white dark:bg-[#050608] flex flex-col overflow-hidden"
      >
        {/* Full-Screen Scene Header */}
        <header className="shrink-0 px-4 sm:px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 bg-white/95 dark:bg-[#050608]/95 backdrop-blur-md border-b border-[#EFF3F4] dark:border-[#23272D]">
          <div className="max-w-3xl w-full mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onCloseInteractiveEvent(activeInteractive.id)}
              className="p-2 rounded-full bg-[#EFF3F4] dark:bg-[#1B1F24] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#E1E8ED] dark:hover:bg-[#272C33] transition-colors shrink-0"
              aria-label="Back to events"
              title="Back to events"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center min-w-0 flex-1">
              <div className="flex items-center -space-x-2">
                {userPersona && (
                  <div className="ring-2 ring-white dark:ring-[#050608] rounded-full">
                    <CharacterAvatar userPersona={userPersona} size="xs" />
                  </div>
                )}
                {(activeInteractive.castIds || []).map((id) => {
                  const c = CHARACTER_BY_ID[id];
                  if (!c) return null;
                  return (
                    <div
                      key={id}
                      className="ring-2 ring-white dark:ring-[#050608] rounded-full"
                      title={c.name}
                    >
                      <CharacterAvatar
                        character={c}
                        portraitStyle={getPortraitStyle(id)}
                        size="xs"
                      />
                    </div>
                  );
                })}
              </div>
              <h2 className="mt-1 text-[15px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] truncate max-w-full">
                {activeInteractive.title}
              </h2>
              <span className="text-[12px] text-[#536471] dark:text-[#8B98A5] capitalize">
                {activeInteractive.tone} scene · {(activeInteractive.castIds || []).length} cast
              </span>
            </div>

            <button
              type="button"
              onClick={handleExitToMain}
              className="p-2 rounded-full bg-[#EFF3F4] dark:bg-[#1B1F24] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#E1E8ED] dark:hover:bg-[#272C33] transition-colors shrink-0"
              aria-label="Exit to home"
              title="Exit to main screen (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Story Transcript */}
        <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar">
          <div className="max-w-3xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-8 space-y-6">
            {(activeInteractive.turns || []).map((t, idx) => {
              if (t.speaker === 'narrator') {
                return (
                  <p
                    key={idx}
                    className="text-[16px] leading-[1.75] text-[#272C30] dark:text-[#D9DEE3] whitespace-pre-line"
                  >
                    {t.text}
                  </p>
                );
              }
              if (t.speaker === 'user') {
                return (
                  <div
                    key={idx}
                    className="border-l-2 border-[#3B82F6] pl-4 py-1 text-[16px] italic leading-[1.7] text-[#2563EB] dark:text-[#60A5FA] whitespace-pre-line"
                  >
                    {t.text}
                  </div>
                );
              }
              const ch = t.charId ? CHARACTER_BY_ID[t.charId] : undefined;
              return (
                <div key={idx} className="flex items-start gap-3">
                  {ch && (
                    <div className="shrink-0 mt-0.5">
                      <CharacterAvatar
                        character={ch}
                        portraitStyle={getPortraitStyle(ch.id)}
                        size="sm"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[12px] font-bold text-[#536471] dark:text-[#8B98A5]">
                      {ch?.name ?? 'Trainee'}
                    </div>
                    <p className="text-[16px] leading-[1.75] text-[#0F1419] dark:text-white whitespace-pre-line">
                      &ldquo;{t.text.replace(/^[“"]+|[”"]+$/g, '')}&rdquo;
                    </p>
                  </div>
                </div>
              );
            })}

            {isPlayingEvent && (
              <div className="flex items-center gap-2.5 text-[14px] text-[#3B82F6] pt-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Directing next beat...</span>
              </div>
            )}

            <div ref={bottomRef} className="h-2" />
          </div>
        </main>

        {/* Bottom Action Dock */}
        <footer className="shrink-0 bg-white/95 dark:bg-[#0B0D10]/95 backdrop-blur-md border-t border-[#EFF3F4] dark:border-[#23272D]">
          <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                What do you do?
              </span>
              {activeInteractive.suggestedActions && activeInteractive.suggestedActions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowChoices((s) => !s)}
                  className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-white"
                >
                  {showChoices ? 'Hide' : 'Show'}
                  {showChoices ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {showChoices &&
              activeInteractive.suggestedActions &&
              activeInteractive.suggestedActions.length > 0 && (
                <div className="space-y-2">
                  {activeInteractive.suggestedActions.map((choice, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={isPlayingEvent}
                      onClick={() => onSendInteractiveEventAction(activeInteractive.id, choice)}
                      className="w-full text-left px-4 py-3 rounded-xl bg-[#2563EB]/90 hover:bg-[#1D4ED8] dark:bg-[#2F6690] dark:hover:bg-[#3A7CA5] text-white text-[14px] font-medium leading-snug disabled:opacity-50 transition-colors shadow-xs"
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              )}

            {showCustomInput ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = actionDraft.trim();
                  if (!text || isPlayingEvent) return;
                  setActionDraft('');
                  onSendInteractiveEventAction(activeInteractive.id, text);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={actionDraft}
                  onChange={(e) => setActionDraft(e.target.value)}
                  autoFocus
                  placeholder="Write your own move or reply..."
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[16px] sm:text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
                />
                <button
                  type="submit"
                  disabled={!actionDraft.trim() || isPlayingEvent}
                  className="p-2.5 rounded-full bg-[#3B82F6] text-white disabled:opacity-40"
                  aria-label="Send action"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowCustomInput(true)}
                className="w-full py-1.5 text-center text-[13px] font-bold text-[#3B82F6] hover:underline"
              >
                Write my own response
              </button>
            )}
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="pb-10 lg:pb-12 divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
      {/* Event Director */}
      <section className="px-4 py-5">
        <div className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#111316] p-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
              Interactive Events
            </h2>
            <p className="text-[13px] text-[#536471] dark:text-[#71767B] mt-0.5">
              Play live scenes tailored to each Uma’s personality, or drop a breaking event across UmaX.
            </p>
          </div>
          <button
            type="button"
            disabled={isSuggesting || isTriggering || isPlayingEvent}
            onClick={async () => {
              setIsSuggesting(true);
              try {
                const rolledCast = pickConnectedEventCast(relations, starterCharId, castIds);
                const nextCast = rolledCast.length > 0 ? rolledCast : castIds;
                setCastIds(nextCast);
                const idea = await onSuggestIdea(nextCast);
                if (idea) {
                  setTitle(idea.title || '');
                  if (idea.description) setDescription(idea.description);
                  const allowed: WorldEventItem['tone'][] = ['hype', 'chaos', 'wholesome', 'drama', 'spicy', 'slice'];
                  if (idea.tone && allowed.includes(idea.tone as WorldEventItem['tone'])) {
                    setTone(idea.tone as WorldEventItem['tone']);
                  }
                }
              } finally {
                setIsSuggesting(false);
              }
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D9BF0]/15 hover:bg-[#1D9BF0]/25 text-[#1D9BF0] text-[12px] font-bold disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isSuggesting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            AI Idea / Re-roll
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title (e.g. Surprise rooftop duel at midnight)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="What happens in this scene? (e.g., secret almost leaked, unexpected rival challenge, escalating stakes, and what you need to decide before time runs out)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] leading-relaxed text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0] resize-y"
          />

          {/* Cast Picker (up to 4) */}
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#536471] dark:text-[#71767B]">
              Cast ({castIds.length}/4 characters)
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {castIds.map((id) => {
                const c = CHARACTER_BY_ID[id];
                if (!c) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleCast(id)}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-[#1D9BF0]/10 border border-[#1D9BF0]/30 text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA]"
                  >
                    <CharacterAvatar
                      character={c}
                      portraitStyle={getPortraitStyle(id)}
                      size="xs"
                    />
                    <span>{c.name}</span>
                    <X className="w-3 h-3 text-[#536471]" />
                  </button>
                );
              })}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#536471] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={castQuery}
                onChange={(e) => setCastQuery(e.target.value)}
                placeholder="Add character from all 175..."
                className="w-full pl-9 pr-3 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
              />
              {castResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-black shadow-lg overflow-hidden divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
                  {castResults.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        toggleCast(c.id);
                        setCastQuery('');
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2 text-left hover:bg-[#F7F9F9] dark:hover:bg-[#16181C] text-[13px]"
                    >
                      <CharacterAvatar
                        character={c}
                        portraitStyle={getPortraitStyle(c.id)}
                        size="xs"
                      />
                      <span className="font-semibold">{c.name}</span>
                      <span className="text-[#536471] text-[12px]">@{c.handle}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold transition-colors ${
                    tone === t.id
                      ? 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                      : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!title.trim() || !description.trim() || isTriggering || isPlayingEvent}
                onClick={async () => {
                  await onTriggerEvent({ title: title.trim(), description: description.trim(), tone, castIds });
                  setTitle('');
                  setDescription('');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] disabled:opacity-40 whitespace-nowrap"
              >
                {isTriggering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Megaphone className="w-3.5 h-3.5" />}
                Feed blast
              </button>
              <button
                type="button"
                disabled={!title.trim() || !description.trim() || castIds.length === 0 || isTriggering || isPlayingEvent}
                onClick={async () => {
                  await onStartInteractiveEvent({ title: title.trim(), description: description.trim(), tone, castIds });
                  setTitle('');
                  setDescription('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold disabled:opacity-40 whitespace-nowrap"
              >
                {isPlayingEvent ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                Play scene
              </button>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* Dynamic Regenerating Quick Scenarios */}
      <section className="px-4 py-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
            Quick scenarios
          </h3>
          <button
            type="button"
            onClick={refreshAllScenarios}
            disabled={isRefreshingScenarios || isTriggering || isPlayingEvent}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-40 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingScenarios ? 'animate-spin' : ''}`} />
            New scenarios
          </button>
        </div>
        <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336] border border-[#EFF3F4] dark:border-[#2F3336] rounded-2xl overflow-hidden">
          {quickScenarios.map((ev) => (
            <div key={ev.title} className="p-3.5 space-y-2 hover:bg-[#F7F9F9]/60 dark:hover:bg-[#16181C]/60 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                    {ev.title}
                  </div>
                  <p className="text-[12.5px] text-[#536471] dark:text-[#71767B] mt-1 leading-relaxed">
                    {ev.description}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-semibold capitalize px-2 py-0.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[#536471] dark:text-[#8B98A5]">
                  {ev.tone}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center -space-x-1.5">
                  {(ev.suggestedCast || []).map((id) => {
                    const c = CHARACTER_BY_ID[id];
                    if (!c) return null;
                    return (
                      <CharacterAvatar
                        key={id}
                        character={c}
                        portraitStyle={getPortraitStyle(id)}
                        size="xs"
                        className="ring-2 ring-white dark:ring-black"
                      />
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isTriggering || isPlayingEvent}
                    onClick={() => {
                      replacePlayedScenario(ev.title);
                      onTriggerEvent({
                        title: ev.title,
                        description: ev.description,
                        tone: ev.tone,
                        castIds: ev.suggestedCast,
                      });
                    }}
                    className="px-3 py-1 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] disabled:opacity-40"
                  >
                    Post wave
                  </button>
                  <button
                    type="button"
                    disabled={isTriggering || isPlayingEvent}
                    onClick={() => {
                      replacePlayedScenario(ev.title);
                      onStartInteractiveEvent({
                        title: ev.title,
                        description: ev.description,
                        tone: ev.tone,
                        castIds: ev.suggestedCast || castIds,
                      });
                    }}
                    className="px-3 py-1 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold disabled:opacity-40"
                  >
                    Play
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Past Events */}
      {events.length > 0 && (
        <section className="px-4 py-5 space-y-2">
          <h3 className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">Recent events</h3>
          <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
            {events.slice(0, 8).map((e) => (
              <div key={e.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                    {e.title}
                  </div>
                  <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                    {e.description}
                  </div>
                </div>
                <span className="text-[11px] text-[#536471] shrink-0">
                  {formatRelativeTime(e.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
