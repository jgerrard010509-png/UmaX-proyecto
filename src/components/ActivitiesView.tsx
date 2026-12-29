import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  MapPin,
  Play,
  Plus,
  Search,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import {
  ACTIVITY_PRESETS,
  formatBondDelta,
  formatBondPercent,
  getRelationshipBadgeClass,
} from '../data/initialWorld';
import type {
  ActivityPlan,
  ActivityVibe,
  CharacterRelation,
  PortraitStyle,
  UserPersona,
} from '../types/social';
import { CharacterAvatar } from './CharacterAvatar';
import { isProtectedCharacter } from '../data/relationships/protectedCharacters';
import {
  DEFAULT_SIMULATION_START_DATE,
  PERIOD_LABELS,
  dayNumberToSimDate,
  describePlanTiming,
  getSimulationPeriodFromHour,
  simDateKeyToDayNumber,
  type SimulationPeriod,
} from '../utils/simulationCalendar';

interface ActivitiesViewProps {
  activities: ActivityPlan[];
  relations: Record<string, CharacterRelation>;
  userPersona: UserPersona;
  initialCharId: string | null;
  resumeActivityId?: string | null;
  onClearResumeActivityId?: () => void;
  currentDay?: number;
  currentHour?: number;
  simulationStartDate?: string;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onClearInitialChar: () => void;
  onCreateActivity: (params: {
    charId: string;
    title: string;
    location: string;
    vibe: ActivityVibe;
    startNow?: boolean;
    scheduledDay?: number;
    scheduledDateKey?: string;
    scheduledPeriod?: SimulationPeriod;
  }) => Promise<void>;
  onStartActivity: (activityId: string) => Promise<void>;
  onSendActivityTurn: (activityId: string, userInput: string, conclude?: boolean) => Promise<void>;
  onSuggestIdea: (charId: string) => Promise<{
    title: string;
    location?: string;
    vibe?: string;
  } | null>;
  onSelectCharacter: (charId: string) => void;
  onExitToMain?: () => void;
  busyActivityId: string | null;
  upcomingRaces?: Array<{
    raceId: string;
    raceName: string;
    grade: string;
    dateLabel: string;
    daysAway: number;
    surface: string;
    distance: string;
    racetrack: string;
    traineeName: string;
  }>;
  onOpenRaceDay?: () => void;
}

const VIBE_OPTIONS: Array<{ id: ActivityVibe; label: string }> = [
  { id: 'chill', label: 'Chill' },
  { id: 'fun', label: 'Fun' },
  { id: 'training', label: 'Training' },
  { id: 'deep', label: 'Deep talk' },
  { id: 'rivalry', label: 'Rivalry' },
  { id: 'spicy', label: 'Spicy' },
];

const PERIOD_OPTIONS: Array<{ id: SimulationPeriod; label: string }> = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'night', label: 'Night' },
];

export function ActivitiesView({
  activities,
  relations,
  userPersona,
  initialCharId,
  resumeActivityId = null,
  onClearResumeActivityId,
  currentDay = 1,
  currentHour = 9,
  simulationStartDate = DEFAULT_SIMULATION_START_DATE,
  getPortraitStyle,
  onClearInitialChar,
  onCreateActivity,
  onStartActivity,
  onSendActivityTurn,
  onSuggestIdea,
  onSelectCharacter,
  onExitToMain,
  busyActivityId,
  upcomingRaces,
  onOpenRaceDay,
}: ActivitiesViewProps) {
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(resumeActivityId || null);
  const [browsingList, setBrowsingList] = useState<boolean>(resumeActivityId ? false : Boolean(initialCharId));
  const [showCreator, setShowCreator] = useState<boolean>(resumeActivityId ? false : Boolean(initialCharId));
  const [charQuery, setCharQuery] = useState('');
  const [chosenCharId, setChosenCharId] = useState<string>(initialCharId || 'admire-vega');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [vibe, setVibe] = useState<ActivityVibe>('chill');
  const defaultNextPeriod = useMemo<SimulationPeriod>(() => {
    const p = getSimulationPeriodFromHour(currentHour);
    if (p === 'morning') return 'afternoon';
    if (p === 'afternoon') return 'night';
    return 'morning';
  }, [currentHour]);
  const defaultScheduledDay = useMemo(() => {
    const p = getSimulationPeriodFromHour(currentHour);
    return p === 'night' ? currentDay + 1 : currentDay;
  }, [currentDay, currentHour]);
  const [scheduledDateKey, setScheduledDateKey] = useState<string>(
    () => dayNumberToSimDate(defaultScheduledDay, simulationStartDate).dateKey
  );
  const [scheduledPeriod, setScheduledPeriod] = useState<SimulationPeriod>(defaultNextPeriod);
  const [draft, setDraft] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [haveLastWord, setHaveLastWord] = useState(false);
  const [showChoices, setShowChoices] = useState(true);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const actionLockRef = useRef(false);

  const minDateKey = useMemo(
    () => dayNumberToSimDate(currentDay, simulationStartDate).dateKey,
    [currentDay, simulationStartDate]
  );

  useEffect(() => {
    if (resumeActivityId) {
      setSelectedActivityId(resumeActivityId);
      setBrowsingList(false);
      setShowCreator(false);
      onClearResumeActivityId?.();
    }
  }, [resumeActivityId, onClearResumeActivityId]);

  useEffect(() => {
    if (initialCharId && !resumeActivityId) {
      setChosenCharId(initialCharId);
      setShowCreator(true);
      setBrowsingList(true);
    }
  }, [initialCharId, resumeActivityId]);

  // Keep scheduled date inside valid simulation range if universe switched
  useEffect(() => {
    if (scheduledDateKey < minDateKey) {
      setScheduledDateKey(dayNumberToSimDate(defaultScheduledDay, simulationStartDate).dateKey);
      setScheduledPeriod(defaultNextPeriod);
    }
  }, [minDateKey, defaultScheduledDay, defaultNextPeriod, simulationStartDate, scheduledDateKey]);

  // Keep synced if user clicked "Plan" on a character profile
  const activeCharId = initialCharId || chosenCharId;
  const chosenChar = CHARACTER_BY_ID[activeCharId] || UMAMUSUME_CHARACTERS[0];
  const isChosenProtected = isProtectedCharacter(chosenChar.id);

  useEffect(() => {
    if (isChosenProtected && vibe === 'spicy') {
      setVibe('fun');
    }
  }, [isChosenProtected, vibe]);

  const matchingChars = useMemo(() => {
    const q = charQuery.trim().toLowerCase();
    if (!q) return UMAMUSUME_CHARACTERS.slice(0, 12);
    return UMAMUSUME_CHARACTERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.jpName.includes(charQuery.trim())
    ).slice(0, 12);
  }, [charQuery]);

  const activeActivity = browsingList
    ? null
    : activities.find((a) => a.id === selectedActivityId) ||
      activities.find((a) => a.status === 'active') ||
      null;

  const isBusy = busyActivityId !== null;
  const activeTurnCount = activeActivity?.turns?.length ?? 0;
  const isActiveWorking = activeActivity ? busyActivityId === activeActivity.id : false;

  const handleExitToMain = () => {
    if (onExitToMain) {
      onExitToMain();
    } else {
      setSelectedActivityId(null);
      setBrowsingList(true);
    }
  };

  useEffect(() => {
    if (!activeActivity) return;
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
  }, [Boolean(activeActivity), onExitToMain]);

  useEffect(() => {
    if (!activeActivity || activeTurnCount === 0) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeActivity?.id, activeTurnCount, isActiveWorking]);

  const handlePlanSubmit = async (startNow: boolean) => {
    if (!title.trim() || isBusy || actionLockRef.current) return;
    actionLockRef.current = true;
    try {
      const targetDateKey = scheduledDateKey < minDateKey ? minDateKey : scheduledDateKey;
      const targetDay = simDateKeyToDayNumber(targetDateKey, simulationStartDate);
      await onCreateActivity({
        charId: chosenChar.id,
        title: title.trim(),
        location: location.trim() || 'Tracen Campus',
        vibe,
        startNow,
        scheduledDay: startNow ? currentDay : targetDay,
        scheduledDateKey: startNow
          ? dayNumberToSimDate(currentDay, simulationStartDate).dateKey
          : targetDateKey,
        scheduledPeriod: startNow ? getSimulationPeriodFromHour(currentHour) : scheduledPeriod,
      });
      setTitle('');
      setLocation('');
      setShowCreator(false);
      if (startNow) {
        setSelectedActivityId(null);
        setBrowsingList(false);
      } else {
        setBrowsingList(true);
      }
      onClearInitialChar();
    } finally {
      actionLockRef.current = false;
    }
  };

  if (activeActivity) {
    const char = CHARACTER_BY_ID[activeActivity.charId];
    const rel = char ? relations[char.id] : undefined;
    const isWorking = busyActivityId === activeActivity.id;
    const bondDelta = activeActivity.bondDelta ?? 0;
    const isPositiveBond = bondDelta >= 0;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeActivity.title}
        className="fixed inset-0 z-50 h-[100dvh] w-full bg-white dark:bg-[#050608] flex flex-col overflow-hidden"
      >
        {/* Full-Screen Status AI–style Scene Header */}
        <header className="shrink-0 px-4 sm:px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 bg-white/95 dark:bg-[#050608]/95 backdrop-blur-md border-b border-[#EFF3F4] dark:border-[#23272D]">
          <div className="max-w-3xl w-full mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedActivityId(null);
                setBrowsingList(true);
              }}
              className="p-2 rounded-full bg-[#EFF3F4] dark:bg-[#1B1F24] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#E1E8ED] dark:hover:bg-[#272C33] transition-colors shrink-0"
              aria-label="Back to plans"
              title="Back to plans"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center min-w-0 flex-1">
              <div className="flex items-center -space-x-2.5">
                <div className="ring-2 ring-white dark:ring-[#050608] rounded-full">
                  <CharacterAvatar userPersona={userPersona} size="sm" />
                </div>
                {char && (
                  <button
                    type="button"
                    onClick={() => {
                      handleExitToMain();
                      onSelectCharacter(char.id);
                    }}
                    className="ring-2 ring-white dark:ring-[#050608] rounded-full hover:scale-105 transition-transform"
                    title={`View ${char.name}'s profile`}
                  >
                    <CharacterAvatar
                      character={char}
                      portraitStyle={getPortraitStyle(char.id)}
                      size="sm"
                    />
                  </button>
                )}
              </div>
              <div className="mt-1 flex items-center gap-1.5 max-w-full">
                <h2 className="text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                  {activeActivity.title}
                </h2>
                {rel && (
                  <span
                    className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                      rel.statusLabel
                    )}`}
                  >
                    {rel.statusLabel}
                  </span>
                )}
              </div>
              <div className="text-[12px] text-[#536471] dark:text-[#8B98A5] flex items-center gap-1 truncate max-w-full">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{activeActivity.location}</span>
                <span>·</span>
                <span className="capitalize">{activeActivity.vibe}</span>
              </div>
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
            {activeActivity.turns.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <p className="text-[16px] text-[#536471] dark:text-[#8B98A5]">
                  Ready to meet{' '}
                  <strong className="text-[#0F1419] dark:text-[#E7E9EA]">{char?.name}</strong> for
                  &ldquo;{activeActivity.title}&rdquo;?
                </p>
                <button
                  type="button"
                  disabled={isWorking}
                  onClick={async () => {
                    if (actionLockRef.current || isWorking) return;
                    actionLockRef.current = true;
                    try {
                      await onStartActivity(activeActivity.id);
                    } finally {
                      actionLockRef.current = false;
                    }
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[15px] font-bold disabled:opacity-50 transition-colors"
                >
                  {isWorking ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  Start hangout
                </button>
              </div>
            ) : (
              activeActivity.turns.map((turn, idx) => {
                if (turn.speaker === 'user') {
                  return (
                    <div
                      key={idx}
                      className="border-l-2 border-[#3B82F6] pl-4 py-1 text-[16px] italic leading-[1.7] text-[#2563EB] dark:text-[#60A5FA] whitespace-pre-line"
                    >
                      {turn.text}
                    </div>
                  );
                }
                if (turn.speaker === 'narrator') {
                  return (
                    <p
                      key={idx}
                      className="text-[16px] leading-[1.75] text-[#272C30] dark:text-[#D9DEE3] whitespace-pre-line"
                    >
                      {turn.text}
                    </p>
                  );
                }
                return (
                  <p
                    key={idx}
                    className="text-[16px] leading-[1.75] text-[#0F1419] dark:text-white font-normal whitespace-pre-line"
                  >
                    &ldquo;{turn.text.replace(/^[“"]+|[”"]+$/g, '')}&rdquo;
                  </p>
                );
              })
            )}

            {isWorking && (
              <div className="flex items-center gap-2.5 text-[14px] text-[#3B82F6] pt-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{char?.name} is writing her response...</span>
              </div>
            )}

            {/* Completed Bond Result Summary */}
            {activeActivity.status === 'completed' && (
              <div
                className={`p-5 rounded-2xl border space-y-2.5 ${
                  isPositiveBond
                    ? 'border-emerald-500/35 bg-emerald-500/10'
                    : 'border-rose-500/35 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div
                    className={`font-bold text-[15px] flex items-center gap-1.5 ${
                      isPositiveBond
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Plan completed
                    {activeActivity.relationshipShift
                      ? ` · ${activeActivity.relationshipShift}`
                      : ''}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[13px] font-extrabold tabular-nums ${
                      isPositiveBond
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {isPositiveBond ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    {formatBondDelta(bondDelta)} bond
                  </span>
                </div>

                {typeof activeActivity.startingAffinity === 'number' &&
                  typeof activeActivity.endingAffinity === 'number' && (
                    <div className="text-[13px] font-semibold text-[#536471] dark:text-[#A1A9B2] tabular-nums">
                      {char?.name ?? 'Bond'}: {formatBondPercent(activeActivity.startingAffinity)} →{' '}
                      <span className="text-[#0F1419] dark:text-white">
                        {formatBondPercent(activeActivity.endingAffinity)}
                      </span>
                    </div>
                  )}

                {activeActivity.outcomeSummary && (
                  <p className="text-[15px] text-[#0F1419] dark:text-[#E7E9EA] leading-[1.65] whitespace-pre-line">
                    {activeActivity.outcomeSummary}
                  </p>
                )}

                <div className="pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExitToMain}
                    className="px-4 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold hover:opacity-90"
                  >
                    Back to feed
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedActivityId(null);
                      setBrowsingList(true);
                    }}
                    className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    All plans
                  </button>
                </div>
              </div>
            )}

            <div ref={bottomRef} className="h-2" />
          </div>
        </main>

        {/* Bottom Action Dock */}
        {activeActivity.status !== 'completed' && activeActivity.turns.length > 0 && (
          <footer className="shrink-0 bg-white/95 dark:bg-[#0B0D10]/95 backdrop-blur-md border-t border-[#EFF3F4] dark:border-[#23272D]">
            <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                  What do you do?
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[13px] font-semibold text-[#3B82F6]">
                    <span>Have the last word</span>
                    <input
                      type="checkbox"
                      checked={haveLastWord}
                      onChange={(e) => setHaveLastWord(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#3B82F6] cursor-pointer"
                    />
                  </label>
                  {activeActivity.suggestedChoices && activeActivity.suggestedChoices.length > 0 && (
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
              </div>

              {haveLastWord ? (
                <p className="text-[12px] text-[#3B82F6]/90 -mt-1.5">
                  Your next response ends this hangout and awards your final bond change.
                </p>
              ) : (
                <p className="text-[11.5px] text-[#536471] dark:text-[#8B98A5] -mt-1.5">
                  Bond changes are tallied silently and awarded once the hangout finishes.
                </p>
              )}

              {/* 3 Blue AI-Generated Action Cards */}
              {showChoices &&
                activeActivity.suggestedChoices &&
                activeActivity.suggestedChoices.length > 0 && (
                  <div className="space-y-2">
                    {activeActivity.suggestedChoices.map((choice, i) => (
                      <button
                        key={i}
                        type="button"
                        disabled={isWorking}
                        onClick={async () => {
                          if (actionLockRef.current || isWorking) return;
                          actionLockRef.current = true;
                          const finish = haveLastWord;
                          setHaveLastWord(false);
                          try {
                            await onSendActivityTurn(activeActivity.id, choice, finish);
                          } finally {
                            actionLockRef.current = false;
                          }
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-[#2563EB]/90 hover:bg-[#1D4ED8] dark:bg-[#2F6690] dark:hover:bg-[#3A7CA5] text-white text-[14px] font-medium leading-relaxed whitespace-normal break-words disabled:opacity-50 transition-colors shadow-xs"
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                )}

              {/* Toggleable Custom Response Box */}
              {showCustomInput ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const text = draft.trim();
                    if (!text || isWorking || actionLockRef.current) return;
                    actionLockRef.current = true;
                    const finish = haveLastWord;
                    setDraft('');
                    setHaveLastWord(false);
                    try {
                      await onSendActivityTurn(activeActivity.id, text, finish);
                    } finally {
                      actionLockRef.current = false;
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    autoFocus
                    placeholder={
                      haveLastWord ? 'Write your final line...' : 'Write your own response...'
                    }
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[16px] sm:text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || isWorking}
                    className="p-2.5 rounded-full bg-[#3B82F6] text-white disabled:opacity-40"
                    aria-label="Send response"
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
        )}
      </div>
    );
  }

  return (
    <div className="pb-10 lg:pb-12">
      {/* Intro Bar */}
      <div className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
        <p className="text-[13px] text-[#536471] dark:text-[#71767B]">
          Plan 1-on-1 hangouts, training sessions, or rivalries to build bonds. Plans from DMs show up here too.
        </p>
        <button
          type="button"
          onClick={() => {
            setShowCreator((s) => !s);
            if (showCreator) onClearInitialChar();
          }}
          className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold hover:opacity-90 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          New plan
        </button>
      </div>

      {/* Upcoming Races surfaced automatically from JRA_RACE_CALENDAR for Tracen Trainers */}
      {upcomingRaces && upcomingRaces.length > 0 && (
        <div className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-emerald-500/5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-bold text-emerald-700 dark:text-emerald-300">
              Upcoming Trainee Races (JRA Calendar)
            </div>
            {onOpenRaceDay && (
              <button
                type="button"
                onClick={onOpenRaceDay}
                className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
              >
                Open Race Day →
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            {upcomingRaces.slice(0, 3).map((r) => (
              <div
                key={`${r.raceId}-${r.traineeName}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-white/70 dark:bg-[#16181C]/70 px-3 py-2 text-[12px]"
              >
                <div className="min-w-0">
                  <span className="font-black text-emerald-700 dark:text-emerald-300 mr-1.5">
                    {r.grade}
                  </span>
                  <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                    {r.raceName}
                  </span>
                  <span className="text-[#536471] dark:text-[#71767B] ml-1.5">
                    · {r.traineeName} · {r.surface} {r.distance}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#536471] dark:text-[#8B98A5] shrink-0">
                  {r.dateLabel} ({r.daysAway === 0 ? 'Today' : `in ${r.daysAway}d`})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activity Creator */}
      {(showCreator || initialCharId) && (
        <div className="p-4 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#16181C]/70 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA] flex items-center gap-1.5">
              <CalendarHeart className="w-4 h-4 text-[#1D9BF0]" />
              Plan an activity with {chosenChar.name}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSuggesting || isBusy}
                onClick={async () => {
                  setIsSuggesting(true);
                  try {
                    const idea = await onSuggestIdea(chosenChar.id);
                    if (idea) {
                      setTitle(idea.title || '');
                      if (idea.location) setLocation(idea.location);
                      const allowed: ActivityVibe[] = isChosenProtected
                        ? ['chill', 'fun', 'training', 'deep', 'rivalry']
                        : ['chill', 'fun', 'training', 'deep', 'rivalry', 'spicy'];
                      if (idea.vibe && allowed.includes(idea.vibe as ActivityVibe)) {
                        setVibe(idea.vibe as ActivityVibe);
                      } else if (isChosenProtected && idea.vibe === 'spicy') {
                        setVibe('fun');
                      }
                    }
                  } finally {
                    setIsSuggesting(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1D9BF0]/10 hover:bg-[#1D9BF0]/20 text-[#1D9BF0] text-[12px] font-bold disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {isSuggesting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                AI generate
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreator(false);
                  onClearInitialChar();
                }}
                className="text-[#536471] hover:text-[#0F1419] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search & pick character */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#536471] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={charQuery}
                onChange={(e) => setCharQuery(e.target.value)}
                placeholder="Search any of 175 characters..."
                className="w-full pl-9 pr-3 py-1.5 rounded-full bg-white dark:bg-black border border-[#CFD9DE] dark:border-[#2F3336] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {matchingChars.map((c) => {
                const active = chosenChar.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onClearInitialChar();
                      setChosenCharId(c.id);
                    }}
                    className={`shrink-0 inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border text-[12px] font-semibold transition-colors ${
                      active
                        ? 'border-[#1D9BF0] bg-[#1D9BF0]/10 text-[#0F1419] dark:text-white'
                        : 'border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-black text-[#536471] dark:text-[#8B98A5]'
                    }`}
                  >
                    <CharacterAvatar
                      character={c}
                      portraitStyle={getPortraitStyle(c.id)}
                      size="xs"
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex gap-1.5 flex-wrap">
            {ACTIVITY_PRESETS.filter((p) => !(isChosenProtected && p.vibe === 'spicy')).map((p) => (
              <button
                key={p.title}
                type="button"
                onClick={() => {
                  setTitle(p.title);
                  setLocation(p.location);
                  setVibe(isChosenProtected && p.vibe === 'spicy' ? 'fun' : p.vibe);
                }}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-black border border-[#EFF3F4] dark:border-[#2F3336] text-[12px] text-[#0F1419] dark:text-[#E7E9EA] hover:border-[#1D9BF0] transition-colors"
              >
                {p.title}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Activity title (e.g. Rooftop coffee & strategy)"
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-black border border-[#CFD9DE] dark:border-[#2F3336] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Fuchu Station)"
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-black border border-[#CFD9DE] dark:border-[#2F3336] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
            />
          </div>

          {/* Schedule Date & Period (in-universe Simulation Calendar) */}
          <div className="p-3 rounded-xl bg-white dark:bg-black border border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                Schedule date &amp; time
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: 'Today', day: currentDay },
                  { label: 'Tomorrow', day: currentDay + 1 },
                  { label: '+3 days', day: currentDay + 3 },
                ].map((opt) => {
                  const key = dayNumberToSimDate(opt.day, simulationStartDate).dateKey;
                  const active = scheduledDateKey === key;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setScheduledDateKey(key)}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#1D9BF0]/15 text-[#1D9BF0]'
                          : 'bg-[#EFF3F4] dark:bg-[#1D1F23] text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5 items-center">
              <input
                type="date"
                min={minDateKey}
                value={scheduledDateKey}
                onChange={(e) => {
                  if (e.target.value) setScheduledDateKey(e.target.value);
                }}
                aria-label="Scheduled simulation date"
                className="px-3 py-1.5 rounded-lg bg-[#F7F9F9] dark:bg-[#16181C] border border-[#CFD9DE] dark:border-[#2F3336] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
              />
              <div className="flex gap-1.5">
                {PERIOD_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setScheduledPeriod(p.id)}
                    className={`flex-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                      scheduledPeriod === p.id
                        ? 'bg-[#1D9BF0] text-white'
                        : 'bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[#536471] dark:text-[#8B98A5]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="text-[11px] text-[#536471] dark:text-[#71767B]">
              Scheduled for{' '}
              <strong className="text-[#0F1419] dark:text-[#E7E9EA]">
                {dayNumberToSimDate(
                  simDateKeyToDayNumber(
                    scheduledDateKey < minDateKey ? minDateKey : scheduledDateKey,
                    simulationStartDate
                  ),
                  simulationStartDate
                ).formattedFull}{' '}
                · {PERIOD_LABELS[scheduledPeriod]}
              </strong>{' '}
              (won&apos;t auto-start when scheduled)
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex gap-1.5 flex-wrap">
              {VIBE_OPTIONS.filter((v) => !(isChosenProtected && v.id === 'spicy')).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVibe(v.id)}
                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold transition-colors ${
                    vibe === v.id
                      ? 'bg-[#1D9BF0] text-white'
                      : 'bg-white dark:bg-black border border-[#EFF3F4] dark:border-[#2F3336] text-[#536471] dark:text-[#8B98A5]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!title.trim() || isBusy}
                onClick={() => handlePlanSubmit(true)}
                className="px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40"
              >
                Start now
              </button>
              <button
                type="button"
                disabled={!title.trim() || isBusy}
                onClick={() => handlePlanSubmit(false)}
                className="px-4 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold disabled:opacity-40"
              >
                Schedule plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List of Plans grouped cleanly */}
      <div>
        {activities.length === 0 ? (
          <div className="px-6 py-16 text-center text-[14px] text-[#536471] dark:text-[#71767B]">
            No activities planned yet. Schedule one above or talk about making plans in a DM!
          </div>
        ) : (
          (() => {
            const activeList = activities.filter((a) => a.status === 'active');
            const upcomingList = activities
              .filter((a) => a.status === 'planned')
              .sort((a, b) => {
                const da = a.scheduledDay ?? 999999;
                const db = b.scheduledDay ?? 999999;
                return da - db;
              });
            const completedList = activities.filter((a) => a.status === 'completed');

            const renderRow = (act: ActivityPlan) => {
              const char = CHARACTER_BY_ID[act.charId];
              const rel = char ? relations[char.id] : undefined;
              const timing = describePlanTiming({
                scheduledDay: act.scheduledDay,
                scheduledPeriod: act.scheduledPeriod,
                currentDay,
                currentHour,
                epochDateKey: simulationStartDate,
              });
              const timingClass =
                timing.state === 'due' || timing.state === 'overdue'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                  : timing.state === 'approaching'
                    ? 'bg-[#1D9BF0]/10 text-[#1D9BF0] border-[#1D9BF0]/30'
                    : 'bg-[#EFF3F4] dark:bg-[#1D1F23] text-[#536471] dark:text-[#8B98A5] border-transparent';

              return (
                <div
                  key={act.id}
                  className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F9F9]/70 dark:hover:bg-[#16181C]/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {char && (
                      <CharacterAvatar
                        character={char}
                        portraitStyle={getPortraitStyle(char.id)}
                        size="md"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                          {act.title}
                        </span>
                        {rel && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                              rel.statusLabel
                            )}`}
                          >
                            {rel.statusLabel}
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                        with {char?.name ?? 'Trainee'} · {act.location} ·{' '}
                        <span className="capitalize">{act.vibe}</span>
                        {act.status === 'active' && (act.turns?.length ?? 0) > 0 && (
                          <span className="ml-1.5 font-semibold text-amber-600 dark:text-amber-400">
                            · {act.turns.length} {act.turns.length === 1 ? 'message' : 'messages'} saved
                          </span>
                        )}
                      </div>
                      {act.status !== 'completed' && (act.scheduledDay || act.scheduledPeriod) && (
                        <div className="mt-1">
                          <span
                            className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border ${timingClass}`}
                          >
                            {timing.label}
                          </span>
                        </div>
                      )}
                      {act.outcomeSummary && (
                        <p className="mt-1 text-[12px] text-[#536471] dark:text-[#8B98A5] line-clamp-1">
                          {act.outcomeSummary}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isBusy && act.status !== 'completed'}
                    onClick={async () => {
                      setBrowsingList(false);
                      setSelectedActivityId(act.id);
                      if (act.status === 'planned' && act.turns.length === 0) {
                        if (actionLockRef.current || isBusy) return;
                        actionLockRef.current = true;
                        try {
                          await onStartActivity(act.id);
                        } finally {
                          actionLockRef.current = false;
                        }
                      }
                    }}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-bold whitespace-nowrap disabled:opacity-50 ${
                      act.status === 'completed'
                        ? 'border border-[#CFD9DE] dark:border-[#333639] text-[#536471] dark:text-[#8B98A5]'
                        : 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                    }`}
                  >
                    {act.status === 'completed' ? 'View' : act.status === 'active' ? 'Continue' : 'Start'}
                  </button>
                </div>
              );
            };

            return (
              <>
                {activeList.length > 0 && (
                  <section className="border-b border-[#EFF3F4] dark:border-[#2F3336]">
                    <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#1D9BF0] bg-[#F7F9F9]/70 dark:bg-[#0D0F12]">
                      Active now ({activeList.length})
                    </div>
                    <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
                      {activeList.map(renderRow)}
                    </div>
                  </section>
                )}
                {upcomingList.length > 0 && (
                  <section className="border-b border-[#EFF3F4] dark:border-[#2F3336]">
                    <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#536471] dark:text-[#8B98A5] bg-[#F7F9F9]/70 dark:bg-[#0D0F12]">
                      Upcoming scheduled ({upcomingList.length})
                    </div>
                    <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
                      {upcomingList.map(renderRow)}
                    </div>
                  </section>
                )}
                {completedList.length > 0 && (
                  <section>
                    <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#536471] dark:text-[#71767B] bg-[#F7F9F9]/70 dark:bg-[#0D0F12]">
                      Completed ({completedList.length})
                    </div>
                    <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
                      {completedList.map(renderRow)}
                    </div>
                  </section>
                )}
              </>
            );
          })()
        )}
      </div>
    </div>
  );
}
