import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CalendarHeart, CheckCheck, Loader2, Search, Send, UserPlus } from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { getRelationshipBadgeClass } from '../data/initialWorld';
import type {
  CharacterRelation,
  DirectMessage,
  PortraitStyle,
  SuggestedActivityRef,
} from '../types/social';
import { formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

interface MessagesViewProps {
  dms: Record<string, DirectMessage[]>;
  relations: Record<string, CharacterRelation>;
  activeCharId: string | null;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onSelectActiveChar: (charId: string | null) => void;
  onSendDm: (charId: string, text: string) => Promise<void>;
  onSelectCharacterProfile: (charId: string) => void;
  onPlanActivityFromDm: (charId: string, ref?: SuggestedActivityRef) => void;
  sendingCharId: string | null;
}

export function MessagesView({
  dms,
  relations,
  activeCharId,
  getPortraitStyle,
  onSelectActiveChar,
  onSendDm,
  onSelectCharacterProfile,
  onPlanActivityFromDm,
  sendingCharId,
}: MessagesViewProps) {
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const threadIds = useMemo(() => {
    const existing = Object.keys(dms).filter((id) => dms[id]?.length > 0);
    return existing.sort((a, b) => {
      const aTime = new Date(dms[a][dms[a].length - 1].createdAt).getTime();
      const bTime = new Date(dms[b][dms[b].length - 1].createdAt).getTime();
      return bTime - aTime;
    });
  }, [dms]);

  const pickerList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return UMAMUSUME_CHARACTERS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.jpName.toLowerCase().includes(q)
    ).slice(0, 60);
  }, [search]);

  const activeChar = activeCharId ? CHARACTER_BY_ID[activeCharId] : undefined;
  const activeMessages = activeCharId ? dms[activeCharId] ?? [] : [];
  const activeRel = activeCharId ? relations[activeCharId] : undefined;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, sendingCharId, activeCharId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCharId || !draft.trim() || sendingCharId) return;
    const text = draft.trim();
    setDraft('');
    await onSendDm(activeCharId, text);
  };

  return (
    <div className="flex h-[calc(100vh-56px)] lg:h-[calc(100vh-57px)] overflow-hidden pb-14 lg:pb-0">
      <div
        className={`${
          activeCharId ? 'hidden sm:flex' : 'flex'
        } flex-col w-full sm:w-[240px] md:w-[260px] shrink-0 border-r border-[#EFF3F4] dark:border-[#2F3336]`}
      >
        <div className="p-3 border-b border-[#EFF3F4] dark:border-[#2F3336] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
              {showPicker ? 'New message' : `Messages (${threadIds.length})`}
            </span>
            <button
              type="button"
              onClick={() => {
                setShowPicker((v) => !v);
                setSearch('');
              }}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D9BF0] hover:underline whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {showPicker ? 'Back' : 'New'}
            </button>
          </div>
          {showPicker && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#536471] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 175 characters..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-xs text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
              />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
          {showPicker ? (
            pickerList.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectActiveChar(c.id);
                  setShowPicker(false);
                }}
                className="w-full px-3 py-2.5 flex items-center gap-2.5 text-left hover:bg-[#F7F9F9] dark:hover:bg-[#16181C] transition-colors"
              >
                <CharacterAvatar
                  character={c}
                  portraitStyle={getPortraitStyle(c.id)}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                    {c.name}
                  </div>
                  <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                    @{c.handle}
                  </div>
                </div>
              </button>
            ))
          ) : threadIds.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#536471] dark:text-[#71767B]">
              No conversations yet. Click New to message anyone.
            </div>
          ) : (
            threadIds.map((id) => {
              const c = CHARACTER_BY_ID[id];
              if (!c) return null;
              const msgs = dms[id] || [];
              const last = msgs[msgs.length - 1];
              const isSelected = activeCharId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectActiveChar(id)}
                  className={`w-full px-3 py-3 flex items-start gap-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#EFF3F4] dark:bg-[#16181C]'
                      : 'hover:bg-[#F7F9F9] dark:hover:bg-[#080808]'
                  }`}
                >
                  <CharacterAvatar
                    character={c}
                    portraitStyle={getPortraitStyle(c.id)}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                        {c.name}
                      </span>
                      {last && (
                        <span className="text-[11px] text-[#536471] dark:text-[#71767B] shrink-0 tabular-nums">
                          {formatRelativeTime(last.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                      {last?.senderId === 'user' ? 'You: ' : ''}
                      {last?.text}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Pane */}
      <div className={`${activeCharId ? 'flex' : 'hidden sm:flex'} flex-col flex-1 min-w-0`}>
        {!activeChar ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <p className="font-bold text-lg text-[#0F1419] dark:text-[#E7E9EA]">
              Select a message
            </p>
            <p className="mt-1 text-[14px] text-[#536471] dark:text-[#71767B] max-w-xs">
              Chat 1-on-1 with any of the 175 Umamusume characters from GameTora.
            </p>
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="mt-4 px-5 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold transition-colors"
            >
              New message
            </button>
          </div>
        ) : (
          <>
            <div className="px-4 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onSelectActiveChar(null)}
                className="sm:hidden p-1.5 -ml-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectCharacterProfile(activeChar.id)}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
              >
                <CharacterAvatar
                  character={activeChar}
                  portraitStyle={getPortraitStyle(activeChar.id)}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA] group-hover:underline truncate flex items-center gap-1.5">
                    <span className="truncate">{activeChar.name}</span>
                    {activeRel?.statusLabel && (
                      <span
                        className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                          activeRel.statusLabel
                        )}`}
                      >
                        {activeRel.statusLabel}
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                    @{activeChar.handle} · {activeRel?.mood ?? 'Ready'}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onPlanActivityFromDm(activeChar.id)}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
              >
                <CalendarHeart className="w-3.5 h-3.5 text-[#1D9BF0]" />
                Plan
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
              {activeMessages.length === 0 && (
                <div className="py-10 text-center space-y-2">
                  <div className="flex justify-center">
                    <CharacterAvatar
                      character={activeChar}
                      portraitStyle={getPortraitStyle(activeChar.id)}
                      size="lg"
                    />
                  </div>
                  <p className="font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA]">
                    {activeChar.name}
                  </p>
                  <p className="text-[13px] text-[#536471] dark:text-[#71767B] max-w-xs mx-auto">
                    {activeChar.bio}
                  </p>
                </div>
              )}

              {activeMessages.map((msg) => {
                const isUser = msg.senderId === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col animate-post-reveal ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[14px] leading-snug ${
                        isUser
                          ? 'bg-[#1D9BF0] text-white rounded-br-sm'
                          : 'bg-[#EFF3F4] dark:bg-[#2F3336] text-[#0F1419] dark:text-[#E7E9EA] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    {!isUser && msg.suggestedActivity && (
                      <button
                        type="button"
                        onClick={() => onPlanActivityFromDm(activeChar.id, msg.suggestedActivity)}
                        className="mt-1.5 max-w-[82%] text-left px-3.5 py-2 rounded-xl border border-[#1D9BF0]/40 bg-[#1D9BF0]/8 hover:bg-[#1D9BF0]/15 transition-colors flex items-center gap-2.5"
                      >
                        <CalendarHeart className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                            Plan: {msg.suggestedActivity.title}
                          </div>
                          <div className="text-[11px] text-[#536471] dark:text-[#8B98A5] truncate">
                            {msg.suggestedActivity.location} · Tap to start
                          </div>
                        </div>
                      </button>
                    )}
                    <span className="mt-0.5 px-1 text-[11px] text-[#536471] dark:text-[#71767B] inline-flex items-center gap-1">
                      {formatRelativeTime(msg.createdAt)}
                      {isUser && (
                        <>
                          <CheckCheck className="w-3.5 h-3.5 text-[#1D9BF0]" />
                          <span className="text-[#1D9BF0]">Seen</span>
                        </>
                      )}
                      {!isUser && msg.mood ? ` · ${msg.mood}` : ''}
                    </span>
                  </div>
                );
              })}

              {sendingCharId === activeChar.id && (
                <div className="flex items-center gap-2 text-xs text-[#536471] dark:text-[#71767B] px-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D9BF0]" />
                  <span>{activeChar.name} is typing...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2 shrink-0 bg-white dark:bg-black"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Start a new message"
                className="flex-1 min-w-0 px-4 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
              />
              <button
                type="submit"
                disabled={!draft.trim() || Boolean(sendingCharId)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white disabled:opacity-40 transition-colors shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
