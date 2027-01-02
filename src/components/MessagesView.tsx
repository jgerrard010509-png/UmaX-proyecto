import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Ban,
  CalendarHeart,
  Check,
  CheckCheck,
  Compass,
  ExternalLink,
  Handshake,
  ImagePlus,
  Loader2,
  Lock,
  MessageSquare,
  Pencil,
  Reply,
  Search,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Smile,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { formatBondDelta, getRelationshipBadgeClass } from '../data/initialWorld';
import { insertTextAtCursor } from '../data/emojiCatalog';
import { CANON_GROUP_PRESETS } from '../data/starterFeedPool';
import type {
  ActivityPlan,
  CharacterRelation,
  DirectMessage,
  GroupChat,
  MessageReplyRef,
  PortraitStyle,
  ReconciliationMethod,
  ReconciliationOutcome,
  SuggestedActivityRef,
} from '../types/social';
import { formatRelativeTime } from '../utils/format';
import {
  MAX_DM_IMAGES,
  compressImageFileToDataUrl,
  createAttachmentId,
  extractClipboardImageFiles,
  getNormalizedImageList,
  type PreparedAttachment,
} from '../utils/attachments';
import { apiUploadImage } from '../utils/api';
import {
  NICKNAME_MAX_LEN,
  NICKNAME_UNLOCK_BOND,
  getConversationDisplayName,
  validateCustomNickname,
} from '../utils/nicknames';
import { CharacterAvatar } from './CharacterAvatar';
import { EmojiPicker } from './EmojiPicker';
import type { LightboxImageData } from './ImageViewerModal';
import { MessageOptionsMenu, MessageReactionPills } from './MessageActionControls';
import { MultiImageGrid } from './MultiImageGrid';
import { RelationshipDetailsPanel } from './relationships/RelationshipDetailsPanel';
import { SaveStatusIndicator, type SaveIndicatorState } from './SaveStatusIndicator';

interface MessagesViewProps {
  dms: Record<string, DirectMessage[]>;
  groupChats: GroupChat[];
  relations: Record<string, CharacterRelation>;
  activeCharId: string | null;
  activeGroupId: string | null;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onSelectActiveChar: (charId: string | null) => void;
  onSelectActiveGroup: (groupId: string | null) => void;
  onSendDm: (
    charId: string,
    text: string,
    imageUrl?: string,
    imageUrls?: string[],
    replyTo?: MessageReplyRef
  ) => Promise<void>;
  onCreateGroupChat: (name: string, memberIds: string[]) => void;
  onSendGroupMessage: (
    groupId: string,
    text: string,
    imageUrl?: string,
    imageUrls?: string[],
    replyTo?: MessageReplyRef
  ) => Promise<void>;
  onToggleDmReaction?: (charId: string, messageId: string, emoji: string) => void;
  onToggleGroupReaction?: (groupId: string, messageId: string, emoji: string) => void;
  onSetNickname?: (charId: string, nickname: string | null) => Promise<{ ok: boolean; error?: string }>;
  onAttemptReconciliation?: (params: {
    charId: string;
    method: ReconciliationMethod;
    message?: string;
    mediatorCharId?: string;
  }) => Promise<{
    ok: boolean;
    outcome?: ReconciliationOutcome;
    responseText?: string;
    progressDelta?: number;
    nextProgress?: number;
    unblocked?: boolean;
    mediatorNotice?: string;
    error?: string;
  }>;
  onToggleUserBlock?: (charId: string, blocked: boolean) => void;
  onSelectCharacterProfile: (charId: string) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  onPlanActivityFromDm: (charId: string, ref?: SuggestedActivityRef) => void;
  onPlanEventFromGroup: (memberIds: string[]) => void;
  onExitToHome?: () => void;
  sendingCharId: string | null;
  sendingGroupId: string | null;
  autoDmsEnabled?: boolean;
  onToggleAutoDms?: () => void;
  onRequestAutoDm?: () => void;
  saveStatus?: SaveIndicatorState;
  lastSavedAt?: string | null;
  isPermanentCloud?: boolean;
  saveErrorMessage?: string | null;
  onSaveNow?: () => void;
  savingManual?: boolean;
  activePlans?: ActivityPlan[];
}

interface MessageGroup {
  key: string;
  senderId: string;
  messages: DirectMessage[];
}

const MAX_COMPOSER_HEIGHT_DESKTOP = 160;
const MAX_COMPOSER_HEIGHT_MOBILE = 124;
const MAX_COMPOSER_HEIGHT_COMPACT = 88;
const NEAR_BOTTOM_THRESHOLD = 140;
const INITIAL_VISIBLE_MESSAGES = 140;
const LOAD_EARLIER_STEP = 120;

function groupMessages(msgs: DirectMessage[]): MessageGroup[] {
  const groups: MessageGroup[] = [];
  for (const m of msgs) {
    if (m.isSystemNotice) {
      groups.push({ key: m.id, senderId: '__system__', messages: [m] });
      continue;
    }
    const prev = groups[groups.length - 1];
    const sameGroup =
      prev &&
      prev.senderId === m.senderId &&
      prev.senderId !== '__system__' &&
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

function buildReplyPreview(text: string, hasImage?: boolean): string {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean || clean === '(sent a photo)') return hasImage ? '📷 Photo' : 'Message';
  return clean.length > 100 ? `${clean.slice(0, 100)}…` : clean;
}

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
  onToggleDmReaction,
  onToggleGroupReaction,
  onSetNickname,
  onAttemptReconciliation,
  onToggleUserBlock,
  onSelectCharacterProfile,
  onOpenImage,
  onPlanActivityFromDm,
  onPlanEventFromGroup,
  onExitToHome,
  sendingCharId,
  sendingGroupId,
  autoDmsEnabled = false,
  onToggleAutoDms,
  onRequestAutoDm,
  saveStatus = 'saved',
  lastSavedAt = null,
  isPermanentCloud = false,
  saveErrorMessage = null,
  onSaveNow,
  savingManual = false,
  activePlans = [],
}: MessagesViewProps) {
  const [search, setSearch] = useState('');
  const [threadFilter, setThreadFilter] = useState('');
  // Preserve drafts independently per conversation (and across navigation while mounted)
  const [draftsByConv, setDraftsByConv] = useState<Record<string, string>>({});
  const [draftImages, setDraftImages] = useState<PreparedAttachment[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [pickerMode, setPickerMode] = useState<'none' | 'dm' | 'group'>('none');
  const [groupNameDraft, setGroupNameDraft] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [replyingTo, setReplyingTo] = useState<MessageReplyRef | null>(null);
  const [openMenuMsgId, setOpenMenuMsgId] = useState<string | null>(null);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [reactionPickerTarget, setReactionPickerTarget] = useState<{
    kind: 'dm' | 'group';
    containerId: string;
    messageId: string;
  } | null>(null);
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [savingNickname, setSavingNickname] = useState(false);
  const [showRelDrawer, setShowRelDrawer] = useState(false);
  const [unseenCount, setUnseenCount] = useState(0);
  const [visibleCountByConv, setVisibleCountByConv] = useState<Record<string, number>>({});

  useEffect(() => {
    setShowRelDrawer(false);
  }, [activeCharId, activeGroupId]);

  const touchSwipeRef = useRef<{ msgId: string; startX: number; startY: number } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const nickPopoverRef = useRef<HTMLDivElement | null>(null);

  // Per-conversation scroll positions & last seen message counts
  const scrollPositionsRef = useRef<Record<string, { scrollTop: number; wasNearBottom: boolean }>>({});
  const prevMsgCountByConvRef = useRef<Record<string, number>>({});
  const userJustSentRef = useRef(false);
  const activeConvKeyRef = useRef<string>('');
  const pendingScrollAdjustRef = useRef<
    | { convKey: string; mode: 'prepend'; prevScrollHeight: number; prevScrollTop: number }
    | { convKey: string; mode: 'top' }
    | null
  >(null);

  const activeChar = activeCharId ? CHARACTER_BY_ID[activeCharId] : undefined;
  const activeGroup = activeGroupId ? groupChats.find((g) => g.id === activeGroupId) : undefined;
  const activeConvKey = activeGroup
    ? `group:${activeGroup.id}`
    : activeChar
      ? `dm:${activeChar.id}`
      : '';
  activeConvKeyRef.current = activeConvKey;

  const draft = activeConvKey ? draftsByConv[activeConvKey] ?? '' : '';
  const setDraftForActive = useCallback(
    (value: string) => {
      if (!activeConvKey) return;
      setDraftsByConv((prev) => (prev[activeConvKey] === value ? prev : { ...prev, [activeConvKey]: value }));
    },
    [activeConvKey]
  );

  const [composerLayout, setComposerLayout] = useState<{
    maxHeight: number;
    compactHeight: boolean;
    keyboardOpen: boolean;
  }>(() => ({
    maxHeight:
      typeof window !== 'undefined' && window.innerWidth >= 768
        ? MAX_COMPOSER_HEIGHT_DESKTOP
        : MAX_COMPOSER_HEIGHT_MOBILE,
    compactHeight: typeof window !== 'undefined' ? window.innerHeight < 560 : false,
    keyboardOpen: false,
  }));

  // Adapt composer max height & chrome density to soft keyboard / short viewports
  useEffect(() => {
    const syncLayout = () => {
      const vv = window.visualViewport;
      const visibleH = vv ? vv.height : window.innerHeight;
      const width = vv ? vv.width : window.innerWidth;
      const keyboardOpen = width < 1024 && window.innerHeight - visibleH > 120;
      const compactHeight = visibleH < 560 || keyboardOpen;
      const maxHeight =
        width >= 768 && !compactHeight
          ? MAX_COMPOSER_HEIGHT_DESKTOP
          : compactHeight
            ? MAX_COMPOSER_HEIGHT_COMPACT
            : MAX_COMPOSER_HEIGHT_MOBILE;
      setComposerLayout((prev) =>
        prev.maxHeight === maxHeight &&
        prev.compactHeight === compactHeight &&
        prev.keyboardOpen === keyboardOpen
          ? prev
          : { maxHeight, compactHeight, keyboardOpen }
      );
      // Keep the latest message visible when keyboard shrinks viewport, only if user was already near bottom
      const key = activeConvKeyRef.current;
      const el = scrollContainerRef.current;
      if (key && el && scrollPositionsRef.current[key]?.wasNearBottom !== false) {
        requestAnimationFrame(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
          }
        });
      }
    };
    syncLayout();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncLayout);
    window.addEventListener('resize', syncLayout);
    return () => {
      vv?.removeEventListener('resize', syncLayout);
      window.removeEventListener('resize', syncLayout);
    };
  }, []);

  // Auto-resize multiline composer textarea smoothly up to responsive maxHeight
  useLayoutEffect(() => {
    const el = composerInputRef.current;
    if (!el) return;
    const maxH = composerLayout.maxHeight;
    el.style.maxHeight = `${maxH}px`;
    el.style.height = 'auto';
    const nextH = Math.min(maxH, Math.max(40, el.scrollHeight));
    el.style.height = `${nextH}px`;
    const needsScroll = el.scrollHeight > maxH;
    el.style.overflowY = needsScroll ? 'auto' : 'hidden';
    if (needsScroll && el.selectionStart === el.value.length && el.selectionEnd === el.value.length) {
      el.scrollTop = el.scrollHeight;
    }
  }, [draft, activeConvKey, composerLayout.maxHeight]);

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
    const all = [...dmEntries, ...gcEntries, ...mutualEmptyEntries].sort(
      (a, b) => b.lastAt - a.lastAt
    );
    const q = threadFilter.trim().toLowerCase();
    if (!q) return all;
    return all.filter((item) => {
      if (item.kind === 'group') {
        return item.group.name.toLowerCase().includes(q) || item.preview.toLowerCase().includes(q);
      }
      const c = CHARACTER_BY_ID[item.id];
      const displayName = c ? getConversationDisplayName(c, relations[c.id]) : '';
      return (
        displayName.toLowerCase().includes(q) ||
        (c?.name.toLowerCase().includes(q) ?? false) ||
        (c?.handle.toLowerCase().includes(q) ?? false)
      );
    });
  }, [dms, groupChats, relations, threadFilter]);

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

  const activeMessages = activeCharId ? dms[activeCharId] ?? [] : [];
  const activeRel = activeCharId ? relations[activeCharId] : undefined;
  const activeRawGroupMessages = activeGroup ? activeGroup.messages : [];
  const activeMsgCount = activeGroup ? activeRawGroupMessages.length : activeMessages.length;
  const currentVisibleLimit = activeConvKey
    ? visibleCountByConv[activeConvKey] ?? INITIAL_VISIBLE_MESSAGES
    : INITIAL_VISIBLE_MESSAGES;
  const visibleGroupMessages = useMemo(
    () =>
      activeRawGroupMessages.length > currentVisibleLimit
        ? activeRawGroupMessages.slice(-currentVisibleLimit)
        : activeRawGroupMessages,
    [activeRawGroupMessages, currentVisibleLimit]
  );
  const visibleDmMessages = useMemo(
    () =>
      activeMessages.length > currentVisibleLimit
        ? activeMessages.slice(-currentVisibleLimit)
        : activeMessages,
    [activeMessages, currentVisibleLimit]
  );
  const hiddenOlderCount = Math.max(
    0,
    activeMsgCount - (activeGroup ? visibleGroupMessages.length : visibleDmMessages.length)
  );
  const groupedMessages = useMemo(() => groupMessages(visibleDmMessages), [visibleDmMessages]);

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

  const activeCharDisplayName = activeChar
    ? getConversationDisplayName(activeChar, activeRel)
    : '';

  // Close transient popovers on conversation switch (drafts stay preserved per conversation!)
  useEffect(() => {
    setReplyingTo(null);
    setOpenMenuMsgId(null);
    setEmojiPickerOpen(false);
    setReactionPickerTarget(null);
    setEditingNickname(false);
    setNicknameError(null);
    setUnseenCount(0);
  }, [activeConvKey]);

  useEffect(() => {
    if (!editingNickname) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (nickPopoverRef.current && !nickPopoverRef.current.contains(e.target as Node)) {
        setEditingNickname(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingNickname(false);
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKey, true);
    };
  }, [editingNickname]);

  // Close menus on Escape when no other modal handles it
  useEffect(() => {
    if (!onExitToHome) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openMenuMsgId || emojiPickerOpen || reactionPickerTarget || editingNickname) return;
      // Don't hijack Escape while typing in an input with text/reply
      if (replyingTo) {
        setReplyingTo(null);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onExitToHome, openMenuMsgId, emojiPickerOpen, reactionPickerTarget, editingNickname, replyingTo]);

  const loadEarlierMessages = useCallback(() => {
    const key = activeConvKeyRef.current;
    const el = scrollContainerRef.current;
    if (!key || !el || pendingScrollAdjustRef.current) return;
    pendingScrollAdjustRef.current = {
      convKey: key,
      mode: 'prepend',
      prevScrollHeight: el.scrollHeight,
      prevScrollTop: el.scrollTop,
    };
    setVisibleCountByConv((prev) => ({
      ...prev,
      [key]: (prev[key] ?? INITIAL_VISIBLE_MESSAGES) + LOAD_EARLIER_STEP,
    }));
  }, []);

  const jumpToFirstMessage = useCallback(() => {
    const key = activeConvKeyRef.current;
    if (!key) return;
    const total = activeGroup ? activeGroup.messages.length : activeMessages.length;
    pendingScrollAdjustRef.current = { convKey: key, mode: 'top' };
    setVisibleCountByConv((prev) => ({
      ...prev,
      [key]: Math.max(total, INITIAL_VISIBLE_MESSAGES),
    }));
    requestAnimationFrame(() => {
      if (scrollContainerRef.current && activeConvKeyRef.current === key) {
        scrollContainerRef.current.scrollTop = 0;
      }
    });
  }, [activeGroup, activeMessages.length]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    const key = activeConvKeyRef.current;
    if (!el || !key) return;
    const prevTop = scrollPositionsRef.current[key]?.scrollTop ?? el.scrollTop;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= NEAR_BOTTOM_THRESHOLD;
    scrollPositionsRef.current[key] = {
      scrollTop: el.scrollTop,
      wasNearBottom: nearBottom,
    };
    if (nearBottom && unseenCount > 0) {
      setUnseenCount(0);
    }
    if (hiddenOlderCount > 0 && prevTop > 24 && el.scrollTop <= 16) {
      loadEarlierMessages();
    }
  }, [unseenCount, hiddenOlderCount, loadEarlierMessages]);

  const scrollToLatest = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior });
    } else {
      bottomRef.current?.scrollIntoView({ behavior });
    }
    setUnseenCount(0);
    if (activeConvKeyRef.current && el) {
      scrollPositionsRef.current[activeConvKeyRef.current] = {
        scrollTop: el.scrollHeight,
        wasNearBottom: true,
      };
    }
  }, []);

  // Preserve visual scroll anchor when prepending older messages or jumping to Message #1
  useLayoutEffect(() => {
    const pending = pendingScrollAdjustRef.current;
    const el = scrollContainerRef.current;
    if (!pending || !el || pending.convKey !== activeConvKey) return;
    pendingScrollAdjustRef.current = null;
    if (pending.mode === 'top') {
      el.scrollTop = 0;
      scrollPositionsRef.current[activeConvKey] = {
        scrollTop: 0,
        wasNearBottom: el.scrollHeight - el.clientHeight <= NEAR_BOTTOM_THRESHOLD,
      };
    } else {
      const heightDelta = Math.max(0, el.scrollHeight - pending.prevScrollHeight);
      const nextTop = pending.prevScrollTop + heightDelta;
      el.scrollTop = nextTop;
      scrollPositionsRef.current[activeConvKey] = {
        scrollTop: nextTop,
        wasNearBottom: el.scrollHeight - nextTop - el.clientHeight <= NEAR_BOTTOM_THRESHOLD,
      };
    }
  }, [visibleGroupMessages.length, visibleDmMessages.length, activeConvKey]);

  // Restore scroll position on conversation switch without hijacking readers
  useLayoutEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !activeConvKey) return;
    const saved = scrollPositionsRef.current[activeConvKey];
    if (saved && !saved.wasNearBottom) {
      el.scrollTop = saved.scrollTop;
    } else {
      el.scrollTop = el.scrollHeight;
      scrollPositionsRef.current[activeConvKey] = {
        scrollTop: el.scrollHeight,
        wasNearBottom: true,
      };
    }
    prevMsgCountByConvRef.current[activeConvKey] = activeMsgCount;
  }, [activeConvKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle newly arrived messages smartly
  useEffect(() => {
    if (!activeConvKey) return;
    const prevCount = prevMsgCountByConvRef.current[activeConvKey] ?? activeMsgCount;
    prevMsgCountByConvRef.current[activeConvKey] = activeMsgCount;
    if (activeMsgCount <= prevCount) return;

    const delta = activeMsgCount - prevCount;
    const el = scrollContainerRef.current;
    const distanceFromBottom = el
      ? el.scrollHeight - el.scrollTop - el.clientHeight
      : 0;
    const nearBottom = distanceFromBottom <= NEAR_BOTTOM_THRESHOLD;

    if (userJustSentRef.current || nearBottom) {
      userJustSentRef.current = false;
      requestAnimationFrame(() => scrollToLatest('smooth'));
    } else {
      setUnseenCount((c) => c + delta);
    }
  }, [activeMsgCount, activeConvKey, scrollToLatest]);

  // Keep typing indicator visible only when already near bottom
  useEffect(() => {
    if (!sendingCharId && !sendingGroupId) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM_THRESHOLD;
    if (nearBottom) {
      requestAnimationFrame(() => scrollToLatest('smooth'));
    }
  }, [sendingCharId, sendingGroupId, scrollToLatest]);

  const handleInsertEmoji = (emoji: string) => {
    const input = composerInputRef.current;
    const { nextText, nextCursor } = insertTextAtCursor({
      text: draft,
      insertion: emoji,
      selectionStart: input?.selectionStart ?? draft.length,
      selectionEnd: input?.selectionEnd ?? draft.length,
    });
    setDraftForActive(nextText);
    requestAnimationFrame(() => {
      if (composerInputRef.current) {
        composerInputRef.current.focus();
        composerInputRef.current.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleSwipeStart = (msgId: string, e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchSwipeRef.current = { msgId, startX: t.clientX, startY: t.clientY };
  };

  const handleSwipeEnd = (ref: MessageReplyRef, e: React.TouchEvent) => {
    const start = touchSwipeRef.current;
    touchSwipeRef.current = null;
    if (!start || start.msgId !== ref.messageId) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.startX;
    const dy = t.clientY - start.startY;
    // Trigger reply only on deliberate horizontal left swipe without interfering with vertical scroll
    if (dx <= -56 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      setReplyingTo(ref);
      composerInputRef.current?.focus();
    }
  };

  const resolveActorLabel = (actorId: string, actorName?: string) => {
    if (actorId === 'user') return 'You';
    if (actorName) return actorName;
    const c = CHARACTER_BY_ID[actorId];
    return c ? getConversationDisplayName(c, relations[actorId]) : actorId;
  };

  const addImageFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setAttachmentError(null);
    const remaining = MAX_DM_IMAGES - draftImages.length;
    if (remaining <= 0) {
      setAttachmentError(`Maximum ${MAX_DM_IMAGES} images per message.`);
      return;
    }
    const slice = files.slice(0, remaining);
    if (files.length > remaining) {
      setAttachmentError(`Only up to ${MAX_DM_IMAGES} images can be attached per message.`);
    }
    setUploadingImage(true);
    try {
      const next: PreparedAttachment[] = [];
      for (const file of slice) {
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
        next.push({
          id: createAttachmentId(),
          url: finalUrl,
          name: file.name || 'pasted-image',
        });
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
    if (e.defaultPrevented) return;
    const pasted = extractClipboardImageFiles(e);
    if (pasted.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      void addImageFiles(pasted);
    }
  };

  const sendCurrentMessage = async () => {
    const text = draft.trim();
    if ((!text && draftImages.length === 0) || uploadingImage) return;
    const urls = draftImages.map((a) => a.url);
    const primaryUrl = urls[0];
    const currentReply = replyingTo || undefined;
    if (activeGroup && !sendingGroupId) {
      userJustSentRef.current = true;
      setDraftForActive('');
      setDraftImages([]);
      setReplyingTo(null);
      setEmojiPickerOpen(false);
      setAttachmentError(null);
      await onSendGroupMessage(
        activeGroup.id,
        text || '(sent a photo)',
        primaryUrl,
        urls.length > 0 ? urls : undefined,
        currentReply
      );
      return;
    }
    if (activeCharId && !sendingCharId) {
      userJustSentRef.current = true;
      setDraftForActive('');
      setDraftImages([]);
      setReplyingTo(null);
      setEmojiPickerOpen(false);
      setAttachmentError(null);
      await onSendDm(
        activeCharId,
        text || '(sent a photo)',
        primaryUrl,
        urls.length > 0 ? urls : undefined,
        currentReply
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendCurrentMessage();
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends message; Shift+Enter inserts a newline
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void sendCurrentMessage();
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

  const renderComposerExtras = (kind: 'dm' | 'group') => (
    <>
      {emojiPickerOpen && (
        <EmojiPicker
          onSelect={(emoji) => handleInsertEmoji(emoji)}
          onClose={() => setEmojiPickerOpen(false)}
        />
      )}
      {reactionPickerTarget && reactionPickerTarget.kind === kind && (
        <EmojiPicker
          onSelect={(emoji) => {
            if (kind === 'dm') {
              onToggleDmReaction?.(
                reactionPickerTarget.containerId,
                reactionPickerTarget.messageId,
                emoji
              );
            } else {
              onToggleGroupReaction?.(
                reactionPickerTarget.containerId,
                reactionPickerTarget.messageId,
                emoji
              );
            }
            setReactionPickerTarget(null);
          }}
          onClose={() => setReactionPickerTarget(null)}
        />
      )}
      {replyingTo && (
        <div className="px-4 pt-2.5 flex items-center justify-between gap-2 text-[12px]">
          <div className="min-w-0 flex-1 px-3 py-1.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border-l-2 border-[#1D9BF0]">
            <div className="flex items-center gap-1 font-bold text-[#1D9BF0] text-[11px] truncate">
              <Reply className="w-3 h-3 shrink-0" />
              <span className="truncate">Replying to {replyingTo.senderLabel}</span>
            </div>
            <div className="text-[#536471] dark:text-[#A1A9B2] truncate">
              {replyingTo.preview}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            aria-label="Cancel reply"
            className="p-1.5 rounded-full text-[#536471] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {(draftImages.length > 0 || uploadingImage || attachmentError) && (
        <div className="px-4 pt-2.5 space-y-1.5">
          {draftImages.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {draftImages.map((att, idx) => (
                <div key={att.id} className="relative inline-block">
                  <img
                    src={att.url}
                    alt={att.name || `Attachment ${idx + 1}`}
                    className="h-14 w-14 object-cover rounded-xl border border-[#CFD9DE] dark:border-[#2F3336]"
                  />
                  <button
                    type="button"
                    onClick={() => setDraftImages((prev) => prev.filter((_, i) => i !== idx))}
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
    </>
  );

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col bg-white dark:bg-black text-[#0F1419] dark:text-[#E7E9EA] overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={handleAttachFile}
      />

      {/* Full-Screen Top App Bar */}
      <div className="min-h-[54px] pt-[env(safe-area-inset-top)] px-3 sm:px-5 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-white/95 dark:bg-black/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquare className="w-5 h-5 text-[#1D9BF0] shrink-0" />
          <h1 className="text-[18px] font-extrabold tracking-tight truncate">Messages</h1>
          <span className="hidden sm:inline text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5]">
            {threadItems.length} chat{threadItems.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <div className="hidden md:flex">
            <SaveStatusIndicator
              compact
              status={saveStatus}
              lastSavedAt={lastSavedAt}
              isPermanentCloud={isPermanentCloud}
              errorMessage={saveErrorMessage}
              onSaveNow={onSaveNow}
              savingManual={savingManual}
            />
          </div>
          {onExitToHome && (
            <button
              type="button"
              onClick={onExitToHome}
              title="Back to Home"
              aria-label="Close Messages and return to Home"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Pane Full-Screen Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Thread List Sidebar */}
        <aside
          className={`${
            hasActivePane ? 'hidden md:flex' : 'flex'
          } flex-col w-full md:w-[300px] lg:w-[340px] shrink-0 border-r border-[#EFF3F4] dark:border-[#2F3336] min-h-0 bg-white dark:bg-black`}
        >
          <div className="p-3.5 border-b border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                {pickerMode === 'dm'
                  ? 'New message'
                  : pickerMode === 'group'
                    ? 'New group'
                    : `Conversations (${threadItems.length})`}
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
                <div className="flex items-center gap-2.5">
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

            {pickerMode === 'none' && (
              <>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#536471] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={threadFilter}
                    onChange={(e) => setThreadFilter(e.target.value)}
                    placeholder="Filter chats..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#16181C] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                  />
                </div>
                {onToggleAutoDms && (
                  <div className="flex items-center justify-between gap-2 pt-0.5 text-[11.5px]">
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
              </>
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
                  placeholder="Search 176 characters..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-xs text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
              </div>
            )}
          </div>

          <div
            className={`flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar divide-y divide-[#EFF3F4] dark:divide-[#2F3336] ${
              hasActivePane ? '' : 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0'
            }`}
          >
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
                    className={`w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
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
                      <div className="text-[13.5px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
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
              <div className="p-6 text-center text-[13px] text-[#536471] dark:text-[#71767B] leading-relaxed">
                {threadFilter.trim()
                  ? 'No conversations match your filter.'
                  : <>No chats yet. Tap <strong>New</strong> for a DM or <strong>Group</strong> to chat with a squad.</>}
              </div>
            ) : (
              threadItems.map((item) => {
                if (item.kind === 'group') {
                  const g = item.group;
                  const isSelected = activeGroupId === g.id;
                  const hasDraft = Boolean(draftsByConv[`group:${g.id}`]?.trim());
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onSelectActiveChar(null);
                        onSelectActiveGroup(g.id);
                      }}
                      className={`w-full px-3.5 py-3 flex items-start gap-3 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#EFF3F4] dark:bg-[#16181C] border-r-2 border-[#1D9BF0]'
                          : 'hover:bg-[#F7F9F9] dark:hover:bg-[#0D0F12]'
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
                          <span className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                            {g.name}
                          </span>
                          <span className="text-[11px] text-[#536471] dark:text-[#71767B] shrink-0 tabular-nums">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12.5px] text-[#536471] dark:text-[#71767B] truncate">
                          {hasDraft ? (
                            <span className="text-[#1D9BF0] font-semibold">Draft: </span>
                          ) : null}
                          {hasDraft ? draftsByConv[`group:${g.id}`] : item.preview}
                        </p>
                      </div>
                    </button>
                  );
                }
                const c = CHARACTER_BY_ID[item.id];
                if (!c) return null;
                const isSelected = !activeGroupId && activeCharId === item.id;
                const hasDraft = Boolean(draftsByConv[`dm:${item.id}`]?.trim());
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectActiveGroup(null);
                      onSelectActiveChar(item.id);
                    }}
                    className={`w-full px-3.5 py-3 flex items-start gap-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#EFF3F4] dark:bg-[#16181C] border-r-2 border-[#1D9BF0]'
                        : 'hover:bg-[#F7F9F9] dark:hover:bg-[#0D0F12]'
                    }`}
                  >
                    <CharacterAvatar
                      character={c}
                      portraitStyle={getPortraitStyle(c.id)}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate flex items-center gap-1.5">
                          <span className="truncate">{getConversationDisplayName(c, relations[c.id])}</span>
                          {relations[c.id]?.blockedByCharacter && (
                            <span className="shrink-0 text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400">
                              Blocked
                            </span>
                          )}
                          {!relations[c.id]?.blockedByCharacter && relations[c.id]?.blockedByUser && (
                            <span className="shrink-0 text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-slate-500/15 text-slate-600 dark:text-slate-300">
                              You blocked
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-[#536471] dark:text-[#71767B] shrink-0 tabular-nums">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[#536471] dark:text-[#71767B] truncate">
                        {hasDraft ? (
                          <span className="text-[#1D9BF0] font-semibold">Draft: </span>
                        ) : null}
                        {hasDraft ? draftsByConv[`dm:${item.id}`] : item.preview}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Chat Pane */}
        <section
          className={`${
            hasActivePane ? 'flex' : 'hidden md:flex'
          } flex-col flex-1 min-w-0 min-h-0 overflow-hidden bg-white dark:bg-black`}
        >
          {activeGroup ? (
            <>
              {/* Group Chat Header */}
              <div className="px-2.5 sm:px-6 py-2.5 sm:py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2 sm:gap-3 shrink-0 bg-white dark:bg-black">
                <button
                  type="button"
                  onClick={() => onSelectActiveGroup(null)}
                  className="md:hidden p-1.5 -ml-0.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] shrink-0"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-5 h-5" />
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
                  <div className="font-bold text-[15.5px] text-[#0F1419] dark:text-[#E7E9EA] truncate">
                    {activeGroup.name}
                  </div>
                  <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                    {activeGroup.memberIds
                      .map((id) => {
                        const mc = CHARACTER_BY_ID[id];
                        if (!mc) return id;
                        const relNick = relations[id]?.nickname?.trim();
                        return relNick || mc.name.split(' ')[0];
                      })
                      .join(', ')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPlanEventFromGroup(activeGroup.memberIds)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
                >
                  <Compass className="w-3.5 h-3.5 text-[#1D9BF0]" />
                  <span className="hidden sm:inline">Group Event</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectActiveGroup(null)}
                  title="Close conversation"
                  aria-label="Close conversation"
                  className="hidden md:inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] hover:text-[#0F1419] dark:hover:text-[#E7E9EA] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Group Chat Messages Scroll Region */}
              <div className="relative flex-1 min-h-0 flex flex-col">
                <div
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain custom-scrollbar px-3 sm:px-6 lg:px-8 py-4 sm:py-5"
                >
                  <div className="max-w-[920px] mx-auto space-y-4">
                    {activeGroup.messages.length === 0 && (
                      <div className="py-16 text-center space-y-2">
                        <p className="font-bold text-[16px] text-[#0F1419] dark:text-[#E7E9EA]">
                          {activeGroup.name} is live!
                        </p>
                        <p className="text-[13.5px] text-[#536471] dark:text-[#71767B] max-w-sm mx-auto">
                          Send a message to spark banter, gossip, or plan an outing with everyone in the group.
                        </p>
                      </div>
                    )}

                    {hiddenOlderCount > 0 ? (
                      <div className="flex flex-wrap items-center justify-center gap-2 py-2 border-b border-[#EFF3F4] dark:border-[#2F3336]">
                        <button
                          type="button"
                          onClick={loadEarlierMessages}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#16181C] hover:bg-[#E2E8EB] dark:hover:bg-[#202327] text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-[#1D9BF0]" />
                          Load earlier ({Math.min(LOAD_EARLIER_STEP, hiddenOlderCount)} of {hiddenOlderCount} older)
                        </button>
                        <button
                          type="button"
                          onClick={jumpToFirstMessage}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[12px] font-semibold text-[#1D9BF0] transition-colors"
                        >
                          Jump to Message #1
                        </button>
                      </div>
                    ) : activeGroup.messages.length > 25 ? (
                      <div className="text-center py-1 text-[11px] font-medium text-[#536471] dark:text-[#71767B]">
                        Beginning of conversation · {activeGroup.messages.length} messages total
                      </div>
                    ) : null}

                    {visibleGroupMessages.map((m) => {
                      if (m.isSystemNotice) {
                        return (
                          <div key={m.id} className="flex justify-center py-1">
                            <span className="px-3 py-1 rounded-full bg-[#EFF3F4] dark:bg-[#16181C] border border-[#CFD9DE]/50 dark:border-[#2F3336] text-[11.5px] font-medium text-[#536471] dark:text-[#8B98A5] text-center max-w-[90%] break-words">
                              {m.text}
                            </span>
                          </div>
                        );
                      }
                      const isUser = m.senderId === 'user';
                      const senderChar = !isUser ? CHARACTER_BY_ID[m.senderId] : undefined;
                      const senderDisplayName = isUser
                        ? 'You'
                        : senderChar
                          ? getConversationDisplayName(senderChar, relations[senderChar.id])
                          : 'Uma';
                      const replyRef: MessageReplyRef = {
                        messageId: m.id,
                        senderId: m.senderId,
                        senderLabel: senderDisplayName,
                        preview: buildReplyPreview(m.text, getNormalizedImageList(m).length > 0),
                      };
                      const userReactionEmoji = m.reactions?.find((r) => r.actorId === 'user')?.emoji;
                      return (
                        <div
                          key={m.id}
                          className={`group/msg flex flex-col animate-post-reveal ${
                            isUser ? 'items-end' : 'items-start'
                          }`}
                          onTouchStart={(e) => handleSwipeStart(m.id, e)}
                          onTouchEnd={(e) => handleSwipeEnd(replyRef, e)}
                        >
                          {!isUser && senderChar && (
                            <span className="ml-9 mb-1 text-[11.5px] font-semibold text-[#536471] dark:text-[#8B98A5] truncate max-w-[85%]">
                              {senderDisplayName}
                              {relations[senderChar.id]?.nickname && (
                                <span className="ml-1 font-normal opacity-75">
                                  (@{senderChar.handle})
                                </span>
                              )}
                            </span>
                          )}
                          <div
                            className={`flex items-end gap-2 max-w-[min(85%,680px)] min-w-0 ${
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
                              className={`flex flex-col gap-1 min-w-0 max-w-full ${
                                isUser ? 'items-end' : 'items-start'
                              }`}
                            >
                              {m.replyTo && (
                                <div
                                  className={`max-w-full px-3 py-1.5 rounded-xl border-l-2 text-[11.5px] leading-snug overflow-hidden ${
                                    isUser
                                      ? 'bg-[#1D9BF0]/10 border-[#1D9BF0] text-[#536471] dark:text-[#A1A9B2]'
                                      : 'bg-[#F7F9F9] dark:bg-[#16181C] border-[#8B98A5] text-[#536471] dark:text-[#8B98A5]'
                                  }`}
                                >
                                  <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                                    {m.replyTo.senderLabel}:{' '}
                                  </span>
                                  <span className="line-clamp-2 break-words [overflow-wrap:anywhere]">
                                    {m.replyTo.preview}
                                  </span>
                                </div>
                              )}
                              {m.text && m.text !== '(sent a photo)' && (
                                <div
                                  className={`max-w-full px-4 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-2xl ${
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
                                  <div className="space-y-1 max-w-[320px] w-full">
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
                              <MessageReactionPills
                                reactions={m.reactions}
                                isUser={isUser}
                                onToggleUserReaction={(emoji) =>
                                  onToggleGroupReaction?.(activeGroup.id, m.id, emoji)
                                }
                                resolveActorLabel={resolveActorLabel}
                              />
                            </div>
                            <MessageOptionsMenu
                              isUser={isUser}
                              open={openMenuMsgId === m.id}
                              onToggle={() =>
                                setOpenMenuMsgId((cur) => (cur === m.id ? null : m.id))
                              }
                              onClose={() => setOpenMenuMsgId(null)}
                              onReply={() => {
                                setReplyingTo(replyRef);
                                composerInputRef.current?.focus();
                              }}
                              onReact={(emoji) =>
                                onToggleGroupReaction?.(activeGroup.id, m.id, emoji)
                              }
                              onOpenFullEmojiPicker={() =>
                                setReactionPickerTarget({
                                  kind: 'group',
                                  containerId: activeGroup.id,
                                  messageId: m.id,
                                })
                              }
                              userReactionEmoji={userReactionEmoji}
                            />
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
                </div>

                {unseenCount > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToLatest('smooth')}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[12px] font-bold shadow-lg"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    {unseenCount} new message{unseenCount === 1 ? '' : 's'}
                  </button>
                )}
              </div>

              {/* Group Mood & Bond Delta Strip */}
              {!composerLayout.compactHeight &&
                (activeGroup.lastMoodSummary || (activeGroup.lastDeltas?.length ?? 0) > 0) && (
                <div className="px-4 sm:px-6 py-2 border-t border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0D0F12] shrink-0">
                  <div className="max-w-[920px] mx-auto space-y-1">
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
                              <span className="truncate max-w-[110px]">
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
                </div>
              )}

              {/* Multiline Expanding Composer */}
              <div
                onPaste={handleComposerPaste}
                className="relative border-t border-[#EFF3F4] dark:border-[#2F3336] shrink-0 bg-white dark:bg-black"
              >
                <div className="max-w-[920px] mx-auto">
                  {renderComposerExtras('group')}
                  <form
                    onSubmit={handleSubmit}
                    className={`px-2.5 sm:px-4 pt-2 sm:pt-3 ${
                      composerLayout.keyboardOpen
                        ? 'pb-2'
                        : 'pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:pb-3'
                    } flex items-end gap-1.5 sm:gap-2`}
                  >
                    <button
                      type="button"
                      disabled={uploadingImage || draftImages.length >= MAX_DM_IMAGES}
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 sm:p-2.5 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-40 shrink-0"
                      title={`Attach images (up to ${MAX_DM_IMAGES}) or paste with Ctrl+V`}
                      aria-label="Attach images"
                    >
                      <ImagePlus className="w-4.5 h-4.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReactionPickerTarget(null);
                        setEmojiPickerOpen((v) => !v);
                      }}
                      className={`p-2 sm:p-2.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] shrink-0 ${
                        emojiPickerOpen
                          ? 'text-[#1D9BF0] bg-[#1D9BF0]/10'
                          : 'text-[#536471] dark:text-[#8B98A5]'
                      }`}
                      title="Insert emoji"
                      aria-label="Open emoji picker"
                    >
                      <Smile className="w-4.5 h-4.5" />
                    </button>
                    <textarea
                      ref={composerInputRef}
                      rows={1}
                      value={draft}
                      onChange={(e) => setDraftForActive(e.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      placeholder={`Message ${activeGroup.name}...`}
                      className="flex-1 min-w-0 box-border overflow-x-hidden resize-none px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-[#EFF3F4] dark:bg-[#202327] text-[16px] sm:text-[14.5px] leading-snug text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] break-words"
                    />
                    <button
                      type="submit"
                      disabled={
                        (!draft.trim() && draftImages.length === 0) ||
                        uploadingImage ||
                        Boolean(sendingGroupId)
                      }
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white disabled:opacity-40 transition-colors shrink-0"
                      aria-label="Send group message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </>
          ) : !activeChar ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-[#1D9BF0]/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-7 h-7 text-[#1D9BF0]" />
              </div>
              <p className="font-extrabold text-xl text-[#0F1419] dark:text-[#E7E9EA]">
                Select a conversation
              </p>
              <p className="mt-1.5 text-[14px] text-[#536471] dark:text-[#71767B] max-w-sm">
                Chat 1-on-1 with any of the 176 characters or start a multi-Uma group chat in full-screen comfort.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPickerMode('dm')}
                  className="px-5 py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13.5px] font-bold transition-colors"
                >
                  New message
                </button>
                <button
                  type="button"
                  onClick={() => setPickerMode('group')}
                  className="px-5 py-2.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#0F1419] dark:text-[#E7E9EA] text-[13.5px] font-bold hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors"
                >
                  New group
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* DM Header */}
              <div className="px-2.5 sm:px-6 py-2.5 sm:py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2 sm:gap-3 shrink-0 bg-white dark:bg-black">
                <button
                  type="button"
                  onClick={() => onSelectActiveChar(null)}
                  className="md:hidden p-1.5 -ml-0.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] shrink-0"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCharacterProfile(activeChar.id)}
                  className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 text-left group"
                >
                  <CharacterAvatar
                    character={activeChar}
                    portraitStyle={getPortraitStyle(activeChar.id)}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-[14.5px] sm:text-[15.5px] text-[#0F1419] dark:text-[#E7E9EA] group-hover:underline flex items-center gap-1.5 sm:gap-2 min-w-0">
                      <span className="truncate">{activeCharDisplayName}</span>
                      {activeRel?.statusLabel && (
                        <span
                          className={`shrink-0 max-w-[140px] sm:max-w-none truncate text-[10px] sm:text-[10.5px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                            activeRel.statusLabel
                          )}`}
                        >
                          {activeRel.statusLabel}
                        </span>
                      )}
                      {activeRel?.blockedByCharacter && (
                        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/35">
                          <ShieldAlert className="w-2.5 h-2.5" />
                          Blocked you
                        </span>
                      )}
                      {activeRel?.blockedByUser && (
                        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/35">
                          <Ban className="w-2.5 h-2.5" />
                          Blocked
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                      @{activeChar.handle}
                      {activeRel?.nickname && (
                        <span className="ml-1.5 opacity-80">({activeChar.name})</span>
                      )}
                    </div>
                  </div>
                </button>
                {onSetNickname && (() => {
                  const currentBond = Number(activeRel?.affinity ?? 0);
                  const nicknameUnlocked = currentBond >= NICKNAME_UNLOCK_BOND;
                  const progressPct = Math.min(100, Math.round((currentBond / NICKNAME_UNLOCK_BOND) * 100));
                  return (
                    <div ref={nickPopoverRef} className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setNicknameDraft(activeRel?.nickname || '');
                          setNicknameError(null);
                          setEditingNickname((v) => !v);
                        }}
                        title={
                          nicknameUnlocked
                            ? 'Set or edit conversation nickname'
                            : `Custom nicknames unlock at ${NICKNAME_UNLOCK_BOND}% Bond (currently ${currentBond.toFixed(1)}%)`
                        }
                        aria-label={nicknameUnlocked ? 'Edit nickname' : 'Nickname locked by Bond'}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors ${
                          nicknameUnlocked
                            ? 'border-[#CFD9DE] dark:border-[#333639] text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] hover:text-[#1D9BF0]'
                            : 'border-[#CFD9DE]/70 dark:border-[#2F3336] text-[#8B98A5] dark:text-[#6B7280] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]'
                        }`}
                      >
                        {nicknameUnlocked ? (
                          <Pencil className="w-3.5 h-3.5" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {editingNickname && (
                        <div className="absolute right-0 top-full mt-2 z-[75] w-[280px] max-w-[calc(100vw-24px)] rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336] bg-white dark:bg-[#16181C] shadow-2xl p-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-bold text-[#0F1419] dark:text-white inline-flex items-center gap-1.5">
                              {!nicknameUnlocked && <Lock className="w-3.5 h-3.5 text-amber-500" />}
                              Chat nickname
                            </span>
                            {activeRel?.nickname && (
                              <button
                                type="button"
                                disabled={savingNickname}
                                onClick={async () => {
                                  setSavingNickname(true);
                                  try {
                                    await onSetNickname(activeChar.id, null);
                                    setEditingNickname(false);
                                  } finally {
                                    setSavingNickname(false);
                                  }
                                }}
                                className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          {!nicknameUnlocked ? (
                            <div className="space-y-2">
                              <p className="text-[11.5px] leading-relaxed text-[#536471] dark:text-[#A1A9B2]">
                                Custom nicknames for{' '}
                                <span className="font-semibold text-[#0F1419] dark:text-white">
                                  {activeChar.name}
                                </span>{' '}
                                unlock at <span className="font-bold">{NICKNAME_UNLOCK_BOND}% Bond</span>{' '}
                                (currently <span className="font-bold">{currentBond.toFixed(1)}%</span>).
                              </p>
                              <div className="h-1.5 w-full rounded-full bg-[#EFF3F4] dark:bg-[#2F3336] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-amber-500 transition-all"
                                  style={{ width: `${progressPct}%` }}
                                />
                              </div>
                              <p className="text-[10.5px] text-[#536471] dark:text-[#71767B]">
                                Higher tiers unlock later: Friendly (15%), Playful (25%), Affectionate (40%), Romantic (65%).
                              </p>
                            </div>
                          ) : (
                            <>
                              <form
                                onSubmit={async (e) => {
                                  e.preventDefault();
                                  const check = validateCustomNickname({
                                    rawNickname: nicknameDraft,
                                    character: activeChar,
                                    relation: activeRel,
                                  });
                                  if (!check.ok) {
                                    setNicknameError(check.error || 'Invalid nickname.');
                                    return;
                                  }
                                  setSavingNickname(true);
                                  setNicknameError(null);
                                  try {
                                    const res = await onSetNickname(activeChar.id, check.sanitized);
                                    if (!res.ok) setNicknameError(res.error || 'Could not update nickname.');
                                    else setEditingNickname(false);
                                  } finally {
                                    setSavingNickname(false);
                                  }
                                }}
                                className="flex items-center gap-1.5"
                              >
                                <input
                                  type="text"
                                  autoFocus
                                  value={nicknameDraft}
                                  onChange={(e) => {
                                    setNicknameDraft(e.target.value);
                                    setNicknameError(null);
                                  }}
                                  maxLength={NICKNAME_MAX_LEN}
                                  placeholder={activeChar.name.split(' ')[0]}
                                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#EFF3F4] dark:bg-black border border-[#CFD9DE] dark:border-[#333639] text-[12.5px] text-[#0F1419] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
                                />
                                <button
                                  type="submit"
                                  disabled={savingNickname || !nicknameDraft.trim()}
                                  className="px-2.5 py-1.5 rounded-xl bg-[#1D9BF0] text-white text-[12px] font-bold disabled:opacity-40"
                                >
                                  Save
                                </button>
                              </form>
                              {nicknameError ? (
                                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                  {nicknameError}
                                </p>
                              ) : (
                                <p className="text-[10.5px] text-[#536471] dark:text-[#71767B]">
                                  Friendly (15%+), playful (25%+), affectionate (40%+), and romantic (65%+) tones unlock as Bond grows.
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => setShowRelDrawer((v) => !v)}
                  title="Relationship Details, 14 Dimensions & Boundaries"
                  aria-label="Relationship Details"
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[12px] font-bold transition-colors whitespace-nowrap ${
                    showRelDrawer
                      ? 'border-[#1D9BF0] bg-[#1D9BF0]/10 text-[#1D9BF0]'
                      : 'border-[#CFD9DE] dark:border-[#333639] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Details</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(activeRel?.blockedByCharacter || activeRel?.blockedByUser)}
                  onClick={() => onPlanActivityFromDm(activeChar.id)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <CalendarHeart className="w-3.5 h-3.5 text-[#1D9BF0]" />
                  <span className="hidden sm:inline">Plan</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectActiveChar(null)}
                  title="Close conversation"
                  aria-label="Close conversation"
                  className="hidden md:inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] hover:text-[#0F1419] dark:hover:text-[#E7E9EA] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {showRelDrawer && (
                <div className="border-b border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-[#0D0F12] max-h-[58dvh] overflow-y-auto overscroll-contain custom-scrollbar px-3 sm:px-6 py-3.5 shrink-0">
                  <div className="max-w-[920px] mx-auto space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                        Relationship Details — {activeChar.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRelDrawer(false)}
                        className="text-[11.5px] font-semibold text-[#1D9BF0] hover:underline"
                      >
                        Close
                      </button>
                    </div>
                    <RelationshipDetailsPanel
                      charId={activeChar.id}
                      charName={activeChar.name}
                      relation={
                        activeRel || {
                          affinity: 0,
                          statusLabel: 'Online Strangers',
                          mood: 'Neutral',
                          following: false,
                          followsUser: false,
                          memories: [],
                        }
                      }
                      onAttemptReconciliation={onAttemptReconciliation}
                      onToggleUserBlock={onToggleUserBlock}
                      defaultOpenReconcile={Boolean(activeRel?.blockedByCharacter)}
                    />
                  </div>
                </div>
              )}

              {/* DM Messages Scroll Region */}
              <div className="relative flex-1 min-h-0 flex flex-col">
                <div
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain custom-scrollbar px-3 sm:px-6 lg:px-8 py-4 sm:py-5"
                >
                  <div className="max-w-[920px] mx-auto space-y-5">
                    {activeMessages.length === 0 && (
                      <div className="py-16 text-center space-y-2.5">
                        <div className="flex justify-center">
                          <CharacterAvatar
                            character={activeChar}
                            portraitStyle={getPortraitStyle(activeChar.id)}
                            size="lg"
                          />
                        </div>
                        <p className="font-bold text-[16px] text-[#0F1419] dark:text-[#E7E9EA]">
                          {activeChar.name}
                        </p>
                        <p className="text-[13.5px] text-[#536471] dark:text-[#71767B] max-w-sm mx-auto leading-relaxed">
                          {activeChar.bio}
                        </p>
                      </div>
                    )}

                    {hiddenOlderCount > 0 ? (
                      <div className="flex flex-wrap items-center justify-center gap-2 py-2 border-b border-[#EFF3F4] dark:border-[#2F3336]">
                        <button
                          type="button"
                          onClick={loadEarlierMessages}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#16181C] hover:bg-[#E2E8EB] dark:hover:bg-[#202327] text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-[#1D9BF0]" />
                          Load earlier ({Math.min(LOAD_EARLIER_STEP, hiddenOlderCount)} of {hiddenOlderCount} older)
                        </button>
                        <button
                          type="button"
                          onClick={jumpToFirstMessage}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[12px] font-semibold text-[#1D9BF0] transition-colors"
                        >
                          Jump to Message #1
                        </button>
                      </div>
                    ) : activeMessages.length > 25 ? (
                      <div className="text-center py-1 text-[11px] font-medium text-[#536471] dark:text-[#71767B]">
                        Beginning of conversation · {activeMessages.length} messages total
                      </div>
                    ) : null}

                    {groupedMessages.map((group) => {
                      if (group.senderId === '__system__') {
                        const sysMsg = group.messages[0];
                        const noticeStyle =
                          sysMsg.systemNoticeKind === 'block'
                            ? 'bg-rose-500/10 border-rose-500/35 text-rose-700 dark:text-rose-300'
                            : sysMsg.systemNoticeKind === 'reconciliation'
                              ? 'bg-[#1D9BF0]/10 border-[#1D9BF0]/35 text-[#0F1419] dark:text-[#E7E9EA]'
                              : sysMsg.systemNoticeKind === 'user_block'
                                ? 'bg-slate-500/10 border-slate-500/35 text-slate-700 dark:text-slate-300'
                                : 'bg-[#EFF3F4] dark:bg-[#16181C] border-[#CFD9DE]/50 dark:border-[#2F3336] text-[#536471] dark:text-[#8B98A5]';
                        return (
                          <div key={group.key} className="flex justify-center py-1">
                            <span
                              className={`px-3.5 py-1.5 rounded-2xl border text-[11.5px] font-medium text-center max-w-[90%] break-words ${noticeStyle}`}
                            >
                              {sysMsg.text}
                            </span>
                          </div>
                        );
                      }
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
                            className={`flex items-end gap-2.5 max-w-[min(85%,680px)] min-w-0 ${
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
                              className={`flex flex-col gap-1.5 min-w-0 max-w-full ${
                                isUser ? 'items-end' : 'items-start'
                              }`}
                            >
                              {group.messages.map((m, idx) => {
                                const isLast = idx === group.messages.length - 1;
                                const replyRef: MessageReplyRef = {
                                  messageId: m.id,
                                  senderId: m.senderId,
                                  senderLabel: isUser ? 'You' : activeCharDisplayName,
                                  preview: buildReplyPreview(
                                    m.text,
                                    getNormalizedImageList(m).length > 0
                                  ),
                                };
                                const userReactionEmoji = m.reactions?.find(
                                  (r) => r.actorId === 'user'
                                )?.emoji;
                                return (
                                  <div
                                    key={m.id}
                                    className={`group/msg flex flex-col gap-1 min-w-0 max-w-full ${
                                      isUser ? 'items-end' : 'items-start'
                                    }`}
                                    onTouchStart={(e) => handleSwipeStart(m.id, e)}
                                    onTouchEnd={(e) => handleSwipeEnd(replyRef, e)}
                                  >
                                    {m.replyTo && (
                                      <div
                                        className={`max-w-full px-3 py-1.5 rounded-xl border-l-2 text-[11.5px] leading-snug overflow-hidden ${
                                          isUser
                                            ? 'bg-[#1D9BF0]/10 border-[#1D9BF0] text-[#536471] dark:text-[#A1A9B2]'
                                            : 'bg-[#F7F9F9] dark:bg-[#16181C] border-[#8B98A5] text-[#536471] dark:text-[#8B98A5]'
                                        }`}
                                      >
                                        <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                                          {m.replyTo.senderLabel}:{' '}
                                        </span>
                                        <span className="line-clamp-2 break-words [overflow-wrap:anywhere]">
                                          {m.replyTo.preview}
                                        </span>
                                      </div>
                                    )}
                                    <div
                                      className={`flex items-center gap-1.5 min-w-0 max-w-full ${
                                        isUser ? 'flex-row-reverse' : 'flex-row'
                                      }`}
                                    >
                                      <div
                                        className={`flex flex-col gap-1.5 min-w-0 max-w-full ${
                                          isUser ? 'items-end' : 'items-start'
                                        }`}
                                      >
                                        {m.text && m.text !== '(sent a photo)' && (
                                          <div
                                            className={`max-w-full px-4 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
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
                                            <div className="space-y-1 max-w-[320px] w-full">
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
                                      <MessageOptionsMenu
                                        isUser={isUser}
                                        open={openMenuMsgId === m.id}
                                        onToggle={() =>
                                          setOpenMenuMsgId((cur) => (cur === m.id ? null : m.id))
                                        }
                                        onClose={() => setOpenMenuMsgId(null)}
                                        onReply={() => {
                                          setReplyingTo(replyRef);
                                          composerInputRef.current?.focus();
                                        }}
                                        onReact={(emoji) =>
                                          onToggleDmReaction?.(activeChar.id, m.id, emoji)
                                        }
                                        onOpenFullEmojiPicker={() =>
                                          setReactionPickerTarget({
                                            kind: 'dm',
                                            containerId: activeChar.id,
                                            messageId: m.id,
                                          })
                                        }
                                        userReactionEmoji={userReactionEmoji}
                                      />
                                    </div>
                                    <MessageReactionPills
                                      reactions={m.reactions}
                                      isUser={isUser}
                                      onToggleUserReaction={(emoji) =>
                                        onToggleDmReaction?.(activeChar.id, m.id, emoji)
                                      }
                                      resolveActorLabel={resolveActorLabel}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {activityRef && (() => {
                            const matchingPlan = activePlans.find(
                              (a) =>
                                a.status === 'active' &&
                                a.charId === activeChar.id &&
                                a.title.trim().toLowerCase() === activityRef.title.trim().toLowerCase()
                            );
                            const savedTurns = matchingPlan?.turns?.length ?? 0;
                            return (
                              <button
                                type="button"
                                onClick={() => onPlanActivityFromDm(activeChar.id, activityRef)}
                                className={`mt-2 ml-9 max-w-[min(82%,460px)] p-3 rounded-2xl border text-left transition-colors ${
                                  matchingPlan
                                    ? 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/15'
                                    : 'border-[#1D9BF0]/30 bg-[#1D9BF0]/5 hover:bg-[#1D9BF0]/10'
                                }`}
                              >
                                <div
                                  className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                                    matchingPlan ? 'text-amber-600 dark:text-amber-400' : 'text-[#1D9BF0]'
                                  }`}
                                >
                                  <CalendarHeart className="w-3.5 h-3.5" />
                                  {matchingPlan
                                    ? savedTurns > 0
                                      ? `Resume plan · ${savedTurns} saved`
                                      : 'Resume active plan'
                                    : 'Suggested plan'}
                                </div>
                                <div className="mt-0.5 text-[13.5px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                                  {activityRef.title}
                                </div>
                                <div className="text-[12px] text-[#536471] dark:text-[#8B98A5]">
                                  {activityRef.location} · {activityRef.vibe}
                                </div>
                              </button>
                            );
                          })()}

                          <span
                            className={`mt-1 text-[11px] text-[#536471] dark:text-[#71767B] inline-flex items-center gap-1 ${
                              isUser ? 'pr-1' : 'pl-9'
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
                        <span>{activeCharDisplayName} is typing...</span>
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </div>
                </div>

                {unseenCount > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToLatest('smooth')}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[12px] font-bold shadow-lg"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    {unseenCount} new message{unseenCount === 1 ? '' : 's'}
                  </button>
                )}
              </div>

              {/* Status AI Mood & Bond Delta Strip */}
              {!composerLayout.compactHeight &&
                (stripMood || (typeof stripDelta === 'number' && stripDelta !== 0)) && (
                <div className="px-3 sm:px-6 py-2 sm:py-2.5 border-t border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0D0F12] shrink-0">
                  <div className="max-w-[920px] mx-auto flex items-center gap-3">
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
                </div>
              )}

              {/* Multiline Expanding Composer or Blocked Contact Banner */}
              {activeRel?.blockedByCharacter ? (
                <div className="border-t border-rose-500/30 bg-rose-500/5 dark:bg-[#140B0E] px-3 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-3.5 shrink-0">
                  <div className="max-w-[920px] mx-auto flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <ShieldAlert className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-rose-700 dark:text-rose-300">
                          {activeChar.name} has blocked your messages
                        </div>
                        <p className="text-[11.5px] text-[#536471] dark:text-[#A1A9B2] leading-snug">
                          {activeRel.blockedByCharacterReason ||
                            'Repeated boundary violations led her to pause contact. Open Reconciliation to make amends.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRelDrawer((v) => !v)}
                      className="min-h-[40px] px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <Handshake className="w-4 h-4" />
                      {showRelDrawer ? 'Hide Reconciliation' : 'Open Reconciliation'}
                    </button>
                  </div>
                </div>
              ) : activeRel?.blockedByUser ? (
                <div className="border-t border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0D0F12] px-3 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-3.5 shrink-0">
                  <div className="max-w-[920px] mx-auto flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <Ban className="w-4.5 h-4.5 text-[#536471] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                          You blocked {activeCharDisplayName}
                        </div>
                        <p className="text-[11.5px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                          Conversations, memories, Bond, and all 14 relationship dimensions remain preserved.
                        </p>
                      </div>
                    </div>
                    {onToggleUserBlock && (
                      <button
                        type="button"
                        onClick={() => onToggleUserBlock(activeChar.id, false)}
                        className="min-h-[40px] px-4 py-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[12.5px] font-bold shrink-0 transition-colors"
                      >
                        Unblock Contact
                      </button>
                    )}
                  </div>
                </div>
              ) : (
              <div
                onPaste={handleComposerPaste}
                className="relative border-t border-[#EFF3F4] dark:border-[#2F3336] shrink-0 bg-white dark:bg-black"
              >
                <div className="max-w-[920px] mx-auto">
                  {renderComposerExtras('dm')}
                  <form
                    onSubmit={handleSubmit}
                    className={`px-2.5 sm:px-4 pt-2 sm:pt-3 ${
                      composerLayout.keyboardOpen
                        ? 'pb-2'
                        : 'pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:pb-3'
                    } flex items-end gap-1.5 sm:gap-2`}
                  >
                    <button
                      type="button"
                      disabled={uploadingImage || draftImages.length >= MAX_DM_IMAGES}
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 sm:p-2.5 rounded-full text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-40 shrink-0"
                      title={`Attach images (up to ${MAX_DM_IMAGES}) or paste with Ctrl+V`}
                      aria-label="Attach images"
                    >
                      <ImagePlus className="w-4.5 h-4.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReactionPickerTarget(null);
                        setEmojiPickerOpen((v) => !v);
                      }}
                      className={`p-2 sm:p-2.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] shrink-0 ${
                        emojiPickerOpen
                          ? 'text-[#1D9BF0] bg-[#1D9BF0]/10'
                          : 'text-[#536471] dark:text-[#8B98A5]'
                      }`}
                      title="Insert emoji"
                      aria-label="Open emoji picker"
                    >
                      <Smile className="w-4.5 h-4.5" />
                    </button>
                    <textarea
                      ref={composerInputRef}
                      rows={1}
                      value={draft}
                      onChange={(e) => setDraftForActive(e.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      placeholder={`Message ${activeCharDisplayName}...`}
                      className="flex-1 min-w-0 box-border overflow-x-hidden resize-none px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-[#EFF3F4] dark:bg-[#202327] text-[16px] sm:text-[14.5px] leading-snug text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] break-words"
                    />
                    <button
                      type="submit"
                      disabled={
                        (!draft.trim() && draftImages.length === 0) ||
                        uploadingImage ||
                        Boolean(sendingCharId)
                      }
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white disabled:opacity-40 transition-colors shrink-0"
                      aria-label="Send message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
