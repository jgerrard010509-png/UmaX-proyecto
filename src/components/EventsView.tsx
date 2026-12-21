import { useMemo, useState } from 'react';
import {
  Loader2,
  Megaphone,
  Play,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { PRESET_EVENTS } from '../data/initialWorld';
import type {
  PortraitStyle,
  WorldEventItem,
  WorldPreset,
} from '../types/social';
import { formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

interface EventsViewProps {
  currentWorld: WorldPreset;
  events: WorldEventItem[];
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
  onSuggestIdea: (castIds: string[]) => Promise<{
    title: string;
    description?: string;
    tone?: string;
  } | null>;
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
  getPortraitStyle,
  onSwitchWorld,
  onTriggerEvent,
  onStartInteractiveEvent,
  onSendInteractiveEventAction,
  onCloseInteractiveEvent,
  onSuggestIdea,
  isTriggering,
  isPlayingEvent,
}: EventsViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tone, setTone] = useState<WorldEventItem['tone']>('hype');
  const [castIds, setCastIds] = useState<string[]>(['admire-vega', 'gold-ship', 'mejiro-mcqueen']);
  const [castQuery, setCastQuery] = useState('');
  const [actionDraft, setActionDraft] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);

  const activeInteractive = events.find((e) => e.active);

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
      <div className="pb-24 lg:pb-12">
        <div className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[16px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] truncate">
              {activeInteractive.title}
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              {(activeInteractive.castIds || []).map((id) => {
                const c = CHARACTER_BY_ID[id];
                if (!c) return null;
                return (
                  <CharacterAvatar
                    key={id}
                    character={c}
                    portraitStyle={getPortraitStyle(id)}
                    size="xs"
                  />
                );
              })}
              <span className="text-[12px] text-[#536471] dark:text-[#71767B] capitalize ml-1">
                {activeInteractive.tone} scene
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onCloseInteractiveEvent(activeInteractive.id)}
            className="px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#536471] hover:text-[#0F1419] dark:hover:text-white"
          >
            Exit
          </button>
        </div>

        <div className="px-4 py-4 space-y-3 min-h-[260px]">
          {(activeInteractive.turns || []).map((t, idx) => {
            if (t.speaker === 'narrator') {
              return (
                <div
                  key={idx}
                  className="text-[13px] italic text-[#536471] dark:text-[#8B98A5] bg-[#F7F9F9] dark:bg-[#16181C] px-3.5 py-2.5 rounded-xl border border-[#EFF3F4] dark:border-[#2F3336]"
                >
                  {t.text}
                </div>
              );
            }
            if (t.speaker === 'user') {
              return (
                <div key={idx} className="flex justify-end">
                  <div className="max-w-[82%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-[#1D9BF0] text-white text-[14px]">
                    {t.text}
                  </div>
                </div>
              );
            }
            const ch = t.charId ? CHARACTER_BY_ID[t.charId] : undefined;
            return (
              <div key={idx} className="flex items-start gap-2.5">
                {ch && (
                  <CharacterAvatar
                    character={ch}
                    portraitStyle={getPortraitStyle(ch.id)}
                    size="sm"
                  />
                )}
                <div className="max-w-[82%]">
                  <div className="text-[11px] font-bold text-[#536471] dark:text-[#8B98A5] mb-0.5">
                    {ch?.name ?? 'Trainee'}
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl rounded-tl-sm bg-[#EFF3F4] dark:bg-[#202327] text-[#0F1419] dark:text-[#E7E9EA] text-[14px]">
                    {t.text}
                  </div>
                </div>
              </div>
            );
          })}
          {isPlayingEvent && (
            <div className="flex items-center gap-2 text-[13px] text-[#1D9BF0]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Directing next beat...</span>
            </div>
          )}
        </div>

        <div className="px-4 pt-3 pb-4 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-3">
          {activeInteractive.suggestedActions && activeInteractive.suggestedActions.length > 0 && (
            <div className="space-y-1.5">
              {activeInteractive.suggestedActions.map((choice, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={isPlayingEvent}
                  onClick={() => onSendInteractiveEventAction(activeInteractive.id, choice)}
                  className="w-full text-left px-3.5 py-2 rounded-xl border border-[#CFD9DE] dark:border-[#333639] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C] disabled:opacity-50"
                >
                  {choice}
                </button>
              ))}
            </div>
          )}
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
              placeholder="Write your own move or reply..."
              className="flex-1 px-4 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
            />
            <button
              type="submit"
              disabled={!actionDraft.trim() || isPlayingEvent}
              className="p-2.5 rounded-full bg-[#1D9BF0] text-white disabled:opacity-40"
              aria-label="Send action"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-12 divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
      {/* Event Director */}
      <section className="px-4 py-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
              Interactive Events
            </h2>
            <p className="text-[13px] text-[#536471] dark:text-[#71767B] mt-0.5">
              Play live scenes with chosen characters based on their personalities, or broadcast a breaking event across UmaX.
            </p>
          </div>
          <button
            type="button"
            disabled={isSuggesting || isTriggering || isPlayingEvent}
            onClick={async () => {
              setIsSuggesting(true);
              try {
                const idea = await onSuggestIdea(castIds.length > 0 ? castIds : ['gold-ship', 'mejiro-mcqueen']);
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
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D9BF0]/10 hover:bg-[#1D9BF0]/20 text-[#1D9BF0] text-[12px] font-bold disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isSuggesting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            AI generate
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
            rows={2}
            placeholder="What happens in this scene?"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0] resize-none"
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
      </section>

      {/* Preset Scenarios */}
      <section className="px-4 py-5 space-y-3">
        <h3 className="text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
          Quick scenarios
        </h3>
        <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336] border border-[#EFF3F4] dark:border-[#2F3336] rounded-2xl overflow-hidden">
          {PRESET_EVENTS.map((ev) => (
            <div key={ev.title} className="p-3.5 space-y-2 hover:bg-[#F7F9F9]/60 dark:hover:bg-[#16181C]/60 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                    {ev.title}
                  </div>
                  <p className="text-[12px] text-[#536471] dark:text-[#71767B] mt-0.5 leading-snug">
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
                    onClick={() =>
                      onTriggerEvent({
                        title: ev.title,
                        description: ev.description,
                        tone: ev.tone,
                        castIds: ev.suggestedCast,
                      })
                    }
                    className="px-3 py-1 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] disabled:opacity-40"
                  >
                    Post wave
                  </button>
                  <button
                    type="button"
                    disabled={isTriggering || isPlayingEvent}
                    onClick={() =>
                      onStartInteractiveEvent({
                        title: ev.title,
                        description: ev.description,
                        tone: ev.tone,
                        castIds: ev.suggestedCast || castIds,
                      })
                    }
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
