import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarHeart,
  Clock,
  Compass,
  FastForward,
  Flame,
  Globe,
  Home,
  ImagePlus,
  Link2,
  Loader2,
  LogOut,
  MessageSquare,
  Moon,
  PenSquare,
  RefreshCw,
  Search,
  Sun,
  Trophy,
  User,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from './data/characters';
import {
  buildInitialRelations,
  createInitialWorldState,
  getStatusLabelForAffinity,
} from './data/initialWorld';
import { pickRandomScenarios, type QuickScenarioDef } from './data/starterFeedPool';
import { evaluateNewUnlockedTitles } from './data/specialTitles';
import type {
  ActiveTab,
  ActivityLogChange,
  ActivityLogItem,
  ActivityPlan,
  ActivityTurn,
  ActivityVibe,
  CraneGameSessionResult,
  DirectMessage,
  GlobalPersonaTemplate,
  GroupChat,
  GroupChatDelta,
  GroupChatMessage,
  InteractiveEventTurn,
  MessageReplyRef,
  OutcomePopupData,
  PortraitStyle,
  PostItem,
  RaceDayOutcome,
  ReconciliationMethod,
  ReconciliationOutcome,
  ReplyItem,
  ScenarioId,
  AuthUser,
  StoryComment,
  StoryItem,
  SuggestedActivityRef,
  TrainerState,
  TrainingStatKey,
  UmamusumeCharacter,
  UniverseSummary,
  UserPersona,
  WorldEventItem,
  WorldPreset,
  WorldState,
} from './types/social';
import {
  apiActivityTurn,
  apiCommentOnStory,
  apiCreatePersona,
  apiCreateUniverse,
  apiDeletePersona,
  apiDeleteSavedPersonaInUniverse,
  apiDeleteUniverse,
  apiExpandReplies,
  apiExportAccountBackup,
  apiFetchStoryImages,
  apiGenerateCareerEvent,
  apiGenerateFeedWave,
  apiGenerateScenarios,
  apiGenerateStory,
  apiGenerateTrainerPitch,
  apiGetMe,
  apiGetStorageStatus,
  apiGetUniverse,
  apiInteractiveEventTurn,
  apiListAccountBackups,
  apiListPersonas,
  apiListUniverses,
  apiLogout,
  apiNicknameReaction,
  apiPreviewAccountBackup,
  apiProactiveDm,
  apiReactToPost,
  apiReconcileCharacter,
  apiReplyInThread,
  apiRequestPersonaVerification,
  apiRestoreAccountBackup,
  apiRestoreAccountSnapshot,
  apiReviewPersonaVerification,
  apiSaveUniverse,
  apiSaveUniverseNow,
  apiSendDirectMessage,
  apiSendGroupChatMessage,
  apiStarterWelcomeDm,
  apiSuggestIdea,
  apiTrainerEventDm,
  apiTriggerEvent,
  apiUpdatePersona,
  apiUploadImage,
  setAuthToken,
  setUnauthorizedHandler,
  type AccountBackupSummary,
  type StorageStatusPayload,
} from './utils/api';
import {
  AUTO_TEXT_CONFIG,
  buildAutoTextHistoryPayload,
  computeNextRandomizedAutoTextDelayMs,
  evaluateCharacterAutoTextEligibility,
  evaluateGlobalAutoTextGate,
  pickEligibleAutoTextCharacter,
  recordAutoTextDeliveryState,
  recordUserDmActivityState,
} from './utils/autoTexts';
import {
  deleteSavedPersonaFromWorldState,
  normalizePersonaHandleKey,
} from './utils/personaManagement';
import { resetVerificationIfHandleChanged } from './utils/verification';
import { stripImageMetadataTags } from './utils/socialTextSanitizer';
import { PersonaVerifiedBadge } from './components/VerifiedBadge';
import {
  MAX_POST_IMAGES,
  compressImageFileToDataUrl,
  computeStringFingerprint,
  createAttachmentId,
  extractClipboardImageFiles,
  type PreparedAttachment,
} from './utils/attachments';
import { getRaceGradeLabel, getTrendingHashtagsForSimDate } from './data/racesLorebook';
import { getConfirmedRaceIds, summarizeRecordedRaceResults } from './utils/raceSeason';
import {
  DEFAULT_SIMULATION_START_DATE,
  PERIOD_LABELS,
  buildSimulationClockPayload,
  compareSimMoments,
  dayNumberToSimDate,
  describePlanTiming,
  formatSimulationClock,
  getSimulationPeriodFromHour,
  getValidSkipPeriodOptions,
  type SimulationPeriod,
} from './utils/simulationCalendar';
import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from './easter-eggs/CreatorRecognition';
import {
  bumpUmaFollowerCounts,
  computeInitialReplyCount,
  computeRealisticCommentLikes,
  computeScaledPostMetrics,
  createId,
  dedupeActivities,
  extractHashtags,
  extractMentionedCharacterIds,
  formatCompactCount,
  getLiveFollowerCount,
  pickCandidateCharacters,
  roundBond,
} from './utils/format';
import {
  computePlayerStoryCommentLikes,
  extractImageDedupKey,
  loadRecentImageIds,
  rememberImageIds,
} from './utils/storyLikes';
import {
  applyRelationUpdatesToMap,
  cleanRelationshipLabel,
  hasRelationshipLabelChanged,
  type RelationUpdateInput,
} from './utils/relationshipTransitions';
import {
  evolveRelationshipLabelAfterMilestone,
  recalculateCharacterRelationship,
} from './utils/relationshipDimensions';
import {
  clampDimScore,
  normalizeAdvancedDimensions,
  type RelationshipDimensionKey,
} from './data/relationships/relationshipDimensions';
import { isProtectedCharacter } from './data/relationships/protectedCharacters';
import { isTracenTrainerRole } from './data/personaRoles';
import { getAnyRaceById } from './data/trainer/internationalRaces';
import type { RecreationType } from './data/trainer/recreationData';
import {
  buildPlayerBirthdayEvent,
  buildValentineEvent,
  pickDynamicCareerEvent,
} from './data/trainer/careerEvents';
import {
  acceptInternationalInvitation,
  advanceRomanticRouteScene,
  advanceTrainerDay,
  appendCareerLog,
  buildCharacterEventDmFallback,
  buildTazunaOnboardingMessage,
  canAdvanceTrainerDay,
  canPerformTrainerAction,
  completeScenario,
  createTraineeRecord,
  declineInternationalInvitation,
  discussInternationalInvitation,
  drawLottery,
  ensureTazunaOnboardingInState,
  ensureTrainerState,
  evaluateRecruitmentAttempt,
  evaluateTraineeObjectives,
  evolveTraineeSkill,
  extendOverseasTrip,
  generateInternationalInvitationsForTrainee,
  getDailyActionState,
  getRaceEligibility,
  getUpcomingMatchingRaces,
  hasTazunaOnboardingDm,
  hasTazunaOnboardingNotification,
  isTraineeRetired,
  learnTraineeSkill,
  lockPaddockCall,
  performRecreation,
  performRestDay,
  performTrainingSession,
  playCraneGameSession,
  reassessTraineeMedicalCondition,
  recordTrainerAction,
  removeNegativeSkillWithSp,
  resolveCareerEventChoice,
  retireTrainee,
  returnFromOverseasTrip,
  simulateRaceDay,
  useInventoryItemOnTrainee,
  validatePitchCharacterMatch,
  visitInfirmary,
  visitShrine,
  type PitchStyle,
  type TrainerEventKind,
} from './utils/trainerEngine';
import {
  makeRaceCommitKey,
  type PendingRaceBroadcastSession,
} from './utils/raceBroadcastCoordinator';
import { formatNicknameSystemNotice, validateCustomNickname } from './utils/nicknames';
import { applyCharacterReaction, toggleUserReaction } from './utils/messageReactions';
import { applyUserBlockToggle, isContactBlocked } from './utils/blockingReconciliation';
import {
  clearUnsavedDraftFromStorage,
  executeUniverseSaveWithRecovery,
  mergeUnsavedDraftIntoState as mergeSavedDraftIntoWorldState,
  saveUnsavedDraftToStorage,
} from './utils/saveRecovery';
import {
  generatePostRaceSocialWave,
  mergeAndRetainFeedPosts,
  partitionFeedPostsForDisplay,
  syncFeedForDayTransition,
} from './utils/dynamicSocialFeed';
import { ActivitiesView } from './components/ActivitiesView';
import { ActivityLogModal } from './components/ActivityLogModal';
import { AuthModal } from './components/AuthModal';
import { BackupSummaryModal, type BackupModalState } from './components/BackupSummaryModal';
import { CharacterAvatar } from './components/CharacterAvatar';
import { CharacterProfileModal } from './components/CharacterProfileModal';
import { CharactersView } from './components/CharactersView';
import { EventsView } from './components/EventsView';
import { ImageViewerModal, type LightboxImageData } from './components/ImageViewerModal';
import { MessagesView } from './components/MessagesView';
import { NotificationsView } from './components/NotificationsView';
import { OutcomePopup } from './components/OutcomePopup';
import { PersonaLibraryModal } from './components/PersonaLibraryModal';
import { PersonaSetupModal } from './components/PersonaSetupModal';
import { PostCard } from './components/PostCard';
import { PostDetailView } from './components/PostDetailView';
import { ProfileView } from './components/ProfileView';
import { SaveStatusIndicator, type SaveIndicatorState, type VaultIndicatorState } from './components/SaveStatusIndicator';
import { StoriesBar } from './components/StoriesBar';
import { CreateStoryModal, StoryViewerModal } from './components/StoryViewerModal';
import { UniverseSwitcherModal } from './components/UniverseSwitcherModal';
import { TrainerHubView, type TrainerSubTab } from './components/trainer/TrainerHubView';
import { VaultRecoveryModal } from './components/VaultRecoveryModal';
import {
  compareVaultWithServer,
  isIndexedDbAvailable,
  listValidBrowserVaultSnapshots,
  saveBrowserVaultSnapshot,
  vaultSnapshotToPortableBundle,
  type BrowserVaultSnapshot,
  type BrowserVaultSnapshotReason,
  type VaultServerComparison,
  type VaultUniverseEntry,
} from './utils/browserVault';

const STORAGE_KEY = 'umax_world_v1';
const LEGACY_STORAGE_KEY = 'tracenwire_world_v1';
const THEME_KEY = 'umax_theme_v1';
const LEGACY_THEME_KEY = 'tracenwire_theme_v1';

const OUTFIT_OPTIONS: Array<{ id: PortraitStyle; label: string }> = [
  { id: 'racing', label: 'Racing' },
  { id: 'uniform', label: 'Uniform' },
  { id: 'casual', label: 'Casual 3D' },
  { id: 'icon', label: 'Icon' },
];

function getTimeOfDayLabel(hour = 9): string {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 12) return 'Morning';
  if (h >= 12 && h < 17) return 'Afternoon';
  if (h >= 17 && h < 21) return 'Evening';
  return 'Late Night';
}

function advanceClock(
  dayNumber: number,
  hour: number,
  addHours: number
): { dayNumber: number; timeOfDayHour: number; crossedDay: boolean } {
  const total = hour + addHours;
  const daysAdded = Math.floor(total / 24);
  return {
    dayNumber: dayNumber + daysAdded,
    timeOfDayHour: ((total % 24) + 24) % 24,
    crossedDay: daysAdded > 0,
  };
}

async function resizePostImageToDataUrl(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Could not load image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function sanitizeLoadedPosts(posts: PostItem[]): PostItem[] {
  const cleaned = posts.map((p) => {
    const cleanContent = stripImageMetadataTags(p.content);
    const cleanReplies = Array.isArray(p.replies)
      ? p.replies.map((r) => ({ ...r, content: stripImageMetadataTags(r.content) }))
      : p.replies;
    if (p.imageUrl && p.imageUrl.toLowerCase().includes('gametora')) {
      const { imageUrl: _url, imageCredit: _credit, imageSourceUrl: _src, ...rest } = p;
      return { ...rest, content: cleanContent, replies: cleanReplies };
    }
    return { ...p, content: cleanContent, replies: cleanReplies };
  });
  return mergeAndRetainFeedPosts(cleaned, []);
}

function sanitizeLoadedStories(stories: StoryItem[]): StoryItem[] {
  return stories.map((s) => ({
    ...s,
    headline: stripImageMetadataTags(s.headline),
    caption: stripImageMetadataTags(s.caption),
    thoughtText: s.thoughtText
      ? stripImageMetadataTags(s.thoughtText)
      : s.thoughtText,
    comments: Array.isArray(s.comments)
      ? s.comments.map((c) => ({ ...c, content: stripImageMetadataTags(c.content) }))
      : s.comments,
  }));
}

function loadSavedState(): WorldState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialWorldState();
    const parsed = JSON.parse(raw) as Partial<WorldState>;
    if (!parsed || !Array.isArray(parsed.posts) || !parsed.persona) {
      return createInitialWorldState();
    }
    const base = createInitialWorldState(parsed.world);
    const savedHandle = (parsed.persona.handle || '').toLowerCase();
    const inferredConfigured =
      typeof parsed.personaConfigured === 'boolean'
        ? parsed.personaConfigured
        : savedHandle !== '' &&
          savedHandle !== 'trainer_riku' &&
          savedHandle !== 'tracen_member';
    const rawSavedPersonas = Array.isArray(parsed.savedPersonas)
      ? parsed.savedPersonas
      : inferredConfigured
        ? [parsed.persona]
        : [];
    const deletedKeys = new Set<string>(
      Array.isArray(parsed.deletedSavedPersonaHandles)
        ? parsed.deletedSavedPersonaHandles.map((h) => normalizePersonaHandleKey(h))
        : []
    );
    const seenPersonaHandles = new Set<string>();
    const savedPersonas = rawSavedPersonas.filter((p) => {
      if (!p || !p.handle) return false;
      const k = normalizePersonaHandleKey(p.handle);
      if (!k || deletedKeys.has(k) || seenPersonaHandles.has(k)) return false;
      seenPersonaHandles.add(k);
      return true;
    });
    return {
      ...base,
      ...parsed,
      posts: sanitizeLoadedPosts(parsed.posts),
      persona: {
        ...base.persona,
        ...parsed.persona,
        description: parsed.persona.description || '',
      },
      personaConfigured: inferredConfigured,
      savedPersonas,
      portraitStyle: parsed.portraitStyle || 'racing',
      characterPortraits: parsed.characterPortraits || {},
      activities: Array.isArray(parsed.activities) ? dedupeActivities(parsed.activities) : base.activities,
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
      events: Array.isArray(parsed.events) ? parsed.events : base.events,
      groupChats: Array.isArray(parsed.groupChats) ? parsed.groupChats : [],
      stories:
        Array.isArray(parsed.stories) && parsed.stories.length > 0
          ? parsed.stories
          : base.stories,
      umaFollowerCounts:
        parsed.umaFollowerCounts && typeof parsed.umaFollowerCounts === 'object'
          ? parsed.umaFollowerCounts
          : {},
      autoDmsEnabled:
        typeof parsed.autoDmsEnabled === 'boolean' ? parsed.autoDmsEnabled : false,
      relations: { ...base.relations, ...(parsed.relations || {}) },
    };
  } catch {
    return createInitialWorldState();
  }
}

export default function App() {
  const [state, setState] = useState<WorldState>(() => loadSavedState());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const val =
        localStorage.getItem(THEME_KEY) ?? localStorage.getItem(LEGACY_THEME_KEY);
      return val === 'dark';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [feedFilter, setFeedFilter] = useState<'for-you' | 'following'>('for-you');
  const [showArchivedPosts, setShowArchivedPosts] = useState(false);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [activeDmCharId, setActiveDmCharId] = useState<string | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [sendingGroupId, setSendingGroupId] = useState<string | null>(null);
  const [eventPrefillCast, setEventPrefillCast] = useState<string[] | null>(null);
  const [activityDraftCharId, setActivityDraftCharId] = useState<string | null>(null);
  const [resumeActivityId, setResumeActivityId] = useState<string | null>(null);
  const needsStarterPicker = Boolean(
    state.personaConfigured &&
      !state.starterCharId &&
      Object.keys(state.dms || {}).length === 0
  );
  const [personaModalMode, setPersonaModalMode] = useState<'full' | 'starter'>(() =>
    !state.personaConfigured ? 'full' : needsStarterPicker ? 'starter' : 'full'
  );
  const [showPersonaModal, setShowPersonaModal] = useState<boolean>(
    () => !state.personaConfigured || needsStarterPicker
  );
  const [lightboxImage, setLightboxImage] = useState<LightboxImageData | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [showSkipMenu, setShowSkipMenu] = useState(false);
  const skipMenuRef = useRef<HTMLDivElement | null>(null);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const [dmViewportStyle, setDmViewportStyle] = useState<{ top: number; height: number } | null>(null);

  const scrollMainToTop = (behavior: ScrollBehavior = 'smooth') => {
    if (mainScrollRef.current && mainScrollRef.current.scrollTop > 0) {
      mainScrollRef.current.scrollTo({ top: 0, behavior });
    }
    window.scrollTo({ top: 0, behavior });
  };

  useEffect(() => {
    if (activeTab !== 'messages' || Boolean(selectedPostId)) {
      setDmViewportStyle(null);
      return;
    }
    const vv = window.visualViewport;
    if (!vv) {
      setDmViewportStyle(null);
      return;
    }
    const syncViewport = () => {
      const nextHeight = Math.round(vv.height);
      const nextTop = Math.round(vv.offsetTop);
      // Only override fixed inset-0 when visualViewport actually differs (e.g. soft keyboard open in iframe/iOS/older Android Chrome)
      if (nextHeight > 0 && (Math.abs(window.innerHeight - nextHeight) > 8 || nextTop > 0)) {
        setDmViewportStyle((prev) =>
          prev && prev.top === nextTop && prev.height === nextHeight
            ? prev
            : { top: nextTop, height: nextHeight }
        );
      } else {
        setDmViewportStyle((prev) => (prev === null ? prev : null));
      }
    };
    syncViewport();
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, [activeTab, selectedPostId]);

  // Composer state
  const [composerText, setComposerText] = useState('');
  const [composerImages, setComposerImages] = useState<PreparedAttachment[]>([]);
  const [composerUploading, setComposerUploading] = useState(false);
  const [composerImageError, setComposerImageError] = useState<string | null>(null);
  const [showComposerImageUrl, setShowComposerImageUrl] = useState(false);
  const [composerImageUrlInput, setComposerImageUrlInput] = useState('');
  const [quotedPost, setQuotedPost] = useState<PostItem | null>(null);
  const [showComposerModal, setShowComposerModal] = useState(false);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const composerFileRef = useRef<HTMLInputElement | null>(null);
  const modalComposerFileRef = useRef<HTMLInputElement | null>(null);

  // Loading & Feedback states
  const [isPosting, setIsPosting] = useState(false);
  const [isGeneratingWave, setIsGeneratingWave] = useState(false);
  const [isTriggeringEvent, setIsTriggeringEvent] = useState(false);
  const [isPlayingEvent, setIsPlayingEvent] = useState(false);
  const [busyActivityId, setBusyActivityId] = useState<string | null>(null);
  const [replyingPostId, setReplyingPostId] = useState<string | null>(null);
  const [expandingPostId, setExpandingPostId] = useState<string | null>(null);
  const [sendingDmCharId, setSendingDmCharId] = useState<string | null>(null);
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [outcomePopup, setOutcomePopup] = useState<OutcomePopupData | null>(null);
  const [showActivityLogModal, setShowActivityLogModal] = useState(false);
  const [trainerStatusBanner, setTrainerStatusBanner] = useState<string | null>(null);
  const [trainerLastRaceOutcome, setTrainerLastRaceOutcome] = useState<RaceDayOutcome | null>(null);
  const [pendingBroadcastOutcome, setPendingBroadcastOutcome] = useState<RaceDayOutcome | null>(null);
  const pendingRaceSessionRef = useRef<PendingRaceBroadcastSession | null>(null);
  const committedRaceKeysRef = useRef<Set<string>>(new Set());
  const [trainerLastCraneSession, setTrainerLastCraneSession] =
    useState<CraneGameSessionResult | null>(null);
  const [trainerInitialSubTab, setTrainerInitialSubTab] = useState<TrainerSubTab>('trainees');

  // Part 8: Honest Save Status, Manual Save Now & Backup History state
  const [storageStatus, setStorageStatus] = useState<StorageStatusPayload | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [isSavingNow, setIsSavingNow] = useState(false);
  const [isManualSaving, setIsManualSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [backupHistory, setBackupHistory] = useState<AccountBackupSummary[]>([]);
  const [backupHistoryLoading, setBackupHistoryLoading] = useState(false);

  // Browser Vault (IndexedDB) local recovery layer state
  const [vaultStatus, setVaultStatus] = useState<VaultIndicatorState>(() =>
    isIndexedDbAvailable() ? 'idle' : 'unavailable'
  );
  const [vaultLastSavedAt, setVaultLastSavedAt] = useState<string | null>(null);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [vaultSnapshots, setVaultSnapshots] = useState<BrowserVaultSnapshot[]>([]);
  const [vaultRecoveryComparison, setVaultRecoveryComparison] = useState<VaultServerComparison | null>(null);
  const vaultRecoveryPendingRef = useRef<boolean>(false);
  const vaultSyncTimerRef = useRef<number | null>(null);
  const vaultLastPeriodicAtRef = useRef<number>(Date.now());
  const vaultInFlightRef = useRef<boolean>(false);

  // Stories & proactive auto-DM state
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isCommentingStory, setIsCommentingStory] = useState(false);
  const lastAutoDmAtRef = useRef<number>(0);
  const autoDmInFlightRef = useRef<boolean>(false);
  const sendingDmCharIdRef = useRef<string | null>(null);
  sendingDmCharIdRef.current = sendingDmCharId;
  const activeTabRef = useRef<ActiveTab>(activeTab);
  activeTabRef.current = activeTab;
  const activeDmCharIdRef = useRef<string | null>(activeDmCharId);
  activeDmCharIdRef.current = activeDmCharId;
  const activityLockRef = useRef<boolean>(false);
  const storyImagesAttemptedRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<WorldState>(state);
  stateRef.current = state;

  // Auth & Independent Multi-Universe Save Slots
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authConnectionError, setAuthConnectionError] = useState<string | null>(null);
  const [pendingSaveError, setPendingSaveError] = useState<string | null>(null);
  const [universes, setUniverses] = useState<UniverseSummary[]>([]);
  const [activeUniverseId, setActiveUniverseId] = useState<string | null>(null);
  const [universeReady, setUniverseReady] = useState(false);
  const [showUniverseModal, setShowUniverseModal] = useState(false);
  const [backupModalState, setBackupModalState] = useState<BackupModalState | null>(null);
  const [backupImporting, setBackupImporting] = useState(false);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);
  const pendingBackupRef = useRef<{
    filename: string;
    bundle: import('./types/social').PortableBackupBundle;
  } | null>(null);
  const lastAuthUsernameRef = useRef<string>('');
  const [globalPersonas, setGlobalPersonas] = useState<GlobalPersonaTemplate[]>([]);
  const [showPersonaLibraryModal, setShowPersonaLibraryModal] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const saveSeqRef = useRef<number>(0);
  const latestSavedSeqRef = useRef<number>(0);
  const dirtySaveRef = useRef<boolean>(false);
  const lastSaveErrorAtRef = useRef<number>(0);
  const suppressNextSaveRef = useRef<boolean>(false);
  const immediateSaveNeededRef = useRef<boolean>(false);
  const pendingSaveRetryableRef = useRef<boolean>(false);
  const [isRetryingSave, setIsRetryingSave] = useState<boolean>(false);
  const universeRevisionsRef = useRef<Record<string, number>>({});
  const activeSaveChainRef = useRef<Promise<void>>(Promise.resolve());

  const getActiveUniverseStorageKey = (userId: string) => `umax_active_universe_${userId}`;
  const rememberActiveUniverse = (userId: string | undefined, universeId: string | null) => {
    if (!userId) return;
    try {
      if (universeId) {
        localStorage.setItem(getActiveUniverseStorageKey(userId), universeId);
      } else {
        localStorage.removeItem(getActiveUniverseStorageKey(userId));
      }
    } catch {
      // ignore storage errors
    }
  };
  const getRememberedActiveUniverse = (userId: string): string | null => {
    try {
      return localStorage.getItem(getActiveUniverseStorageKey(userId));
    } catch {
      return null;
    }
  };

  // Emergency client-side DM/group/relation draft backup (NEVER stores auth tokens or credentials)
  const saveUnsavedDraft = (userId: string | undefined, universeId: string | null, snap: WorldState) => {
    saveUnsavedDraftToStorage(userId, universeId, snap);
  };

  const clearUnsavedDraft = (userId: string | undefined, universeId: string | null) => {
    clearUnsavedDraftFromStorage(userId, universeId);
  };

  const mergeUnsavedDraftIntoState = (
    userId: string,
    universeId: string,
    hydrated: WorldState
  ): { state: WorldState; recoveredCount: number } => {
    return mergeSavedDraftIntoWorldState(userId, universeId, hydrated);
  };

  const hasLegacyLocalSave = useMemo(() => {
    try {
      return Boolean(
        localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY)
      );
    } catch {
      return false;
    }
  }, []);

  const hydrateLoadedUniverse = (rawState: WorldState): WorldState => {
    const base = createInitialWorldState(rawState.world, rawState.starterCharId);
    const mergedOrder =
      Array.isArray(rawState.whoToFollowOrder) && rawState.whoToFollowOrder.length > 0
        ? rawState.whoToFollowOrder
        : base.whoToFollowOrder;
    const mergedRelations: WorldState['relations'] = { ...base.relations, ...(rawState.relations || {}) };
    // Preserve & retroactively reconcile Special Titles (including Ikuno Dictus's exclusive title)
    for (const [cid, rel] of Object.entries(mergedRelations)) {
      if (!rel) continue;
      mergedRelations[cid] = {
        ...rel,
        unlockedTitles: evaluateNewUnlockedTitles(cid, rel),
      };
    }
    return {
      ...base,
      ...rawState,
      posts: sanitizeLoadedPosts(Array.isArray(rawState.posts) ? rawState.posts : base.posts),
      persona: { ...base.persona, ...(rawState.persona || {}) },
      activities: Array.isArray(rawState.activities) ? dedupeActivities(rawState.activities) : base.activities,
      activityLog: Array.isArray(rawState.activityLog) ? rawState.activityLog : [],
      events: Array.isArray(rawState.events) ? rawState.events : base.events,
      groupChats: Array.isArray(rawState.groupChats) ? rawState.groupChats : [],
      stories:
        Array.isArray(rawState.stories) && rawState.stories.length > 0
          ? sanitizeLoadedStories(rawState.stories)
          : base.stories,
      umaFollowerCounts:
        rawState.umaFollowerCounts && typeof rawState.umaFollowerCounts === 'object'
          ? rawState.umaFollowerCounts
          : {},
      autoDmsEnabled:
        typeof rawState.autoDmsEnabled === 'boolean' ? rawState.autoDmsEnabled : false,
      relations: mergedRelations,
      simulationStartDate: /^\d{4}-\d{2}-\d{2}$/.test(String(rawState.simulationStartDate || ''))
        ? rawState.simulationStartDate
        : DEFAULT_SIMULATION_START_DATE,
      whoToFollowOrder: mergedOrder,
    };
  };

  // Phase 2: Reliable transient UI reset (never mutates saved universe state!)
  const resetTransientUiState = () => {
    setShowSkipMenu(false);
    setShowComposerModal(false);
    setShowComposerImageUrl(false);
    setComposerImageError(null);
    setLightboxImage(null);
    setOutcomePopup(null);
    setShowActivityLogModal(false);
    setShowCreateStory(false);
    setActiveStoryId(null);
    setShowArchivedPosts(false);
  };

  // Close Skip popup when switching universes, changing tabs, opening post details, or opening universe modal
  useEffect(() => {
    setShowSkipMenu(false);
  }, [activeUniverseId, activeTab, selectedPostId, showUniverseModal]);

  // Close Skip popup on outside click or Escape key (no invisible blocking overlay)
  useEffect(() => {
    if (!showSkipMenu) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (skipMenuRef.current && !skipMenuRef.current.contains(e.target as Node)) {
        setShowSkipMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSkipMenu(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSkipMenu]);

  // Helper: upcoming scheduled plans with a character (for memory & organic reactions)
  const getUpcomingPlansForChar = (charId: string, snap: WorldState = stateRef.current) => {
    return (snap.activities || [])
      .filter((a) => a.charId === charId && a.status === 'planned')
      .sort((a, b) => (a.scheduledDay ?? 999999) - (b.scheduledDay ?? 999999))
      .slice(0, 3)
      .map((a) => ({
        title: a.title,
        location: a.location,
        vibe: a.vibe,
        timingLabel: describePlanTiming({
          scheduledDay: a.scheduledDay,
          scheduledPeriod: a.scheduledPeriod,
          currentDay: snap.dayNumber,
          currentHour: snap.timeOfDayHour ?? 9,
          epochDateKey: snap.simulationStartDate || DEFAULT_SIMULATION_START_DATE,
        }).label,
      }));
  };

  // Helper: deduped reminder notifications when simulation reaches a scheduled plan (NEVER auto-executes!)
  const checkScheduledPlanReminders = (nextDay: number, nextHour: number) => {
    const nextPeriod = getSimulationPeriodFromHour(nextHour);
    const duePlans = (stateRef.current.activities || []).filter((a) => {
      if (a.status !== 'planned' || !a.scheduledDay || !a.scheduledPeriod) return false;
      const key = `${a.scheduledDay}:${a.scheduledPeriod}`;
      if (a.reminderSentKey === key) return false;
      return compareSimMoments(a.scheduledDay, a.scheduledPeriod, nextDay, nextPeriod) <= 0;
    });
    if (duePlans.length === 0) return;

    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => {
        const match = duePlans.find((d) => d.id === a.id);
        if (!match || !match.scheduledDay || !match.scheduledPeriod) return a;
        return {
          ...a,
          reminderSentKey: `${match.scheduledDay}:${match.scheduledPeriod}`,
        };
      }),
      notifications: [
        ...duePlans.map((p) => {
          const simLabel = dayNumberToSimDate(
            p.scheduledDay!,
            prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE
          ).formattedMonthDay;
          return {
            id: createId('notif'),
            type: 'activity' as const,
            actorId: p.charId,
            text: `is waiting for your scheduled plan "${p.title}" (${simLabel} · ${PERIOD_LABELS[p.scheduledPeriod!]})`,
            createdAt: nowIso,
            read: false,
          };
        }),
        ...prev.notifications,
      ].slice(0, 50),
    }));
    const first = duePlans[0];
    const firstChar = CHARACTER_BY_ID[first.charId]?.name || 'Your partner';
    showToast(
      duePlans.length === 1
        ? `Reminder: "${first.title}" with ${firstChar} is ready in Plans!`
        : `${duePlans.length} scheduled plans are now ready in Plans!`
    );
  };

  const syncUniverseRevisions = (list: UniverseSummary[]) => {
    for (const u of list) {
      if (typeof u.revision === 'number' && u.revision >= 1) {
        universeRevisionsRef.current[u.id] = u.revision;
      } else if (!universeRevisionsRef.current[u.id]) {
        universeRevisionsRef.current[u.id] = 1;
      }
    }
  };

  const persistUniverseStateNow = (
    targetUniverseId: string,
    snapshot: WorldState,
    options?: {
      seq?: number;
      allowDestructiveReset?: boolean;
      keepalive?: boolean;
      userId?: string;
    }
  ): Promise<boolean> => {
    const uid = options?.userId ?? authUser?.id;
    const seq = options?.seq ?? ++saveSeqRef.current;

    const run = async (): Promise<boolean> => {
      setIsSavingNow(true);
      try {
        const expectedRevision = universeRevisionsRef.current[targetUniverseId];
        const outcome = await executeUniverseSaveWithRecovery({
          adapter: {
            saveUniverse: (id, patch, reqOpts) => apiSaveUniverse(id, patch, reqOpts),
          },
          userId: uid,
          universeId: targetUniverseId,
          snapshot,
          expectedRevision,
          allowDestructiveReset: options?.allowDestructiveReset,
          isUnloadFlush: Boolean(options?.keepalive),
          onRevisionUpdate: (rev) => {
            universeRevisionsRef.current[targetUniverseId] = rev;
          },
        });

        if (outcome.ok && outcome.universe) {
          if (outcome.reconciledState && activeUniverseId === targetUniverseId) {
            suppressNextSaveRef.current = true;
            setState(hydrateLoadedUniverse(outcome.reconciledState));
          }
          if (seq >= latestSavedSeqRef.current) {
            latestSavedSeqRef.current = seq;
            if (seq === saveSeqRef.current) {
              dirtySaveRef.current = false;
            }
            setUniverses((prev) =>
              prev.map((u) => (u.id === outcome.universe!.id ? outcome.universe! : u))
            );
          }
          pendingSaveRetryableRef.current = false;
          setPendingSaveError(null);
          setLastSavedAt(outcome.universe.updatedAt || new Date().toISOString());
          return true;
        }

        const classified = outcome.error;
        pendingSaveRetryableRef.current = Boolean(classified?.retryable);
        const displayMsg = classified
          ? `Save failed: ${classified.userMessage}`
          : 'Could not save your universe progress to the server.';
        setPendingSaveError(displayMsg);

        if (classified && !classified.retryable) {
          const now = Date.now();
          if (now - lastSaveErrorAtRef.current > 8000) {
            lastSaveErrorAtRef.current = now;
            setErrorMsg(classified.userMessage);
          }
        }
        return false;
      } finally {
        setIsSavingNow(false);
      }
    };

    const nextTask = activeSaveChainRef.current.then(run, run);
    activeSaveChainRef.current = nextTask.then(
      () => undefined,
      () => undefined
    );
    return nextTask;
  };

  const loadAccountUniverses = async (
    user: AuthUser,
    options?: { importLegacyLocal?: boolean }
  ) => {
    setUniverseReady(false);
    try {
      const listRes = await apiListUniverses();
      if (listRes.universes.length > 0) {
        syncUniverseRevisions(listRes.universes);
        const preferredId = getRememberedActiveUniverse(user.id);
        const preferred =
          (preferredId && listRes.universes.find((u) => u.id === preferredId)) ||
          listRes.universes[0];
        const loaded = await apiGetUniverse(preferred.id);
        syncUniverseRevisions([loaded.universe]);
        const hydratedBase = hydrateLoadedUniverse(loaded.state);
        const { state: withDraft, recoveredCount } = mergeUnsavedDraftIntoState(
          user.id,
          preferred.id,
          hydratedBase
        );
        if (recoveredCount > 0) {
          dirtySaveRef.current = true;
          immediateSaveNeededRef.current = true;
          suppressNextSaveRef.current = false;
        } else {
          suppressNextSaveRef.current = true;
          dirtySaveRef.current = false;
        }
        setUniverses(listRes.universes);
        setActiveUniverseId(preferred.id);
        setLastSavedAt(loaded.universe.updatedAt || null);
        rememberActiveUniverse(user.id, preferred.id);
        setState(withDraft);
        if (withDraft.whoToFollowOrder) {
          setWhoToFollowOrder(withDraft.whoToFollowOrder);
        }
        storyImagesAttemptedRef.current.clear();
        const loadedPersonas = await apiListPersonas()
          .then((pRes) => {
            const list = pRes.personas || [];
            setGlobalPersonas(list);
            return list;
          })
          .catch(() => {
            setGlobalPersonas([]);
            return [] as GlobalPersonaTemplate[];
          });
        apiGetStorageStatus()
          .then((sRes) => setStorageStatus(sRes.storage))
          .catch(() => {});
        // Check Browser Vault (IndexedDB) for recovery BEFORE enabling auto-vault overwrite
        if (isIndexedDbAvailable()) {
          const localSnaps = await listValidBrowserVaultSnapshots(user.username);
          setVaultSnapshots(localSnaps);
          if (localSnaps.length > 0) {
            setVaultLastSavedAt(localSnaps[0].savedAt);
            setVaultStatus('saved');
          }
          const serverEntries: VaultUniverseEntry[] = [
            {
              id: loaded.universe.id,
              name: loaded.universe.name,
              revision: loaded.universe.revision || 1,
              createdAt: loaded.universe.createdAt,
              updatedAt: loaded.universe.updatedAt,
              state: withDraft,
            },
          ];
          const comp = await compareVaultWithServer({
            account: user,
            serverUniverses: serverEntries,
            serverPersonas: loadedPersonas,
            serverUpdatedAt: loaded.universe.updatedAt,
            vaultSnapshots: localSnaps,
          });
          if (comp.shouldPrompt && comp.latestSnapshot) {
            vaultRecoveryPendingRef.current = true;
            setVaultRecoveryComparison(comp);
          } else {
            vaultRecoveryPendingRef.current = false;
            setVaultRecoveryComparison(null);
          }
        }
        setUniverseReady(true);
        if (recoveredCount > 0) {
          showToast(`Recovered ${recoveredCount} unsaved DM message(s) and syncing now...`);
        }
        return;
      }

      // First time this account enters UmaX: create Universe 1 (optionally migrating local save!)
      let initial: WorldState;
      if (options?.importLegacyLocal && hasLegacyLocalSave) {
        initial = hydrateLoadedUniverse(loadSavedState());
        initial.persona = {
          ...initial.persona,
          handle: user.publicHandle,
        };
      } else {
        initial = createInitialWorldState();
        initial.persona = {
          ...initial.persona,
          displayName: user.username,
          handle: user.publicHandle,
        };
        initial.personaConfigured = false;
      }

      const created = await apiCreateUniverse({
        name: 'Universe 1',
        state: initial,
      });
      if (options?.importLegacyLocal) {
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        } catch {
          // ignore storage cleanup errors
        }
      }
      syncUniverseRevisions([created.universe]);
      const hydrated = hydrateLoadedUniverse(created.state);
      suppressNextSaveRef.current = true;
      dirtySaveRef.current = false;
      setUniverses([created.universe]);
      setActiveUniverseId(created.universe.id);
      rememberActiveUniverse(user.id, created.universe.id);
      setState(hydrated);
      if (hydrated.whoToFollowOrder) {
        setWhoToFollowOrder(hydrated.whoToFollowOrder);
      }
      storyImagesAttemptedRef.current.clear();
      apiListPersonas()
        .then((pRes) => setGlobalPersonas(pRes.personas || []))
        .catch(() => setGlobalPersonas([]));
      // Check Browser Vault (IndexedDB) for previous progress after a container wipe
      if (isIndexedDbAvailable()) {
        const localSnaps = await listValidBrowserVaultSnapshots(user.username);
        setVaultSnapshots(localSnaps);
        if (localSnaps.length > 0) {
          setVaultLastSavedAt(localSnaps[0].savedAt);
          setVaultStatus('saved');
          const comp = await compareVaultWithServer({
            account: user,
            serverUniverses: [
              {
                id: created.universe.id,
                name: created.universe.name,
                revision: created.universe.revision || 1,
                createdAt: created.universe.createdAt,
                updatedAt: created.universe.updatedAt,
                state: hydrated,
              },
            ],
            serverPersonas: [],
            serverUpdatedAt: created.universe.updatedAt,
            vaultSnapshots: localSnaps,
          });
          if (comp.shouldPrompt && comp.latestSnapshot) {
            vaultRecoveryPendingRef.current = true;
            setVaultRecoveryComparison(comp);
          }
        }
      }
      setUniverseReady(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load universes.');
      setUniverseReady(true);
    }
  };

  const bootstrapAuthSession = async () => {
    setAuthConnectionError(null);
    const delays = [0, 600, 1400];
    let lastErr: unknown = null;
    for (let i = 0; i < delays.length; i++) {
      if (delays[i] > 0) {
        await new Promise((r) => setTimeout(r, delays[i]));
      }
      try {
        const res = await apiGetMe();
        setAuthConnectionError(null);
        if (res.user) {
          setAuthUser(res.user);
          await loadAccountUniverses(res.user);
        } else {
          setAuthUser(null);
        }
        setAuthChecked(true);
        return;
      } catch (err) {
        const status = (err as { status?: number })?.status;
        // 401/403 means genuinely not authenticated — go cleanly to AuthModal
        if (status === 401 || status === 403) {
          setAuthConnectionError(null);
          setAuthUser(null);
          setAuthChecked(true);
          return;
        }
        lastErr = err;
      }
    }
    setAuthConnectionError(
      lastErr instanceof Error
        ? lastErr.message
        : 'Server is restarting or temporarily unreachable.'
    );
    setAuthChecked(true);
  };

  // Bootstrap server-verified session on mount (with bounded retry so transient restarts never force re-register)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      await bootstrapAuthSession();
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Track last active username and catch unexpected 401 responses (e.g., server restart while tab is open)
  useEffect(() => {
    if (authUser?.username) {
      lastAuthUsernameRef.current = authUser.username;
    }
  }, [authUser?.username]);

  useEffect(() => {
    setUnauthorizedHandler(({ url }) => {
      if (authUser && activeUniverseId) {
        saveUnsavedDraft(authUser.id, activeUniverseId, stateRef.current);
      }
      if (!url.startsWith('/api/account/backup/')) {
        setSessionExpiredNotice(
          'Your session expired or the server restarted. Sign in again to keep syncing — your unsaved progress in this tab is kept locally.'
        );
      }
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [authUser, activeUniverseId]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }, [darkMode]);

  // Persist active universe independently on the server (never mixes accounts or universes!)
  useEffect(() => {
    if (!authUser || !activeUniverseId || !universeReady) return;
    if (suppressNextSaveRef.current) {
      suppressNextSaveRef.current = false;
      return;
    }
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    dirtySaveRef.current = true;
    const targetUniverseId = activeUniverseId;
    const snapshot = state;
    const seq = ++saveSeqRef.current;
    const isImmediate = immediateSaveNeededRef.current;
    immediateSaveNeededRef.current = false;

    if (isImmediate) {
      void persistUniverseStateNow(targetUniverseId, snapshot, {
        seq,
        userId: authUser.id,
      });
      return;
    }

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      void persistUniverseStateNow(targetUniverseId, snapshot, {
        seq,
        userId: authUser.id,
      });
    }, 250);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [state, authUser, activeUniverseId, universeReady]);

  // Flush unsaved universe state cleanly on tab hide (full async PUT) & page exit (size-capped keepalive)
  useEffect(() => {
    if (!authUser || !activeUniverseId || !universeReady) return;
    const flushDirtyState = (isUnload: boolean) => {
      if (!dirtySaveRef.current) return;
      saveUnsavedDraft(authUser.id, activeUniverseId, stateRef.current);
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const seq = ++saveSeqRef.current;
      void persistUniverseStateNow(activeUniverseId, stateRef.current, {
        seq,
        keepalive: isUnload,
        userId: authUser.id,
      });
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushDirtyState(false);
    };
    const handlePageExit = () => flushDirtyState(true);
    const handleOnline = () => {
      if (dirtySaveRef.current || pendingSaveRetryableRef.current) {
        const seq = ++saveSeqRef.current;
        void persistUniverseStateNow(activeUniverseId, stateRef.current, {
          seq,
          userId: authUser.id,
        });
      }
    };
    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', handlePageExit);
      window.removeEventListener('beforeunload', handlePageExit);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [authUser, activeUniverseId, universeReady]);

  // Bounded automatic background recovery when a transient network/server save error occurred
  useEffect(() => {
    if (!authUser || !activeUniverseId || !universeReady || !pendingSaveError) return;
    if (!pendingSaveRetryableRef.current) return;
    const timer = window.setInterval(() => {
      if (!pendingSaveRetryableRef.current || !dirtySaveRef.current) return;
      const seq = ++saveSeqRef.current;
      void persistUniverseStateNow(activeUniverseId, stateRef.current, {
        seq,
        userId: authUser.id,
      });
    }, 12_000);
    return () => window.clearInterval(timer);
  }, [authUser, activeUniverseId, universeReady, pendingSaveError]);

  // Track real browser connectivity for honest offline save indicator
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Periodic 5-minute safety snapshot ONLY when there are changes since last snapshot
  const lastSnapshotAtRef = useRef<number>(Date.now());
  const snapshotDirtyRef = useRef<boolean>(false);
  useEffect(() => {
    if (!authUser || !activeUniverseId || !universeReady) return;
    snapshotDirtyRef.current = true;
  }, [state, authUser, activeUniverseId, universeReady]);

  // Helper to write a verified Browser Vault snapshot (IndexedDB) for ALL universes & personas
  const writeBrowserVaultNow = async (
    reason: BrowserVaultSnapshotReason,
    options?: { force?: boolean; allowWhilePendingPrompt?: boolean }
  ): Promise<boolean> => {
    if (!authUser || !activeUniverseId) return false;
    if (!options?.allowWhilePendingPrompt && vaultRecoveryPendingRef.current) return false;
    if (!isIndexedDbAvailable()) {
      setVaultStatus('unavailable');
      return false;
    }
    if (vaultInFlightRef.current) return false;
    vaultInFlightRef.current = true;
    setVaultStatus('syncing');
    try {
      const entries: VaultUniverseEntry[] = [];
      const activeSummary = universes.find((u) => u.id === activeUniverseId);
      entries.push({
        id: activeUniverseId,
        name: activeSummary?.name || stateRef.current.world?.name || 'Universe 1',
        revision: universeRevisionsRef.current[activeUniverseId] || activeSummary?.revision || 1,
        createdAt: activeSummary?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        state: stateRef.current,
      });
      // Best-effort include any other universes belonging to this account
      for (const u of universes) {
        if (u.id === activeUniverseId) continue;
        try {
          const other = await apiGetUniverse(u.id);
          entries.push({
            id: other.universe.id,
            name: other.universe.name,
            revision: other.universe.revision || 1,
            createdAt: other.universe.createdAt,
            updatedAt: other.universe.updatedAt,
            state: hydrateLoadedUniverse(other.state),
          });
        } catch {
          // Skip temporarily unreachable secondary universe without blocking active backup
        }
      }
      const res = await saveBrowserVaultSnapshot({
        account: authUser,
        universes: entries,
        personas: globalPersonas,
        reason,
        force: options?.force,
      });
      if (!res.ok) {
        setVaultStatus(res.code === 'UNAVAILABLE' ? 'unavailable' : 'error');
        setVaultError(res.error || 'Browser Vault backup failed.');
        return false;
      }
      setVaultError(null);
      if (res.snapshot) {
        setVaultLastSavedAt(res.snapshot.savedAt);
        vaultLastPeriodicAtRef.current = Date.now();
      }
      setVaultStatus('saved');
      if (!res.skipped) {
        const refreshed = await listValidBrowserVaultSnapshots(authUser.username);
        setVaultSnapshots(refreshed);
      }
      return true;
    } catch (err) {
      setVaultStatus('error');
      setVaultError(err instanceof Error ? err.message : 'Browser Vault sync failed.');
      return false;
    } finally {
      vaultInFlightRef.current = false;
    }
  };

  // Automatic debounced Browser Vault sync on meaningful state changes (pauses while recovery prompt is active)
  useEffect(() => {
    if (!authUser || !activeUniverseId || !universeReady) return;
    if (vaultRecoveryPendingRef.current) return;
    if (vaultSyncTimerRef.current) {
      window.clearTimeout(vaultSyncTimerRef.current);
      vaultSyncTimerRef.current = null;
    }
    vaultSyncTimerRef.current = window.setTimeout(() => {
      vaultSyncTimerRef.current = null;
      void writeBrowserVaultNow('auto');
    }, 1500);
    return () => {
      if (vaultSyncTimerRef.current) window.clearTimeout(vaultSyncTimerRef.current);
    };
  }, [state, globalPersonas, authUser, activeUniverseId, universeReady]);

  // Serialized helper for server save-now snapshots (prevents 409 races with background PUT autosaves!)
  const runSerializedServerSaveNow = (
    targetUniverseId: string,
    reason: 'manual' | 'auto-5m'
  ) => {
    const task = async () => {
      const attemptSave = async (expectedRev?: number) =>
        apiSaveUniverseNow(targetUniverseId, {
          state: stateRef.current,
          expectedRevision: expectedRev,
          reason,
        });
      try {
        return await attemptSave(universeRevisionsRef.current[targetUniverseId]);
      } catch (err) {
        const apiErr = err as Error & {
          status?: number;
          code?: string;
          universe?: UniverseSummary;
        };
        if (apiErr.status === 409 && apiErr.code === 'VERSION_CONFLICT') {
          const latestRev =
            apiErr.universe?.revision ??
            (await apiGetUniverse(targetUniverseId).then((r) => r.universe.revision).catch(() => undefined));
          if (typeof latestRev === 'number') {
            universeRevisionsRef.current[targetUniverseId] = latestRev;
            return await attemptSave(latestRev);
          }
        }
        throw err;
      }
    };
    const next = activeSaveChainRef.current.then(task, task);
    activeSaveChainRef.current = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  };

  useEffect(() => {
    if (!authUser || !activeUniverseId || !universeReady) return;
    const timer = window.setInterval(() => {
      if (!snapshotDirtyRef.current || isOffline || isSavingNow || isManualSaving) return;
      if (Date.now() - lastSnapshotAtRef.current < 5 * 60 * 1000) return;
      void runSerializedServerSaveNow(activeUniverseId, 'auto-5m')
        .then((res) => {
          snapshotDirtyRef.current = false;
          lastSnapshotAtRef.current = Date.now();
          universeRevisionsRef.current[res.universe.id] = res.universe.revision || 1;
          setUniverses((prev) => prev.map((u) => (u.id === res.universe.id ? res.universe : u)));
          setStorageStatus(res.storage);
          setLastSavedAt(res.savedAt);
          setPendingSaveError(null);
          if (!vaultRecoveryPendingRef.current && Date.now() - vaultLastPeriodicAtRef.current >= 4.5 * 60 * 1000) {
            void writeBrowserVaultNow('auto-5m');
          }
        })
        .catch(() => {
          // Leave snapshotDirtyRef true so the next cycle retries without noisy alerts
        });
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [authUser, activeUniverseId, universeReady, isOffline, isSavingNow, isManualSaving]);

  // Attach real verified multi-source solo fanart to starter stories missing imageUrl (skipping text-only gradient stories)
  useEffect(() => {
    const missing = (state.stories || []).filter(
      (s) =>
        s.authorId !== 'user' &&
        !s.imageUrl &&
        s.imageCredit !== '__TEXT_ONLY__' &&
        CHARACTER_BY_ID[s.authorId] &&
        !storyImagesAttemptedRef.current.has(s.id)
    );
    if (missing.length === 0) return;

    const batch = missing.slice(0, 6);
    for (const s of batch) storyImagesAttemptedRef.current.add(s.id);

    const payload = batch.map((s) => ({
      id: s.id,
      name: CHARACTER_BY_ID[s.authorId].name,
    }));
    const excludeIds = loadRecentImageIds();

    apiFetchStoryImages(payload, excludeIds)
      .then((res) => {
        if (!res?.images) return;
        const newlyUsedIds: string[] = [];
        for (const img of Object.values(res.images)) {
          const key = img.imageId || extractImageDedupKey(img.url, img.credit);
          if (key) newlyUsedIds.push(key);
        }
        if (newlyUsedIds.length > 0) rememberImageIds(newlyUsedIds);

        setState((prev) => ({
          ...prev,
          stories: (prev.stories || []).map((s) => {
            const img = res.images[s.id];
            if (!img || s.imageUrl) return s;
            return {
              ...s,
              imageUrl: img.url,
              imageCredit: img.credit,
              imageSourceUrl: img.sourceUrl,
              headline: stripImageMetadataTags(img.matchedHeadline || s.headline),
              caption: stripImageMetadataTags(img.matchedCaption || s.caption),
            };
          }),
        }));
      })
      .catch(() => {
        // leave gradient fallback cleanly if image lookup fails
      });
  }, [state.stories]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  // Mention autocomplete detection for all roster characters
  const mentionSuggestions = useMemo(() => {
    const m = composerText.match(/@([A-Za-z0-9_]*)$/);
    if (!m) return [];
    const q = m[1].toLowerCase();
    return UMAMUSUME_CHARACTERS.filter(
      (c) =>
        !q ||
        c.handle.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [composerText]);

  const insertMention = (handle: string) => {
    setComposerText((prev) => prev.replace(/@([A-Za-z0-9_]*)$/, `@${handle} `));
    composerInputRef.current?.focus();
  };

  // Derived data
  const unreadNotifs = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const followingCount = useMemo(
    () => Object.values(state.relations).filter((r) => r.following).length,
    [state.relations]
  );

  const buildShuffledCharOrder = () => {
    const ids = UMAMUSUME_CHARACTERS.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  };

  const [whoToFollowOrder, setWhoToFollowOrder] = useState<string[]>(() =>
    buildShuffledCharOrder()
  );

  const whoToFollow = useMemo(() => {
    const list: UmamusumeCharacter[] = [];
    for (const id of whoToFollowOrder) {
      if (list.length >= 4) break;
      if (state.relations[id]?.following) continue;
      const char = CHARACTER_BY_ID[id];
      if (char) list.push(char);
    }
    return list;
  }, [whoToFollowOrder, state.relations]);

  const getPortraitStyle = (charId: string): PortraitStyle =>
    state.characterPortraits?.[charId] || state.portraitStyle || 'racing';

  const handleChangeGlobalPortrait = (style: PortraitStyle) => {
    setState((prev) => ({
      ...prev,
      portraitStyle: style,
      characterPortraits: {},
    }));
    showToast(`Switched portraits to ${style}`);
  };

  const handleChangeCharacterPortrait = (charId: string, style: PortraitStyle) => {
    setState((prev) => ({
      ...prev,
      characterPortraits: {
        ...(prev.characterPortraits || {}),
        [charId]: style,
      },
    }));
  };

  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.posts
      .filter((p) => {
        if (feedFilter === 'following' && p.authorId !== 'user') {
          if (p.authorId === 'npc') return false;
          if (!state.relations[p.authorId]?.following) return false;
        }
        if (tagFilter) {
          const cleanTag = tagFilter.replace(/^#/, '').toLowerCase();
          const inContent = p.content.toLowerCase().includes(cleanTag);
          const inTags = p.hashtags.some((h) => h.toLowerCase() === cleanTag);
          if (!inContent && !inTags) return false;
        }
        if (q) {
          const author =
            p.authorId === 'user' || p.authorId === 'npc'
              ? null
              : CHARACTER_BY_ID[p.authorId];
          const npcMatch =
            p.npcAuthor &&
            (p.npcAuthor.name.toLowerCase().includes(q) ||
              p.npcAuthor.handle.toLowerCase().includes(q));
          const match =
            p.content.toLowerCase().includes(q) ||
            (author?.name.toLowerCase().includes(q) ?? false) ||
            (author?.handle.toLowerCase().includes(q) ?? false) ||
            Boolean(npcMatch) ||
            p.replies.some(
              (r) =>
                r.content.toLowerCase().includes(q) ||
                (r.npcAuthor?.name.toLowerCase().includes(q) ?? false)
            );
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dayDiff = (b.dayPosted ?? 1) - (a.dayPosted ?? 1);
        if (dayDiff !== 0) return dayDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [state.posts, state.relations, feedFilter, tagFilter, searchQuery]);

  const partitionedFeed = useMemo(
    () =>
      partitionFeedPostsForDisplay(visiblePosts, state.dayNumber, {
        includeArchived:
          showArchivedPosts || Boolean(searchQuery.trim()) || Boolean(tagFilter),
      }),
    [visiblePosts, state.dayNumber, showArchivedPosts, searchQuery, tagFilter]
  );

  // Helper to apply decimal relation updates cleanly (ignores NPC fan accounts)
  const applyRelationUpdates = (
    prevRelations: WorldState['relations'],
    updates: RelationUpdateInput[]
  ) => applyRelationUpdatesToMap(prevRelations, updates);

  const isRaceMentionText = (text: string): boolean =>
    /\b(g1|g2|g3|derby|yushun|arima|tenno\s*sho|japan\s*cup|satsuki|kikuka|oka\s*sho|shuka|oaks|takamatsu|takarazuka|yasuda|mile\s*cs|sprinters|victoria\s*mile|february\s*stakes|champions\s*cup|osaka\s*hai|queen\s*elizabeth|hopeful\s*stakes|asahi\s*hai|kimpai|jcc|race\s*day|grand\s*prix|triple\s*crown|triple\s*tiara)\b/i.test(
      text || ''
    );

  const prependActivityLog = (
    prevLog: ActivityLogItem[] | undefined,
    entry: Omit<ActivityLogItem, 'id' | 'createdAt'>
  ): ActivityLogItem[] => [
    {
      ...entry,
      id: createId('log'),
      createdAt: new Date().toISOString(),
    },
    ...(prevLog || []),
  ].slice(0, 150);

  const applyPersonaStats = (
    persona: UserPersona,
    deltas: {
      followerDelta?: number;
      followerReason?: string;
      humorDelta?: number;
      humorReason?: string;
      auraDelta?: number;
      auraReason?: string;
    }
  ): UserPersona => {
    const fDelta = Math.round(deltas.followerDelta ?? 0);
    const hDelta = roundBond(deltas.humorDelta ?? 0);
    const aDelta = roundBond(deltas.auraDelta ?? 0);
    const curHumor = typeof persona.humor === 'number' ? persona.humor : 50;
    const curAura = typeof persona.aura === 'number' ? persona.aura : 50;
    return {
      ...persona,
      followers: fDelta !== 0 ? Math.max(100, persona.followers + fDelta) : persona.followers,
      lastFollowerDelta: fDelta !== 0 ? fDelta : persona.lastFollowerDelta,
      lastFollowerReason: deltas.followerReason || persona.lastFollowerReason,
      humor: roundBond(Math.max(0, Math.min(100, curHumor + hDelta))),
      lastHumorDelta: hDelta !== 0 ? hDelta : persona.lastHumorDelta,
      lastHumorReason: deltas.humorReason || persona.lastHumorReason,
      aura: roundBond(Math.max(0, Math.min(100, curAura + aDelta))),
      lastAuraDelta: aDelta !== 0 ? aDelta : persona.lastAuraDelta,
      lastAuraReason: deltas.auraReason || persona.lastAuraReason,
    };
  };

  const pushOutcomePopup = (data: Omit<OutcomePopupData, 'id'>) => {
    const hasSomething =
      (data.followerDelta ?? 0) !== 0 ||
      (data.humorDelta ?? 0) !== 0 ||
      (data.auraDelta ?? 0) !== 0 ||
      (data.dimensionChanges?.length ?? 0) > 0 ||
      data.changes.some((c) => c.delta !== 0);
    if (!hasSomething) return;
    setOutcomePopup({ ...data, id: createId('out') });
  };

  const makeFollowNotifs = (
    charIds: string[],
    prevRelations: WorldState['relations'],
    dayNumber?: number
  ) =>
    charIds.map((cid) => ({
      id: createId('notif'),
      type: 'follow' as const,
      actorId: cid,
      text: prevRelations[cid]?.following
        ? 'started following you back!'
        : 'started following you',
      dayNumber,
      createdAt: new Date().toISOString(),
      read: false,
    }));

  const handleChangeRelationshipLabel = (charId: string, label: string) => {
    const clean = cleanRelationshipLabel(label);
    if (!clean) return;
    const prevLabel = stateRef.current.relations[charId]?.statusLabel || 'Online Strangers';
    if (!hasRelationshipLabelChanged(prevLabel, clean)) return;
    setState((prev) => {
      const cur = prev.relations[charId] || {
        affinity: 0,
        statusLabel: 'Online Strangers',
        mood: 'Neutral',
        following: false,
        followsUser: false,
        memories: [],
      };
      if (!hasRelationshipLabelChanged(cur.statusLabel, clean)) {
        return prev;
      }
      return {
        ...prev,
        relations: {
          ...prev.relations,
          [charId]: {
            ...cur,
            statusLabel: clean,
            lastInteractedAt: new Date().toISOString(),
          },
        },
      };
    });
    const name = CHARACTER_BY_ID[charId]?.name || 'Character';
    showToast(`${name}: ${clean}`);
  };

  const handleRecalculateRelationship = (charId: string) => {
    const character = CHARACTER_BY_ID[charId];
    if (!character) return;
    const rel = stateRef.current.relations[charId];
    if (!rel) {
      showToast(`${character.name}: relationship is up to date.`);
      return;
    }
    const result = recalculateCharacterRelationship({
      charId,
      relation: rel,
      recentMessages: stateRef.current.dms[charId] || [],
    });
    immediateSaveNeededRef.current = true;
    setState((prev) => ({
      ...prev,
      relations: {
        ...prev.relations,
        [charId]: result.nextRelation,
      },
    }));
    if (result.updated) {
      showToast(`${character.name}: adjusted "${result.previousLabel}" → "${result.nextLabel}"`);
    } else {
      showToast(`${character.name}: "${result.nextLabel}" matches your Bond & history.`);
    }
  };

  const handleToggleUserBlock = (charId: string, blocked: boolean) => {
    const character = CHARACTER_BY_ID[charId];
    if (!character) return;
    const nowIso = new Date().toISOString();
    const sysText = blocked
      ? `You blocked ${character.name}. Unsolicited DMs are paused, while your messages, memories, Bond, and relationship dimensions stay preserved.`
      : `You unblocked ${character.name}. Direct messaging is open again.`;
    const sysMsg: DirectMessage = {
      id: createId('dmsys'),
      senderId: 'user',
      text: sysText,
      createdAt: nowIso,
      isSystemNotice: true,
      systemNoticeKind: 'user_block',
    };
    immediateSaveNeededRef.current = true;
    setState((prev) => {
      const cur = prev.relations[charId] || {
        affinity: 0,
        statusLabel: 'Online Strangers',
        mood: 'Neutral',
        following: false,
        followsUser: false,
        memories: [],
      };
      const updatedRel = applyUserBlockToggle(cur, blocked, nowIso);
      const nextState: WorldState = {
        ...prev,
        relations: {
          ...prev.relations,
          [charId]: updatedRel,
        },
        dms: {
          ...prev.dms,
          [charId]: [...(prev.dms[charId] || []), sysMsg],
        },
      };
      saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
      return nextState;
    });
    showToast(blocked ? `Blocked ${character.name}` : `Unblocked ${character.name}`);
  };

  const handleAttemptReconciliation = async (params: {
    charId: string;
    method: ReconciliationMethod;
    message?: string;
    mediatorCharId?: string;
  }): Promise<{
    ok: boolean;
    outcome?: ReconciliationOutcome;
    responseText?: string;
    progressDelta?: number;
    nextProgress?: number;
    unblocked?: boolean;
    mediatorNotice?: string;
    error?: string;
  }> => {
    const character = CHARACTER_BY_ID[params.charId];
    if (!character) return { ok: false, error: 'Character not found.' };
    const currentRel = stateRef.current.relations[params.charId] || {
      affinity: 0,
      statusLabel: 'Online Strangers',
      mood: 'Neutral',
      following: false,
      followsUser: false,
      memories: [],
    };

    try {
      const res = await apiReconcileCharacter({
        charId: params.charId,
        relation: currentRel,
        method: params.method,
        message: params.message,
        mediatorCharId: params.mediatorCharId,
        currentDay: stateRef.current.dayNumber,
        persona: {
          displayName: stateRef.current.persona.displayName,
          handle: stateRef.current.persona.handle,
          role: stateRef.current.persona.role,
        },
      });

      const nowIso = new Date().toISOString();
      const addedMsgs: DirectMessage[] = [];
      if (res.mediatorNotice) {
        addedMsgs.push({
          id: createId('dmsys'),
          senderId: 'user',
          text: res.mediatorNotice,
          createdAt: nowIso,
          isSystemNotice: true,
          systemNoticeKind: 'reconciliation',
        });
      }

      if (res.unblocked) {
        addedMsgs.push({
          id: createId('dmsys'),
          senderId: 'user',
          text: `${character.name} lifted the block and is giving you another chance.`,
          createdAt: new Date(Date.now() + 200).toISOString(),
          isSystemNotice: true,
          systemNoticeKind: 'reconciliation',
        });
        addedMsgs.push({
          id: createId('dm-rec'),
          senderId: character.id,
          text: res.responseText,
          createdAt: new Date(Date.now() + 600).toISOString(),
          mood: res.nextRelation.mood || 'Thoughtful',
          delta: roundBond(res.bondDelta ?? 0),
          deltaReason: 'Accepted reconciliation and reopened contact.',
        });
      } else {
        addedMsgs.push({
          id: createId('dmsys'),
          senderId: 'user',
          text: `${character.name}: "${res.responseText}"`,
          createdAt: new Date(Date.now() + 200).toISOString(),
          isSystemNotice: true,
          systemNoticeKind: 'reconciliation',
        });
      }

      const publicApologyPost: PostItem | null =
        params.method === 'public_apology' && params.message?.trim()
          ? {
              id: createId('post'),
              authorId: 'user',
              content: `@${character.handle} ${params.message.trim()}`.slice(0, 400),
              createdAt: nowIso,
              dayPosted: stateRef.current.dayNumber,
              likes: 4,
              reposts: 0,
              likedByUser: false,
              repostedByUser: false,
              bookmarkedByUser: false,
              replies: [],
              hashtags: ['#TracenAccountability'],
            }
          : null;

      immediateSaveNeededRef.current = true;
      setState((prev) => {
        const nextNotifs = [...prev.notifications];
        if (res.unblocked) {
          nextNotifs.unshift({
            id: createId('notif'),
            type: 'dm',
            actorId: character.id,
            text: `accepted your reconciliation and unblocked your messages.`,
            createdAt: nowIso,
            read: false,
          });
        } else if (res.mediatorNotice && params.mediatorCharId && CHARACTER_BY_ID[params.mediatorCharId]) {
          nextNotifs.unshift({
            id: createId('notif'),
            type: 'dm',
            actorId: params.mediatorCharId,
            text: `spoke with ${character.name} on your behalf.`,
            createdAt: nowIso,
            read: false,
          });
        }

        const nextState: WorldState = {
          ...prev,
          relations: {
            ...prev.relations,
            [params.charId]: res.nextRelation,
          },
          dms: {
            ...prev.dms,
            [params.charId]: [...(prev.dms[params.charId] || []), ...addedMsgs],
          },
          posts: publicApologyPost
            ? mergeAndRetainFeedPosts([publicApologyPost], prev.posts)
            : prev.posts,
          notifications: nextNotifs.slice(0, 50),
          activityLog: prependActivityLog(prev.activityLog, {
            kind: 'dm',
            title: `Reconciliation with ${character.name}`,
            summary: res.unblocked
              ? `${character.name} lifted the block (${res.nextRelation.statusLabel}).`
              : `${params.method.replace(/_/g, ' ')} → ${res.outcome} (${res.nextProgress.toFixed(0)}/100)`,
            dayNumber: prev.dayNumber,
            changes: [
              {
                charId: character.id,
                delta: roundBond(res.bondDelta ?? 0),
                reason: res.nextRelation.lastReason,
                ...(res.unblocked ? { statusLabel: res.nextRelation.statusLabel } : {}),
              },
            ],
          }),
        };
        saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
        return nextState;
      });

      await new Promise((r) => setTimeout(r, 30));
      await activeSaveChainRef.current;

      if (res.unblocked) {
        showToast(`${character.name} unblocked you and sent a message.`);
      } else if (res.outcome === 'refused') {
        showToast(`${character.name} refused reconciliation right now.`);
      } else if (res.outcome === 'needs_time') {
        showToast(`${character.name} asked for more time (${res.nextProgress.toFixed(0)}/100).`);
      } else {
        showToast(`Reconciliation progress with ${character.name}: ${res.nextProgress.toFixed(0)}/100`);
      }

      return {
        ok: true,
        outcome: res.outcome,
        responseText: res.responseText,
        progressDelta: res.progressDelta,
        nextProgress: res.nextProgress,
        unblocked: res.unblocked,
        mediatorNotice: res.mediatorNotice,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to process reconciliation attempt.',
      };
    }
  };

  const handleSetNickname = async (
    charId: string,
    rawNickname: string | null
  ): Promise<{ ok: boolean; error?: string }> => {
    const character = CHARACTER_BY_ID[charId];
    if (!character) return { ok: false, error: 'Character not found.' };
    const currentRel = stateRef.current.relations[charId] || {
      affinity: 0,
      statusLabel: 'Online Strangers',
      mood: 'Neutral',
      following: false,
      followsUser: false,
      memories: [],
    };
    const previousNickname = currentRel.nickname?.trim() || undefined;
    let nextNickname: string | undefined;

    if (rawNickname !== null && rawNickname.trim() !== '') {
      const check = validateCustomNickname({
        rawNickname,
        character,
        relation: currentRel,
      });
      if (!check.ok) {
        return { ok: false, error: check.error || 'Invalid nickname.' };
      }
      nextNickname = check.sanitized;
    }

    if (previousNickname === nextNickname) {
      return { ok: true };
    }

    const nowIso = new Date().toISOString();
    const actorUsername = authUser?.username || stateRef.current.persona.handle || 'user';
    const noticeText = formatNicknameSystemNotice({
      actorUsername,
      characterHandle: character.handle,
      characterName: character.name,
      previousNickname,
      nextNickname,
    });
    const dmNotice: DirectMessage = {
      id: createId('dmsys'),
      senderId: 'user',
      text: noticeText,
      createdAt: nowIso,
      isSystemNotice: true,
      systemNoticeKind: 'nickname',
    };
    const groupNotice: GroupChatMessage = {
      id: createId('gsys'),
      senderId: 'user',
      text: noticeText,
      createdAt: nowIso,
      isSystemNotice: true,
      systemNoticeKind: 'nickname',
    };

    immediateSaveNeededRef.current = true;
    setState((prev) => {
      const cur = prev.relations[charId] || currentRel;
      const updatedRel = {
        ...cur,
        nickname: nextNickname,
        nicknameSetAt: nextNickname ? nowIso : undefined,
        lastInteractedAt: nowIso,
      };
      const nextState: WorldState = {
        ...prev,
        relations: {
          ...prev.relations,
          [charId]: updatedRel,
        },
        dms: {
          ...prev.dms,
          [charId]: [...(prev.dms[charId] || []), dmNotice],
        },
        groupChats: (prev.groupChats || []).map((g) =>
          g.memberIds.includes(charId)
            ? { ...g, messages: [...g.messages, groupNotice] }
            : g
        ),
      };
      saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
      return nextState;
    });

    showToast(noticeText);

    // Trigger natural in-character reaction without blocking the nickname update
    void (async () => {
      try {
        const res = await apiNicknameReaction({
          persona: stateRef.current.persona,
          character,
          relation: stateRef.current.relations[charId],
          actorUsername,
          previousNickname,
          newNickname: nextNickname,
        });
        const reactionBubbles = (res.replies || []).filter(Boolean);
        if (reactionBubbles.length === 0) return;
        const baseMs = Date.now();
        const groupId = createId('dmg');
        const replyMsgs: DirectMessage[] = reactionBubbles.map((bubbleText, idx) => ({
          id: createId('dm'),
          groupId,
          senderId: charId,
          text: bubbleText,
          createdAt: new Date(baseMs + idx * 900).toISOString(),
          ...(idx === reactionBubbles.length - 1
            ? {
                mood: res.mood,
                delta: roundBond(res.affinityDelta ?? 0),
                deltaReason: res.reason,
              }
            : {}),
        }));
        immediateSaveNeededRef.current = true;
        setState((prev) => {
          const applied = applyRelationUpdates(prev.relations, [
            {
              authorId: charId,
              affinityDelta: res.affinityDelta,
              mood: res.mood,
              reason: res.reason,
              interactionType: 'romantic_moment',
              triggerMessage: 'Updated chat nickname',
              currentDay: prev.dayNumber,
            },
          ]);
          const nextState: WorldState = {
            ...prev,
            dms: {
              ...prev.dms,
              [charId]: [...(prev.dms[charId] || []), ...replyMsgs],
            },
            relations: applied.relations,
          };
          saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
          return nextState;
        });
      } catch {
        // Keep nickname + system notice persisted even if AI reaction is unavailable
      }
    })();

    return { ok: true };
  };

  const handleToggleDmReaction = (charId: string, messageId: string, emoji: string) => {
    immediateSaveNeededRef.current = true;
    setState((prev) => {
      const thread = prev.dms[charId];
      if (!thread) return prev;
      const nextThread = thread.map((m) =>
        m.id === messageId
          ? {
              ...m,
              reactions: toggleUserReaction(m.reactions, emoji, 'user', 'You'),
            }
          : m
      );
      const nextState: WorldState = {
        ...prev,
        dms: { ...prev.dms, [charId]: nextThread },
      };
      saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
      return nextState;
    });
  };

  const handleToggleGroupReaction = (groupId: string, messageId: string, emoji: string) => {
    immediateSaveNeededRef.current = true;
    setState((prev) => {
      const groups = prev.groupChats || [];
      const nextGroups = groups.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          messages: g.messages.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  reactions: toggleUserReaction(m.reactions, emoji, 'user', 'You'),
                }
              : m
          ),
        };
      });
      const nextState: WorldState = {
        ...prev,
        groupChats: nextGroups,
      };
      saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
      return nextState;
    });
  };

  // --- ACTIONS (ALL UNLIMITED, ZERO ENERGY!) ---

  const handleToggleFollow = (charId: string) => {
    const targetName = CHARACTER_BY_ID[charId]?.name || 'Uma';
    const existingRel = state.relations[charId];
    const becameMutual = Boolean(!existingRel?.following && existingRel?.followsUser);
    setState((prev) => {
      const cur = prev.relations[charId] || {
        affinity: 0,
        statusLabel: 'Online Strangers',
        mood: 'Neutral',
        following: false,
        followsUser: false,
        memories: [],
      };
      const nextFollow = !cur.following;
      const affinity = roundBond(
        Math.max(-100, Math.min(100, cur.affinity + (nextFollow ? 0.5 : -0.2)))
      );
      return {
        ...prev,
        relations: {
          ...prev.relations,
          [charId]: {
            ...cur,
            following: nextFollow,
            affinity,
            statusLabel: getStatusLabelForAffinity(affinity, cur.statusLabel),
            lastInteractedAt: new Date().toISOString(),
          },
        },
      };
    });
    if (becameMutual) {
      showToast(`Mutuals with ${targetName} — now in Messages!`);
    }
  };

  const handleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByUser: !p.likedByUser,
              likes: p.likes + (p.likedByUser ? -1 : 1),
            }
          : p
      ),
    }));
  };

  const handleRepost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              repostedByUser: !p.repostedByUser,
              reposts: p.reposts + (p.repostedByUser ? -1 : 1),
            }
          : p
      ),
    }));
  };

  const handleBookmark = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, bookmarkedByUser: !p.bookmarkedByUser } : p
      ),
    }));
  };

  const handleLikeReply = (postId: string, replyId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: p.replies.map((r) =>
                r.id === replyId
                  ? {
                      ...r,
                      likedByUser: !r.likedByUser,
                      likes: r.likes + (r.likedByUser ? -1 : 1),
                    }
                  : r
              ),
            }
          : p
      ),
    }));
  };

  // Publish User Post + Trigger Live AI Character Reactions
  const handleCreatePost = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = composerText.trim();
    if (!text || isPosting) return;

    setErrorMsg(null);
    setIsPosting(true);
    const quoteSnapshot = quotedPost
      ? {
          authorId: quotedPost.authorId,
          npcAuthor: quotedPost.npcAuthor,
          content: quotedPost.content,
          createdAt: quotedPost.createdAt,
        }
      : undefined;
    const quotedAuthorName = quotedPost
      ? quotedPost.authorId === 'user'
        ? state.persona.displayName
        : quotedPost.authorId === 'npc'
          ? quotedPost.npcAuthor?.name ?? 'Fan'
          : CHARACTER_BY_ID[quotedPost.authorId]?.name ?? 'Trainee'
      : undefined;

    const attachedUrls = composerImages.map((a) => a.url);
    const attachedImage = attachedUrls[0] || undefined;
    const newPostId = createId('post');

    // Every 2 user posts automatically advances 1 full day (unless a mandatory career/debut race blocks advancing).
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const currentTrainer = ensureTrainerState(state);
    const postDayGuard = canAdvanceTrainerDay(currentTrainer, state.dayNumber, epoch);
    const canAdvanceCalendar =
      postDayGuard.allowed || Boolean(postDayGuard.medicalHoldCanDefer);
    const prevPostsToward = state.postsTowardNextDay ?? 0;
    const shouldAdvanceDay = prevPostsToward + 1 >= 2 && canAdvanceCalendar;
    const nextClock = shouldAdvanceDay
      ? {
          dayNumber: state.dayNumber + 1,
          timeOfDayHour: 9,
          postsTowardNextDay: 0,
        }
      : {
          dayNumber: state.dayNumber,
          timeOfDayHour:
            prevPostsToward + 1 >= 2
              ? Math.min(23, (state.timeOfDayHour ?? 9) + 3)
              : ((state.timeOfDayHour ?? 9) + 6) % 24,
          postsTowardNextDay:
            prevPostsToward + 1 >= 2 ? prevPostsToward + 1 : prevPostsToward + 1,
        };

    const newPost: PostItem = {
      id: newPostId,
      authorId: 'user',
      content: text,
      imageUrl: attachedImage,
      imageUrls: attachedUrls.length > 0 ? attachedUrls : undefined,
      createdAt: new Date().toISOString(),
      dayPosted: nextClock.dayNumber,
      likes: 0,
      reposts: 0,
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: extractHashtags(text),
      replies: [],
      quotedPost: quoteSnapshot,
    };

    // Optimistically place the user's post at the top of the feed (and sync timeline if day crossed)
    setState((prev) => {
      const innerEpoch = prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
      const innerGuard = prev.trainer
        ? canAdvanceTrainerDay(prev.trainer, prev.dayNumber, innerEpoch)
        : { allowed: true, medicalHoldCanDefer: false };
      const innerCanAdvance =
        innerGuard.allowed || Boolean(innerGuard.medicalHoldCanDefer);
      const effectiveAdvance = shouldAdvanceDay && innerCanAdvance;
      const targetDay = effectiveAdvance ? prev.dayNumber + 1 : prev.dayNumber;
      const feedSync = effectiveAdvance
        ? syncFeedForDayTransition(prev, {
            fromDay: prev.dayNumber,
            toDay: targetDay,
          })
        : null;
      const nextTrainer =
        effectiveAdvance && prev.trainer
          ? advanceTrainerDay(prev.trainer, targetDay, {
              currentDay: prev.dayNumber,
              epochDateKey: innerEpoch,
              forceSkipMandatory: Boolean(innerGuard.medicalHoldCanDefer),
            })
          : prev.trainer;
      return {
        ...prev,
        posts: mergeAndRetainFeedPosts(
          [
            { ...newPost, dayPosted: targetDay },
            ...(feedSync?.addedPosts || []),
          ],
          prev.posts
        ),
        trends: feedSync ? feedSync.trends : prev.trends,
        feedLifecycle: feedSync ? feedSync.feedLifecycle : prev.feedLifecycle,
        dayNumber: targetDay,
        timeOfDayHour: effectiveAdvance ? 9 : nextClock.timeOfDayHour,
        postsTowardNextDay: effectiveAdvance ? 0 : nextClock.postsTowardNextDay,
        umaFollowerCounts: effectiveAdvance
          ? bumpUmaFollowerCounts(prev.umaFollowerCounts, { daysPassed: 1 })
          : prev.umaFollowerCounts,
        trainer: nextTrainer,
        totalActions: prev.totalActions + 1,
      };
    });
    if (shouldAdvanceDay) {
      showToast(
        formatSimulationClock(
          nextClock.dayNumber,
          nextClock.timeOfDayHour,
          epoch
        )
      );
    } else if (prevPostsToward + 1 >= 2 && !canAdvanceCalendar) {
      setTrainerStatusBanner(
        postDayGuard.reason ||
          'Cannot advance day while a mandatory career race is scheduled today.'
      );
      showToast('Mandatory race due today!');
    }
    checkScheduledPlanReminders(nextClock.dayNumber, nextClock.timeOfDayHour);
    setComposerText('');
    setComposerImages([]);
    setComposerImageError(null);
    setComposerImageUrlInput('');
    setShowComposerImageUrl(false);
    setQuotedPost(null);
    setShowComposerModal(false);
    setSelectedPostId(null);
    setActiveTab('feed');
    setTagFilter(null);

    try {
      const candidates = pickCandidateCharacters({
        count: 14,
        textHint: `${text} ${quoteSnapshot?.content ?? ''}`,
        preferredIds:
          quoteSnapshot &&
          quoteSnapshot.authorId !== 'user' &&
          quoteSnapshot.authorId !== 'npc'
            ? [quoteSnapshot.authorId]
            : [],
        relations: state.relations,
      });

      const res = await apiReactToPost({
        world: state.world,
        persona: state.persona,
        postContent: text,
        imageUrl: attachedImage,
        imageUrls: attachedUrls.length > 0 ? attachedUrls : undefined,
        quotedPost:
          quoteSnapshot && quotedAuthorName
            ? { authorName: quotedAuthorName, content: quoteSnapshot.content }
            : undefined,
        candidates,
        relations: state.relations,
        simClock: buildSimulationClockPayload(
          nextClock.dayNumber,
          nextClock.timeOfDayHour,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            state.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
      });

      const newReplies = res.replies.map((r) => ({
        id: createId('reply'),
        authorId: r.authorId,
        npcAuthor: r.npcAuthor,
        content: r.content,
        createdAt: new Date().toISOString(),
        likes: r.likes,
        likedByUser: false,
      }));

      let postChanges: ActivityLogChange[] = [];
      let postDimChanges: ActivityLogItem['dimensionChanges'] = [];
      let postTitleToasts: string[] = [];
      const postMentionsRace = isRaceMentionText(text);
      setState((prev) => {
        const applied = applyRelationUpdates(
          prev.relations,
          res.replies.map((r) => ({
            ...r,
            interactionType:
              (r.affinityDelta ?? 0) < 0
                ? ('broken_promise' as const)
                : postMentionsRace
                  ? ('race_victory' as const)
                  : ('casual_chat' as const),
            triggerMessage: text.slice(0, 120),
            currentDay: prev.dayNumber,
            titleProgressDelta: {
              replyCount: 1,
              ...(postMentionsRace ? { raceInteractions: 1 } : {}),
            },
          }))
        );
        postChanges = applied.changes;
        postDimChanges = applied.dimensionChanges;
        postTitleToasts = applied.unlockedTitleMessages;
        const nextNotifs = [
          ...makeFollowNotifs(applied.newFollowers, prev.relations, prev.dayNumber),
          ...res.replies.map((r) => ({
            id: createId('notif'),
            type: 'reply' as const,
            actorId: r.authorId,
            npcAuthor: r.npcAuthor,
            text: `replied to your post: "${r.content.slice(0, 60)}${r.content.length > 60 ? '…' : ''}"`,
            replyContent: r.content,
            dayNumber: prev.dayNumber,
            postId: newPostId,
            createdAt: new Date().toISOString(),
            read: false,
          })),
        ];

        return {
          ...prev,
          posts: prev.posts.map((p) =>
            p.id === newPostId
              ? {
                  ...p,
                  likes: res.likes,
                  reposts: res.reposts,
                  replies: [...p.replies, ...newReplies],
                }
              : p
          ),
          persona: applyPersonaStats(prev.persona, {
            followerDelta: res.followerDelta,
            followerReason: res.followerReason,
            humorDelta: res.humorDelta,
            humorReason: res.humorReason,
            auraDelta: res.auraDelta,
            auraReason: res.auraReason,
          }),
          relations: applied.relations,
          activityLog: prependActivityLog(prev.activityLog, {
            kind: 'post',
            title: text.slice(0, 56) + (text.length > 56 ? '…' : ''),
            promptText: text,
            featuredCharId: res.replies.find((r) => CHARACTER_BY_ID[r.authorId])?.authorId,
            summary: res.outcomeSummary || `Your post pulled ${formatCompactCount(res.likes)} likes.`,
            followerDelta: res.followerDelta,
            followerReason: res.followerReason,
            humorDelta: res.humorDelta || undefined,
            humorReason: res.humorReason,
            auraDelta: res.auraDelta || undefined,
            auraReason: res.auraReason,
            dayNumber: prev.dayNumber,
            changes: applied.changes,
            dimensionChanges: applied.dimensionChanges,
          }),
          notifications: [...nextNotifs, ...prev.notifications].slice(0, 50),
        };
      });

      pushOutcomePopup({
        followerDelta: res.followerDelta,
        followerReason: res.followerReason,
        humorDelta: res.humorDelta,
        humorReason: res.humorReason,
        auraDelta: res.auraDelta,
        auraReason: res.auraReason,
        summary: res.outcomeSummary,
        changes: postChanges,
        dimensionChanges: postDimChanges,
      });
      if (postTitleToasts.length > 0) {
        showToast(postTitleToasts[0]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to get replies.');
    } finally {
      setIsPosting(false);
    }
  };

  // Generate fresh wave of AI timeline posts (unlimited!)
  const handleGenerateFeedWave = async (topicHint?: string, preferredIds: string[] = []) => {
    if (isGeneratingWave) return;
    setErrorMsg(null);
    setIsGeneratingWave(true);

    try {
      const candidates = pickCandidateCharacters({
        count: 16,
        textHint: topicHint || state.world.activeEvent || '',
        preferredIds,
        relations: state.relations,
      });

      const recentPosts = state.posts.slice(0, 8).map((p) => ({
        authorName:
          p.authorId === 'user'
            ? state.persona.displayName
            : p.authorId === 'npc'
              ? p.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[p.authorId]?.name ?? 'Trainee',
        content: p.content,
      }));

      const res = await apiGenerateFeedWave({
        world: state.world,
        persona: state.persona,
        candidates,
        relations: state.relations,
        recentPosts,
        topicHint,
        simClock: buildSimulationClockPayload(
          stateRef.current.dayNumber,
          stateRef.current.timeOfDayHour ?? 9,
          stateRef.current.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            stateRef.current.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
      });

      const now = Date.now();
      const createdPosts: PostItem[] = res.posts.map((p, idx) => ({
        id: createId('post'),
        authorId: p.authorId,
        npcAuthor: p.npcAuthor,
        content: p.content,
        imageUrl: p.imageUrl,
        imageCredit: p.imageCredit,
        imageSourceUrl: p.imageSourceUrl,
        createdAt: new Date(now - idx * 35_000).toISOString(),
        likes: p.likes,
        reposts: p.reposts,
        likedByUser: false,
        repostedByUser: false,
        bookmarkedByUser: false,
        hashtags: p.hashtags,
        totalReplies: computeInitialReplyCount(
          p.likes,
          p.authorId === 'npc'
            ? 2_200_000
            : getLiveFollowerCount(p.authorId, state.umaFollowerCounts)
        ),
        replies: p.replies.map((r, rIdx) => ({
          id: createId('reply'),
          authorId: r.authorId,
          npcAuthor: r.npcAuthor,
          content: r.content,
          createdAt: new Date(now - idx * 35_000 + (rIdx + 1) * 5_000).toISOString(),
          likes: r.likes,
          likedByUser: false,
        })),
      }));

      setState((prev) => {
        const nextTrends = res.trend?.tag
          ? [
              {
                id: createId('trend'),
                tag: res.trend.tag.startsWith('#') ? res.trend.tag : `#${res.trend.tag}`,
                category: res.trend.category || 'Tracen',
                postCount: Math.floor(5200 + Math.random() * 28000),
                summary: res.trend.summary,
              },
              ...prev.trends.filter(
                (t) => t.tag.toLowerCase() !== (res.trend.tag.startsWith('#') ? res.trend.tag : `#${res.trend.tag}`).toLowerCase()
              ),
            ].slice(0, 6)
          : prev.trends;

        const innerEpoch = prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
        const wantsDayCross = prev.totalActions > 0 && prev.totalActions % 6 === 0;
        const waveGuard =
          wantsDayCross && prev.trainer
            ? canAdvanceTrainerDay(prev.trainer, prev.dayNumber, innerEpoch)
            : { allowed: true, medicalHoldCanDefer: false };
        const crossedDay =
          wantsDayCross && (waveGuard.allowed || Boolean(waveGuard.medicalHoldCanDefer));
        const nextDay = crossedDay ? prev.dayNumber + 1 : prev.dayNumber;
        const nextTrainer =
          crossedDay && prev.trainer
            ? advanceTrainerDay(prev.trainer, nextDay, {
                currentDay: prev.dayNumber,
                epochDateKey: innerEpoch,
                forceSkipMandatory: Boolean(waveGuard.medicalHoldCanDefer),
              })
            : prev.trainer;
        const featuredIds = createdPosts
          .map((p) => p.authorId)
          .filter((id) => Boolean(CHARACTER_BY_ID[id]));
        return {
          ...prev,
          posts: mergeAndRetainFeedPosts(
            createdPosts.map((p) => ({ ...p, dayPosted: prev.dayNumber })),
            prev.posts
          ),
          trends: nextTrends,
          umaFollowerCounts: bumpUmaFollowerCounts(prev.umaFollowerCounts, {
            daysPassed: crossedDay ? 1 : 0,
            featuredIds,
          }),
          dayNumber: nextDay,
          trainer: nextTrainer,
          totalActions: prev.totalActions + 1,
        };
      });

      setActiveTab('feed');
      showToast(`Added ${createdPosts.length} new posts to your timeline`);
      if (Math.random() < 0.15) {
        void handleTriggerProactiveDm('just saw your timeline activity and felt like texting you');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate new posts.');
    } finally {
      setIsGeneratingWave(false);
    }
  };

  // Reply inside a post thread (including media/gossip/sports broadcasts!)
  const handleReplyInThread = async (postId: string, content: string) => {
    const targetPost = state.posts.find((p) => p.id === postId);
    if (!targetPost) return;

    setErrorMsg(null);
    setReplyingPostId(postId);

    const optimisticReplyLikes = computeRealisticCommentLikes({
      playerFollowers: state.persona.followers,
      parentLikes: targetPost.likes,
      hasPopularReply:
        targetPost.authorId !== 'user' &&
        targetPost.authorId !== 'npc' &&
        getLiveFollowerCount(targetPost.authorId, state.umaFollowerCounts) >= 400_000,
    });

    const userReplyItem: ReplyItem = {
      id: createId('reply'),
      authorId: 'user',
      content,
      createdAt: new Date().toISOString(),
      likes: optimisticReplyLikes,
      likedByUser: false,
    };

    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, replies: [...p.replies, userReplyItem] } : p
      ),
      totalActions: prev.totalActions + 1,
    }));

    try {
      const preferredIds = [
        ...(targetPost.authorId !== 'user' && targetPost.authorId !== 'npc'
          ? [targetPost.authorId]
          : []),
        ...extractMentionedCharacterIds(targetPost.content),
        ...extractMentionedCharacterIds(content),
        ...targetPost.replies
          .map((r) => r.authorId)
          .filter((id) => id !== 'user' && id !== 'npc'),
      ];
      const candidates = pickCandidateCharacters({
        count: 10,
        textHint: `${targetPost.content} ${content}`,
        preferredIds: Array.from(new Set(preferredIds)),
        relations: state.relations,
      });

      const threadHistory = [...targetPost.replies, userReplyItem].slice(-8).map((r) => ({
        authorName:
          r.authorId === 'user'
            ? state.persona.displayName
            : r.authorId === 'npc'
              ? r.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[r.authorId]?.name ?? 'Trainee',
        content: r.content,
      }));

      const res = await apiReplyInThread({
        world: state.world,
        persona: state.persona,
        post: targetPost,
        postAuthorName:
          targetPost.authorId === 'user'
            ? state.persona.displayName
            : targetPost.authorId === 'npc'
              ? targetPost.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[targetPost.authorId]?.name ?? 'Trainee',
        threadHistory,
        userReply: content,
        candidates,
        relations: state.relations,
        simClock: buildSimulationClockPayload(
          state.dayNumber,
          state.timeOfDayHour ?? 9,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            state.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
      });

      const followUps = res.replies.map((r) => ({
        id: createId('reply'),
        authorId: r.authorId,
        npcAuthor: r.npcAuthor,
        content: r.content,
        createdAt: new Date().toISOString(),
        likes: r.likes,
        likedByUser: false,
      }));

      let replyChanges: ActivityLogChange[] = [];
      let replyDimChanges: ActivityLogItem['dimensionChanges'] = [];
      let replyTitleToasts: string[] = [];
      const replyMentionsRace = isRaceMentionText(content);
      setState((prev) => {
        const applied = applyRelationUpdates(
          prev.relations,
          res.replies.map((r) => ({
            ...r,
            interactionType:
              (r.affinityDelta ?? 0) < 0
                ? ('broken_promise' as const)
                : replyMentionsRace
                  ? ('race_victory' as const)
                  : ('casual_chat' as const),
            triggerMessage: content.slice(0, 120),
            currentDay: prev.dayNumber,
            titleProgressDelta: {
              replyCount: 1,
              ...(replyMentionsRace ? { raceInteractions: 1 } : {}),
            },
          }))
        );
        replyChanges = applied.changes;
        replyDimChanges = applied.dimensionChanges;
        replyTitleToasts = applied.unlockedTitleMessages;
        const fDelta = res.followerDelta ?? 0;
        const replyLikes = Math.max(1, res.userReplyLikes ?? 1);
        const replyNotifs = res.replies.map((r) => ({
          id: createId('notif'),
          type: 'reply' as const,
          actorId: r.authorId,
          npcAuthor: r.npcAuthor,
          text: `replied to you: "${r.content.slice(0, 60)}${r.content.length > 60 ? '…' : ''}"`,
          replyContent: r.content,
          dayNumber: prev.dayNumber,
          postId,
          createdAt: new Date().toISOString(),
          read: false,
        }));
        return {
          ...prev,
          posts: prev.posts.map((p) => {
            if (p.id !== postId) return p;
            const authorFollowers =
              p.authorId === 'user'
                ? prev.persona.followers ?? 10_000
                : p.authorId === 'npc'
                  ? 500_000
                  : getLiveFollowerCount(p.authorId, prev.umaFollowerCounts);
            const floorMetrics = computeScaledPostMetrics(authorFollowers, p.authorId === 'npc');
            const highestReplyLikes = Math.max(
              replyLikes,
              ...followUps.map((r) => r.likes || 0)
            );
            const targetLikes =
              p.likes < floorMetrics.likes || p.likes < highestReplyLikes * 2.2
                ? Math.max(p.likes, floorMetrics.likes, Math.round(highestReplyLikes * 2.8))
                : p.likes + Math.max(1, Math.round(Math.max(10, p.likes) * 0.015));
            const targetReposts = Math.max(
              p.reposts,
              Math.round(targetLikes * (0.09 + Math.random() * 0.05))
            );
            const targetViews = Math.max(
              p.views || 0,
              Math.round(targetLikes * 12)
            );
            return {
              ...p,
              likes: targetLikes,
              reposts: targetReposts,
              views: targetViews,
              replies: [
                ...p.replies.map((r) =>
                  r.id === userReplyItem.id ? { ...r, likes: replyLikes } : r
                ),
                ...followUps,
              ],
              totalReplies: Math.max(
                p.totalReplies || 0,
                p.replies.length + followUps.length
              ),
            };
          }),
          persona: applyPersonaStats(prev.persona, {
            followerDelta: fDelta,
            followerReason: res.followerReason,
            humorDelta: res.humorDelta,
            humorReason: res.humorReason,
            auraDelta: res.auraDelta,
            auraReason: res.auraReason,
          }),
          relations: applied.relations,
          activityLog:
            applied.changes.length > 0 ||
            applied.dimensionChanges.length > 0 ||
            fDelta !== 0 ||
            (res.humorDelta ?? 0) !== 0 ||
            (res.auraDelta ?? 0) !== 0
              ? prependActivityLog(prev.activityLog, {
                  kind: 'reply',
                  title: `Replied: "${content.slice(0, 44)}${content.length > 44 ? '…' : ''}"`,
                  promptText: targetPost.content,
                  userActionText: content,
                  featuredCharId:
                    res.replies.find((r) => CHARACTER_BY_ID[r.authorId])?.authorId ||
                    (targetPost.authorId !== 'user' && targetPost.authorId !== 'npc'
                      ? targetPost.authorId
                      : undefined),
                  summary: `Your reply drew ${formatCompactCount(replyLikes)} likes.`,
                  followerDelta: fDelta || undefined,
                  followerReason: res.followerReason,
                  humorDelta: res.humorDelta || undefined,
                  humorReason: res.humorReason,
                  auraDelta: res.auraDelta || undefined,
                  auraReason: res.auraReason,
                  dayNumber: prev.dayNumber,
                  changes: applied.changes,
                  dimensionChanges: applied.dimensionChanges,
                })
              : prev.activityLog,
          notifications: [
            ...makeFollowNotifs(applied.newFollowers, prev.relations, prev.dayNumber),
            ...replyNotifs,
            ...prev.notifications,
          ].slice(0, 50),
        };
      });

      pushOutcomePopup({
        followerDelta: res.followerDelta,
        followerReason: res.followerReason,
        humorDelta: res.humorDelta,
        humorReason: res.humorReason,
        auraDelta: res.auraDelta,
        auraReason: res.auraReason,
        changes: replyChanges,
        dimensionChanges: replyDimChanges,
      });
      if (replyTitleToasts.length > 0) {
        showToast(replyTitleToasts[0]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate thread reply.');
    } finally {
      setReplyingPostId(null);
    }
  };

  // Expand a post's comment section with 18-24 lively fan & Uma replies
  const handleExpandReplies = async (postId: string) => {
    const targetPost = state.posts.find((p) => p.id === postId);
    if (!targetPost || expandingPostId === postId) return;

    setExpandingPostId(postId);
    try {
      const preferredIds = [
        ...(targetPost.authorId !== 'user' && targetPost.authorId !== 'npc'
          ? [targetPost.authorId]
          : []),
        ...targetPost.replies
          .map((r) => r.authorId)
          .filter((id) => id !== 'user' && id !== 'npc'),
      ];
      const candidates = pickCandidateCharacters({
        count: 16,
        textHint: targetPost.content,
        preferredIds,
        relations: state.relations,
      });

      const existingReplies = targetPost.replies.slice(-10).map((r) => ({
        authorName:
          r.authorId === 'user'
            ? state.persona.displayName
            : r.authorId === 'npc'
              ? r.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[r.authorId]?.name ?? 'Trainee',
        content: r.content,
      }));

      const targetCount = targetPost.replies.length < 16 ? 20 : 12;
      const res = await apiExpandReplies({
        world: state.world,
        persona: state.persona,
        postAuthorId: targetPost.authorId,
        postAuthorName:
          targetPost.authorId === 'user'
            ? state.persona.displayName
            : targetPost.authorId === 'npc'
              ? targetPost.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[targetPost.authorId]?.name ?? 'Trainee',
        postContent: targetPost.content,
        postLikes: targetPost.likes,
        existingReplies,
        targetCount,
        candidates,
        relations: state.relations,
      });

      const now = Date.now();
      const extraReplies: ReplyItem[] = res.replies.map((r, i) => ({
        id: createId('reply'),
        authorId: r.authorId,
        npcAuthor: r.npcAuthor,
        content: r.content,
        createdAt: new Date(now - (res.replies.length - i) * 45_000).toISOString(),
        likes: r.likes,
        likedByUser: false,
      }));

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                replies: [...p.replies, ...extraReplies],
                totalReplies: Math.max(
                  p.totalReplies || 0,
                  p.replies.length + extraReplies.length
                ),
              }
            : p
        ),
      }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load comments.');
    } finally {
      setExpandingPostId((cur) => (cur === postId ? null : cur));
    }
  };

  // AI Generate Idea helper for Plans & Events
  const handleSuggestActivityIdea = async (charId: string) => {
    const ch = CHARACTER_BY_ID[charId];
    if (!ch) return null;
    try {
      return await apiSuggestIdea({
        mode: 'activity',
        world: state.world,
        persona: state.persona,
        characters: [ch],
        relations: state.relations,
        recentTitles: state.activities.slice(0, 12).map((a) => a.title),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate plan idea.');
      return null;
    }
  };

  const handleSuggestEventIdea = async (castIds: string[]) => {
    const cast = castIds
      .map((id) => CHARACTER_BY_ID[id])
      .filter((c): c is UmamusumeCharacter => Boolean(c));
    if (cast.length === 0) return null;
    try {
      return await apiSuggestIdea({
        mode: 'event',
        world: state.world,
        persona: state.persona,
        characters: cast,
        relations: state.relations,
        recentTitles: state.events.slice(0, 12).map((e) => e.title),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate event idea.');
      return null;
    }
  };

  // Trigger World Event wave
  const handleTriggerEvent = async (params: {
    title: string;
    description: string;
    tone: WorldEventItem['tone'];
    castIds?: string[];
  }) => {
    if (isTriggeringEvent) return;
    setErrorMsg(null);
    setIsTriggeringEvent(true);

    try {
      const candidates = pickCandidateCharacters({
        count: 18,
        textHint: `${params.title} ${params.description}`,
        preferredIds: params.castIds || [],
        relations: state.relations,
      });

      const res = await apiTriggerEvent({
        world: state.world,
        persona: state.persona,
        eventTitle: params.title,
        eventDescription: params.description,
        tone: params.tone,
        candidates,
        relations: state.relations,
        simClock: buildSimulationClockPayload(
          state.dayNumber,
          state.timeOfDayHour ?? 9,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            state.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
      });

      const now = Date.now();
      const eventPosts: PostItem[] = res.posts.map((p, idx) => ({
        id: createId('post'),
        authorId: p.authorId,
        npcAuthor: p.npcAuthor,
        content: p.content,
        imageUrl: p.imageUrl,
        imageCredit: p.imageCredit,
        imageSourceUrl: p.imageSourceUrl,
        createdAt: new Date(now - idx * 25_000).toISOString(),
        likes: p.likes,
        reposts: p.reposts,
        likedByUser: false,
        repostedByUser: false,
        bookmarkedByUser: false,
        hashtags: p.hashtags,
        eventTitle: params.title,
        totalReplies: computeInitialReplyCount(
          p.likes,
          CHARACTER_BY_ID[p.authorId]?.baseFollowers ?? 0
        ),
        replies: p.replies.map((r, rIdx) => ({
          id: createId('reply'),
          authorId: r.authorId,
          npcAuthor: r.npcAuthor,
          content: r.content,
          createdAt: new Date(now - idx * 25_000 + (rIdx + 1) * 4_000).toISOString(),
          likes: r.likes,
          likedByUser: false,
        })),
      }));

      const newEventItem: WorldEventItem = {
        id: createId('ev'),
        title: params.title,
        description: params.description,
        tone: params.tone,
        castIds: params.castIds,
        createdAt: new Date().toISOString(),
      };

      const leadEventPost = eventPosts[0];
      let triggerTitleToasts: string[] = [];
      const eventMentionsRace = isRaceMentionText(`${params.title} ${params.description}`);
      setState((prev) => {
        const innerEpoch = prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
        const eventGuard = prev.trainer
          ? canAdvanceTrainerDay(prev.trainer, prev.dayNumber, innerEpoch)
          : { allowed: true, medicalHoldCanDefer: false };
        const canAdvanceEventDay =
          eventGuard.allowed || Boolean(eventGuard.medicalHoldCanDefer);
        const nextEventDay = canAdvanceEventDay ? prev.dayNumber + 1 : prev.dayNumber;
        const nextTrainer =
          canAdvanceEventDay && prev.trainer
            ? advanceTrainerDay(prev.trainer, nextEventDay, {
                currentDay: prev.dayNumber,
                epochDateKey: innerEpoch,
                forceSkipMandatory: Boolean(eventGuard.medicalHoldCanDefer),
              })
            : prev.trainer;
        const castSet = Array.from(
          new Set(
            [
              ...(params.castIds || []),
              ...eventPosts.map((p) => p.authorId).filter((id) => id !== 'npc' && id !== 'user'),
            ]
          )
        );
        const applied = applyRelationUpdates(
          prev.relations,
          castSet.map((cid) => ({
            authorId: cid,
            affinityDelta: 0,
            titleProgressDelta: {
              eventCount: 1,
              ...(eventMentionsRace ? { raceInteractions: 1 } : {}),
            },
          }))
        );
        triggerTitleToasts = applied.unlockedTitleMessages;
        return {
        ...prev,
        world: { ...prev.world, activeEvent: params.title },
        posts: mergeAndRetainFeedPosts(
          eventPosts.map((p) => ({ ...p, dayPosted: nextEventDay, feedCategory: 'event' as const })),
          prev.posts
        ),
        events: [newEventItem, ...prev.events].slice(0, 20),
        relations: applied.relations,
        trends: [
          ...res.trends.map((t) => ({
            id: createId('trend'),
            tag: t.tag.startsWith('#') ? t.tag : `#${t.tag}`,
            category: t.category || 'Breaking Event',
            postCount: Math.floor(15000 + Math.random() * 45000),
            summary: t.summary,
          })),
          ...prev.trends,
        ].slice(0, 6),
        dayNumber: nextEventDay,
        trainer: nextTrainer,
        umaFollowerCounts: bumpUmaFollowerCounts(prev.umaFollowerCounts, {
          daysPassed: canAdvanceEventDay ? 1 : 0,
          featuredIds: params.castIds || [],
          viralBoostIds: params.castIds || [],
        }),
        totalActions: prev.totalActions + 1,
        notifications: [
          {
            id: createId('notif'),
            type: 'event' as const,
            actorId: leadEventPost?.authorId || 'gold-ship',
            npcAuthor: leadEventPost?.npcAuthor,
            text: `triggered event "${params.title}" — ${eventPosts.length} new posts on the timeline`,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...prev.notifications,
        ].slice(0, 50),
      };
      });

      setTagFilter(null);
      setActiveTab('feed');
      showToast(triggerTitleToasts[0] || `Event live: ${params.title}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to trigger event.');
    } finally {
      setIsTriggeringEvent(false);
    }
  };

  // Start an interactive live AI event scene with selected cast
  const handleStartInteractiveEvent = async (params: {
    title: string;
    description: string;
    tone: WorldEventItem['tone'];
    castIds: string[];
  }) => {
    if (isPlayingEvent) return;
    setErrorMsg(null);
    setIsPlayingEvent(true);

    const cast = params.castIds
      .map((id) => CHARACTER_BY_ID[id])
      .filter((c): c is UmamusumeCharacter => Boolean(c));
    if (cast.length === 0) {
      setIsPlayingEvent(false);
      return;
    }

    const eventId = createId('ev');
    try {
      const res = await apiInteractiveEventTurn({
        world: state.world,
        persona: state.persona,
        eventTitle: params.title,
        eventDescription: params.description,
        tone: params.tone,
        cast,
        relations: state.relations,
        history: [],
      });

      const now = new Date().toISOString();
      const turns: InteractiveEventTurn[] = [
        ...(res.narration
          ? [{ speaker: 'narrator' as const, text: res.narration, createdAt: now }]
          : []),
        ...res.dialogue.map((d) => ({
          speaker: 'char' as const,
          charId: d.charId,
          text: d.text,
          createdAt: now,
        })),
      ];

      const newEvent: WorldEventItem = {
        id: eventId,
        title: params.title,
        description: params.description,
        tone: params.tone,
        castIds: cast.map((c) => c.id),
        turns,
        suggestedActions: res.choices,
        active: true,
        createdAt: now,
      };

      const timelinePost: PostItem | null = res.timelinePost
        ? (() => {
            const pFollowers = getLiveFollowerCount(res.timelinePost!.charId, state.umaFollowerCounts);
            const metrics = computeScaledPostMetrics(pFollowers, false);
            return {
              id: createId('post'),
              authorId: res.timelinePost!.charId,
              content: res.timelinePost!.content,
              createdAt: now,
              dayPosted: state.dayNumber,
              likes: metrics.likes,
              reposts: metrics.reposts,
              views: metrics.views,
              totalReplies: computeInitialReplyCount(metrics.likes, pFollowers),
              likedByUser: false,
              repostedByUser: false,
              bookmarkedByUser: false,
              hashtags: extractHashtags(res.timelinePost!.content),
              eventTitle: params.title,
              replies: [],
            };
          })()
        : null;

      let startEventTitleToasts: string[] = [];
      setState((prev) => {
        const applied = applyRelationUpdates(
          prev.relations,
          res.updates.map((u) => ({
            authorId: u.charId,
            affinityDelta: u.affinityDelta,
            relationshipTag: u.relationshipTag,
            mood: u.mood,
            memory: u.memory,
            reason: u.reason,
            interactionType:
              (u.affinityDelta ?? 0) < 0 ? ('broken_promise' as const) : ('shared_recreation' as const),
            triggerMessage: params.title,
            currentDay: prev.dayNumber,
            titleProgressDelta: { eventCount: 1 },
          }))
        );
        startEventTitleToasts = applied.unlockedTitleMessages;
        const fDelta = res.followerDelta ?? 0;
        return {
          ...prev,
          world: { ...prev.world, activeEvent: params.title },
          events: [newEvent, ...prev.events].slice(0, 20),
          posts: timelinePost
            ? mergeAndRetainFeedPosts([{ ...timelinePost, feedCategory: 'event' as const }], prev.posts)
            : prev.posts,
          persona:
            fDelta !== 0
              ? applyPersonaStats(prev.persona, {
                  followerDelta: fDelta,
                  followerReason: res.followerReason,
                })
              : prev.persona,
          relations: applied.relations,
          activityLog:
            applied.changes.length > 0 || applied.dimensionChanges.length > 0 || fDelta !== 0
              ? prependActivityLog(prev.activityLog, {
                  kind: 'event',
                  title: params.title,
                  promptText: params.description || params.title,
                  featuredCharId: cast[0]?.id || applied.changes[0]?.charId,
                  summary: res.narration || `Event scene beat in "${params.title}".`,
                  followerDelta: fDelta || undefined,
                  followerReason: res.followerReason,
                  dayNumber: prev.dayNumber,
                  changes: applied.changes,
                  dimensionChanges: applied.dimensionChanges,
                })
              : prev.activityLog,
          totalActions: prev.totalActions + 1,
        };
      });
      showToast(startEventTitleToasts[0] || `Scene started: ${params.title}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start scene.');
    } finally {
      setIsPlayingEvent(false);
    }
  };

  const handleSendInteractiveEventAction = async (eventId: string, actionText: string) => {
    const target = state.events.find((e) => e.id === eventId);
    if (!target || isPlayingEvent) return;

    setErrorMsg(null);
    setIsPlayingEvent(true);
    const cast = (target.castIds || [])
      .map((id) => CHARACTER_BY_ID[id])
      .filter((c): c is UmamusumeCharacter => Boolean(c));

    const userTurn: InteractiveEventTurn = {
      speaker: 'user',
      text: actionText,
      createdAt: new Date().toISOString(),
    };

    const existingTurns = target.turns || [];
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId ? { ...e, turns: [...(e.turns || []), userTurn] } : e
      ),
      totalActions: prev.totalActions + 1,
    }));

    try {
      const history = [...existingTurns, userTurn].slice(-14).map((t) => ({
        speaker:
          t.speaker === 'user'
            ? state.persona.displayName
            : t.speaker === 'narrator'
              ? 'Scene'
              : CHARACTER_BY_ID[t.charId || '']?.name || 'Trainee',
        text: t.text,
      }));

      const res = await apiInteractiveEventTurn({
        world: state.world,
        persona: state.persona,
        eventTitle: target.title,
        eventDescription: target.description,
        tone: target.tone,
        cast,
        relations: state.relations,
        history,
        userAction: actionText,
      });

      const now = new Date().toISOString();
      const addedTurns: InteractiveEventTurn[] = [
        ...(res.narration
          ? [{ speaker: 'narrator' as const, text: res.narration, createdAt: now }]
          : []),
        ...res.dialogue.map((d) => ({
          speaker: 'char' as const,
          charId: d.charId,
          text: d.text,
          createdAt: now,
        })),
      ];

      const timelinePost: PostItem | null = res.timelinePost
        ? (() => {
            const pFollowers = getLiveFollowerCount(res.timelinePost!.charId, state.umaFollowerCounts);
            const metrics = computeScaledPostMetrics(pFollowers, false);
            return {
              id: createId('post'),
              authorId: res.timelinePost!.charId,
              content: res.timelinePost!.content,
              createdAt: now,
              dayPosted: state.dayNumber,
              likes: metrics.likes,
              reposts: metrics.reposts,
              views: metrics.views,
              totalReplies: computeInitialReplyCount(metrics.likes, pFollowers),
              likedByUser: false,
              repostedByUser: false,
              bookmarkedByUser: false,
              hashtags: extractHashtags(res.timelinePost!.content),
              eventTitle: target.title,
              replies: [],
            };
          })()
        : null;

      let eventChanges: ActivityLogChange[] = [];
      let eventDimChanges: ActivityLogItem['dimensionChanges'] = [];
      let eventTitleToasts: string[] = [];
      setState((prev) => {
        const applied = applyRelationUpdates(
          prev.relations,
          res.updates.map((u) => ({
            authorId: u.charId,
            affinityDelta: u.affinityDelta,
            relationshipTag: u.relationshipTag,
            mood: u.mood,
            memory: u.memory,
            reason: u.reason,
            interactionType:
              (u.affinityDelta ?? 0) < 0 ? ('broken_promise' as const) : ('shared_recreation' as const),
            triggerMessage: actionText.slice(0, 120),
            currentDay: prev.dayNumber,
            titleProgressDelta: { eventCount: 1 },
          }))
        );
        eventTitleToasts = applied.unlockedTitleMessages;
        eventChanges = applied.changes;
        eventDimChanges = applied.dimensionChanges;
        const fDelta = res.followerDelta ?? 0;
        const hDelta = res.humorDelta ?? 0;
        const aDelta = res.auraDelta ?? 0;
        const eventSummary =
          res.outcomeSummary || res.narration || `Event scene beat in "${target.title}".`;
        return {
          ...prev,
          events: prev.events.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  turns: [...(e.turns || []), ...addedTurns],
                  suggestedActions: res.choices,
                }
              : e
          ),
          posts: timelinePost
            ? mergeAndRetainFeedPosts([{ ...timelinePost, feedCategory: 'event' as const }], prev.posts)
            : prev.posts,
          persona:
            fDelta !== 0 || hDelta !== 0 || aDelta !== 0
              ? applyPersonaStats(prev.persona, {
                  followerDelta: fDelta,
                  followerReason: res.followerReason,
                  humorDelta: hDelta,
                  humorReason: res.humorReason,
                  auraDelta: aDelta,
                  auraReason: res.auraReason,
                })
              : prev.persona,
          relations: applied.relations,
          activityLog:
            applied.changes.length > 0 ||
            applied.dimensionChanges.length > 0 ||
            fDelta !== 0 ||
            hDelta !== 0 ||
            aDelta !== 0
              ? prependActivityLog(prev.activityLog, {
                  kind: 'event',
                  title: target.title,
                  promptText: target.description || target.title,
                  userActionText: actionText,
                  featuredCharId: target.castIds?.[0] || applied.changes[0]?.charId,
                  summary: eventSummary,
                  followerDelta: fDelta || undefined,
                  followerReason: res.followerReason,
                  humorDelta: hDelta || undefined,
                  humorReason: res.humorReason,
                  auraDelta: aDelta || undefined,
                  auraReason: res.auraReason,
                  dayNumber: prev.dayNumber,
                  changes: applied.changes,
                  dimensionChanges: applied.dimensionChanges,
                })
              : prev.activityLog,
        };
      });
      pushOutcomePopup({
        followerDelta: res.followerDelta,
        followerReason: res.followerReason,
        humorDelta: res.humorDelta,
        humorReason: res.humorReason,
        auraDelta: res.auraDelta,
        auraReason: res.auraReason,
        summary: res.outcomeSummary || res.narration?.slice(0, 140),
        changes: eventChanges,
        dimensionChanges: eventDimChanges,
      });
      if (eventTitleToasts.length > 0) {
        showToast(eventTitleToasts[0]);
      }
      if (timelinePost) {
        showToast('Scene rippled onto your timeline');
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) =>
          e.id === eventId ? { ...e, turns: existingTurns } : e
        ),
        totalActions: Math.max(0, prev.totalActions - 1),
      }));
      setErrorMsg(err instanceof Error ? err.message : 'Failed to continue scene.');
    } finally {
      setIsPlayingEvent(false);
    }
  };

  const handleCloseInteractiveEvent = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId ? { ...e, active: false, suggestedActions: [] } : e
      ),
    }));
    showToast('Scene wrapped up');
  };

  // Send 1-on-1 DM (supports multi-image uploads + clipboard paste + real Uma Safebooru photos)
  const handleSendDm = async (
    charId: string,
    text: string,
    imageUrl?: string,
    imageUrls?: string[],
    replyTo?: MessageReplyRef
  ) => {
    const character = CHARACTER_BY_ID[charId];
    if (!character || sendingDmCharId) return;
    const currentRel = state.relations[charId];
    if (currentRel?.blockedByCharacter) {
      setErrorMsg(`${character.name} has blocked your messages. Use Reconciliation to apologize or request mediation.`);
      return;
    }
    if (currentRel?.blockedByUser) {
      setErrorMsg(`You blocked ${character.name}. Unblock her first to send messages.`);
      return;
    }

    setErrorMsg(null);
    setSendingDmCharId(charId);

    const normalizedUrls =
      imageUrls && imageUrls.length > 0 ? imageUrls : imageUrl ? [imageUrl] : undefined;
    const userMsg: DirectMessage = {
      id: createId('dm'),
      senderId: 'user',
      text,
      imageUrl: normalizedUrls?.[0],
      imageUrls: normalizedUrls,
      ...(replyTo ? { replyTo } : {}),
      createdAt: new Date().toISOString(),
    };

    const existingMsgs = state.dms[charId] || [];
    const nextWithUserMsg: WorldState = {
      ...stateRef.current,
      dms: {
        ...stateRef.current.dms,
        [charId]: [...(stateRef.current.dms[charId] || []), userMsg],
      },
      autoTextState: recordUserDmActivityState(
        stateRef.current.autoTextState,
        charId,
        userMsg.createdAt
      ),
      totalActions: stateRef.current.totalActions + 1,
    };
    saveUnsavedDraft(authUser?.id, activeUniverseId, nextWithUserMsg);
    immediateSaveNeededRef.current = true;
    setState((prev) => ({
      ...prev,
      dms: {
        ...prev.dms,
        [charId]: [...(prev.dms[charId] || []), userMsg],
      },
      autoTextState: recordUserDmActivityState(
        prev.autoTextState,
        charId,
        userMsg.createdAt
      ),
      totalActions: prev.totalActions + 1,
    }));

    try {
      const recentTimeline = state.posts.slice(0, 5).map((p) => ({
        authorName:
          p.authorId === 'user'
            ? state.persona.displayName
            : CHARACTER_BY_ID[p.authorId]?.name ?? 'Trainee',
        content: p.content,
      }));

      const res = await apiSendDirectMessage({
        world: state.world,
        persona: state.persona,
        character,
        relation: state.relations[charId],
        messages: [...existingMsgs, userMsg],
        recentTimeline,
        userMessage: text,
        imageUrl: normalizedUrls?.[0],
        imageUrls: normalizedUrls,
        replyTo,
        simClock: buildSimulationClockPayload(
          state.dayNumber,
          state.timeOfDayHour ?? 9,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            state.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
        upcomingPlans: getUpcomingPlansForChar(charId, state),
        trainerContext: isTracenTrainerRole(state.persona.role)
          ? {
              reputation: state.trainer?.reputation ?? 0,
              isThisCharTrainee: Boolean(state.trainer?.trainees?.[charId]),
              traineeNames: Object.keys(state.trainer?.trainees || {}).map(
                (id) => CHARACTER_BY_ID[id]?.name || id
              ),
              recentNote: state.trainer?.trainees?.[charId]?.history?.[0]?.summary,
            }
          : undefined,
      });

      const groupId = createId('dmg');
      const bubbles = (
        res.replies && res.replies.length > 0 ? res.replies : [res.reply]
      ).filter(Boolean);
      const baseMs = Date.now();
      const hasActivePlanWithChar = state.activities.some(
        (a) => a.status === 'active' && a.charId === charId
      );
      const recentInviteMsgs = existingMsgs.slice(-10).filter((m) => m.suggestedActivity);
      const isDuplicateInvite = Boolean(
        res.suggestedActivity &&
          (hasActivePlanWithChar ||
            recentInviteMsgs.some(
              (m) =>
                m.suggestedActivity?.title.trim().toLowerCase() ===
                res.suggestedActivity?.title.trim().toLowerCase()
            ))
      );
      const safeSuggestedActivity =
        res.suggestedActivity && !isDuplicateInvite ? res.suggestedActivity : undefined;

      const replyMsgs: DirectMessage[] = bubbles.map((bubbleText, idx) => {
        const isLast = idx === bubbles.length - 1;
        return {
          id: createId('dm'),
          groupId,
          senderId: charId,
          text: bubbleText,
          createdAt: new Date(baseMs + idx * 1200).toISOString(),
          ...(isLast
            ? {
                mood: res.mood,
                delta: roundBond(res.affinityDelta ?? 0),
                deltaReason: res.reason || res.moodDetail,
                suggestedActivity: safeSuggestedActivity,
                ...(res.imageUrl
                  ? {
                      imageUrl: res.imageUrl,
                      imageCredit: res.imageCredit,
                      imageSourceUrl: res.imageSourceUrl,
                    }
                  : {}),
              }
            : {}),
        };
      });

      let dmChanges: ActivityLogChange[] = [];
      let dmDimChanges: ActivityLogItem['dimensionChanges'] = [];
      let dmTitleToasts: string[] = [];
      let dmRelationshipTransition: { fromLabel: string; toLabel: string } | undefined;
      const dmMentionsRace = isRaceMentionText(text);
      immediateSaveNeededRef.current = true;
      setState((prev) => {
        const applied = applyRelationUpdates(prev.relations, [
          {
            authorId: charId,
            affinityDelta: res.affinityDelta,
            relationshipTag: res.relationshipTag,
            mood: res.mood,
            memory: res.newMemory,
            reason: res.reason || res.moodDetail,
            followsUser: res.followsUser,
            currentlyFeeling: res.currentlyFeeling,
            knowsPrivateBio: res.learnedPrivateBio ? true : undefined,
            knowsCreator: res.revealedCreator ? true : undefined,
            impersonationStrikes: res.impersonationStrikes,
            boundaryStrikes: res.boundaryTriggered ? res.boundaryStrikes : undefined,
            deteriorationDelta: res.deteriorationDelta,
            blockedByCharacter: res.blockedByCharacter,
            blockedByCharacterReason: res.blockedByCharacterReason,
            interactionType: res.interactionType,
            triggerMessage: text.slice(0, 120),
            dimensionDeltas: res.boundaryTriggered ? res.dimensionPenalties : undefined,
            currentDay: prev.dayNumber,
            titleProgressDelta: {
              dmCount: 1,
              ...(dmMentionsRace ? { raceInteractions: 1 } : {}),
            },
          },
        ]);
        dmChanges = applied.changes;
        dmDimChanges = applied.dimensionChanges;
        dmTitleToasts = applied.unlockedTitleMessages;
        dmRelationshipTransition = applied.relationshipTransitions.find(
          (t) => t.charId === charId
        );
        const existingThreadWithAiReaction = res.userMessageReaction
          ? (prev.dms[charId] || []).map((m) =>
              m.id === userMsg.id
                ? {
                    ...m,
                    reactions: applyCharacterReaction(
                      m.reactions,
                      charId,
                      res.userMessageReaction!,
                      prev.relations[charId]?.nickname || character.name
                    ),
                  }
                : m
            )
          : prev.dms[charId] || [];

        const blockNoticeMsgs: DirectMessage[] = res.blockedByCharacter
          ? [
              {
                id: createId('dmsys'),
                senderId: 'user',
                text: `${character.name} blocked your messages (${res.blockedByCharacterReason || 'repeated boundary violations'}). Open Relationship Details or Reconciliation to make amends.`,
                createdAt: new Date(baseMs + bubbles.length * 1200 + 300).toISOString(),
                isSystemNotice: true,
                systemNoticeKind: 'block',
              },
            ]
          : [];

        const nextNotifs = [...prev.notifications];
        if (applied.newFollowers.length > 0) {
          nextNotifs.unshift(...makeFollowNotifs(applied.newFollowers, prev.relations, prev.dayNumber));
        }
        if (res.blockedByCharacter) {
          nextNotifs.unshift({
            id: createId('notif'),
            type: 'dm',
            actorId: charId,
            text: `blocked your messages (${res.blockedByCharacterReason || 'crossed boundaries'}).`,
            dayNumber: prev.dayNumber,
            createdAt: new Date().toISOString(),
            read: false,
          });
        }

        const nextState: WorldState = {
          ...prev,
          dms: {
            ...prev.dms,
            [charId]: [...existingThreadWithAiReaction, ...replyMsgs, ...blockNoticeMsgs],
          },
          relations: applied.relations,
          activityLog:
            applied.changes.length > 0 || applied.dimensionChanges.length > 0
              ? prependActivityLog(prev.activityLog, {
                  kind: 'dm',
                  title: `DM with ${character.name}`,
                  promptText: text,
                  userActionText: bubbles[0] ? `${character.name}: "${bubbles[0].slice(0, 120)}${bubbles[0].length > 120 ? '…' : ''}"` : undefined,
                  featuredCharId: charId,
                  summary: res.blockedByCharacter
                    ? `${character.name} blocked contact (${res.blockedByCharacterReason || 'boundary violations'}).`
                    : res.moodDetail || res.reason || `Exchanged messages with ${character.name}.`,
                  dayNumber: prev.dayNumber,
                  changes: applied.changes,
                  dimensionChanges: applied.dimensionChanges,
                })
              : prev.activityLog,
          notifications: nextNotifs.slice(0, 50),
        };
        saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
        return nextState;
      });
      // Wait for React commit + serialized server save confirmation
      await new Promise((r) => setTimeout(r, 30));
      await activeSaveChainRef.current;

      pushOutcomePopup({
        summary: res.reason || res.moodDetail,
        changes: dmChanges,
        dimensionChanges: dmDimChanges,
      });
      if (res.blockedByCharacter) {
        showToast(`${character.name} blocked your messages.`);
      } else if (res.isSpecialEasterEgg && res.revealedCreator) {
        showToast(
          'Special Easter Egg unlocked: Ikuno Dictus verified Developer-san & earned "The Creator\'s Not-So-Secret Favorite"!'
        );
      } else if (res.isSpecialEasterEgg && res.creatorStatus === 'fake_claim') {
        showToast(
          (res.fakeCreatorPenalty ?? 0) < 0
            ? `Ikuno Dictus saw right through that fake creator claim (${res.fakeCreatorPenalty}%)`
            : 'Ikuno Dictus saw right through that fake creator claim!'
        );
      } else if (res.revealedCreator) {
        showToast(`${character.name} recognized you as the verified UmaX creator!`);
      } else if (res.creatorStatus === 'fake_claim' && (res.fakeCreatorPenalty ?? 0) < 0) {
        showToast(`${character.name}: fake creator claim penalized (${res.fakeCreatorPenalty}%)`);
      } else if (dmRelationshipTransition) {
        showToast(`${character.name}: now ${dmRelationshipTransition.toLabel}`);
      } else if (dmTitleToasts.length > 0) {
        showToast(dmTitleToasts[0]);
      }
      if (
        dmTitleToasts.length > 0 &&
        (res.isSpecialEasterEgg || res.revealedCreator || dmRelationshipTransition)
      ) {
        // Ensure non-duplicate toast visibility when a title unlocks alongside another message
        window.setTimeout(() => showToast(dmTitleToasts[0]), 2200);
      }
    } catch (err) {
      // Even if the AI reply failed, flush the user's outgoing DM immediately to the server
      await new Promise((r) => setTimeout(r, 30));
      await activeSaveChainRef.current;
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send direct message.');
    } finally {
      setSendingDmCharId(null);
    }
  };

  // Multi-Uma Group Chats
  const handleCreateGroupChat = (name: string, memberIds: string[]) => {
    const cleanMembers = Array.from(
      new Set(memberIds.filter((id) => Boolean(CHARACTER_BY_ID[id])))
    ).slice(0, 5);
    if (cleanMembers.length < 2) return;
    const defaultName = cleanMembers
      .slice(0, 3)
      .map((id) => CHARACTER_BY_ID[id]?.name.split(' ')[0] ?? id)
      .join(', ');
    const newGroup: GroupChat = {
      id: createId('grp'),
      name: name.trim() || defaultName,
      memberIds: cleanMembers,
      messages: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      groupChats: [newGroup, ...(prev.groupChats || [])],
    }));
    setActiveDmCharId(null);
    setActiveGroupId(newGroup.id);
    setActiveTab('messages');
    showToast(`Created group "${newGroup.name}"`);
  };

  const handleSendGroupMessage = async (
    groupId: string,
    text: string,
    imageUrl?: string,
    imageUrls?: string[],
    replyTo?: MessageReplyRef
  ) => {
    const group = (state.groupChats || []).find((g) => g.id === groupId);
    if (!group || sendingGroupId) return;
    const members = group.memberIds
      .map((id) => CHARACTER_BY_ID[id])
      .filter((c): c is UmamusumeCharacter => Boolean(c));
    if (members.length < 2) return;

    setErrorMsg(null);
    setSendingGroupId(groupId);

    const normalizedUrls =
      imageUrls && imageUrls.length > 0 ? imageUrls : imageUrl ? [imageUrl] : undefined;
    const userMsg: GroupChatMessage = {
      id: createId('gmsg'),
      senderId: 'user',
      text,
      imageUrl: normalizedUrls?.[0],
      imageUrls: normalizedUrls,
      ...(replyTo ? { replyTo } : {}),
      createdAt: new Date().toISOString(),
    };

    const existingMsgs = group.messages || [];
    immediateSaveNeededRef.current = true;
    setState((prev) => ({
      ...prev,
      groupChats: (prev.groupChats || []).map((g) =>
        g.id === groupId ? { ...g, messages: [...g.messages, userMsg] } : g
      ),
      totalActions: prev.totalActions + 1,
    }));

    try {
      const historyForApi = [...existingMsgs, userMsg].slice(-80).map((m) => ({
        sender:
          m.senderId === 'user'
            ? state.persona.displayName
            : CHARACTER_BY_ID[m.senderId]?.name ?? m.senderId,
        text: m.text,
        createdAt: m.createdAt,
      }));

      const res = await apiSendGroupChatMessage({
        world: state.world,
        persona: state.persona,
        groupName: group.name,
        members,
        relations: state.relations,
        messages: historyForApi,
        userMessage: text,
        imageUrl: normalizedUrls?.[0],
        imageUrls: normalizedUrls,
        replyTo,
        simClock: buildSimulationClockPayload(
          state.dayNumber,
          state.timeOfDayHour ?? 9,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            state.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
      });

      const baseMs = Date.now();
      const rawReplies = (res.replies || []).filter(
        (r) => r.text && CHARACTER_BY_ID[r.charId]
      );
      const replyMsgs: GroupChatMessage[] = rawReplies.map((r, idx) => {
        const attachHere =
          res.attachment &&
          (res.attachment.charId === r.charId ||
            (!rawReplies.some((x) => x.charId === res.attachment?.charId) &&
              idx === rawReplies.length - 1));
        return {
          id: createId('gmsg'),
          senderId: r.charId,
          text: r.text,
          createdAt: new Date(baseMs + idx * 900).toISOString(),
          ...(attachHere && res.attachment
            ? {
                imageUrl: res.attachment.imageUrl,
                imageCredit: res.attachment.imageCredit,
                imageSourceUrl: res.attachment.imageSourceUrl,
              }
            : {}),
        };
      });

      const deltas: GroupChatDelta[] = (res.updates || [])
        .filter((u) => Boolean(CHARACTER_BY_ID[u.charId]))
        .map((u) => ({
          charId: u.charId,
          delta: roundBond(u.affinityDelta ?? 0),
          mood: u.mood,
          reason: u.reason,
        }));

      let grpChanges: ActivityLogChange[] = [];
      let grpDimChanges: ActivityLogItem['dimensionChanges'] = [];
      immediateSaveNeededRef.current = true;
      setState((prev) => {
        const applied = applyRelationUpdates(
          prev.relations,
          (res.updates || [])
            .filter((u) => Boolean(CHARACTER_BY_ID[u.charId]))
            .map((u) => ({
              authorId: u.charId,
              affinityDelta: u.affinityDelta,
              mood: u.mood,
              reason: u.reason,
              boundaryStrikes: u.boundaryStrikes,
              deteriorationDelta: u.deteriorationDelta,
              blockedByCharacter: u.blockedByCharacter,
              blockedByCharacterReason: u.blockedByCharacterReason,
              dimensionDeltas: u.dimensionPenalties,
              interactionType:
                u.interactionType ||
                ((u.affinityDelta ?? 0) < 0 ? ('divided_attention' as const) : ('casual_chat' as const)),
              triggerMessage: text.slice(0, 120),
              currentDay: prev.dayNumber,
              titleProgressDelta: { groupChatCount: 1 },
            }))
        );
        grpChanges = applied.changes;
        grpDimChanges = applied.dimensionChanges;
        const groupTitleToasts = applied.unlockedTitleMessages;
        if (groupTitleToasts.length > 0) {
          window.setTimeout(() => showToast(groupTitleToasts[0]), 0);
        }
        const newlyBlockedIds = (res.updates || [])
          .filter((u) => u.blockedByCharacter && !prev.relations[u.charId]?.blockedByCharacter)
          .map((u) => u.charId);
        const blockNotifs = newlyBlockedIds.map((cid) => ({
          id: createId('notif'),
          type: 'dm' as const,
          actorId: cid,
          text: `blocked your messages after group chat boundary violations.`,
          dayNumber: prev.dayNumber,
          createdAt: new Date().toISOString(),
          read: false,
        }));
        const nextState: WorldState = {
          ...prev,
          groupChats: (prev.groupChats || []).map((g) => {
            if (g.id !== groupId) return g;
            const msgsWithAiReactions =
              res.reactions && res.reactions.length > 0
                ? g.messages.map((m) => {
                    if (m.id !== userMsg.id) return m;
                    let reactions = m.reactions || [];
                    for (const rx of res.reactions!) {
                      const mc = CHARACTER_BY_ID[rx.charId];
                      if (!mc) continue;
                      reactions = applyCharacterReaction(
                        reactions,
                        rx.charId,
                        rx.emoji,
                        prev.relations[rx.charId]?.nickname || mc.name
                      );
                    }
                    return { ...m, reactions };
                  })
                : g.messages;
            return {
              ...g,
              messages: [...msgsWithAiReactions, ...replyMsgs],
              lastMoodSummary: res.moodSummary || g.lastMoodSummary,
              lastDeltas: deltas.length > 0 ? deltas : g.lastDeltas,
            };
          }),
          relations: applied.relations,
          notifications:
            blockNotifs.length > 0
              ? [...blockNotifs, ...prev.notifications].slice(0, 50)
              : prev.notifications,
          activityLog:
            applied.changes.length > 0 || applied.dimensionChanges.length > 0
              ? prependActivityLog(prev.activityLog, {
                  kind: 'dm',
                  title: `Group: ${group.name}`,
                  promptText: text,
                  featuredCharId: rawReplies[0]?.charId || group.memberIds[0],
                  summary: res.moodSummary || `Chatted in ${group.name}.`,
                  dayNumber: prev.dayNumber,
                  changes: applied.changes,
                  dimensionChanges: applied.dimensionChanges,
                })
              : prev.activityLog,
        };
        saveUnsavedDraft(authUser?.id, activeUniverseId, nextState);
        return nextState;
      });
      await new Promise((r) => setTimeout(r, 30));
      await activeSaveChainRef.current;

      pushOutcomePopup({
        summary: res.moodSummary,
        changes: grpChanges,
        dimensionChanges: grpDimChanges,
      });
    } catch (err) {
      await new Promise((r) => setTimeout(r, 30));
      await activeSaveChainRef.current;
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to send group chat message.'
      );
    } finally {
      setSendingGroupId(null);
    }
  };

  const handlePlanEventFromGroup = (memberIds: string[]) => {
    setEventPrefillCast(memberIds.slice(0, 4));
    setActiveTab('events');
  };

  const handleGenerateScenarios = async (
    excludeTitles: string[],
    count = 4
  ): Promise<QuickScenarioDef[]> => {
    try {
      const candidates = pickCandidateCharacters({
        count: 18,
        relations: state.relations,
      });
      const res = await apiGenerateScenarios({
        world: state.world,
        excludeTitles,
        candidates,
        relations: state.relations,
        count,
      });
      if (Array.isArray(res.scenarios) && res.scenarios.length > 0) {
        return res.scenarios.slice(0, count);
      }
      return pickRandomScenarios(excludeTitles, count);
    } catch {
      return pickRandomScenarios(excludeTitles, count);
    }
  };

  // Activities / 1-on-1 Plans (synchronous ref lock + silent pendingBondDelta until conclusion!)
  const runActivityTurnInternal = async (
    activity: ActivityPlan,
    userInput?: string,
    shouldConclude?: boolean
  ) => {
    const character = CHARACTER_BY_ID[activity.charId];
    if (!character || activityLockRef.current || activity.status === 'completed') return;
    activityLockRef.current = true;

    setErrorMsg(null);
    setBusyActivityId(activity.id);

    const existingTurns = activity.turns || [];
    const turnsWithUser: ActivityTurn[] = userInput
      ? [
          ...existingTurns,
          { speaker: 'user', text: userInput, createdAt: new Date().toISOString() },
        ]
      : existingTurns;
    const startedStamp = activity.startedAt || new Date().toISOString();

    if (userInput || !activity.startedAt) {
      immediateSaveNeededRef.current = true;
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === activity.id
            ? { ...a, status: 'active', startedAt: startedStamp, turns: turnsWithUser }
            : a
        ),
        totalActions: userInput ? prev.totalActions + 1 : prev.totalActions,
      }));
    }

    try {
      const history = turnsWithUser.slice(-14).map((t) => ({
        speaker:
          t.speaker === 'user'
            ? state.persona.displayName
            : t.speaker === 'narrator'
              ? 'Scene'
              : character.name,
        text: t.text,
      }));

      const res = await apiActivityTurn({
        world: state.world,
        persona: state.persona,
        character,
        relation: state.relations[character.id],
        activity: {
          title: activity.title,
          location: activity.location,
          vibe: activity.vibe,
        },
        history,
        userInput,
        shouldConclude,
        simClock: buildSimulationClockPayload(
          state.dayNumber,
          state.timeOfDayHour ?? 9,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
      });

      const now = new Date().toISOString();
      const addedTurns: ActivityTurn[] = [
        ...(res.narration ? [{ speaker: 'narrator' as const, text: res.narration, createdAt: now }] : []),
        ...(res.reply ? [{ speaker: 'char' as const, text: res.reply, createdAt: now }] : []),
      ];

      const captionPost: PostItem | null =
        shouldConclude && res.postCaption
          ? (() => {
              const pFollowers = getLiveFollowerCount(character.id, state.umaFollowerCounts);
              const metrics = computeScaledPostMetrics(pFollowers, false);
              return {
                id: createId('post'),
                authorId: character.id,
                content: res.postCaption,
                createdAt: now,
                dayPosted: state.dayNumber,
                likes: metrics.likes,
                reposts: metrics.reposts,
                views: metrics.views,
                totalReplies: computeInitialReplyCount(metrics.likes, pFollowers),
                likedByUser: false,
                repostedByUser: false,
                bookmarkedByUser: false,
                hashtags: extractHashtags(res.postCaption),
                replies: [],
              };
            })()
          : null;

      let finalAwardedDelta = 0;
      let activityDimChanges: ActivityLogItem['dimensionChanges'] = [];
      let activityTitleToasts: string[] = [];
      let activityRelTransition: { fromLabel: string; toLabel: string } | undefined;
      immediateSaveNeededRef.current = true;
      setState((prev) => {
        const currentPlan = prev.activities.find((a) => a.id === activity.id);
        const startAff =
          typeof currentPlan?.startingAffinity === 'number'
            ? roundBond(currentPlan.startingAffinity)
            : roundBond(prev.relations[character.id]?.affinity ?? 0);
        const prevPending = currentPlan?.pendingBondDelta ?? 0;
        const turnDelta = roundBond(res.affinityDelta ?? 0);

        if (!shouldConclude) {
          // If a boundary violation happened mid-plan, apply penalty IMMEDIATELY to this
          // character ONLY (never silently deferred or forgiven!).
          if (res.boundaryTriggered) {
            const penaltyApplied = applyRelationUpdates(prev.relations, [
              {
                authorId: character.id,
                affinityDelta: turnDelta,
                mood: res.mood,
                reason: res.reason || 'Personal boundary crossed during outing.',
                currentlyFeeling: res.reason || 'Uncomfortable after a boundary violation.',
                memory: res.memory,
                boundaryStrikes: res.boundaryStrikes,
                deteriorationDelta: res.deteriorationDelta,
                blockedByCharacter: res.blockedByCharacter,
                blockedByCharacterReason: res.blockedByCharacterReason,
                interactionType: res.interactionType,
                triggerMessage: userInput ? userInput.slice(0, 120) : activity.title,
                dimensionDeltas: res.dimensionPenalties,
                currentDay: prev.dayNumber,
              },
            ]);
            const endEarly = res.boundarySeverity === 'severe' || Boolean(res.blockedByCharacter);
            const newAffinity = roundBond(penaltyApplied.relations[character.id]?.affinity ?? 0);
            const blockDmMsgs: DirectMessage[] =
              res.blockedByCharacter
                ? [
                    ...(res.blockMessage
                      ? [
                          {
                            id: createId('dm-blk'),
                            senderId: character.id,
                            text: res.blockMessage,
                            createdAt: now,
                            mood: res.mood || 'Uncomfortable',
                          } as DirectMessage,
                        ]
                      : []),
                    {
                      id: createId('dmsys'),
                      senderId: 'user',
                      text: `${character.name} ended the outing and blocked your messages (${res.blockedByCharacterReason || 'boundary violations'}).`,
                      createdAt: new Date(Date.now() + 200).toISOString(),
                      isSystemNotice: true,
                      systemNoticeKind: 'block',
                    },
                  ]
                : [];
            return {
              ...prev,
              activities: dedupeActivities(
                prev.activities.map((a) =>
                  a.id !== activity.id
                    ? a
                    : {
                        ...a,
                        status: endEarly ? 'completed' : 'active',
                        turns: [...(a.turns || []), ...addedTurns],
                        suggestedChoices: endEarly ? [] : res.choices,
                        outcomeSummary: res.outcomeSummary || a.outcomeSummary,
                        startingAffinity: startAff,
                        ...(endEarly
                          ? {
                              endingAffinity: newAffinity,
                              bondDelta: roundBond(newAffinity - startAff),
                              pendingBondDelta: 0,
                              completedAt: now,
                            }
                          : { pendingBondDelta: prevPending }),
                      }
                )
              ),
              dms: blockDmMsgs.length > 0
                ? {
                    ...prev.dms,
                    [character.id]: [...(prev.dms[character.id] || []), ...blockDmMsgs],
                  }
                : prev.dms,
              notifications: res.blockedByCharacter
                ? [
                    {
                      id: createId('notif'),
                      type: 'activity' as const,
                      actorId: character.id,
                      text: `ended "${activity.title}" and blocked your messages (${res.blockedByCharacterReason || 'boundary violations'}).`,
                      dayNumber: prev.dayNumber,
                      createdAt: now,
                      read: false,
                    },
                    ...prev.notifications,
                  ].slice(0, 50)
                : prev.notifications,
              relations: penaltyApplied.relations,
            };
          }

          // Accumulate silently during intermediate normal turns — NO bond awarded mid-plan!
          const nextPending = roundBond(Math.max(-7, Math.min(7, prevPending + turnDelta)));
          const softRel = applyRelationUpdates(prev.relations, [
            {
              authorId: character.id,
              affinityDelta: 0,
              mood: res.mood,
              currentlyFeeling: res.reason || res.outcomeSummary,
              interactionType: res.interactionType,
              triggerMessage: userInput ? userInput.slice(0, 120) : activity.title,
              currentDay: prev.dayNumber,
            },
          ]);
          return {
            ...prev,
            activities: dedupeActivities(
              prev.activities.map((a) =>
                a.id !== activity.id
                  ? a
                  : {
                      ...a,
                      status: 'active',
                      turns: [...(a.turns || []), ...addedTurns],
                      suggestedChoices: res.choices,
                      outcomeSummary: res.outcomeSummary || a.outcomeSummary,
                      startingAffinity: startAff,
                      pendingBondDelta: nextPending,
                    }
              )
            ),
            relations: softRel.relations,
          };
        }

        // Award accumulated bond EXACTLY ONCE when the outing finishes!
        finalAwardedDelta = res.boundaryTriggered
          ? turnDelta
          : roundBond(Math.max(-7, Math.min(7, prevPending + turnDelta)));
        const applied = applyRelationUpdates(prev.relations, [
          {
            authorId: character.id,
            affinityDelta: finalAwardedDelta,
            relationshipTag: res.relationshipTag,
            mood: res.mood,
            memory: res.memory,
            reason: res.reason || res.outcomeSummary,
            boundaryStrikes: res.boundaryTriggered ? res.boundaryStrikes : undefined,
            deteriorationDelta: res.deteriorationDelta,
            blockedByCharacter: res.blockedByCharacter,
            blockedByCharacterReason: res.blockedByCharacterReason,
            interactionType: res.interactionType,
            triggerMessage: userInput ? userInput.slice(0, 120) : activity.title,
            dimensionDeltas: res.boundaryTriggered ? res.dimensionPenalties : undefined,
            currentDay: prev.dayNumber,
            titleProgressDelta: { activityCount: 1 },
          },
        ]);
        activityDimChanges = applied.dimensionChanges;
        activityTitleToasts = applied.unlockedTitleMessages;
        activityRelTransition = applied.relationshipTransitions.find(
          (t) => t.charId === character.id
        );
        const newAffinity = roundBond(applied.relations[character.id]?.affinity ?? 0);
        const concludeBlockMsgs: DirectMessage[] = res.blockedByCharacter
          ? [
              ...(res.blockMessage
                ? [
                    {
                      id: createId('dm-blk'),
                      senderId: character.id,
                      text: res.blockMessage,
                      createdAt: now,
                      mood: res.mood || 'Uncomfortable',
                    } as DirectMessage,
                  ]
                : []),
              {
                id: createId('dmsys'),
                senderId: 'user',
                text: `${character.name} ended the outing and blocked your messages (${res.blockedByCharacterReason || 'boundary violations'}).`,
                createdAt: new Date(Date.now() + 200).toISOString(),
                isSystemNotice: true,
                systemNoticeKind: 'block',
              },
            ]
          : [];

        const hDelta = res.humorDelta ?? 0;
        const aDelta = res.auraDelta ?? 0;
        return {
          ...prev,
          activities: dedupeActivities(
            prev.activities.map((a) =>
              a.id !== activity.id
                ? a
                : {
                    ...a,
                    status: 'completed',
                    turns: [...(a.turns || []), ...addedTurns],
                    suggestedChoices: [],
                    outcomeSummary: res.outcomeSummary || a.outcomeSummary,
                    relationshipShift: activityRelTransition?.toLabel || a.relationshipShift,
                    startingAffinity: startAff,
                    endingAffinity: newAffinity,
                    bondDelta: roundBond(newAffinity - startAff),
                    pendingBondDelta: 0,
                    completedAt: now,
                  }
            )
          ),
          dms:
            concludeBlockMsgs.length > 0
              ? {
                  ...prev.dms,
                  [character.id]: [...(prev.dms[character.id] || []), ...concludeBlockMsgs],
                }
              : prev.dms,
          posts: captionPost
            ? mergeAndRetainFeedPosts([captionPost], prev.posts)
            : prev.posts,
          persona:
            hDelta !== 0 || aDelta !== 0
              ? applyPersonaStats(prev.persona, {
                  humorDelta: hDelta,
                  humorReason: res.humorReason,
                  auraDelta: aDelta,
                  auraReason: res.auraReason,
                })
              : prev.persona,
          relations: applied.relations,
          activityLog: prependActivityLog(prev.activityLog, {
            kind: 'plan',
            title: activity.title,
            promptText: `${activity.title} · ${activity.location} (${activity.vibe})`,
            userActionText: userInput,
            featuredCharId: character.id,
            summary: res.outcomeSummary || `Spent time with ${character.name} at ${activity.location}.`,
            humorDelta: hDelta || undefined,
            humorReason: res.humorReason,
            auraDelta: aDelta || undefined,
            auraReason: res.auraReason,
            dayNumber: prev.dayNumber,
            changes: applied.changes,
            dimensionChanges: applied.dimensionChanges,
          }),
          notifications: [
            {
              id: createId('notif'),
              type: 'activity' as const,
              actorId: character.id,
              text: res.blockedByCharacter
                ? `ended "${activity.title}" and blocked your messages (${res.blockedByCharacterReason || 'boundary violations'}).`
                : `wrapped up "${activity.title}" with you${activityRelTransition ? ` (${activityRelTransition.toLabel})` : ''}`,
              dayNumber: prev.dayNumber,
              createdAt: now,
              read: false,
            },
            ...prev.notifications,
          ].slice(0, 50),
        };
      });

      if (shouldConclude) {
        pushOutcomePopup({
          humorDelta: res.humorDelta,
          humorReason: res.humorReason,
          auraDelta: res.auraDelta,
          auraReason: res.auraReason,
          summary: res.outcomeSummary || res.reason,
          changes: [
            {
              charId: character.id,
              delta: finalAwardedDelta,
              reason: res.reason,
              ...(activityRelTransition ? { statusLabel: activityRelTransition.toLabel } : {}),
            },
          ],
          dimensionChanges: activityDimChanges,
        });
        showToast(
          res.blockedByCharacter
            ? `${character.name} blocked your messages.`
            : activityTitleToasts[0] ||
                (activityRelTransition
                  ? `${character.name}: now ${activityRelTransition.toLabel}`
                  : `Completed "${activity.title}"`)
        );

        // Automatically seed natural starter comments on the Plan post in the background
        // so posts by popular Umamusume never sit at 0 visible comments.
        if (captionPost) {
          void (async () => {
            try {
              const starterCandidates = pickCandidateCharacters({
                count: 10,
                textHint: captionPost.content,
                preferredIds: [character.id],
                relations: stateRef.current.relations,
              });
              const expRes = await apiExpandReplies({
                world: stateRef.current.world,
                persona: stateRef.current.persona,
                postAuthorId: character.id,
                postAuthorName: character.name,
                postContent: captionPost.content,
                postLikes: captionPost.likes,
                existingReplies: [],
                targetCount: 5,
                candidates: starterCandidates,
                relations: stateRef.current.relations,
              });
              const baseTs = Date.now();
              const seededReplies: ReplyItem[] = (expRes.replies || []).map((r, i) => ({
                id: createId('reply'),
                authorId: r.authorId,
                npcAuthor: r.npcAuthor,
                content: r.content,
                createdAt: new Date(baseTs - (expRes.replies.length - i) * 35_000).toISOString(),
                likes: r.likes,
                likedByUser: false,
              }));
              if (seededReplies.length === 0) return;
              setState((prev) => ({
                ...prev,
                posts: prev.posts.map((p) =>
                  p.id !== captionPost.id
                    ? p
                    : {
                        ...p,
                        replies: [...seededReplies, ...p.replies],
                        totalReplies: Math.max(
                          p.totalReplies || 0,
                          p.replies.length + seededReplies.length
                        ),
                      }
                ),
              }));
            } catch {
              // Non-fatal background enrichment
            }
          })();
        }

        // Send a personalized in-character follow-up DM after completing a Plan (only if not blocked!)
        if (!res.blockedByCharacter && !isContactBlocked(stateRef.current.relations[character.id])) {
          void (async () => {
            let followUpText = buildCharacterEventDmFallback(character.id, 'plan-completed', {
              planTitle: activity.title,
            });
            try {
              const evRes = await apiTrainerEventDm({
                persona: state.persona,
                character,
                relation: state.relations[character.id],
                eventKind: 'plan-completed',
                eventSummary: `Completed Plan "${activity.title}" at ${activity.location}. ${res.outcomeSummary || ''}`,
                context: { planTitle: activity.title },
                isTrainee: Boolean(state.trainer?.trainees?.[character.id]),
                reputation: state.trainer?.reputation ?? 10,
              });
              if (evRes?.skipped) return;
              if (evRes?.reply?.trim()) followUpText = evRes.reply.trim();
            } catch {
              // Keep personalized local fallback
            }
            const dmNow = new Date().toISOString();
            setState((prev) => {
              const prevRel = prev.relations[character.id];
              if (isContactBlocked(prevRel)) return prev;
              const evolved = prevRel
                ? evolveRelationshipLabelAfterMilestone({
                    relation: prevRel,
                    isTrainee: Boolean(prev.trainer?.trainees?.[character.id]),
                    milestoneKind: 'activity',
                    recentMessages: prev.dms[character.id] || [],
                  })
                : null;
              return {
                ...prev,
                dms: {
                  ...prev.dms,
                  [character.id]: [
                    ...(prev.dms[character.id] || []),
                    {
                      id: createId('dm-plan'),
                      senderId: character.id,
                      text: followUpText,
                      createdAt: dmNow,
                      mood: res.mood || prevRel?.mood,
                    },
                  ],
                },
                relations:
                  prevRel && evolved?.changed
                    ? {
                        ...prev.relations,
                        [character.id]: {
                          ...prevRel,
                          statusLabel: evolved.nextLabel,
                          lastReason: evolved.reason || prevRel.lastReason,
                        },
                      }
                    : prev.relations,
              };
            });
          })();
        }
      }
    } catch (err) {
      if (userInput) {
        setState((prev) => ({
          ...prev,
          activities: prev.activities.map((a) =>
            a.id === activity.id ? { ...a, turns: existingTurns } : a
          ),
          totalActions: Math.max(0, prev.totalActions - 1),
        }));
      }
      setErrorMsg(err instanceof Error ? err.message : 'Failed to run activity turn.');
    } finally {
      activityLockRef.current = false;
      setBusyActivityId(null);
    }
  };

  const handleCreateActivity = async (params: {
    charId: string;
    title: string;
    location: string;
    vibe: ActivityVibe;
    startNow?: boolean;
    scheduledDay?: number;
    scheduledDateKey?: string;
    scheduledPeriod?: SimulationPeriod;
  }) => {
    if (activityLockRef.current || busyActivityId) return;
    if (isContactBlocked(state.relations[params.charId])) {
      const chName = CHARACTER_BY_ID[params.charId]?.name || 'This character';
      showToast(`${chName} cannot start a plan while contact is blocked.`);
      return;
    }
    const startAffinity = state.relations[params.charId]?.affinity ?? 0;
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const defaultDay = state.dayNumber;
    const resolvedDay = params.scheduledDay ?? defaultDay;
    const resolvedDateKey =
      params.scheduledDateKey || dayNumberToSimDate(resolvedDay, epoch).dateKey;
    const resolvedPeriod =
      params.scheduledPeriod || getSimulationPeriodFromHour(state.timeOfDayHour ?? 9);
    const shouldStart = Boolean(params.startNow);

    const newPlan: ActivityPlan = {
      id: createId('act'),
      charId: params.charId,
      title: params.title,
      location: params.location,
      vibe: params.vibe,
      status: shouldStart ? 'active' : 'planned',
      turns: [],
      startingAffinity: startAffinity,
      endingAffinity: startAffinity,
      bondDelta: 0,
      pendingBondDelta: 0,
      createdAt: new Date().toISOString(),
      startedAt: shouldStart ? new Date().toISOString() : undefined,
      scheduledDay: resolvedDay,
      scheduledDateKey: resolvedDateKey,
      scheduledPeriod: resolvedPeriod,
    };
    immediateSaveNeededRef.current = true;
    setState((prev) => ({
      ...prev,
      activities: dedupeActivities([newPlan, ...prev.activities]).slice(0, 40),
    }));
    if (shouldStart) {
      setResumeActivityId(newPlan.id);
      await runActivityTurnInternal(newPlan);
    } else {
      const simLabel = dayNumberToSimDate(resolvedDay, epoch).formattedMonthDay;
      showToast(`Scheduled "${params.title}" for ${simLabel} · ${PERIOD_LABELS[resolvedPeriod]}`);
    }
  };

  const handleStartActivity = async (activityId: string) => {
    const target = state.activities.find((a) => a.id === activityId);
    if (!target || target.status === 'completed' || busyActivityId || activityLockRef.current) return;
    await runActivityTurnInternal(target);
  };

  const addComposerImageFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setComposerImageError(null);
    const remaining = MAX_POST_IMAGES - composerImages.length;
    if (remaining <= 0) {
      setComposerImageError(`Maximum ${MAX_POST_IMAGES} images per post.`);
      return;
    }
    const slice = files.slice(0, remaining);
    if (files.length > remaining) {
      setComposerImageError(`Only up to ${MAX_POST_IMAGES} images can be attached per post.`);
    }
    setComposerUploading(true);
    try {
      const next: PreparedAttachment[] = [];
      for (const file of slice) {
        const dataUrl = await compressImageFileToDataUrl(file, 1080);
        let finalUrl = dataUrl;
        try {
          const uploaded = await apiUploadImage(dataUrl, 'post');
          if (uploaded?.url) finalUrl = uploaded.url;
        } catch (uploadErr) {
          const msg = uploadErr instanceof Error ? uploadErr.message : 'Upload failed.';
          setComposerImageError(msg);
          continue;
        }
        next.push({
          id: createAttachmentId(),
          url: finalUrl,
          name: file.name || 'pasted-image',
        });
      }
      if (next.length > 0) {
        setComposerImages((prev) => [...prev, ...next].slice(0, MAX_POST_IMAGES));
        setShowComposerImageUrl(false);
      }
    } catch (err) {
      setComposerImageError(
        err instanceof Error ? err.message : 'Could not attach image. Try another photo.'
      );
    } finally {
      setComposerUploading(false);
    }
  };

  const handleComposerPaste = (e: React.ClipboardEvent) => {
    if (e.defaultPrevented) return;
    const pasted = extractClipboardImageFiles(e);
    if (pasted.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      void addComposerImageFiles(pasted);
    }
  };

  const handleComposerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;
    await addComposerImageFiles(files);
  };

  const handleAttachComposerImageUrl = async () => {
    const url = composerImageUrlInput.trim();
    if (!url.startsWith('https://') && !url.startsWith('http://')) {
      setComposerImageError('Please enter a valid http(s) image URL.');
      return;
    }
    if (composerImages.length >= MAX_POST_IMAGES) {
      setComposerImageError(`Maximum ${MAX_POST_IMAGES} images per post.`);
      return;
    }
    const fp = await computeStringFingerprint(url);
    setComposerImageError(null);
    setComposerImages((prev) =>
      [...prev, { id: createAttachmentId(), url, fingerprint: fp, name: url }].slice(
        0,
        MAX_POST_IMAGES
      )
    );
    setComposerImageUrlInput('');
    setShowComposerImageUrl(false);
  };

  const handleSkipTime = async (
    mode: '6h' | 'day' | 'event' | 'afternoon' | 'night' | 'next-morning'
  ) => {
    setShowSkipMenu(false);
    const currentDay = state.dayNumber;
    const currentHour = state.timeOfDayHour ?? 9;
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const currentTrainer = ensureTrainerState(state);

    // Phase 4: Direct future-only time-period navigation
    if (mode === 'afternoon' || mode === 'night' || mode === 'next-morning') {
      const valid = getValidSkipPeriodOptions(currentDay, currentHour, epoch);
      const target = valid.find((opt) => opt.mode === mode);
      if (!target) return;
      if (target.crossedDay) {
        const guard = canAdvanceTrainerDay(currentTrainer, currentDay, epoch);
        if (!guard.allowed && !guard.medicalHoldCanDefer) {
          setTrainerStatusBanner(
            guard.reason ||
              'Cannot advance day while a mandatory career race is scheduled today.'
          );
          showToast('Mandatory race due today!');
          return;
        }
      }
      setState((prev) => {
        const innerEpoch = prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
        const innerGuard =
          target.crossedDay && prev.trainer
            ? canAdvanceTrainerDay(prev.trainer, prev.dayNumber, innerEpoch)
            : { allowed: true, medicalHoldCanDefer: false };
        if (target.crossedDay && !innerGuard.allowed && !innerGuard.medicalHoldCanDefer) {
          return prev;
        }
        const feedSync = syncFeedForDayTransition(prev, {
          fromDay: prev.dayNumber,
          toDay: target.targetDayNumber,
          periodLabel: PERIOD_LABELS[target.targetPeriod],
        });
        const nextTrainer =
          target.crossedDay && prev.trainer
            ? advanceTrainerDay(prev.trainer, target.targetDayNumber, {
                currentDay: prev.dayNumber,
                epochDateKey: innerEpoch,
                forceSkipMandatory: Boolean(innerGuard.medicalHoldCanDefer),
              })
            : prev.trainer;
        return {
          ...prev,
          dayNumber: target.targetDayNumber,
          timeOfDayHour: target.targetHour,
          postsTowardNextDay: target.crossedDay ? 0 : prev.postsTowardNextDay ?? 0,
          umaFollowerCounts: target.crossedDay
            ? bumpUmaFollowerCounts(prev.umaFollowerCounts, { daysPassed: 1 })
            : prev.umaFollowerCounts,
          posts: feedSync.posts,
          trends: feedSync.trends,
          feedLifecycle: feedSync.feedLifecycle,
          trainer: nextTrainer,
        };
      });
      showToast(formatSimulationClock(target.targetDayNumber, target.targetHour, epoch));
      checkScheduledPlanReminders(target.targetDayNumber, target.targetHour);
      if (Math.random() < (target.crossedDay ? 0.45 : 0.25)) {
        void handleTriggerProactiveDm(
          target.crossedDay
            ? 'morning check-in on a brand new day at Tracen'
            : `checking in during ${PERIOD_LABELS[target.targetPeriod].toLowerCase()}`
        );
      }
      return;
    }

    if (mode === '6h') {
      const next = advanceClock(currentDay, currentHour, 6);
      if (next.crossedDay) {
        const guard = canAdvanceTrainerDay(currentTrainer, currentDay, epoch);
        if (!guard.allowed && !guard.medicalHoldCanDefer) {
          setTrainerStatusBanner(
            guard.reason ||
              'Cannot advance day while a mandatory career race is scheduled today.'
          );
          showToast('Mandatory race due today!');
          return;
        }
      }
      setState((prev) => {
        const innerEpoch = prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
        const innerGuard =
          next.crossedDay && prev.trainer
            ? canAdvanceTrainerDay(prev.trainer, prev.dayNumber, innerEpoch)
            : { allowed: true, medicalHoldCanDefer: false };
        if (next.crossedDay && !innerGuard.allowed && !innerGuard.medicalHoldCanDefer) {
          return prev;
        }
        const feedSync = syncFeedForDayTransition(prev, {
          fromDay: prev.dayNumber,
          toDay: next.dayNumber,
          periodLabel: getTimeOfDayLabel(next.timeOfDayHour),
        });
        const nextTrainer =
          next.crossedDay && prev.trainer
            ? advanceTrainerDay(prev.trainer, next.dayNumber, {
                currentDay: prev.dayNumber,
                epochDateKey: innerEpoch,
                forceSkipMandatory: Boolean(innerGuard.medicalHoldCanDefer),
              })
            : prev.trainer;
        return {
          ...prev,
          dayNumber: next.dayNumber,
          timeOfDayHour: next.timeOfDayHour,
          postsTowardNextDay: next.crossedDay ? 0 : prev.postsTowardNextDay ?? 0,
          umaFollowerCounts: next.crossedDay
            ? bumpUmaFollowerCounts(prev.umaFollowerCounts, { daysPassed: 1 })
            : prev.umaFollowerCounts,
          posts: feedSync.posts,
          trends: feedSync.trends,
          feedLifecycle: feedSync.feedLifecycle,
          trainer: nextTrainer,
        };
      });
      showToast(formatSimulationClock(next.dayNumber, next.timeOfDayHour, epoch));
      checkScheduledPlanReminders(next.dayNumber, next.timeOfDayHour);
      if (Math.random() < 0.25) {
        void handleTriggerProactiveDm('several hours passed and she wants to check in on you');
      }
      return;
    }

    const guard = canAdvanceTrainerDay(currentTrainer, currentDay, epoch);
    if (!guard.allowed && !guard.medicalHoldCanDefer) {
      setTrainerStatusBanner(
        guard.reason ||
          'Cannot advance day while a mandatory career race is scheduled today.'
      );
      showToast('Mandatory race due today!');
      return;
    }

    const nextDay = currentDay + 1;
    setState((prev) => {
      const innerEpoch = prev.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
      const innerGuard = prev.trainer
        ? canAdvanceTrainerDay(prev.trainer, prev.dayNumber, innerEpoch)
        : { allowed: true, medicalHoldCanDefer: false };
      if (!innerGuard.allowed && !innerGuard.medicalHoldCanDefer) {
        return prev;
      }
      const feedSync = syncFeedForDayTransition(prev, {
        fromDay: prev.dayNumber,
        toDay: nextDay,
      });
      const nextTrainer = prev.trainer
        ? advanceTrainerDay(prev.trainer, nextDay, {
            currentDay: prev.dayNumber,
            epochDateKey: innerEpoch,
            forceSkipMandatory: Boolean(innerGuard.medicalHoldCanDefer),
          })
        : prev.trainer;
      return {
        ...prev,
        dayNumber: nextDay,
        timeOfDayHour: 9,
        postsTowardNextDay: 0,
        umaFollowerCounts: bumpUmaFollowerCounts(prev.umaFollowerCounts, { daysPassed: 1 }),
        posts: feedSync.posts,
        trends: feedSync.trends,
        feedLifecycle: feedSync.feedLifecycle,
        trainer: nextTrainer,
      };
    });
    checkScheduledPlanReminders(nextDay, 9);

    if (mode === 'day') {
      showToast(formatSimulationClock(nextDay, 9, epoch));
      if (Math.random() < 0.5) {
        void handleTriggerProactiveDm('morning check-in on a brand new day at Tracen');
      }
      return;
    }

    // Skip directly to an interesting campus event!
    showToast(`${formatSimulationClock(nextDay, 9, epoch)} · Something is happening...`);
    const sampleCast = pickCandidateCharacters({ count: 5, relations: state.relations });
    const idea = await handleSuggestEventIdea(sampleCast.map((c) => c.id));
    await handleTriggerEvent({
      title: idea?.title || `Sudden Tracen Day ${nextDay} Showdown`,
      description:
        idea?.description ||
        `Everyone on campus just woke up to breaking news involving ${sampleCast.slice(0, 3).map((c) => c.name).join(', ')}!`,
      tone: (idea?.tone as WorldEventItem['tone']) || 'chaos',
      castIds: sampleCast.slice(0, 4).map((c) => c.id),
    });
  };

  const handleSendActivityTurn = async (
    activityId: string,
    userInput: string,
    conclude?: boolean
  ) => {
    const target = state.activities.find((a) => a.id === activityId);
    if (!target || busyActivityId) return;
    await runActivityTurnInternal(target, userInput, conclude);
  };

  const handlePlanActivityFromDm = async (
    charId: string,
    ref?: SuggestedActivityRef
  ) => {
    if (isContactBlocked(state.relations[charId])) {
      const chName = CHARACTER_BY_ID[charId]?.name || 'This character';
      showToast(`${chName} cannot start a plan while contact is blocked.`);
      return;
    }
    setSelectedCharId(null);
    setActiveTab('activities');
    if (ref) {
      const normalizedTitle = ref.title.trim().toLowerCase();
      const existingPlan = state.activities.find(
        (a) =>
          a.charId === charId &&
          a.status !== 'completed' &&
          a.title.trim().toLowerCase() === normalizedTitle
      );
      if (existingPlan) {
        setResumeActivityId(existingPlan.id);
        if (existingPlan.status === 'planned' && (existingPlan.turns?.length ?? 0) === 0) {
          await runActivityTurnInternal(existingPlan);
        }
        return;
      }
      await handleCreateActivity({
        charId,
        title: ref.title,
        location: ref.location,
        vibe: ref.vibe,
        startNow: true,
      });
    } else {
      setActivityDraftCharId(charId);
    }
  };

  // World & Save Management
  const handleSwitchWorld = (world: WorldPreset) => {
    setState((prev) => ({
      ...prev,
      world,
    }));
    showToast(`Switched world to ${world.name}`);
  };

  const upsertSavedPersona = (list: UserPersona[], next: UserPersona): UserPersona[] => {
    const key = normalizePersonaHandleKey(next.handle);
    const filtered = list.filter((p) => normalizePersonaHandleKey(p.handle) !== key);
    return [next, ...filtered].slice(0, 8);
  };

  const clearDeletedTombstoneForHandle = (
    tombstones: string[] | undefined,
    handle: string
  ): string[] | undefined => {
    if (!Array.isArray(tombstones) || tombstones.length === 0) return undefined;
    const key = normalizePersonaHandleKey(handle);
    const next = tombstones.filter((h) => normalizePersonaHandleKey(h) !== key);
    return next.length > 0 ? next : undefined;
  };

  const handleUpdatePersona = (persona: UserPersona) => {
    if (
      !authUser?.isCreator &&
      (isReservedCreatorHandle(persona.handle) ||
        normalizeIdentityToken(persona.handle) === CREATOR_CANONICAL_USERNAME)
    ) {
      showToast(`Are you sure? @${CREATOR_CANONICAL_HANDLE} is reserved for the verified creator.`);
      return;
    }
    const { persona: safePersona } = resetVerificationIfHandleChanged(
      persona,
      state.persona.handle
    );
    setState((prev) => ({
      ...prev,
      persona: safePersona,
      personaConfigured: true,
      savedPersonas: upsertSavedPersona(prev.savedPersonas || [], safePersona),
      deletedSavedPersonaHandles: clearDeletedTombstoneForHandle(
        prev.deletedSavedPersonaHandles,
        safePersona.handle
      ),
    }));
    showToast('Profile saved');
  };

  const handleDeleteSavedPersona = async (
    targetPersona: UserPersona,
    options?: { alsoDeleteGlobalTemplateId?: string }
  ) => {
    const creatorFlag = Boolean(authUser?.isCreator);
    if (activeUniverseId && authUser) {
      try {
        const res = await apiDeleteSavedPersonaInUniverse(activeUniverseId, {
          handle: targetPersona.handle,
          alsoDeleteGlobalTemplateId: options?.alsoDeleteGlobalTemplateId,
        });
        if (typeof res.universe.revision === 'number') {
          universeRevisionsRef.current[activeUniverseId] = res.universe.revision;
        }
        setUniverses((prev) =>
          prev.map((u) => (u.id === activeUniverseId ? res.universe : u))
        );
        setState(res.state);
        saveUnsavedDraft(authUser.id, activeUniverseId, res.state);
        if (res.deletedGlobalTemplateId) {
          setGlobalPersonas((prev) =>
            prev.filter((p) => p.id !== res.deletedGlobalTemplateId)
          );
        }
        if (res.switchedToFallback) {
          showToast(
            `Deleted @${targetPersona.handle} and switched to ${res.switchedToFallback.displayName} (@${res.switchedToFallback.handle})`
          );
        } else {
          showToast(`Deleted saved persona @${targetPersona.handle}`);
        }
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not delete saved persona.');
        return;
      }
    }

    const localRes = deleteSavedPersonaFromWorldState({
      state: stateRef.current,
      targetHandle: targetPersona.handle,
      isAccountCreator: creatorFlag,
    });
    if (!localRes.ok) {
      showToast(localRes.error);
      return;
    }
    immediateSaveNeededRef.current = true;
    setState(localRes.nextState);
    if (localRes.switchedToFallback) {
      showToast(
        `Deleted @${targetPersona.handle} and switched to ${localRes.switchedToFallback.displayName}`
      );
    } else {
      showToast(`Deleted saved persona @${targetPersona.handle}`);
    }
  };

  const handleRequestBlueVerification = async () => {
    if (!activeUniverseId || !authUser || verificationBusy) return;
    setVerificationBusy(true);
    try {
      const res = await apiRequestPersonaVerification({
        universeId: activeUniverseId,
        personaHandle: state.persona.handle,
      });
      if (typeof res.universe.revision === 'number') {
        universeRevisionsRef.current[activeUniverseId] = res.universe.revision;
      }
      setState((prev) => {
        const key = normalizePersonaHandleKey(res.persona.handle);
        const nextSaved = (prev.savedPersonas || []).map((sp) =>
          normalizePersonaHandleKey(sp.handle) === key ? res.persona : sp
        );
        return {
          ...prev,
          persona:
            normalizePersonaHandleKey(prev.persona.handle) === key
              ? res.persona
              : prev.persona,
          savedPersonas: nextSaved,
        };
      });
      showToast('Blue Verification request submitted!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verification request failed.');
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleReviewBlueVerification = async (decision: 'approved' | 'rejected' = 'approved') => {
    if (!activeUniverseId || !authUser || verificationBusy) return;
    setVerificationBusy(true);
    try {
      const res = await apiReviewPersonaVerification({
        universeId: activeUniverseId,
        personaHandle: state.persona.handle,
        decision,
      });
      if (typeof res.universe.revision === 'number') {
        universeRevisionsRef.current[activeUniverseId] = res.universe.revision;
      }
      setState((prev) => {
        const key = normalizePersonaHandleKey(res.persona.handle);
        const nextSaved = (prev.savedPersonas || []).map((sp) =>
          normalizePersonaHandleKey(sp.handle) === key ? res.persona : sp
        );
        return {
          ...prev,
          persona:
            normalizePersonaHandleKey(prev.persona.handle) === key
              ? res.persona
              : prev.persona,
          savedPersonas: nextSaved,
        };
      });
      setGlobalPersonas((prev) =>
        prev.map((tpl) =>
          normalizePersonaHandleKey(tpl.handle) === normalizePersonaHandleKey(res.persona.handle)
            ? { ...tpl, verification: res.verification }
            : tpl
        )
      );
      showToast(
        res.verification.status === 'approved'
          ? `@${res.persona.handle} is now Blue Verified!`
          : `Verification status: ${res.verification.status}`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not complete verification review.');
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleSavePersonaFromModal = (
    persona: UserPersona,
    starterCharId?: string,
    options?: { saveToGlobalLibrary?: boolean }
  ) => {
    if (
      !authUser?.isCreator &&
      (isReservedCreatorHandle(persona.handle) ||
        normalizeIdentityToken(persona.handle) === CREATOR_CANONICAL_USERNAME)
    ) {
      showToast(`Are you sure? @${CREATOR_CANONICAL_HANDLE} is reserved for the verified creator.`);
      return;
    }
    const isOnboarding = Boolean(starterCharId);
    const starterChar = starterCharId ? CHARACTER_BY_ID[starterCharId] : undefined;

    setState((prev) => ({
      ...prev,
      persona: isOnboarding
        ? { ...persona, followers: 10000, lastFollowerDelta: 0, lastFollowerReason: '' }
        : persona,
      personaConfigured: true,
      savedPersonas: upsertSavedPersona(prev.savedPersonas || [], persona),
      deletedSavedPersonaHandles: clearDeletedTombstoneForHandle(
        prev.deletedSavedPersonaHandles,
        persona.handle
      ),
      ...(isOnboarding && starterCharId
        ? {
            starterCharId,
            relations: buildInitialRelations(starterCharId),
            dms: {},
            groupChats: [],
            activities: [],
            activityLog: [],
            trainer: prev.trainer
              ? {
                  ...prev.trainer,
                  onboardingSentAt: undefined,
                  onboardingUniverseDay: undefined,
                }
              : prev.trainer,
            notifications: [
              {
                id: createId('notif'),
                type: 'follow' as const,
                actorId: starterCharId,
                text: 'started following you on Day 1!',
                createdAt: new Date().toISOString(),
                read: false,
              },
            ],
          }
        : {}),
    }));
    setShowPersonaModal(false);

    // Optional: save a copy into the account-level Global Persona Library (never forced)
    if (options?.saveToGlobalLibrary && authUser) {
      apiCreatePersona({
        label: persona.displayName,
        displayName: persona.displayName,
        handle: persona.handle,
        role: persona.role,
        bio: persona.bio,
        description: persona.description || '',
        avatarUrl: persona.avatarUrl || '',
        bannerUrl: persona.bannerUrl || undefined,
        avatarColor: persona.avatarColor || '#1D9BF0',
      })
        .then((res) => {
          setGlobalPersonas((prev) =>
            prev.some((p) => p.id === res.persona.id) ? prev : [res.persona, ...prev]
          );
          showToast(`Saved "${res.persona.displayName}" to Global Persona Library`);
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : '';
          if (msg.toLowerCase().includes('already exists')) {
            showToast(`"${persona.displayName}" is already in your Global Persona Library`);
          } else {
            showToast('Saved in this universe (could not add template to Global Library).');
          }
        });
    }

    if (isOnboarding && starterChar) {
      showToast(`${starterChar.name} followed you!`);
      setSendingDmCharId(starterChar.id);
      // Immediately deliver natural 2–4 welcome bubbles (zero forced plan card)
      apiStarterWelcomeDm({
        world: state.world,
        persona,
        character: starterChar,
        simClock: buildSimulationClockPayload(
          state.dayNumber,
          state.timeOfDayHour ?? 9,
          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
      })
        .then((res) => {
          const groupId = createId('dmg');
          const baseMs = Date.now();
          const bubbles = res.replies.filter(Boolean);
          const welcomeMsgs: DirectMessage[] = bubbles.map((txt, idx) => ({
            id: createId('dm'),
            groupId,
            senderId: starterChar.id,
            text: txt,
            createdAt: new Date(baseMs + idx * 1200).toISOString(),
            ...(idx === bubbles.length - 1
              ? {
                  mood: res.mood || 'Curious',
                  delta: 0,
                  deltaReason: `First from Tracen to follow @${persona.handle}.`,
                }
              : {}),
          }));
          const expectTazuna = isTracenTrainerRole(persona.role);
          setState((prev) => {
            const withStarter: WorldState = {
              ...prev,
              dms: {
                ...prev.dms,
                [starterChar.id]: welcomeMsgs,
              },
              notifications: [
                {
                  id: createId('notif'),
                  type: 'dm' as const,
                  actorId: starterChar.id,
                  text: `sent you a message: "${bubbles[0]?.slice(0, 60) || 'Hey!'}"`,
                  createdAt: new Date(baseMs).toISOString(),
                  read: false,
                },
                ...prev.notifications,
              ].slice(0, 50),
            };
            if (!isTracenTrainerRole(withStarter.persona.role)) {
              return withStarter;
            }
            const onboard = ensureTazunaOnboardingInState(
              withStarter,
              baseMs + bubbles.length * 1200 + 1500
            );
            return onboard.state;
          });
          immediateSaveNeededRef.current = true;
          showToast(
            expectTazuna
              ? `New messages from ${starterChar.name} & Tazuna Hayakawa`
              : `New message from ${starterChar.name}`
          );
        })
        .catch(() => {
          // Graceful in-character fallback welcome bubbles if API is briefly busy
          const groupId = createId('dmg');
          const baseMs = Date.now();
          const fallback = [
            `hey @${persona.handle}! welcome to UmaX.`,
            `looks like i'm the first one from Tracen to hit follow on you — let's see what you post!`,
          ];
          const expectTazuna = isTracenTrainerRole(persona.role);
          setState((prev) => {
            const withStarter: WorldState = {
              ...prev,
              dms: {
                ...prev.dms,
                [starterChar.id]: fallback.map((txt, idx) => ({
                  id: createId('dm'),
                  groupId,
                  senderId: starterChar.id,
                  text: txt,
                  createdAt: new Date(baseMs + idx * 1200).toISOString(),
                  ...(idx === fallback.length - 1
                    ? {
                        mood: 'Friendly',
                        delta: 0,
                        deltaReason: `First from Tracen to follow @${persona.handle}.`,
                      }
                    : {}),
                })),
              },
              notifications: [
                {
                  id: createId('notif'),
                  type: 'dm' as const,
                  actorId: starterChar.id,
                  text: `sent you a message: "${fallback[0]}"`,
                  createdAt: new Date(baseMs).toISOString(),
                  read: false,
                },
                ...prev.notifications,
              ].slice(0, 50),
            };
            if (!isTracenTrainerRole(withStarter.persona.role)) {
              return withStarter;
            }
            const onboard = ensureTazunaOnboardingInState(
              withStarter,
              baseMs + fallback.length * 1200 + 1500
            );
            return onboard.state;
          });
          immediateSaveNeededRef.current = true;
          showToast(
            expectTazuna
              ? `New messages from ${starterChar.name} & Tazuna Hayakawa`
              : `New message from ${starterChar.name}`
          );
        })
        .finally(() => {
          setSendingDmCharId((cur) => (cur === starterChar.id ? null : cur));
        });
    } else {
      showToast(`Signed in as ${persona.displayName}`);
    }
  };

  const handleExportSave = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `umax-save-day${state.dayNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Save file downloaded');
  };

  const handleImportSave = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as WorldState;
        if (!parsed.posts || !parsed.persona) throw new Error('Invalid save file');
        const base = createInitialWorldState(parsed.world);
        setState({
          ...base,
          ...parsed,
          posts: sanitizeLoadedPosts(parsed.posts),
          personaConfigured: true,
          savedPersonas: Array.isArray(parsed.savedPersonas)
            ? parsed.savedPersonas
            : [parsed.persona],
          activities: Array.isArray(parsed.activities) ? dedupeActivities(parsed.activities) : [],
          umaFollowerCounts:
            parsed.umaFollowerCounts && typeof parsed.umaFollowerCounts === 'object'
              ? parsed.umaFollowerCounts
              : {},
          relations: { ...base.relations, ...(parsed.relations || {}) },
        });
        showToast('Save imported');
      } catch {
        setErrorMsg('Could not read that save file. Make sure it is a valid UmaX JSON export.');
      }
    };
    reader.readAsText(file);
  };

  const buildResetStateForActive = (): WorldState => {
    const fresh = createInitialWorldState(state.world, undefined);
    return {
      ...fresh,
      persona: {
        ...state.persona,
        followers: 10000,
        lastFollowerDelta: 0,
        lastFollowerReason: '',
        humor: 50,
        lastHumorDelta: 0,
        lastHumorReason: '',
        aura: 50,
        lastAuraDelta: 0,
        lastAuraReason: '',
      },
      personaConfigured: true,
      savedPersonas: state.savedPersonas,
      starterCharId: undefined,
      stories: fresh.stories,
      umaFollowerCounts: {},
      autoDmsEnabled: false,
      relations: buildInitialRelations(undefined),
      dms: {},
      groupChats: [],
      activities: [],
      activityLog: [],
      notifications: [],
    };
  };

  const handleResetWorld = () => {
    const nextState = buildResetStateForActive();
    suppressNextSaveRef.current = true;
    clearUnsavedDraft(authUser?.id, activeUniverseId);
    setState(nextState);
    if (nextState.whoToFollowOrder) {
      setWhoToFollowOrder(nextState.whoToFollowOrder);
    } else {
      setWhoToFollowOrder(buildShuffledCharOrder());
    }
    storyImagesAttemptedRef.current.clear();
    resetTransientUiState();
    setTagFilter(null);
    setSearchQuery('');
    setSelectedPostId(null);
    setSelectedCharId(null);
    setActiveDmCharId(null);
    setActiveGroupId(null);
    setEventPrefillCast(null);
    setActiveTab('feed');
    setPersonaModalMode('starter');
    setShowPersonaModal(true);
    if (activeUniverseId) {
      void persistUniverseStateNow(activeUniverseId, nextState, {
        allowDestructiveReset: true,
        userId: authUser?.id,
      });
    }
    showToast('Universe reset — fresh feed & pick your Day 1 Uma!');
  };

  // --- MULTI-UNIVERSE & ACCOUNT HANDLERS ---
  const flushActiveUniverseSave = async () => {
    if (!activeUniverseId || !authUser) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
      dirtySaveRef.current = true;
    }
    if (dirtySaveRef.current) {
      await persistUniverseStateNow(activeUniverseId, stateRef.current, {
        userId: authUser.id,
      });
    } else {
      await activeSaveChainRef.current;
    }
  };

  const handleSwitchUniverse = async (targetId: string) => {
    if (targetId === activeUniverseId) {
      setShowUniverseModal(false);
      return;
    }
    await flushActiveUniverseSave();
    try {
      const loaded = await apiGetUniverse(targetId);
      syncUniverseRevisions([loaded.universe]);
      const hydratedBase = hydrateLoadedUniverse(loaded.state);
      const merged = authUser
        ? mergeUnsavedDraftIntoState(authUser.id, targetId, hydratedBase)
        : { state: hydratedBase, recoveredCount: 0 };
      if (merged.recoveredCount > 0) {
        dirtySaveRef.current = true;
        immediateSaveNeededRef.current = true;
        suppressNextSaveRef.current = false;
      } else {
        suppressNextSaveRef.current = true;
        dirtySaveRef.current = false;
      }
      setActiveUniverseId(targetId);
      rememberActiveUniverse(authUser?.id, targetId);
      setState(merged.state);
      setWhoToFollowOrder(merged.state.whoToFollowOrder || buildShuffledCharOrder());
      storyImagesAttemptedRef.current.clear();
      resetTransientUiState();
      setSelectedPostId(null);
      setSelectedCharId(null);
      setActiveDmCharId(null);
      setActiveGroupId(null);
      setShowUniverseModal(false);
      setActiveTab('feed');
      showToast(
        merged.recoveredCount > 0
          ? `Switched to ${loaded.universe.name} (recovered ${merged.recoveredCount} unsaved DM(s))`
          : `Switched to ${loaded.universe.name}`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to switch universe.');
    }
  };

  const handleCreateUniverse = async (name: string, personaTemplateId?: string) => {
    if (!authUser) return;
    await flushActiveUniverseSave();
    const fresh = createInitialWorldState();
    fresh.persona = {
      ...fresh.persona,
      displayName: authUser.username,
      handle: authUser.publicHandle,
    };
    fresh.personaConfigured = false;
    try {
      const created = await apiCreateUniverse({
        name,
        state: fresh,
        personaTemplateId,
      });
      syncUniverseRevisions([created.universe]);
      const hydrated = hydrateLoadedUniverse(created.state);
      suppressNextSaveRef.current = true;
      dirtySaveRef.current = false;
      setUniverses((prev) => [created.universe, ...prev]);
      setActiveUniverseId(created.universe.id);
      rememberActiveUniverse(authUser.id, created.universe.id);
      setState(hydrated);
      setWhoToFollowOrder(hydrated.whoToFollowOrder || buildShuffledCharOrder());
      storyImagesAttemptedRef.current.clear();
      resetTransientUiState();
      setSelectedPostId(null);
      setSelectedCharId(null);
      setActiveDmCharId(null);
      setActiveGroupId(null);
      setShowUniverseModal(false);
      setActiveTab('feed');
      // If user chose an existing saved persona (Option A), skip straight to Day-1 starter Uma picker!
      if (personaTemplateId) {
        setPersonaModalMode('starter');
        setShowPersonaModal(true);
        showToast(`Created "${created.universe.name}" with ${hydrated.persona.displayName}!`);
      } else {
        setPersonaModalMode('full');
        setShowPersonaModal(true);
        showToast(`Created "${created.universe.name}"!`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create universe.');
    }
  };

  // --- GLOBAL PERSONA LIBRARY HANDLERS ---
  const handleCreateGlobalPersona = async (payload: {
    label: string;
    displayName: string;
    handle: string;
    role: string;
    bio: string;
    description: string;
    avatarUrl: string;
    bannerUrl?: string;
    avatarColor: string;
  }) => {
    const res = await apiCreatePersona(payload);
    setGlobalPersonas((prev) =>
      prev.some((p) => p.id === res.persona.id) ? prev : [res.persona, ...prev]
    );
    showToast(`Saved "${res.persona.label || res.persona.displayName}" to library`);
    return res.persona;
  };

  const handleUpdateGlobalPersona = async (
    id: string,
    patch: {
      label: string;
      displayName: string;
      handle: string;
      role: string;
      bio: string;
      description: string;
      avatarUrl: string;
      bannerUrl?: string;
      avatarColor: string;
    }
  ) => {
    // Updates template ONLY — never mutates existing universe persona snapshots
    const res = await apiUpdatePersona(id, patch);
    setGlobalPersonas((prev) => prev.map((p) => (p.id === id ? res.persona : p)));
    showToast(`Updated template "${res.persona.label || res.persona.displayName}"`);
    return res.persona;
  };

  const handleDeleteGlobalPersona = async (id: string) => {
    try {
      // Deletes template ONLY — existing universe snapshots remain untouched
      await apiDeletePersona(id);
      setGlobalPersonas((prev) => prev.filter((p) => p.id !== id));
      showToast('Persona template removed (existing universes unchanged)');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete persona template.');
    }
  };

  const handleApplyGlobalPersonaToActiveUniverse = (tpl: GlobalPersonaTemplate) => {
    // Creates an independent snapshot copy inside the active universe (keeping followers/stats)
    const snapshot: UserPersona = {
      ...state.persona,
      displayName: tpl.displayName,
      handle: tpl.handle,
      role: tpl.role,
      bio: tpl.bio,
      description: tpl.description || '',
      avatarUrl: tpl.avatarUrl || '',
      bannerUrl: tpl.bannerUrl || undefined,
      avatarColor: tpl.avatarColor || '#1D9BF0',
      reputationTitle: tpl.role || state.persona.reputationTitle,
      verification: tpl.verification,
    };
    setState((prev) => ({
      ...prev,
      persona: snapshot,
      personaConfigured: true,
      personaTemplateId: tpl.id,
      savedPersonas: upsertSavedPersona(prev.savedPersonas || [], snapshot),
      deletedSavedPersonaHandles: clearDeletedTombstoneForHandle(
        prev.deletedSavedPersonaHandles,
        snapshot.handle
      ),
    }));
    setShowPersonaLibraryModal(false);
    showToast(`Applied a fresh copy of "${tpl.displayName}" to this universe`);
  };

  const handleRenameUniverse = async (id: string, name: string) => {
    if (id === activeUniverseId) {
      await flushActiveUniverseSave();
    }
    try {
      const expectedRevision = universeRevisionsRef.current[id];
      const res = await apiSaveUniverse(id, {
        name,
        ...(typeof expectedRevision === 'number' ? { expectedRevision } : {}),
      });
      if (typeof res.universe.revision === 'number') {
        universeRevisionsRef.current[id] = res.universe.revision;
      }
      setUniverses((prev) => prev.map((u) => (u.id === id ? res.universe : u)));
      if (id === activeUniverseId) {
        suppressNextSaveRef.current = true;
        setState((prev) => ({
          ...prev,
          world: { ...prev.world, name: res.universe.name },
        }));
      }
      showToast(`Renamed to "${res.universe.name}"`);
    } catch (err) {
      const apiErr = err as Error & { status?: number; latestUniverse?: UniverseSummary };
      if (apiErr.status === 409 && apiErr.latestUniverse) {
        universeRevisionsRef.current[id] = apiErr.latestUniverse.revision ?? 1;
        try {
          const retry = await apiSaveUniverse(id, {
            name,
            expectedRevision: universeRevisionsRef.current[id],
          });
          if (typeof retry.universe.revision === 'number') {
            universeRevisionsRef.current[id] = retry.universe.revision;
          }
          setUniverses((prev) => prev.map((u) => (u.id === id ? retry.universe : u)));
          showToast(`Renamed to "${retry.universe.name}"`);
          return;
        } catch (retryErr) {
          showToast(retryErr instanceof Error ? retryErr.message : 'Failed to rename universe.');
          return;
        }
      }
      showToast(err instanceof Error ? err.message : 'Failed to rename universe.');
    }
  };

  const handleResetSpecificUniverse = async (id: string) => {
    if (id === activeUniverseId) {
      setShowUniverseModal(false);
      handleResetWorld();
      return;
    }
    if (!authUser) return;
    const fresh = createInitialWorldState();
    fresh.persona = {
      ...fresh.persona,
      displayName: authUser.username,
      handle: authUser.publicHandle,
    };
    fresh.personaConfigured = false;
    try {
      const expectedRevision = universeRevisionsRef.current[id];
      const res = await apiSaveUniverse(id, {
        state: fresh,
        allowDestructiveReset: true,
        ...(typeof expectedRevision === 'number' ? { expectedRevision } : {}),
      });
      if (typeof res.universe.revision === 'number') {
        universeRevisionsRef.current[id] = res.universe.revision;
      }
      clearUnsavedDraft(authUser.id, id);
      setUniverses((prev) => prev.map((u) => (u.id === id ? res.universe : u)));
      showToast(`Reset "${res.universe.name}" to a fresh Day 1`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reset universe.');
    }
  };

  const handleRefreshBackupHistory = async () => {
    if (!authUser) return;
    setBackupHistoryLoading(true);
    try {
      const res = await apiListAccountBackups();
      setBackupHistory(res.backups || []);
      if (res.storage) setStorageStatus(res.storage);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load backup history.');
    } finally {
      setBackupHistoryLoading(false);
    }
  };

  const handleBackupVaultNow = async () => {
    if (!authUser || !activeUniverseId) return;
    const ok = await writeBrowserVaultNow('manual', { force: true, allowWhilePendingPrompt: true });
    if (ok) {
      showToast('Verified backup saved to Browser Vault (this device/browser).');
    } else {
      setErrorMsg(vaultError || 'Browser Vault backup failed. Download a portable JSON backup instead.');
    }
  };

  const handleDownloadVaultSnapshot = async (snapshotId: string) => {
    if (!authUser) return;
    const snap = vaultSnapshots.find((s) => s.id === snapshotId);
    if (!snap) return;
    try {
      const bundle = await vaultSnapshotToPortableBundle(snap, authUser);
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `umax-vault-backup-${authUser.username}-${snap.savedAt.slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded Browser Vault backup as portable JSON.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not export Browser Vault snapshot.');
    }
  };

  const handleRestoreVaultSnapshot = async (snapshotId: string) => {
    if (!authUser) return;
    const snap = vaultSnapshots.find((s) => s.id === snapshotId);
    if (!snap) {
      setErrorMsg('Selected Browser Vault snapshot could not be found.');
      return;
    }
    try {
      // Save a local pre-restore safety snapshot before changing server data
      await writeBrowserVaultNow('pre-restore', { force: true, allowWhilePendingPrompt: true });
      const bundle = await vaultSnapshotToPortableBundle(snap, authUser);
      const res = await apiRestoreAccountBackup(bundle);
      vaultRecoveryPendingRef.current = false;
      setVaultRecoveryComparison(null);
      await loadAccountUniverses(authUser);
      // After restoring, prefer switching to the richest universe so recovered data appears immediately
      const listRes = await apiListUniverses();
      if (listRes.universes.length > 1) {
        const best = [...listRes.universes].sort((a, b) => (b.dmThreadCount || 0) - (a.dmThreadCount || 0))[0];
        if (best && best.id !== activeUniverseId) {
          rememberActiveUniverse(authUser.id, best.id);
          await loadAccountUniverses(authUser);
        }
      }
      showToast(
        `Restored from Browser Vault: ${res.universesCreated} new, ${res.universesMerged} merged, ${res.dmsPreservedOrRestored} DMs intact`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to restore from Browser Vault.');
    }
  };

  const handleManualSaveNow = async () => {
    if (!authUser || !activeUniverseId) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setIsOffline(true);
      const vaultOk = await writeBrowserVaultNow('manual', { force: true, allowWhilePendingPrompt: true });
      setErrorMsg(
        vaultOk
          ? 'Offline — server save pending, but a verified backup was saved to Browser Vault.'
          : 'You appear to be offline. Changes remain pending until you reconnect.'
      );
      return;
    }
    setIsManualSaving(true);
    let serverSaved = false;
    let serverRes: Awaited<ReturnType<typeof apiSaveUniverseNow>> | null = null;
    let serverErrMsg: string | null = null;
    try {
      await flushActiveUniverseSave();
      serverRes = await runSerializedServerSaveNow(activeUniverseId, 'manual');
      serverSaved = true;
      snapshotDirtyRef.current = false;
      dirtySaveRef.current = false;
      lastSnapshotAtRef.current = Date.now();
      universeRevisionsRef.current[serverRes.universe.id] = serverRes.universe.revision || 1;
      setUniverses((prev) => prev.map((u) => (u.id === serverRes!.universe.id ? serverRes!.universe : u)));
      setStorageStatus(serverRes.storage);
      setLastSavedAt(serverRes.savedAt);
      setPendingSaveError(null);
      void apiListAccountBackups()
        .then((bRes) => setBackupHistory(bRes.backups || []))
        .catch(() => {});
    } catch (err) {
      serverErrMsg = err instanceof Error ? err.message : 'Server save failed.';
      setPendingSaveError(`Server save failed: ${serverErrMsg}`);
    }

    const vaultSaved = await writeBrowserVaultNow('manual', {
      force: true,
      allowWhilePendingPrompt: !vaultRecoveryPendingRef.current,
    });

    setIsManualSaving(false);

    if (serverSaved && serverRes) {
      const timeLabel = new Date(serverRes.savedAt).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      });
      if (vaultSaved) {
        showToast(
          serverRes.storage.isPermanentCloud
            ? `Saved to cloud & Browser Vault (${timeLabel})`
            : `Saved to temp server disk + Browser Vault (${timeLabel})`
        );
      } else {
        showToast(`Saved to temp server disk (${timeLabel}), but Browser Vault backup failed.`);
      }
      return;
    }

    setErrorMsg(
      vaultSaved
        ? `Server save failed (${serverErrMsg}), but your progress IS safely backed up in Browser Vault.`
        : `Save failed on both server and Browser Vault (${serverErrMsg}). Please export a backup JSON.`
    );
  };

  const handleRestoreSnapshot = async (backupId: string) => {
    if (!authUser) return;
    try {
      const res = await apiRestoreAccountSnapshot(backupId);
      await loadAccountUniverses(authUser);
      await handleRefreshBackupHistory();
      showToast(
        `Restored ${res.restoredUniverses} universe(s) & ${res.restoredDms} DM(s) (safety backup saved first)`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to restore selected backup snapshot.');
    }
  };

  const handleExportBackup = async () => {
    if (!authUser) return;
    await flushActiveUniverseSave();
    try {
      const bundle = await apiExportAccountBackup({
        activeUniverseId,
        darkMode,
      });
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `umax-portable-backup-${authUser.username}-${dateStr}.json`;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      const fallbackSummary = {
        universeCount: bundle.universes.length,
        universeNames: bundle.universes.map((u) => u.name),
        personaCount: bundle.personas.length,
        dmThreadCount: 0,
        dmMessageCount: 0,
        groupChatCount: 0,
        groupMessageCount: 0,
        bondCount: 0,
        memoriesCount: 0,
        titlesCount: 0,
        attachmentCount: bundle.uploads.length,
        postCount: 0,
      };
      setBackupModalState({
        mode: 'export-complete',
        filename,
        exportedAt: bundle.exportedAt,
        checksumSha256: bundle.checksumSha256,
        summary: bundle.summary || fallbackSummary,
        accountUsername: bundle.account.username,
        accountHandle: bundle.account.publicHandle,
      });
      showToast(
        `Backup exported (${bundle.universes.length} universe${bundle.universes.length === 1 ? '' : 's'})`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to export portable backup.');
    }
  };

  const handleRestoreBackup = async (file: File) => {
    if (!authUser) return;
    let parsed: Record<string, unknown> | null = null;
    try {
      const text = await file.text();
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        setBackupModalState({
          mode: 'import-error',
          filename: file.name,
          error: 'Could not parse JSON. Make sure you selected a valid UmaX backup file.',
        });
        return;
      }

      // Backward compatibility for legacy single-universe WorldState JSON exports
      if (!parsed.format && parsed.posts && parsed.persona) {
        handleImportSave(file);
        return;
      }

      const preview = await apiPreviewAccountBackup(parsed);
      pendingBackupRef.current = null;
      setBackupModalState({
        mode: 'import-preview',
        filename: file.name,
        preview,
        bundle: parsed as unknown as import('./types/social').PortableBackupBundle,
      });
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401 && parsed) {
        pendingBackupRef.current = {
          filename: file.name,
          bundle: parsed as unknown as import('./types/social').PortableBackupBundle,
        };
        setBackupModalState({
          mode: 'import-error',
          filename: file.name,
          requiresReauth: true,
          error:
            'Your session expired or the server restarted. Sign in again to preview and import this backup — your file is ready to resume automatically.',
        });
        return;
      }
      setBackupModalState({
        mode: 'import-error',
        filename: file.name,
        error: err instanceof Error ? err.message : 'Backup validation failed.',
      });
    }
  };

  const handleConfirmRestoreBackup = async () => {
    if (!authUser || !backupModalState || backupModalState.mode !== 'import-preview') return;
    const targetFilename = backupModalState.filename;
    const targetBundle = backupModalState.bundle;
    setBackupImporting(true);
    try {
      const res = await apiRestoreAccountBackup(targetBundle);
      pendingBackupRef.current = null;
      if (res.restoredActiveUniverseId) {
        rememberActiveUniverse(authUser.id, res.restoredActiveUniverseId);
      }
      await loadAccountUniverses(authUser);
      setBackupModalState(null);
      showToast(
        `Restored backup: ${res.universesCreated} new, ${res.universesMerged} merged, ${res.dmsPreservedOrRestored} DMs intact`
      );
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        pendingBackupRef.current = {
          filename: targetFilename,
          bundle: targetBundle,
        };
        setBackupModalState({
          mode: 'import-error',
          filename: targetFilename,
          requiresReauth: true,
          error:
            'Your session expired or the server restarted. Sign in again to finish importing this backup — your file is ready to resume automatically.',
        });
        return;
      }
      setBackupModalState({
        mode: 'import-error',
        filename: targetFilename,
        error: err instanceof Error ? err.message : 'Failed to restore portable backup.',
      });
    } finally {
      setBackupImporting(false);
    }
  };

  const handleSignInAndRetryBackup = () => {
    if (authUser && activeUniverseId) {
      saveUnsavedDraft(authUser.id, activeUniverseId, stateRef.current);
      lastAuthUsernameRef.current = authUser.username;
    }
    const pendingName = pendingBackupRef.current?.filename;
    setSessionExpiredNotice(
      pendingName
        ? `Your session expired or the server restarted. Sign in again to continue importing "${pendingName}".`
        : 'Your session expired or the server restarted. Please sign in again.'
    );
    setAuthToken(null);
    setBackupModalState(null);
    setAuthUser(null);
    setUniverseReady(false);
  };

  const handleDeleteUniverse = async (id: string) => {
    if (universes.length <= 1) {
      showToast('Keep at least one universe active.');
      return;
    }
    try {
      await apiDeleteUniverse(id);
      clearUnsavedDraft(authUser?.id, id);
      delete universeRevisionsRef.current[id];
      const remaining = universes.filter((u) => u.id !== id);
      setUniverses(remaining);
      if (id === activeUniverseId && remaining.length > 0) {
        const next = await apiGetUniverse(remaining[0].id);
        syncUniverseRevisions([next.universe]);
        const hydrated = hydrateLoadedUniverse(next.state);
        suppressNextSaveRef.current = true;
        dirtySaveRef.current = false;
        setActiveUniverseId(remaining[0].id);
        rememberActiveUniverse(authUser?.id, remaining[0].id);
        setState(hydrated);
        setWhoToFollowOrder(hydrated.whoToFollowOrder || buildShuffledCharOrder());
        resetTransientUiState();
      }
      showToast('Universe deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete universe.');
    }
  };

  const handleLogout = async () => {
    await flushActiveUniverseSave();
    try {
      await apiLogout();
    } catch {
      // clear local state regardless
    }
    resetTransientUiState();
    pendingBackupRef.current = null;
    setSessionExpiredNotice(null);
    setAuthToken(null);
    setAuthUser(null);
    setAuthConnectionError(null);
    setPendingSaveError(null);
    setLastSavedAt(null);
    setBackupHistory([]);
    setStorageStatus(null);
    setVaultSnapshots([]);
    setVaultLastSavedAt(null);
    setVaultError(null);
    setVaultRecoveryComparison(null);
    vaultRecoveryPendingRef.current = false;
    setUniverses([]);
    setActiveUniverseId(null);
    universeRevisionsRef.current = {};
    setUniverseReady(false);
    setSelectedPostId(null);
    setSelectedCharId(null);
    setActiveDmCharId(null);
    setActiveGroupId(null);
    setShowUniverseModal(false);
    setGlobalPersonas([]);
    setShowPersonaLibraryModal(false);
    suppressNextSaveRef.current = true;
    setState(createInitialWorldState());
  };

  // --- STORIES HANDLERS (UNLIMITED, ZERO ENERGY!) ---

  const handleOpenStory = (storyId: string) => {
    setActiveStoryId(storyId);
    setState((prev) => ({
      ...prev,
      stories: (prev.stories || []).map((s) =>
        s.id === storyId ? { ...s, seenByUser: true } : s
      ),
    }));
  };

  const handleCreateUserStory = (payload: {
    headline: string;
    caption: string;
    gradientFrom: string;
    gradientTo: string;
    imageUrl?: string;
  }) => {
    const newStory: StoryItem = {
      id: createId('story'),
      authorId: 'user',
      headline: payload.headline,
      caption: payload.caption,
      gradientFrom: payload.gradientFrom,
      gradientTo: payload.gradientTo,
      imageUrl: payload.imageUrl,
      createdAt: new Date().toISOString(),
      dayPosted: state.dayNumber,
      seenByUser: true,
      likedByUser: false,
      comments: [],
      totalComments: 0,
    };
    setState((prev) => ({
      ...prev,
      stories: [newStory, ...(prev.stories || [])].slice(0, 40),
    }));
    showToast('Story posted!');
  };

  const handleGenerateStoryForChar = async (targetChar?: UmamusumeCharacter) => {
    if (isGeneratingStory) return;
    const chosen =
      targetChar ||
      (() => {
        const mutuals = UMAMUSUME_CHARACTERS.filter(
          (c) => state.relations[c.id]?.following || state.relations[c.id]?.followsUser
        );
        const pool = mutuals.length > 0 ? mutuals : UMAMUSUME_CHARACTERS.slice(0, 40);
        return pool[Math.floor(Math.random() * pool.length)];
      })();
    if (!chosen) return;

    setIsGeneratingStory(true);
    setErrorMsg(null);
    try {
      const otherCharacters = pickCandidateCharacters({
        count: 6,
        preferredIds: chosen.closeFriends || [],
        relations: state.relations,
      }).filter((c) => c.id !== chosen.id);

      const recentPosts = state.posts.slice(0, 5).map((p) => ({
        authorName:
          p.authorId === 'user'
            ? state.persona.displayName
            : p.authorId === 'npc'
              ? p.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[p.authorId]?.name ?? 'Trainee',
        content: p.content,
      }));

      const res = await apiGenerateStory({
        world: state.world,
        persona: state.persona,
        author: chosen,
        otherCharacters,
        relations: state.relations,
        recentPosts,
        preferImage: true,
      });

      const now = Date.now();
      const createdStory: StoryItem = {
        id: createId('story'),
        authorId: chosen.id,
        headline: res.headline,
        caption: res.caption,
        gradientFrom: res.gradientFrom || '#38BDF8',
        gradientTo: res.gradientTo || '#0F172A',
        imageUrl: res.imageUrl,
        imageCredit: res.imageCredit,
        imageSourceUrl: res.imageSourceUrl,
        createdAt: new Date(now).toISOString(),
        dayPosted: state.dayNumber,
        seenByUser: false,
        likedByUser: false,
        comments: (res.comments || []).map((c, idx) => ({
          id: createId('sc'),
          authorId: c.authorId,
          npcAuthor: c.npcAuthor,
          content: c.content,
          createdAt: new Date(now + (idx + 1) * 4_000).toISOString(),
          likes: c.likes,
          likedByUser: false,
        })),
        totalComments: Math.max(
          (res.comments || []).length,
          Math.floor(8 + Math.random() * 42)
        ),
      };

      setState((prev) => ({
        ...prev,
        stories: [createdStory, ...(prev.stories || [])].slice(0, 40),
        relations: res.currentlyFeeling
          ? applyRelationUpdates(prev.relations, [
              { authorId: chosen.id, currentlyFeeling: res.currentlyFeeling },
            ]).relations
          : prev.relations,
      }));
      showToast(`${chosen.name} posted a new story!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate story.');
    } finally {
      setIsGeneratingStory(false);
    }
  };

  const handleToggleLikeStory = (storyId: string) => {
    setState((prev) => ({
      ...prev,
      stories: (prev.stories || []).map((s) =>
        s.id === storyId ? { ...s, likedByUser: !s.likedByUser } : s
      ),
    }));
  };

  const handleToggleLikeStoryComment = (storyId: string, commentId: string) => {
    setState((prev) => ({
      ...prev,
      stories: (prev.stories || []).map((s) =>
        s.id === storyId
          ? {
              ...s,
              comments: s.comments.map((cm) =>
                cm.id === commentId
                  ? {
                      ...cm,
                      likedByUser: !cm.likedByUser,
                      likes: cm.likes + (cm.likedByUser ? -1 : 1),
                    }
                  : cm
              ),
            }
          : s
      ),
    }));
  };

  const handleSubmitStoryComment = async (
    storyId: string,
    content: string,
    imageUrl?: string
  ) => {
    const targetStory = (state.stories || []).find((s) => s.id === storyId);
    if (!targetStory || isCommentingStory) return;

    setIsCommentingStory(true);
    setErrorMsg(null);

    const storyAuthorObj =
      targetStory.authorId !== 'user' ? CHARACTER_BY_ID[targetStory.authorId] : undefined;
    const optimisticStoryLikes = computePlayerStoryCommentLikes({
      playerFollowers: state.persona.followers,
      aura: state.persona.aura ?? 50,
      humor: state.persona.humor ?? 50,
      hasAuthorReply: Boolean(storyAuthorObj),
      umaReplyCount: 1,
      parentStoryAuthorFollowers: storyAuthorObj
        ? getLiveFollowerCount(storyAuthorObj.id, state.umaFollowerCounts)
        : 0,
    });

    const userComment: StoryComment = {
      id: createId('sc'),
      authorId: 'user',
      content,
      imageUrl,
      createdAt: new Date().toISOString(),
      likes: optimisticStoryLikes,
      likedByUser: false,
    };

    setState((prev) => ({
      ...prev,
      stories: (prev.stories || []).map((s) =>
        s.id === storyId
          ? {
              ...s,
              comments: [...s.comments, userComment],
              totalComments: Math.max((s.totalComments ?? s.comments.length) + 1, s.comments.length + 1),
            }
          : s
      ),
    }));

    try {
      const storyAuthor =
        targetStory.authorId !== 'user' ? CHARACTER_BY_ID[targetStory.authorId] : undefined;
      const preferredIds = [
        ...(storyAuthor ? [storyAuthor.id] : []),
        ...targetStory.comments
          .map((c) => c.authorId)
          .filter((id) => id !== 'user' && id !== 'npc'),
      ];
      const candidates = pickCandidateCharacters({
        count: 10,
        textHint: `${targetStory.headline} ${targetStory.caption} ${content}`,
        preferredIds,
        relations: state.relations,
      });
      const existingComments = [...targetStory.comments, userComment].slice(-8).map((c) => ({
        authorName:
          c.authorId === 'user'
            ? state.persona.displayName
            : c.authorId === 'npc'
              ? c.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[c.authorId]?.name ?? 'Trainee',
        content: c.content,
      }));

      const res = await apiCommentOnStory({
        world: state.world,
        persona: state.persona,
        storyAuthor,
        storyHeadline: targetStory.headline,
        storyCaption: targetStory.caption,
        existingComments,
        userComment: content,
        imageUrl,
        candidates,
        relations: state.relations,
      });

      const now = Date.now();
      const newReplies: StoryComment[] = (res.replies || []).map((r, idx) => ({
        id: createId('sc'),
        authorId: r.authorId,
        npcAuthor: r.npcAuthor,
        content: r.content,
        createdAt: new Date(now + (idx + 1) * 1500).toISOString(),
        likes: r.likes,
        likedByUser: false,
      }));

      let storyChanges: ActivityLogChange[] = [];
      let storyDimChanges: ActivityLogItem['dimensionChanges'] = [];
      setState((prev) => {
        const relUpdates: RelationUpdateInput[] = (res.replies || []).map((r) => ({
          authorId: r.authorId,
          affinityDelta: r.affinityDelta,
          relationshipTag: r.relationshipTag,
          mood: r.mood,
          memory: r.memory,
          reason: r.reason,
          followsUser: r.followsUser,
          interactionType:
            (r.affinityDelta ?? 0) < 0 ? ('broken_promise' as const) : ('casual_chat' as const),
          triggerMessage: content.slice(0, 120),
          currentDay: prev.dayNumber,
          currentlyFeeling:
            storyAuthor && r.authorId === storyAuthor.id ? res.currentlyFeeling : undefined,
        }));
        if (
          storyAuthor &&
          res.currentlyFeeling &&
          !relUpdates.some((u) => u.authorId === storyAuthor.id)
        ) {
          relUpdates.push({
            authorId: storyAuthor.id,
            affinityDelta: 0,
            relationshipTag: undefined,
            mood: undefined,
            memory: undefined,
            reason: undefined,
            followsUser: undefined,
            currentlyFeeling: res.currentlyFeeling,
            interactionType: 'casual_chat',
            triggerMessage: content.slice(0, 120),
            currentDay: prev.dayNumber,
          });
        }
        const applied = applyRelationUpdates(prev.relations, relUpdates);
        storyChanges = applied.changes;
        storyDimChanges = applied.dimensionChanges;
        const fDelta = res.followerDelta ?? 0;
        const finalCommentLikes = Math.max(
          optimisticStoryLikes,
          res.userCommentLikes ?? optimisticStoryLikes
        );
        return {
          ...prev,
          stories: (prev.stories || []).map((s) =>
            s.id === storyId
              ? {
                  ...s,
                  comments: [
                    ...s.comments.map((cm) =>
                      cm.id === userComment.id ? { ...cm, likes: finalCommentLikes } : cm
                    ),
                    ...newReplies,
                  ],
                  totalComments: Math.max(
                    (s.totalComments ?? s.comments.length) + newReplies.length,
                    s.comments.length + newReplies.length
                  ),
                }
              : s
          ),
          persona: applyPersonaStats(prev.persona, {
            followerDelta: fDelta,
            followerReason: res.followerReason,
            humorDelta: res.humorDelta,
            humorReason: res.humorReason,
            auraDelta: res.auraDelta,
            auraReason: res.auraReason,
          }),
          relations: applied.relations,
          activityLog:
            applied.changes.length > 0 ||
            applied.dimensionChanges.length > 0 ||
            fDelta !== 0 ||
            (res.humorDelta ?? 0) !== 0 ||
            (res.auraDelta ?? 0) !== 0
              ? prependActivityLog(prev.activityLog, {
                  kind: 'story',
                  title: `Story: "${targetStory.headline.slice(0, 38)}${targetStory.headline.length > 38 ? '…' : ''}"`,
                  promptText: targetStory.headline,
                  userActionText: content,
                  featuredCharId: storyAuthor?.id || applied.changes[0]?.charId,
                  summary: `Commented: "${content.slice(0, 60)}" (${formatCompactCount(finalCommentLikes)} likes)`,
                  followerDelta: fDelta || undefined,
                  followerReason: res.followerReason,
                  humorDelta: res.humorDelta || undefined,
                  humorReason: res.humorReason,
                  auraDelta: res.auraDelta || undefined,
                  auraReason: res.auraReason,
                  dayNumber: prev.dayNumber,
                  changes: applied.changes,
                  dimensionChanges: applied.dimensionChanges,
                })
              : prev.activityLog,
          notifications:
            applied.newFollowers.length > 0
              ? [...makeFollowNotifs(applied.newFollowers, prev.relations, prev.dayNumber), ...prev.notifications].slice(0, 50)
              : prev.notifications,
        };
      });

      pushOutcomePopup({
        followerDelta: res.followerDelta,
        followerReason: res.followerReason,
        humorDelta: res.humorDelta,
        humorReason: res.humorReason,
        auraDelta: res.auraDelta,
        auraReason: res.auraReason,
        changes: storyChanges,
        dimensionChanges: storyDimChanges,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to post story comment.');
    } finally {
      setIsCommentingStory(false);
    }
  };

  // --- PROACTIVE AUTONOMOUS DMS ---

  const handleToggleAutoDms = () => {
    setState((prev) => {
      const nextVal = !(prev.autoDmsEnabled === true);
      showToast(nextVal ? 'Autonomous Uma texts enabled' : 'Autonomous Uma texts paused');
      return { ...prev, autoDmsEnabled: nextVal };
    });
  };

  const handleTriggerProactiveDm = async (reason?: string, force = false) => {
    const snap = stateRef.current;
    const now = Date.now();
    const gate = evaluateGlobalAutoTextGate({
      autoDmsEnabled: snap.autoDmsEnabled === true,
      isInFlight: autoDmInFlightRef.current,
      sendingDmCharId: sendingDmCharIdRef.current,
      isDocumentHidden: typeof document !== 'undefined' && document.hidden,
      nowMs: now,
      autoTextState: {
        ...(snap.autoTextState || {}),
        lastGlobalAutoTextAt:
          snap.autoTextState?.lastGlobalAutoTextAt ||
          (lastAutoDmAtRef.current > 0
            ? new Date(lastAutoDmAtRef.current).toISOString()
            : undefined),
      },
      force,
    });
    if (!gate.allowed) return;

    // Block away-texts & invites from any Uma currently mid-Plan with the player
    const activePlanCharIds = new Set(
      (snap.activities || [])
        .filter((a) => a.status === 'active')
        .map((a) => a.charId)
    );

    const dmIds = Object.keys(snap.dms || {}).filter(
      (id) =>
        Boolean(CHARACTER_BY_ID[id]) &&
        !activePlanCharIds.has(id) &&
        !isContactBlocked(snap.relations?.[id]) &&
        (snap.dms[id]?.length ?? 0) > 0
    );
    const mutualIds = Object.keys(snap.relations || {}).filter((id) => {
      if (!CHARACTER_BY_ID[id] || activePlanCharIds.has(id)) return false;
      const r = snap.relations[id];
      return Boolean(r?.following && r?.followsUser && !isContactBlocked(r));
    });
    const poolIds = Array.from(new Set([...dmIds, ...mutualIds]));
    if (poolIds.length === 0) return;

    const chosenId = pickEligibleAutoTextCharacter({
      candidateIds: poolIds,
      activeTab: activeTabRef.current,
      activeDmCharId: activeDmCharIdRef.current,
      activePlanCharIds,
      relations: snap.relations,
      dms: snap.dms || {},
      autoTextState: snap.autoTextState,
      nowMs: now,
      force,
    });
    if (!chosenId) return;
    const chosen = CHARACTER_BY_ID[chosenId];
    if (!chosen) return;

    const existingDms = snap.dms[chosenId] || [];
    const recentInviteTitles = new Set(
      existingDms
        .slice(-10)
        .filter((m) => Boolean(m.suggestedActivity))
        .map((m) => (m.suggestedActivity?.title || '').trim().toLowerCase())
    );
    const completedTitles = new Set(
      (snap.activities || [])
        .filter((a) => a.charId === chosenId)
        .map((a) => a.title.trim().toLowerCase())
    );
    const hasPendingUnacceptedInvite = Array.from(recentInviteTitles).some(
      (title) => title && !completedTitles.has(title)
    );
    const chosenAffinity = snap.relations[chosenId]?.affinity ?? 0;
    // Keep away-texts mostly casual chat: only allow occasional Plan invites when warm & no pending invite card exists
    const allowPlanInvite =
      !hasPendingUnacceptedInvite &&
      !activePlanCharIds.has(chosenId) &&
      chosenAffinity >= 15 &&
      Math.random() < 0.25;

    autoDmInFlightRef.current = true;
    const attemptIso = new Date(now).toISOString();
    lastAutoDmAtRef.current = now;
    try {
      const history = buildAutoTextHistoryPayload(
        existingDms,
        Math.max(60, AUTO_TEXT_CONFIG.contextMessageWindow)
      );
      const recentTimeline = snap.posts.slice(0, 5).map((p) => ({
        authorName:
          p.authorId === 'user'
            ? snap.persona.displayName
            : p.authorId === 'npc'
              ? p.npcAuthor?.name ?? 'Fan'
              : CHARACTER_BY_ID[p.authorId]?.name ?? 'Trainee',
        content: p.content,
      }));

      const res = await apiProactiveDm({
        world: snap.world,
        persona: snap.persona,
        character: chosen,
        relation: snap.relations[chosenId],
        messages: history,
        recentTimeline,
        reason: reason || 'spontaneously thinking of something to text you',
        allowPlanInvite,
        simClock: buildSimulationClockPayload(
          snap.dayNumber,
          snap.timeOfDayHour ?? 9,
          snap.simulationStartDate || DEFAULT_SIMULATION_START_DATE
        ),
        recordedRaceResultsSummary:
          summarizeRecordedRaceResults(
            snap.raceRecords,
            (id) => CHARACTER_BY_ID[id]?.name ?? id
          ) || undefined,
        upcomingPlans: getUpcomingPlansForChar(chosenId, snap),
      });

      if (res.skipped) return;
      const bubbles = (res.replies || []).filter(Boolean);
      if (bubbles.length === 0) return;

      // Post-await guard: ensure user didn't start chatting or open this exact thread while request was in flight
      const latestSnap = stateRef.current;
      const latestActiveIds = new Set(
        (latestSnap.activities || [])
          .filter((a) => a.status === 'active')
          .map((a) => a.charId)
      );
      const postFlightCheck = evaluateCharacterAutoTextEligibility({
        charId: chosenId,
        activeTab: activeTabRef.current,
        activeDmCharId: activeDmCharIdRef.current,
        activePlanCharIds: latestActiveIds,
        relation: latestSnap.relations?.[chosenId],
        messages: latestSnap.dms[chosenId] || [],
        autoTextState: latestSnap.autoTextState,
        nowMs: Date.now(),
        force,
      });
      if (!postFlightCheck.allowed) return;
      if (!force && sendingDmCharIdRef.current === chosenId) return;

      const candidateInvite =
        allowPlanInvite &&
        res.suggestedActivity &&
        !recentInviteTitles.has(res.suggestedActivity.title.trim().toLowerCase())
          ? res.suggestedActivity
          : undefined;

      const groupId = createId('dmg');
      const baseMs = Date.now();
      const addedMsgs: DirectMessage[] = bubbles.map((txt, idx) => ({
        id: createId('dm'),
        groupId,
        senderId: chosenId,
        text: txt,
        createdAt: new Date(baseMs + idx * 1200).toISOString(),
        ...(idx === bubbles.length - 1
          ? {
              mood: res.mood,
              delta: 0,
              deltaReason: res.moodDetail || `Texted you first!`,
              suggestedActivity: candidateInvite,
              ...(res.imageUrl
                ? {
                    imageUrl: res.imageUrl,
                    imageCredit: res.imageCredit,
                    imageSourceUrl: res.imageSourceUrl,
                  }
                : {}),
            }
          : {}),
      }));

      setState((prev) => {
        // Dedup guard inside reducer against accidental concurrent updates
        const prevThread = prev.dms[chosenId] || [];
        const latestMsgText = prevThread[prevThread.length - 1]?.text;
        if (latestMsgText && latestMsgText === addedMsgs[0]?.text) {
          return prev;
        }
        return {
          ...prev,
          dms: {
            ...prev.dms,
            [chosenId]: [...prevThread, ...addedMsgs],
          },
          autoTextState: recordAutoTextDeliveryState(
            prev.autoTextState,
            chosenId,
            attemptIso
          ),
          relations: applyRelationUpdates(prev.relations, [
            {
              authorId: chosenId,
              mood: res.mood,
              currentlyFeeling: res.currentlyFeeling,
            },
          ]).relations,
          notifications: [
            {
              id: createId('notif'),
              type: 'dm' as const,
              actorId: chosenId,
              text: candidateInvite
                ? `invited you to "${candidateInvite.title}": "${bubbles[0].slice(0, 50)}"`
                : `texted you: "${bubbles[0].slice(0, 60)}${bubbles[0].length > 60 ? '…' : ''}"`,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...prev.notifications,
          ].slice(0, 50),
        };
      });
      showToast(
        candidateInvite
          ? `${chosen.name} invited you to hang out!`
          : `New message from ${chosen.name}!`
      );
    } catch {
      // Quietly ignore background auto-DM errors so browsing stays smooth
    } finally {
      autoDmInFlightRef.current = false;
    }
  };

  useEffect(() => {
    let timerId: number | null = null;
    let disposed = false;

    const scheduleNext = () => {
      if (disposed) return;
      const delayMs = computeNextRandomizedAutoTextDelayMs();
      timerId = window.setTimeout(() => {
        if (disposed) return;
        if (
          !document.hidden &&
          stateRef.current.autoDmsEnabled === true &&
          stateRef.current.personaConfigured
        ) {
          void handleTriggerProactiveDm('just randomly wanted to drop into your DMs');
        }
        scheduleNext();
      }, delayMs);
    };

    scheduleNext();
    return () => {
      disposed = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  const openDmWith = (charId: string) => {
    setSelectedCharId(null);
    setActiveGroupId(null);
    setActiveDmCharId(charId);
    setActiveTab('messages');
  };

  const recentTimelineName = (authorId: string) =>
    authorId === 'user'
      ? state.persona.displayName
      : authorId === 'npc'
        ? 'Fan'
        : CHARACTER_BY_ID[authorId]?.name ?? 'Trainee';

  const isTracenTrainer = isTracenTrainerRole(state.persona.role);
  const trainerState = useMemo(() => ensureTrainerState(state), [state.trainer]);
  const trainerTraineeIds = useMemo(
    () => new Set(Object.keys(trainerState.trainees)),
    [trainerState.trainees]
  );

  // Idempotent Tazuna Hayakawa onboarding DM + notification sync & recovery.
  // Waits until persona/starter modal closes AND any in-flight starter welcome DM
  // finishes so Tazuna ALWAYS arrives chronologically after the starter Uma.
  useEffect(() => {
    if (!state.personaConfigured || !isTracenTrainer) return;
    if (showPersonaModal) return;
    if (state.starterCharId && sendingDmCharId === state.starterCharId) return;
    const needsDm = !hasTazunaOnboardingDm(state.dms);
    const needsNotif = !hasTazunaOnboardingNotification(state.notifications);
    const needsFlag = !state.trainer?.onboardingSentAt;
    if (!needsDm && !needsNotif && !needsFlag) return;
    setState((prev) => {
      if (!isTracenTrainerRole(prev.persona.role)) return prev;
      const result = ensureTazunaOnboardingInState(prev);
      return result.changed ? result.state : prev;
    });
    immediateSaveNeededRef.current = true;
    if (needsDm) {
      showToast('New message from Tazuna Hayakawa');
    }
  }, [
    state.personaConfigured,
    isTracenTrainer,
    showPersonaModal,
    state.starterCharId,
    sendingDmCharId,
    state.trainer?.onboardingSentAt,
    state.dms,
    state.notifications,
    state.persona.displayName,
  ]);

  const upcomingTrainerRaces = useMemo(() => {
    if (!isTracenTrainer) return [];
    const trainees = Object.values(trainerState.trainees);
    if (trainees.length === 0) return [];
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const items: Array<{
      raceId: string;
      raceName: string;
      grade: string;
      dateLabel: string;
      daysAway: number;
      surface: string;
      distance: string;
      racetrack: string;
      traineeName: string;
    }> = [];
    for (const tr of trainees.slice(0, 3)) {
      const c = CHARACTER_BY_ID[tr.charId];
      const matches = getUpcomingMatchingRaces(state.dayNumber, epoch, tr, 45);
      if (matches[0]) {
        const m = matches[0];
        items.push({
          raceId: m.race.id,
          raceName: m.race.name,
          grade: m.race.grade,
          dateLabel: `${m.race.month}/${m.race.day}`,
          daysAway: m.daysAway,
          surface: m.race.surface,
          distance: m.race.distance,
          racetrack: m.race.racetrack,
          traineeName: c?.name || tr.charId,
        });
      }
    }
    return items.sort((a, b) => a.daysAway - b.daysAway);
  }, [isTracenTrainer, trainerState.trainees, state.dayNumber, state.simulationStartDate]);

  const currentPeriod: 'morning' | 'afternoon' | 'night' =
    (state.timeOfDayHour ?? 9) < 12
      ? 'morning'
      : (state.timeOfDayHour ?? 9) < 18
        ? 'afternoon'
        : 'night';

  const dispatchTrainerEventDm = (params: {
    charId: string;
    eventKind: TrainerEventKind;
    eventSummary: string;
    context?: Record<string, string | number | undefined>;
    immediateFallback?: string;
    milestoneKind?: 'activity' | 'race-win' | 'recruitment';
  }) => {
    const character = CHARACTER_BY_ID[params.charId];
    if (!character) return;
    if (isContactBlocked(stateRef.current.relations[params.charId])) return;
    const fallback =
      params.immediateFallback ||
      buildCharacterEventDmFallback(params.charId, params.eventKind, {
        statLabel: typeof params.context?.statLabel === 'string' ? params.context.statLabel : undefined,
        raceName: typeof params.context?.raceName === 'string' ? params.context.raceName : undefined,
        finishPosition:
          typeof params.context?.finishPosition === 'number'
            ? params.context.finishPosition
            : undefined,
        prizeName: typeof params.context?.prizeName === 'string' ? params.context.prizeName : undefined,
        activityLabel:
          typeof params.context?.activityLabel === 'string'
            ? params.context.activityLabel
            : undefined,
        fortuneLabel:
          typeof params.context?.fortuneLabel === 'string' ? params.context.fortuneLabel : undefined,
        pitchStyle:
          typeof params.context?.pitchStyle === 'string' ? params.context.pitchStyle : undefined,
        reason: typeof params.context?.reason === 'string' ? params.context.reason : undefined,
        country: typeof params.context?.country === 'string' ? params.context.country : undefined,
        racetrack:
          typeof params.context?.racetrack === 'string' ? params.context.racetrack : undefined,
      });

    void (async () => {
      let text = fallback;
      try {
        const res = await apiTrainerEventDm({
          persona: stateRef.current.persona,
          character,
          relation: stateRef.current.relations[params.charId],
          eventKind: params.eventKind,
          eventSummary: params.eventSummary,
          context: params.context,
          isTrainee: Boolean(stateRef.current.trainer?.trainees?.[params.charId]),
          reputation: stateRef.current.trainer?.reputation ?? 10,
        });
        if (res?.reply?.trim()) text = res.reply.trim();
      } catch {
        // Keep personalized local fallback
      }
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const prevRel = prev.relations[params.charId];
        if (isContactBlocked(prevRel)) return prev;
        const evolved =
          prevRel && params.milestoneKind
            ? evolveRelationshipLabelAfterMilestone({
                relation: prevRel,
                isTrainee: Boolean(prev.trainer?.trainees?.[params.charId]),
                milestoneKind: params.milestoneKind,
                recentMessages: prev.dms[params.charId] || [],
              })
            : null;
        return {
          ...prev,
          dms: {
            ...prev.dms,
            [params.charId]: [
              ...(prev.dms[params.charId] || []),
              {
                id: createId('dm-tr'),
                senderId: params.charId,
                text,
                createdAt: nowIso,
              },
            ],
          },
          relations:
            prevRel && evolved?.changed
              ? {
                  ...prev.relations,
                  [params.charId]: {
                    ...prevRel,
                    statusLabel: evolved.nextLabel,
                    lastReason: evolved.reason || prevRel.lastReason,
                  },
                }
              : prev.relations,
        };
      });
    })();
  };

  const applyBondDeltaToRelation = (
    relations: WorldState['relations'],
    charId: string,
    delta: number,
    reason: string,
    isTrainee?: boolean
  ): WorldState['relations'] => {
    const lowerReason = reason.toLowerCase();
    const interactionType =
      lowerReason.includes('1st place') || lowerReason.includes('finished 1/') || lowerReason.includes('won ')
        ? 'race_victory'
        : lowerReason.includes('lost') || lowerReason.includes('tough finish') || lowerReason.includes('failed')
          ? 'race_defeat_support'
          : lowerReason.includes('training')
            ? 'training_guidance'
            : lowerReason.includes('crane') || lowerReason.includes('lottery') || lowerReason.includes('plush') || lowerReason.includes('caught a')
              ? 'gift_or_prize'
              : lowerReason.includes('outing') || lowerReason.includes('shrine') || lowerReason.includes('omikuji') || lowerReason.includes('café') || lowerReason.includes('restaurant')
                ? 'shared_recreation'
                : 'casual_chat';

    const applied = applyRelationUpdatesToMap(relations, [
      {
        authorId: charId,
        affinityDelta: delta,
        reason,
        memory: reason,
        interactionType,
        triggerMessage: reason.slice(0, 120),
        currentDay: state.dayNumber,
      },
    ]);
    const nextRel = applied.relations[charId];
    if (!nextRel) return applied.relations;
    const evolved = evolveRelationshipLabelAfterMilestone({
      relation: nextRel,
      isTrainee,
      milestoneKind: 'bond-milestone',
    });
    return {
      ...applied.relations,
      [charId]: evolved.changed ? { ...nextRel, statusLabel: evolved.nextLabel } : nextRel,
    };
  };

  const applyObjectiveCompletionSideEffects = (params: {
    nextTrainer: TrainerState;
    relations: WorldState['relations'];
    charId: string;
    objResult: ReturnType<typeof evaluateTraineeObjectives>;
    dayNumber: number;
    period: 'morning' | 'afternoon' | 'night';
    simDateKey?: string;
  }): WorldState['relations'] => {
    const { nextTrainer, charId, objResult, dayNumber, period, simDateKey } = params;
    let nextRelations = params.relations;

    if (objResult.totalReputationDelta > 0) {
      nextTrainer.reputation = Math.max(
        0,
        Math.min(100, nextTrainer.reputation + objResult.totalReputationDelta)
      );
    }

    for (const obj of objResult.newlyCompleted) {
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber,
        simDateKey,
        period,
        speaker: 'system',
        charId,
        category: 'objective',
        title: `Objective Completed: ${obj.title}`,
        text: obj.description,
        detail: obj.rewardSummary ? `Rewards: ${obj.rewardSummary}` : undefined,
        dedupeKey: `obj:${charId}:${obj.id}`,
      });
    }

    if (objResult.totalBondDelta > 0 || Object.keys(objResult.relationDimensionDeltas).length > 0) {
      const summaryText =
        objResult.rewardSummaries[0] ||
        `Completed ${objResult.newlyCompleted.map((o) => o.title).join(', ')}`;
      const applied = applyRelationUpdatesToMap(nextRelations, [
        {
          authorId: charId,
          affinityDelta: objResult.totalBondDelta,
          reason: summaryText,
          memory: summaryText,
          interactionType: 'training_guidance',
          triggerMessage: summaryText.slice(0, 120),
          currentDay: dayNumber,
        },
      ]);
      nextRelations = applied.relations;
      const prevRel = nextRelations[charId];
      if (prevRel && Object.keys(objResult.relationDimensionDeltas).length > 0) {
        const nextDims = normalizeAdvancedDimensions(prevRel.advancedDimensions);
        for (const [k, delta] of Object.entries(objResult.relationDimensionDeltas) as Array<
          [RelationshipDimensionKey, number]
        >) {
          if (typeof delta !== 'number' || !Number.isFinite(delta)) continue;
          if ((k as string) === 'sexualInterest') continue;
          nextDims[k] = clampDimScore(nextDims[k] + delta);
        }
        nextDims.updatedAt = new Date().toISOString();
        nextRelations = {
          ...nextRelations,
          [charId]: { ...prevRel, advancedDimensions: nextDims },
        };
      }
    }

    return nextRelations;
  };

  const handleSendTazunaAnswerToDm = (_charId: string, answer: string) => {
    const tazunaId = 'tazuna-hayakawa';
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      dms: {
        ...prev.dms,
        [tazunaId]: [
          ...(prev.dms[tazunaId] || []),
          { id: createId('dm-tazuna-q'), senderId: tazunaId, text: answer, createdAt: nowIso },
        ],
      },
    }));
    showToast('Saved Tazuna’s scouting note to her DM.');
  };

  const handleGenerateAiPitch = async (
    charId: string,
    pitchStyle: PitchStyle
  ): Promise<{ pitch: string; charId?: string }> => {
    const currentTrainer = ensureTrainerState(state);
    const bond = Number(state.relations[charId]?.affinity || 0);
    const existingTraineeNames = Object.keys(currentTrainer.trainees)
      .map((id) => CHARACTER_BY_ID[id]?.name)
      .filter((n): n is string => Boolean(n));
    const res = await apiGenerateTrainerPitch({
      charId,
      pitchStyle,
      bond,
      reputation: currentTrainer.reputation,
      trainerName: state.persona.displayName || 'Trainer',
      existingTraineeNames,
    });
    return { pitch: res.pitch, charId: res.charId || charId };
  };

  const handleTrainerAttemptRecruit = (params: {
    charId: string;
    pitchStyle: PitchStyle;
    pitchNote: string;
    pitchOwnerCharId?: string | null;
    tazunaIntro: boolean;
  }) => {
    const char = CHARACTER_BY_ID[params.charId];
    if (!char) return;
    const currentTrainer = ensureTrainerState(state);
    const existingTr = currentTrainer.trainees[params.charId];
    if (isTraineeRetired(existingTr)) {
      const msg = `${char.name} has already retired from active racing and cannot be re-scouted.`;
      setTrainerStatusBanner(msg);
      showToast(msg);
      return;
    }
    const pitchCheck = validatePitchCharacterMatch({
      selectedCharId: params.charId,
      pitchOwnerCharId: params.pitchOwnerCharId,
      pitchNote: params.pitchNote,
    });
    if (!pitchCheck.ok) {
      const msg = pitchCheck.reason || 'This recruitment pitch belongs to a different Umamusume.';
      setTrainerStatusBanner(msg);
      showToast(msg);
      return;
    }
    const currentBond = Number(state.relations[params.charId]?.affinity || 0);
    const prevAttempt = currentTrainer.scoutAttempts[params.charId];
    const result = evaluateRecruitmentAttempt({
      char,
      bond: currentBond,
      reputation: currentTrainer.reputation,
      pitchStyle: params.pitchStyle,
      pitchNote: params.pitchNote,
      pitchOwnerCharId: params.pitchOwnerCharId,
      tazunaIntro: params.tazunaIntro,
      existingTraineeIds: Object.keys(currentTrainer.trainees),
      alreadyRecruited: Boolean(existingTr),
      previousAttempts: prevAttempt?.attempts || 0,
      lastAttemptDay: prevAttempt?.lastDay,
      currentDay: state.dayNumber,
    });

    const nowIso = new Date().toISOString();
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      const prevRec = nextTrainer.scoutAttempts[params.charId];
      nextTrainer.scoutAttempts[params.charId] = {
        attempts: (prevRec?.attempts || 0) + 1,
        lastDay: prev.dayNumber,
        lastOutcome: result.outcome,
        lastReason: result.reason,
        cooldownUntilDay: result.cooldownUntilDay,
      };
      nextTrainer.reputation = Math.max(0, Math.min(100, nextTrainer.reputation + result.reputationDelta));
      nextTrainer.totalActionsCompleted += 1;
      if (result.accepted && !nextTrainer.trainees[params.charId]) {
        nextTrainer.trainees[params.charId] = createTraineeRecord(
          params.charId,
          prev.dayNumber,
          params.tazunaIntro ? 'tazuna-introduction' : 'direct-pitch',
          nowIso
        );
      }
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId: params.charId,
        category: 'scout',
        title: result.accepted ? `Recruited ${char.name}` : `Scouted ${char.name}`,
        text: result.dmReaction || result.reason,
        detail: result.reason,
        createdAt: nowIso,
      });
      const scoutApplied = applyRelationUpdatesToMap(prev.relations, [
        {
          authorId: params.charId,
          affinityDelta: result.bondDelta,
          reason: result.reason,
          memory: result.reason,
          interactionType: result.accepted ? 'training_guidance' : 'casual_chat',
          triggerMessage: params.pitchNote?.trim() || `${params.pitchStyle} recruitment pitch`,
          currentDay: prev.dayNumber,
        },
      ]);
      const nextScoutRel = scoutApplied.relations[params.charId];
      const scoutEvolved = nextScoutRel
        ? evolveRelationshipLabelAfterMilestone({
            relation: nextScoutRel,
            isTrainee: result.accepted,
            milestoneKind: result.accepted ? 'recruitment' : 'bond-milestone',
          })
        : null;
      const finalRelations =
        nextScoutRel && scoutEvolved?.changed
          ? { ...scoutApplied.relations, [params.charId]: { ...nextScoutRel, statusLabel: scoutEvolved.nextLabel } }
          : scoutApplied.relations;
      return {
        ...prev,
        trainer: nextTrainer,
        relations: finalRelations,
        activityLog: prependActivityLog(prev.activityLog, {
          kind: 'plan',
          title: result.accepted ? `Recruited ${char.name}` : `Scouted ${char.name}`,
          promptText: params.pitchNote?.trim() || `Recruitment pitch (${params.pitchStyle})`,
          featuredCharId: char.id,
          summary: result.reason,
          reputationDelta: result.reputationDelta || undefined,
          reputationReason: result.reputationDelta ? (result.accepted ? 'Successful recruitment' : 'Scouting impression') : undefined,
          dayNumber: prev.dayNumber,
          changes: scoutApplied.changes,
          dimensionChanges: scoutApplied.dimensionChanges,
        }),
      };
    });

    setTrainerStatusBanner(result.reason);
    showToast(result.accepted ? `${char.name} joined your Training Roster!` : result.reason);
    if (result.accepted) {
      dispatchTrainerEventDm({
        charId: params.charId,
        eventKind: 'recruitment-accepted',
        eventSummary: result.reason,
        context: { pitchStyle: params.pitchStyle, reason: result.reason },
        immediateFallback: result.dmReaction,
        milestoneKind: 'recruitment',
      });
    }
  };

  const handleTrainerTrain = (charId: string, stat: TrainingStatKey) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const gate = canPerformTrainerAction(currentTrainer, 'training', state.dayNumber, tr, epoch, stat);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Daily training limit reached.');
      showToast(gate.code === 'mandatory-race-due' ? 'Mandatory race due today!' : (gate.reason || 'Daily training limit reached.'));
      return;
    }
    const res = performTrainingSession(
      tr,
      stat,
      state.dayNumber,
      currentPeriod,
      Math.random,
      undefined,
      { epochDateKey: epoch }
    );
    const reactionKind: TrainerEventKind = res.careerEnding
      ? 'career-ending-injury'
      : res.newCondition
        ? 'injury'
        : res.failed
          ? 'training-failed'
          : 'training';
    const reactionLine = buildCharacterEventDmFallback(charId, reactionKind, { statLabel: stat });
    const objResult = evaluateTraineeObjectives(res.trainee, state.dayNumber, {
      affinity: state.relations[charId]?.affinity || 0,
    });
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = objResult.trainee;
      nextTrainer.reputation = Math.max(0, Math.min(100, nextTrainer.reputation + res.reputationDelta));
      nextTrainer.totalActionsCompleted += 1;
      nextTrainer.dailyActions = recordTrainerAction(nextTrainer, 'training', prev.dayNumber);
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: res.careerEnding ? 'retirement' : res.newCondition ? 'injury' : 'training',
        title: res.careerEnding
          ? 'Career-Ending Injury (Retired Safely)'
          : res.failed
            ? `Training Setback (${stat})`
            : `Training: ${stat}`,
        text: reactionLine,
        detail: res.summary,
        expandedDialogue: res.careerEnding ? reactionLine : undefined,
      });
      let nextRelations = applyBondDeltaToRelation(
        prev.relations,
        charId,
        res.bondDelta,
        res.summary,
        true
      );
      nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelations,
        charId,
        objResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        relations: nextRelations,
      };
    });
    setTrainerStatusBanner(res.summary);
    if (res.careerEnding) {
      showToast('Non-fatal career-ending injury — trainee retired safely.');
      dispatchTrainerEventDm({
        charId,
        eventKind: 'career-ending-injury',
        eventSummary: res.summary,
        immediateFallback: reactionLine,
      });
    } else {
      showToast(res.failed ? `Training failed (${stat})` : `+${res.skillPointsDelta} SP (${stat})`);
    }
  };

  const handleAdvanceTrainerDay = (charId?: string) => {
    const currentTrainer = ensureTrainerState(state);
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const guard = canAdvanceTrainerDay(currentTrainer, state.dayNumber, epoch);
    if (!guard.allowed && !guard.medicalHoldCanDefer) {
      const msg = guard.reason || 'Cannot advance day while a mandatory career race is scheduled today.';
      setTrainerStatusBanner(msg);
      showToast('Mandatory race due today!');
      return;
    }
    const targetCharId = charId || Object.keys(currentTrainer.trainees)[0];
    const targetTr = targetCharId ? currentTrainer.trainees[targetCharId] : undefined;
    const nextDay = state.dayNumber + 1;
    let summary = `Advanced to Day ${nextDay}. Daily training, outing, and race slots are reset, and temporary effects ticked down.`;
    let restEnergyDelta = 0;

    setState((prev) => {
      let nextTrainer = ensureTrainerState(prev);
      const innerGuard = canAdvanceTrainerDay(nextTrainer, prev.dayNumber, epoch);
      if (!innerGuard.allowed && !innerGuard.medicalHoldCanDefer) return prev;
      if (targetTr && targetCharId && !isTraineeRetired(targetTr)) {
        const res = performRestDay(targetTr, prev.dayNumber, currentPeriod);
        restEnergyDelta = res.energyDelta;
        summary = `${res.summary} Advanced to Day ${nextDay} (daily slots reset).`;
        nextTrainer.trainees[targetCharId] = res.trainee;
        nextTrainer.totalActionsCompleted += 1;
      }
      nextTrainer = advanceTrainerDay(nextTrainer, nextDay, {
        currentDay: prev.dayNumber,
        epochDateKey: epoch,
        forceSkipMandatory: Boolean(innerGuard.medicalHoldCanDefer),
      });
      if (innerGuard.medicalHoldCanDefer) {
        summary = `${summary} (Medical Hold: scheduled race deferred safely to protect recovery.)`;
      }
      const restLine = targetCharId
        ? buildCharacterEventDmFallback(targetCharId, 'rest', {})
        : 'Fresh morning at Tracen Academy — all daily slots are open again.';
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: nextDay,
        period: 'morning',
        speaker: targetCharId ? 'trainee' : 'tazuna',
        charId: targetCharId,
        category: 'rest',
        title: `Rest Day → Day ${nextDay}`,
        text: restLine,
        detail: summary,
      });
      const feedSync = syncFeedForDayTransition(prev, {
        fromDay: prev.dayNumber,
        toDay: nextDay,
      });
      return {
        ...prev,
        dayNumber: nextDay,
        timeOfDayHour: 8,
        postsTowardNextDay: 0,
        umaFollowerCounts: bumpUmaFollowerCounts(prev.umaFollowerCounts, { daysPassed: 1 }),
        posts: feedSync.posts,
        trends: feedSync.trends,
        feedLifecycle: feedSync.feedLifecycle,
        trainer: nextTrainer,
      };
    });
    setTrainerStatusBanner(summary);
    showToast(
      restEnergyDelta > 0
        ? `Rested (+${restEnergyDelta} Energy) · Day ${nextDay}`
        : `Advanced to Day ${nextDay}`
    );
  };

  const handleTrainerRest = (charId: string) => {
    handleAdvanceTrainerDay(charId);
  };

  const handleReassessTraineeInjury = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = reassessTraineeMedicalCondition(tr, state.dayNumber);
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      if (res.assessment) {
        nextTrainer.careerLog = appendCareerLog(nextTrainer, {
          dayNumber: prev.dayNumber,
          period: currentPeriod,
          speaker: 'system',
          charId,
          category: 'infirmary',
          title: `Medical Reassessment: ${res.assessment.diagnosis}`,
          text: res.note,
        });
      }
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(res.note);
    showToast('Medical condition reassessed');
  };

  const handleTrainerInfirmary = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const gate = canPerformTrainerAction(currentTrainer, 'infirmary', state.dayNumber, tr);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Infirmary visit is not available right now.');
      showToast(gate.reason || 'Infirmary visit is not available right now.');
      return;
    }
    const res = visitInfirmary(tr, state.dayNumber, currentPeriod);
    if (!res.ok) {
      const msg = res.reason || res.summary || 'Infirmary is only for active medical conditions.';
      setTrainerStatusBanner(msg);
      showToast(msg);
      return;
    }
    const reactionLine = buildCharacterEventDmFallback(charId, 'infirmary', {});
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.totalActionsCompleted += 1;
      nextTrainer.dailyActions = recordTrainerAction(nextTrainer, 'infirmary', prev.dayNumber);
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'infirmary',
        title: 'Infirmary Visit',
        text: reactionLine,
        detail: res.summary,
      });
      return { ...prev, trainer: nextTrainer };
    });
      setTrainerStatusBanner(res.summary);
      showToast(
        res.treatmentFailed
          ? `Treatment failed (+${res.energyDelta} Energy)`
          : res.curedNames.length
            ? `Cured: ${res.curedNames.join(', ')}`
            : 'Infirmary treatment progressed'
      );
    };

  const handleTrainerLearnSkill = (charId: string, skillId: string) => {
    const tr = ensureTrainerState(state).trainees[charId];
    if (!tr) return;
    const res = learnTraineeSkill(tr, skillId, state.dayNumber, currentPeriod);
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Cannot learn skill.');
      return;
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'skill',
        title: 'Learned Skill',
        text: buildCharacterEventDmFallback(charId, 'skill', {}),
        detail: res.summary,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(res.summary);
    showToast(res.summary);
  };

  const handleTrainerEvolveSkill = (charId: string, evolvedSkillId: string) => {
    const tr = ensureTrainerState(state).trainees[charId];
    if (!tr) return;
    const res = evolveTraineeSkill(tr, evolvedSkillId, state.dayNumber, currentPeriod);
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Cannot evolve skill.');
      showToast(res.reason || 'Cannot evolve skill.');
      return;
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'skill',
        title: 'Skill Evolved!',
        text: buildCharacterEventDmFallback(charId, 'skill', {}),
        detail: res.summary,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(res.summary);
    showToast(res.summary);
  };

  const handleTrainerRemoveNegativeSkill = (charId: string, conditionId: string) => {
    const tr = ensureTrainerState(state).trainees[charId];
    if (!tr) return;
    const res = removeNegativeSkillWithSp(tr, conditionId, state.dayNumber, currentPeriod);
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Cannot remove negative skill.');
      showToast(res.reason || 'Cannot remove negative skill.');
      return;
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'system',
        charId,
        category: 'skill',
        title: `Removed Negative Skill: ${res.removedCondition?.name || conditionId}`,
        text: res.summary,
        detail: `Spent ${res.spSpent} SP · Remaining ${res.remainingSp} SP`,
        dedupeKey: `neg-rm:${charId}:${conditionId}:${prev.dayNumber}:${res.remainingSp}`,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(res.summary);
    showToast(res.summary);
  };

  const handleTrainerRecreation = (
    charId: string,
    activityId: Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>
  ) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const gate = canPerformTrainerAction(currentTrainer, 'recreation', state.dayNumber, tr);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Daily outing limit reached.');
      showToast(gate.reason || 'Daily outing limit reached.');
      return;
    }
    const res = performRecreation(tr, activityId, state.dayNumber, currentPeriod);
    const objResult = evaluateTraineeObjectives(res.trainee, state.dayNumber, {
      affinity: (state.relations[charId]?.affinity || 0) + res.bondDelta,
    });
    const line = buildCharacterEventDmFallback(charId, 'recreation', {
      activityLabel: res.activityLabel,
    });
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = objResult.trainee;
      nextTrainer.totalActionsCompleted += 1;
      nextTrainer.dailyActions = recordTrainerAction(nextTrainer, 'recreation', prev.dayNumber);
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'recreation',
        title: res.activityLabel,
        text: line,
        detail: res.summary,
      });
      let nextRelations = applyBondDeltaToRelation(
        prev.relations,
        charId,
        res.bondDelta,
        res.summary,
        true
      );
      nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelations,
        charId,
        objResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        relations: nextRelations,
      };
    });
    setTrainerStatusBanner(res.summary);
    showToast(`${res.activityLabel} (+${res.bondDelta.toFixed(1)} Bond)`);
  };

  const handleTrainerShrine = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const gate = canPerformTrainerAction(currentTrainer, 'shrine', state.dayNumber, tr);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Special outing already used today.');
      showToast(gate.reason || 'Special outing already used today.');
      return;
    }
    const res = visitShrine(tr, state.dayNumber, currentPeriod);
    const objResult = evaluateTraineeObjectives(res.trainee, state.dayNumber, {
      affinity: (state.relations[charId]?.affinity || 0) + res.bondDelta,
    });
    const line = buildCharacterEventDmFallback(charId, 'shrine', {
      fortuneLabel: res.fortune.label,
    });
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = objResult.trainee;
      nextTrainer.lastShrineDay = prev.dayNumber;
      nextTrainer.lastSpecialRecreationDay = prev.dayNumber;
      nextTrainer.totalActionsCompleted += 1;
      nextTrainer.dailyActions = recordTrainerAction(nextTrainer, 'shrine', prev.dayNumber);
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'shrine',
        title: `Shrine: ${res.fortune.label}`,
        text: line,
        detail: res.summary,
      });
      let nextRelations = applyBondDeltaToRelation(
        prev.relations,
        charId,
        res.bondDelta,
        res.summary,
        true
      );
      nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelations,
        charId,
        objResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        relations: nextRelations,
      };
    });
    setTrainerStatusBanner(res.summary);
    showToast(`Shrine: ${res.fortune.jpLabel} (${res.fortune.label})`);
  };

  const handleTrainerCraneGame = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const gate = canPerformTrainerAction(currentTrainer, 'crane-game', state.dayNumber, tr);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Special outing already used today.');
      showToast(gate.reason || 'Special outing already used today.');
      return;
    }
    const res = playCraneGameSession(currentTrainer, tr, state.dayNumber, currentPeriod);
    const hasOwnPlushie = res.session.rounds.some((r) =>
      r.caught.some((p) => p.charId === charId)
    );
    const objResult = evaluateTraineeObjectives(res.trainee, state.dayNumber, {
      hasOwnPlushie,
      affinity: (state.relations[charId]?.affinity || 0) + res.session.bondDelta,
    });
    setTrainerLastCraneSession(res.session);
    setState((prev) => {
      const nextTrainer = {
        ...res.trainer,
        lastSpecialRecreationDay: prev.dayNumber,
        trainees: {
          ...res.trainer.trainees,
          [charId]: objResult.trainee,
        },
        dailyActions: recordTrainerAction(res.trainer, 'crane-game', prev.dayNumber),
      };
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'crane-game',
        title:
          res.session.tier === 'big-win'
            ? `Crane Game BIG WIN (${res.session.totalPrizes})`
            : `Crane Game (${res.session.totalPrizes} won)`,
        text: res.session.reactionText,
        detail: res.session.summary,
        expandedDialogue: res.session.reactionText,
      });
      let nextRelations = applyBondDeltaToRelation(
        prev.relations,
        charId,
        res.session.bondDelta,
        res.session.summary,
        true
      );
      nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelations,
        charId,
        objResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        relations: nextRelations,
      };
    });
    setTrainerStatusBanner(res.session.summary);
    showToast(
      res.session.tier === 'big-win'
        ? `BIG WIN! ${res.session.totalPrizes} plushies caught!`
        : res.session.totalPrizes > 0
          ? `Caught ${res.session.totalPrizes} plushie${res.session.totalPrizes === 1 ? '' : 's'}!`
          : 'Crane game missed all 3 rounds!'
    );
  };

  const handleTrainerLottery = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const gate = canPerformTrainerAction(currentTrainer, 'lottery', state.dayNumber, tr);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Special outing already used today.');
      showToast(gate.reason || 'Special outing already used today.');
      return;
    }
    const res = drawLottery(currentTrainer, tr, state.dayNumber, currentPeriod);
    const objResult = evaluateTraineeObjectives(res.trainee, state.dayNumber, {
      affinity: (state.relations[charId]?.affinity || 0) + res.bondDelta,
    });
    const line = buildCharacterEventDmFallback(
      charId,
      res.wonHotSpringTicket ? 'hot-spring-ticket' : 'lottery',
      { prizeName: res.prize.name }
    );
    setState((prev) => {
      const nextTrainer = {
        ...res.trainer,
        lastSpecialRecreationDay: prev.dayNumber,
        trainees: {
          ...res.trainer.trainees,
          [charId]: objResult.trainee,
        },
        dailyActions: recordTrainerAction(res.trainer, 'lottery', prev.dayNumber),
      };
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'lottery',
        title: `Town Lottery: ${res.prize.name}`,
        text: line,
        detail: res.summary,
      });
      let nextRelations = applyBondDeltaToRelation(
        prev.relations,
        charId,
        res.bondDelta,
        res.summary,
        true
      );
      nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelations,
        charId,
        objResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        relations: nextRelations,
      };
    });
    setTrainerStatusBanner(res.summary);
    showToast(
      res.wonHotSpringTicket
        ? 'GRAND PRIZE: Hot Spring Ticket!!'
        : `Lottery: ${res.prize.name}`
    );
    if (res.wonHotSpringTicket) {
      dispatchTrainerEventDm({
        charId,
        eventKind: 'hot-spring-ticket',
        eventSummary: res.summary,
        context: { prizeName: res.prize.name },
        milestoneKind: 'activity',
      });
    }
  };

  const handleTrainerUseInventoryItem = (charId: string, itemId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = useInventoryItemOnTrainee(
      currentTrainer,
      tr,
      itemId,
      state.dayNumber,
      currentPeriod
    );
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Could not use item.');
      return;
    }
    const nextTr = res.trainer.trainees[charId] || res.trainee;
    const objResult = evaluateTraineeObjectives(nextTr, state.dayNumber, {
      affinity: (state.relations[charId]?.affinity || 0) + res.bondDelta,
    });
    setState((prev) => {
      const nextTrainer = {
        ...res.trainer,
        trainees: {
          ...res.trainer.trainees,
          [charId]: objResult.trainee,
        },
        careerLog: appendCareerLog(res.trainer, {
          dayNumber: prev.dayNumber,
          period: currentPeriod,
          speaker: 'trainee',
          charId,
          category: res.summary.startsWith('Gifted') ? 'gift' : 'item',
          title: res.summary.startsWith('Gifted') ? 'Gift Given!' : 'Item Used',
          text: res.summary,
        }),
      };
      let nextRelations =
        res.bondDelta > 0
          ? applyBondDeltaToRelation(prev.relations, charId, res.bondDelta, res.summary, true)
          : prev.relations;
      nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelations,
        charId,
        objResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        relations: nextRelations,
      };
    });
    setTrainerStatusBanner(res.summary);
    showToast(res.summary.slice(0, 72));
  };

  const handleTrainerRetire = (charId: string, reason?: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr || isTraineeRetired(tr)) return;
    const res = retireTrainee(tr, 'manual', state.dayNumber, currentPeriod, reason);
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'retirement',
        title: `Retired: ${CHARACTER_BY_ID[charId]?.name || charId}`,
        text: res.dmMessage,
        detail: res.summary,
        expandedDialogue: res.dmMessage,
      });
      const nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: prev.relations,
        charId,
        objResult: res.objectiveResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return { ...prev, trainer: nextTrainer, relations: nextRelations };
    });
    setTrainerStatusBanner(res.summary);
    showToast(`${CHARACTER_BY_ID[charId]?.name || charId} retired — history & DMs preserved.`);
    dispatchTrainerEventDm({
      charId,
      eventKind: 'retired',
      eventSummary: res.summary,
      immediateFallback: res.dmMessage,
    });
  };

  const handleTrainerCompleteScenario = (charId: string, scenarioId: ScenarioId) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = completeScenario(tr, scenarioId, state.dayNumber, currentPeriod);
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.reputation = Math.max(0, Math.min(100, nextTrainer.reputation + 4));
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'objective',
        title: `Scenario Complete: ${scenarioId.toUpperCase()}`,
        text: res.dmMessage,
        detail: res.summary,
        expandedDialogue: res.dmMessage,
      });
      const nextRelations = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: prev.relations,
        charId,
        objResult: res.objectiveResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
      });
      return { ...prev, trainer: nextTrainer, relations: nextRelations };
    });
    setTrainerStatusBanner(res.summary);
    showToast(`Scenario complete! Post-career story unlocked.`);
    dispatchTrainerEventDm({
      charId,
      eventKind: 'scenario-completed',
      eventSummary: res.summary,
      immediateFallback: res.dmMessage,
    });
  };

  const handleTrainerAdvanceRomanticScene = (
    charId: string,
    sceneId: string,
    choiceId: string
  ) => {
    if (isProtectedCharacter(charId)) {
      const msg = 'Protected Junior Division character — strictly platonic mentorship only.';
      setTrainerStatusBanner(msg);
      showToast(msg);
      return;
    }
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const rel = state.relations[charId];
    const dims = rel?.advancedDimensions
      ? normalizeAdvancedDimensions(rel.advancedDimensions)
      : undefined;
    const res = advanceRomanticRouteScene({
      trainee: tr,
      sceneId,
      choiceId,
      bond: Number(rel?.affinity || 0),
      dimensions: dims,
      dayNumber: state.dayNumber,
      period: currentPeriod,
    });
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Story chapter requirements not yet met.');
      showToast(res.reason || 'Story chapter locked.');
      return;
    }
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'romance',
        title: res.endingKind ? `Route Ending (${res.endingKind})` : 'Story Route Chapter',
        text: res.outcomeText,
        expandedDialogue: res.outcomeText,
        createdAt: nowIso,
      });
      const prevRel = prev.relations[charId];
      const nextRelations = { ...prev.relations };
      if (prevRel && Object.keys(res.dimensionShifts).length > 0) {
        const nextDims = normalizeAdvancedDimensions(prevRel.advancedDimensions);
        for (const [k, delta] of Object.entries(res.dimensionShifts) as Array<
          [RelationshipDimensionKey, number]
        >) {
          if (typeof delta !== 'number' || !Number.isFinite(delta)) continue;
          if ((k as string) === 'sexualInterest') continue;
          nextDims[k] = clampDimScore(nextDims[k] + delta);
        }
        nextDims.updatedAt = nowIso;
        nextRelations[charId] = {
          ...prevRel,
          advancedDimensions: nextDims,
          lastReason: res.outcomeText.slice(0, 140),
        };
      }
      return { ...prev, trainer: nextTrainer, relations: nextRelations };
    });
    setTrainerStatusBanner(res.outcomeText);
    showToast(res.endingKind ? `Story ending reached: ${res.endingKind}!` : 'Story chapter completed!');
  };

  const handleTriggerCareerEvent = async (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    if (isTraineeRetired(tr)) {
      const msg = `${CHARACTER_BY_ID[charId]?.name || charId} is retired — active career events are paused.`;
      setTrainerStatusBanner(msg);
      showToast(msg);
      return;
    }
    if (currentTrainer.activeCareerEvent) {
      setTrainerStatusBanner(`Resolve active event first: ${currentTrainer.activeCareerEvent.title}`);
      showToast('Resolve the active event first.');
      return;
    }
    if (currentTrainer.lastCareerEventCheckDay === state.dayNumber) {
      const msg = 'Already checked for a career event today — rest to advance to the next day.';
      setTrainerStatusBanner(msg);
      showToast(msg);
      return;
    }
    let pickedEvent = null;
    try {
      const res = await apiGenerateCareerEvent({
        trainer: currentTrainer,
        trainee: tr,
        dayNumber: state.dayNumber,
      });
      pickedEvent = res.event;
    } catch {
      pickedEvent = pickDynamicCareerEvent({
        trainer: currentTrainer,
        trainee: tr,
        dayNumber: state.dayNumber,
      });
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.lastCareerEventCheckDay = prev.dayNumber;
      if (pickedEvent) {
        nextTrainer.activeCareerEvent = pickedEvent;
      }
      return { ...prev, trainer: nextTrainer };
    });
    if (!pickedEvent) {
      showToast('No career event triggered today.');
      return;
    }
    setTrainerStatusBanner(`Event: ${pickedEvent.title}`);
  };

  const handleResolveCareerEvent = (choiceId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const ev = currentTrainer.activeCareerEvent;
    if (!ev) return;
    const tr = currentTrainer.trainees[ev.charId];
    if (!tr) return;
    const res = resolveCareerEventChoice({
      trainer: currentTrainer,
      trainee: tr,
      event: ev,
      choiceId,
      dayNumber: state.dayNumber,
      period: currentPeriod,
    });
    if (!res.ok) {
      setTrainerStatusBanner(res.summary || 'This event reward was already claimed.');
      showToast(res.summary || 'Event already resolved.');
      return;
    }
    setState((prev) => ({
      ...prev,
      trainer: { ...res.trainer, lastCareerEventCheckDay: prev.dayNumber },
      relations:
        res.bondDelta !== 0
          ? applyBondDeltaToRelation(prev.relations, ev.charId, res.bondDelta, res.summary, true)
          : prev.relations,
    }));
    setTrainerStatusBanner(`${ev.title}: ${res.summary}`);
    showToast(`${ev.title} resolved!`);
    if (ev.kind === 'valentine' || ev.kind === 'birthday') {
      dispatchTrainerEventDm({
        charId: ev.charId,
        eventKind: 'recreation',
        eventSummary: `${ev.title}: ${res.summary}`,
        immediateFallback: ev.dialogue,
        milestoneKind: 'activity',
      });
    }
  };

  const handleLockPaddockCall = (
    charId: string,
    raceId: string,
    choice: 'calm' | 'hype' | 'tactical'
  ) => {
    const currentTrainer = ensureTrainerState(state);
    const res = lockPaddockCall(currentTrainer, {
      charId,
      raceId,
      choice,
      dayNumber: state.dayNumber,
    });
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Paddock call already locked.');
      return;
    }
    setState((prev) => ({
      ...prev,
      trainer: {
        ...res.trainer,
        careerLog: appendCareerLog(res.trainer, {
          dayNumber: prev.dayNumber,
          period: currentPeriod,
          speaker: 'trainer',
          charId,
          category: 'paddock',
          title: `Paddock Call Locked`,
          text: `Instructed ${CHARACTER_BY_ID[charId]?.name || charId}: ${choice.toUpperCase()}.`,
        }),
      },
    }));
    showToast(`Paddock call locked: ${choice}`);
  };

  const commitPendingRaceSession = (targetOutcome: RaceDayOutcome) => {
    const session = pendingRaceSessionRef.current;
    const key = makeRaceCommitKey(targetOutcome);
    if (!session || session.commitKey !== key || committedRaceKeysRef.current.has(key)) {
      return;
    }
    committedRaceKeysRef.current.add(key);
    pendingRaceSessionRef.current = null;

    const {
      charId,
      race,
      outcome,
      combinedObjResult,
      lockedRes,
      effectiveEncouragement,
      simDateKey,
    } = session;

    setTrainerLastRaceOutcome(outcome);
    const formattedGrade = outcome.gradeLabel || getRaceGradeLabel(race.grade, outcome.country);
    const statRewardParts = (['speed', 'stamina', 'power', 'guts', 'wit'] as TrainingStatKey[])
      .filter((k) => (outcome.statGain[k] || 0) > 0)
      .map((k) => `+${outcome.statGain[k]} ${k[0].toUpperCase() + k.slice(1)}`);
    const raceRewardLine = `Rewards: ${statRewardParts.join(', ')} · +${outcome.skillPointsGain} SP · +${outcome.bondDelta.toFixed(1)} Bond`;

    setState((prev) => {
      const nextTrainer = ensureTrainerState({ trainer: lockedRes.trainer });
      nextTrainer.trainees[charId] = combinedObjResult.trainee;
      nextTrainer.reputation = Math.max(0, Math.min(100, nextTrainer.reputation + outcome.reputationDelta));
      nextTrainer.totalActionsCompleted += 1;
      nextTrainer.dailyActions = recordTrainerAction(nextTrainer, 'race', prev.dayNumber);
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        simDateKey,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: outcome.isInternational ? 'international' : 'race',
        title: `${race.name} (${formattedGrade}) — #${outcome.finishPosition}/${outcome.fieldSize}`,
        text: outcome.reactionText,
        detail: [
          `${race.surface} ${race.distance} (${simDateKey})`,
          raceRewardLine,
          outcome.rivalNote,
          outcome.negativeConditionAcquired
            ? `Acquired Negative Skill: ${outcome.negativeConditionAcquired.name}`
            : undefined,
          outcome.injurySustained
            ? `Post-Race Medical Assessment: ${outcome.injurySustained.diagnosis} (${outcome.injurySustained.severity})`
            : undefined,
        ]
          .filter(Boolean)
          .join(' · '),
        dedupeKey: `race:${charId}:${prev.dayNumber}:${outcome.occurrenceKey || race.id}`,
      });
      if (outcome.injurySustained) {
        const injLine = buildCharacterEventDmFallback(
          charId,
          outcome.injurySustained.isCareerEnding ? 'career-ending-injury' : 'injury',
          {}
        );
        nextTrainer.careerLog = appendCareerLog(nextTrainer, {
          dayNumber: prev.dayNumber,
          simDateKey,
          period: currentPeriod,
          speaker: 'trainee',
          charId,
          category: outcome.injurySustained.isCareerEnding ? 'retirement' : 'injury',
          title: outcome.injurySustained.isCareerEnding
            ? `Career-Ending Injury (Safe Retirement): ${outcome.injurySustained.diagnosis}`
            : `Medical Hold: ${outcome.injurySustained.diagnosis}`,
          text: injLine,
          detail: `${outcome.injurySustained.explanation} ${outcome.injurySustained.recommendedTreatment}`,
          dedupeKey: `race-inj:${charId}:${prev.dayNumber}:${outcome.injurySustained.id}`,
        });
      }

      const prevRaceRecList = Array.isArray(prev.raceRecords?.[race.id])
        ? prev.raceRecords[race.id]
        : [];
      const nextRaceRecords: WorldState['raceRecords'] = {
        ...(prev.raceRecords || {}),
        [race.id]: [
          ...prevRaceRecList.filter((rec) => rec.charId !== charId),
          {
            charId,
            raceId: race.id,
            status: outcome.status,
            finishPosition: outcome.finishPosition,
            simDateKey,
            recordedAt: outcome.recordedAt,
          },
        ],
      };
      const raceReason = `${race.name} finish #${outcome.finishPosition}/${outcome.fieldSize}`;
      const rivalUpdates = (outcome.encounteredRivalIds || [])
        .filter((rid) => rid !== charId && prev.relations[rid])
        .slice(0, 2)
        .map((rid) => ({
          authorId: rid,
          affinityDelta: outcome.finishPosition === 1 ? 0.6 : 0.4,
          reason: `Raced against ${CHARACTER_BY_ID[charId]?.name || charId} in ${race.name}`,
          memory: `Faced ${CHARACTER_BY_ID[charId]?.name || charId} at ${race.name} (${formattedGrade})`,
          interactionType: 'casual_chat' as const,
          triggerMessage: `${race.name} rival duel`,
          currentDay: prev.dayNumber,
        }));
      const raceApplied = applyRelationUpdatesToMap(prev.relations, [
        {
          authorId: charId,
          affinityDelta: outcome.bondDelta,
          reason: raceReason,
          memory: raceReason,
          interactionType: outcome.finishPosition === 1 ? 'race_victory' : outcome.finishPosition > 5 ? 'race_defeat_support' : 'training_guidance',
          triggerMessage: `${race.name} (${effectiveEncouragement} call)`,
          currentDay: prev.dayNumber,
        },
        ...rivalUpdates,
      ]);
      let nextRelationsAfterRace = raceApplied.relations;
      const nextRaceRel = nextRelationsAfterRace[charId];
      const raceEvolved = nextRaceRel
        ? evolveRelationshipLabelAfterMilestone({
            relation: nextRaceRel,
            isTrainee: true,
            milestoneKind: outcome.status === 'won' ? 'race-win' : 'bond-milestone',
          })
        : null;
      if (nextRaceRel && raceEvolved?.changed) {
        nextRelationsAfterRace = {
          ...nextRelationsAfterRace,
          [charId]: { ...nextRaceRel, statusLabel: raceEvolved.nextLabel },
        };
      }
      nextRelationsAfterRace = applyObjectiveCompletionSideEffects({
        nextTrainer,
        relations: nextRelationsAfterRace,
        charId,
        objResult: combinedObjResult,
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        simDateKey,
      });
      const raceFeedSync = generatePostRaceSocialWave(prev, {
        trainee: combinedObjResult.trainee,
        race,
        outcome,
        newlyCompletedObjectives: combinedObjResult.newlyCompleted,
        dayNumber: prev.dayNumber,
        nowIso: outcome.recordedAt,
      });
      return {
        ...prev,
        trainer: nextTrainer,
        raceRecords: nextRaceRecords,
        relations: nextRelationsAfterRace,
        posts: raceFeedSync.posts,
        trends: raceFeedSync.trends,
        feedLifecycle: raceFeedSync.feedLifecycle,
        activityLog: prependActivityLog(prev.activityLog, {
          kind: 'event',
          title: `${race.name} (${formattedGrade})`,
          promptText: `Entered ${CHARACTER_BY_ID[charId]?.name || charId} in ${race.name} (${race.distance})`,
          featuredCharId: charId,
          summary: outcome.suitabilitySummary || raceReason,
          reputationDelta: outcome.reputationDelta || undefined,
          reputationReason: outcome.reputationDelta ? raceReason : undefined,
          dayNumber: prev.dayNumber,
          changes: raceApplied.changes,
          dimensionChanges: raceApplied.dimensionChanges,
        }),
      };
    });
    setTrainerStatusBanner(
      outcome.injurySustained
        ? `${race.name} (${formattedGrade}): #${outcome.finishPosition}/${outcome.fieldSize} · Medical Assessment: ${outcome.injurySustained.diagnosis}`
        : `${race.name} (${formattedGrade}): Finished #${outcome.finishPosition}/${outcome.fieldSize}`
    );
    showToast(
      outcome.injurySustained
        ? `${race.name}: #${outcome.finishPosition} · Medical Hold`
        : `${race.name}: #${outcome.finishPosition}!`
    );
    // Only send DM on race victories or major medical holds AFTER broadcast completes or skips
    if (outcome.injurySustained && (outcome.injurySustained.isCareerEnding || outcome.injurySustained.severity === 'severe-injury')) {
      const injDm = buildCharacterEventDmFallback(
        charId,
        outcome.injurySustained.isCareerEnding ? 'career-ending-injury' : 'injury',
        {}
      );
      dispatchTrainerEventDm({
        charId,
        eventKind: outcome.injurySustained.isCareerEnding ? 'career-ending-injury' : 'injury',
        eventSummary: outcome.injurySustained.explanation,
        immediateFallback: injDm,
      });
    } else if (outcome.status === 'won') {
      dispatchTrainerEventDm({
        charId,
        eventKind: 'race-win',
        eventSummary: `${race.name} (${formattedGrade}, ${outcome.country || 'Japan'} — ${outcome.racetrack || race.racetrack}): Finished #${outcome.finishPosition}/${outcome.fieldSize}.`,
        context: {
          raceName: race.name,
          finishPosition: outcome.finishPosition,
          country: outcome.country || 'Japan',
          racetrack: outcome.racetrack || race.racetrack,
          gradeLabel: formattedGrade,
          isInternational: outcome.isInternational ? 1 : 0,
        },
        immediateFallback: outcome.reactionText,
        milestoneKind: 'race-win',
      });
    }
  };

  const handleDismissPendingBroadcast = () => {
    if (pendingRaceSessionRef.current) {
      commitPendingRaceSession(pendingRaceSessionRef.current.outcome);
    }
    setPendingBroadcastOutcome(null);
  };

  const handleTrainerRunRace = (params: {
    charId: string;
    raceId: string;
    encouragement: 'calm' | 'hype' | 'tactical';
  }) => {
    if (pendingRaceSessionRef.current) {
      return;
    }
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[params.charId];
    const race = getAnyRaceById(params.raceId);
    if (!tr || !race) return;
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const eligibility = getRaceEligibility({
      trainee: tr,
      race,
      dayNumber: state.dayNumber,
      epochDateKey: epoch,
      trainer: currentTrainer,
    });
    if (!eligibility.canEnter) {
      setTrainerStatusBanner(eligibility.reason || `Cannot enter ${race.name}: ${eligibility.label}`);
      showToast(eligibility.label);
      return;
    }
    const gate = canPerformTrainerAction(currentTrainer, 'race', state.dayNumber, tr);
    if (!gate.ok) {
      setTrainerStatusBanner(gate.reason || 'Race entry is not available right now.');
      showToast(gate.reason || 'Race entry is not available right now.');
      return;
    }
    const lockedRes = lockPaddockCall(currentTrainer, {
      charId: params.charId,
      raceId: params.raceId,
      choice: params.encouragement,
      dayNumber: state.dayNumber,
    });
    const effectiveEncouragement = lockedRes.call.choice;
    const simDateKey = dayNumberToSimDate(state.dayNumber, epoch).dateKey;
    const simRes = simulateRaceDay({
      trainee: tr,
      race,
      encouragement: effectiveEncouragement,
      paddockCallLocked: true,
      dayNumber: state.dayNumber,
      epochDateKey: epoch,
      simDateKey,
      affinity: Number(state.relations[params.charId]?.affinity || 0),
    });
    const outcome = simRes.outcome;
    const postAffinityObjResult = evaluateTraineeObjectives(simRes.trainee, state.dayNumber, {
      affinity: Number(state.relations[params.charId]?.affinity || 0) + outcome.bondDelta,
    });

    // Combine objective completions from both race completion & post-race bond increase cleanly (deduped)
    const seenObjIds = new Set<string>();
    const combinedNewlyCompleted = [
      ...simRes.objectiveResult.newlyCompleted,
      ...postAffinityObjResult.newlyCompleted,
    ].filter((o) => {
      if (seenObjIds.has(o.id)) return false;
      seenObjIds.add(o.id);
      return true;
    });
    const combinedObjResult: ReturnType<typeof evaluateTraineeObjectives> = {
      trainee: postAffinityObjResult.trainee,
      newlyCompleted: combinedNewlyCompleted,
      totalSkillPointsDelta:
        simRes.objectiveResult.totalSkillPointsDelta + postAffinityObjResult.totalSkillPointsDelta,
      totalBondDelta:
        Math.round((simRes.objectiveResult.totalBondDelta + postAffinityObjResult.totalBondDelta) * 10) / 10,
      totalReputationDelta:
        Math.round((simRes.objectiveResult.totalReputationDelta + postAffinityObjResult.totalReputationDelta) * 10) / 10,
      relationDimensionDeltas: Object.fromEntries(
        Array.from(
          new Set([
            ...Object.keys(simRes.objectiveResult.relationDimensionDeltas),
            ...Object.keys(postAffinityObjResult.relationDimensionDeltas),
          ])
        ).map((k) => [
          k,
          ((simRes.objectiveResult.relationDimensionDeltas as Record<string, number>)[k] || 0) +
            ((postAffinityObjResult.relationDimensionDeltas as Record<string, number>)[k] || 0),
        ])
      ),
      rewardSummaries: Array.from(
        new Set([...simRes.objectiveResult.rewardSummaries, ...postAffinityObjResult.rewardSummaries])
      ),
    };

    // Store computed race session and open broadcast IMMEDIATELY without publishing results until finish/skip
    pendingRaceSessionRef.current = {
      commitKey: makeRaceCommitKey(outcome),
      charId: params.charId,
      race,
      outcome,
      simRes,
      combinedObjResult,
      lockedRes,
      effectiveEncouragement,
      simDateKey,
      dayNumber: state.dayNumber,
    };
    setPendingBroadcastOutcome(outcome);
  };

  const handleCheckInvitations = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const epoch = state.simulationStartDate || DEFAULT_SIMULATION_START_DATE;
    const res = generateInternationalInvitationsForTrainee({
      trainee: tr,
      reputation: currentTrainer.reputation,
      dayNumber: state.dayNumber,
      epochDateKey: epoch,
      forceRefreshMandatory: true,
    });
    if (res.newInvitations.length === 0) {
      setTrainerStatusBanner(
        `No new international invitations available right now for ${CHARACTER_BY_ID[charId]?.name || charId}. Win more races or build Trainer Reputation to draw overseas selectors.`
      );
      showToast('No new overseas invites');
      return;
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      for (const inv of res.newInvitations) {
        nextTrainer.careerLog = appendCareerLog(nextTrainer, {
          dayNumber: prev.dayNumber,
          period: currentPeriod,
          speaker: 'system',
          charId,
          category: 'international',
          title: `Invitation: ${inv.title}`,
          text: inv.reactionLine || inv.description,
          detail: `${inv.country} · ${inv.seasonLengthDays}d stay`,
        });
      }
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(
      `Received ${res.newInvitations.length} new international invitation${res.newInvitations.length === 1 ? '' : 's'}!`
    );
    showToast(`${res.newInvitations.length} overseas invite${res.newInvitations.length === 1 ? '' : 's'} received`);
  };

  const handleDiscussInvitation = (charId: string, invitationId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = discussInternationalInvitation(tr, invitationId);
    if (!res.ok) return;
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'international',
        title: `Discussed: ${res.invitation?.title || 'Overseas Invite'}`,
        text: res.dialogue,
        detail: res.invitation?.discussionNote,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(`"${res.dialogue}"`);
    showToast('Invitation discussed');
  };

  const handleAcceptInvitation = (charId: string, invitationId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = acceptInternationalInvitation({
      trainee: tr,
      invitationId,
      dayNumber: state.dayNumber,
    });
    if (!res.ok || !res.trip) {
      setTrainerStatusBanner(res.reason || 'Could not accept invitation.');
      showToast(res.reason || 'Travel blocked');
      return;
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'travel',
        title: `Departed for ${res.trip!.country}`,
        text: res.dialogue,
        detail: `-${res.energyCost} Energy travel fatigue · Acclimation ${res.trip!.acclimationLevel}% · Return Day ${res.trip!.returnDay}`,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(
      `Arrived in ${res.trip.country}! (-${res.energyCost} Energy, Acclimation ${res.trip.acclimationLevel}%).`
    );
    showToast(`Traveled to ${res.trip.country}`);
    dispatchTrainerEventDm({
      charId,
      eventKind: 'overseas-arrival',
      eventSummary: `Accepted overseas invitation and arrived in ${res.trip.country} for ${res.trip.seasonLabel}.`,
      context: {
        country: res.trip.country,
        seasonLabel: res.trip.seasonLabel,
        isInternational: 1,
      },
      immediateFallback: res.trip.arrivalReaction || res.dialogue,
    });
  };

  const handleDeclineInvitation = (charId: string, invitationId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = declineInternationalInvitation(tr, invitationId);
    if (!res.ok) return;
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'international',
        title: 'Declined Overseas Invitation',
        text: res.dialogue,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(`"${res.dialogue}"`);
    showToast('Invitation declined');
  };

  const handleExtendOverseasTrip = (charId: string, extraDays = 30) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = extendOverseasTrip(tr, extraDays, state.dayNumber);
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Could not extend overseas stay.');
      showToast(res.reason || 'Extension unavailable');
      return;
    }
    const tripCountry = res.trainee.overseasTrip?.country || 'Overseas';
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'system',
        charId,
        category: 'travel',
        title: `Extended Stay in ${tripCountry} (+${res.addedDays}d)`,
        text: `Extended overseas training camp in ${tripCountry}. New scheduled return: Day ${res.newReturnDay}.`,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(
      `Extended overseas stay in ${tripCountry} by +${res.addedDays} days (Return Day ${res.newReturnDay}).`
    );
    showToast(`Extended stay in ${tripCountry} (+${res.addedDays}d)`);
  };

  const handleReturnToJapan = (charId: string) => {
    const currentTrainer = ensureTrainerState(state);
    const tr = currentTrainer.trainees[charId];
    if (!tr) return;
    const res = returnFromOverseasTrip(tr, state.dayNumber);
    if (!res.ok) {
      setTrainerStatusBanner(res.reason || 'Already in Japan.');
      return;
    }
    setState((prev) => {
      const nextTrainer = ensureTrainerState(prev);
      nextTrainer.trainees[charId] = res.trainee;
      nextTrainer.careerLog = appendCareerLog(nextTrainer, {
        dayNumber: prev.dayNumber,
        period: currentPeriod,
        speaker: 'trainee',
        charId,
        category: 'travel',
        title: `Returned from ${res.previousCountry || 'Overseas'}`,
        text: res.dialogue,
      });
      return { ...prev, trainer: nextTrainer };
    });
    setTrainerStatusBanner(`Returned to Tracen Academy from ${res.previousCountry}.`);
    showToast('Returned to Japan');
  };

  // Timezone-aware seasonal checks (Valentine's Day Feb 14 & optional Player Birthday MM-DD)
  useEffect(() => {
    if (activeTab !== 'trainer' || !isTracenTrainer) return;
    const currentTrainer = ensureTrainerState(state);
    if (currentTrainer.activeCareerEvent) return;
    const traineeIds = Object.keys(currentTrainer.trainees);
    if (traineeIds.length === 0) return;
    const now = new Date();
    const yearKey = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const todayMmDd = `${mm}-${dd}`;
    const celebrated = currentTrainer.celebratedEvents || {};

    if (todayMmDd === '02-14') {
      const seen = celebrated.valentineYears?.[yearKey] || [];
      const nextCharId = traineeIds.find((id) => !seen.includes(id));
      if (nextCharId) {
        const bond = Number(state.relations[nextCharId]?.affinity || 0);
        const ev = buildValentineEvent({
          charId: nextCharId,
          dayNumber: state.dayNumber,
          affinity: bond,
        });
        setState((prev) => {
          const nt = ensureTrainerState(prev);
          const prevSeen = nt.celebratedEvents?.valentineYears?.[yearKey] || [];
          nt.celebratedEvents = {
            ...(nt.celebratedEvents || {}),
            valentineYears: {
              ...(nt.celebratedEvents?.valentineYears || {}),
              [yearKey]: [...prevSeen, nextCharId],
            },
          };
          nt.activeCareerEvent = ev;
          return { ...prev, trainer: nt };
        });
        return;
      }
    }

    if (
      state.persona.birthday &&
      state.persona.birthday === todayMmDd &&
      !celebrated.birthdayYears?.[yearKey]
    ) {
      const firstId = traineeIds[0];
      const ev = buildPlayerBirthdayEvent({
        charId: firstId,
        trainerName: state.persona.displayName || 'Trainer',
        dayNumber: state.dayNumber,
      });
      setState((prev) => {
        const nt = ensureTrainerState(prev);
        nt.celebratedEvents = {
          ...(nt.celebratedEvents || {}),
          birthdayYears: {
            ...(nt.celebratedEvents?.birthdayYears || {}),
            [yearKey]: true,
          },
        };
        nt.activeCareerEvent = ev;
        return { ...prev, trainer: nt };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isTracenTrainer, state.persona.birthday]);

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof Home; badge?: number }> = [
    { id: 'feed', label: 'Home', icon: Home },
    { id: 'characters', label: 'Roster', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    ...(isTracenTrainer ? [{ id: 'trainer' as ActiveTab, label: 'Training', icon: Trophy }] : []),
    { id: 'activities', label: 'Plans', icon: CalendarHeart },
    { id: 'events', label: 'Events', icon: Compass },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs || undefined },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const pageTitle: Record<ActiveTab, string> = {
    feed: 'Home',
    characters: 'Characters',
    messages: 'Messages',
    trainer: 'Tracen Training',
    activities: 'Plans & Activities',
    events: 'Events',
    notifications: 'Notifications',
    profile: state.persona.displayName,
  };

  const selectedCharacter = selectedCharId ? CHARACTER_BY_ID[selectedCharId] : null;
  const globalOutfit = state.portraitStyle || 'racing';

  const quotedAuthorLabel = quotedPost
    ? quotedPost.authorId === 'user'
      ? state.persona.displayName
      : quotedPost.authorId === 'npc'
        ? quotedPost.npcAuthor?.name ?? 'Fan'
        : recentTimelineName(quotedPost.authorId)
    : '';

  const activeUniverse = universes.find((u) => u.id === activeUniverseId);

  if (!authChecked) {
    return (
      <div className="min-h-[100dvh] bg-white dark:bg-black flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#1D9BF0]" />
      </div>
    );
  }

  if (authConnectionError && !authUser) {
    return (
      <div className="min-h-[100dvh] bg-white dark:bg-black flex items-center justify-center p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="w-full max-w-[400px] rounded-3xl border border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-[#0E1013] p-6 text-center space-y-4 shadow-xl">
          <div className="text-[18px] font-extrabold text-[#0F1419] dark:text-white">
            Reconnecting to UmaX
          </div>
          <p className="text-[13px] text-[#536471] dark:text-[#8B98A5] leading-relaxed">
            {authConnectionError}. Your account was not signed out — please retry before creating a new account.
          </p>
          <button
            type="button"
            onClick={() => {
              setAuthChecked(false);
              void bootstrapAuthSession();
            }}
            className="w-full py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry connection
          </button>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <AuthModal
        hasLegacyLocalSave={hasLegacyLocalSave}
        initialUsername={lastAuthUsernameRef.current}
        sessionNotice={sessionExpiredNotice}
        onAuthenticated={async (user, options) => {
          setAuthConnectionError(null);
          setSessionExpiredNotice(null);
          lastAuthUsernameRef.current = user.username;
          setAuthUser(user);
          await loadAccountUniverses(user, {
            importLegacyLocal: options?.importLegacyLocal,
          });
          if (pendingBackupRef.current) {
            const pending = pendingBackupRef.current;
            try {
              const preview = await apiPreviewAccountBackup(pending.bundle);
              pendingBackupRef.current = null;
              setBackupModalState({
                mode: 'import-preview',
                filename: pending.filename,
                preview,
                bundle: pending.bundle,
              });
            } catch (err) {
              setBackupModalState({
                mode: 'import-error',
                filename: pending.filename,
                requiresReauth: (err as { status?: number })?.status === 401,
                error: err instanceof Error ? err.message : 'Backup validation failed.',
              });
            }
          }
        }}
      />
    );
  }

  if (!universeReady) {
    return (
      <div className="min-h-[100dvh] bg-white dark:bg-black flex flex-col items-center justify-center gap-3 text-[#536471] dark:text-[#8B98A5]">
        <Loader2 className="w-7 h-7 animate-spin text-[#1D9BF0]" />
        <p className="text-[13.5px] font-medium">Loading your universes...</p>
      </div>
    );
  }

  const saveIndicatorState: SaveIndicatorState = isOffline
    ? 'offline'
    : pendingSaveError
      ? 'error'
      : isSavingNow || isManualSaving
        ? 'saving'
        : 'saved';

  const isMessagesView = !selectedPostId && activeTab === 'messages';
  const isTrainerFullscreen = !selectedPostId && activeTab === 'trainer' && isTracenTrainer;
  const hasActiveMobileThread = Boolean(activeDmCharId || activeGroupId);

  return (
    <div
      style={
        isMessagesView && dmViewportStyle
          ? { top: `${dmViewportStyle.top}px`, height: `${dmViewportStyle.height}px`, bottom: 'auto' }
          : undefined
      }
      className={
        isMessagesView
          ? 'fixed inset-0 w-full flex flex-col overflow-hidden bg-white dark:bg-black text-[#0F1419] dark:text-[#E7E9EA]'
          : 'min-h-[100dvh] bg-white dark:bg-black text-[#0F1419] dark:text-[#E7E9EA] pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0'
      }
    >
      {isMessagesView ? (
        <MessagesView
          dms={state.dms}
          groupChats={state.groupChats || []}
          relations={state.relations}
          activeCharId={activeDmCharId}
          activeGroupId={activeGroupId}
          getPortraitStyle={getPortraitStyle}
          onSelectActiveChar={setActiveDmCharId}
          onSelectActiveGroup={setActiveGroupId}
          onSendDm={handleSendDm}
          onCreateGroupChat={handleCreateGroupChat}
          onSendGroupMessage={handleSendGroupMessage}
          onToggleDmReaction={handleToggleDmReaction}
          onToggleGroupReaction={handleToggleGroupReaction}
          onSetNickname={handleSetNickname}
          onAttemptReconciliation={handleAttemptReconciliation}
          onToggleUserBlock={handleToggleUserBlock}
          onSelectCharacterProfile={setSelectedCharId}
          onOpenImage={setLightboxImage}
          onPlanActivityFromDm={handlePlanActivityFromDm}
          onPlanEventFromGroup={handlePlanEventFromGroup}
          onExitToHome={() => setActiveTab('feed')}
          sendingCharId={sendingDmCharId}
          sendingGroupId={sendingGroupId}
          autoDmsEnabled={state.autoDmsEnabled === true}
          onToggleAutoDms={handleToggleAutoDms}
          onRequestAutoDm={() => void handleTriggerProactiveDm('wanted to check in on you', true)}
          saveStatus={saveIndicatorState}
          lastSavedAt={lastSavedAt}
          isPermanentCloud={Boolean(storageStatus?.isPermanentCloud)}
          saveErrorMessage={pendingSaveError}
          onSaveNow={() => void handleManualSaveNow()}
          savingManual={isManualSaving}
          activePlans={state.activities}
        />
      ) : (
      <div className={`${isTrainerFullscreen ? 'max-w-[1680px]' : 'max-w-[1265px]'} w-full mx-auto flex min-h-[100dvh]`}>
        {/* LEFT SIDEBAR (Desktop) */}
        <aside className="hidden lg:flex flex-col w-[260px] shrink-0 sticky top-0 h-[100dvh] border-r border-[#EFF3F4] dark:border-[#2F3336] px-3 py-3 justify-between">
          <div className="space-y-4">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('feed');
                setTagFilter(null);
              }}
              className="flex items-center gap-2.5 px-3 py-2 text-left rounded-full hover:bg-[#EFF3F4]/70 dark:hover:bg-[#181818] transition-colors"
            >
              <svg viewBox="0 0 32 32" className="w-7 h-7 shrink-0" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="#0F1419" className="dark:fill-[#EFF3F4]" />
                <path
                  d="M9.5 21.5c0-6.4 3-11 6.5-11s6.5 4.6 6.5 11"
                  fill="none"
                  stroke="#1D9BF0"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="18.8" r="2.2" fill="#FFFFFF" className="dark:fill-[#000000]" />
              </svg>
              <span className="font-display font-extrabold text-[19px] tracking-tight text-[#0F1419] dark:text-[#E7E9EA] whitespace-nowrap">
                UmaX
              </span>
            </button>

            {/* Primary Nav */}
            <nav className="space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedPostId(null);
                      setActiveTab(item.id);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-3 rounded-full text-[19px] transition-colors whitespace-nowrap hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1] ${
                      active
                        ? 'font-bold text-[#0F1419] dark:text-[#E7E9EA]'
                        : 'font-normal text-[#0F1419] dark:text-[#E7E9EA]'
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span className="relative flex items-center justify-center">
                        <Icon className="w-[24px] h-[24px]" strokeWidth={active ? 2.5 : 1.9} />
                        {item.badge ? (
                          <span className="lg:hidden absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#1D9BF0] text-white text-[10px] font-bold flex items-center justify-center">
                            {item.badge}
                          </span>
                        ) : null}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#1D9BF0] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            {/* Primary Post Button */}
            <button
              type="button"
              onClick={() => setShowComposerModal(true)}
              className="w-full py-3 rounded-full bg-[#0F1419] hover:bg-[#272C30] dark:bg-[#EFF3F4] dark:hover:bg-[#D7DBDC] text-white dark:text-[#0F1419] font-bold text-[15px] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <PenSquare className="w-4 h-4" />
              Post
            </button>

            {/* Quick Global Portrait Outfit Switcher */}
            <div className="pt-2 px-1">
              <div className="text-[11px] font-semibold text-[#536471] dark:text-[#71767B] px-2 mb-1.5">
                Avatars
              </div>
              <div className="grid grid-cols-2 gap-1 bg-[#EFF3F4] dark:bg-[#16181C] p-1 rounded-xl">
                {OUTFIT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChangeGlobalPortrait(opt.id)}
                    className={`py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                      globalOutfit === opt.id
                        ? 'bg-white dark:bg-[#2F3336] text-[#0F1419] dark:text-white shadow-xs'
                        : 'text-[#536471] dark:text-[#71767B] hover:text-[#0F1419] dark:hover:text-[#E7E9EA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom User Card, Universe Switcher & Theme Toggle */}
          <div className="space-y-1.5 pt-3 border-t border-[#EFF3F4] dark:border-[#2F3336]">
            <button
              type="button"
              onClick={() => setShowUniverseModal(true)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-full text-[13px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] bg-[#EFF3F4]/70 dark:bg-[#16181C] hover:bg-[#E1E8ED] dark:hover:bg-[#22252A] transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Globe className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                <span className="truncate">{activeUniverse?.name || 'Universe 1'}</span>
              </span>
              <span className="text-[11px] text-[#536471] dark:text-[#8B98A5] shrink-0 ml-1">
                {universes.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowPersonaLibraryModal(true)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-full text-[13px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <UserRound className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                <span className="truncate">Personas</span>
              </span>
              <span className="text-[11px] text-[#536471] dark:text-[#8B98A5] shrink-0 ml-1">
                {globalPersonas.length}
              </span>
            </button>
            <SaveStatusIndicator
              status={saveIndicatorState}
              lastSavedAt={lastSavedAt}
              isPermanentCloud={Boolean(storageStatus?.isPermanentCloud)}
              errorMessage={pendingSaveError}
              vaultStatus={vaultStatus}
              vaultLastSavedAt={vaultLastSavedAt}
              vaultError={vaultError}
              onSaveNow={() => void handleManualSaveNow()}
              savingManual={isManualSaving}
            />
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-full text-[13px] font-medium text-[#536471] dark:text-[#71767B] hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1] transition-colors"
            >
              <span>{darkMode ? 'Light appearance' : 'Dark appearance'}</span>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedPostId(null);
                  setActiveTab('profile');
                }}
                className="flex-1 min-w-0 flex items-center gap-2.5 p-2 rounded-full hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1] transition-colors text-left"
              >
                <CharacterAvatar userPersona={state.persona} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate leading-tight flex items-center gap-1">
                    <span className="truncate">{state.persona.displayName}</span>
                    <PersonaVerifiedBadge
                      persona={state.persona}
                      isAccountCreator={Boolean(authUser.isCreator)}
                      size="xs"
                    />
                  </div>
                  <div className="text-[13px] text-[#536471] dark:text-[#71767B] truncate leading-tight">
                    @{state.persona.handle}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-full text-[#536471] dark:text-[#71767B] hover:bg-rose-500/10 hover:text-rose-500 transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* CENTER COLUMN */}
        <main
          className={`flex-1 min-w-0 w-full mx-auto lg:mx-0 flex flex-col ${
            isTrainerFullscreen
              ? 'max-w-none'
              : 'max-w-[600px] md:border-x lg:border-x-0 lg:border-r border-[#EFF3F4] dark:border-[#2F3336]'
          }`}
        >
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-30 shrink-0 min-h-[53px] pt-[env(safe-area-inset-top)] px-3 sm:px-4 bg-white/85 dark:bg-black/80 backdrop-blur-md border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-bold text-[19px] text-[#0F1419] dark:text-[#E7E9EA] truncate">
                {selectedPostId ? 'Post' : pageTitle[activeTab]}
              </h1>
              {activeTab === 'feed' && !selectedPostId && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] bg-[#EFF3F4] dark:bg-[#16181C] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  <Clock className="w-3 h-3" />
                  {formatSimulationClock(
                    state.dayNumber,
                    state.timeOfDayHour,
                    state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
                  )}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowUniverseModal(true)}
                title={`Universes (${activeUniverse?.name || 'Universe 1'})`}
                aria-label="Manage universes"
                className="lg:hidden p-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowPersonaLibraryModal(true)}
                title={`Global Persona Library (${globalPersonas.length})`}
                aria-label="Manage saved personas"
                className="lg:hidden p-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors"
              >
                <UserRound className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="lg:hidden p-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#536471] dark:text-[#8B98A5] hover:text-rose-500 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
              {activeTab === 'feed' && !selectedPostId && (
                <>
                  <div ref={skipMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setShowSkipMenu((v) => !v)}
                      disabled={isGeneratingWave || isTriggeringEvent}
                      aria-expanded={showSkipMenu}
                      aria-haspopup="menu"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#0F1419]/[0.05] dark:hover:bg-[#E7E9EA]/[0.08] disabled:opacity-50 transition-colors whitespace-nowrap"
                      title="Skip time or jump to next event"
                    >
                      <FastForward className="w-3.5 h-3.5 text-[#1D9BF0]" />
                      <span className="hidden sm:inline">Skip</span>
                    </button>
                    {showSkipMenu && (
                      <div
                        role="menu"
                        className="absolute right-0 top-full mt-1.5 w-60 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-[#16181C] shadow-xl py-1.5 z-40"
                      >
                        <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#536471] dark:text-[#71767B]">
                          Jump to period
                        </div>
                        {getValidSkipPeriodOptions(
                          state.dayNumber,
                          state.timeOfDayHour,
                          state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
                        ).map((opt) => (
                          <button
                            key={opt.mode}
                            role="menuitem"
                            type="button"
                            onClick={() => handleSkipTime(opt.mode)}
                            className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#202327]"
                          >
                            {opt.label}
                            <span className="block text-[11px] text-[#536471] dark:text-[#8B98A5]">
                              {opt.sublabel}
                            </span>
                          </button>
                        ))}
                        <div className="my-1 border-t border-[#EFF3F4] dark:border-[#2F3336]" />
                        <button
                          role="menuitem"
                          type="button"
                          onClick={() => handleSkipTime('6h')}
                          className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#202327]"
                        >
                          +6 hours
                          <span className="block text-[11px] text-[#536471] dark:text-[#8B98A5]">
                            Move to next part of day
                          </span>
                        </button>
                        <button
                          role="menuitem"
                          type="button"
                          onClick={() => handleSkipTime('day')}
                          className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#202327]"
                        >
                          Skip to Day {state.dayNumber + 1}
                          <span className="block text-[11px] text-[#536471] dark:text-[#8B98A5]">
                            {dayNumberToSimDate(
                              state.dayNumber + 1,
                              state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
                            ).formattedMonthDay} · Fresh morning timeline
                          </span>
                        </button>
                        <button
                          role="menuitem"
                          type="button"
                          onClick={() => handleSkipTime('event')}
                          className="w-full px-3.5 py-2 text-left text-[13px] font-semibold text-[#1D9BF0] hover:bg-[#1D9BF0]/10"
                        >
                          Skip to next event
                          <span className="block text-[11px] font-normal text-[#536471] dark:text-[#8B98A5]">
                            Jump to a new campus moment
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGenerateFeedWave(tagFilter || undefined)}
                    disabled={isGeneratingWave}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#0F1419]/[0.05] dark:hover:bg-[#E7E9EA]/[0.08] disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    {isGeneratingWave ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D9BF0]" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">Refresh</span>
                  </button>
                </>
              )}
              {isTracenTrainer && (
                <button
                  type="button"
                  onClick={() => setActiveTab('trainer')}
                  className={`lg:hidden p-2 rounded-full transition-colors ${
                    activeTab === 'trainer'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                  }`}
                  aria-label="Tracen Training Hub"
                  title="Tracen Training Hub"
                >
                  <Trophy className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('activities')}
                className="lg:hidden p-2 rounded-full text-[#536471] dark:text-[#71767B] hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1]"
                aria-label="Plans and Activities"
                title="Plans & Activities"
              >
                <CalendarHeart className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('events')}
                className="lg:hidden p-2 rounded-full text-[#536471] dark:text-[#71767B] hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1]"
                aria-label="Events"
                title="Events"
              >
                <Compass className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="lg:hidden p-2 rounded-full text-[#536471] dark:text-[#71767B] hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1]"
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </header>

          {/* Center content uses natural document scrolling so touch scrolling works reliably across all tabs */}
          <div
            ref={mainScrollRef}
            data-main-scroll="true"
            className="min-w-0"
          >

          {/* Pending Save Retry Banner (only shown when a server save actually failed) */}
          {pendingSaveError && activeUniverseId && (
            <div className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900 flex items-center justify-between gap-3 text-[12.5px] text-amber-900 dark:text-amber-200">
              <span>
                Unsaved changes cached locally ({pendingSaveError}).
              </span>
              <button
                type="button"
                disabled={isRetryingSave}
                onClick={async () => {
                  setIsRetryingSave(true);
                  try {
                    const ok = await persistUniverseStateNow(activeUniverseId, stateRef.current, {
                      userId: authUser?.id,
                    });
                    if (ok) {
                      showToast('Saved cached changes to the server');
                    }
                  } finally {
                    setIsRetryingSave(false);
                  }
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-[12px] font-bold"
              >
                {isRetryingSave && <Loader2 className="w-3 h-3 animate-spin" />}
                {isRetryingSave ? 'Saving...' : 'Retry save'}
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/50 border-b border-rose-200 dark:border-rose-900 flex items-center justify-between gap-3 text-[13px] text-rose-800 dark:text-rose-200">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="p-1 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900"
                aria-label="Dismiss error"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* TAB CONTENT */}
          {/* Dedicated Post / Comment Detail View */}
          {selectedPostId ? (
            (() => {
              const targetPost = state.posts.find((p) => p.id === selectedPostId);
              if (!targetPost) {
                setSelectedPostId(null);
                return null;
              }
              return (
                <PostDetailView
                  post={targetPost}
                  userPersona={state.persona}
                  isAccountCreator={Boolean(authUser.isCreator)}
                  simulationStartDate={state.simulationStartDate || DEFAULT_SIMULATION_START_DATE}
                  getPortraitStyle={getPortraitStyle}
                  onBack={() => setSelectedPostId(null)}
                  onLikePost={handleLikePost}
                  onRepost={handleRepost}
                  onBookmark={handleBookmark}
                  onLikeReply={handleLikeReply}
                  onSelectCharacter={setSelectedCharId}
                  onSelectTag={(tag) => {
                    setSelectedPostId(null);
                    setTagFilter(tag);
                    setActiveTab('feed');
                  }}
                  onSubmitReply={handleReplyInThread}
                  onExpandReplies={handleExpandReplies}
                  onStartQuote={(p) => {
                    setSelectedPostId(null);
                    setQuotedPost(p);
                    setActiveTab('feed');
                    composerInputRef.current?.focus();
                    scrollMainToTop('smooth');
                  }}
                  onOpenImage={setLightboxImage}
                  isReplying={replyingPostId === targetPost.id}
                  isExpandingReplies={expandingPostId === targetPost.id}
                />
              );
            })()
          ) : activeTab === 'feed' && (
            <div className="pb-10 lg:pb-12">
              {/* Resume Active Plan Banner (like Status AI) */}
              {(() => {
                const ongoing = state.activities.find((a) => a.status === 'active');
                if (!ongoing) return null;
                const char = CHARACTER_BY_ID[ongoing.charId];
                return (
                  <button
                    type="button"
                    onClick={() => {
                      setResumeActivityId(ongoing.id);
                      setActiveTab('activities');
                    }}
                    className="w-full px-4 py-3 border-b border-amber-500/25 bg-amber-500/10 hover:bg-amber-500/15 transition-colors flex items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0 border-l-2 border-amber-500 pl-3">
                      <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                        {ongoing.title}
                      </div>
                      <div className="text-[12px] font-semibold text-amber-700 dark:text-amber-400">
                        Resume Activity →
                      </div>
                    </div>
                    {char && (
                      <CharacterAvatar
                        character={char}
                        portraitStyle={getPortraitStyle(char.id)}
                        size="sm"
                      />
                    )}
                  </button>
                );
              })()}

              {/* Feed Tabs */}
              <div className="flex border-b border-[#EFF3F4] dark:border-[#2F3336]">
                {(
                  [
                    { id: 'for-you', label: 'For you' },
                    { id: 'following', label: `Following` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFeedFilter(t.id)}
                    className="flex-1 flex justify-center hover:bg-[#0F1419]/[0.04] dark:hover:bg-[#E7E9EA]/[0.06] transition-colors"
                  >
                    <span
                      className={`py-3.5 text-[15px] border-b-[3px] whitespace-nowrap ${
                        feedFilter === t.id
                          ? 'font-bold text-[#0F1419] dark:text-[#E7E9EA] border-[#1D9BF0]'
                          : 'font-medium text-[#536471] dark:text-[#71767B] border-transparent'
                      }`}
                    >
                      {t.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Stories Ring Bar (Home Feed) */}
              <StoriesBar
                stories={state.stories || []}
                userPersona={state.persona}
                getPortraitStyle={getPortraitStyle}
                onOpenStory={handleOpenStory}
                onOpenCreateStory={() => setShowCreateStory(true)}
              />

              {/* Active Tag Filter Strip */}
              {tagFilter && (
                <div className="px-4 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-[#536471] dark:text-[#71767B]">
                    Showing posts tagged{' '}
                    <strong className="text-[#1D9BF0]">{tagFilter}</strong>
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={isGeneratingWave}
                      onClick={() => handleGenerateFeedWave(tagFilter)}
                      className="font-semibold text-[#1D9BF0] hover:underline whitespace-nowrap"
                    >
                      More on this
                    </button>
                    <button
                      type="button"
                      onClick={() => setTagFilter(null)}
                      className="text-[#536471] hover:text-[#0F1419] dark:hover:text-white"
                      aria-label="Clear filter"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Inline Post Composer */}
              <form
                onSubmit={handleCreatePost}
                className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336]"
              >
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="shrink-0 self-start"
                    title="Edit profile"
                  >
                    <CharacterAvatar userPersona={state.persona} size="md" />
                  </button>
                  <div className="flex-1 min-w-0 relative">
                    <textarea
                      ref={composerInputRef}
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      onPaste={handleComposerPaste}
                      rows={2}
                      placeholder="What is happening?"
                      className="w-full pt-1.5 bg-transparent text-[18px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none resize-none leading-snug"
                    />

                    {/* @Mention Autocomplete */}
                    {mentionSuggestions.length > 0 && (
                      <div className="absolute left-0 top-full z-20 w-72 mt-1 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-black shadow-xl overflow-hidden divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
                        {mentionSuggestions.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => insertMention(c.handle)}
                            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left hover:bg-[#F7F9F9] dark:hover:bg-[#16181C] transition-colors"
                          >
                            <CharacterAvatar
                              character={c}
                              portraitStyle={getPortraitStyle(c.id)}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                                {c.name}
                              </div>
                              <div className="text-[13px] text-[#536471] dark:text-[#71767B] truncate">
                                @{c.handle}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Quote preview */}
                    {quotedPost && (
                      <div className="mt-2 p-3 rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#16181C] flex items-start justify-between gap-2">
                        <div className="min-w-0 text-[13px]">
                          <div className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                            Quoting {quotedAuthorLabel}
                          </div>
                          <p className="text-[#536471] dark:text-[#71767B] truncate mt-0.5">
                            {quotedPost.content}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQuotedPost(null)}
                          className="text-[#536471] hover:text-[#0F1419] dark:hover:text-white shrink-0"
                          aria-label="Remove quote"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Attached user images preview (up to 4) */}
                    {(composerImages.length > 0 || composerUploading || composerImageError) && (
                      <div className="mt-2 space-y-1.5">
                        {composerImages.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {composerImages.map((att, idx) => (
                              <div
                                key={att.id}
                                className="relative aspect-square rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0B0D10]"
                              >
                                <img
                                  src={att.url}
                                  alt={att.name || `Attachment ${idx + 1}`}
                                  className="w-full h-full object-cover block"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setComposerImages((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black"
                                  aria-label={`Remove image ${idx + 1}`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        {composerUploading && (
                          <div className="flex items-center gap-1.5 text-[12px] text-[#1D9BF0]">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading image...</span>
                          </div>
                        )}
                        {composerImageError && (
                          <div className="text-[12px] font-medium text-rose-600 dark:text-[#F43F5E]">
                            {composerImageError}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Optional image URL input */}
                    {showComposerImageUrl && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="url"
                          value={composerImageUrlInput}
                          onChange={(e) => setComposerImageUrlInput(e.target.value)}
                          placeholder="Paste image URL (https://...)"
                          className="flex-1 px-3 py-1.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleAttachComposerImageUrl()}
                          className="px-3 py-1.5 rounded-full bg-[#1D9BF0] text-white text-[12px] font-bold"
                        >
                          Attach
                        </button>
                      </div>
                    )}

                    <div className="mt-2.5 pt-2.5 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1">
                        <input
                          ref={composerFileRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          multiple
                          onChange={handleComposerFileChange}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={composerUploading || composerImages.length >= MAX_POST_IMAGES}
                          onClick={() => composerFileRef.current?.click()}
                          className="p-2 rounded-full text-[#1D9BF0] hover:bg-[#1D9BF0]/10 disabled:opacity-40 transition-colors"
                          title={`Add photos (up to ${MAX_POST_IMAGES}) or paste with Ctrl+V`}
                          aria-label="Add photos"
                        >
                          <ImagePlus className="w-[18px] h-[18px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowComposerImageUrl((v) => !v)}
                          className="p-2 rounded-full text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors"
                          title="Attach image URL"
                          aria-label="Attach image URL"
                        >
                          <Link2 className="w-[18px] h-[18px]" />
                        </button>
                        <span className="text-[12px] text-[#536471] dark:text-[#71767B] ml-1 hidden sm:inline">
                          {dayNumberToSimDate(
                            state.dayNumber,
                            state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
                          ).formattedMonthDay} · Ctrl+V to paste
                        </span>
                      </div>
                      <button
                        type="submit"
                        disabled={!composerText.trim() || isPosting || composerUploading}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0F1419] hover:bg-[#272C30] dark:bg-[#EFF3F4] dark:hover:bg-[#D7DBDC] text-white dark:text-[#0F1419] text-[14px] font-bold disabled:opacity-40 transition-colors whitespace-nowrap"
                      >
                        {isPosting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        {isPosting ? 'Posting' : 'Post'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Generating wave indicator */}
              {isGeneratingWave && (
                <div className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2 text-[13px] text-[#1D9BF0]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading new posts...</span>
                </div>
              )}

              {/* Feed Stream */}
              {visiblePosts.length === 0 ? (
                <div className="px-6 py-16 text-center space-y-3">
                  <p className="text-[15px] font-semibold text-[#0F1419] dark:text-[#E7E9EA]">
                    No posts to show right now
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTagFilter(null);
                      setSearchQuery('');
                      setFeedFilter('for-you');
                    }}
                    className="px-4 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold"
                  >
                    Show all posts
                  </button>
                </div>
              ) : (
                <>
                  {partitionedFeed.activePosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      userPersona={state.persona}
                      isAccountCreator={Boolean(authUser.isCreator)}
                      simulationStartDate={state.simulationStartDate || DEFAULT_SIMULATION_START_DATE}
                      getPortraitStyle={getPortraitStyle}
                      onLikePost={handleLikePost}
                      onRepost={handleRepost}
                      onBookmark={handleBookmark}
                      onLikeReply={handleLikeReply}
                      onSelectCharacter={setSelectedCharId}
                      onSelectTag={(tag) => setTagFilter(tag)}
                      onSubmitReply={handleReplyInThread}
                      onExpandReplies={handleExpandReplies}
                      onStartQuote={(p) => {
                        setQuotedPost(p);
                        composerInputRef.current?.focus();
                        scrollMainToTop('smooth');
                      }}
                      onOpenImage={setLightboxImage}
                      onOpenPost={(postId) => setSelectedPostId(postId)}
                      isReplying={replyingPostId === post.id}
                      isExpandingReplies={expandingPostId === post.id}
                    />
                  ))}

                  {/* Historical Archive Toggle (preserves earlier days without cluttering active timeline) */}
                  {(partitionedFeed.archivedPosts.length > 0 || showArchivedPosts) && (
                    <div className="px-4 py-3.5 text-center border-b border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#16181C]/60">
                      <button
                        type="button"
                        onClick={() => setShowArchivedPosts((v) => !v)}
                        className="text-[13px] font-semibold text-[#536471] dark:text-[#8B98A5] hover:text-[#1D9BF0] transition-colors"
                      >
                        {showArchivedPosts
                          ? 'Hide older archived days'
                          : `Show ${partitionedFeed.archivedPosts.length} archived post${partitionedFeed.archivedPosts.length === 1 ? '' : 's'} from earlier days`}
                      </button>
                    </div>
                  )}

                  {/* Load More CTA */}
                  <div className="py-5 text-center border-b border-[#EFF3F4] dark:border-[#2F3336]">
                    <button
                      type="button"
                      disabled={isGeneratingWave}
                      onClick={() => handleGenerateFeedWave(tagFilter || undefined)}
                      className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D9BF0] hover:underline disabled:opacity-50"
                    >
                      {isGeneratingWave ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      Show more posts
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {!selectedPostId && activeTab === 'characters' && (
            <CharactersView
              relations={state.relations}
              umaFollowerCounts={state.umaFollowerCounts}
              globalPortraitStyle={globalOutfit}
              getPortraitStyle={getPortraitStyle}
              onChangeGlobalPortrait={handleChangeGlobalPortrait}
              onSelectCharacter={setSelectedCharId}
              onToggleFollow={handleToggleFollow}
              onStartDm={openDmWith}
              trainerTraineeIds={isTracenTrainer ? trainerTraineeIds : undefined}
            />
          )}

          {!selectedPostId && activeTab === 'trainer' && isTracenTrainer && (
            <TrainerHubView
              trainer={trainerState}
              relations={state.relations}
              dayNumber={state.dayNumber}
              dailyActions={getDailyActionState(trainerState, state.dayNumber)}
              epochDateKey={state.simulationStartDate || DEFAULT_SIMULATION_START_DATE}
              initialSubTab={trainerInitialSubTab}
              lastOutcome={trainerLastRaceOutcome}
              pendingBroadcastOutcome={pendingBroadcastOutcome}
              onRevealRaceResults={commitPendingRaceSession}
              onDismissPendingBroadcast={handleDismissPendingBroadcast}
              lastCraneSession={trainerLastCraneSession}
              onDismissCraneSession={() => setTrainerLastCraneSession(null)}
              statusBanner={trainerStatusBanner}
              onDismissBanner={() => setTrainerStatusBanner(null)}
              onOpenDm={openDmWith}
              onSendTazunaAnswerToDm={handleSendTazunaAnswerToDm}
              onAttemptRecruit={handleTrainerAttemptRecruit}
              onGenerateAiPitch={handleGenerateAiPitch}
              onTrain={handleTrainerTrain}
              onRest={handleTrainerRest}
              onAdvanceDay={() => handleAdvanceTrainerDay()}
              onInfirmary={handleTrainerInfirmary}
              onReassessInjury={handleReassessTraineeInjury}
              onLearnSkill={handleTrainerLearnSkill}
              onEvolveSkill={handleTrainerEvolveSkill}
              onRemoveNegativeSkill={handleTrainerRemoveNegativeSkill}
              onRetireTrainee={handleTrainerRetire}
              onCompleteScenario={handleTrainerCompleteScenario}
              onAdvanceRomanticScene={handleTrainerAdvanceRomanticScene}
              onRecreation={handleTrainerRecreation}
              onShrine={handleTrainerShrine}
              onCraneGame={handleTrainerCraneGame}
              onLottery={handleTrainerLottery}
              onUseInventoryItem={handleTrainerUseInventoryItem}
              onTriggerCareerEvent={handleTriggerCareerEvent}
              onResolveCareerEvent={handleResolveCareerEvent}
              onLockPaddockCall={handleLockPaddockCall}
              onRunRace={handleTrainerRunRace}
              onCheckInvitations={handleCheckInvitations}
              onDiscussInvitation={handleDiscussInvitation}
              onAcceptInvitation={handleAcceptInvitation}
              onDeclineInvitation={handleDeclineInvitation}
              onExtendOverseasTrip={handleExtendOverseasTrip}
              onReturnToJapan={handleReturnToJapan}
              onScoutPoolRotated={(poolIds, nextRefreshCount) => {
                setState((prev) => {
                  const nextTrainer = ensureTrainerState(prev);
                  nextTrainer.lastScoutPoolIds = poolIds;
                  nextTrainer.scoutRefreshCount = nextRefreshCount;
                  return { ...prev, trainer: nextTrainer };
                });
              }}
            />
          )}

          {!selectedPostId && activeTab === 'activities' && (
            <ActivitiesView
              activities={state.activities}
              relations={state.relations}
              userPersona={state.persona}
              initialCharId={activityDraftCharId}
              resumeActivityId={resumeActivityId}
              onClearResumeActivityId={() => setResumeActivityId(null)}
              currentDay={state.dayNumber}
              currentHour={state.timeOfDayHour ?? 9}
              simulationStartDate={state.simulationStartDate || DEFAULT_SIMULATION_START_DATE}
              getPortraitStyle={getPortraitStyle}
              onClearInitialChar={() => setActivityDraftCharId(null)}
              onCreateActivity={handleCreateActivity}
              onStartActivity={handleStartActivity}
              onSendActivityTurn={handleSendActivityTurn}
              onSuggestIdea={handleSuggestActivityIdea}
              onSelectCharacter={setSelectedCharId}
              onExitToMain={() => {
                if (authUser && activeUniverseId) {
                  saveUnsavedDraft(authUser.id, activeUniverseId, stateRef.current);
                  immediateSaveNeededRef.current = true;
                  void persistUniverseStateNow(activeUniverseId, stateRef.current, {
                    userId: authUser.id,
                  });
                }
                setActiveTab('feed');
              }}
              busyActivityId={busyActivityId}
              upcomingRaces={isTracenTrainer ? upcomingTrainerRaces : undefined}
              onOpenRaceDay={
                isTracenTrainer
                  ? () => {
                      setTrainerInitialSubTab('raceday');
                      setActiveTab('trainer');
                    }
                  : undefined
              }
            />
          )}

          {!selectedPostId && activeTab === 'events' && (
            <EventsView
              currentWorld={state.world}
              events={state.events}
              userPersona={state.persona}
              relations={state.relations}
              starterCharId={state.starterCharId}
              prefillCastIds={eventPrefillCast}
              onClearPrefillCast={() => setEventPrefillCast(null)}
              getPortraitStyle={getPortraitStyle}
              onSwitchWorld={handleSwitchWorld}
              onTriggerEvent={handleTriggerEvent}
              onStartInteractiveEvent={handleStartInteractiveEvent}
              onSendInteractiveEventAction={handleSendInteractiveEventAction}
              onCloseInteractiveEvent={handleCloseInteractiveEvent}
              onExitToMain={() => {
                const activeEv = state.events.find((e) => e.active);
                if (activeEv) handleCloseInteractiveEvent(activeEv.id);
                setActiveTab('feed');
              }}
              onSuggestIdea={handleSuggestEventIdea}
              onGenerateScenarios={handleGenerateScenarios}
              isTriggering={isTriggeringEvent}
              isPlayingEvent={isPlayingEvent}
            />
          )}

          {!selectedPostId && activeTab === 'notifications' && (
            <NotificationsView
              notifications={state.notifications}
              getPortraitStyle={getPortraitStyle}
              onMarkAllRead={() =>
                setState((prev) => ({
                  ...prev,
                  notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                }))
              }
              onSelectCharacter={setSelectedCharId}
              onOpenDm={openDmWith}
              onSelectPost={(postId) => {
                if (state.posts.some((p) => p.id === postId)) {
                  setSelectedPostId(postId);
                } else {
                  showToast('Original post is no longer on the timeline.');
                }
              }}
            />
          )}

          {!selectedPostId && activeTab === 'profile' && (
            <ProfileView
              persona={state.persona}
              isAccountCreator={Boolean(authUser.isCreator)}
              posts={state.posts}
              relations={state.relations}
              followingCount={followingCount}
              dayNumber={state.dayNumber}
              getPortraitStyle={getPortraitStyle}
              onUpdatePersona={handleUpdatePersona}
              onRequestBlueVerification={handleRequestBlueVerification}
              onReviewBlueVerification={handleReviewBlueVerification}
              verificationBusy={verificationBusy}
              onOpenPersonaSetup={() => {
                setPersonaModalMode('full');
                setShowPersonaModal(true);
              }}
              onOpenActivityLog={() => setShowActivityLogModal(true)}
              onExportSave={handleExportBackup}
              onImportSave={handleRestoreBackup}
              onResetWorld={handleResetWorld}
              onLikePost={handleLikePost}
              onRepost={handleRepost}
              onBookmark={handleBookmark}
              onLikeReply={handleLikeReply}
              onSelectCharacter={setSelectedCharId}
              onSelectTag={(tag) => {
                setTagFilter(tag);
                setActiveTab('feed');
              }}
              onSubmitReply={handleReplyInThread}
              onExpandReplies={handleExpandReplies}
              onStartQuote={(p) => {
                setQuotedPost(p);
                setActiveTab('feed');
              }}
              onOpenImage={setLightboxImage}
              onOpenPost={(postId) => setSelectedPostId(postId)}
              replyingPostId={replyingPostId}
              expandingPostId={expandingPostId}
            />
          )}
          </div>
        </main>

        {/* RIGHT SIDEBAR (Desktop) */}
        {!isTrainerFullscreen && (
        <aside className="hidden xl:block w-[350px] shrink-0 pl-7 pr-4 pt-2 pb-12 space-y-4 sticky top-0 h-[100dvh] max-h-[100dvh] overflow-y-auto overscroll-contain custom-scrollbar">
          {/* Search */}
          <div className="relative pt-1">
            <Search className="w-4 h-4 text-[#536471] dark:text-[#71767B] absolute left-4 top-[calc(50%+2px)] -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'feed') setActiveTab('feed');
              }}
              placeholder="Search"
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0] focus:bg-white dark:focus:bg-black"
            />
          </div>

          {/* Trends */}
          <section className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between">
              <h2 className="font-extrabold text-[19px] text-[#0F1419] dark:text-[#E7E9EA]">
                What’s happening
              </h2>
              <Flame className="w-4 h-4 text-[#536471] dark:text-[#71767B]" />
            </div>
            <div>
              {(() => {
                const simDate = dayNumberToSimDate(
                  state.dayNumber,
                  state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
                );
                const raceTrends = getTrendingHashtagsForSimDate(
                  simDate.month,
                  simDate.day,
                  getConfirmedRaceIds(state.raceRecords)
                );
                const seenTags = new Set<string>();
                const mergedTrends = [...raceTrends, ...state.trends].filter((t) => {
                  const key = t.tag.toLowerCase();
                  if (seenTags.has(key)) return false;
                  seenTags.add(key);
                  return true;
                });
                return mergedTrends.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTagFilter(t.tag);
                      setActiveTab('feed');
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-[#0F1419]/[0.03] dark:hover:bg-[#E7E9EA]/[0.04] transition-colors"
                  >
                    <div className="text-[12px] text-[#536471] dark:text-[#71767B] flex items-center gap-1">
                      <span>{t.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Trending</span>
                    </div>
                    <div className="mt-0.5 text-[15px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                      {t.tag}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#536471] dark:text-[#71767B] line-clamp-1">
                      {formatCompactCount(t.postCount)} posts · {t.summary}
                    </div>
                  </button>
                ));
              })()}
            </div>
          </section>

          {/* Who to Follow */}
          <section className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between">
              <h2 className="font-extrabold text-[19px] text-[#0F1419] dark:text-[#E7E9EA]">
                Who to follow
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('characters')}
                className="text-[13px] font-semibold text-[#1D9BF0] hover:underline"
              >
                Show all
              </button>
            </div>
            <div>
              {whoToFollow.map((c) => (
                <div
                  key={c.id}
                  className="px-4 py-3 flex items-center justify-between gap-2.5 hover:bg-[#0F1419]/[0.03] dark:hover:bg-[#E7E9EA]/[0.04] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCharId(c.id)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
                  >
                    <CharacterAvatar
                      character={c}
                      portraitStyle={getPortraitStyle(c.id)}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] group-hover:underline truncate">
                        {c.name}
                      </div>
                      <div className="text-[13px] text-[#536471] dark:text-[#71767B] truncate">
                        @{c.handle}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFollow(c.id)}
                    className="shrink-0 px-4 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold hover:opacity-90 transition-opacity"
                  >
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Compact Status Footer */}
          <div className="px-4 pb-8 text-[12px] text-[#536471] dark:text-[#71767B]">
            Tracen Academy ·{' '}
            {formatSimulationClock(
              state.dayNumber,
              state.timeOfDayHour,
              state.simulationStartDate || DEFAULT_SIMULATION_START_DATE
            )}{' '}
            · {formatCompactCount(state.persona.followers)} followers
          </div>
        </aside>
        )}
      </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        className={`${
          isMessagesView && hasActiveMobileThread ? 'hidden' : 'block'
        } lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-[#EFF3F4] dark:border-[#2F3336] pb-[env(safe-area-inset-bottom)]`}
      >
        <div className="h-14 grid grid-cols-5 items-center">
        {[
          { id: 'feed' as ActiveTab, label: 'Home', icon: Home },
          { id: 'characters' as ActiveTab, label: 'Roster', icon: Users },
          { id: 'messages' as ActiveTab, label: 'DMs', icon: MessageSquare },
          { id: 'notifications' as ActiveTab, label: 'Alerts', icon: Bell, badge: unreadNotifs || undefined },
          { id: 'profile' as ActiveTab, label: 'Profile', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedPostId(null);
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center h-full transition-colors ${
                active
                  ? 'text-[#0F1419] dark:text-white'
                  : 'text-[#536471] dark:text-[#71767B]'
              }`}
            >
              <span className="relative">
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.5 : 1.9} />
                {item.badge ? (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#1D9BF0] text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span className="text-[10px] font-medium mt-0.5">{item.label}</span>
            </button>
          );
        })}
        </div>
      </nav>

      {/* Quick Post Composer Modal */}
      {showComposerModal && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-[1px] pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] px-3 sm:px-4 overflow-y-auto"
          onClick={() => setShowComposerModal(false)}
        >
          <div
            className="w-full max-w-[580px] max-h-[calc(100dvh-4rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto rounded-2xl bg-white dark:bg-black border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setShowComposerModal(false)}
                className="p-1.5 -ml-1.5 rounded-full hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1] text-[#0F1419] dark:text-[#E7E9EA]"
                aria-label="Close composer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="flex gap-3">
              <CharacterAvatar userPersona={state.persona} size="md" />
              <div className="flex-1 min-w-0">
                <textarea
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  onPaste={handleComposerPaste}
                  rows={4}
                  autoFocus
                  placeholder="What is happening?"
                  className="w-full bg-transparent text-[18px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none resize-none"
                />
                {quotedPost && (
                  <div className="mt-2 p-3 rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336] text-[13px]">
                    <div className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                      Quoting {quotedAuthorLabel}
                    </div>
                    <p className="text-[#536471] dark:text-[#71767B] line-clamp-2 mt-0.5">
                      {quotedPost.content}
                    </p>
                  </div>
                )}
                {(composerImages.length > 0 || composerUploading || composerImageError) && (
                  <div className="mt-2 space-y-1.5">
                    {composerImages.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {composerImages.map((att, idx) => (
                          <div
                            key={att.id}
                            className="relative aspect-square rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0B0D10]"
                          >
                            <img
                              src={att.url}
                              alt={att.name || `Attachment ${idx + 1}`}
                              className="w-full h-full object-cover block"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setComposerImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black"
                              aria-label={`Remove image ${idx + 1}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {composerUploading && (
                      <div className="flex items-center gap-1.5 text-[12px] text-[#1D9BF0]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading image...</span>
                      </div>
                    )}
                    {composerImageError && (
                      <div className="text-[12px] font-medium text-rose-600 dark:text-[#F43F5E]">
                        {composerImageError}
                      </div>
                    )}
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <input
                      ref={modalComposerFileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      multiple
                      onChange={handleComposerFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={composerUploading || composerImages.length >= MAX_POST_IMAGES}
                      onClick={() => modalComposerFileRef.current?.click()}
                      className="p-2 rounded-full text-[#1D9BF0] hover:bg-[#1D9BF0]/10 disabled:opacity-40 transition-colors"
                      title={`Add photos (up to ${MAX_POST_IMAGES}) or paste with Ctrl+V`}
                      aria-label="Add photos"
                    >
                      <ImagePlus className="w-[18px] h-[18px]" />
                    </button>
                    <span className="text-[12px] text-[#536471] dark:text-[#71767B] ml-1">
                      Up to {MAX_POST_IMAGES} photos · Ctrl+V to paste
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={!composerText.trim() || isPosting || composerUploading}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0F1419] hover:bg-[#272C30] dark:bg-[#EFF3F4] dark:hover:bg-[#D7DBDC] text-white dark:text-[#0F1419] text-[14px] font-bold disabled:opacity-40"
                  >
                    {isPosting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Post
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Character Profile Modal */}
      {selectedCharacter && (
        <CharacterProfileModal
          character={selectedCharacter}
          relation={
            state.relations[selectedCharacter.id] || {
              affinity: 0,
              statusLabel: 'Online Strangers',
              mood: 'Neutral',
              following: false,
              followsUser: false,
              memories: [],
            }
          }
          posts={state.posts}
          stories={state.stories || []}
          liveFollowers={getLiveFollowerCount(selectedCharacter.id, state.umaFollowerCounts)}
          currentPortraitStyle={getPortraitStyle(selectedCharacter.id)}
          onChangeCharacterPortrait={handleChangeCharacterPortrait}
          onChangeRelationshipLabel={handleChangeRelationshipLabel}
          onSetNickname={handleSetNickname}
          onRecalculateRelationship={handleRecalculateRelationship}
          onAttemptReconciliation={handleAttemptReconciliation}
          onToggleUserBlock={handleToggleUserBlock}
          isTrainee={isTracenTrainer && trainerTraineeIds.has(selectedCharacter.id)}
          onClose={() => setSelectedCharId(null)}
          onToggleFollow={handleToggleFollow}
          onStartDm={openDmWith}
          onPlanActivity={(charId) => handlePlanActivityFromDm(charId)}
          onSelectCharacter={setSelectedCharId}
          onGeneratePostAbout={(c) => {
            handleGenerateFeedWave(
              `Spotlight on ${c.name} (@${c.handle}) and her close friends doing something memorable right now`,
              [c.id, ...c.closeFriends]
            );
          }}
          onOpenStory={(storyId) => {
            handleOpenStory(storyId);
          }}
          onGenerateStoryForChar={(c) => {
            void handleGenerateStoryForChar(c);
          }}
          isGeneratingStory={isGeneratingStory}
          onLikePost={handleLikePost}
          onRepost={handleRepost}
          onOpenPost={(postId) => {
            setSelectedCharId(null);
            setSelectedPostId(postId);
          }}
          onOpenImage={setLightboxImage}
        />
      )}

      {/* Full-Screen Story Viewer */}
      {activeStoryId && (() => {
        const activeStory = (state.stories || []).find((s) => s.id === activeStoryId);
        if (!activeStory) return null;
        const authorStories = (state.stories || [])
          .filter((s) => s.authorId === activeStory.authorId)
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        return (
          <StoryViewerModal
            story={activeStory}
            authorStories={authorStories}
            relation={
              activeStory.authorId !== 'user'
                ? state.relations[activeStory.authorId]
                : undefined
            }
            userPersona={state.persona}
            isAccountCreator={Boolean(authUser.isCreator)}
            getPortraitStyle={getPortraitStyle}
            onSelectStory={handleOpenStory}
            onToggleLikeStory={handleToggleLikeStory}
            onToggleLikeStoryComment={handleToggleLikeStoryComment}
            onSubmitComment={handleSubmitStoryComment}
            onSelectCharacter={(charId) => {
              setActiveStoryId(null);
              setSelectedCharId(charId);
            }}
            onOpenImage={setLightboxImage}
            onClose={() => setActiveStoryId(null)}
            isCommenting={isCommentingStory}
          />
        );
      })()}

      {/* Post Your Story Modal */}
      {showCreateStory && (
        <CreateStoryModal
          onPublish={handleCreateUserStory}
          onClose={() => setShowCreateStory(false)}
        />
      )}

      {/* Full-Screen Image Lightbox */}
      {lightboxImage && (
        <ImageViewerModal
          image={lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}

      {/* First-Visit, Day-1 Starter Picker & Edit/Switch Persona Modal */}
      {showPersonaModal && (
        <PersonaSetupModal
          key={personaModalMode}
          initialPersona={state.persona}
          savedPersonas={state.savedPersonas || []}
          globalPersonas={globalPersonas}
          initialStep={personaModalMode === 'starter' ? 'starter' : 'profile'}
          starterOnly={personaModalMode === 'starter'}
          isVerifiedCreator={Boolean(authUser.isCreator)}
          canClose={personaModalMode === 'starter' ? false : Boolean(state.personaConfigured)}
          onSavePersona={handleSavePersonaFromModal}
          onDeleteSavedPersona={handleDeleteSavedPersona}
          onClose={() => setShowPersonaModal(false)}
        />
      )}

      {/* Global Status AI Outcome Pop-up */}
      {outcomePopup && (
        <OutcomePopup
          outcome={outcomePopup}
          getPortraitStyle={getPortraitStyle}
          onViewAllChanges={() => {
            setOutcomePopup(null);
            setShowActivityLogModal(true);
          }}
          onDismiss={() => setOutcomePopup(null)}
        />
      )}

      {/* Global Activity Log Modal (overlays any screen without kicking to Profile!) */}
      {showActivityLogModal && (
        <ActivityLogModal
          activityLog={state.activityLog || []}
          getPortraitStyle={getPortraitStyle}
          onSelectCharacter={setSelectedCharId}
          onClose={() => setShowActivityLogModal(false)}
        />
      )}

      {/* Multi-Universe Save Slot Switcher */}
      {showUniverseModal && (
        <UniverseSwitcherModal
          universes={universes}
          activeUniverseId={activeUniverseId}
          globalPersonas={globalPersonas}
          storageStatus={storageStatus}
          saveStatus={saveIndicatorState}
          lastSavedAt={lastSavedAt}
          backupHistory={backupHistory}
          backupHistoryLoading={backupHistoryLoading}
          vaultStatus={vaultStatus}
          vaultLastSavedAt={vaultLastSavedAt}
          vaultError={vaultError}
          vaultSnapshots={vaultSnapshots}
          onRefreshBackupHistory={handleRefreshBackupHistory}
          onSaveNow={handleManualSaveNow}
          onBackupVaultNow={handleBackupVaultNow}
          onRestoreSnapshot={handleRestoreSnapshot}
          onRestoreVaultSnapshot={handleRestoreVaultSnapshot}
          onDownloadVaultSnapshot={handleDownloadVaultSnapshot}
          onSwitchUniverse={handleSwitchUniverse}
          onCreateUniverse={handleCreateUniverse}
          onRenameUniverse={handleRenameUniverse}
          onResetUniverse={handleResetSpecificUniverse}
          onDeleteUniverse={handleDeleteUniverse}
          onExportBackup={handleExportBackup}
          onRestoreBackup={handleRestoreBackup}
          onOpenPersonaLibrary={() => {
            setShowUniverseModal(false);
            setShowPersonaLibraryModal(true);
          }}
          onClose={() => setShowUniverseModal(false)}
        />
      )}

      {/* Browser Vault Automatic Recovery Detection Prompt */}
      {vaultRecoveryComparison?.shouldPrompt && vaultRecoveryComparison.latestSnapshot && (
        <VaultRecoveryModal
          comparison={vaultRecoveryComparison}
          onRestoreFromVault={handleRestoreVaultSnapshot}
          onDownloadVaultJson={handleDownloadVaultSnapshot}
          onKeepServer={() => {
            vaultRecoveryPendingRef.current = false;
            setVaultRecoveryComparison(null);
          }}
        />
      )}

      {/* Account-Level Global Persona Library */}
      {showPersonaLibraryModal && (
        <PersonaLibraryModal
          personas={globalPersonas}
          isVerifiedCreator={Boolean(authUser.isCreator)}
          onCreatePersona={handleCreateGlobalPersona}
          onUpdatePersona={handleUpdateGlobalPersona}
          onDeletePersona={handleDeleteGlobalPersona}
          onApplyToCurrentUniverse={handleApplyGlobalPersonaToActiveUniverse}
          onClose={() => setShowPersonaLibraryModal(false)}
        />
      )}

      {/* Portable Account Backup Export Summary & Import Preview Confirmation */}
      {backupModalState && (
        <BackupSummaryModal
          modalState={backupModalState}
          importing={backupImporting}
          onConfirmImport={handleConfirmRestoreBackup}
          onSignInAndRetry={handleSignInAndRetryBackup}
          onClose={() => {
            if (!backupImporting) {
              if (backupModalState.mode === 'import-error' && backupModalState.requiresReauth) {
                pendingBackupRef.current = null;
              }
              setBackupModalState(null);
            }
          }}
        />
      )}

      {/* Session Expired Recovery Banner (e.g., after server restart while tab stayed open) */}
      {sessionExpiredNotice && !backupModalState && (
        <div
          role="alert"
          className="fixed top-[calc(0.75rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[105] w-[calc(100vw-24px)] max-w-[460px] rounded-2xl border border-amber-500/40 bg-[#1F1A10]/95 backdrop-blur-md shadow-2xl px-4 py-3 text-white flex items-center justify-between gap-3"
        >
          <p className="text-[12.5px] leading-snug text-amber-100">{sessionExpiredNotice}</p>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleSignInAndRetryBackup}
              className="px-3 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[12px] font-bold whitespace-nowrap transition-colors"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setSessionExpiredNotice(null)}
              aria-label="Dismiss session notice"
              className="p-1 rounded-full text-amber-200/80 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMsg && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-24px)] px-4 py-2 rounded-full bg-[#1D9BF0] text-white text-[13px] font-semibold shadow-lg pointer-events-none text-center lg:bottom-6 ${
            isMessagesView && hasActiveMobileThread
              ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))]'
              : 'bottom-[calc(4.25rem+env(safe-area-inset-bottom))]'
          }`}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
