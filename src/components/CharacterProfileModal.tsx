import { useEffect, useState } from 'react';
import {
  Award,
  BadgeCheck,
  Ban,
  CalendarHeart,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Handshake,
  Heart,
  HeartHandshake,
  Loader2,
  Lock,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Repeat2,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import {
  CONNECTION_CATEGORY_META,
  getCharacterConnections,
  type ConnectionCategory,
} from '../data/relationships/characterConnections';
import { GAMETORA_META } from '../data/gametoraMeta';
import { OFFICIAL_THREE_SIZES } from '../data/threeSizes';
import {
  formatBondDelta,
  formatBondPercent,
  getBondBarColor,
  getRelationshipBadgeClass,
} from '../data/initialWorld';
import { getCharacterTitleDetails } from '../data/specialTitles';
import { getNormalizedImageList } from '../utils/attachments';
import { getVerifiedGameToraUrl } from '../utils/gametoraLinks';
import {
  CHEMISTRY_PRESETS,
  CUSTOM_CHEMISTRY_MIN_BOND,
  isCustomChemistryUnlocked,
} from '../utils/relationshipGates';
import { NICKNAME_MAX_LEN, NICKNAME_UNLOCK_BOND, validateCustomNickname } from '../utils/nicknames';
import type {
  CharacterRelation,
  PortraitStyle,
  PostItem,
  ReconciliationMethod,
  ReconciliationOutcome,
  StoryItem,
  UmamusumeCharacter,
} from '../types/social';
import {
  computeRealisticFollowingCount,
  formatBirthday,
  formatCompactCount,
  formatRelativeTime,
  getCharacterFollowingList,
  getContextAwareThought,
} from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';
import type { LightboxImageData } from './ImageViewerModal';
import { RelationshipDetailsPanel } from './relationships/RelationshipDetailsPanel';

interface CharacterProfileModalProps {
  character: UmamusumeCharacter;
  relation: CharacterRelation;
  posts: PostItem[];
  stories?: StoryItem[];
  liveFollowers?: number;
  currentPortraitStyle: PortraitStyle;
  onChangeCharacterPortrait: (charId: string, style: PortraitStyle) => void;
  onChangeRelationshipLabel: (charId: string, label: string) => void;
  onSetNickname?: (charId: string, nickname: string | null) => Promise<{ ok: boolean; error?: string }>;
  onRecalculateRelationship?: (charId: string) => void;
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
  onClose: () => void;
  onToggleFollow: (charId: string) => void;
  onStartDm: (charId: string) => void;
  onPlanActivity: (charId: string) => void;
  onSelectCharacter: (charId: string) => void;
  onGeneratePostAbout: (char: UmamusumeCharacter) => void;
  onOpenStory?: (storyId: string) => void;
  onGenerateStoryForChar?: (char: UmamusumeCharacter) => void;
  isGeneratingStory?: boolean;
  onLikePost?: (postId: string) => void;
  onRepost?: (postId: string) => void;
  onOpenPost?: (postId: string) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  isTrainee?: boolean;
}

const PORTRAIT_OPTIONS: Array<{ id: PortraitStyle; label: string }> = [
  { id: 'racing', label: 'Racing' },
  { id: 'uniform', label: 'Uniform' },
  { id: 'casual', label: 'Casual (3D)' },
  { id: 'icon', label: 'Icon' },
];

export function CharacterProfileModal({
  character,
  relation,
  posts,
  stories = [],
  liveFollowers,
  currentPortraitStyle,
  onChangeCharacterPortrait,
  onChangeRelationshipLabel,
  onSetNickname,
  onRecalculateRelationship,
  onAttemptReconciliation,
  onToggleUserBlock,
  onClose,
  onToggleFollow,
  onStartDm,
  onPlanActivity,
  onSelectCharacter,
  onGeneratePostAbout,
  onOpenStory,
  onGenerateStoryForChar,
  isGeneratingStory = false,
  onLikePost,
  onRepost,
  onOpenPost,
  onOpenImage,
  isTrainee = false,
}: CharacterProfileModalProps) {
  const [showFollowingList, setShowFollowingList] = useState(false);
  const [showFeelingCard, setShowFeelingCard] = useState(false);
  const [editingChemistry, setEditingChemistry] = useState(false);
  const [customChemistry, setCustomChemistry] = useState('');
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState(relation.nickname || '');
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [savingNickname, setSavingNickname] = useState(false);
  const [selectedBadgeTitle, setSelectedBadgeTitle] = useState<string | null>(null);
  const [showTitleProgress, setShowTitleProgress] = useState(false);
  const [showRelationshipDetails, setShowRelationshipDetails] = useState(true);
  const [connectionFilter, setConnectionFilter] = useState<'all' | ConnectionCategory>('all');
  const [showAllConnections, setShowAllConnections] = useState(false);

  useEffect(() => {
    setSelectedBadgeTitle(null);
    setShowTitleProgress(false);
    setEditingNickname(false);
    setNicknameDraft(relation.nickname || '');
    setNicknameError(null);
    setShowRelationshipDetails(true);
    setConnectionFilter('all');
    setShowAllConnections(false);
  }, [character.id]);

  const charPosts = posts.filter((p) => p.authorId === character.id);
  const charStories = stories
    .filter((s) => s.authorId === character.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);
  const currentThought = getContextAwareThought(character, relation);
  const meta = GAMETORA_META[character.id];
  const lore = meta?.lore;
  const bondBarWidth = Math.max(2, Math.min(100, Math.abs(relation.affinity)));
  const barColor = getBondBarColor(relation.affinity);
  const bannerArt = meta?.supportArtUrls?.[0];
  const primaryCol = meta?.colorMain || character.primaryColor || '#1D9BF0';
  const secondaryCol = meta?.colorSub || '#64748B';
  const followingCount = computeRealisticFollowingCount(character);
  const followingList = getCharacterFollowingList(character);
  const prettyBirthday = formatBirthday(meta?.birthday);
  const titleDetails = getCharacterTitleDetails(character.id, relation);
  const gameToraUrl = getVerifiedGameToraUrl(character.id);
  const connections = getCharacterConnections(character.id);
  const availableConnectionCategories = (
    Object.keys(CONNECTION_CATEGORY_META) as ConnectionCategory[]
  ).filter((cat) => connections.some((c) => c.categories.includes(cat)));
  const filteredConnections =
    connectionFilter === 'all'
      ? connections
      : connections.filter((c) => c.categories.includes(connectionFilter));
  const visibleConnections = showAllConnections
    ? filteredConnections
    : filteredConnections.slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[700px] max-h-[92dvh] bg-white dark:bg-[#000000] sm:rounded-2xl rounded-t-3xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden flex flex-col shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Close Button (always visible) */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors"
          aria-label="Close profile"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Single scroll container so Banner & overlapping Avatar never clip! */}
        <div className="overflow-y-auto overscroll-contain custom-scrollbar flex-1 min-h-0 pb-[env(safe-area-inset-bottom)]">
          {/* Header Banner (official support art banner or subtle dual-tone theme) */}
          <div
            className="relative h-48 sm:h-56 w-full overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${primaryCol}40 0%, ${secondaryCol}30 100%)`,
            }}
          >
            {bannerArt && (
              <>
                <img
                  src={bannerArt}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center opacity-85 pointer-events-none select-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />
              </>
            )}
            {gameToraUrl && (
              <a
                href={gameToraUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Open ${character.name}'s GameTora profile in a new tab`}
                className="absolute bottom-14 right-3 z-30 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-black/65 hover:bg-black/85 active:scale-95 px-2.5 py-1 rounded-full border border-white/20 backdrop-blur-xs shadow-md transition-all cursor-pointer pointer-events-auto"
              >
                GameTora
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
          </div>

          <div className="px-5 pb-6">
            {/* Avatar + Floating "Currently feeling" Thought Bubble cleanly overlapping banner */}
            <div className="relative z-20 flex items-end justify-between -mt-12 gap-3 flex-wrap pointer-events-none">
              <div className="relative flex items-end gap-2 pointer-events-auto">
                <div className="rounded-full ring-4 ring-white dark:ring-black bg-white dark:bg-black shadow-md shrink-0">
                  <CharacterAvatar
                    character={character}
                    portraitStyle={currentPortraitStyle}
                    size="xl"
                  />
                </div>
                {/* Clickable Floating Thought Bubble */}
                <button
                  type="button"
                  onClick={() => setShowFeelingCard((v) => !v)}
                  className="relative -ml-2 mb-12 sm:mb-14 max-w-[205px] sm:max-w-[240px] px-3 py-2 rounded-2xl bg-[#1A1D21]/92 hover:bg-[#24282E] text-white text-left shadow-xl border border-white/10 transition-transform active:scale-95"
                  title="Tap to read full inner thoughts"
                >
                  <span className="absolute -left-2 bottom-2.5 w-2.5 h-2.5 rounded-full bg-[#1A1D21]/92 border border-white/10" />
                  <span className="absolute -left-4 bottom-1 w-1.5 h-1.5 rounded-full bg-[#1A1D21]/92" />
                  <p className="text-[12px] leading-snug line-clamp-2 font-medium text-white/95">
                    {currentThought}
                  </p>
                </button>
              </div>
              <div className="flex items-center gap-2 pt-3 flex-wrap pointer-events-auto">
                <button
                  type="button"
                  disabled={Boolean(relation.blockedByCharacter || relation.blockedByUser)}
                  onClick={() => onPlanActivity(character.id)}
                  title={
                    relation.blockedByCharacter || relation.blockedByUser
                      ? 'Unavailable while contact is blocked'
                      : `Plan an activity with ${character.name}`
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <CalendarHeart className="w-3.5 h-3.5 text-[#1D9BF0]" />
                  Plan
                </button>
                {isTrainee && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                    Trainee
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onStartDm(character.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[13px] font-bold transition-colors whitespace-nowrap ${
                    relation.blockedByCharacter
                      ? 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20'
                      : 'border-[#CFD9DE] dark:border-[#536471] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]'
                  }`}
                >
                  {relation.blockedByCharacter ? (
                    <>
                      <Handshake className="w-3.5 h-3.5" />
                      Reconcile
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-3.5 h-3.5" />
                      DM
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFollow(character.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-bold transition-colors whitespace-nowrap ${
                    relation.following
                      ? 'border border-[#CFD9DE] dark:border-[#536471] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]'
                      : 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] hover:opacity-90'
                  }`}
                >
                  {relation.following ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      Follow
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Expanded "Currently feeling" Thought Card */}
            {showFeelingCard && (
              <div className="mt-3 p-4 rounded-2xl bg-[#1A1D21] dark:bg-[#1C1F24] border border-[#2F3336] text-white shadow-lg animate-post-reveal space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-white/60">
                    Currently feeling
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFeelingCard(false)}
                    className="text-white/50 hover:text-white"
                    aria-label="Hide thought bubble"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[14px] leading-relaxed font-semibold text-white/95">
                  {currentThought}
                </p>
              </div>
            )}

            <div className="mt-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                  {character.name}
                </h2>
                {character.verified && <BadgeCheck className="w-5 h-5 text-[#1D9BF0]" />}
                {character.status === 'upcoming' && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-400">
                    Upcoming
                  </span>
                )}
                {character.status === 'npc' && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-600 dark:text-slate-300">
                    Tracen Cast
                  </span>
                )}
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                    relation.statusLabel
                  )}`}
                >
                  {relation.statusLabel}
                </span>
                {relation.blockedByCharacter && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35">
                    <ShieldAlert className="w-3 h-3" />
                    Blocked you
                  </span>
                )}
                {relation.blockedByUser && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/35">
                    <Ban className="w-3 h-3" />
                    Blocked by you
                  </span>
                )}
              </div>
              <div className="text-[14px] text-[#536471] dark:text-[#71767B] flex items-center gap-1.5 flex-wrap">
                <span>@{character.handle}</span>
                {relation.nickname && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#1D9BF0]/12 text-[#1D9BF0]">
                    Chat nickname: {relation.nickname}
                  </span>
                )}
                {relation.followsUser && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EFF3F4] dark:bg-[#202327] text-[#536471] dark:text-[#8B98A5]">
                    Follows you
                  </span>
                )}
                <span aria-hidden="true">·</span>
                <span>{character.jpName}</span>
              </div>
              <p className="mt-2.5 text-[15px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug">
                {lore?.tagline || character.bio}
              </p>
              <div className="mt-2.5 flex items-center gap-2.5 flex-wrap text-[13px] text-[#536471] dark:text-[#71767B]">
                <span>{lore?.dorm || character.dorm}</span>
                {lore?.class && <span>· {lore.class}</span>}
                {meta?.height && <span>· {meta.height} cm</span>}
                {OFFICIAL_THREE_SIZES[character.id] && (
                  <span className="tabular-nums">· {OFFICIAL_THREE_SIZES[character.id]}</span>
                )}
                {prettyBirthday && <span>· Birthday {prettyBirthday}</span>}
                {meta?.rlRecord && <span>· Record {meta.rlRecord}</span>}
              </div>

              {/* Realistic Following / Followers Row */}
              <div className="mt-3 flex items-center gap-5 text-[14px] text-[#536471] dark:text-[#71767B]">
                <button
                  type="button"
                  onClick={() => setShowFollowingList((v) => !v)}
                  className="hover:underline text-left"
                >
                  <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                    {formatCompactCount(followingCount)}
                  </strong>{' '}
                  Following
                </button>
                <span>
                  <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                    {formatCompactCount((liveFollowers ?? character.baseFollowers) + (relation.following ? 1 : 0))}
                  </strong>{' '}
                  Followers
                </span>
              </div>

              {/* Expandable Following List */}
              {showFollowingList && (
                <div className="mt-3 p-3 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                      Followed by {character.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowFollowingList(false)}
                      className="text-[11px] font-semibold text-[#1D9BF0] hover:underline"
                    >
                      Hide
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                    {followingList.map((fc) => (
                      <button
                        key={fc.id}
                        type="button"
                        onClick={() => {
                          setShowFollowingList(false);
                          onSelectCharacter(fc.id);
                        }}
                        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white dark:hover:bg-[#202327] text-left transition-colors"
                      >
                        <CharacterAvatar
                          character={fc}
                          portraitStyle={currentPortraitStyle}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate flex items-center gap-1">
                            <span className="truncate">{fc.name}</span>
                            {fc.verified && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#536471] dark:text-[#71767B] truncate">
                            @{fc.handle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Per-character GameTora Portrait Switcher */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
              <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] mb-2">
                Profile photo outfit
              </div>
              <div className="grid grid-cols-4 gap-2">
                {PORTRAIT_OPTIONS.map((opt) => {
                  const active = currentPortraitStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeCharacterPortrait(character.id, opt.id)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors ${
                        active
                          ? 'border-[#1D9BF0] bg-[#1D9BF0]/10'
                          : 'border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
                      }`}
                    >
                      <CharacterAvatar
                        character={character}
                        portraitStyle={opt.id}
                        size="md"
                      />
                      <span className="text-[11px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] whitespace-nowrap">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Status AI–style "Your Relationship" Card */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                  Your Relationship
                </h3>
                <span className="text-[12px] text-[#536471] dark:text-[#8B98A5]">
                  Mood: {relation.mood}
                </span>
              </div>

              <div className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`text-[13px] font-bold px-2.5 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                      relation.statusLabel
                    )}`}
                  >
                    {relation.statusLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    {typeof relation.lastDelta === 'number' && relation.lastDelta !== 0 && (
                      <span
                        className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                          relation.lastDelta > 0
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {formatBondDelta(relation.lastDelta)}
                      </span>
                    )}
                    <span className="text-[14px] font-extrabold tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                      {formatBondPercent(relation.affinity)}
                    </span>
                  </div>
                </div>

                {/* Yellow (<35%), Green (>=35%), Red (<0%) Bond Bar */}
                <div className="h-2.5 rounded-full bg-[#E1E8ED] dark:bg-[#2F3336] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${relation.affinity === 0 ? 0 : bondBarWidth}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>

                {relation.lastReason && (
                  <p className="text-[12px] text-[#536471] dark:text-[#A1A9B2] leading-snug">
                    {relation.lastReason}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setEditingChemistry((v) => !v)}
                    className="flex-1 min-w-[140px] py-2 rounded-xl bg-white dark:bg-[#24272B] hover:bg-[#EFF3F4] dark:hover:bg-[#2F3336] border border-[#EFF3F4] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <HeartHandshake className="w-4 h-4 text-[#1D9BF0]" />
                    {editingChemistry ? 'Done' : 'Change chemistry'}
                  </button>
                  {onSetNickname && (() => {
                    const nickUnlocked = relation.affinity >= NICKNAME_UNLOCK_BOND;
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setNicknameDraft(relation.nickname || '');
                          setNicknameError(null);
                          setEditingNickname((v) => !v);
                        }}
                        title={
                          nickUnlocked
                            ? 'Set or edit conversation nickname'
                            : `Custom nicknames unlock at ${NICKNAME_UNLOCK_BOND}% Bond (currently ${relation.affinity.toFixed(1)}%)`
                        }
                        className={`px-3 py-2 rounded-xl bg-white dark:bg-[#24272B] hover:bg-[#EFF3F4] dark:hover:bg-[#2F3336] border border-[#EFF3F4] dark:border-[#333639] text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                          nickUnlocked
                            ? 'text-[#0F1419] dark:text-[#E7E9EA]'
                            : 'text-[#536471] dark:text-[#8B98A5]'
                        }`}
                      >
                        {nickUnlocked ? (
                          <Pencil className="w-3.5 h-3.5 text-[#1D9BF0]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-amber-500" />
                        )}
                        {relation.nickname
                          ? 'Nickname'
                          : nickUnlocked
                          ? 'Set nickname'
                          : `Nickname (${NICKNAME_UNLOCK_BOND}%)`}
                      </button>
                    );
                  })()}
                  {onRecalculateRelationship && (
                    <button
                      type="button"
                      onClick={() => onRecalculateRelationship(character.id)}
                      title="Check if the relationship label matches your Bond and real interaction history"
                      className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#24272B] hover:bg-[#EFF3F4] dark:hover:bg-[#2F3336] border border-[#EFF3F4] dark:border-[#333639] text-[12px] font-semibold text-[#536471] dark:text-[#A1A9B2] inline-flex items-center gap-1 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Recheck
                    </button>
                  )}
                </div>

                {editingNickname && onSetNickname && (
                  <div className="pt-2 space-y-2 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                        Conversation nickname (keeps official name)
                      </span>
                      {relation.nickname && (
                        <button
                          type="button"
                          disabled={savingNickname}
                          onClick={async () => {
                            setSavingNickname(true);
                            setNicknameError(null);
                            try {
                              await onSetNickname(character.id, null);
                              setNicknameDraft('');
                              setEditingNickname(false);
                            } finally {
                              setSavingNickname(false);
                            }
                          }}
                          className="text-rose-600 dark:text-rose-400 font-semibold hover:underline"
                        >
                          Restore official
                        </button>
                      )}
                    </div>
                    {relation.affinity < NICKNAME_UNLOCK_BOND ? (
                      <div className="space-y-1.5">
                        <p className="text-[11.5px] text-[#536471] dark:text-[#A1A9B2]">
                          Custom nicknames for {character.name} unlock at{' '}
                          <span className="font-bold">{NICKNAME_UNLOCK_BOND}% Bond</span> (currently{' '}
                          <span className="font-bold">{relation.affinity.toFixed(1)}%</span>).
                        </p>
                        <div className="h-1.5 w-full rounded-full bg-[#EFF3F4] dark:bg-[#2F3336] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-all"
                            style={{
                              width: `${Math.min(100, Math.round((relation.affinity / NICKNAME_UNLOCK_BOND) * 100))}%`,
                            }}
                          />
                        </div>
                        <p className="text-[10.5px] text-[#536471] dark:text-[#71767B]">
                          Friendly (15%), playful (25%), affectionate (40%), and romantic (65%) tones unlock at higher Bond levels.
                        </p>
                      </div>
                    ) : (
                      <>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const check = validateCustomNickname({
                              rawNickname: nicknameDraft,
                              character,
                              relation,
                            });
                            if (!check.ok) {
                              setNicknameError(check.error || 'Invalid nickname.');
                              return;
                            }
                            setSavingNickname(true);
                            setNicknameError(null);
                            try {
                              const res = await onSetNickname(character.id, check.sanitized);
                              if (!res.ok) {
                                setNicknameError(res.error || 'Could not update nickname.');
                              } else {
                                setEditingNickname(false);
                              }
                            } finally {
                              setSavingNickname(false);
                            }
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={nicknameDraft}
                            onChange={(e) => {
                              setNicknameDraft(e.target.value);
                              setNicknameError(null);
                            }}
                            maxLength={NICKNAME_MAX_LEN}
                            placeholder={`e.g. nickname for ${character.name.split(' ')[0]}`}
                            className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white dark:bg-black border border-[#CFD9DE] dark:border-[#333639] text-[12.5px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
                          />
                          <button
                            type="submit"
                            disabled={savingNickname || !nicknameDraft.trim()}
                            className="px-3 py-1.5 rounded-xl bg-[#1D9BF0] text-white text-[12px] font-bold disabled:opacity-40 inline-flex items-center gap-1"
                          >
                            {savingNickname && <Loader2 className="w-3 h-3 animate-spin" />}
                            Save
                          </button>
                        </form>
                        {nicknameError ? (
                          <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                            {nicknameError}
                          </p>
                        ) : (
                          <p className="text-[11px] text-[#536471] dark:text-[#71767B]">
                            Neutral nicknames unlock at {NICKNAME_UNLOCK_BOND}% Bond; friendly (15%), playful (25%), affectionate (40%), and romantic (65%) unlock as Bond rises.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {editingChemistry && (
                  <div className="pt-2 space-y-2.5 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {CHEMISTRY_PRESETS.map(({ tag, minBond }) => {
                        const unlocked = relation.affinity >= minBond;
                        const selected =
                          relation.statusLabel.toLowerCase() === tag.toLowerCase();
                        return (
                          <button
                            key={tag}
                            type="button"
                            disabled={!unlocked}
                            title={
                              unlocked
                                ? `Set chemistry to ${tag}`
                                : `Requires ${minBond}% bond (currently ${relation.affinity.toFixed(1)}%)`
                            }
                            onClick={() => {
                              if (!unlocked) return;
                              onChangeRelationshipLabel(character.id, tag);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                              selected
                                ? getRelationshipBadgeClass(tag) + ' ring-1 ring-current'
                                : unlocked
                                  ? 'border-[#CFD9DE] dark:border-[#333639] bg-white dark:bg-black text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-[#E7E9EA]'
                                  : 'border-[#EFF3F4] dark:border-[#24272B] bg-[#F7F9F9] dark:bg-[#111315] text-[#8B98A5]/70 dark:text-[#536471] cursor-not-allowed opacity-70'
                            }`}
                          >
                            {!unlocked && <Lock className="w-2.5 h-2.5 shrink-0" />}
                            <span>{tag}</span>
                            {!unlocked && (
                              <span className="text-[10px] opacity-80">{minBond}%</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {isCustomChemistryUnlocked(relation.affinity) ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const clean = customChemistry.trim();
                          if (!clean) return;
                          onChangeRelationshipLabel(character.id, clean.slice(0, 42));
                          setCustomChemistry('');
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={customChemistry}
                          onChange={(e) => setCustomChemistry(e.target.value)}
                          placeholder="Custom chemistry (e.g. Secret Lovers and Rivals)"
                          className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white dark:bg-black border border-[#CFD9DE] dark:border-[#333639] text-[12px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
                        />
                        <button
                          type="submit"
                          disabled={!customChemistry.trim()}
                          className="px-3 py-1.5 rounded-xl bg-[#1D9BF0] text-white text-[12px] font-bold disabled:opacity-40"
                        >
                          Set
                        </button>
                      </form>
                    ) : (
                      <div
                        title={`Requires ${CUSTOM_CHEMISTRY_MIN_BOND}% bond to set a custom label manually`}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#111315] border border-dashed border-[#CFD9DE] dark:border-[#2F3336] text-[11px] text-[#536471] dark:text-[#71767B]"
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        <span>
                          Custom chemistry unlocks at {CUSTOM_CHEMISTRY_MIN_BOND}% bond (AI-earned labels always remain).
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {(titleDetails.publicBadges.length > 0 || titleDetails.lorebookEntries.length > 0) && (
                <div className="pt-1 space-y-2">
                  {titleDetails.publicBadges.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {titleDetails.publicBadges.map((badge) => {
                        const isActive = selectedBadgeTitle === badge.title;
                        return (
                          <button
                            key={badge.title}
                            type="button"
                            onClick={() =>
                              setSelectedBadgeTitle((cur) =>
                                cur === badge.title ? null : badge.title
                              )
                            }
                            title="Tap to inspect Special Title description"
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                              isActive
                                ? 'border-amber-500 bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100'
                                : 'border-amber-400/50 bg-amber-50 text-amber-800 hover:bg-amber-100/80 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-500/40 dark:hover:bg-amber-900/40'
                            }`}
                          >
                            {badge.isExclusive ? (
                              <Sparkles className="w-3 h-3 shrink-0" />
                            ) : (
                              <Award className="w-3 h-3 shrink-0" />
                            )}
                            <span>{badge.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedBadgeTitle && (() => {
                    const activeBadge = titleDetails.publicBadges.find(
                      (b) => b.title === selectedBadgeTitle
                    );
                    if (!activeBadge) return null;
                    return (
                      <div className="rounded-xl border border-amber-400/40 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 text-[12px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-amber-900 dark:text-amber-200">
                            {activeBadge.title}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            {activeBadge.isExclusive ? 'Always Public' : 'Unlocked'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#536471] dark:text-[#A1A9B2] leading-snug">
                          {activeBadge.description}
                        </p>
                      </div>
                    );
                  })()}

                  {titleDetails.lorebookEntries.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowTitleProgress((v) => !v)}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D9BF0] hover:underline"
                      >
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Special Title{' '}
                          {titleDetails.lorebookEntries.some((e) => e.unlocked)
                            ? '(Unlocked)'
                            : `(${titleDetails.lorebookEntries[0].hidden ? 'Hidden' : `${titleDetails.lorebookEntries[0].overallPct}%`})`}
                        </span>
                        {showTitleProgress ? (
                          <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>

                      {showTitleProgress && (
                        <div className="mt-2 space-y-2">
                          {titleDetails.lorebookEntries.map((entry) => {
                            const isMaskedSecret = entry.hidden && !entry.unlocked;
                            return (
                              <div
                                key={entry.id}
                                className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-3 space-y-1.5 text-[12px]"
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                                    {isMaskedSecret ? (
                                      <Lock className="w-3.5 h-3.5 text-[#536471] dark:text-[#8B98A5] shrink-0" />
                                    ) : entry.alwaysPublic ? (
                                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                    ) : (
                                      <Award
                                        className={`w-3.5 h-3.5 shrink-0 ${
                                          entry.unlocked
                                            ? 'text-amber-500'
                                            : 'text-[#536471] dark:text-[#8B98A5]'
                                        }`}
                                      />
                                    )}
                                    <span>{entry.title}</span>
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      entry.alwaysPublic
                                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                        : entry.unlocked
                                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                          : 'bg-[#EFF3F4] dark:bg-[#24272B] text-[#536471] dark:text-[#8B98A5]'
                                    }`}
                                  >
                                    {entry.alwaysPublic
                                      ? 'Always Public'
                                      : entry.unlocked
                                        ? 'Unlocked'
                                        : isMaskedSecret
                                          ? 'Secret'
                                          : `${entry.overallPct}%`}
                                  </span>
                                </div>

                                <p className="text-[#536471] dark:text-[#A1A9B2] leading-snug">
                                  {entry.description}
                                </p>

                                <p className="text-[11px] font-medium text-[#0F1419] dark:text-[#E7E9EA]">
                                  {entry.requirementText}
                                </p>

                                {!isMaskedSecret && !entry.alwaysPublic && entry.steps.length > 0 && (
                                  <div className="space-y-1.5 pt-0.5">
                                    <div className="h-1.5 rounded-full bg-[#E1E8ED] dark:bg-[#2F3336] overflow-hidden">
                                      <div
                                        className={`h-full rounded-full transition-all duration-300 ${
                                          entry.unlocked ? 'bg-emerald-500' : 'bg-[#1D9BF0]'
                                        }`}
                                        style={{ width: `${entry.overallPct}%` }}
                                      />
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {entry.steps.map((st, idx) => (
                                        <span key={`${entry.id}-step-${idx}`} className="inline-flex items-center gap-1.5">
                                          {idx > 0 && entry.matchMode === 'any' && (
                                            <span className="text-[10px] font-bold uppercase text-[#536471] dark:text-[#8B98A5]">
                                              or
                                            </span>
                                          )}
                                          <span
                                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                              st.met
                                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                                : 'border-[#CFD9DE] dark:border-[#2F3336] bg-white dark:bg-black text-[#536471] dark:text-[#8B98A5]'
                                            }`}
                                          >
                                            {st.label}: {st.current}/{st.target}
                                          </span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {relation.memories.length > 0 && (
                <ul className="pt-1 space-y-1 text-[12px] text-[#536471] dark:text-[#8B98A5] list-disc pl-4">
                  {relation.memories.slice(-6).map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              )}

              {/* Relationship Details: 14 Dimensions, Deterioration Meter, Blocking & Reconciliation */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowRelationshipDetails((v) => !v)}
                  className="w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] text-[12.5px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#202327] transition-colors"
                >
                  <span>Relationship Details, Boundaries &amp; 14 Dimensions</span>
                  {showRelationshipDetails ? (
                    <ChevronUp className="w-4 h-4 text-[#536471]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#536471]" />
                  )}
                </button>
                {showRelationshipDetails && (
                  <RelationshipDetailsPanel
                    charId={character.id}
                    charName={character.name}
                    relation={relation}
                    onAttemptReconciliation={onAttemptReconciliation}
                    onToggleUserBlock={onToggleUserBlock}
                    defaultOpenReconcile={Boolean(relation.blockedByCharacter)}
                  />
                )}
              </div>
            </div>

            {/* Status AI–style Stories Highlight Row (3 Cards) */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                  Stories
                </h3>
                {onGenerateStoryForChar && (
                  <button
                    type="button"
                    disabled={isGeneratingStory}
                    onClick={() => onGenerateStoryForChar(character)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D9BF0] hover:underline disabled:opacity-50"
                  >
                    {isGeneratingStory ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    {isGeneratingStory ? 'Posting…' : 'New story'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {charStories.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onOpenStory?.(st.id)}
                    className="relative aspect-[3/4.1] rounded-2xl overflow-hidden text-left group border border-[#EFF3F4] dark:border-[#2F3336]"
                    style={{
                      background: `linear-gradient(180deg, ${st.gradientFrom} 0%, ${st.gradientTo} 100%)`,
                    }}
                  >
                    {st.imageUrl && (
                      <>
                        <img
                          src={st.imageUrl}
                          alt={st.headline}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                      </>
                    )}
                    <div className="relative z-10 h-full p-2.5 flex flex-col justify-end">
                      <span className="text-[12px] font-bold text-white leading-tight line-clamp-2 drop-shadow">
                        {st.headline}
                      </span>
                    </div>
                  </button>
                ))}

                {charStories.length < 3 &&
                  Array.from({ length: 3 - charStories.length }).map((_, i) => (
                    <button
                      key={`empty-st-${i}`}
                      type="button"
                      disabled={isGeneratingStory || !onGenerateStoryForChar}
                      onClick={() => onGenerateStoryForChar?.(character)}
                      className="aspect-[3/4.1] rounded-2xl border border-dashed border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#14161A] flex flex-col items-center justify-center gap-1 text-[#536471] dark:text-[#71767B] hover:border-[#1D9BF0]/50 transition-colors disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-[11px] font-medium">Story</span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Official GameTora Lorebook Details */}
            {lore && (
              <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-2 text-[13px]">
                <div className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">Profile lore</div>
                {lore.selfIntro && (
                  <p className="italic text-[#536471] dark:text-[#8B98A5] leading-relaxed">
                    “{lore.selfIntro}”
                  </p>
                )}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
                  {lore.strong && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Good at</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.strong}</dd>
                    </div>
                  )}
                  {lore.weak && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Weak at</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.weak}</dd>
                    </div>
                  )}
                  {lore.ears && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Ears</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.ears}</dd>
                    </div>
                  )}
                  {lore.tail && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Tail</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.tail}</dd>
                    </div>
                  )}
                </dl>
                {lore.secrets.length > 0 && (
                  <div className="pt-1">
                    <div className="text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] mb-1">
                      Trivia
                    </div>
                    <ul className="space-y-1 text-[12px] text-[#536471] dark:text-[#8B98A5] list-disc pl-4">
                      {lore.secrets.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Official Gallery Art (Uniform, Racing, 3D Idle Casual) */}
            {(meta?.fullUniformArtUrl || meta?.fullRacingArtUrl || meta?.casualFullUrl) && (
              <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] mb-2">
                  Gallery
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {meta.fullUniformArtUrl && (
                    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-2 text-center">
                      <img
                        src={meta.fullUniformArtUrl}
                        alt={`${character.name} uniform`}
                        referrerPolicy="no-referrer"
                        className="h-36 mx-auto object-contain"
                      />
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-1">
                        Uniform
                      </div>
                    </div>
                  )}
                  {meta.fullRacingArtUrl && (
                    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-2 text-center">
                      <img
                        src={meta.fullRacingArtUrl}
                        alt={`${character.name} racing outfit`}
                        referrerPolicy="no-referrer"
                        className="h-36 mx-auto object-contain"
                      />
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-1">
                        Racing
                      </div>
                    </div>
                  )}
                  {meta.casualFullUrl && (
                    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-2 text-center">
                      <img
                        src={meta.casualFullUrl}
                        alt={`${character.name} casual clothes`}
                        referrerPolicy="no-referrer"
                        className="h-36 mx-auto object-contain"
                      />
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-1">
                        Casual (3D)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Structured Connections & Relationships */}
            {connections.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <p className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                    Connections & relationships ({connections.length})
                  </p>
                  {connections.length > 3 && (
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setConnectionFilter('all')}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                          connectionFilter === 'all'
                            ? 'bg-[#0F1419] text-white border-[#0F1419] dark:bg-[#EFF3F4] dark:text-[#0F1419]'
                            : 'bg-transparent text-[#536471] dark:text-[#71767B] border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
                        }`}
                      >
                        All
                      </button>
                      {availableConnectionCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setConnectionFilter(cat)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                            connectionFilter === cat
                              ? 'bg-[#0F1419] text-white border-[#0F1419] dark:bg-[#EFF3F4] dark:text-[#0F1419]'
                              : 'bg-transparent text-[#536471] dark:text-[#71767B] border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
                          }`}
                        >
                          {CONNECTION_CATEGORY_META[cat].label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {visibleConnections.map((conn) => {
                    const fc = CHARACTER_BY_ID[conn.targetId];
                    if (!fc) return null;
                    return (
                      <button
                        key={conn.targetId}
                        type="button"
                        onClick={() => onSelectCharacter(conn.targetId)}
                        className="text-left flex items-start gap-2.5 p-2.5 rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] hover:bg-[#EFF3F4] dark:hover:bg-[#202327] transition-colors"
                      >
                        <CharacterAvatar
                          character={fc}
                          portraitStyle={currentPortraitStyle}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-[12.5px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                              {fc.name}
                            </span>
                            {conn.categories.map((cat) => (
                              <span
                                key={cat}
                                className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9.5px] font-bold leading-none ${CONNECTION_CATEGORY_META[cat].badgeClass}`}
                              >
                                {CONNECTION_CATEGORY_META[cat].label}
                              </span>
                            ))}
                          </div>
                          {conn.summary && (
                            <p className="text-[11px] text-[#536471] dark:text-[#71767B] leading-snug line-clamp-2">
                              {conn.summary}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {filteredConnections.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllConnections((prev) => !prev)}
                    className="mt-2 text-[12px] font-semibold text-[#1D9BF0] hover:underline"
                  >
                    {showAllConnections
                      ? 'Show fewer'
                      : `Show all ${filteredConnections.length} connections`}
                  </button>
                )}
              </div>
            )}

            {/* Quick Action */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#536471] dark:text-[#71767B]">
                Have {character.name} post right now
              </span>
              <button
                type="button"
                onClick={() => {
                  onGeneratePostAbout(character);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold hover:opacity-90 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                New post from her
              </button>
            </div>

            {/* Full Social Post Cards for "Posts by [Character]" */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
              <p className="text-[14px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] mb-3">
                Posts by {character.name} ({charPosts.length})
              </p>
              {charPosts.length === 0 ? (
                <p className="text-[13px] text-[#536471] dark:text-[#71767B]">
                  No posts yet. Click “New post from her” or mention @{character.handle}!
                </p>
              ) : (
                <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336] border border-[#EFF3F4] dark:border-[#2F3336] rounded-2xl overflow-hidden">
                  {charPosts.map((p) => {
                    const replyCount = Math.max(p.replies.length, p.totalReplies || 0);
                    return (
                      <article
                        key={p.id}
                        onClick={() => {
                          if (onOpenPost) {
                            onClose();
                            onOpenPost(p.id);
                          }
                        }}
                        className="p-3.5 hover:bg-[#F7F9F9]/70 dark:hover:bg-[#16181C]/70 transition-colors cursor-pointer"
                      >
                        <div className="flex gap-2.5">
                          <CharacterAvatar
                            character={character}
                            portraitStyle={currentPortraitStyle}
                            size="sm"
                            className="shrink-0 mt-0.5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 flex-wrap text-[14px] leading-tight">
                              <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                                {character.name}
                              </span>
                              {character.verified && (
                                <BadgeCheck className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                              )}
                              <span className="text-[#536471] dark:text-[#71767B] text-[13px] truncate">
                                @{character.handle}
                              </span>
                              <span className="text-[#536471] dark:text-[#71767B] text-[12px]">
                                · {formatRelativeTime(p.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[14.5px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug whitespace-pre-wrap break-words">
                              {p.content}
                            </p>
                            {(() => {
                              const pImages = getNormalizedImageList(p);
                              if (pImages.length === 0) return null;
                              return (
                                <div className="mt-2 flex gap-1.5 flex-wrap">
                                  {pImages.slice(0, 4).map((url, idx) => (
                                    <button
                                      key={`${url}-${idx}`}
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenImage?.({
                                          url,
                                          authorName: character.name,
                                          authorHandle: character.handle,
                                          caption: p.content,
                                          credit: p.imageCredit,
                                          sourceUrl: p.imageSourceUrl,
                                        });
                                      }}
                                      className="rounded-xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] block cursor-zoom-in"
                                    >
                                      <img
                                        src={url}
                                        alt={idx === 0 ? '' : `Attachment ${idx + 1}`}
                                        referrerPolicy="no-referrer"
                                        className={
                                          pImages.length === 1
                                            ? 'max-h-56 w-auto max-w-full object-cover'
                                            : 'h-28 w-28 object-cover'
                                        }
                                      />
                                    </button>
                                  ))}
                                </div>
                              );
                            })()}
                            <div
                              className="mt-2.5 flex items-center gap-6 text-[13px] text-[#536471] dark:text-[#71767B] tabular-nums"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (onOpenPost) {
                                    onClose();
                                    onOpenPost(p.id);
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 hover:text-[#1D9BF0] transition-colors"
                              >
                                <MessageCircle className="w-4 h-4" />
                                {formatCompactCount(replyCount)}
                              </button>
                              <button
                                type="button"
                                onClick={() => onRepost?.(p.id)}
                                className={`inline-flex items-center gap-1.5 transition-colors ${
                                  p.repostedByUser ? 'text-[#00BA7C]' : 'hover:text-[#00BA7C]'
                                }`}
                              >
                                <Repeat2 className="w-4 h-4" />
                                {formatCompactCount(p.reposts)}
                              </button>
                              <button
                                type="button"
                                onClick={() => onLikePost?.(p.id)}
                                className={`inline-flex items-center gap-1.5 transition-colors ${
                                  p.likedByUser ? 'text-[#F91880]' : 'hover:text-[#F91880]'
                                }`}
                              >
                                <Heart
                                  className="w-4 h-4"
                                  fill={p.likedByUser ? 'currentColor' : 'none'}
                                />
                                {formatCompactCount(p.likes)}
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
