import type {
  ActivityPlan,
  AuthUser,
  CharacterRelation,
  DirectMessage,
  MessageReplyRef,
  NpcAuthor,
  PostItem,
  SuggestedActivityRef,
  UmamusumeCharacter,
  UniverseSummary,
  UserPersona,
  WorldPreset,
  WorldState,
} from '../types/social';
import { serializeCharacterBrief } from './format';
import { detectUserTimezone } from './realTimeClock';
import type { SimulationClockPayload } from './simulationCalendar';

export interface UpcomingPlanSummary {
  title: string;
  location: string;
  vibe: string;
  timingLabel: string;
}

// Session token held ONLY in React/JS memory (never stored in localStorage/sessionStorage!)
let inMemoryAuthToken: string | null = null;
let unauthorizedHandler: ((info: { url: string; status: number; code?: string }) => void) | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function setUnauthorizedHandler(
  handler: ((info: { url: string; status: number; code?: string }) => void) | null
): void {
  unauthorizedHandler = handler;
}

function isAuthBootstrapOrCredentialRoute(url: string): boolean {
  return (
    url.startsWith('/api/auth/login') ||
    url.startsWith('/api/auth/register') ||
    url.startsWith('/api/auth/recover') ||
    url.startsWith('/api/auth/logout') ||
    url.startsWith('/api/auth/me')
  );
}

function buildApiHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'UmaX',
    'X-User-Timezone': detectUserTimezone(),
    ...(extra || {}),
  };
  if (inMemoryAuthToken) {
    headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
  }
  return headers;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: buildApiHeaders(
      options.headers as Record<string, string> | undefined
    ),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      code?: string;
      requiresConfirm?: boolean;
      latestUniverse?: UniverseSummary;
      latestState?: WorldState;
    };
    err.status = res.status;
    err.code = data.code;
    err.requiresConfirm = Boolean(data.requiresConfirm);
    if (data.universe) err.latestUniverse = data.universe;
    if (data.state) err.latestState = data.state;
    if (res.status === 401 && unauthorizedHandler && !isAuthBootstrapOrCredentialRoute(url)) {
      unauthorizedHandler({ url, status: res.status, code: data.code });
    }
    throw err;
  }
  return data as T;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  return requestJson<T>(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// --- AUTH API ---
export async function apiRegister(params: {
  username: string;
  publicHandle: string;
  password: string;
  creatorClaimCode?: string;
}) {
  return postJson<{
    user: AuthUser;
    token: string;
    recoveryCode: string;
  }>('/api/auth/register', params);
}

export async function apiLogin(params: { username: string; password: string }) {
  return postJson<{ user: AuthUser; token: string }>('/api/auth/login', params);
}

export async function apiLogout() {
  return postJson<{ ok: boolean }>('/api/auth/logout', {});
}

export async function apiGetMe() {
  return requestJson<{ user: AuthUser | null }>('/api/auth/me', { method: 'GET' });
}

export interface StorageStatusPayload {
  storageMode: 'local-json';
  isPermanentCloud: boolean;
  ephemeralWarning: boolean;
  dbReady: boolean;
  accountCount: number;
  universeCount: number;
  backupCount: number;
  lastSavedAt: string | null;
}

export interface AccountBackupSummary {
  id: string;
  createdAt: string;
  reason: string;
  sizeBytes: number;
  universeCount: number;
  dmCount: number;
  personaCount: number;
  universeNames: string[];
  isLatest: boolean;
}

export async function apiGetHealth() {
  return requestJson<{
    ok: boolean;
    hasKey: boolean;
    storage?: StorageStatusPayload;
  }>('/api/health', { method: 'GET' });
}

export async function apiGetStorageStatus() {
  return requestJson<{
    ok: boolean;
    storage: StorageStatusPayload;
  }>('/api/storage/status', { method: 'GET' });
}

export async function apiRecoverAccount(params: {
  username: string;
  recoveryCode: string;
  newPassword: string;
}) {
  return postJson<{
    ok: boolean;
    user: AuthUser;
    token: string;
    nextRecoveryCode: string;
  }>('/api/auth/recover', params);
}

// --- UNIVERSES API ---
export async function apiListUniverses() {
  return requestJson<{ universes: UniverseSummary[] }>('/api/universes', {
    method: 'GET',
  });
}

export async function apiCreateUniverse(params: {
  name: string;
  state: WorldState;
  personaTemplateId?: string;
}) {
  return postJson<{ universe: UniverseSummary; state: WorldState }>('/api/universes', params);
}

export async function apiGetUniverse(id: string) {
  return requestJson<{ universe: UniverseSummary; state: WorldState }>(
    `/api/universes/${encodeURIComponent(id)}`,
    { method: 'GET' }
  );
}

export async function apiSaveUniverse(
  id: string,
  patch: {
    name?: string;
    state?: WorldState | Partial<WorldState>;
    expectedRevision?: number;
    allowDestructiveReset?: boolean;
  },
  options?: { keepalive?: boolean }
) {
  return requestJson<{ universe: UniverseSummary }>(
    `/api/universes/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
      ...(options?.keepalive ? { keepalive: true } : {}),
    }
  );
}

export async function apiSaveUniverseNow(
  id: string,
  payload: {
    name?: string;
    state?: WorldState;
    expectedRevision?: number;
    reason?: 'manual' | 'auto-5m' | 'milestone';
  }
) {
  return postJson<{
    ok: boolean;
    universe: UniverseSummary;
    snapshot: AccountBackupSummary;
    storage: StorageStatusPayload;
    savedAt: string;
  }>(`/api/universes/${encodeURIComponent(id)}/save-now`, payload);
}

export async function apiListAccountBackups() {
  return requestJson<{
    backups: AccountBackupSummary[];
    storage: StorageStatusPayload;
  }>('/api/account/backups', { method: 'GET' });
}

export async function apiRestoreAccountSnapshot(backupId: string) {
  return postJson<{
    ok: boolean;
    restoredUniverses: number;
    restoredDms: number;
    restoredPersonas: number;
    safetySnapshotId: string | null;
    restoredFromId: string;
  }>(`/api/account/backups/${encodeURIComponent(backupId)}/restore`, {});
}

export async function apiExportAccountBackup(options?: {
  activeUniverseId?: string | null;
  darkMode?: boolean;
}) {
  const params = new URLSearchParams();
  if (options?.activeUniverseId) params.set('activeUniverseId', options.activeUniverseId);
  if (typeof options?.darkMode === 'boolean') params.set('darkMode', String(options.darkMode));
  const qs = params.toString();
  return requestJson<import('../types/social').PortableBackupBundle>(
    `/api/account/backup/export${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
}

export async function apiPreviewAccountBackup(bundle: unknown) {
  return postJson<import('../types/social').PortableBackupPreviewResult>(
    '/api/account/backup/preview',
    bundle
  );
}

export async function apiRestoreAccountBackup(bundle: unknown) {
  return postJson<{
    ok: boolean;
    universesCreated: number;
    universesMerged: number;
    restoredUniverseIds: string[];
    restoredActiveUniverseId: string | null;
    dmsPreservedOrRestored: number;
    groupMessagesPreservedOrRestored: number;
    personasRestored: number;
    personasSkippedExisting: number;
    attachmentsRestored: number;
    warnings: string[];
    preRestoreBackup: string | null;
  }>('/api/account/backup/restore', bundle);
}

export async function apiGetCalendarStatus() {
  const tz = detectUserTimezone();
  return requestJson<import('../data/lorebooks/japaneseCalendar').CalendarStatusReport>(
    `/api/calendar/status?tz=${encodeURIComponent(tz)}`,
    { method: 'GET' }
  );
}

export async function apiUploadImage(dataUrl: string, scope: 'post' | 'dm') {
  return postJson<{
    url: string;
    hash: string;
    mime: string;
    size: number;
    deduplicated: boolean;
  }>('/api/uploads/image', { dataUrl, scope });
}

export async function apiDeleteUniverse(id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/universes/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
}

// --- GLOBAL PERSONA LIBRARY API ---
export async function apiListPersonas() {
  return requestJson<{ personas: import('../types/social').GlobalPersonaTemplate[] }>(
    '/api/personas',
    { method: 'GET' }
  );
}

export async function apiMigratePersonas() {
  return postJson<{
    importedCount: number;
    personas: import('../types/social').GlobalPersonaTemplate[];
  }>('/api/personas/migrate', {});
}

export async function apiCreatePersona(payload: {
  label?: string;
  displayName: string;
  handle: string;
  role?: string;
  bio?: string;
  description?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  avatarColor?: string;
}) {
  return postJson<{ persona: import('../types/social').GlobalPersonaTemplate }>(
    '/api/personas',
    payload
  );
}

export async function apiUpdatePersona(
  id: string,
  patch: Partial<{
    label: string;
    displayName: string;
    handle: string;
    role: string;
    bio: string;
    description: string;
    avatarUrl: string;
    bannerUrl: string;
    avatarColor: string;
  }>
) {
  return requestJson<{ persona: import('../types/social').GlobalPersonaTemplate }>(
    `/api/personas/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }
  );
}

export async function apiDeletePersona(id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/personas/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
}

export async function apiDeleteSavedPersonaInUniverse(
  universeId: string,
  payload: { handle: string; alsoDeleteGlobalTemplateId?: string }
) {
  return postJson<{
    ok: boolean;
    universe: UniverseSummary;
    state: WorldState;
    switchedToFallback: UserPersona | null;
    deletedGlobalTemplateId: string | null;
  }>(`/api/universes/${encodeURIComponent(universeId)}/saved-personas/delete`, payload);
}

export async function apiRequestPersonaVerification(payload: {
  universeId: string;
  personaHandle: string;
}) {
  return postJson<{
    ok: boolean;
    verification: import('../types/social').PersonaVerificationState;
    persona: UserPersona;
    universe: UniverseSummary;
  }>('/api/personas/verification/request', payload);
}

export async function apiReviewPersonaVerification(payload: {
  universeId: string;
  personaHandle: string;
  decision?: 'approved' | 'rejected';
  reason?: string;
}) {
  return postJson<{
    ok: boolean;
    verification: import('../types/social').PersonaVerificationState;
    persona: UserPersona;
    universe: UniverseSummary;
  }>('/api/personas/verification/review', payload);
}

export interface GeneratedReplyPayload {
  authorId: string;
  npcAuthor?: NpcAuthor;
  content: string;
  likes: number;
  affinityDelta?: number;
  reason?: string;
  relationshipTag?: string;
  mood?: string;
  memory?: string;
  followsUser?: boolean;
}

export interface GeneratedPostPayload {
  authorId: string;
  npcAuthor?: NpcAuthor;
  content: string;
  imageUrl?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  hashtags: string[];
  likes: number;
  reposts: number;
  replies: GeneratedReplyPayload[];
}

export interface GeneratedTrendPayload {
  tag: string;
  category: string;
  summary: string;
}

export async function apiGenerateFeedWave(params: {
  world: WorldPreset;
  persona: UserPersona;
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  recentPosts: Array<{ authorName: string; content: string }>;
  topicHint?: string;
  simClock?: SimulationClockPayload;
  recordedRaceResultsSummary?: string;
}) {
  return postJson<{ posts: GeneratedPostPayload[]; trend: GeneratedTrendPayload }>(
    '/api/social/feed-wave',
    {
      world: params.world,
      persona: params.persona,
      candidateCharacters: params.candidates.map((c) =>
        serializeCharacterBrief(c, params.relations[c.id])
      ),
      recentPosts: params.recentPosts,
      topicHint: params.topicHint,
      simClock: params.simClock,
      recordedRaceResultsSummary: params.recordedRaceResultsSummary,
    }
  );
}

export async function apiReactToPost(params: {
  world: WorldPreset;
  persona: UserPersona;
  postContent: string;
  imageUrl?: string;
  imageUrls?: string[];
  quotedPost?: { authorName: string; content: string };
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  simClock?: SimulationClockPayload;
  recordedRaceResultsSummary?: string;
}) {
  return postJson<{
    likes: number;
    reposts: number;
    followerDelta: number;
    followerReason?: string;
    humorDelta?: number;
    humorReason?: string;
    auraDelta?: number;
    auraReason?: string;
    outcomeSummary?: string;
    replies: GeneratedReplyPayload[];
  }>('/api/social/react-post', {
    world: params.world,
    persona: params.persona,
    postContent: params.postContent,
    imageUrl: params.imageUrl,
    imageUrls: params.imageUrls,
    quotedPost: params.quotedPost,
    simClock: params.simClock,
    recordedRaceResultsSummary: params.recordedRaceResultsSummary,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiReplyInThread(params: {
  world: WorldPreset;
  persona: UserPersona;
  post: PostItem;
  postAuthorName: string;
  threadHistory: Array<{ authorName: string; content: string }>;
  userReply: string;
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  simClock?: SimulationClockPayload;
  recordedRaceResultsSummary?: string;
}) {
  return postJson<{
    userReplyLikes?: number;
    followerDelta?: number;
    followerReason?: string;
    humorDelta?: number;
    humorReason?: string;
    auraDelta?: number;
    auraReason?: string;
    replies: GeneratedReplyPayload[];
  }>('/api/social/reply-thread', {
    world: params.world,
    persona: params.persona,
    postAuthorId: params.post.authorId,
    postAuthorName: params.postAuthorName,
    postContent: params.post.content,
    postLikes: params.post.likes,
    threadHistory: params.threadHistory,
    userReply: params.userReply,
    simClock: params.simClock,
    recordedRaceResultsSummary: params.recordedRaceResultsSummary,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiExpandReplies(params: {
  world: WorldPreset;
  persona: UserPersona;
  postAuthorId: string;
  postAuthorName: string;
  postContent: string;
  postLikes?: number;
  existingReplies: Array<{ authorName: string; content: string }>;
  targetCount: number;
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
}) {
  return postJson<{
    replies: GeneratedReplyPayload[];
  }>('/api/social/expand-replies', {
    world: params.world,
    persona: params.persona,
    postAuthorId: params.postAuthorId,
    postAuthorName: params.postAuthorName,
    postContent: params.postContent,
    postLikes: params.postLikes,
    existingReplies: params.existingReplies,
    targetCount: params.targetCount,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiSuggestIdea(params: {
  mode: 'activity' | 'event';
  world: WorldPreset;
  persona: UserPersona;
  characters: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  recentTitles?: string[];
}) {
  return postJson<{
    title: string;
    description?: string;
    location?: string;
    tone?: string;
    vibe?: string;
  }>('/api/social/suggest-idea', {
    mode: params.mode,
    world: params.world,
    persona: params.persona,
    characters: params.characters.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
    recentTitles: params.recentTitles,
  });
}

export async function apiTriggerEvent(params: {
  world: WorldPreset;
  persona: UserPersona;
  eventTitle: string;
  eventDescription: string;
  tone: string;
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  simClock?: SimulationClockPayload;
  recordedRaceResultsSummary?: string;
}) {
  return postJson<{
    posts: GeneratedPostPayload[];
    trends: GeneratedTrendPayload[];
  }>('/api/social/trigger-event', {
    world: params.world,
    persona: params.persona,
    eventTitle: params.eventTitle,
    eventDescription: params.eventDescription,
    tone: params.tone,
    simClock: params.simClock,
    recordedRaceResultsSummary: params.recordedRaceResultsSummary,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiSendDirectMessage(params: {
  world: WorldPreset;
  persona: UserPersona;
  character: UmamusumeCharacter;
  relation?: CharacterRelation;
  messages: DirectMessage[];
  recentTimeline: Array<{ authorName: string; content: string }>;
  userMessage: string;
  imageUrl?: string;
  imageUrls?: string[];
  simClock?: SimulationClockPayload;
  upcomingPlans?: UpcomingPlanSummary[];
  recordedRaceResultsSummary?: string;
  replyTo?: MessageReplyRef;
  trainerContext?: {
    reputation?: number;
    isThisCharTrainee?: boolean;
    traineeNames?: string[];
    recentNote?: string;
  };
}) {
  return postJson<{
    reply: string;
    replies?: string[];
    mood: string;
    moodDetail?: string;
    currentlyFeeling?: string;
    affinityDelta: number;
    reason?: string;
    humorDelta?: number;
    humorReason?: string;
    auraDelta?: number;
    auraReason?: string;
    relationshipTag?: string;
    userMessageReaction?: string;
    followsUser?: boolean;
    learnedPrivateBio?: boolean;
    newMemory?: string;
    suggestedActivity?: SuggestedActivityRef;
    imageUrl?: string;
    imageCredit?: string;
    imageSourceUrl?: string;
    creatorStatus?: 'none' | 'verified_reveal' | 'already_known' | 'joke_claim' | 'fake_claim';
    revealedCreator?: boolean;
    impersonationStrikes?: number;
    fakeCreatorPenalty?: number;
    fakeCreatorReason?: string;
    isSpecialEasterEgg?: boolean;
    boundaryTriggered?: boolean;
    boundarySeverity?: 'none' | 'mild' | 'moderate' | 'severe';
    boundaryStrikes?: number;
    deteriorationDelta?: number;
    blockedByCharacter?: boolean;
    blockedByCharacterReason?: string;
    blockMessage?: string;
    dimensionPenalties?: Partial<Record<import('../data/relationships/relationshipDimensions').RelationshipDimensionKey, number>>;
    interactionType?: import('../data/relationships/relationshipDimensions').RelationshipInteractionType;
  }>('/api/social/dm', {
    world: params.world,
    persona: params.persona,
    character: serializeCharacterBrief(params.character, params.relation),
    messages: params.messages.map((m) => ({
      sender: m.senderId === 'user' ? 'user' : 'character',
      text: m.text,
      mood: m.mood,
      createdAt: m.createdAt,
    })),
    recentTimeline: params.recentTimeline,
    userMessage: params.userMessage,
    imageUrl: params.imageUrl,
    imageUrls: params.imageUrls,
    simClock: params.simClock,
    upcomingPlans: params.upcomingPlans,
    recordedRaceResultsSummary: params.recordedRaceResultsSummary,
    replyTo: params.replyTo,
    trainerContext: params.trainerContext,
  });
}

export async function apiNicknameReaction(params: {
  persona: UserPersona;
  character: UmamusumeCharacter;
  relation?: CharacterRelation;
  actorUsername: string;
  previousNickname?: string;
  newNickname?: string;
}) {
  return postJson<{
    replies: string[];
    mood: string;
    affinityDelta: number;
    reason?: string;
  }>('/api/social/nickname-reaction', {
    persona: { displayName: params.persona.displayName, handle: params.persona.handle },
    character: serializeCharacterBrief(params.character, params.relation),
    actorUsername: params.actorUsername,
    previousNickname: params.previousNickname,
    newNickname: params.newNickname,
  });
}

export async function apiStarterWelcomeDm(params: {
  world: WorldPreset;
  persona: UserPersona;
  character: UmamusumeCharacter;
  simClock?: SimulationClockPayload;
}) {
  return postJson<{
    replies: string[];
    mood: string;
    moodDetail?: string;
  }>('/api/social/welcome-dm', {
    world: params.world,
    persona: params.persona,
    character: serializeCharacterBrief(params.character),
    simClock: params.simClock,
  });
}

export async function apiInteractiveEventTurn(params: {
  world: WorldPreset;
  persona: UserPersona;
  eventTitle: string;
  eventDescription: string;
  tone: string;
  cast: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  history: Array<{ speaker: string; text: string }>;
  userAction?: string;
}) {
  return postJson<{
    narration: string;
    dialogue: Array<{ charId: string; text: string }>;
    choices: string[];
    updates: Array<{
      charId: string;
      affinityDelta: number;
      reason?: string;
      relationshipTag?: string;
      mood?: string;
      memory?: string;
    }>;
    followerDelta?: number;
    followerReason?: string;
    humorDelta?: number;
    humorReason?: string;
    auraDelta?: number;
    auraReason?: string;
    outcomeSummary?: string;
    timelinePost?: { charId: string; content: string };
  }>('/api/social/interactive-event', {
    world: params.world,
    persona: params.persona,
    eventTitle: params.eventTitle,
    eventDescription: params.eventDescription,
    tone: params.tone,
    cast: params.cast.map((c) => serializeCharacterBrief(c, params.relations[c.id])),
    history: params.history,
    userAction: params.userAction,
  });
}

export async function apiActivityTurn(params: {
  world: WorldPreset;
  persona: UserPersona;
  character: UmamusumeCharacter;
  relation?: CharacterRelation;
  activity: Pick<ActivityPlan, 'title' | 'location' | 'vibe'>;
  history: Array<{ speaker: string; text: string }>;
  userInput?: string;
  shouldConclude?: boolean;
  simClock?: SimulationClockPayload;
}) {
  return postJson<{
    narration: string;
    reply: string;
    choices: string[];
    mood: string;
    affinityDelta: number;
    reason?: string;
    relationshipTag?: string;
    memory?: string;
    outcomeSummary?: string;
    postCaption?: string;
    humorDelta?: number;
    humorReason?: string;
    auraDelta?: number;
    auraReason?: string;
    boundaryTriggered?: boolean;
    boundarySeverity?: 'none' | 'mild' | 'moderate' | 'severe';
    boundaryStrikes?: number;
    deteriorationDelta?: number;
    blockedByCharacter?: boolean;
    blockedByCharacterReason?: string;
    blockMessage?: string;
    dimensionPenalties?: Partial<Record<import('../data/relationships/relationshipDimensions').RelationshipDimensionKey, number>>;
    interactionType?: import('../data/relationships/relationshipDimensions').RelationshipInteractionType;
  }>('/api/social/activity-turn', {
    world: params.world,
    persona: params.persona,
    character: serializeCharacterBrief(params.character, params.relation),
    activity: params.activity,
    history: params.history,
    userInput: params.userInput,
    shouldConclude: params.shouldConclude,
    simClock: params.simClock,
  });
}

export async function apiGenerateScenarios(params: {
  world: WorldPreset;
  excludeTitles: string[];
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  count?: number;
}) {
  return postJson<{
    scenarios: Array<{
      title: string;
      description: string;
      tone: 'chaos' | 'hype' | 'wholesome' | 'drama' | 'slice' | 'spicy';
      suggestedCast: string[];
    }>;
  }>('/api/social/generate-scenarios', {
    world: params.world,
    excludeTitles: params.excludeTitles,
    count: params.count ?? 4,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiSendGroupChatMessage(params: {
  world: WorldPreset;
  persona: UserPersona;
  groupName: string;
  members: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  messages: Array<{ sender: string; text: string; createdAt?: string }>;
  userMessage: string;
  imageUrl?: string;
  imageUrls?: string[];
  simClock?: SimulationClockPayload;
  recordedRaceResultsSummary?: string;
  replyTo?: MessageReplyRef;
}) {
  return postJson<{
    replies: Array<{ charId: string; text: string }>;
    updates: Array<{
      charId: string;
      affinityDelta: number;
      mood?: string;
      reason?: string;
      boundaryStrikes?: number;
      deteriorationDelta?: number;
      blockedByCharacter?: boolean;
      blockedByCharacterReason?: string;
      dimensionPenalties?: Partial<
        Record<
          import('../data/relationships/relationshipDimensions').RelationshipDimensionKey,
          number
        >
      >;
      interactionType?: import('../data/relationships/relationshipDimensions').RelationshipInteractionType;
    }>;
    moodSummary?: string;
    boundaryTriggered?: boolean;
    boundarySeverity?: 'none' | 'mild' | 'moderate' | 'severe';
    reactions?: Array<{ charId: string; emoji: string }>;
    attachment?: {
      charId: string;
      imageUrl: string;
      imageCredit?: string;
      imageSourceUrl?: string;
    };
  }>('/api/social/group-chat', {
    world: params.world,
    persona: params.persona,
    groupName: params.groupName,
    members: params.members.map((m) => serializeCharacterBrief(m, params.relations[m.id])),
    messages: params.messages,
    userMessage: params.userMessage,
    imageUrl: params.imageUrl,
    imageUrls: params.imageUrls,
    simClock: params.simClock,
    recordedRaceResultsSummary: params.recordedRaceResultsSummary,
    replyTo: params.replyTo,
  });
}

export async function apiGenerateStory(params: {
  world: WorldPreset;
  persona: UserPersona;
  author: UmamusumeCharacter;
  otherCharacters: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  recentPosts?: Array<{ authorName: string; content: string }>;
  preferImage?: boolean;
}) {
  return postJson<{
    headline: string;
    caption: string;
    currentlyFeeling?: string;
    gradientFrom: string;
    gradientTo: string;
    imageUrl?: string;
    imageCredit?: string;
    imageSourceUrl?: string;
    comments: GeneratedReplyPayload[];
  }>('/api/social/generate-story', {
    world: params.world,
    persona: params.persona,
    author: serializeCharacterBrief(params.author, params.relations[params.author.id]),
    otherCharacters: params.otherCharacters.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
    recentPosts: params.recentPosts,
    preferImage: params.preferImage,
  });
}

export async function apiCommentOnStory(params: {
  world: WorldPreset;
  persona: UserPersona;
  storyAuthor?: UmamusumeCharacter;
  storyHeadline: string;
  storyCaption: string;
  existingComments: Array<{ authorName: string; content: string }>;
  userComment: string;
  imageUrl?: string;
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
}) {
  return postJson<{
    currentlyFeeling?: string;
    userCommentLikes?: number;
    followerDelta?: number;
    followerReason?: string;
    humorDelta?: number;
    humorReason?: string;
    auraDelta?: number;
    auraReason?: string;
    replies: GeneratedReplyPayload[];
  }>('/api/social/story-comment', {
    world: params.world,
    persona: params.persona,
    storyAuthor: params.storyAuthor
      ? serializeCharacterBrief(params.storyAuthor, params.relations[params.storyAuthor.id])
      : undefined,
    storyHeadline: params.storyHeadline,
    storyCaption: params.storyCaption,
    existingComments: params.existingComments,
    userComment: params.userComment,
    imageUrl: params.imageUrl,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiFetchStoryImages(
  characters: Array<{ id: string; name: string }>,
  excludeIds?: string[]
) {
  return postJson<{
    images: Record<
      string,
      {
        url: string;
        credit: string;
        sourceUrl: string;
        imageId?: string;
        sceneHint?: string;
        matchedHeadline?: string;
        matchedCaption?: string;
      }
    >;
  }>('/api/social/story-images', { characters, excludeIds });
}

export async function apiProactiveDm(params: {
  world: WorldPreset;
  persona: UserPersona;
  character: UmamusumeCharacter;
  relation?: CharacterRelation;
  messages: Array<{ sender: string; text: string }>;
  recentTimeline?: Array<{ authorName: string; content: string }>;
  reason?: string;
  allowPlanInvite?: boolean;
  simClock?: SimulationClockPayload;
  upcomingPlans?: UpcomingPlanSummary[];
  recordedRaceResultsSummary?: string;
}) {
  return postJson<{
    replies: string[];
    skipped?: boolean;
    reason?: string;
    mood: string;
    moodDetail?: string;
    currentlyFeeling?: string;
    suggestedActivity?: SuggestedActivityRef;
    imageUrl?: string;
    imageCredit?: string;
    imageSourceUrl?: string;
  }>('/api/social/proactive-dm', {
    world: params.world,
    persona: params.persona,
    character: serializeCharacterBrief(params.character, params.relation),
    messages: params.messages,
    recentTimeline: params.recentTimeline,
    reason: params.reason,
    allowPlanInvite: params.allowPlanInvite,
    simClock: params.simClock,
    upcomingPlans: params.upcomingPlans,
    recordedRaceResultsSummary: params.recordedRaceResultsSummary,
  });
}

export async function apiEvaluateTitles(params: {
  universeId: string;
  charId: string;
}) {
  return postJson<{
    charId: string;
    universeId: string;
    unlockedTitles: string[];
    newlyUnlockedMessages: string[];
    publicBadges: Array<{ title: string; description: string; isExclusive: boolean }>;
    lorebookEntries: import('../data/specialTitles').EvaluatedCharacterTitle[];
  }>('/api/titles/evaluate', params);
}

export async function apiGeneratePostRaceReaction(params: {
  world: WorldPreset;
  persona: UserPersona;
  raceId: string;
  raceRecords: NonNullable<WorldState['raceRecords']>;
  candidates: UmamusumeCharacter[];
  relations: Record<string, CharacterRelation>;
  simClock?: SimulationClockPayload;
}) {
  return postJson<{
    posts: GeneratedPostPayload[];
    hashtags: string[];
  }>('/api/social/race-reaction', {
    world: params.world,
    persona: params.persona,
    raceId: params.raceId,
    raceRecords: params.raceRecords,
    simClock: params.simClock,
    candidateCharacters: params.candidates.map((c) =>
      serializeCharacterBrief(c, params.relations[c.id])
    ),
  });
}

export async function apiTrainerEventDm(params: {
  persona: UserPersona;
  character: UmamusumeCharacter;
  relation?: CharacterRelation;
  eventKind: import('./trainerEngine').TrainerEventKind;
  eventSummary: string;
  context?: Record<string, string | number | undefined>;
  isTrainee?: boolean;
  reputation?: number;
}) {
  return postJson<{
    reply: string;
    mood?: string;
    usedFallback?: boolean;
    skipped?: boolean;
  }>('/api/social/trainer-event-dm', {
    persona: { displayName: params.persona.displayName, role: params.persona.role },
    character: serializeCharacterBrief(params.character, params.relation),
    eventKind: params.eventKind,
    eventSummary: params.eventSummary,
    context: params.context,
    isTrainee: params.isTrainee,
    reputation: params.reputation,
  });
}

export async function apiReconcileCharacter(params: {
  charId: string;
  relation: CharacterRelation;
  method: import('../types/social').ReconciliationMethod;
  message?: string;
  mediatorCharId?: string;
  currentDay?: number;
  persona?: { displayName: string; handle: string; role: string };
}) {
  return postJson<{
    outcome: import('../types/social').ReconciliationOutcome;
    progressDelta: number;
    nextProgress: number;
    unblocked: boolean;
    responseText: string;
    mediatorNotice?: string;
    nextReconciliation: import('../types/social').ReconciliationState;
    nextDeterioration: number;
    bondDelta: number;
    nextRelation: CharacterRelation;
  }>('/api/social/reconcile', {
    charId: params.charId,
    relation: params.relation,
    method: params.method,
    message: params.message,
    mediatorCharId: params.mediatorCharId,
    currentDay: params.currentDay,
    persona: params.persona,
  });
}

export async function apiGenerateTrainerPitch(params: {
  charId: string;
  pitchStyle?: import('./trainerEngine').PitchStyle;
  bond?: number;
  reputation?: number;
  trainerName?: string;
  existingTraineeNames?: string[];
}) {
  return postJson<{
    pitchId?: string;
    charId?: string;
    charName?: string;
    pitch: string;
    pitchStyle: import('./trainerEngine').PitchStyle;
    usedFallback: boolean;
  }>('/api/trainer/generate-pitch', params);
}

export async function apiValidateRecruit(params: {
  selectedCharId: string;
  pitchOwnerCharId?: string | null;
  pitchStyle?: import('./trainerEngine').PitchStyle;
  pitchNote?: string;
  bond?: number;
  reputation?: number;
  tazunaIntro?: boolean;
  existingTraineeIds?: string[];
  retiredCharIds?: string[];
  previousAttempts?: number;
  lastAttemptDay?: number;
  currentDay?: number;
}) {
  return postJson<{
    ok: boolean;
    code?: string;
    mismatch?: boolean;
    reason?: string;
    chancePercent: number;
    pitchQualityLabel?: string;
    blockedReason?: string;
  }>('/api/trainer/validate-recruit', params);
}

export async function apiGenerateCareerEvent(params: {
  trainer: import('../types/social').TrainerState;
  trainee: import('../types/social').TraineeRecord;
  dayNumber: number;
}) {
  return postJson<{
    event: import('../types/social').DynamicCareerEvent | null;
    usedFallback: boolean;
    reason?: string;
  }>('/api/trainer/career-event', params);
}
