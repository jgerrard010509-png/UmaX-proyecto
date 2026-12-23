import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarHeart,
  Check,
  CheckCheck,
  Compass,
  ExternalLink,
  ImagePlus,
  Loader2,
  Search,
  Send,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { formatBondDelta, getRelationshipBadgeClass } from '../data/initialWorld';
import { CANON_GROUP_PRESETS } from '../data/starterFeedPool';
import type {
  CharacterRelation,
  DirectMessage,
  GroupChat,
  PortraitStyle,
  SuggestedActivityRef,
} from '../types/social';
import { formatRelativeTime } from '../utils/format';
import {
  MAX_DM_IMAGES,
  compressImageFileToDataUrl,
  computeFileFingerprint,
  extractClipboardImageFiles,
  getNormalizedImageList,
  type PreparedAttachment,
} from '../utils/attachments';
import { apiUploadImage } from '../utils/api';
import { CharacterAvatar } from './CharacterAvatar';
import type { LightboxImageData } from './ImageViewerModal';
import { MultiImageGrid } from './MultiImageGrid';

interface MessagesViewProps {
  dms: Record<string, DirectMessage[]>;
  groupChats: GroupChat[];
  relations: Record<string, CharacterRelation>;
  activeCharId: string | null;
  activeGroupId: string | null;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onSelectActiveChar: (charId: string | null) => void;
  onSelectActiveGroup: (groupId: string | null) => void;
  onSendDm: (charId: string, text: string, imageUrl?: string, imageUrls?: string[]) => Promise<void>;
  onCreateGroupChat: (name: string, memberIds: string[]) => void;
  onSendGroupMessage: (groupId: string, text: string, imageUrl?: string, imageUrls?: string[]) => Promise<void>;
  onSelectCharacterProfile: (charId: string) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  onPlanActivityFromDm: (charId: string, ref?: SuggestedActivityRef) => void;
  onPlanEventFromGroup: (memberIds: string[]) => void;
  sendingCharId: string | null;
  sendingGroupId: string | null;
  autoDmsEnabled?: boolean;
  onToggleAutoDms?: () => void;
  onRequestAutoDm?: () => void;
}

interface MessageGroup {
  key: string;
  senderId: string;
  messages: DirectMessage[];
}

function groupMessages(msgs: DirectMessage[]): MessageGroup[] {
  const groups: MessageGroup[] = [];
  for (const m of msgs) {
    const prev = groups[groups.length - 1];
    const sameGroup =
      prev &&
      prev.senderId === m.senderId &&
      ((m.groupId && prev.messages[0]?.groupId === m.groupId) ||
        (!m.groupId &&
          !prev.messages[0]?.groupId &&
          Math.abs(
            new Date(m.createdAt).getTime() -
              new Date(prev.messages[prev.messages.length - 1].createdAt).getTime()
          ) < 60_000));
    if (sameGroup) {
      prev.messages.push(m);
    } else {
      groups.push({ key: m.groupId || m.id, senderId: m.senderId, messages: [m] });
    }
  }
  return groups;
}

// Image compression & validation handled by src/utils/attachments.ts

export function MessagesView({
  dms,
  groupChats,
  relations,
  activeCharId,
  activeGroupId,
  getPortraitStyle,
  onSelectActiveChar,
  onSelectActiveGroup,
  onSendDm,
  onCreateGroupChat,
  onSendGroupMessage,
  onSelectCharacterProfile,
  onOpenImage,
  onPlanActivityFromDm,
  onPlanEventFromGroup,
  sendingCharId,
  sendingGroupId,
  autoDmsEnabled = true,
  onToggleAutoDms,
  onRequestAutoDm,
}: MessagesViewProps) {
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [draftImages, setDraftImages] = useState<PreparedAttachment[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [pickerMode, setPickerMode] = useState<'none' | 'dm' | 'group'>('none');
  const [groupNameDraft, setGroupNameDraft] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const threadItems = useMemo(() => {
    const existingDmIds = new Set(
      Object.keys(dms).filter((id) => (dms[id]?.length ?? 0) > 0)
    );
    const dmEntries = Array.from(existingDmIds).map((id) => {
      const msgs = dms[id];
      const last = msgs[msgs.length - 1];
      return {
        kind: 'dm' as const,
        id,
        lastAt: last ? new Date(last.createdAt).getTime() : 0,
        preview: `${last?.senderId === 'user' ? 'You: ' : ''}${last?.text || ''}`,
        createdAt: last?.createdAt || '',
      };
    });
    const mutualEmptyEntries = Object.keys(relations)
      .filter((id) => {
        if (existingDmIds.has(id) || !CHARACTER_BY_ID[id]) return false;
        const r = relations[id];
        return Boolean(r?.following && r?.followsUser);
      })
      .map((id) => {
        const r = relations[id];
        const ts = r?.lastInteractedAt ? new Date(r.lastInteractedAt).getTime() : 0;
        return {
          kind: 'dm' as const,
          id,
          lastAt: ts > 0 ? Math.min(ts, Date.now() - 10_000) : 0,
          preview: 'Mutuals · Say hi!',
          createdAt: r?.lastInteractedAt || '',
        };
      });
    const gcEntries = groupChats.map((g) => {
      const last = g.messages[g.messages.length - 1];
      const speakerName =
        !last
          ? ''
          : last.senderId === 'user'
            ? 'You: '
            : `${CHARACTER_BY_ID[last.senderId]?.name?.split(' ')[0] || 'Uma'}: `;
      return {
        kind: 'group' as const,
        id: g.id,
        group: g,
        lastAt: new Date(last?.createdAt || g.createdAt).getTime(),
        preview: last ? `${speakerName}${last.text}` : `${g.memberIds.length} members · Say hi!`,
        createdAt: last?.createdAt || g.createdAt,
      };
    });
    return [...dmEntries, ...gcEntries, ...mutualEmptyEntries].sort(
      (a, b) => b.lastAt - a.lastAt
    );
  }, [dms, groupChats, relations]);

  const pickerList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return UMAMUSUME_CHARACTERS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.jpName.toLowerCase().includes(q)
    )
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 80);
  }, [search]);

  const activeChar = activeCharId ? CHARACTER_BY_ID[activeCharId] : undefined;
  const activeGroup = activeGroupId ? groupChats.find((g) => g.id === activeGroupId) : undefined;
  const activeMessages = activeCharId ? dms[activeCharId] ?? [] : [];
  const activeRel = activeCharId ? relations[activeCharId] : undefined;
  const groupedMessages = useMemo(() => groupMessages(activeMessages), [activeMessages]);

  const latestStatusMsg = useMemo(() => {
    for (let i = activeMessages.length - 1; i >= 0; i--) {
      const m = activeMessages[i];
      if (m.senderId !== 'user' && (m.mood || typeof m.delta === 'number')) {
        return m;
      }
    }
    return null;
  }, [activeMessages]);

  const stripMood = latestStatusMsg?.mood || activeRel?.mood;
  const stripReason = latestStatusMsg?.deltaReason || activeRel?.lastReason;
  const stripDelta =
    typeof latestStatusMsg?.delta === 'number' ? latestStatusMsg.delta : activeRel?.lastDelta;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [
    activeMessages.length,
    activeGroup?.messages.length,
    sendingCharId,
    sendingGroupId,
    activeCharId,
    activeGroupId,
  ]);

  const addImageFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setAttachmentError(null);
    const remaining = MAX_DM_IMAGES - draftImages.length;
    if (remaining <= 0) {
      setAttachmentError(`Maximum ${MAX_DM_IMAGES} images per message.`);
      return;
    }
    const existingFingerprints = new Set(draftImages.map((a) => a.fingerprint));
    const slice = files.slice(0, remaining);
    if (files.length > remaining) {
      setAttachmentError(`Only up to ${MAX_DM_IMAGES} images can be attached per message.`);
    }
    setUploadingImage(true);
    try {
      const next: PreparedAttachment[] = [];
      for (const file of slice) {
        const fingerprint = await computeFileFingerprint(file);
        if (existingFingerprints.has(fingerprint)) {
          setAttachmentError('Skipped duplicate image.');
          continue;
        }
        const dataUrl = await compressImageFileToDataUrl(file, 1080);
        let finalUrl = dataUrl;
        try {
          const uploaded = await apiUploadImage(dataUrl, 'dm');
          if (uploaded?.url) finalUrl = uploaded.url;
        } catch (uploadErr) {
          const msg = uploadErr instanceof Error ? uploadErr.message : 'Upload failed.';
          setAttachmentError(msg);
          continue;
        }
        existingFingerprints.add(fingerprint);
        next.push({ url: finalUrl, fingerprint, name: file.name || 'pasted-image' });
      }
      if (next.length > 0) {
        setDraftImages((prev) => [...prev, ...next].slice(0, MAX_DM_IMAGES));
      }
    } catch (err) {
      setAttachmentError(err instanceof Error ? err.message : 'Could not attach image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleComposerPaste = (e: React.ClipboardEvent) => {
    const pasted = extractClipboardImageFiles(e);
    if (pasted.length > 0) {
      e.preventDefault();
      void addImageFiles(pasted);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if ((!text && draftImages.length === 0) || uploadingImage) return;
    const urls = draftImages.map((a) => a.url);
    const primaryUrl = urls[0];
    if (activeGroup && !sendingGroupId) {
      setDraft('');
      setDraftImages([]);
      setAttachmentError(null);
      await onSendGroupMessage(
        activeGroup.id,
        text || '(sent a photo)',
        primaryUrl,
        urls.length > 0 ? urls : undefined
      );
      return;
    }
    if (activeCharId && !sendingCharId) {
      setDraft('');
      setDraftImages([]);
      setAttachmentError(null);
      await onSendDm(
        activeCharId,
        text || '(sent a photo)',
        primaryUrl,
        urls.length > 0 ? urls : undefined
      );
    }
  };

  const handleAttachFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;
    await addImageFiles(files);
  };

  const toggleMember = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 5 ? [...prev, id] : prev
    );
  };

  const handleConfirmCreateGroup = () => {
    if (selectedMemberIds.length < 2) return;
    const defaultName = selectedMemberIds
      .slice(0, 3)
      .map((id) => CHARACTER_BY_ID[id]?.name?.split(' ')[0] || id)
      .join(', ');
    onCreateGroupChat(groupNameDraft.trim() || defaultName, selectedMemberIds);
    setGroupNameDraft('');
    setSelectedMemberIds([]);
    setPickerMode('none');
    setSearch('');
  };

  const hasActivePane = Boolean(activeChar || activeGroup);

  return (
    <div className="flex h-[calc(100vh-56px)] lg:h-[calc(100vh-57px)] overflow-hidden pb-14 lg:pb-0">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={handleAttachFile}
      />
      {/* Thread List / DM & Group Picker */}
      <div
        className={`${
          hasActivePane ? 'hidden sm:flex' : 'flex'
        } flex-col w-full sm:w-[245px] md:w-[265px] shrink-0 border-r border-[#EFF3F4] dark:border-[#2F3336]`}
      >
        <div className="p-3 border-b border-[#EFF3F4] dark:border-[#2F3336] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
              {pickerMode === 'dm'
                ? 'New message'
                : pickerMode === 'group'
                  ? 'New group'
                  : `Chats (${threadItems.length})`}
            </span>
            {pickerMode !== 'none' ? (
              <button
                type="button"
                onClick={() => {
                  setPickerMode('none');
                  setSearch('');
                }}
                className="text-[12px] font-semibold text-[#1D9BF0] hover:underline whitespace-nowrap"
              >
                Back
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPickerMode('group');
                    setSearch('');
                  }}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D9BF0] hover:underline whitespace-nowrap"
                  title="Create a group chat"
                >
                  <Users className="w-3.5 h-3.5" />
                  Group
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPickerMode('dm');
                    setSearch('');
                  }}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D9BF0] hover:underline whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  New
                </button>
              </div>
            )}
          </div>

          {pickerMode === 'none' && onToggleAutoDms && (
            <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
              <button
                type="button"
                onClick={onToggleAutoDms}
                className={`font-semibold transition-colors ${
                  autoDmsEnabled
                    ? 'text-emerald-600 dark:text-[#22C55E]'
                    : 'text-[#536471] dark:text-[#71767B]'
                }`}
                title="Let Umas text you first spontaneously"
              >
                Auto-texts: {autoDmsEnabled ? 'On' : 'Off'}
              </button>
              {onRequestAutoDm && threadItems.length > 0 && (
                <button
                  type="button"
                  onClick={onRequestAutoDm}
                  className="text-[#1D9BF0] hover:underline font-semibold"
                  title="Have a mutual or contact text you right now"
                >
                  Trigger text
                </button>
              )}
            </div>
          )}

          {pickerMode === 'group' && (
            <div className="space-y-2">
              <input
                type="text"
                value={groupNameDraft}
                onChange={(e) => setGroupNameDraft(e.target.value)}
                placeholder="Group name (optional)"
                className="w-full px-3 py-1.5 rounded-xl bg-[#EFF3F4] dark:bg-[#202327] text-xs text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
              />
              <div className="flex flex-wrap gap-1">
                {CANON_GROUP_PRESETS.slice(0, 6).map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      onCreateGroupChat(preset.name, preset.memberIds);
                      setPickerMode('none');
                      setSearch('');
                    }}
                    className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#1D9BF0]/10 hover:bg-[#1D9BF0]/20 text-[#1D9BF0] transition-colors"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#536471]">
                <span>Pick 2–5 Umas ({selectedMemberIds.length}/5)</span>
                <button
                  type="button"
                  disabled={selectedMemberIds.length < 2}
                  onClick={handleConfirmCreateGroup}
                  className="px-2.5 py-1 rounded-full bg-[#1D9BF0] text-white font-bold disabled:opacity-40"
                >
                  Create
                </button>
              </div>
            </div>
          )}

          {pickerMode !== 'none' && (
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
          {pickerMode !== 'none' ? (
            pickerList.map((c) => {
              const checked = selectedMemberIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (pickerMode === 'group') {
                      toggleMember(c.id);
                    } else {
                      onSelectActiveGroup(null);
                      onSelectActiveChar(c.id);
                      setPickerMode('none');
                    }
                  }}
                  className={`w-full px-3 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
                    pickerMode === 'group' && checked
                      ? 'bg-[#1D9BF0]/10'
                      : 'hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
                  }`}
                >
                  <CharacterAvatar
                    character={c}
                    portraitStyle={getPortraitStyle(c.id)}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                      {c.name}
                    </div>
                    <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                      @{c.handle}
                    </div>
                  </div>
                  {pickerMode === 'group' && checked && (
                    <Check className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                  )}
                </button>
              );
            })
          ) : threadItems.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#536471] dark:text-[#71767B] leading-relaxed">
              No chats yet. Tap <strong>New</strong> for a DM or <strong>Group</strong> to chat with a squad.
            </div>
          ) : (
            threadItems.map((item) => {
              if (item.kind === 'group') {
                const g = item.group;
                const isSelected = activeGroupId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSelectActiveChar(null);
                      onSelectActiveGroup(g.id);
                    }}
                    className={`w-full px-3 py-3 flex items-start gap-2.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#EFF3F4] dark:bg-[#16181C]'
                        : 'hover:bg-[#F7F9F9] dark:hover:bg-[#080808]'
                    }`}
                  >
                    <div className="flex items-center -space-x-2 shrink-0 pt-0.5">
                      {g.memberIds.slice(0, 2).map((mid) => {
                        const mc = CHARACTER_BY_ID[mid];
                        if (!mc) return null;
                        return (
                          <CharacterAvatar
                            key={mid}
                            character={mc}
                            portraitStyle={getPortraitStyle(mid)}
                            size="xs"
                            className="ring-2 ring-white dark:ring-black"
                          />
                        );
                      })}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                          {g.name}
                        </span>
                        <span className="text-[11px] text-[#536471] dark:text-[#71767B] shrink-0 tabular-nums">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                        {item.preview}
                      </p>
                    </div>
                  </button>
                );
              }
              const c = CHARACTER_BY_ID[item.id];
              if (!c) return null;
              const isSelected = !activeGroupId && activeCharId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectActiveGroup(null);
                    onSelectActiveChar(item.id);
                  }}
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
                      <span className="text-[11px] text-[#536471] dark:text-[#71767B] shrink-0 tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                      {item.preview}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Pane */}
      <div className={`${hasActivePane ? 'flex' : 'hidden sm:flex'} flex-col flex-1 min-w-0`}>
        {activeGroup ? (
          <>
            {/* Group Chat Header */}
            <div className="px-4 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-3 shrink-0 bg-white dark:bg-black">
              <button
                type="button"
                onClick={() => onSelectActiveGroup(null)}
                className="sm:hidden p-1.5 -ml-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center -space-x-2 shrink-0">
                {activeGroup.memberIds.slice(0, 4).map((mid) => {
                  const mc = CHARACTER_BY_ID[mid];
                  if (!mc) return null;
                  return (
                    <button
                      key={mid}
                      type="button"
                      onClick={() => onSelectCharacterProfile(mid)}
                      title={mc.name}
                      className="rounded-full ring-2 ring-white dark:ring-black hover:z-10"
                    >
                      <CharacterAvatar
                        character={mc}
                        portraitStyle={getPortraitStyle(mid)}
                        size="xs"
                      />
                    </button>
                  );
                })}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA] truncate">
                  {activeGroup.name}
                </div>
                <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                  {activeGroup.memberIds
                    .map((id) => CHARACTER_BY_ID[id]?.name?.split(' ')[0] || id)
                    .join(', ')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onPlanEventFromGroup(activeGroup.memberIds)}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-[#1D9BF0]" />
                Group Event
              </button>
              <button
                type="button"
                onClick={() => onSelectActiveGroup(null)}
                title="Close chat"
                aria-label="Close chat"
                className="hidden sm:inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] hover:text-[#0F1419] dark:hover:text-[#E7E9EA] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Group Chat Messages */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3.5">
              {activeGroup.messages.length === 0 && (
                <div className="py-10 text-center space-y-2">
                  <p className="font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA]">
                    {activeGroup.name} is live!
                  </p>
                  <p className="text-[13px] text-[#536471] dark:text-[#71767B] max-w-xs mx-auto">
                    Send a message to spark banter, gossip, or plan an outing with everyone in the group.
                  </p>
                </div>
              )}

              {activeGroup.messages.map((m) => {
                const isUser = m.senderId === 'user';
                const senderChar = !isUser ? CHARACTER_BY_ID[m.senderId] : undefined;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col animate-post-reveal ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    {!isUser && senderChar && (
                      <span className="ml-8 mb-0.5 text-[11px] font-semibold text-[#536471] dark:text-[#8B98A5]">
                        {senderChar.name}
                      </span>
                    )}
                    <div
                      className={`flex items-end gap-2 max-w-[88%] ${
                        isUser ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {!isUser && senderChar && (
                        <button
                          type="button"
                          onClick={() => onSelectCharacterProfile(senderChar.id)}
                          className="shrink-0 mb-0.5 rounded-full hover:opacity-90"
                        >
                          <CharacterAvatar
                            character={senderChar}
                            portraitStyle={getPortraitStyle(senderChar.id)}
                            size="xs"
                          />
                        </button>
                      )}
                      <div
                        className={`flex flex-col gap-1.5 ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        {m.text && m.text !== '(sent a photo)' && (
                          <div
                            className={`px-3.5 py-2 text-[14px] leading-snug break-words rounded-2xl ${
                              isUser
                                ? 'bg-[#1D9BF0] text-white rounded-br-sm'
                                : 'bg-[#EFF3F4] dark:bg-[#202327] text-[#0F1419] dark:text-[#E7E9EA] rounded-bl-sm'
                            }`}
                          >
                            {m.text}
                          </div>
                        )}
                        {(() => {
                          const imgs = getNormalizedImageList(m);
                          if (imgs.length === 0) return null;
                          return (
                            <div className="space-y-1 max-w-[260px]">
                              <MultiImageGrid
                                images={imgs}
                                compact
                                authorName={isUser ? 'You' : senderChar?.name || 'Uma'}
                                authorHandle={isUser ? 'you' : senderChar?.handle || 'tracen'}
                                caption={m.text !== '(sent a photo)' ? m.text : undefined}
                                credit={m.imageCredit}
                                sourceUrl={m.imageSourceUrl}
                                onOpenImage={onOpenImage}
                              />
                              {m.imageCredit && (
                                <div className="text-[10.5px] text-[#536471] dark:text-[#8B98A5] px-1">
                                  {m.imageSourceUrl ? (
                                    <a
                                      href={m.imageSourceUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 hover:underline"
                                    >
                                      {m.imageCredit}
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  ) : (
                                    m.imageCredit
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })}

              {sendingGroupId === activeGroup.id && (
                <div className="flex items-center gap-2 text-xs text-[#536471] dark:text-[#71767B] pl-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D9BF0]" />
                  <span>Members are typing...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Group Mood & Bond Delta Strip */}
            {(activeGroup.lastMoodSummary || (activeGroup.lastDeltas?.length ?? 0) > 0) && (
              <div className="px-4 py-2 border-t border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0D0F12] space-y-1 shrink-0">
                {activeGroup.lastMoodSummary && (
                  <div className="text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] truncate">
                    {activeGroup.lastMoodSummary}
                  </div>
                )}
                {activeGroup.lastDeltas && activeGroup.lastDeltas.length > 0 && (
                  <div className="flex items-center gap-3 flex-wrap">
                    {activeGroup.lastDeltas.map((d) => {
                      const mc = CHARACTER_BY_ID[d.charId];
                      if (!mc) return null;
                      return (
                        <span
                          key={d.charId}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F1419] dark:text-[#E7E9EA]"
                          title={d.reason || d.mood}
                        >
                          <span className="truncate max-w-[90px]">
                            {mc.name.split(' ')[0]}
                          </span>
                          <span
                            className={`tabular-nums ${
                              d.delta > 0
                                ? 'text-emerald-600 dark:text-[#22C55E]'
                                : d.delta < 0
                                  ? 'text-rose-600 dark:text-[#F43F5E]'
                                  : 'text-[#536471]'
                            }`}
                          >
                            {formatBondDelta(d.delta)}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div
              onPaste={handleComposerPaste}
              className="border-t border-[#EFF3F4] dark:border-[#2F3336] shrink-0 bg-white dark:bg-black"
            >
              {(draftImages.length > 0 || uploadingImage || attachmentError) && (
                <div className="px-3 pt-2.5 space-y-1.5">
                  {draftImages.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      {draftImages.map((att, idx) => (
                        <div key={att.fingerprint + idx} className="relative inline-block">
                          <img
                            src={att.url}
                            alt={att.name || `Attachment ${idx + 1}`}
                            className="h-14 w-14 object-cover rounded-xl border border-[#CFD9DE] dark:border-[#2F3336]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraftImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white flex items-center justify-center"
                            aria-label={`Remove attachment ${idx + 1}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      {uploadingImage && (
                        <div className="h-14 w-14 rounded-xl border border-[#CFD9DE] dark:border-[#2F3336] flex items-center justify-center">
                          <Loader2 className="w-4 h-4 animate-spin text-[#1D9BF0]" />
                        </div>
                      )}
                    </div>
                  )}
                  {draftImages.length === 0 && uploadingImage && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#1D9BF0]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading image...</span>
                    </div>
                  )}
                  {attachmentError && (
                    <div className="text-[11px] font-medium text-rose-600 dark:text-[#F43F5E]">
                      {attachmentError}
                    </div>
                  )}
                </div>
              )}
              <form onSubmit={handleSubmit} className="p-3 flex items-center gap-2">
                <button
                  type="button"
                  disabled={uploadingImage || draftImages.length >= MAX_DM_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-40 shrink-0"
                  title={`Attach images (up to ${MAX_DM_IMAGES}) or paste with Ctrl+V`}
                  aria-label="Attach images"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onPaste={handleComposerPaste}
                  placeholder={`Message ${activeGroup.name}...`}
                  className="flex-1 min-w-0 px-4 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
                <button
                  type="submit"
                  disabled={
                    (!draft.trim() && draftImages.length === 0) ||
                    uploadingImage ||
                    Boolean(sendingGroupId)
                  }
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white disabled:opacity-40 transition-colors shrink-0"
                  aria-label="Send group message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        ) : !activeChar ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <p className="font-bold text-lg text-[#0F1419] dark:text-[#E7E9EA]">
              Select a conversation
            </p>
            <p className="mt-1 text-[14px] text-[#536471] dark:text-[#71767B] max-w-xs">
              Chat 1-on-1 with any of the 175 characters or start a multi-Uma group chat.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPickerMode('dm')}
                className="px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold transition-colors"
              >
                New message
              </button>
              <button
                type="button"
                onClick={() => setPickerMode('group')}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#0F1419] dark:text-[#E7E9EA] text-[13px] font-bold hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors"
              >
                New group
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Compact Status AI Header */}
            <div className="px-4 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-3 shrink-0 bg-white dark:bg-black">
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
                    @{activeChar.handle}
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
              <button
                type="button"
                onClick={() => onSelectActiveChar(null)}
                title="Close chat"
                aria-label="Close chat"
                className="hidden sm:inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] hover:text-[#0F1419] dark:hover:text-[#E7E9EA] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Grouped Multi-Bubble Chat Feed */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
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

              {groupedMessages.map((group) => {
                const isUser = group.senderId === 'user';
                const lastMsg = group.messages[group.messages.length - 1];
                const activityRef = !isUser ? lastMsg?.suggestedActivity : undefined;

                return (
                  <div
                    key={group.key}
                    className={`flex flex-col animate-post-reveal ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`flex items-end gap-2 max-w-[88%] ${
                        isUser ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {!isUser && (
                        <button
                          type="button"
                          onClick={() => onSelectCharacterProfile(activeChar.id)}
                          className="shrink-0 mb-0.5 rounded-full hover:opacity-90"
                        >
                          <CharacterAvatar
                            character={activeChar}
                            portraitStyle={getPortraitStyle(activeChar.id)}
                            size="xs"
                          />
                        </button>
                      )}
                      <div
                        className={`flex flex-col gap-1 ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        {group.messages.map((m, idx) => {
                          const isLast = idx === group.messages.length - 1;
                          return (
                            <div
                              key={m.id}
                              className={`flex flex-col gap-1.5 ${
                                isUser ? 'items-end' : 'items-start'
                              }`}
                            >
                              {m.text && m.text !== '(sent a photo)' && (
                                <div
                                  className={`px-3.5 py-2 text-[14px] leading-snug break-words ${
                                    isUser
                                      ? `bg-[#1D9BF0] text-white rounded-2xl ${
                                          isLast ? 'rounded-br-sm' : ''
                                        }`
                                      : `bg-[#EFF3F4] dark:bg-[#202327] text-[#0F1419] dark:text-[#E7E9EA] rounded-2xl ${
                                          isLast ? 'rounded-bl-sm' : ''
                                        }`
                                  }`}
                                >
                                  {m.text}
                                </div>
                              )}
                              {(() => {
                                const imgs = getNormalizedImageList(m);
                                if (imgs.length === 0) return null;
                                return (
                                  <div className="space-y-1 max-w-[260px]">
                                    <MultiImageGrid
                                      images={imgs}
                                      compact
                                      authorName={isUser ? 'You' : activeChar.name}
                                      authorHandle={isUser ? 'you' : activeChar.handle}
                                      caption={m.text !== '(sent a photo)' ? m.text : undefined}
                                      credit={m.imageCredit}
                                      sourceUrl={m.imageSourceUrl}
                                      onOpenImage={onOpenImage}
                                    />
                                    {m.imageCredit && (
                                      <div className="text-[10.5px] text-[#536471] dark:text-[#8B98A5] px-1">
                                        {m.imageSourceUrl ? (
                                          <a
                                            href={m.imageSourceUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 hover:underline"
                                          >
                                            {m.imageCredit}
                                            <ExternalLink className="w-2.5 h-2.5" />
                                          </a>
                                        ) : (
                                          m.imageCredit
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {activityRef && (
                      <button
                        type="button"
                        onClick={() => onPlanActivityFromDm(activeChar.id, activityRef)}
                        className="mt-2 ml-8 max-w-[82%] p-3 rounded-2xl border border-[#1D9BF0]/30 bg-[#1D9BF0]/5 hover:bg-[#1D9BF0]/10 text-left transition-colors"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1D9BF0] uppercase tracking-wider">
                          <CalendarHeart className="w-3.5 h-3.5" />
                          Suggested plan
                        </div>
                        <div className="mt-0.5 text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                          {activityRef.title}
                        </div>
                        <div className="text-[12px] text-[#536471] dark:text-[#8B98A5]">
                          {activityRef.location} · {activityRef.vibe}
                        </div>
                      </button>
                    )}

                    <span
                      className={`mt-1 text-[11px] text-[#536471] dark:text-[#71767B] inline-flex items-center gap-1 ${
                        isUser ? 'pr-1' : 'pl-8'
                      }`}
                    >
                      {formatRelativeTime(lastMsg.createdAt)}
                      {isUser && (
                        <>
                          <CheckCheck className="w-3.5 h-3.5 text-[#1D9BF0]" />
                          <span className="text-[#1D9BF0]">Seen</span>
                        </>
                      )}
                    </span>
                  </div>
                );
              })}

              {sendingCharId === activeChar.id && (
                <div className="flex items-center gap-2 text-xs text-[#536471] dark:text-[#71767B] pl-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D9BF0]" />
                  <span>{activeChar.name} is typing...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Status AI Mood & Bond Delta Strip */}
            {(stripMood || (typeof stripDelta === 'number' && stripDelta !== 0)) && (
              <div className="px-4 py-2.5 border-t border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0D0F12] flex items-center gap-3 shrink-0">
                <CharacterAvatar
                  character={activeChar}
                  portraitStyle={getPortraitStyle(activeChar.id)}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] leading-tight">
                    Currently feeling{' '}
                    <span className="text-[#1D9BF0]">
                      {(stripMood || 'Neutral').toLowerCase()}
                    </span>
                  </div>
                  {stripReason && (
                    <div className="mt-0.5 text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug line-clamp-2">
                      {stripReason}
                    </div>
                  )}
                </div>
                {typeof stripDelta === 'number' && stripDelta !== 0 && (
                  <span
                    className={`shrink-0 text-[13px] font-extrabold tabular-nums tracking-tight ${
                      stripDelta > 0
                        ? 'text-emerald-600 dark:text-[#22C55E]'
                        : 'text-rose-600 dark:text-[#F43F5E]'
                    }`}
                  >
                    {formatBondDelta(stripDelta)}
                  </span>
                )}
              </div>
            )}

            {/* Input Bar */}
            <div
              onPaste={handleComposerPaste}
              className="border-t border-[#EFF3F4] dark:border-[#2F3336] shrink-0 bg-white dark:bg-black"
            >
              {(draftImages.length > 0 || uploadingImage || attachmentError) && (
                <div className="px-3 pt-2.5 space-y-1.5">
                  {draftImages.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      {draftImages.map((att, idx) => (
                        <div key={att.fingerprint + idx} className="relative inline-block">
                          <img
                            src={att.url}
                            alt={att.name || `Attachment ${idx + 1}`}
                            className="h-14 w-14 object-cover rounded-xl border border-[#CFD9DE] dark:border-[#2F3336]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraftImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white flex items-center justify-center"
                            aria-label={`Remove attachment ${idx + 1}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      {uploadingImage && (
                        <div className="h-14 w-14 rounded-xl border border-[#CFD9DE] dark:border-[#2F3336] flex items-center justify-center">
                          <Loader2 className="w-4 h-4 animate-spin text-[#1D9BF0]" />
                        </div>
                      )}
                    </div>
                  )}
                  {draftImages.length === 0 && uploadingImage && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#1D9BF0]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading image...</span>
                    </div>
                  )}
                  {attachmentError && (
                    <div className="text-[11px] font-medium text-rose-600 dark:text-[#F43F5E]">
                      {attachmentError}
                    </div>
                  )}
                </div>
              )}
              <form onSubmit={handleSubmit} className="p-3 flex items-center gap-2">
                <button
                  type="button"
                  disabled={uploadingImage || draftImages.length >= MAX_DM_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-40 shrink-0"
                  title={`Attach images (up to ${MAX_DM_IMAGES}) or paste with Ctrl+V`}
                  aria-label="Attach images"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onPaste={handleComposerPaste}
                  placeholder={`Message ${activeChar.name}...`}
                  className="flex-1 min-w-0 px-4 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
                <button
                  type="submit"
                  disabled={
                    (!draft.trim() && draftImages.length === 0) ||
                    uploadingImage ||
                    Boolean(sendingCharId)
                  }
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white disabled:opacity-40 transition-colors shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
