export type EraCategory =
  | 'Golden Era'
  | 'Classic Legends'
  | 'Modern Stars'
  | 'Dirt & Sprint'
  | 'New Generation'
  | 'Upcoming'
  | 'Tracen Staff & Rivals';

export type RunningStyle = 'Front' | 'Pace' | 'Late' | 'End';

export type DormName = 'Miho Dorm' | 'Ritto Dorm' | 'Tracen Campus';

export type PortraitStyle = 'racing' | 'uniform' | 'casual' | 'icon';

export type CharacterStatus = 'playable' | 'upcoming' | 'npc';

export type RelationshipTag =
  | 'Strangers'
  | 'Acquaintance'
  | 'Friends'
  | 'Close Friends'
  | 'Besties'
  | 'Rivals'
  | 'Fierce Rivals'
  | 'Enemies'
  | 'Mentor'
  | 'Mentee'
  | 'Spicy'
  | 'Crush'
  | 'Lovers';

export interface UmamusumeCharacter {
  id: string;
  gameId: number;
  name: string;
  jpName: string;
  handle: string;
  dorm: DormName;
  era: EraCategory;
  runningStyle: RunningStyle;
  status?: CharacterStatus;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  initials: string;
  catchphrase: string;
  bio: string;
  personality: string;
  voiceStyle: string;
  tags: string[];
  closeFriends: string[];
  baseFollowers: number;
  verified: boolean;
}

export interface NpcAuthor {
  name: string;
  handle: string;
  avatarColor: string;
  bioTag?: string;
  isReadOnly?: boolean;
  mediaCategory?: 'sports' | 'gossip' | 'lore';
}

export interface ReplyItem {
  id: string;
  authorId: string; // character id, 'user', or 'npc'
  npcAuthor?: NpcAuthor;
  content: string;
  createdAt: string;
  likes: number;
  likedByUser: boolean;
}

export interface QuotedPostRef {
  authorId: string;
  npcAuthor?: NpcAuthor;
  content: string;
  createdAt: string;
}

export interface PostItem {
  id: string;
  authorId: string; // character id, 'user', or 'npc'
  npcAuthor?: NpcAuthor;
  content: string;
  createdAt: string;
  likes: number;
  reposts: number;
  likedByUser: boolean;
  repostedByUser: boolean;
  bookmarkedByUser: boolean;
  replies: ReplyItem[];
  totalReplies?: number;
  views?: number;
  hashtags: string[];
  eventTitle?: string;
  imageUrl?: string;
  imageUrls?: string[]; // Multiple image attachments (backward-compatible with imageUrl)
  imageCredit?: string;
  imageSourceUrl?: string;
  quotedPost?: QuotedPostRef;
  dayPosted?: number;
  feedCategory?: 'daily' | 'race-preview' | 'race-result' | 'purse' | 'media' | 'event' | 'user';
  raceId?: string;
  eventKey?: string;
}

export type ActivityVibe = 'chill' | 'training' | 'fun' | 'spicy' | 'deep' | 'rivalry';

export interface SuggestedActivityRef {
  title: string;
  location: string;
  vibe: ActivityVibe;
}

export interface MessageReplyRef {
  messageId: string;
  senderId: string;
  senderLabel: string;
  preview: string;
}

export interface MessageReaction {
  emoji: string;
  actorId: string; // 'user' or character id
  actorName?: string;
  createdAt?: string;
}

export interface RelationshipDimensions {
  emotional: number; // 0 to 100 — trust, warmth, closeness
  romantic: number; // 0 to 100 — affection, crush, romance
  competitive: number; // 0 to 100 — genuine athletic/track rivalry
  conflict: number; // 0 to 100 — real tension, hostility, unresolved disagreement
  updatedAt?: string;
}

export interface DirectMessage {
  id: string;
  senderId: string; // character id or 'user'
  text: string;
  createdAt: string;
  mood?: string;
  readByChar?: boolean;
  suggestedActivity?: SuggestedActivityRef;
  groupId?: string;
  delta?: number;
  deltaReason?: string;
  imageUrl?: string;
  imageUrls?: string[]; // Multiple image attachments (backward-compatible with imageUrl)
  imageCredit?: string;
  imageSourceUrl?: string;
  replyTo?: MessageReplyRef;
  reactions?: MessageReaction[];
  isSystemNotice?: boolean;
  systemNoticeKind?: 'nickname' | 'block' | 'reconciliation' | 'user_block';
}

export interface CharacterTitleProgress {
  dmCount?: number;
  replyCount?: number;
  groupChatCount?: number;
  eventCount?: number;
  activityCount?: number;
  raceInteractions?: number;
  hiddenTriggerMet?: boolean;
}

export interface CharacterRelation {
  affinity: number; // -100.0 to 100.0 (supports decimals)
  statusLabel: string; // Dynamic Status-AI chemistry label, e.g. 'Online Strangers', 'Close Friends', 'Lovers'
  mood: string;
  following: boolean; // user follows this character
  followsUser?: boolean; // this character follows the user
  memories: string[];
  lastDelta?: number;
  lastReason?: string;
  lastInteractedAt?: string;
  currentlyFeeling?: string; // Dynamic inner monologue shown in floating thought bubble
  knowsPrivateBio?: boolean; // True once Uma learns player's private bio via bond, mention, or rumor
  knowsCreator?: boolean; // True ONLY after verified creator reveals identity to this specific character in this universe
  creatorRevealedAt?: string;
  impersonationStrikes?: number; // Deliberate fake-creator claim count for this character in this universe
  lastImpersonationAt?: string;
  unlockedTitles?: string[]; // Non-restrictive special recognition titles earned with this character
  titleProgress?: CharacterTitleProgress; // Universe-isolated interaction counters backing Special Title unlocks
  nickname?: string; // Custom conversation-only display nickname (never mutates official character name/ID/lore)
  nicknameSetAt?: string;
  relationshipDimensions?: RelationshipDimensions; // Evaluated multi-dimensional relationship signals
  advancedDimensions?: import('../data/relationships/relationshipDimensions').AdvancedRelationshipDimensions;
  dimensionInteractionLog?: import('../data/relationships/relationshipDimensions').DimensionInteractionLog;
  boundaryStrikes?: number; // Isolated per-character inappropriate-interaction strike count
  lastBoundaryViolationAt?: string;
  deterioration?: number; // 0–100 relationship deterioration / boundary violation meter
  blockedByCharacter?: boolean; // True when this character independently blocked the user
  blockedByCharacterAt?: string;
  blockedByCharacterReason?: string;
  blockedByUser?: boolean; // Independent optional user-initiated block
  blockedByUserAt?: string;
  reconciliation?: ReconciliationState; // Reconciliation progress & attempt history when blocked or recovering
}

export type ReconciliationMethod =
  | 'sincere_apology'
  | 'public_apology'
  | 'friend_mediation'
  | 'reconciliation_activity'
  | 'consistent_improvement';

export type ReconciliationOutcome =
  | 'progressed'
  | 'needs_time'
  | 'refused'
  | 'accepted';

export interface ReconciliationAttemptRecord {
  id: string;
  method: ReconciliationMethod;
  outcome: ReconciliationOutcome;
  progressDelta: number;
  resultingProgress: number;
  mediatorCharId?: string;
  summary: string;
  responseText: string;
  sincere: boolean;
  createdAt: string;
}

export interface ReconciliationState {
  progress: number; // 0–100 (reaching 100 does NOT guarantee acceptance)
  attempts: number;
  insincereStreak: number;
  behaviorImprovementStreak: number;
  publicApologyPostedAt?: string;
  reconciliationActivityCompletedAt?: string;
  pendingMediatorId?: string;
  lastAttemptAt?: string;
  lastAttemptDay?: number;
  lastAttemptTextHash?: string;
  lastOutcome?: ReconciliationOutcome;
  history: ReconciliationAttemptRecord[];
}

export interface ActivityLogChange {
  charId: string;
  delta: number;
  reason?: string;
  statusLabel?: string;
}

export interface ActivityLogDimensionChange {
  charId: string;
  dimension: import('../data/relationships/relationshipDimensions').RelationshipDimensionKey;
  label: string;
  delta: number;
  triggerMessage?: string;
  reason: string;
}

export interface ActivityLogItem {
  id: string;
  kind: 'post' | 'reply' | 'dm' | 'plan' | 'event' | 'story';
  title?: string;
  promptText?: string;
  userActionText?: string;
  featuredCharId?: string;
  summary: string;
  followerDelta?: number;
  followerReason?: string;
  humorDelta?: number;
  humorReason?: string;
  auraDelta?: number;
  auraReason?: string;
  reputationDelta?: number;
  reputationReason?: string;
  dayNumber?: number;
  changes: ActivityLogChange[];
  dimensionChanges?: ActivityLogDimensionChange[];
  createdAt: string;
}

export interface OutcomePopupData {
  id: string;
  followerDelta?: number;
  followerReason?: string;
  humorDelta?: number;
  humorReason?: string;
  auraDelta?: number;
  auraReason?: string;
  changes: ActivityLogChange[];
  dimensionChanges?: ActivityLogDimensionChange[];
  summary?: string;
}

export interface TrendItem {
  id: string;
  tag: string;
  category: string;
  postCount: number;
  summary: string;
}

export interface InteractiveEventTurn {
  speaker: 'user' | 'narrator' | 'char';
  charId?: string;
  text: string;
  createdAt: string;
}

export interface WorldEventItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  createdAt: string;
  tone: 'chaos' | 'hype' | 'wholesome' | 'drama' | 'slice' | 'spicy';
  castIds?: string[];
  turns?: InteractiveEventTurn[];
  suggestedActions?: string[];
  active?: boolean;
}

export interface ActivityTurn {
  speaker: 'user' | 'char' | 'narrator';
  text: string;
  createdAt: string;
}

export interface ActivityPlan {
  id: string;
  charId: string;
  title: string;
  location: string;
  vibe: ActivityVibe;
  status: 'planned' | 'active' | 'completed';
  turns: ActivityTurn[];
  suggestedChoices?: string[];
  outcomeSummary?: string;
  relationshipShift?: string;
  startingAffinity?: number;
  endingAffinity?: number;
  bondDelta?: number;
  pendingBondDelta?: number;
  createdAt: string;
  completedAt?: string;
  startedAt?: string; // Prevents duplicate execution of scheduled plans
  scheduledDay?: number; // Simulation day number (1-indexed)
  scheduledDateKey?: string; // Simulated YYYY-MM-DD (e.g. '2027-01-05')
  scheduledPeriod?: 'morning' | 'afternoon' | 'night';
  reminderSentKey?: string; // Dedup key for approaching/due notifications
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'reply' | 'repost' | 'follow' | 'event' | 'relation' | 'activity' | 'dm';
  actorId: string;
  npcAuthor?: NpcAuthor;
  text: string;
  replyContent?: string;
  postId?: string;
  dayNumber?: number;
  createdAt: string;
  read: boolean;
}

export type PersonaVerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export type PersonaVerificationTier = 'blue';

export interface PersonaVerificationState {
  status: PersonaVerificationStatus;
  tier?: PersonaVerificationTier;
  verifiedHandle?: string;
  requestedAt?: string;
  reviewedAt?: string;
  reason?: string;
  followerThresholdAtRequest?: number;
}

export interface UserPersona {
  displayName: string;
  handle: string;
  role: string;
  bio: string;
  description?: string; // Hidden AI-only context (likes, origin, hobbies, personality) — never shown publicly on profile
  avatarUrl: string;
  bannerUrl?: string;
  avatarColor: string;
  followers: number;
  lastFollowerDelta?: number;
  lastFollowerReason?: string;
  humor?: number; // 0.0 to 100.0
  lastHumorDelta?: number;
  lastHumorReason?: string;
  aura?: number; // 0.0 to 100.0
  lastAuraDelta?: number;
  lastAuraReason?: string;
  reputationTitle: string;
  birthday?: string; // Optional MM-DD format for timezone-aware annual birthday events
  verification?: PersonaVerificationState;
}

export interface WorldPreset {
  id: string;
  name: string;
  premise: string;
  tone: string;
  activeEvent?: string;
  createdAt: string;
}

export interface GroupChatDelta {
  charId: string;
  delta: number;
  mood?: string;
  reason?: string;
}

export interface GroupChatMessage {
  id: string;
  senderId: string; // character id or 'user'
  text: string;
  createdAt: string;
  groupId?: string;
  deltas?: GroupChatDelta[];
  imageUrl?: string;
  imageUrls?: string[]; // Multiple image attachments (backward-compatible with imageUrl)
  imageCredit?: string;
  imageSourceUrl?: string;
  replyTo?: MessageReplyRef;
  reactions?: MessageReaction[];
  isSystemNotice?: boolean;
  systemNoticeKind?: 'nickname';
}

export interface GroupChat {
  id: string;
  name: string;
  memberIds: string[];
  messages: GroupChatMessage[];
  lastMoodSummary?: string;
  lastDeltas?: GroupChatDelta[];
  createdAt: string;
}

export interface StoryComment {
  id: string;
  authorId: string; // character id, 'user', or 'npc'
  npcAuthor?: NpcAuthor;
  content: string;
  imageUrl?: string;
  createdAt: string;
  likes: number;
  likedByUser: boolean;
}

export interface StoryItem {
  id: string;
  authorId: string; // character id or 'user'
  headline: string;
  caption: string;
  gradientFrom: string;
  gradientTo: string;
  imageUrl?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  thoughtText?: string;
  createdAt: string;
  dayPosted?: number;
  seenByUser?: boolean;
  likedByUser?: boolean;
  comments: StoryComment[];
  totalComments?: number;
}

export interface WorldState {
  world: WorldPreset;
  persona: UserPersona;
  personaConfigured?: boolean;
  starterCharId?: string;
  savedPersonas?: UserPersona[];
  deletedSavedPersonaHandles?: string[];
  autoTextState?: {
    lastGlobalAutoTextAt?: string;
    lastCharAutoTextAt?: Record<string, string>;
    lastCharUserActivityAt?: Record<string, string>;
    lastAnyUserDmAt?: string;
  };
  portraitStyle: PortraitStyle;
  characterPortraits: Record<string, PortraitStyle>;
  posts: PostItem[];
  stories?: StoryItem[];
  autoDmsEnabled?: boolean;
  umaFollowerCounts?: Record<string, number>;
  dms: Record<string, DirectMessage[]>;
  groupChats?: GroupChat[];
  relations: Record<string, CharacterRelation>;
  trends: TrendItem[];
  events: WorldEventItem[];
  activities: ActivityPlan[];
  activityLog?: ActivityLogItem[];
  notifications: NotificationItem[];
  dayNumber: number;
  simulationStartDate?: string; // Independent in-universe calendar epoch (default '2027-01-01')
  timeOfDayHour?: number;
  postsTowardNextDay?: number;
  totalActions: number;
  whoToFollowOrder?: string[]; // Per-universe shuffled recommendation order across all 175 Umas
  personaTemplateId?: string; // Informational origin ID only — universe persona stays an independent snapshot
  raceRecords?: Record<string, RaceParticipationRecord[]>; // Universe-isolated recorded race entries & outcomes
  feedLifecycle?: SocialFeedLifecycleState; // Idempotent timeline progression & race-coverage ledger
  trainer?: TrainerState; // Optional — only activated when persona explicitly selects 'Tracen Trainer'
}

export interface SocialFeedLifecycleState {
  lastSyncedDay: number;
  processedEventKeys: string[];
}

export type AptitudeRank = 'S' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type TrainingStatKey = 'speed' | 'stamina' | 'power' | 'guts' | 'wit';
export type TraineeMood = 'Great' | 'Good' | 'Normal' | 'Bad' | 'Awful';

export type RaceNegativeSkillId =
  | 'right-handed-x'
  | 'left-handed-x'
  | 'wet-conditions-x'
  | 'heavy-track-x'
  | 'spring-runner-x'
  | 'summer-runner-x'
  | 'fall-runner-x'
  | 'winter-runner-x'
  | 'sprint-x'
  | 'mile-x'
  | 'medium-x'
  | 'long-x'
  | `course-${string}-x`;

export type NegativeConditionId =
  | 'practice-poor'
  | 'migraine'
  | 'night-owl'
  | 'slacker'
  | 'slow-metabolism'
  | 'minor-strain'
  | RaceNegativeSkillId;

export interface TraineeStats {
  speed: number;
  stamina: number;
  power: number;
  guts: number;
  wit: number;
}

export interface TraineeAptitudes {
  turf: AptitudeRank;
  dirt: AptitudeRank;
  sprint: AptitudeRank;
  mile: AptitudeRank;
  medium: AptitudeRank;
  long: AptitudeRank;
  front: AptitudeRank;
  pace: AptitudeRank;
  late: AptitudeRank;
  end: AptitudeRank;
}

export interface TraineeActiveCondition {
  id: NegativeConditionId;
  name: string;
  effectSummary: string;
  detectedDay: number;
  severity: 'mild' | 'moderate' | 'serious';
  injurySeverity?: InjurySeverity;
  isMedicalCondition?: boolean;
  isCareerEnding?: boolean;
  blocksTraining?: boolean;
  blocksRacing?: boolean;
  treatmentVisitsCompleted?: number;
  treatmentVisitsRequired?: number;
  recoveryDaysRemaining: number;
  inInfirmary?: boolean;
  narrativeNote?: string;
  source: 'canon' | 'gameplay';
  // Update F: Negative Race Conditions (Purple Skills)
  category?: 'medical' | 'race-negative';
  isPurpleSkill?: boolean;
  affectedStat?: TrainingStatKey;
  statPenalty?: number;
  raceContextTag?: string;
  removableWithSp?: boolean;
  removeSpCost?: number;
}

export interface TrainingHistoryEntry {
  id: string;
  dayNumber: number;
  period: 'morning' | 'afternoon' | 'night';
  kind:
    | 'training'
    | 'rest'
    | 'infirmary'
    | 'injury'
    | 'recreation'
    | 'shrine'
    | 'crane-game'
    | 'lottery'
    | 'race'
    | 'recruitment'
    | 'skill'
    | 'evolve-skill'
    | 'event'
    | 'gift'
    | 'item'
    | 'seasonal'
    | 'objective'
    | 'romance'
    | 'retirement'
    | 'international'
    | 'travel';
  stat?: TrainingStatKey;
  title: string;
  summary: string;
  statDelta?: Partial<TraineeStats>;
  energyDelta?: number;
  skillPointsDelta?: number;
  failed?: boolean;
  createdAt: string;
}

export type ItemRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'super-rare'
  | 'epic'
  | 'legendary'
  | 'mythical'
  | 'secret';

export type InjurySeverity =
  | 'none'
  | 'fatigue'
  | 'temp-condition'
  | 'minor-injury'
  | 'moderate-injury'
  | 'severe-injury'
  | 'critical-injury'
  | 'career-ending';

export interface RaceInjuryAssessment {
  id: string;
  conditionId: NegativeConditionId;
  diagnosis: string;
  severity: 'minor-injury' | 'moderate-injury' | 'severe-injury' | 'career-ending';
  occurredDay: number;
  raceId?: string;
  raceName?: string;
  explanation: string;
  recommendedTreatment: string;
  trainingGuidance: string;
  estimatedRecoveryDays: number;
  recoveryDaysRemaining: number;
  recoveryProgressDays: number;
  lastReassessedDay?: number;
  reassessmentNote?: string;
  inInfirmary?: boolean;
  cleared?: boolean;
  clearedDay?: number;
  isCareerEnding: boolean;
  recordedAt: string;
}

export type TraineeCareerStatus =
  | 'active'
  | 'injured-sidelined'
  | 'retired-manual'
  | 'retired-injury'
  | 'completed-ura'
  | 'completed-scenario';

export type ScenarioId =
  | 'ura-finals'
  | 'unity-cup'
  | 'make-a-new-track'
  | 'grand-live'
  | 'grand-masters';

export interface TraineeObjective {
  id: string;
  category: 'career' | 'personal' | 'hidden' | 'legacy';
  title: string;
  description: string;
  targetRaceId?: string;
  targetRaceIds?: string[]; // Update C: explicit multi-race objective targets (Triple Crown, Triple Tiara, Doubles)
  completedRaceIds?: string[]; // Update C: tracks individual completed targetRaceIds
  isMandatory?: boolean; // Update C: marks career-critical objective races that lock day-skipping on race day
  rivalCharId?: string;
  conditionSummary?: string;
  historicalNote?: string;
  revealed: boolean;
  completed: boolean;
  completedDay?: number;
  progressCurrent?: number;
  progressTarget?: number;
  rewardClaimed?: boolean;
  rewardSummary?: string;
}

export type RomanticRouteStage =
  | 'professional-partnership'
  | 'personal-connection'
  | 'emotional-trust'
  | 'post-career-development'
  | 'romantic-ending';

export interface RomanticRouteProgress {
  charId: string;
  eligible: boolean;
  blockedReason?: string;
  currentStage: RomanticRouteStage;
  completedSceneIds: string[];
  chosenOptionIds: Record<string, string>;
  endingId?: string;
  endingTitle?: string;
  endingKind?: 'romantic' | 'friendship' | 'professional';
  updatedAt?: string;
}

export interface TrainerTempEffect {
  id: string;
  label: string;
  source: 'shrine' | 'event' | 'item' | 'seasonal';
  kind: 'buff' | 'debuff';
  failureRateMod: number; // e.g. -8 lowers failure chance by 8%, +12 raises by 12%
  trainingGainMod: number; // e.g. +0.12 = +12% stat gain, -0.10 = -10%
  raceScoreMod: number; // flat race score mod
  statCapMod?: number; // optional temporary/event overcap unlock above 1,200
  daysRemaining: number;
  appliedDay: number;
  description: string;
}

export interface TraineeRecord {
  charId: string;
  recruitedAt: string;
  recruitedDay: number;
  recruitmentMethod: 'tazuna-recommendation' | 'tazuna-introduction' | 'direct-pitch';
  stats: TraineeStats;
  statCaps?: Partial<TraineeStats>; // Optional per-stat cap overrides (defaults to 1,200 across all 5 stats)
  statCapBonuses?: Partial<TraineeStats>; // Optional additive cap bonuses enabling >1,200 overcap training
  facilityLevels?: Record<TrainingStatKey, number>; // Independent 1..5 facility levels per training stat
  facilityXp?: Record<TrainingStatKey, number>; // Successful training sessions per facility stat
  aptitudes: TraineeAptitudes;
  energy: number; // 0..100
  maxEnergy: number;
  mood: TraineeMood;
  skillPoints: number;
  learnedSkillIds: string[];
  evolvedSkillIds?: string[];
  activeConditions: TraineeActiveCondition[];
  tempEffects?: TrainerTempEffect[];
  consecutiveTrainings: number; // Tracks overwork risk
  totalTrainings: number;
  totalRests: number;
  totalRaces: number;
  totalWins: number;
  history: TrainingHistoryEntry[];
  lastTrainedDay?: number;
  lastTrainedPeriod?: 'morning' | 'afternoon' | 'night';
  lastRestDay?: number;
  lastInfirmaryDay?: number;
  lastRaceDay?: number;
  dailyResetDay?: number;
  dailyTrainingCount?: number;
  dailyRecreationCount?: number;
  dailyInfirmaryCount?: number;
  scheduledRaceId?: string;
  targetGoalRaceId?: string;
  goalRaceIds?: string[];
  notes?: string;
  // Expanded Phase 4–7 & 14 fields (all optional for full backward compatibility)
  careerId?: string;
  scenarioId?: ScenarioId;
  careerStatus?: TraineeCareerStatus;
  retirementReason?: string;
  retiredAt?: string;
  retiredDay?: number;
  completedScenarioAt?: string;
  partnershipLabel?: string;
  objectives?: TraineeObjective[];
  romanticRoute?: RomanticRouteProgress;
  ownPlushieReactionsSeen?: string[];
  careerEndInjuryName?: string;
  careerEndInjurySummary?: string;
  postCareerMilestones?: string[];
  // Update A — International Racing & Persistent Career Race Records (optional & backward-compatible)
  raceHistory?: RaceHistoryRecord[];
  completedRaceOccurrenceKeys?: string[];
  g1Wins?: number;
  internationalWins?: number;
  secondPlaces?: number;
  thirdPlaces?: number;
  otherPlacements?: number;
  currentLocationCountry?: string;
  overseasTrip?: OverseasTripState | null;
  internationalInvitations?: InternationalInvitation[];
  claimedObjectiveIds?: string[];
  // Race Injuries & Medical Recovery (optional & backward-compatible)
  activeInjuryAssessment?: RaceInjuryAssessment | null;
  raceInjuryHistory?: RaceInjuryAssessment[];
  lastInjuryRaceDay?: number;
}

export interface RaceHistoryRecord {
  id: string;
  occurrenceKey: string;
  raceId: string;
  raceName: string;
  grade: string;
  country: string;
  racetrack: string;
  surface: 'Turf' | 'Dirt';
  distance: string;
  distanceMeters?: number;
  distanceCategory?: 'Sprint' | 'Mile' | 'Medium' | 'Long';
  gradeLabel?: string;
  isInternational: boolean;
  year: number;
  month: number;
  day: number;
  dayNumber: number;
  simDateKey?: string;
  finishPosition: number;
  fieldSize: number;
  status: 'won' | 'placed' | 'lost';
  notableRivals: string[];
  triggeredSkills: string[];
  rewards: {
    skillPointsGain: number;
    bondDelta: number;
    reputationDelta: number;
    statGain: Partial<TraineeStats>;
    purseDisplay?: string;
  };
  conditions?: RaceConditions;
  encouragementChoice: 'calm' | 'hype' | 'tactical';
  score: number;
  scoreBreakdown?: Array<{ label: string; value: number }>;
  milestoneTag?: string;
  negativeConditionAcquired?: TraineeActiveCondition;
  injurySustained?: RaceInjuryAssessment;
  encounteredRivalIds?: string[];
  completedObjectiveTitles?: string[];
  recordedAt: string;
}

export type InternationalInvitationType =
  | 'single-race'
  | 'tournament'
  | 'festival'
  | 'overseas-training'
  | 'prestige-invite';

export interface InternationalInvitation {
  id: string;
  charId: string;
  invitationType: InternationalInvitationType;
  title: string;
  country: string;
  description: string;
  targetRaceIds: string[];
  issuedDay: number;
  expiresDay: number;
  travelDurationDays: number;
  seasonLengthDays: number;
  status: 'pending' | 'discussed' | 'accepted' | 'declined' | 'completed';
  prestigeReason: string;
  discussionNote?: string;
  reactionLine?: string;
  linkedObjectiveIds?: string[];
  isMandatoryForObjective?: boolean;
}

export interface OverseasTripState {
  active: boolean;
  country: string;
  invitationId: string;
  seasonLabel: string;
  departDay: number;
  returnDay: number;
  targetRaceIds: string[];
  acclimationLevel: number; // 0..100
  travelFatigueApplied: boolean;
  culturalNotes: string[];
  arrivalReaction?: string;
  extendedDaysCount?: number;
}

export type InventoryItemCategory =
  | 'consumable'
  | 'training'
  | 'recovery'
  | 'gift'
  | 'plushie'
  | 'collectible'
  | 'special'
  | 'career'
  | 'character-item'
  | 'experience';

export interface TrainerInventoryItem {
  id: string;
  name: string;
  category: InventoryItemCategory;
  rarity: ItemRarity;
  description: string;
  quantity: number;
  effectSummary?: string;
  source?: 'lottery' | 'crane-game' | 'event' | 'seasonal' | 'shrine' | 'career';
  charId?: string; // Set when item is a specific character plushie / keepsake
  size?: 'ordinary' | 'giant';
  obtainedAt: string;
  energyRestore?: number;
  moodStep?: number;
  skillPointsBonus?: number;
  bondBonus?: number;
  statBonus?: Partial<TraineeStats>;
  clearsMinorCondition?: boolean;
  triggersSpecialEvent?: string;
  dimensionHints?: Array<{ dimension: string; delta: number }>;
}

export interface PlushieCollectionEntry {
  id: string;
  name: string;
  size: 'ordinary' | 'giant';
  rarity: ItemRarity;
  charId?: string;
  count: number;
  giftedCount?: number;
  firstWonAt: string;
  lastWonAt: string;
}

export interface CraneGameRoundResult {
  round: number;
  outcome: 'miss' | 'single' | 'connected' | 'giant';
  caught: Array<{
    id: string;
    name: string;
    size: 'ordinary' | 'giant';
    rarity: ItemRarity;
    charId?: string;
    isOwnPlushie?: boolean;
  }>;
  description: string;
}

export interface CraneGameSessionResult {
  rounds: CraneGameRoundResult[];
  ordinaryCount: number;
  giantCount: number;
  totalPrizes: number;
  tier: 'miss' | 'small-success' | 'big-win';
  reactionText: string;
  ownPlushieWon?: boolean;
  ownPlushieReactionId?: string;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
  summary: string;
}

export interface CareerLogEntry {
  id: string;
  dayNumber: number;
  simDateKey?: string;
  period: 'morning' | 'afternoon' | 'night';
  speaker: 'trainee' | 'tazuna' | 'trainer' | 'system';
  charId?: string;
  category:
    | 'training'
    | 'rest'
    | 'infirmary'
    | 'injury'
    | 'recreation'
    | 'shrine'
    | 'crane-game'
    | 'lottery'
    | 'race'
    | 'paddock'
    | 'event'
    | 'gift'
    | 'item'
    | 'skill'
    | 'seasonal'
    | 'scout'
    | 'objective'
    | 'romance'
    | 'retirement'
    | 'milestone'
    | 'international'
    | 'travel';
  title: string;
  text: string;
  detail?: string;
  expandedDialogue?: string;
  dedupeKey?: string;
  createdAt: string;
}

export interface DynamicCareerEventChoice {
  id: string;
  label: string;
  hint: string;
  statDelta?: Partial<TraineeStats>;
  energyDelta?: number;
  moodStep?: number;
  skillPointsDelta?: number;
  bondDelta?: number;
  reputationDelta?: number;
  clearsMinorCondition?: boolean;
  grantsItemId?: string;
  interactionType?:
    | 'training_guidance'
    | 'shared_recreation'
    | 'gift_or_prize'
    | 'race_victory'
    | 'race_defeat_support'
    | 'casual_chat';
  outcomeText: string;
}

export type CareerEventStatus = 'available' | 'active' | 'resolved' | 'expired';

export interface DynamicCareerEvent {
  id: string;
  templateId: string;
  charId: string;
  careerId?: string;
  scenarioId?: ScenarioId;
  kind:
    | 'training'
    | 'infirmary'
    | 'race'
    | 'teammate'
    | 'rival'
    | 'friendship'
    | 'struggle'
    | 'post-race'
    | 'recovery'
    | 'recreation'
    | 'celebration'
    | 'secret'
    | 'conditional'
    | 'milestone'
    | 'valentine'
    | 'birthday'
    | 'injury'
    | 'retirement';
  title: string;
  description: string;
  dialogue: string;
  isSecret?: boolean;
  dayNumber: number;
  status?: CareerEventStatus;
  rewardClaimed?: boolean;
  cooldownUntilDay?: number;
  choices: DynamicCareerEventChoice[];
  resolvedChoiceId?: string;
  resolvedOutcomeText?: string;
  createdAt: string;
}

export interface CareerEventHistoryRecord {
  instanceId: string;
  templateId: string;
  charId: string;
  careerId?: string;
  scenarioId?: ScenarioId;
  dayNumber: number;
  status: CareerEventStatus;
  selectedChoiceId?: string;
  rewardClaimed: boolean;
  resolvedAt?: string;
}

export interface DailyActionState {
  dayNumber: number;
  turnsUsed: number;
  maxTurnsPerDay: number;
  trainingCount: number;
  maxTrainingsPerDay: number;
  recreationCount: number;
  maxRecreationsPerDay: number;
  specialRecreationDone?: boolean;
  specialRecreationType?: 'shrine' | 'crane-game' | 'lottery';
  maxSpecialRecreationsPerDay?: number;
  infirmaryCount: number;
  maxInfirmaryPerDay: number;
  shrineDone: boolean;
  craneDone: boolean;
  lotteryDone: boolean;
  raceDone: boolean;
  restDone: boolean;
}

export interface SavedPaddockCall {
  raceId: string;
  charId: string;
  choice: 'calm' | 'hype' | 'tactical';
  dayNumber: number;
  locked: boolean;
  createdAt: string;
}

export interface CelebratedSeasonalState {
  valentineYears?: Record<string, string[]>; // year -> charIds celebrated
  birthdayYears?: Record<string, boolean>; // year -> triggered
}

export interface TrainerInventory {
  hotSpringTickets: number;
  plushies: Array<{ id: string; name: string; rarity: ItemRarity; size?: 'ordinary' | 'giant'; wonAt: string; charId?: string }>;
  lotteryRewards: Array<{ id: string; name: string; tier: string; rarity?: ItemRarity; wonAt: string; charId?: string }>;
  carrotVouchers: number;
  items?: TrainerInventoryItem[];
  plushieCollection?: Record<string, PlushieCollectionEntry>;
  giftsGiven?: number;
}

export interface TrainerState {
  onboardingSentAt?: string;
  onboardingUniverseDay?: number;
  reputation: number; // 0..100 trainer standing recognized by other Umas
  scoutAttempts: Record<string, { attempts: number; lastDay: number; lastOutcome: 'accepted' | 'declined' | 'deferred'; lastReason?: string; cooldownUntilDay?: number }>;
  trainees: Record<string, TraineeRecord>;
  inventory: TrainerInventory;
  lastLotteryDay?: number;
  lastShrineDay?: number;
  lastCraneDay?: number;
  lastSpecialRecreationDay?: number;
  lastCareerEventCheckDay?: number;
  totalActionsCompleted: number;
  pendingActivityFollowups?: Array<{
    id: string;
    charId: string;
    kind: string;
    summary: string;
    createdAt: string;
  }>;
  lastScoutPoolIds?: string[];
  scoutRefreshCount?: number;
  dailyActions?: DailyActionState;
  careerLog?: CareerLogEntry[];
  activeCareerEvent?: DynamicCareerEvent | null;
  completedEventIds?: string[];
  eventHistory?: CareerEventHistoryRecord[];
  eventCooldowns?: Record<string, number>; // `${charId}:${templateId}` -> cooldownUntilDay
  paddockCallsByRace?: Record<string, SavedPaddockCall>;
  celebratedEvents?: CelebratedSeasonalState;
  seenOwnPlushieMessages?: Record<string, string[]>; // charId -> reaction IDs already shown
  lastEventAppearedCharIds?: string[]; // Prevents repetitive cameo appearances (e.g. Rice Shower in Bourbon's career)
}

export interface RaceFieldEntry {
  name: string;
  charId?: string;
  isMob: boolean;
  runningStyle: RunningStyle;
  estimatedScore: number;
  finishPosition?: number;
}

export interface RaceConditions {
  weather: 'Sunny' | 'Cloudy' | 'Rainy' | 'Snowy';
  trackCondition: 'Firm' | 'Good' | 'Soft' | 'Heavy';
  paceTempo: 'Slow' | 'Standard' | 'High';
}

export interface RaceDayOutcome {
  raceId: string;
  raceName: string;
  grade: string;
  charId: string;
  finishPosition: number;
  fieldSize: number;
  status: 'won' | 'placed' | 'lost';
  score: number;
  staminaSufficient: boolean;
  staminaRequired?: number;
  effectiveStamina?: number;
  triggeredSkills: string[];
  rushedPenalty: boolean;
  gutsDuelTriggered: boolean;
  suitabilitySummary: string;
  encouragementChoice: 'calm' | 'hype' | 'tactical';
  paddockCallLocked?: boolean;
  conditions?: RaceConditions;
  fieldPreview?: RaceFieldEntry[];
  scoreBreakdown?: Array<{ label: string; value: number }>;
  rivalNote?: string;
  reactionText: string;
  statGain: Partial<TraineeStats>;
  skillPointsGain: number;
  energyCost: number;
  bondDelta: number;
  reputationDelta: number;
  simDateKey?: string;
  recordedAt: string;
  // Update A metadata
  country?: string;
  racetrack?: string;
  surface?: 'Turf' | 'Dirt';
  distance?: string;
  distanceMeters?: number;
  distanceCategory?: 'Sprint' | 'Mile' | 'Medium' | 'Long';
  gradeLabel?: string;
  isInternational?: boolean;
  occurrenceKey?: string;
  year?: number;
  month?: number;
  day?: number;
  fullFieldOrder?: RaceFieldEntry[];
  milestoneTag?: string;
  purseDisplay?: string;
  negativeConditionAcquired?: TraineeActiveCondition;
  injurySustained?: RaceInjuryAssessment;
  completedObjectiveTitles?: string[];
  encounteredRivalIds?: string[];
}

export type RaceParticipationStatus =
  | 'scheduled'
  | 'participating'
  | 'finished'
  | 'won'
  | 'placed'
  | 'lost';

export interface RaceParticipationRecord {
  raceId: string;
  charId: string;
  status: RaceParticipationStatus;
  finishPosition?: number;
  simDateKey?: string;
  recordedAt: string;
  notes?: string;
}

export interface GlobalPersonaTemplate {
  id: string;
  label: string; // Optional internal template label (defaults to displayName)
  displayName: string;
  handle: string;
  role: string;
  bio: string;
  description: string; // Private AI-only description — never auto-revealed to characters
  avatarUrl: string;
  bannerUrl?: string;
  avatarColor: string;
  verification?: PersonaVerificationState;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  username: string;
  publicHandle: string;
  isCreator: boolean;
  createdAt: string;
}

export interface UniverseSummary {
  id: string;
  name: string;
  revision?: number;
  dayNumber: number;
  starterCharId?: string;
  personaDisplayName?: string;
  personaHandle?: string;
  personaAvatarUrl?: string;
  personaAvatarColor?: string;
  postCount: number;
  dmThreadCount: number;
  bondCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortableBackupAttachment {
  filename: string;
  mime: string;
  size: number;
  sha256: string;
  base64: string;
}

export interface PortableBackupUniverse {
  id: string;
  name: string;
  revision?: number;
  state: WorldState;
  createdAt: string;
  updatedAt: string;
}

export interface PortableBackupSummary {
  universeCount: number;
  universeNames: string[];
  personaCount: number;
  dmThreadCount: number;
  dmMessageCount: number;
  groupChatCount: number;
  groupMessageCount: number;
  bondCount: number;
  memoriesCount: number;
  titlesCount: number;
  attachmentCount: number;
  postCount: number;
}

export interface PortableBackupBundle {
  format: 'umax-portable-backup-v1';
  schemaVersion?: number;
  exportedAt: string;
  checksumSha256: string;
  account: {
    id: string;
    username: string;
    publicHandle: string;
    isCreator: boolean;
    createdAt: string;
  };
  activeUniverseId?: string | null;
  settings?: {
    darkMode?: boolean;
  };
  summary?: PortableBackupSummary;
  universes: PortableBackupUniverse[];
  personas: GlobalPersonaTemplate[];
  uploads: PortableBackupAttachment[];
}

export interface BackupUniverseActionPreview {
  id: string;
  name: string;
  action: 'create' | 'merge';
  existingName?: string;
  dmCount: number;
  groupChatCount: number;
  groupMessageCount: number;
  bondCount: number;
  memoriesCount: number;
  titlesCount: number;
  postCount: number;
  personaHandle?: string;
  personaDisplayName?: string;
  updatedAt: string;
}

export interface PortableBackupPreviewResult {
  ok: true;
  checksumValid: boolean;
  format: string;
  schemaVersion: number;
  exportedAt: string;
  accountUsername: string;
  accountPublicHandle: string;
  isLegacySingleUniverse?: boolean;
  activeUniverseId: string | null;
  summary: PortableBackupSummary;
  universes: BackupUniverseActionPreview[];
  personasNew: number;
  personasExisting: number;
  attachmentsNew: number;
  attachmentsExisting: number;
  warnings: string[];
}

export type ActiveTab =
  | 'feed'
  | 'characters'
  | 'messages'
  | 'activities'
  | 'events'
  | 'notifications'
  | 'profile'
  | 'trainer';
