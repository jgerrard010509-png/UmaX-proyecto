import { useMemo, useState } from 'react';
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
import { ACTIVITY_PRESETS, getRelationshipBadgeClass } from '../data/initialWorld';
import type {
  ActivityPlan,
  ActivityVibe,
  CharacterRelation,
  PortraitStyle,
  UserPersona,
} from '../types/social';
import { CharacterAvatar } from './CharacterAvatar';

interface ActivitiesViewProps {
  activities: ActivityPlan[];
  relations: Record<string, CharacterRelation>;
  userPersona: UserPersona;
  initialCharId: string | null;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onClearInitialChar: () => void;
  onCreateActivity: (params: {
    charId: string;
    title: string;
    location: string;
    vibe: ActivityVibe;
    startNow?: boolean;
  }) => Promise<void>;
  onStartActivity: (activityId: string) => Promise<void>;
  onSendActivityTurn: (activityId: string, userInput: string, conclude?: boolean) => Promise<void>;
  onSuggestIdea: (charId: string) => Promise<{
    title: string;
    location?: string;
    vibe?: string;
  } | null>;
  onSelectCharacter: (charId: string) => void;
  busyActivityId: string | null;
}

const VIBE_OPTIONS: Array<{ id: ActivityVibe; label: string }> = [
  { id: 'chill', label: 'Chill' },
  { id: 'fun', label: 'Fun' },
  { id: 'training', label: 'Training' },
  { id: 'deep', label: 'Deep talk' },
  { id: 'rivalry', label: 'Rivalry' },
  { id: 'spicy', label: 'Spicy' },
];

export function ActivitiesView({
  activities,
  relations,
  userPersona,
  initialCharId,
  getPortraitStyle,
  onClearInitialChar,
  onCreateActivity,
  onStartActivity,
  onSendActivityTurn,
  onSuggestIdea,
  onSelectCharacter,
  busyActivityId,
}: ActivitiesViewProps) {
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [showCreator, setShowCreator] = useState<boolean>(Boolean(initialCharId));
  const [charQuery, setCharQuery] = useState('');
  const [chosenCharId, setChosenCharId] = useState<string>(initialCharId || 'admire-vega');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [vibe, setVibe] = useState<ActivityVibe>('chill');
  const [draft, setDraft] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [haveLastWord, setHaveLastWord] = useState(false);
  const [showChoices, setShowChoices] = useState(true);
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Keep synced if user clicked "Plan" on a character profile
  const activeCharId = initialCharId || chosenCharId;
  const chosenChar = CHARACTER_BY_ID[activeCharId] || UMAMUSUME_CHARACTERS[0];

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

  const activeActivity =
    activities.find((a) => a.id === selectedActivityId) ||
    activities.find((a) => a.status === 'active') ||
    null;

  const isBusy = busyActivityId !== null;

  const handlePlanSubmit = async (startNow: boolean) => {
    if (!title.trim() || isBusy) return;
    await onCreateActivity({
      charId: chosenChar.id,
      title: title.trim(),
      location: location.trim() || 'Tracen Campus',
      vibe,
      startNow,
    });
    setTitle('');
    setLocation('');
    setShowCreator(false);
    onClearInitialChar();
  };

  if (activeActivity) {
    const char = CHARACTER_BY_ID[activeActivity.charId];
    const rel = char ? relations[char.id] : undefined;
    const isWorking = busyActivityId === activeActivity.id;
    const bondDelta = activeActivity.bondDelta ?? 0;
    const isPositiveBond = bondDelta >= 0;

    return (
      <div className="pb-24 lg:pb-12 flex flex-col min-h-[calc(100vh-53px)]">
        {/* Status AI–style Scene Header with Overlapping Avatars */}
        <div className="sticky top-[53px] z-20 px-4 py-3 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedActivityId(null)}
            className="p-2 -ml-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[#0F1419] dark:text-[#E7E9EA] hover:opacity-80 shrink-0"
            aria-label="Back to plans"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center min-w-0 flex-1">
            <div className="flex items-center -space-x-2.5">
              <div className="ring-2 ring-white dark:ring-black rounded-full">
                <CharacterAvatar userPersona={userPersona} size="sm" />
              </div>
              {char && (
                <button
                  type="button"
                  onClick={() => onSelectCharacter(char.id)}
                  className="ring-2 ring-white dark:ring-black rounded-full hover:scale-105 transition-transform"
                  title={char.name}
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
              <h2 className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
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
            <div className="text-[11px] text-[#536471] dark:text-[#71767B] flex items-center gap-1 truncate max-w-full">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{activeActivity.location}</span>
              <span>·</span>
              <span className="capitalize">{activeActivity.vibe}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedActivityId(null)}
            className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#536471] shrink-0"
            aria-label="Close plan view"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status AI–style Story Transcript (Blue = User, White = Character) */}
        <div className="px-5 py-5 space-y-5 flex-1">
          {activeActivity.turns.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-[15px] text-[#536471] dark:text-[#8B98A5]">
                Ready to meet <strong className="text-[#0F1419] dark:text-[#E7E9EA]">{char?.name}</strong> for &ldquo;{activeActivity.title}&rdquo;?
              </p>
              <button
                type="button"
                disabled={isWorking}
                onClick={() => onStartActivity(activeActivity.id)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold disabled:opacity-50 transition-colors"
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
                    className="border-l-2 border-[#3B82F6] pl-4 py-0.5 text-[15px] italic leading-relaxed text-[#2563EB] dark:text-[#60A5FA]"
                  >
                    {turn.text}
                  </div>
                );
              }
              if (turn.speaker === 'narrator') {
                return (
                  <p
                    key={idx}
                    className="text-[15px] leading-relaxed text-[#272C30] dark:text-[#E7E9EA]"
                  >
                    {turn.text}
                  </p>
                );
              }
              return (
                <p
                  key={idx}
                  className="text-[15px] leading-relaxed text-[#0F1419] dark:text-white font-normal"
                >
                  &ldquo;{turn.text.replace(/^[“"]+|[”"]+$/g, '')}&rdquo;
                </p>
              );
            })
          )}

          {isWorking && (
            <div className="flex items-center gap-2 text-[13px] text-[#3B82F6] pt-1">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{char?.name} is responding...</span>
            </div>
          )}

          {/* Completed Bond Result Summary */}
          {activeActivity.status === 'completed' && (
            <div
              className={`p-4 rounded-2xl border space-y-2 ${
                isPositiveBond
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-rose-500/35 bg-rose-500/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div
                  className={`font-bold text-[14px] flex items-center gap-1.5 ${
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
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[13px] font-extrabold tabular-nums ${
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
                  {isPositiveBond ? `+${bondDelta}%` : `${bondDelta}%`} bond
                </span>
              </div>

              {typeof activeActivity.startingAffinity === 'number' &&
                typeof activeActivity.endingAffinity === 'number' && (
                  <div className="text-[12px] font-semibold text-[#536471] dark:text-[#A1A9B2] tabular-nums">
                    {char?.name ?? 'Bond'}: {activeActivity.startingAffinity}% →{' '}
                    <span className="text-[#0F1419] dark:text-white">
                      {activeActivity.endingAffinity}%
                    </span>
                  </div>
                )}

              {activeActivity.outcomeSummary && (
                <p className="text-[14px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug">
                  {activeActivity.outcomeSummary}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Status AI–style Action Dock */}
        {activeActivity.status !== 'completed' && activeActivity.turns.length > 0 && (
          <div className="sticky bottom-14 lg:bottom-0 z-10 px-4 pt-3 pb-4 bg-white/95 dark:bg-[#0B0D10]/95 backdrop-blur-md border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-3">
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

            {haveLastWord && (
              <p className="text-[12px] text-[#3B82F6]/90 -mt-1.5">
                Your next response ends this hangout and shows how much bond you won or lost.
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
                      onClick={() => {
                        const finish = haveLastWord;
                        setHaveLastWord(false);
                        onSendActivityTurn(activeActivity.id, choice, finish);
                      }}
                      className="w-full text-left px-4 py-3 rounded-xl bg-[#2563EB]/90 hover:bg-[#1D4ED8] dark:bg-[#2F6690] dark:hover:bg-[#3A7CA5] text-white text-[14px] font-medium leading-snug disabled:opacity-50 transition-colors shadow-xs"
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              )}

            {/* Toggleable Custom Response Box */}
            {showCustomInput ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = draft.trim();
                  if (!text || isWorking) return;
                  const finish = haveLastWord;
                  setDraft('');
                  setHaveLastWord(false);
                  onSendActivityTurn(activeActivity.id, text, finish);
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
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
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
        )}
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-12">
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
                      const allowed: ActivityVibe[] = ['chill', 'fun', 'training', 'deep', 'rivalry', 'spicy'];
                      if (idea.vibe && allowed.includes(idea.vibe as ActivityVibe)) {
                        setVibe(idea.vibe as ActivityVibe);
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
            {ACTIVITY_PRESETS.map((p) => (
              <button
                key={p.title}
                type="button"
                onClick={() => {
                  setTitle(p.title);
                  setLocation(p.location);
                  setVibe(p.vibe);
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

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex gap-1.5 flex-wrap">
              {VIBE_OPTIONS.map((v) => (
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
                onClick={() => handlePlanSubmit(false)}
                className="px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] disabled:opacity-40"
              >
                Save plan
              </button>
              <button
                type="button"
                disabled={!title.trim() || isBusy}
                onClick={() => handlePlanSubmit(true)}
                className="px-4 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold disabled:opacity-40"
              >
                Start now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List of Plans */}
      <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
        {activities.length === 0 ? (
          <div className="px-6 py-16 text-center text-[14px] text-[#536471] dark:text-[#71767B]">
            No activities planned yet. Create one above or talk about making plans in a DM!
          </div>
        ) : (
          activities.map((act) => {
            const char = CHARACTER_BY_ID[act.charId];
            const rel = char ? relations[char.id] : undefined;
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
                    </div>
                    {act.outcomeSummary && (
                      <p className="mt-1 text-[12px] text-[#536471] dark:text-[#8B98A5] line-clamp-1">
                        {act.outcomeSummary}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedActivityId(act.id);
                    if (act.status === 'planned' && act.turns.length === 0) {
                      onStartActivity(act.id);
                    }
                  }}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-bold whitespace-nowrap ${
                    act.status === 'completed'
                      ? 'border border-[#CFD9DE] dark:border-[#333639] text-[#536471] dark:text-[#8B98A5]'
                      : 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                  }`}
                >
                  {act.status === 'completed' ? 'View' : act.status === 'active' ? 'Continue' : 'Start'}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
