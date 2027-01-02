import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  NPC_COLOR_POOL,
  buildDynamicLorebookContext,
  getBondProfileForCharacter,
  getBondStageInstruction,
  getSpeechQuirkForCharacter,
} from './src/data/lorebook.js';
import { UMAMUSUME_CHARACTERS } from './src/data/characters.js';
import { MEDIA_ACCOUNT_BY_HANDLE } from './src/data/mediaAccounts.js';
import { isTracenTrainerRole } from './src/data/personaRoles.js';
import {
  buildCharacterEventDmFallback,
  getTraineeProfile,
  isTraineeRetired,
  previewRecruitmentChance,
  validatePitchCharacterMatch,
  type PitchStyle,
  type TrainerEventKind,
} from './src/utils/trainerEngine.js';
import { pickDynamicCareerEvent } from './src/data/trainer/careerEvents.js';
import {
  findSafeMultiSourceImage,
  isAllowedPostImageUrl,
  toBooruCharTag,
  type SafePostImageResult,
} from './server/imageFetcher.js';
import {
  computeNpcStoryCommentLikes,
  computePlayerStoryCommentLikes,
} from './src/utils/storyLikes.js';
import { stripImageMetadataTags } from './src/utils/socialTextSanitizer.js';
import {
  authenticateAccount,
  buildPersonaSnapshotFromTemplate,
  createAccountSafetySnapshot,
  createPersonaForAccount,
  createSessionForAccount,
  createUniverseForAccount,
  deletePersonaForAccount,
  deleteSavedPersonaInUniverse,
  deleteSessionByToken,
  deleteUniverseForAccount,
  exportAccountBackupBundle,
  findAccountByToken,
  getDbStorageStatus,
  getPersonaForAccount,
  getUniverseForAccount,
  isAuthoritativeCreator,
  listAccountBackupSnapshots,
  listPersonasForAccount,
  listUniversesForAccount,
  migrateLegacyPersonasForAccount,
  previewAccountBackupBundle,
  recoverAccountPassword,
  registerAccount,
  requestPersonaBlueVerification,
  restoreAccountBackupBundle,
  restoreAccountFromSnapshot,
  reviewPersonaBlueVerification,
  sanitizeUniverseHandle,
  toGlobalPersonaTemplate,
  toPublicUser,
  toUniverseSummary,
  updatePersonaForAccount,
  updateUniverseForAccount,
  withDbLock,
  type AccountRecord,
} from './server/db.js';
import {
  evaluateCreatorRecognition,
  isCanonicalCreatorPersonaHandle,
} from './src/easter-eggs/CreatorRecognition.js';
import {
  getCreatorKnownContextLine,
  getCreatorReactionSpec,
} from './src/easter-eggs/creatorReactions.js';
import { evaluateImpersonationPenalty } from './src/easter-eggs/FakeCreatorsRecognition.js';
import {
  buildSimulationCalendarPromptContext,
  getJapaneseCalendarStatus,
} from './src/data/lorebooks/japaneseCalendar.js';
import { isValidTimezone } from './src/utils/realTimeClock.js';
import {
  buildGeminiImageParts,
  resolveUploadedImageForAccount,
  saveValidatedImageUpload,
} from './server/attachments.js';
import {
  evaluateNewUnlockedTitles,
  getCharacterTitleDetails,
  getNewUnlockedTitleNotifications,
} from './src/data/specialTitles.js';
import {
  buildPostRaceReactionPromptContext,
  summarizeRecordedRaceResults,
} from './src/utils/raceSeason.js';
import { sanitizeIncomingRelationshipLabel } from './src/utils/relationshipDimensions.js';
import {
  classifySafeDmInteraction,
  detectAiBoundarySignal,
  doesReplyCompromiseBoundary,
  evaluateInteractionBoundaries,
} from './src/utils/boundaryProtection.js';
import { getCharacterRelationshipProfile } from './src/data/relationships/characterRelationshipProfiles.js';
import { isProtectedCharacter } from './src/data/relationships/protectedCharacters.js';
import { CHARACTER_BY_ID } from './src/data/characters.js';
import { getBlockingReconciliationProfile } from './src/data/relationships/blockingReconciliationProfiles.js';
import {
  buildCharacterBlockMessage,
  clampMeter,
  computeDeteriorationDelta,
  evaluateReconciliationAttempt,
  shouldCharacterBlock,
} from './src/utils/blockingReconciliation.js';
import { classifyNicknameTone } from './src/utils/nicknames.js';
import {
  buildTemporalContinuityDirective,
  deriveVerifiedCreatorContinuityMemory,
  formatThreadHistoryForPrompt,
} from './src/utils/memoryRecall.js';
import type {
  CharacterRelation,
  DynamicCareerEvent,
  ReconciliationMethod,
  TraineeRecord,
  TrainerState,
  WorldState,
} from './src/types/social.js';

function sanitizeEmojiReaction(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 16) return undefined;
  // Require an actual emoji/pictograph character (never plain ASCII words or punctuation)
  if (!/\p{Extended_Pictographic}/u.test(trimmed)) return undefined;
  return trimmed;
}

function getRequestUserTimezone(req: Request): string | undefined {
  const headerTz = String(req.headers['x-user-timezone'] || '').trim();
  if (headerTz && isValidTimezone(headerTz)) return headerTz;
  const queryTz = typeof req.query.tz === 'string' ? req.query.tz.trim() : '';
  if (queryTz && isValidTimezone(queryTz)) return queryTz;
  return undefined;
}

interface RequestSimClock {
  dayNumber: number;
  dateKey: string;
  period: string;
  periodLabel: string;
  formattedFull: string;
}

function getRequestSimClock(req: Request): RequestSimClock | undefined {
  const raw = (req.body as { simClock?: unknown } | undefined)?.simClock;
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const dayNumber = Math.max(1, Math.floor(Number(obj.dayNumber) || 0));
  const dateKey = typeof obj.dateKey === 'string' ? obj.dateKey.trim() : '';
  const period = typeof obj.period === 'string' ? obj.period.trim() : 'morning';
  const periodLabel = typeof obj.periodLabel === 'string' ? obj.periodLabel.trim() : 'Morning';
  const formattedFull = typeof obj.formattedFull === 'string' ? obj.formattedFull.trim() : '';
  if (!dayNumber || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !formattedFull) return undefined;
  return {
    dayNumber,
    dateKey,
    period: period.slice(0, 16),
    periodLabel: periodLabel.slice(0, 20),
    formattedFull: formattedFull.slice(0, 48),
  };
}

function getRequestRaceResultsSummary(req: Request): string | undefined {
  const raw = (req.body as { recordedRaceResultsSummary?: unknown } | undefined)
    ?.recordedRaceResultsSummary;
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, 600);
}

interface UpcomingPlanRef {
  title: string;
  location: string;
  vibe: string;
  timingLabel: string;
}

function formatUpcomingPlansContext(rawPlans: unknown): string {
  if (!Array.isArray(rawPlans) || rawPlans.length === 0) return '';
  const clean = rawPlans
    .filter((p): p is UpcomingPlanRef => Boolean(p && typeof p === 'object' && (p as UpcomingPlanRef).title))
    .slice(0, 4)
    .map(
      (p) =>
        `- "${String(p.title).slice(0, 60)}" at ${String(p.location || 'Tracen Campus').slice(0, 50)} (${String(p.vibe || 'chill').slice(0, 16)}) — ${String(p.timingLabel || 'upcoming').slice(0, 48)}`
    );
  if (clean.length === 0) return '';
  return `\n[UPCOMING SCHEDULED PLANS WITH USER]\n${clean.join('\n')}\n(You remember these scheduled plans — react naturally when relevant or when approaching, without spamming invites!)\n`;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Proven fast free-tier model: gemini-3.5-flash-lite with minimal thinking responds in ~0.5-3s
// (gemini-helium and gemini-4-hydrogen frequently stall/timeout on the free tier).
const MODEL = 'gemini-3.5-flash-lite';

function isRetryableGeminiError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('resource_exhausted') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('deadline_exceeded') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('traffic') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed') ||
    msg.includes('empty')
  );
}

async function callGeminiInteraction(params: {
  input: string | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }>;
  system_instruction: string;
  response_format: {
    type: 'text';
    mime_type: 'application/json';
    schema: Record<string, unknown>;
  };
  timeoutMs?: number;
}): Promise<{ output_text?: string }> {
  const baseTimeout = params.timeoutMs ?? 20_000;
  const attempts: Array<{ model: string; thinking: 'minimal'; delayMs: number; timeoutMs: number }> = [
    { model: MODEL, thinking: 'minimal', delayMs: 0, timeoutMs: baseTimeout },
    { model: MODEL, thinking: 'minimal', delayMs: 450, timeoutMs: baseTimeout + 4_000 },
    { model: MODEL, thinking: 'minimal', delayMs: 950, timeoutMs: baseTimeout + 8_000 },
  ];

  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
    }
    try {
      const interaction = await Promise.race([
        ai.interactions.create({
          model: attempt.model,
          input: params.input as Parameters<typeof ai.interactions.create>[0]['input'],
          system_instruction: params.system_instruction,
          generation_config: { thinking_level: attempt.thinking },
          store: false,
          response_format: params.response_format as Parameters<
            typeof ai.interactions.create
          >[0]['response_format'],
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Request timed out due to heavy traffic')), attempt.timeoutMs)
        ),
      ]);
      if (!interaction.output_text || !interaction.output_text.trim()) {
        throw new Error('Model returned an empty response');
      }
      return interaction;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      // Auth/key errors should fail immediately without wasting retries
      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
        throw err;
      }
      if (!isRetryableGeminiError(err) && i >= 1) {
        throw err;
      }
      console.warn(
        `[UmaX Gemini retry ${i + 1}/${attempts.length}] model=${attempt.model} err=${msg.slice(0, 140)}`
      );
    }
  }
  throw lastErr instanceof Error
    ? lastErr
    : new Error('Gemini is currently busy. Please try again in a few seconds.');
}

interface CharacterBrief {
  id: string;
  name: string;
  handle: string;
  dorm: string;
  era: string;
  personality: string;
  voiceStyle: string;
  catchphrase: string;
  closeFriends: string[];
  loreFacts?: string;
  followers?: number;
  affinity?: number;
  statusLabel?: string;
  mood?: string;
  following?: boolean;
  followsUser?: boolean;
  knowsPrivateBio?: boolean;
  knowsCreator?: boolean;
  impersonationStrikes?: number;
  boundaryStrikes?: number;
  deterioration?: number;
  blockedByCharacter?: boolean;
  blockedByUser?: boolean;
  memories?: string[];
  nickname?: string;
  relationshipDimensions?: {
    emotional: number;
    romantic: number;
    competitive: number;
    conflict: number;
  };
}

function roundBond(val: unknown, fallback = 0): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.round(num * 10) / 10;
}

interface RawReply {
  authorId: string;
  isNpc?: boolean;
  npcName?: string;
  npcHandle?: string;
  content: string;
  likes: number;
  affinityDelta?: number;
  reason?: string;
  relationshipTag?: string;
  mood?: string;
  memory?: string;
  followsUser?: boolean;
}

function pickNpcColor(handle: string): string {
  let hash = 0;
  for (let i = 0; i < handle.length; i++) hash = (hash * 31 + handle.charCodeAt(i)) | 0;
  return NPC_COLOR_POOL[Math.abs(hash) % NPC_COLOR_POOL.length];
}

const SERVER_CHAR_BY_ID = new Map(UMAMUSUME_CHARACTERS.map((c) => [c.id, c]));
const SERVER_MENTION_MAP = new Map<string, string>();
for (const c of UMAMUSUME_CHARACTERS) {
  const handle = c.handle;
  SERVER_MENTION_MAP.set(c.handle.toLowerCase(), handle);
  SERVER_MENTION_MAP.set(c.id.toLowerCase(), handle);
  SERVER_MENTION_MAP.set(c.id.toLowerCase().replace(/-/g, '_'), handle);
  SERVER_MENTION_MAP.set(c.name.toLowerCase().replace(/[^a-z0-9]/g, ''), handle);
  SERVER_MENTION_MAP.set(c.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''), handle);
}

function resolveMentionHandles(text: string): string {
  const cleaned = stripImageMetadataTags(text || '');
  if (!cleaned || !cleaned.includes('@')) return cleaned;
  return cleaned.replace(/@([A-Za-z0-9_]+)/g, (full, raw: string) => {
    const lower = raw.toLowerCase();
    const mapped =
      SERVER_MENTION_MAP.get(lower) ||
      SERVER_MENTION_MAP.get(lower.replace(/_/g, '-')) ||
      SERVER_MENTION_MAP.get(lower.replace(/[^a-z0-9]/g, ''));
    return mapped ? `@${mapped}` : full;
  });
}

function getCharacterFollowers(charId: string, overrideMap?: Map<string, number>): number {
  const ov = overrideMap?.get(charId);
  if (typeof ov === 'number' && ov > 0) return ov;
  return SERVER_CHAR_BY_ID.get(charId)?.baseFollowers ?? 250_000;
}

function computeScaledPostMetrics(followers: number, isMediaPost: boolean): { likes: number; reposts: number } {
  const effectiveFollowers = isMediaPost ? 2_200_000 : Math.max(25_000, followers);
  const ratio = isMediaPost
    ? 0.025 + Math.random() * 0.045
    : 0.018 + Math.random() * 0.036;
  const likes = Math.max(950, Math.min(480_000, Math.round(effectiveFollowers * ratio)));
  const reposts = Math.max(85, Math.min(72_000, Math.round(likes * (0.09 + Math.random() * 0.11))));
  return { likes, reposts };
}

function computeScaledReplyLikes(params: {
  authorId: string;
  isNpc: boolean;
  parentPostLikes: number;
  followerMap?: Map<string, number>;
  isStory?: boolean;
  userCommentLikes?: number;
}): number {
  const jitter = 0.78 + Math.random() * 0.44;
  const parentCap =
    params.parentPostLikes > 0
      ? Math.max(18, Math.round(params.parentPostLikes * (0.14 + Math.random() * 0.24)))
      : Infinity;
  if (params.isNpc) {
    if (params.isStory) {
      return computeNpcStoryCommentLikes(params.userCommentLikes ?? 1_500);
    }
    const base = Math.max(12, Math.min(6_800, Math.round(params.parentPostLikes * (0.008 + Math.random() * 0.028))));
    return Math.max(8, Math.min(parentCap, Math.round(base * jitter)));
  }
  const f = getCharacterFollowers(params.authorId, params.followerMap);
  // Power curve ensures megastars (3M+) reliably beat mid-tier (900K) and rookie (100K) Umas
  // while never eclipsing the parent post's own likes!
  const starPower = Math.pow(Math.max(30_000, f) / 1_000_000, 0.78);
  const baseUma = params.isStory
    ? Math.max(120, Math.round(starPower * 2_400 + (params.userCommentLikes ?? 0) * 1.1))
    : Math.max(120, Math.round(starPower * 18_000 + params.parentPostLikes * 0.12));
  const scaled = Math.max(18, Math.min(240_000, Math.round(baseUma * jitter)));
  if (params.isStory) return scaled;
  return Math.max(18, Math.min(scaled, parentCap));
}

function normalizeReply(
  r: RawReply,
  validSet: Set<string>,
  scaleMax = 1.6,
  likeOpts?: {
    parentPostLikes?: number;
    followerMap?: Map<string, number>;
    isStory?: boolean;
    userCommentLikes?: number;
  }
) {
  const parentLikes = likeOpts?.parentPostLikes ?? 32_000;
  if (r.isNpc || r.authorId === 'npc') {
    const cleanHandle = (r.npcHandle || 'tracen_fan_' + Math.floor(Math.random() * 999))
      .replace(/^@/, '')
      .replace(/[^A-Za-z0-9_]/g, '')
      .slice(0, 20) || 'turf_viewer';
    const cleanName = (r.npcName || cleanHandle).trim().slice(0, 28) || 'Fan Account';
    return {
      authorId: 'npc',
      npcAuthor: {
        name: cleanName,
        handle: cleanHandle,
        avatarColor: pickNpcColor(cleanHandle),
      },
      content: resolveMentionHandles(r.content),
      likes: computeScaledReplyLikes({
        authorId: 'npc',
        isNpc: true,
        parentPostLikes: parentLikes,
        followerMap: likeOpts?.followerMap,
        isStory: likeOpts?.isStory,
        userCommentLikes: likeOpts?.userCommentLikes,
      }),
      affinityDelta: 0,
      reason: undefined,
      relationshipTag: undefined,
      mood: undefined,
      memory: undefined,
      followsUser: false,
    };
  }
  if (!validSet.has(r.authorId)) return null;
  const clampedDelta =
    typeof r.affinityDelta === 'number'
      ? roundBond(Math.max(-scaleMax, Math.min(scaleMax, r.affinityDelta)))
      : undefined;
  return {
    authorId: r.authorId,
    content: resolveMentionHandles(r.content),
    likes: computeScaledReplyLikes({
      authorId: r.authorId,
      isNpc: false,
      parentPostLikes: parentLikes,
      followerMap: likeOpts?.followerMap,
      isStory: likeOpts?.isStory,
      userCommentLikes: likeOpts?.userCommentLikes,
    }),
    affinityDelta: clampedDelta,
    reason: r.reason?.trim().slice(0, 120) || undefined,
    relationshipTag: r.relationshipTag?.trim().slice(0, 48) || undefined,
    mood: r.mood,
    memory: r.memory,
    followsUser: Boolean(r.followsUser),
  };
}

function formatCharacterRoster(chars: CharacterBrief[]): string {
  return chars
    .map(
      (c) =>
        `- id="${c.id}" | ${c.name} (@${c.handle}) | ${c.dorm}, ${c.era} | personality: ${c.personality} | voice: ${c.voiceStyle} | intro/vibe: "${c.catchphrase}" | friends: [${c.closeFriends.join(', ')}]${
          c.loreFacts ? ` | official facts: ${c.loreFacts}` : ''
        }${
          c.statusLabel || typeof c.affinity === 'number'
            ? ` | relation to user: ${c.statusLabel || 'Acquaintance'} (${c.affinity ?? 0}/100)${
                c.nickname ? ` | user's custom chat nickname for her: "${c.nickname}"` : ''
              }${
                c.memories?.length ? ` | memories: [${c.memories.slice(-3).join('; ')}]` : ''
              }`
            : ''
        }`
    )
    .join('\n');
}

function requireApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.',
    });
    return false;
  }
  return true;
}

function extractJson<T>(raw: string | undefined, fallbackMsg: string): T {
  const cleaned = (raw ?? '').trim();
  if (!cleaned) {
    throw new Error(fallbackMsg);
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error(fallbackMsg);
  }
}

function formatUpstreamError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('traffic') || msg.toLowerCase().includes('overloaded') || msg.toLowerCase().includes('unavailable')) {
    return {
      status: 503,
      message: 'AI servers are busy right now after multiple retries. Please tap Retry in a moment.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'API key error. Please check your key in Settings > Secrets.',
    };
  }
  return { status: 502, message: msg || 'Failed to generate AI response.' };
}

const app = express();
app.set('trust proxy', 1);
app.use('/api/account/backup/preview', express.json({ limit: '30mb' }));
app.use('/api/account/backup/restore', express.json({ limit: '30mb' }));
app.use(express.json({ limit: '12mb' }));

const SESSION_COOKIE_NAME = 'umax_session';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function extractSessionToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const t = auth.slice(7).trim();
    if (t) return t;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function isLocalPlainHttpHost(req: Request): boolean {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.startsWith('[::1]');
}

function isHttpsRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (req.secure || proto === 'https' || req.protocol === 'https') return true;
  const origin = String(req.headers.origin || '').toLowerCase();
  if (origin.startsWith('https://')) return true;
  const referer = String(req.headers.referer || '').toLowerCase();
  if (referer.startsWith('https://')) return true;
  const appUrl = String(process.env.APP_URL || '').trim().toLowerCase();
  if (appUrl.startsWith('https://') && !isLocalPlainHttpHost(req)) return true;
  return false;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const maxAgeSec = 60 * 60 * 24 * 30;
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`
    );
  }
}

function clearSessionCookie(req: Request, res: Response): void {
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
    );
  }
}

function getAuthenticatedAccount(req: Request): AccountRecord | null {
  const token = extractSessionToken(req);
  return findAccountByToken(token);
}

function verifyMutationOrigin(req: Request): boolean {
  // Authorization Bearer header is inherently CSRF-resistant
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'UmaX') return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function stripBracketAttachments(text: string): string {
  return stripImageMetadataTags(String(text || ''))
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatPersonaLine(
  persona: {
    displayName: string;
    handle: string;
    role: string;
    bio?: string;
    description?: string;
    followers?: number;
  },
  allowPrivateBio = false
): string {
  const bioText = persona.bio?.trim();
  const descText = persona.description?.trim();
  const followers =
    typeof persona.followers === 'number' ? `, ${persona.followers.toLocaleString()} followers` : '';
  return `${persona.displayName} (@${persona.handle}, ${persona.role}${followers})${
    bioText ? ` — Public Bio: "${bioText.slice(0, 220)}"` : ''
  }${
    allowPrivateBio && descText
      ? ` — Known Personal Details (learned organically through friendship/mentions/rumors, never say you read a hidden bio): "${descText.slice(0, 480)}"`
      : ` — PRIVACY RULE: Strangers and low-bond Umas do NOT know ${persona.displayName}'s hidden hobbies, hometown, favorite games, or secret background unless ${persona.displayName} explicitly shares them in this conversation or post.`
  }`;
}

const ALL_KNOWN_UMA_TAGS = new Set(
  UMAMUSUME_CHARACTERS.map((c) => toBooruCharTag(c.name)).filter(Boolean)
);
const ALL_KNOWN_UMA_NAMES_LOWER = UMAMUSUME_CHARACTERS.map((c) =>
  c.name.replace(/\([^)]*\)/g, '').trim().toLowerCase()
).filter((n) => n.length >= 4);

async function findSafePostImageFast(
  charName: string,
  postText: string,
  timeoutMs = 4200,
  excludeIds?: string[]
): Promise<SafePostImageResult | null> {
  return await findSafeMultiSourceImage({
    charName,
    postText,
    allKnownUmaTags: ALL_KNOWN_UMA_TAGS,
    allKnownUmaNamesLower: ALL_KNOWN_UMA_NAMES_LOWER,
    excludeIds,
    timeoutMs,
  });
}

// Health endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    hasKey: Boolean(process.env.GEMINI_API_KEY),
    storage: getDbStorageStatus(),
  });
});

// Explicit storage provider status endpoint (never reports local ephemeral disk as permanent cloud)
app.get('/api/storage/status', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    storage: getDbStorageStatus(),
  });
});

// Real-time Japanese cultural calendar & dual-timezone clock status
app.get('/api/calendar/status', (req: Request, res: Response) => {
  const tz = getRequestUserTimezone(req);
  res.json(getJapaneseCalendarStatus(new Date(), tz));
});

// ============================================================
// AUTHENTICATION & CREATOR RESERVATION ROUTES
// ============================================================

app.post('/api/auth/register', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie, Origin');
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const { username, publicHandle, password, creatorClaimCode } = (req.body || {}) as {
    username?: string;
    publicHandle?: string;
    password?: string;
    creatorClaimCode?: string;
  };
  try {
    const out = await withDbLock(() => {
      const result = registerAccount({
        username: String(username || ''),
        publicHandle: String(publicHandle || ''),
        password: String(password || ''),
        creatorClaimCode: typeof creatorClaimCode === 'string' ? creatorClaimCode : undefined,
      });
      if (!result.ok) {
        return { ok: false as const, result };
      }
      const session = createSessionForAccount(result.account.id);
      return {
        ok: true as const,
        user: toPublicUser(result.account),
        token: session.token,
        recoveryCode: result.recoveryCode,
      };
    });
    if (!out.ok) {
      res.status(out.result.status).json({
        code: out.result.code,
        requiresConfirm: Boolean(out.result.requiresConfirm),
        error: out.result.error,
      });
      return;
    }
    setSessionCookie(req, res, out.token);
    res.status(201).json({
      user: out.user,
      token: out.token,
      recoveryCode: out.recoveryCode,
    });
  } catch (err) {
    console.error('[UmaX Auth] Registration persistence failure:', err);
    res.status(503).json({ error: 'Database temporarily unavailable during registration. Please retry.' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie, Origin');
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const { username, password } = (req.body || {}) as {
    username?: string;
    password?: string;
  };
  try {
    const out = await withDbLock(() => {
      const account = authenticateAccount(String(username || ''), String(password || ''));
      if (!account) return null;
      const session = createSessionForAccount(account.id);
      return {
        user: toPublicUser(account),
        token: session.token,
      };
    });
    if (!out) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }
    setSessionCookie(req, res, out.token);
    res.json(out);
  } catch (err) {
    console.error('[UmaX Auth] Sign-in database failure:', err);
    res.status(503).json({ error: 'Database temporarily unavailable. Please retry.' });
  }
});

app.post('/api/auth/logout', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie, Origin');
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const token = extractSessionToken(req);
  try {
    await withDbLock(() => {
      deleteSessionByToken(token);
    });
  } catch (err) {
    console.error('[UmaX Auth] Logout session cleanup error:', err);
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie, Origin');
  try {
    const user = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      return account ? toPublicUser(account) : null;
    });
    res.json({ user });
  } catch (err) {
    console.error('[UmaX Auth] /api/auth/me database error:', err);
    res.status(503).json({ error: 'Unable to verify session right now. Please retry.' });
  }
});

app.post('/api/auth/recover', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie, Origin');
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const { username, recoveryCode, newPassword } = (req.body || {}) as {
    username?: string;
    recoveryCode?: string;
    newPassword?: string;
  };
  try {
    const out = await withDbLock(() => {
      const result = recoverAccountPassword({
        username: String(username || ''),
        recoveryCode: String(recoveryCode || ''),
        newPassword: String(newPassword || ''),
      });
      if (!result.ok) {
        return { ok: false as const, status: result.status, error: result.error };
      }
      const session = createSessionForAccount(result.account.id);
      return {
        ok: true as const,
        user: toPublicUser(result.account),
        token: session.token,
        nextRecoveryCode: result.nextRecoveryCode,
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    setSessionCookie(req, res, out.token);
    res.json({
      ok: true,
      user: out.user,
      token: out.token,
      nextRecoveryCode: out.nextRecoveryCode,
    });
  } catch (err) {
    console.error('[UmaX Auth] Recovery database failure:', err);
    res.status(503).json({ error: 'Database temporarily unavailable during recovery. Please retry.' });
  }
});

// ============================================================
// INDEPENDENT MULTI-UNIVERSE SAVE SLOT ROUTES (STRICT OWNERSHIP)
// ============================================================

app.get('/api/universes', async (req: Request, res: Response) => {
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) return { ok: false as const, status: 401, error: 'Authentication required.' };
      return {
        ok: true as const,
        universes: listUniversesForAccount(account.id).map(toUniverseSummary),
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({ universes: out.universes });
  } catch (err) {
    console.error('[UmaX DB] Failed to verify user in GET /api/universes:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.post('/api/universes', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const { name, state, personaTemplateId } = (req.body || {}) as {
    name?: string;
    personaTemplateId?: string;
    state?: Record<string, unknown> & {
      persona?: { handle?: string };
      personaConfigured?: boolean;
      personaTemplateId?: string;
    };
  };
  if (!state || typeof state !== 'object') {
    res.status(400).json({ error: 'Universe state is required.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, body: { error: 'Authentication required.' } };
      }
      const sanitizedState = structuredClone(state) as unknown as Parameters<typeof createUniverseForAccount>[2];

      // Snapshot an existing Global Persona Template into an independent universe copy
      if (typeof personaTemplateId === 'string' && personaTemplateId.trim()) {
        const template = getPersonaForAccount(account.id, personaTemplateId.trim());
        if (!template) {
          return { ok: false as const, status: 404, body: { error: 'Selected saved persona not found.' } };
        }
        const snapshot = buildPersonaSnapshotFromTemplate(template);
        const check = sanitizeUniverseHandle(account, snapshot.handle);
        if (!check.ok) {
          return {
            ok: false as const,
            status: 403,
            body: { code: check.code, requiresConfirm: true, error: check.error },
          };
        }
        snapshot.handle = check.handle;
        sanitizedState.persona = snapshot;
        sanitizedState.personaConfigured = true;
        sanitizedState.personaTemplateId = template.id;
      } else if (sanitizedState.persona?.handle) {
        const check = sanitizeUniverseHandle(account, sanitizedState.persona.handle);
        if (!check.ok) {
          return {
            ok: false as const,
            status: 403,
            body: { code: check.code, requiresConfirm: true, error: check.error },
          };
        }
        sanitizedState.persona.handle = check.handle;
      } else if (sanitizedState.persona) {
        sanitizedState.persona.handle = account.publicHandle;
      }

      const created = createUniverseForAccount(account, String(name || 'New Universe'), sanitizedState);
      return {
        ok: true as const,
        universe: toUniverseSummary(created),
        state: created.state,
      };
    });
    if (!out.ok) {
      res.status(out.status).json(out.body);
      return;
    }
    res.status(201).json({ universe: out.universe, state: out.state });
  } catch (err) {
    console.error('[UmaX DB] Failed to create universe:', err);
    res.status(503).json({ error: 'Failed to save new universe to disk. Please retry.' });
  }
});

app.get('/api/universes/:id', async (req: Request, res: Response) => {
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, error: 'Authentication required.' };
      }
      const found = getUniverseForAccount(account.id, String(req.params.id || ''));
      if (!found) {
        return { ok: false as const, status: 404, error: 'Universe not found.' };
      }
      return { ok: true as const, universe: toUniverseSummary(found), state: found.state };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({ universe: out.universe, state: out.state });
  } catch (err) {
    console.error('[UmaX DB] Failed to read universe:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.put('/api/universes/:id', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const universeId = String(req.params.id || '');
  const { name, state, expectedRevision, allowDestructiveReset } = (req.body || {}) as {
    name?: string;
    expectedRevision?: number;
    allowDestructiveReset?: boolean;
    state?: Record<string, unknown> & { persona?: { handle?: string } };
  };

  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, body: { error: 'Authentication required.' } };
      }
      let safeState: Parameters<typeof updateUniverseForAccount>[2]['state'] = undefined;
      if (state && typeof state === 'object') {
        safeState = structuredClone(state) as unknown as Parameters<typeof updateUniverseForAccount>[2]['state'];
        if (safeState?.persona?.handle) {
          const check = sanitizeUniverseHandle(account, safeState.persona.handle);
          if (!check.ok) {
            return {
              ok: false as const,
              status: 403,
              body: { code: check.code, requiresConfirm: true, error: check.error },
            };
          }
          safeState.persona.handle = check.handle;
        }
      }

      const result = updateUniverseForAccount(account, universeId, {
        name: typeof name === 'string' ? name : undefined,
        state: safeState,
        expectedRevision:
          typeof expectedRevision === 'number' && Number.isFinite(expectedRevision)
            ? expectedRevision
            : undefined,
        allowDestructiveReset: Boolean(allowDestructiveReset),
      });
      if (!result.ok) {
        if (result.status === 409) {
          return {
            ok: false as const,
            status: 409,
            body: {
              code: result.code,
              error: result.error,
              universe: result.latestUniverse,
              state: result.latestState,
            },
          };
        }
        return {
          ok: false as const,
          status: result.status,
          body: { code: result.code, error: result.error },
        };
      }
      return { ok: true as const, universe: toUniverseSummary(result.universe) };
    });

    if (!out.ok) {
      res.status(out.status).json(out.body);
      return;
    }
    res.json({ universe: out.universe });
  } catch (err) {
    console.error('[UmaX DB] Failed to save universe:', err);
    res.status(503).json({ error: 'Failed to persist universe state to disk.' });
  }
});

app.delete('/api/universes/:id', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const universeId = String(req.params.id || '');
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) return { ok: false as const, status: 401, error: 'Authentication required.' };
      const deleted = deleteUniverseForAccount(account.id, universeId);
      if (!deleted) return { ok: false as const, status: 404, error: 'Universe not found.' };
      return { ok: true as const };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('[UmaX DB] Failed to delete universe:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

// ============================================================
// ACCOUNT-SCOPED PORTABLE BACKUP EXPORT & RESTORE ROUTES
// ============================================================

app.get('/api/account/backup/export', async (req: Request, res: Response) => {
  try {
    const activeUniverseId =
      typeof req.query.activeUniverseId === 'string' ? req.query.activeUniverseId.trim() : undefined;
    const darkMode =
      req.query.darkMode === 'true'
        ? true
        : req.query.darkMode === 'false'
          ? false
          : undefined;
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return {
          ok: false as const,
          status: 401,
          code: 'UNAUTHENTICATED',
          error: 'Authentication required.',
        };
      }
      return {
        ok: true as const,
        username: account.username,
        bundle: exportAccountBackupBundle(account, { activeUniverseId, darkMode }),
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ code: out.code, error: out.error });
      return;
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const safeUser = out.username.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 24) || 'user';
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="umax-backup-${safeUser}-${stamp}.json"`
    );
    res.json(out.bundle);
  } catch (err) {
    console.error('[UmaX DB] Backup export failed:', err);
    res.status(500).json({ error: 'Failed to export account backup.' });
  }
});

app.post('/api/account/backup/preview', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return {
          ok: false as const,
          status: 401,
          code: 'UNAUTHENTICATED',
          error: 'Your session expired or the server restarted. Sign in again to preview and import this backup.',
        };
      }
      return previewAccountBackupBundle(account, req.body);
    });
    if (!out.ok) {
      res.status(out.status).json({
        ...('code' in out && out.code ? { code: out.code } : {}),
        error: out.error,
      });
      return;
    }
    res.json(out);
  } catch (err) {
    console.error('[UmaX DB] Backup preview failed:', err);
    res.status(500).json({ error: 'Failed to inspect backup file.' });
  }
});

app.post('/api/account/backup/restore', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return {
          ok: false as const,
          status: 401,
          code: 'UNAUTHENTICATED',
          error: 'Your session expired or the server restarted. Sign in again to finish restoring this backup.',
        };
      }
      return restoreAccountBackupBundle(account, req.body);
    });
    if (!out.ok) {
      res.status(out.status).json({
        ...('code' in out && out.code ? { code: out.code } : {}),
        error: out.error,
      });
      return;
    }
    res.json(out);
  } catch (err) {
    console.error('[UmaX DB] Backup restore failed:', err);
    res.status(500).json({ error: 'Failed to restore account backup cleanly.' });
  }
});

// Explicit Save Now + verified recoverable snapshot
app.post('/api/universes/:id/save-now', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const universeId = String(req.params.id || '');
  const { name, state, expectedRevision } = (req.body || {}) as {
    name?: string;
    state?: WorldState;
    expectedRevision?: number;
  };
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, body: { error: 'Authentication required.' } };
      }
      const existing = getUniverseForAccount(account.id, universeId);
      if (!existing) {
        return { ok: false as const, status: 404, body: { error: 'Universe not found.' } };
      }
      let nextUniverse = existing;
      if (state && typeof state === 'object') {
        const result = updateUniverseForAccount(account, universeId, {
          name,
          state,
          expectedRevision: typeof expectedRevision === 'number' ? expectedRevision : undefined,
        });
        if (!result.ok) {
          if (result.code === 'VERSION_CONFLICT') {
            return {
              ok: false as const,
              status: result.status,
              body: {
                code: result.code,
                error: result.error,
                universe: result.latestUniverse,
                state: result.latestState,
              },
            };
          }
          return {
            ok: false as const,
            status: result.status,
            body: { code: result.code, error: result.error },
          };
        }
        nextUniverse = result.universe;
      }
      const reason = String((req.body as { reason?: string } | undefined)?.reason || 'manual');
      const snapshot = createAccountSafetySnapshot(account, reason);
      const storage = getDbStorageStatus();
      if (!snapshot) {
        return {
          ok: false as const,
          status: 503,
          body: {
            error: 'Changes saved, but creating the safety backup snapshot failed.',
            universe: toUniverseSummary(nextUniverse),
            storage,
          },
        };
      }
      return {
        ok: true as const,
        universe: toUniverseSummary(nextUniverse),
        snapshot,
        storage,
        savedAt: new Date().toISOString(),
      };
    });
    if (!out.ok) {
      res.status(out.status).json(out.body);
      return;
    }
    res.json({
      ok: true,
      universe: out.universe,
      snapshot: out.snapshot,
      storage: out.storage,
      savedAt: out.savedAt,
    });
  } catch (err) {
    console.error('[UmaX DB] Manual save-now failed:', err);
    res.status(503).json({ error: 'Failed to save changes and create backup snapshot.' });
  }
});

// Account-scoped backup history list
app.get('/api/account/backups', async (req: Request, res: Response) => {
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, error: 'Authentication required.' };
      }
      return {
        ok: true as const,
        backups: listAccountBackupSnapshots(account),
        storage: getDbStorageStatus(),
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ backups: out.backups, storage: out.storage });
  } catch (err) {
    console.error('[UmaX DB] Backup list failed:', err);
    res.status(500).json({ error: 'Failed to load backup history.' });
  }
});

// Restore authenticated user's own data from a verified historical backup snapshot
app.post('/api/account/backups/:backupId/restore', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const backupId = String(req.params.backupId || '');
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, error: 'Authentication required.' };
      }
      return restoreAccountFromSnapshot(account, backupId);
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json(out);
  } catch (err) {
    console.error('[UmaX DB] Snapshot restore failed:', err);
    res.status(500).json({ error: 'Failed to restore selected backup snapshot.' });
  }
});

// ============================================================
// GLOBAL PERSONA LIBRARY ROUTES (STRICT ACCOUNT OWNERSHIP)
// ============================================================

app.get('/api/personas', async (req: Request, res: Response) => {
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) return { ok: false as const, status: 401, error: 'Authentication required.' };
      return {
        ok: true as const,
        personas: listPersonasForAccount(account).map(toGlobalPersonaTemplate),
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({ personas: out.personas });
  } catch (err) {
    console.error('[UmaX DB] Failed to list personas:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.post('/api/personas/migrate', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) return { ok: false as const, status: 401, error: 'Authentication required.' };
      const result = migrateLegacyPersonasForAccount(account);
      return {
        ok: true as const,
        importedCount: result.importedCount,
        personas: result.personas.map(toGlobalPersonaTemplate),
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({
      importedCount: out.importedCount,
      personas: out.personas,
    });
  } catch (err) {
    console.error('[UmaX DB] Failed to migrate personas:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.post('/api/personas', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, error: 'Authentication required.' };
      }
      return createPersonaForAccount(
        account,
        (req.body || {}) as {
          label?: string;
          displayName: string;
          handle: string;
          role?: string;
          bio?: string;
          description?: string;
          avatarUrl?: string;
          bannerUrl?: string;
          avatarColor?: string;
        }
      );
    });
    if (!out.ok) {
      res.status(out.status).json({
        code: 'code' in out ? out.code : undefined,
        requiresConfirm: 'requiresConfirm' in out ? out.requiresConfirm : undefined,
        error: out.error,
      });
      return;
    }
    res.status(201).json({ persona: toGlobalPersonaTemplate(out.persona) });
  } catch (err) {
    console.error('[UmaX DB] Failed to create persona:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.put('/api/personas/:id', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const personaId = String(req.params.id || '');
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, error: 'Authentication required.' };
      }
      return updatePersonaForAccount(
        account,
        personaId,
        (req.body || {}) as {
          label?: string;
          displayName?: string;
          handle?: string;
          role?: string;
          bio?: string;
          description?: string;
          avatarUrl?: string;
          bannerUrl?: string;
          avatarColor?: string;
        }
      );
    });
    if (!out.ok) {
      res.status(out.status).json({
        code: 'code' in out ? out.code : undefined,
        requiresConfirm: 'requiresConfirm' in out ? out.requiresConfirm : undefined,
        error: out.error,
      });
      return;
    }
    res.json({ persona: toGlobalPersonaTemplate(out.persona) });
  } catch (err) {
    console.error('[UmaX DB] Failed to update persona:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.delete('/api/personas/:id', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const personaId = String(req.params.id || '');
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) return { ok: false as const, status: 401, error: 'Authentication required.' };
      const deleted = deletePersonaForAccount(account.id, personaId);
      if (!deleted) return { ok: false as const, status: 404, error: 'Saved persona not found.' };
      return { ok: true as const };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('[UmaX DB] Failed to delete persona:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.post('/api/universes/:id/saved-personas/delete', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const universeId = String(req.params.id || '');
  const { handle, alsoDeleteGlobalTemplateId } = (req.body || {}) as {
    handle?: string;
    alsoDeleteGlobalTemplateId?: string;
  };
  if (typeof handle !== 'string' || !handle.trim()) {
    res.status(400).json({ error: 'Target persona handle is required.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) return { ok: false as const, status: 401, error: 'Authentication required.' };
      return deleteSavedPersonaInUniverse(account, universeId, handle, {
        alsoDeleteGlobalTemplateId:
          typeof alsoDeleteGlobalTemplateId === 'string' && alsoDeleteGlobalTemplateId.trim()
            ? alsoDeleteGlobalTemplateId.trim()
            : undefined,
      });
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json({
      ok: true,
      universe: toUniverseSummary(out.universe),
      state: out.universe.state,
      switchedToFallback: out.switchedToFallback || null,
      deletedGlobalTemplateId: out.deletedGlobalTemplateId || null,
    });
  } catch (err) {
    console.error('[UmaX DB] Failed to delete saved persona in universe:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.post('/api/personas/verification/request', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const { universeId, personaHandle } = (req.body || {}) as {
    universeId?: string;
    personaHandle?: string;
  };
  if (typeof universeId !== 'string' || !universeId.trim() || typeof personaHandle !== 'string' || !personaHandle.trim()) {
    res.status(400).json({ error: 'universeId and personaHandle are required.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, code: 'UNAUTHENTICATED', error: 'Authentication required.' };
      }
      return requestPersonaBlueVerification(account, {
        universeId: universeId.trim(),
        personaHandle: personaHandle.trim(),
      });
    });
    if (!out.ok) {
      res.status(out.status).json({
        code: out.code,
        error: out.error,
        verification: 'verification' in out ? out.verification : undefined,
      });
      return;
    }
    res.json({
      ok: true,
      verification: out.verification,
      persona: out.persona,
      universe: toUniverseSummary(out.universe),
    });
  } catch (err) {
    console.error('[UmaX DB] Failed to request persona verification:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

app.post('/api/personas/verification/review', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const { universeId, personaHandle, decision, reason } = (req.body || {}) as {
    universeId?: string;
    personaHandle?: string;
    decision?: 'approved' | 'rejected';
    reason?: string;
  };
  if (typeof universeId !== 'string' || !universeId.trim() || typeof personaHandle !== 'string' || !personaHandle.trim()) {
    res.status(400).json({ error: 'universeId and personaHandle are required.' });
    return;
  }
  try {
    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, code: 'UNAUTHENTICATED', error: 'Authentication required.' };
      }
      const safeDecision =
        decision === 'rejected' || decision === 'approved' ? decision : undefined;
      return reviewPersonaBlueVerification(account, {
        universeId: universeId.trim(),
        personaHandle: personaHandle.trim(),
        decision: safeDecision,
        reason: typeof reason === 'string' ? reason : undefined,
      });
    });
    if (!out.ok) {
      res.status(out.status).json({ code: out.code, error: out.error });
      return;
    }
    res.json({
      ok: true,
      verification: out.verification,
      persona: out.persona,
      universe: toUniverseSummary(out.universe),
    });
  } catch (err) {
    console.error('[UmaX DB] Failed to review persona verification:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
  }
});

// Safe general-audience multi-source post image lookup (strictly solo)
app.get('/api/media/post-image', async (req: Request, res: Response) => {
  const charName = String(req.query.char || '').slice(0, 80);
  const text = String(req.query.text || '').slice(0, 300);
  if (!charName && !text) {
    res.json({ image: null });
    return;
  }
  const image = await findSafePostImageFast(charName, text, 4500);
  res.json({ image });
});

// Strict allowlisted image proxy to avoid hotlink blocking on Danbooru & Zerochan CDNs
const MAX_PROXIED_IMAGE_BYTES = 12 * 1024 * 1024;
// Persistent, account-scoped image uploads (validated by magic bytes + 3MB limit + SHA-256 dedupe)
app.post('/api/uploads/image', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  let account: AccountRecord | null = null;
  try {
    account = await withDbLock(() => getAuthenticatedAccount(req));
  } catch (err) {
    console.error('[UmaX Upload] Auth lock error:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
    return;
  }
  if (!account) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { dataUrl, scope } = (req.body || {}) as { dataUrl?: unknown; scope?: unknown };
  const safeScope = scope === 'dm' ? 'dm' : 'post';
  const result = saveValidatedImageUpload({
    accountId: account.id,
    scope: safeScope,
    dataUrl: typeof dataUrl === 'string' ? dataUrl : '',
  });
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({
    url: result.url,
    hash: result.hash,
    mime: result.mime,
    size: result.size,
    deduplicated: result.deduplicated,
  });
});

app.get('/api/uploads/:accountId/:filename', async (req: Request, res: Response) => {
  let account: AccountRecord | null = null;
  try {
    account = await withDbLock(() => getAuthenticatedAccount(req));
  } catch (err) {
    console.error('[UmaX Upload] Auth lock error:', err);
    res.status(503).json({ error: 'Database temporarily unavailable.' });
    return;
  }
  if (!account) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const targetAccountId = String(req.params.accountId || '');
  const filename = String(req.params.filename || '');
  const resolved = resolveUploadedImageForAccount({
    requesterAccountId: account.id,
    targetAccountId,
    filename,
  });
  if (!resolved.ok) {
    res.status(resolved.status).json({ error: resolved.error });
    return;
  }
  res.setHeader('Content-Type', resolved.mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.sendFile(resolved.filePath);
});

app.get('/api/image-proxy', async (req: Request, res: Response) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
  if (!rawUrl || !isAllowedPostImageUrl(rawUrl)) {
    res.status(403).send('Disallowed image URL');
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    let currentUrl = rawUrl;
    let upstream: globalThis.Response | null = null;
    for (let hops = 0; hops < 3; hops++) {
      upstream = await fetch(currentUrl, {
        headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
        redirect: 'manual',
        signal: controller.signal,
      });
      if (upstream.status >= 300 && upstream.status < 400) {
        const location = upstream.headers.get('location');
        if (!location) {
          res.status(502).send('Invalid redirect');
          return;
        }
        const nextUrl = new URL(location, currentUrl).toString();
        if (!isAllowedPostImageUrl(nextUrl)) {
          res.status(403).send('Disallowed redirect host');
          return;
        }
        currentUrl = nextUrl;
        continue;
      }
      break;
    }

    if (!upstream || !upstream.ok) {
      res.status(upstream?.status || 502).send('Upstream image fetch failed');
      return;
    }

    const ct = (upstream.headers.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/') || ct.includes('svg')) {
      res.status(415).send('Unsupported content type');
      return;
    }

    const declaredLength = Number(upstream.headers.get('content-length') || 0);
    if (declaredLength > MAX_PROXIED_IMAGE_BYTES) {
      res.status(413).send('Image too large');
      return;
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    if (buffer.byteLength > MAX_PROXIED_IMAGE_BYTES) {
      res.status(413).send('Image too large');
      return;
    }

    res.setHeader('Content-Type', ct.split(';')[0].trim());
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch {
    if (!res.headersSent) {
      res.status(502).send('Image proxy error');
    }
  } finally {
    clearTimeout(timer);
  }
});

// Batch verified solo multi-source image lookup for starter Stories + photo-matched captions!
app.post('/api/social/story-images', async (req: Request, res: Response) => {
  try {
    const { characters, excludeIds } = req.body as {
      characters: Array<{ id: string; name: string }>;
      excludeIds?: string[];
    };
    const list = (Array.isArray(characters) ? characters : []).slice(0, 8);
    const results = await Promise.all(
      list.map(async (c) => {
        const img = await findSafePostImageFast(c.name, '', 4800, excludeIds);
        return { id: c.id, name: c.name, image: img };
      })
    );
    const images: Record<
      string,
      SafePostImageResult & { matchedHeadline?: string; matchedCaption?: string }
    > = {};
    const taggedEntries: Array<{ id: string; name: string; sceneHint: string }> = [];
    for (const r of results) {
      if (r.image) {
        images[r.id] = r.image;
        if (r.image.sceneHint) {
          taggedEntries.push({ id: r.id, name: r.name, sceneHint: r.image.sceneHint });
        }
      }
    }

    // Rewrite starter Story captions in ONE quick batched call so captions match the actual photo tags!
    if (taggedEntries.length > 0 && process.env.GEMINI_API_KEY) {
      try {
        const interaction = await callGeminiInteraction({
          timeoutMs: 10_000,
          system_instruction:
            'Write punchy, authentic, casual Umamusume Instagram Story headlines (3–7 words) and captions (1–2 sentences) that naturally match the visible contents of each photo. Stay in-character, never mention regular horses, and NEVER output bracketed tag lists or metadata keywords (like [blush, dress, hat, smile]) in your headline or caption.',
          input: `Generate photo-matched Story text for each entry (describe naturally — never repeat raw tag lists or brackets):\n${taggedEntries
            .map((t) => `- id="${t.id}" | ${t.name} | photo elements: ${t.sceneHint}`)
            .join('\n')}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                items: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      headline: { type: 'string' },
                      caption: { type: 'string' },
                    },
                    required: ['id', 'headline', 'caption'],
                  },
                },
              },
              required: ['items'],
            },
          },
        });
        const parsed = extractJson<{
          items?: Array<{ id: string; headline: string; caption: string }>;
        }>(interaction.output_text, '');
        for (const it of parsed.items || []) {
          if (images[it.id] && it.headline && it.caption) {
            images[it.id].matchedHeadline = resolveMentionHandles(it.headline.slice(0, 72));
            images[it.id].matchedCaption = resolveMentionHandles(it.caption.slice(0, 200));
          }
        }
      } catch {
        // Leave original randomized starter Story text if caption rewrite is briefly busy
      }
    }

    res.json({ images });
  } catch {
    res.json({ images: {} });
  }
});

// 1. Generate a fresh wave of timeline posts (mix of Umamusume + occasional random fan NPCs!)
app.post('/api/social/feed-wave', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      candidateCharacters,
      recentPosts,
      topicHint,
    } = req.body as {
      world: { name: string; premise: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      candidateCharacters: CharacterBrief[];
      recentPosts: Array<{ authorName: string; content: string }>;
      topicHint?: string;
    };

    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const followerMap = new Map(
      candidateCharacters.map((c) => [c.id, c.followers ?? getCharacterFollowers(c.id)])
    );

    // Pre-fetch verified Safebooru images + visual scene tags for 2 featured Uma authors so captions match their photos!
    const preselectedChars = candidateCharacters.slice(0, 2);
    const prefetchedImages = new Map<string, SafePostImageResult>();
    await Promise.all(
      preselectedChars.map(async (c, idx) => {
        if (idx === 1 && Math.random() > 0.65) return;
        const img = await findSafePostImageFast(c.name, topicHint || '', 3400);
        if (img) prefetchedImages.set(c.id, img);
      })
    );
    const photoHintsBlock =
      prefetchedImages.size > 0
        ? `\nPRE-ATTACHED PHOTOS (write each post so it naturally fits what is visible in her photo — NEVER copy raw tag lists or bracketed tags like [blush, dress, hat, smile] into post text or replies!):\n${Array.from(
            prefetchedImages.entries()
          )
            .map(([id, img]) => {
              const ch = candidateCharacters.find((c) => c.id === id);
              return `- ${ch?.name || id} (id="${id}"): photo shows ${img.sceneHint || 'a candid portrait/scene'}. Reference these details naturally in plain words without echoing any tag syntax.`;
            })
            .join('\n')}`
        : '';

    const loreContext = buildDynamicLorebookContext({
      mode: 'feed',
      characterNames: candidateCharacters.map((c) => c.name),
      characterIds: candidateCharacters.map((c) => c.id),
      topicText: `${world.activeEvent || ''} ${topicHint || ''} ${recentPosts.slice(0, 4).map((p) => p.content).join(' ')}`,
    });
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const systemInstruction = `You run a realistic, unscripted Twitter/X timeline for "Umamusume: Pretty Derby" at Tracen Academy.
${loreContext}
${clockContext}

Style rules:
- Write like REAL people tweeting — natural lowercase moments, dry jokes, slang, drama, rivalry, trash talk, subtle flirting, teasing, venting, late-night thoughts, and unfiltered authentic personality. Do NOT sound polished, robotic, preachy, or sanitized.
- Stay accurate to each character's official GameTora facts, quirks, dorm, friends/rivals, and voice. Never mention regular horses (only Umamusume exist in this world).
- EXACT @MENTIONS: Whenever a post or broadcast tags an Umamusume, use her EXACT @handle from the candidate list (NEVER guess @first_last slugs like @admire_vega or @gentildonna!).
- TAGGED REPLIES: Whenever a post (especially a media broadcast!) tags any Umamusume, include at least one of those tagged Umamusume replying directly in its "replies" array!
- PHOTO COHERENCE: If a character has a pre-attached photo listed below, her post text MUST naturally fit and mention what's in the photo (e.g., posing by a car -> mention the car; wearing a formal dress -> mention dressing up; dessert/coffee -> mention the snack).
- RELATIONSHIP-AWARE POSTS: Check each character's "relation to user" and memories! If any candidate has a non-default relationship with ${persona.displayName} (@${persona.handle}):
  * Enemies / hostile: sometimes throw sharp shade, provoke them, subtweet complaints, or start petty arguments.
  * Rivals / Fierce Rivals: challenge them, brag about split times, dare them to beat her.
  * Crush / Lovers: sometimes drop cute/flirty hints, vaguepost about them, blush when fans notice, or casually mention hanging out.
  * Spicy: tease boldly, post suggestive/cheeky double-meaning banter or late-night tension.
  * Friends / Close Friends / Besties: joke around, tag them, share inside jokes.
  * Mentor / Mentee: post training pride, shoutouts, or advice.
  Mix normal daily posts with 1–2 posts subtly or directly reflecting these bonds!
- For EVERY post, generate 3 to 5 lively replies mixing Umamusume characters (1–2) AND ordinary fans (isNpc: true, authorId: "npc", casual names like "daiki", "yumi_coffee", "turfwatcher99") so comment sections feel bustling without bloating latency.
- READ-ONLY MEDIA BROADCASTS: Include EXACTLY 1 post written as a broadcast account using one of these exact handles (authorId: "npc", isNpc: true, npcHandle set to one of these):
  * ESPNTurf ("ESPN Turf" — breaking training splits, G1 race times, form headlines)
  * SkySportsRacing ("Sky Sports Racing" — paddock analysis, overseas challengers, race previews)
  * TurfPulse ("Turf Pulse" — track metrics, closing split data, rising trainees)
  * TracenTea ("Tracen Tea" — spicy dorm rumors, cafeteria sightings, drama gossip)
  * SpottedFuchu ("Spotted at Fuchu" — anonymous sightings near Fuchu Station, rooftops, late cafes)
  * URA_Press ("URA Official" — official Twinkle Series notices, track conditions, G1 entries)
  * TracenAcademy ("Tracen Academy" — official Student Council / campus notices)
- RACE CALENDAR ACCURACY (for media broadcasts & trainees): When the simulation date context lists active/upcoming/recent JRA races, let ESPNTurf, SkySportsRacing, TurfPulse, or URA_Press naturally cover race previews, race-day track conditions, distances, first-place prize purses, or trainee hype — using exact dates/purses from context. NEVER fabricate fake official race winners or place results that are not listed in Recorded Universe Race Results!
- Only use exact candidate IDs for Umamusume posts/replies.`;

    const prompt = `World: ${world.name}
Premise: ${world.premise}
Tone: ${world.tone}
${world.activeEvent ? `Active Event: ${world.activeEvent}` : ''}
User persona: ${formatPersonaLine(persona)}
${topicHint ? `Focus topic / trend: ${topicHint}` : ''}${photoHintsBlock}

Recent timeline context (don't repeat these exact jokes):
${recentPosts
  .slice(0, 6)
  .map((p) => `- ${p.authorName}: ${p.content}`)
  .join('\n') || '(empty)'}

Candidate Umamusume characters (exact IDs, EXACT @handles & current relations with ${persona.displayName}):
${formatCharacterRoster(candidateCharacters)}

Generate 3 fresh timeline posts (prefer writing the 2 Umamusume posts by ${preselectedChars.map((c) => `${c.name} (id="${c.id}")`).join(' and ')} so their pre-attached photos match naturally! PLUS 1 media broadcast post using one of the exact media handles above!) each with 4 to 6 instant replies (mix of tagged/related Umamusume + ordinary fans with isNpc: true). Also return 1 short trending hashtag.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 22_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            posts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  hashtags: { type: 'array', items: { type: 'string' } },
                  likes: { type: 'integer' },
                  reposts: { type: 'integer' },
                  replies: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        authorId: { type: 'string' },
                        isNpc: { type: 'boolean' },
                        npcName: { type: 'string' },
                        npcHandle: { type: 'string' },
                        content: { type: 'string' },
                        likes: { type: 'integer' },
                      },
                      required: ['authorId', 'content', 'likes'],
                    },
                  },
                },
                required: ['authorId', 'content', 'hashtags', 'likes', 'reposts', 'replies'],
              },
            },
            trend: {
              type: 'object',
              properties: {
                tag: { type: 'string' },
                category: { type: 'string' },
                summary: { type: 'string' },
              },
              required: ['tag', 'category', 'summary'],
            },
          },
          required: ['posts', 'trend'],
        },
      },
    });

    const data = extractJson<{
      posts: Array<{
        authorId: string;
        isNpc?: boolean;
        npcName?: string;
        npcHandle?: string;
        content: string;
        hashtags: string[];
        likes: number;
        reposts: number;
        replies: RawReply[];
      }>;
      trend: { tag: string; category: string; summary: string };
    }>(interaction.output_text, 'Could not parse generated feed posts.');

    const sanitizedPosts: Array<{
      authorId: string;
      npcAuthor?: {
        name: string;
        handle: string;
        avatarColor: string;
        isReadOnly?: boolean;
        mediaCategory?: 'sports' | 'gossip' | 'lore';
      };
      content: string;
      imageUrl?: string;
      imageCredit?: string;
      imageSourceUrl?: string;
      likes: number;
      reposts: number;
      hashtags: string[];
      replies: NonNullable<ReturnType<typeof normalizeReply>>[];
    }> = data.posts
      .map((p) => {
        const isNpcPost = Boolean(p.isNpc || p.authorId === 'npc');
        if (!isNpcPost && !validSet.has(p.authorId)) return null;
        const cleanHandle = (p.npcHandle || 'trackside_viewer')
          .replace(/^@/, '')
          .replace(/[^A-Za-z0-9_]/g, '')
          .slice(0, 20);
        const mediaDef = isNpcPost ? MEDIA_ACCOUNT_BY_HANDLE[cleanHandle.toLowerCase()] : undefined;
        const postFollowers = isNpcPost
          ? 2_200_000
          : getCharacterFollowers(p.authorId, followerMap);
        const scaledMetrics = computeScaledPostMetrics(postFollowers, isNpcPost);
        const attachedImg = !isNpcPost ? prefetchedImages.get(p.authorId) : undefined;
        return {
          authorId: isNpcPost ? 'npc' : p.authorId,
          npcAuthor: isNpcPost
            ? mediaDef
              ? {
                  name: mediaDef.name,
                  handle: mediaDef.handle,
                  avatarColor: mediaDef.avatarColor,
                  isReadOnly: true,
                  mediaCategory: mediaDef.mediaCategory,
                }
              : {
                  name: (p.npcName || cleanHandle || 'Spectator').slice(0, 28),
                  handle: cleanHandle || 'trackside_viewer',
                  avatarColor: pickNpcColor(cleanHandle || 'trackside_viewer'),
                }
            : undefined,
          content: resolveMentionHandles(p.content),
          ...(attachedImg
            ? {
                imageUrl: attachedImg.url,
                imageCredit: attachedImg.credit,
                imageSourceUrl: attachedImg.sourceUrl,
              }
            : {}),
          likes: scaledMetrics.likes,
          reposts: scaledMetrics.reposts,
          hashtags: (p.hashtags || []).map((h) => h.replace(/^#/, '')).slice(0, 3),
          replies: (p.replies || [])
            .map((r) =>
              normalizeReply(r, validSet, 1.6, {
                parentPostLikes: scaledMetrics.likes,
                followerMap,
              })
            )
            .filter((r): r is NonNullable<typeof r> => Boolean(r) && (r!.authorId === 'npc' || r!.authorId !== p.authorId))
            .slice(0, 8),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    res.json({ posts: sanitizedPosts, trend: data.trend });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// Server-side Special Title unlock verification (reads persisted universe state; ignores arbitrary client claims)
app.post('/api/titles/evaluate', async (req: Request, res: Response) => {
  if (!verifyMutationOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  try {
    const { universeId, charId } = (req.body || {}) as {
      universeId?: string;
      charId?: string;
    };
    const safeUniverseId = typeof universeId === 'string' ? universeId.trim() : '';
    const safeCharId = typeof charId === 'string' ? charId.trim() : '';
    if (!safeUniverseId || !safeCharId) {
      res.status(400).json({ error: 'universeId and charId are required.' });
      return;
    }

    const out = await withDbLock(() => {
      const account = getAuthenticatedAccount(req);
      if (!account) {
        return { ok: false as const, status: 401, error: 'Sign in required to validate titles.' };
      }
      const found = getUniverseForAccount(account.id, safeUniverseId);
      if (!found) {
        return { ok: false as const, status: 404, error: 'Universe not found.' };
      }
      const relation = found.state?.relations?.[safeCharId];
      const prevUnlocked = Array.isArray(relation?.unlockedTitles) ? relation.unlockedTitles : [];
      const verifiedUnlocked = evaluateNewUnlockedTitles(safeCharId, {
        affinity: relation?.affinity ?? 0,
        knowsCreator: Boolean(relation?.knowsCreator),
        knowsPrivateBio: Boolean(relation?.knowsPrivateBio),
        memories: Array.isArray(relation?.memories) ? relation.memories : [],
        unlockedTitles: prevUnlocked,
        titleProgress: relation?.titleProgress,
      });
      const notifications = getNewUnlockedTitleNotifications(
        safeCharId,
        prevUnlocked,
        verifiedUnlocked
      );
      const details = getCharacterTitleDetails(safeCharId, {
        affinity: relation?.affinity ?? 0,
        knowsCreator: Boolean(relation?.knowsCreator),
        knowsPrivateBio: Boolean(relation?.knowsPrivateBio),
        memories: Array.isArray(relation?.memories) ? relation.memories : [],
        unlockedTitles: verifiedUnlocked,
        titleProgress: relation?.titleProgress,
      });
      return {
        ok: true as const,
        payload: {
          charId: safeCharId,
          universeId: safeUniverseId,
          unlockedTitles: verifiedUnlocked,
          newlyUnlockedMessages: notifications,
          publicBadges: details.publicBadges,
          lorebookEntries: details.lorebookEntries,
        },
      };
    });
    if (!out.ok) {
      res.status(out.status).json({ error: out.error });
      return;
    }
    res.json(out.payload);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Title evaluation failed.' });
  }
});

// Dynamic post-race recap wave grounded strictly in confirmed UmaX simulation results (never overwrites real-world history)
app.post('/api/social/race-reaction', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      raceId,
      raceRecords,
      candidateCharacters,
    } = req.body as {
      world: { name: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      raceId: string;
      raceRecords: Record<string, Array<{
        raceId: string;
        charId: string;
        status: 'scheduled' | 'participating' | 'finished' | 'won' | 'placed' | 'lost';
        finishPosition?: number;
        simDateKey?: string;
        recordedAt: string;
        notes?: string;
      }>>;
      candidateCharacters: CharacterBrief[];
    };

    const nameLookup = (id: string) =>
      candidateCharacters.find((c) => c.id === id)?.name || id;
    const recapBlock = buildPostRaceReactionPromptContext(raceId, raceRecords, nameLookup);
    if (!recapBlock) {
      res.status(400).json({
        error: 'No confirmed simulation race result recorded for this race. Cannot invent a winner.',
      });
      return;
    }

    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: summarizeRecordedRaceResults(raceRecords, nameLookup),
    });

    const systemInstruction = `You generate authentic post-race Twitter/X coverage inside UmaX after a confirmed in-universe race result.
${recapBlock}
${clockContext}
Rules:
- Generate 3 to 4 posts:
  1. The confirmed winner celebrating authentically in her own personality & voice (never generic templates).
  2. A defeated competitor/rival reacting naturally (pride, grit, rematch vow, or quiet reflection) if recorded; otherwise a teammate/friend.
  3. A sports journalist broadcast post (isNpc: true, authorId: "npc", npcHandle: "ESPNTurf" or "TurfPulse" or "SkySportsRacing" or "URA_Press") recapping the result and mentioning the first-place purse accurately.
  4. Optional fan/friend reaction post.
- Each post includes 3 to 5 replies mixing Umamusume & fan NPCs.
- NEVER overwrite or contradict real-world historical race archives; keep this clearly inside the current UmaX simulation.`;

    const prompt = `World: ${world.name} (${world.tone})
User: ${formatPersonaLine(persona)}
Candidate characters:
${formatCharacterRoster(candidateCharacters)}
Return the post-race recap posts, replies, and 1 to 2 trending hashtags.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 24_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            posts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  hashtags: { type: 'array', items: { type: 'string' } },
                  likes: { type: 'integer' },
                  reposts: { type: 'integer' },
                  replies: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        authorId: { type: 'string' },
                        isNpc: { type: 'boolean' },
                        npcName: { type: 'string' },
                        npcHandle: { type: 'string' },
                        content: { type: 'string' },
                        likes: { type: 'integer' },
                      },
                      required: ['content'],
                    },
                  },
                },
                required: ['content', 'replies'],
              },
            },
            hashtags: { type: 'array', items: { type: 'string' } },
          },
          required: ['posts'],
        },
      },
    });

    const parsed = extractJson<{
      posts?: Array<{
        authorId?: string;
        isNpc?: boolean;
        npcName?: string;
        npcHandle?: string;
        content: string;
        hashtags?: string[];
        likes?: number;
        reposts?: number;
        replies?: Array<{
          authorId?: string;
          isNpc?: boolean;
          npcName?: string;
          npcHandle?: string;
          content: string;
          likes?: number;
        }>;
      }>;
      hashtags?: string[];
    }>(interaction.output_text, 'Could not parse post-race reaction wave.');

    const cleanPosts = (parsed.posts || []).map((p) => {
      const isNpc = Boolean(p.isNpc) || !p.authorId || !validSet.has(p.authorId);
      return {
        authorId: isNpc ? 'npc' : p.authorId!,
        npcAuthor: isNpc
          ? {
              name: p.npcName || 'Turf Pulse',
              handle: (p.npcHandle || 'TurfPulse').replace(/^@/, ''),
              verified: ['ESPNTurf', 'SkySportsRacing', 'TurfPulse', 'URA_Press'].includes(
                (p.npcHandle || '').replace(/^@/, '')
              ),
              badge: 'Media',
            }
          : undefined,
        content: p.content,
        hashtags: Array.isArray(p.hashtags) ? p.hashtags.slice(0, 4) : [],
        likes: Math.max(800, Math.min(250_000, Number(p.likes) || 12_500)),
        reposts: Math.max(100, Math.min(45_000, Number(p.reposts) || 2_400)),
        replies: (p.replies || []).slice(0, 6).map((r) => {
          const rIsNpc = Boolean(r.isNpc) || !r.authorId || !validSet.has(r.authorId);
          return {
            authorId: rIsNpc ? 'npc' : r.authorId!,
            npcAuthor: rIsNpc
              ? {
                  name: r.npcName || 'Tracen Fan',
                  handle: (r.npcHandle || 'turf_fan').replace(/^@/, ''),
                }
              : undefined,
            content: r.content,
            likes: Math.max(20, Math.min(25_000, Number(r.likes) || 320)),
          };
        }),
      };
    });

    res.json({
      posts: cleanPosts,
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 3) : [],
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 2. React to a user's new post (Umamusume characters + occasional random fan NPCs!)
app.post('/api/social/react-post', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      postContent,
      imageUrl,
      imageUrls,
      quotedPost,
      candidateCharacters,
    } = req.body as {
      world: { name: string; premise: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio: string };
      postContent: string;
      imageUrl?: string;
      imageUrls?: string[];
      quotedPost?: { authorName: string; content: string };
      candidateCharacters: CharacterBrief[];
    };

    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const authAccountId = extractSessionToken(req)
      ? await withDbLock(() => getAuthenticatedAccount(req)?.id || '')
      : '';
    const imageParts = buildGeminiImageParts({
      requesterAccountId: authAccountId,
      imageUrls,
      legacyImageUrl: imageUrl,
      maxCount: 4,
    });
    const attachedCount = imageParts.length || (imageUrls?.length || (imageUrl ? 1 : 0));
    const loreContext = buildDynamicLorebookContext({
      mode: 'reply',
      characterNames: candidateCharacters.map((c) => c.name),
      characterIds: candidateCharacters.map((c) => c.id),
      topicText: `${world.activeEvent || ''} ${postContent} ${quotedPost?.content || ''}`,
    });
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const systemInstruction = `You power live Twitter/X reactions for an Umamusume: Pretty Derby social simulator (Status AI style).
${loreContext}
${clockContext}

The user (${persona.displayName}, starting at 10,000+ followers!) just posted inside a massive, bustling UmaX community.
Pick 2 to 4 relevant Umamusume characters from the candidate roster (prioritize anyone mentioned or connected to the topic), PLUS 1 random ordinary person/fan/student NPC (isNpc: true, authorId: "npc", realistic everyday name/handle!) reacting naturally like a real viral Twitter comment section.
Rules:
- Engagement scale: viral community! Post likes typically 1,200 to 65,000+ (higher if spicy/funny/dramatic/mentioning famous umas), reposts 150 to 9,500, followerDelta 120 to 3,200 (or negative if offensive/flop!). Include a witty 1-line "followerReason" (e.g. "The academy's racing fans are officially hooked.") and a short 1-2 sentence "outcomeSummary" for the Activity Log.
- Realistic Status-AI DECIMAL bond shifts: for each Umamusume replying, set "affinityDelta" between -1.5 and +1.5 (e.g. 0.3, 0.7, 1.2, -0.5, -1.1 — NEVER huge jumps like +10 or +30!). Include a punchy 1-line "reason" explaining why (e.g. "Publicly acknowledging her strategy boosts her ego.").
- Dynamic Chemistry labels: ONLY if the vibe strongly calls for an evolved/unique relationship label (like "Strategic Allies with Tension", "Secret Lovers and Rivals", "Flustered Frenemies", "Close Friends", "Crush", "Rivals", "Enemies", "Mentor"), set "relationshipTag". Otherwise omit it.
- Set "followsUser": true if a character who wasn't close is impressed/intrigued enough to hit Follow.`;

    const prompt = `World: ${world.name} (${world.tone})
${world.activeEvent ? `Active Event: ${world.activeEvent}` : ''}
User: ${formatPersonaLine(persona)}
User's new post: "${postContent}"
${attachedCount > 0 ? `(The user attached ${attachedCount} photo${attachedCount === 1 ? '' : 's'} to this post — react naturally to what you see!)` : ''}
${quotedPost ? `Quoting ${quotedPost.authorName}: "${quotedPost.content}"` : ''}

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Return 3 to 5 replies (2–4 candidate Umamusume + 1 random fan NPC), big community likes/reposts, followerDelta, followerReason, outcomeSummary, humorDelta (-2.5 to +2.5) + humorReason (witty/funny/meme = +, awkward/flat = -), auraDelta (-2.5 to +2.5) + auraReason (bold/clutch/smooth main-character energy = +, getting roasted/fumble/cringe = -), and decimal affinityDelta (-1.5 to +1.5) + reason per Umamusume.`;

    const interactionInput:
      | string
      | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> =
      imageParts.length > 0 ? [...imageParts, { type: 'text', text: prompt }] : prompt;

    const interaction = await callGeminiInteraction({
      input: interactionInput,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            likes: { type: 'integer' },
            reposts: { type: 'integer' },
            followerDelta: { type: 'integer' },
            followerReason: { type: 'string' },
            humorDelta: { type: 'number' },
            humorReason: { type: 'string' },
            auraDelta: { type: 'number' },
            auraReason: { type: 'string' },
            outcomeSummary: { type: 'string' },
            replies: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  likes: { type: 'integer' },
                  affinityDelta: { type: 'number' },
                  reason: { type: 'string' },
                  relationshipTag: { type: 'string' },
                  mood: { type: 'string' },
                  memory: { type: 'string' },
                  followsUser: { type: 'boolean' },
                },
                required: ['authorId', 'content', 'likes'],
              },
            },
          },
          required: ['likes', 'reposts', 'followerDelta', 'followerReason', 'replies'],
        },
      },
    });

    const data = extractJson<{
      likes: number;
      reposts: number;
      followerDelta: number;
      followerReason?: string;
      humorDelta?: number;
      humorReason?: string;
      auraDelta?: number;
      auraReason?: string;
      outcomeSummary?: string;
      replies: RawReply[];
    }>(interaction.output_text, 'Could not parse reactions.');

    const reactFollowerMap = new Map(
      candidateCharacters.map((c) => [c.id, c.followers ?? getCharacterFollowers(c.id)])
    );
    const reactPostLikes = Math.max(950, Math.min(120000, Math.round(data.likes || 8400)));
    res.json({
      likes: reactPostLikes,
      reposts: Math.max(90, Math.min(18000, Math.round(data.reposts || 620))),
      followerDelta: Math.max(-450, Math.min(4200, Math.round(data.followerDelta || 480))),
      followerReason:
        data.followerReason?.trim().slice(0, 140) || 'Your latest post sparked chatter across Tracen.',
      humorDelta: roundBond(Math.max(-2.5, Math.min(2.5, Number(data.humorDelta) || 0))),
      humorReason: data.humorReason?.trim().slice(0, 120) || undefined,
      auraDelta: roundBond(Math.max(-2.5, Math.min(2.5, Number(data.auraDelta) || 0))),
      auraReason: data.auraReason?.trim().slice(0, 120) || undefined,
      outcomeSummary: data.outcomeSummary?.trim().slice(0, 320) || undefined,
      replies: (data.replies || [])
        .map((r) =>
          normalizeReply(r, validSet, 1.5, {
            parentPostLikes: reactPostLikes,
            followerMap: reactFollowerMap,
          })
        )
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .slice(0, 5),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 3. Reply inside an existing post thread (3 to 6 answers! Always includes post owner + 1-2 Umas + fans)
app.post('/api/social/reply-thread', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      postAuthorName,
      postAuthorId,
      postContent,
      postLikes,
      threadHistory,
      userReply,
      candidateCharacters,
    } = req.body as {
      world: { name: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      postAuthorName: string;
      postAuthorId: string;
      postContent: string;
      postLikes?: number;
      threadHistory: Array<{ authorName: string; content: string }>;
      userReply: string;
      candidateCharacters: CharacterBrief[];
    };

    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const desiredCount = Math.min(6, Math.max(4, (postLikes || 0) > 25000 ? 6 : 5));
    const loreContext = buildDynamicLorebookContext({
      mode: 'reply',
      characterNames: [postAuthorName, ...candidateCharacters.map((c) => c.name)],
      characterIds: [postAuthorId, ...candidateCharacters.map((c) => c.id)],
      topicText: `${postContent} ${userReply}`,
    });
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const threadOwnerEval =
      postAuthorId !== 'user' && postAuthorId !== 'npc'
        ? evaluateInteractionBoundaries({
            charId: postAuthorId,
            text: userReply,
            contextKind: 'dm',
            previousStrikes: candidateCharacters.find((c) => c.id === postAuthorId)?.boundaryStrikes,
          })
        : null;
    const threadBlocked = Boolean(threadOwnerEval?.blocked);
    const threadDirective = threadBlocked && threadOwnerEval?.responseDirective
      ? `\n${threadOwnerEval.responseDirective}\n`
      : '';
    const systemInstruction = `You are continuing an unscripted viral Twitter/X comment thread inside UmaX (Umamusume: Pretty Derby).
${loreContext}
${clockContext}${threadDirective}
Rules:
- Generate EXACTLY ${desiredCount} replies reacting to ${persona.displayName}'s comment!
- ${postAuthorId !== 'user' && postAuthorId !== 'npc' ? `ALWAYS include a reply from the post owner "${postAuthorName}" (authorId="${postAuthorId}") reacting directly in her voice & relationship to ${persona.displayName}!` : 'If the original post tags any Umamusume, ALWAYS include at least one of those tagged Umamusume replying directly!'}
- Include 1 to 2 OTHER Umamusume characters from the candidate roster jumping into the thread (use EXACT @handles when mentioning anyone!).
- Fill the remaining replies with ordinary fan / student / spectator NPCs (isNpc: true, authorId: "npc", realistic everyday names & handles!) reacting like real Twitter comments.
- BIG VIRAL LIKES: In Status AI, replies on famous Umas' posts blow up! Set "userReplyLikes" realistically between 1,200 and 190,000+ (scaled to the post's fame — ${postLikes || 12000} likes — and how witty/bold/flirty/chaotic ${persona.displayName}'s comment is!). Also set "followerDelta" (25 to 1,400) + short "followerReason".
- Realistic DECIMAL bond shifts: for each Umamusume replying, set "affinityDelta" between -1.5 and +1.5 (e.g. 0.3, 0.8, 1.3, -0.6 — never huge +15 jumps!) with a crisp 1-line "reason". Optionally return a dynamic "relationshipTag" if the chemistry clearly evolved (e.g. "Strategic Allies with Tension", "Secret Lovers and Rivals", "Close Friends", "Crush", "Rivals", "Enemies"). Set "followsUser": true if impressed enough to follow!
- Also calculate "humorDelta" (-2.0 to +2.0) + short "humorReason" (witty banter/teasing/joke = +, flat/awkward = -) and "auraDelta" (-2.0 to +2.0) + short "auraReason" (smooth rizz/confident main-character reply = +, cringe/getting owned = -).`;

    const prompt = `World: ${world.name} (${world.tone})
Original post by ${postAuthorName} (id="${postAuthorId}", ${postLikes || 12000} likes): "${postContent}"
Thread so far:
${threadHistory.slice(-10).map((m) => `- ${m.authorName}: ${m.content}`).join('\n') || '(none)'}
User ${formatPersonaLine(
      persona,
      candidateCharacters.some((c) => c.id === postAuthorId && (c.knowsPrivateBio || (c.affinity ?? 0) >= 25))
    )} just commented: "${userReply}"

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Generate ${desiredCount} follow-up replies (always including ${postAuthorName} if she is an Umamusume, plus 1-2 other Umas, plus fan NPCs — or lively sports/gossip reporters & fans if this is a media post!), realistic userReplyLikes scaled to the player's follower count and post virality, followerDelta + followerReason, humorDelta + humorReason, auraDelta + auraReason, and decimal affinityDelta (-1.5 to +1.5) + reason.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            userReplyLikes: { type: 'integer' },
            followerDelta: { type: 'integer' },
            followerReason: { type: 'string' },
            humorDelta: { type: 'number' },
            humorReason: { type: 'string' },
            auraDelta: { type: 'number' },
            auraReason: { type: 'string' },
            replies: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  likes: { type: 'integer' },
                  affinityDelta: { type: 'number' },
                  reason: { type: 'string' },
                  relationshipTag: { type: 'string' },
                  mood: { type: 'string' },
                  memory: { type: 'string' },
                  followsUser: { type: 'boolean' },
                },
                required: ['authorId', 'content', 'likes'],
              },
            },
          },
          required: ['userReplyLikes', 'replies'],
        },
      },
    });

    const data = extractJson<{
      userReplyLikes?: number;
      followerDelta?: number;
      followerReason?: string;
      humorDelta?: number;
      humorReason?: string;
      auraDelta?: number;
      auraReason?: string;
      replies: RawReply[];
    }>(interaction.output_text, 'Could not parse thread replies.');

    const threadFollowerMap = new Map(
      candidateCharacters.map((c) => [c.id, c.followers ?? getCharacterFollowers(c.id)])
    );
    const pFollowers = (persona as { followers?: number }).followers ?? 10_000;
    const effectiveParentLikes = Math.max(
      postLikes || 0,
      Math.round(
        Math.max(
          getCharacterFollowers(postAuthorId, threadFollowerMap),
          pFollowers
        ) * 0.018
      )
    );
    const baseFloor = Math.max(
      14,
      Math.round(pFollowers * 0.0018 + effectiveParentLikes * 0.004)
    );
    const maxUserReplyLikes = Math.max(40, Math.round(effectiveParentLikes * 0.42));
    const finalUserReplyLikes = Math.max(
      Math.min(baseFloor, maxUserReplyLikes),
      Math.min(maxUserReplyLikes, Math.round(data.userReplyLikes || baseFloor * 2.1))
    );
    const normalizedThreadReplies = (data.replies || [])
      .map((r) =>
        normalizeReply(r, validSet, 1.5, {
          parentPostLikes: effectiveParentLikes,
          followerMap: threadFollowerMap,
          userCommentLikes: finalUserReplyLikes,
        })
      )
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map((r) => {
        if (!threadBlocked || r.authorId === 'npc') return r;
        const charEval = evaluateInteractionBoundaries({
          charId: r.authorId,
          text: userReply,
          contextKind: 'dm',
          previousStrikes: candidateCharacters.find((c) => c.id === r.authorId)?.boundaryStrikes,
        });
        const safeContent = doesReplyCompromiseBoundary(r.content)
          ? charEval.fallbackReply || r.content
          : r.content;
        return {
          ...r,
          content: safeContent,
          affinityDelta: Math.min(r.affinityDelta ?? 0, charEval.bondPenalty || -5),
          reason: charEval.reason || 'Crossed personal boundaries in thread reply.',
          followsUser: false,
        };
      })
      .slice(0, 6);
    res.json({
      userReplyLikes: threadBlocked ? Math.min(12, finalUserReplyLikes) : finalUserReplyLikes,
      followerDelta: threadBlocked
        ? Math.min(-40, Math.round(data.followerDelta || -60))
        : Math.max(-180, Math.min(1800, Math.round(data.followerDelta || 140))),
      followerReason: threadBlocked
        ? 'Your reply drew backlash for crossing personal boundaries.'
        : data.followerReason?.trim().slice(0, 120) || 'Your reply caught fire in the thread.',
      humorDelta: roundBond(Math.max(-2.0, Math.min(2.0, Number(data.humorDelta) || 0))),
      humorReason: data.humorReason?.trim().slice(0, 120) || undefined,
      auraDelta: threadBlocked
        ? -2.0
        : roundBond(Math.max(-2.0, Math.min(2.0, Number(data.auraDelta) || 0))),
      auraReason: threadBlocked
        ? 'Inappropriate reply damaged your reputation.'
        : data.auraReason?.trim().slice(0, 120) || undefined,
      replies: normalizedThreadReplies,
      ...(threadBlocked && threadOwnerEval
        ? {
            boundaryTriggered: true,
            boundarySeverity: threadOwnerEval.severity,
            boundaryStrikes: threadOwnerEval.nextStrikes,
            dimensionPenalties: threadOwnerEval.dimensionPenalties,
            interactionType: threadOwnerEval.interactionType,
          }
        : {}),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 3b. Expand a post's comment section with 16-24 lively fan + Uma comments!
app.post('/api/social/expand-replies', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      postAuthorId,
      postAuthorName,
      postContent,
      postLikes,
      existingReplies,
      targetCount = 20,
      candidateCharacters,
    } = req.body as {
      world: { name: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      postAuthorId: string;
      postAuthorName: string;
      postContent: string;
      postLikes?: number;
      existingReplies: Array<{ authorName: string; content: string }>;
      targetCount?: number;
      candidateCharacters: CharacterBrief[];
    };

    const count = Math.max(4, Math.min(24, Number(targetCount) || 20));
    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const loreContext = buildDynamicLorebookContext({
      mode: 'reply',
      characterNames: [postAuthorName, ...candidateCharacters.map((c) => c.name)],
      characterIds: [postAuthorId, ...candidateCharacters.map((c) => c.id)],
      topicText: postContent,
    });
    const systemInstruction = `You generate bustling, realistic Twitter/X comment sections for UmaX (Umamusume: Pretty Derby).
${loreContext}
Rules:
- Generate EXACTLY ${count} distinct replies so the comment section feels genuinely alive and viral!
- Most replies (about 75-85%) MUST be ordinary fans, spectators, students, racing nerds, meme accounts, or shipping/drama commenters (isNpc: true, authorId: "npc") with varied, authentic everyday names & handles (NO duplicate handles or repetitive templates — mix short reactions, funny observations, lowercase slang, questions, hype, teasing, mild skepticism, emojis, etc.).
- Include 2 to 4 replies from Umamusume characters in the candidate roster (avoiding repeating the exact post author too much unless reacting playfully to fans).
- Keep comments short and punchy (3 to 22 words mostly), natural, and completely unscripted.`;

    const prompt = `World: ${world.name} (${world.tone})
User: ${formatPersonaLine(persona)}
Post by ${postAuthorName} (id="${postAuthorId}"): "${postContent}"
Already in thread (don't repeat these):
${existingReplies.slice(0, 8).map((r) => `- ${r.authorName}: ${r.content}`).join('\n') || '(none)'}

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Generate ${count} diverse replies (mix ~80% ordinary fans/NPCs with isNpc: true and 2-4 Umamusume characters).`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 30_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            replies: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  likes: { type: 'integer' },
                },
                required: ['authorId', 'content', 'likes'],
              },
            },
          },
          required: ['replies'],
        },
      },
    });

    const data = extractJson<{ replies: RawReply[] }>(
      interaction.output_text,
      'Could not parse comment section.'
    );

    const expandFollowerMap = new Map(
      candidateCharacters.map((c) => [c.id, c.followers ?? getCharacterFollowers(c.id)])
    );
    const expandParentLikes =
      typeof postLikes === 'number' && postLikes > 0
        ? postLikes
        : computeScaledPostMetrics(getCharacterFollowers(postAuthorId, expandFollowerMap), false).likes;
    res.json({
      replies: (data.replies || [])
        .map((r) =>
          normalizeReply(r, validSet, 1.6, {
            parentPostLikes: expandParentLikes,
            followerMap: expandFollowerMap,
          })
        )
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .slice(0, 26),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 3c. AI Generate Plan (Activity) or Event Idea tailored to selected character(s)!
app.post('/api/social/suggest-idea', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { mode, world, persona, characters, recentTitles } = req.body as {
      mode: 'activity' | 'event';
      world: { name: string; premise: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      characters: CharacterBrief[];
      recentTitles?: string[];
    };

    const isActivity = mode === 'activity';
    const hasProtected = characters.some((c) => isProtectedCharacter(c.id));
    const systemInstruction = isActivity
      ? `You invent fresh, creative, non-repetitive, super in-character 1-on-1 hangout/activity plans for UmaX (Umamusume: Pretty Derby) based on the character's exact personality, quirks, hobbies, GameTora lore, and current relationship with ${persona.displayName}.${hasProtected ? ' Keep plans strictly wholesome and appropriate for Junior Division students.' : ''}`
      : `You invent dramatic, funny, chaotic, hype, or spicy interactive scenario events for UmaX (Umamusume: Pretty Derby) tailored specifically to the cast's exact personalities, rivalries, quirks, and relationships with ${persona.displayName}.${hasProtected ? ' Keep scenarios appropriate without romantic/sexual framing for protected characters.' : ''}`;

    const avoidList = (recentTitles || []).filter(Boolean).slice(0, 12);
    const prompt = `World: ${world.name} — ${world.premise}
User: ${formatPersonaLine(persona)}
Selected character(s):
${formatCharacterRoster(characters)}
${avoidList.length > 0 ? `Already used or recent titles to AVOID repeating: ${avoidList.join(' | ')}\n` : ''}
${
  isActivity
    ? `Return 1 fresh, specific activity plan with title (5-10 words, varied and concrete), location (specific Tracen/Tokyo spot), and vibe (one of: ${hasProtected ? 'chill, training, fun, deep, rivalry' : 'chill, training, fun, spicy, deep, rivalry'}).`
    : `Return 1 rich, specific, memorable interactive event scenario (NEVER generic or short!):
- "title": vivid, punchy 5–11 words naming the exact twist, secret, rivalry, or crisis.
- "description": 3 to 4 full sentences (50–90 words) written like an exciting interactive roleplay premise. Ground it in the selected character(s)' exact quirks, secrets, @handles, rivalries, and real Tracen spots (dorm hallways, Lab 302, student council, hollow stump, cafeteria, Fuchu track, rooftops, festival booths). Establish the inciting incident, concrete stakes or a ticking clock (e.g., before the school finds out, before morning roll call, before cameras roll), and end with a sharp open hook like "How will you proceed?" or a tense dilemma.
- "tone": one of: hype, chaos, wholesome, drama, spicy, slice.`
}`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 20_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            location: { type: 'string' },
            tone: { type: 'string' },
            vibe: { type: 'string' },
          },
          required: ['title'],
        },
      },
    });

    const data = extractJson<{
      title: string;
      description?: string;
      location?: string;
      tone?: string;
      vibe?: string;
    }>(interaction.output_text, 'Could not generate idea.');

    res.json(data);
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 4. Trigger a World Event / Scenario wave
app.post('/api/social/trigger-event', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      eventTitle,
      eventDescription,
      tone,
      candidateCharacters,
    } = req.body as {
      world: { name: string; premise: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      eventTitle: string;
      eventDescription: string;
      tone: string;
      candidateCharacters: CharacterBrief[];
    };

    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const loreContext = buildDynamicLorebookContext({
      mode: 'event',
      characterNames: candidateCharacters.map((c) => c.name),
      characterIds: candidateCharacters.map((c) => c.id),
      topicText: `${eventTitle} ${eventDescription}`,
    });
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const systemInstruction = `You direct live breaking Twitter/X events for an Umamusume: Pretty Derby social simulator.
${loreContext}
${clockContext}
Generate 4 to 5 lively, interconnected timeline posts reacting to the breaking campus event:
- 3 to 4 posts from distinct Umamusume characters reacting vividly in-character.
- 1 breaking broadcast post (authorId: "npc", isNpc: true) using one of these exact handles: ESPNTurf, SkySportsRacing, TurfPulse, TracenTea, SpottedFuchu, URA_Press, or TracenAcademy.
- For EVERY post, include 5 to 7 instant replies mixing Umamusume characters AND ordinary fans (isNpc: true) so comment threads feel immediately full.
- Likes should match a viral community (1,800 to 450,000 likes).`;

    const prompt = `World: ${world.name} — ${world.premise}
User: ${formatPersonaLine(persona)}
BREAKING EVENT: ${eventTitle}
Details: ${eventDescription}
Event Tone: ${tone}

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Generate 4 to 5 event reaction posts (including 1 breaking broadcast post from ESPNTurf, SkySportsRacing, TracenTea, or URA_Press), each with 5 to 7 instant cross-character & NPC fan replies, plus 2 trending hashtags.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 30_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            posts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  hashtags: { type: 'array', items: { type: 'string' } },
                  likes: { type: 'integer' },
                  reposts: { type: 'integer' },
                  replies: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        authorId: { type: 'string' },
                        isNpc: { type: 'boolean' },
                        npcName: { type: 'string' },
                        npcHandle: { type: 'string' },
                        content: { type: 'string' },
                        likes: { type: 'integer' },
                      },
                      required: ['authorId', 'content', 'likes'],
                    },
                  },
                },
                required: ['authorId', 'content', 'hashtags', 'likes', 'reposts', 'replies'],
              },
            },
            trends: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tag: { type: 'string' },
                  category: { type: 'string' },
                  summary: { type: 'string' },
                },
                required: ['tag', 'category', 'summary'],
              },
            },
          },
          required: ['posts', 'trends'],
        },
      },
    });

    const data = extractJson<{
      posts: Array<{
        authorId: string;
        isNpc?: boolean;
        npcName?: string;
        npcHandle?: string;
        content: string;
        hashtags: string[];
        likes: number;
        reposts: number;
        replies: RawReply[];
      }>;
      trends: Array<{ tag: string; category: string; summary: string }>;
    }>(interaction.output_text, 'Could not parse event posts.');

    const sanitizedPosts: Array<{
      authorId: string;
      npcAuthor?: {
        name: string;
        handle: string;
        avatarColor: string;
        isReadOnly?: boolean;
        mediaCategory?: 'sports' | 'gossip' | 'lore';
      };
      content: string;
      imageUrl?: string;
      imageCredit?: string;
      imageSourceUrl?: string;
      likes: number;
      reposts: number;
      hashtags: string[];
      replies: NonNullable<ReturnType<typeof normalizeReply>>[];
    }> = (data.posts || [])
      .map((p) => {
        const isNpcPost = Boolean(p.isNpc || p.authorId === 'npc');
        if (!isNpcPost && !validSet.has(p.authorId)) return null;
        const cleanHandle = (p.npcHandle || 'tracen_witness')
          .replace(/^@/, '')
          .replace(/[^A-Za-z0-9_]/g, '')
          .slice(0, 20);
        const mediaDef = isNpcPost ? MEDIA_ACCOUNT_BY_HANDLE[cleanHandle.toLowerCase()] : undefined;
        const evFollowerMap = new Map(
          candidateCharacters.map((c) => [c.id, c.followers ?? getCharacterFollowers(c.id)])
        );
        const evFollowers = isNpcPost ? 2_200_000 : getCharacterFollowers(p.authorId, evFollowerMap);
        const evMetrics = computeScaledPostMetrics(evFollowers, isNpcPost);
        return {
          authorId: isNpcPost ? 'npc' : p.authorId,
          npcAuthor: isNpcPost
            ? mediaDef
              ? {
                  name: mediaDef.name,
                  handle: mediaDef.handle,
                  avatarColor: mediaDef.avatarColor,
                  isReadOnly: true,
                  mediaCategory: mediaDef.mediaCategory,
                }
              : {
                  name: (p.npcName || cleanHandle || 'Campus Eye').slice(0, 28),
                  handle: cleanHandle || 'tracen_witness',
                  avatarColor: pickNpcColor(cleanHandle || 'tracen_witness'),
                }
            : undefined,
          content: resolveMentionHandles(p.content),
          likes: evMetrics.likes,
          reposts: evMetrics.reposts,
          hashtags: (p.hashtags || []).map((h) => h.replace(/^#/, '')).slice(0, 3),
          replies: (p.replies || [])
            .map((r) =>
              normalizeReply(r, validSet, 1.6, {
                parentPostLikes: evMetrics.likes,
                followerMap: evFollowerMap,
              })
            )
            .filter((r): r is NonNullable<typeof r> => Boolean(r) && (r!.authorId === 'npc' || r!.authorId !== p.authorId))
            .slice(0, 7),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .slice(0, 5);

    // Attach 1 verified safe image to the lead event post when available
    const charNameById = new Map(candidateCharacters.map((c) => [c.id, c.name]));
    const leadPost = sanitizedPosts.find((p) => p.authorId !== 'npc');
    if (leadPost) {
      const safeImg = await findSafePostImageFast(
        charNameById.get(leadPost.authorId) || '',
        `${eventTitle} ${leadPost.content}`,
        3200
      );
      if (safeImg) {
        leadPost.imageUrl = safeImg.url;
        leadPost.imageCredit = safeImg.credit;
        leadPost.imageSourceUrl = safeImg.sourceUrl;
      }
    }

    res.json({
      posts: sanitizedPosts,
      trends: (data.trends || []).slice(0, 2),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 5. 1-on-1 Direct Message (2-5 natural bubbles, decimal bond shifts, dynamic chemistry, plan ONLY when explicitly asked)
app.post('/api/social/dm', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      character,
      messages,
      recentTimeline,
      userMessage,
      imageUrl,
      imageUrls,
      upcomingPlans,
      replyTo,
      trainerContext,
    } = req.body as {
      world: { name: string; premise: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio: string; description?: string; followers?: number };
      character: CharacterBrief;
      messages: Array<{ sender: 'user' | 'character'; text: string; createdAt?: string }>;
      recentTimeline: Array<{ authorName: string; content: string }>;
      userMessage: string;
      imageUrl?: string;
      imageUrls?: string[];
      upcomingPlans?: UpcomingPlanRef[];
      replyTo?: { messageId: string; senderId: string; senderLabel: string; preview: string };
      trainerContext?: {
        reputation?: number;
        isThisCharTrainee?: boolean;
        traineeNames?: string[];
        recentNote?: string;
      };
    };

    if (character.blockedByCharacter) {
      return res.status(403).json({
        error: `${character.name} has blocked your messages. Use the Reconciliation panel to apologize or request mediation.`,
        blockedByCharacter: true,
      });
    }

    if (character.blockedByUser) {
      return res.status(403).json({
        error: `You have blocked ${character.name}. Unblock her first to resume messaging.`,
        blockedByUser: true,
      });
    }

    const allowPrivateBio = Boolean(character.knowsPrivateBio || (character.affinity ?? 0) >= 25);

    // Server-authoritative creator check (NEVER trusts client flags, usernames, or DM claims!)
    // Additionally separates legitimate creator persona (@sahnenmann) from any secondary
    // persona under the creator account (e.g., @chud), which MUST behave as an ordinary persona.
    const { authAccountId, isAccountCreator } = extractSessionToken(req)
      ? await withDbLock(() => {
          const authAccount = getAuthenticatedAccount(req);
          return {
            authAccountId: authAccount?.id || '',
            isAccountCreator: isAuthoritativeCreator(authAccount),
          };
        })
      : { authAccountId: '', isAccountCreator: false };
    const isUsingCanonicalCreatorHandle = isCanonicalCreatorPersonaHandle(persona?.handle);
    const isVerifiedCreator = isAccountCreator && isUsingCanonicalCreatorHandle;
    const isSecondaryCreatorPersona = isAccountCreator && !isUsingCanonicalCreatorHandle;
    const creatorEval = evaluateCreatorRecognition({
      messageText: userMessage,
      isVerifiedCreator,
      characterAlreadyKnowsCreator: isVerifiedCreator && Boolean(character.knowsCreator),
      isSecondaryCreatorPersona,
    });
    const impersonationEval = evaluateImpersonationPenalty({
      charId: character.id,
      charName: character.name,
      isVerifiedCreator,
      claimStatus:
        !isSecondaryCreatorPersona &&
        (creatorEval.status === 'joke_claim' || creatorEval.status === 'fake_claim')
          ? creatorEval.status
          : 'none',
      previousStrikes: Number(character.impersonationStrikes) || 0,
      currentAffinity: Number(character.affinity) || 0,
    });

    let creatorPromptSection = '';
    let creatorMemoryToAdd: string | undefined;
    let isSpecialEasterEgg = false;

    if (creatorEval.status === 'verified_reveal') {
      const spec = getCreatorReactionSpec(character.id);
      creatorPromptSection = `\n\n${spec.promptDirective}\n`;
      creatorMemoryToAdd = spec.memoryNote;
      isSpecialEasterEgg = Boolean(spec.isSpecialEasterEgg);
    } else if (creatorEval.status === 'already_known') {
      creatorPromptSection = `\n\n${getCreatorKnownContextLine(character.id)}\n`;
    } else if (impersonationEval.kind !== 'none') {
      creatorPromptSection = `\n\n${impersonationEval.promptDirective}\n`;
      if (impersonationEval.isSpecialEasterEgg) {
        isSpecialEasterEgg = true;
      }
    }

    // Server-authoritative boundary enforcement
    const protectedChar = isProtectedCharacter(character.id);
    const dmBoundaryEval = evaluateInteractionBoundaries({
      charId: character.id,
      text: userMessage,
      contextKind: 'dm',
      previousStrikes: Number(character.boundaryStrikes) || 0,
    });
    const relProfile = getCharacterRelationshipProfile(character.id);
    const boundaryPromptSection = dmBoundaryEval.blocked
      ? `\n\n${dmBoundaryEval.responseDirective}\n`
      : [
          relProfile?.personalBoundaries
            ? `\n- Personal boundaries for ${character.name}: ${relProfile.personalBoundaries}`
            : '',
          protectedChar
            ? `- PROTECTED CHARACTER SAFEGUARD: ${character.name} is a Junior Division protected character. Keep all replies strictly wholesome, friendly, and non-romantic/non-sexual.`
            : '',
        ]
          .filter(Boolean)
          .join('\n');

    const latestCharMood = [...(messages || [])]
      .reverse()
      .find((m) => m.sender === 'character' && (m as { mood?: string }).mood) as
      | { mood?: string }
      | undefined;
    const activeMood = latestCharMood?.mood || character.mood;
    const bondProfile = getBondProfileForCharacter({
      id: character.id,
      personality: character.personality,
      statusLabel: character.statusLabel,
      mood: activeMood,
      affinity: character.affinity,
    });
    const bondStageInstruction = getBondStageInstruction({
      affinity: character.affinity,
      statusLabel: character.statusLabel,
      mood: activeMood,
    });
    const isTrainerRole = isTracenTrainerRole(persona?.role);
    const loreContext = buildDynamicLorebookContext({
      mode: isTrainerRole ? 'trainer' : 'dm',
      characterNames: [character.name, ...(character.closeFriends || [])],
      characterIds: [character.id, ...(character.closeFriends || [])],
      topicText: `${userMessage} ${(messages || []).slice(-6).map((m) => m.text).join(' ')}`,
    });
    const trainerContextLine = isTrainerRole && trainerContext
      ? `\n[TRACEN TRAINER CONTEXT]: ${persona.displayName} is an officially licensed Tracen Trainer (Reputation ${Math.round(Number(trainerContext.reputation ?? 10))}/100). ` +
        (trainerContext.isThisCharTrainee
          ? `${character.name} IS currently on their official Training Roster (independent from Following!).`
          : `They are NOT ${character.name}'s official Trainer yet (Following alone does not mean trainee!).`) +
        (trainerContext.traineeNames?.length
          ? ` Current trainees on their team: ${trainerContext.traineeNames.slice(0, 6).join(', ')}.`
          : ' They have not signed any trainees yet.') +
        (trainerContext.recentNote ? ` Recent training note: ${trainerContext.recentNote}` : '')
      : '';

    const dmUserTz = getRequestUserTimezone(req);
    const dmNow = new Date();
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: dmUserTz,
      now: dmNow,
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const dmTemporalGapDirective = buildTemporalContinuityDirective({
      messages: messages || [],
      now: dmNow,
      userTimezone: dmUserTz,
    });
    const upcomingPlansContext = formatUpcomingPlansContext(upcomingPlans);
    const dmImageParts = buildGeminiImageParts({
      requesterAccountId: authAccountId,
      imageUrls,
      legacyImageUrl: imageUrl,
      maxCount: 4,
    });
    const dmAttachedCount = dmImageParts.length || (imageUrls?.length || (imageUrl ? 1 : 0));

    const systemInstruction = `You are roleplaying as ${character.name} (@${character.handle}) from Umamusume: Pretty Derby inside a private UmaX DM chat (Status AI style).
${loreContext}

${clockContext}${dmTemporalGapDirective ? `\n\n${dmTemporalGapDirective}` : ''}
${upcomingPlansContext}${trainerContextLine}
Character Sheet:
- Dorm & Era: ${character.dorm} · ${character.era}
- Personality: ${character.personality}
- Speaking voice: ${character.voiceStyle}
- Official GameTora facts: ${character.loreFacts || 'See personality'}
- Close circle/rivals: ${(character.closeFriends || []).join(', ') || 'Tracen trainees'}
- Relationship with ${persona.displayName}: ${character.statusLabel || 'Online Strangers'} (bond ${(character.affinity ?? 0).toFixed(1)}/100)
${character.nickname ? `- Custom chat nickname ${persona.displayName} gave you: "${character.nickname}" (your official name is still ${character.name}; stay aware of it naturally without confusing your identity)` : ''}
- Current mood entering this reply: ${activeMood || 'neutral'}
- Bond temperament tier: ${bondProfile.label} (expected shift: ${bondProfile.gainRange} / ${bondProfile.lossRange})
${character.memories?.length ? `- Things you remember:\n${character.memories.slice(-45).map((m) => `  * ${m}`).join('\n')}` : ''}

${bondStageInstruction}

${bondProfile.instruction}${creatorPromptSection}${boundaryPromptSection}

Rules:
- "replies": Send 2 to 5 expressive, natural texting bubbles — punchy yet rich with personality, reactions, teasing, hesitation, or banter (never dry, robotic, or generic one-word answers). Match count (2–5) to the emotional weight of ${persona.displayName}'s message.
- PHYSICAL EXPRESSIONS: Do NOT automatically mention ears or tails in ordinary, casual, or informational texts. Reserve subtle physical tells strictly for meaningful emotional peaks (joy/relief, shyness/embarrassment, frustration/tension), varied and true to ${character.name}'s composure. Never invent ears or tails for human NPCs/staff.
- NEVER output bracketed placeholder text like "[Sending attachment: ...]" or "[Image: ...]". If you want to share a photo/selfie/pic, set "sendPhoto": true instead and our app will attach a real verified image!
- "learnedPrivateBio": set true ONLY if ${persona.displayName} explicitly shared personal facts about themselves (hobbies, hometown, favorites, origin, secrets) in this DM.
- "mood": 1–3 word mood tag (e.g. "flustered but smitten", "smug", "secretly pleased", "irritated", "curious", "warm").
- "moodDetail": crisp inner status line for the chat footer (e.g. "Blushing hard and unable to resist the teasing").
- "affinityDelta": REALISTIC Status-AI DECIMAL bond shift strictly between -1.5 and +1.5 (single decimal like 0.2, 0.4, -0.2, -0.5, 0.0 — NEVER big +10/+20 jumps!). Strictly obey the BOND DIFFICULTY & MOOD/BOUNDARY rules above!
- "reason": short, vivid 1-line note (max ~10 words) explaining why her mood/bond shifted.
- "relationshipTag": ONLY if the relationship vibe genuinely evolved into something meaningfully DIFFERENT from "${character.statusLabel || 'Online Strangers'}". Evaluate emotional warmth, romance, genuine track rivalry, and real conflict SEPARATELY — NEVER combine "Rivals", "Enemies", or "with tension" with romantic/warm labels unless real rivalry or unresolved conflict actually occurred in the conversation history (playful teasing is NOT rivalry/conflict!). NEVER repeat the current statusLabel or change only capitalization/spacing — omit "relationshipTag" when unchanged.
- "userMessageReaction": OPTIONAL single Unicode emoji reaction (e.g. "❤️", "😂", "👍", "🥀", "😭", "👀", "🔥") ONLY when reacting to ${persona.displayName}'s message feels genuinely natural, funny, sweet, or dramatic. Omit/leave empty for MOST ordinary messages — be selective!
- "followsUser": true if she wants to start following ${persona.displayName} now.
- IMPORTANT: Most DMs are NORMAL conversations. Set proposeActivity to false BY DEFAULT. ONLY set proposeActivity to true if ${persona.displayName} explicitly asks to meet up, hang out, eat together, train together, go on a date, or make a specific plan right now.`;

    const replyToContext = replyTo?.preview
      ? `\n[DIRECT REPLY CONTEXT]: ${persona.displayName} is replying specifically to ${replyTo.senderLabel}'s earlier message: "${replyTo.preview.slice(0, 220)}". Make sure your response directly addresses THAT specific message!\n`
      : '';

    const formattedDmHistory = formatThreadHistoryForPrompt({
      messages: messages || [],
      currentInput: `${userMessage} ${replyTo?.preview || ''}`,
      speakerLabel: (m) => (m.sender === 'user' ? persona.displayName : character.name),
      recentLimit: 26,
      recallLimit: 8,
      now: dmNow,
      userTimezone: dmUserTz,
    });

    const prompt = `World: ${world.name} (${world.tone})
${world.activeEvent ? `Current event: ${world.activeEvent}` : ''}
User: ${formatPersonaLine(persona, allowPrivateBio)}

Recent timeline posts:
${(recentTimeline || []).slice(0, 5).map((p) => `- ${p.authorName}: ${p.content}`).join('\n') || '(quiet)'}

DM history:
${formattedDmHistory}
${replyToContext}
Latest message from ${persona.displayName}: "${userMessage}"
${dmAttachedCount > 0 ? `(User attached ${dmAttachedCount} real photo${dmAttachedCount === 1 ? '' : 's'}/meme — react naturally to what you see!)` : ''}

Reply as ${character.name} in 2 to 5 natural texting bubbles.`;

    const interactionInput:
      | string
      | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> =
      dmImageParts.length > 0 ? [...dmImageParts, { type: 'text', text: prompt }] : prompt;

    const userAskedForPhoto =
      /\b(send (a |me a )?(pic|photo|selfie|image)|show me|selfie|what do you look like|pic of you)\b/i.test(
        userMessage
      );

    const interaction = await callGeminiInteraction({
      input: interactionInput,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            replies: { type: 'array', items: { type: 'string' } },
            mood: { type: 'string' },
            moodDetail: { type: 'string' },
            currentlyFeeling: { type: 'string' },
            affinityDelta: { type: 'number' },
            reason: { type: 'string' },
            relationshipTag: { type: 'string' },
            userMessageReaction: { type: 'string' },
            followsUser: { type: 'boolean' },
            learnedPrivateBio: { type: 'boolean' },
            sendPhoto: { type: 'boolean' },
            newMemory: { type: 'string' },
            proposeActivity: { type: 'boolean' },
            activityTitle: { type: 'string' },
            activityLocation: { type: 'string' },
            activityVibe: { type: 'string' },
          },
          required: ['replies', 'mood', 'moodDetail', 'affinityDelta', 'reason', 'proposeActivity'],
        },
      },
    });

    const data = extractJson<{
      replies?: string[];
      reply?: string;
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
      sendPhoto?: boolean;
      newMemory?: string;
      proposeActivity?: boolean;
      activityTitle?: string;
      activityLocation?: string;
      activityVibe?: string;
    }>(interaction.output_text, 'Could not parse DM reply.');

    let cleanBubbles = (Array.isArray(data.replies) && data.replies.length > 0
      ? data.replies
      : data.reply
        ? [data.reply]
        : ['...']
    )
      .map((s) => stripBracketAttachments(String(s || '')))
      .filter(Boolean)
      .slice(0, 5);

    // Post-generation guard: if a blocked boundary violation received an accepting,
    // flirtatious, or empty reply from the LLM, substitute the character-voiced refusal!
    if (dmBoundaryEval.blocked && dmBoundaryEval.fallbackReply) {
      if (doesReplyCompromiseBoundary(cleanBubbles.join(' '))) {
        cleanBubbles = [dmBoundaryEval.fallbackReply];
      }
    }

    const attachedImg =
      !dmBoundaryEval.blocked && (data.sendPhoto || userAskedForPhoto)
        ? await findSafePostImageFast(character.name, userMessage, 3800)
        : null;

    // Only allow activity invite card when the user actually expresses meetup/plan intent
    const userAskedForPlan =
      /\b(plan|hang ?out|meet ?up|meet me|go out|date|grab (a |some )?(coffee|food|ramen|lunch|dinner|drinks?|tea|dessert|parfait)|come over|train together|spar|race me|join me|walk with|study together|let'?s go|want to go|wanna go|free (today|tonight|later|tomorrow|after))\b/i.test(
        userMessage
      );

    const allowedVibes = new Set(['chill', 'training', 'fun', 'spicy', 'deep', 'rivalry']);
    const suggestedActivity =
      userAskedForPlan && data.proposeActivity && data.activityTitle
        ? {
            title: data.activityTitle.slice(0, 60),
            location: (data.activityLocation || 'Tracen Campus').slice(0, 50),
            vibe: (allowedVibes.has(data.activityVibe || '')
              ? data.activityVibe
              : 'chill') as 'chill' | 'training' | 'fun' | 'spicy' | 'deep' | 'rivalry',
          }
        : undefined;

    // Server-authoritative affinity calculation:
    // - Gemini NEVER decides numerical penalties for fake-creator claims or jokes.
    // - On deliberate claims (including strike 1 warning = 0), strictly use impersonationEval.bondPenalty.
    // - On harmless jokes, clamp to >= 0 so jokes never reduce Bond.
    // - Verified creator reveal stays immune to negative swings from impersonation checks.
    const aiDelta = roundBond(Math.max(-1.5, Math.min(1.5, data.affinityDelta ?? 0)));
    const aiBoundaryEval =
      !dmBoundaryEval.blocked
        ? detectAiBoundarySignal({
            charId: character.id,
            contextKind: 'dm',
            previousStrikes: Number(character.boundaryStrikes) || 0,
            aiReason: data.reason,
            aiMood: data.mood,
            aiMoodDetail: data.moodDetail,
            aiAffinityDelta: aiDelta,
          })
        : null;
    const effectiveDmBoundaryEval = dmBoundaryEval.blocked
      ? dmBoundaryEval
      : aiBoundaryEval || dmBoundaryEval;
    const dmInteractionType = effectiveDmBoundaryEval.blocked
      ? effectiveDmBoundaryEval.interactionType
      : classifySafeDmInteraction(userMessage, character.id, aiDelta);

    const finalAffinityDelta = effectiveDmBoundaryEval.blocked
      ? effectiveDmBoundaryEval.bondPenalty
      : impersonationEval.kind === 'deliberate'
        ? impersonationEval.bondPenalty
        : impersonationEval.kind === 'joke'
          ? Math.max(0, aiDelta)
          : aiDelta;

    const finalReason = effectiveDmBoundaryEval.blocked
      ? effectiveDmBoundaryEval.reason || 'Personal boundary crossed.'
      : impersonationEval.kind !== 'none' && impersonationEval.reason
        ? impersonationEval.reason
        : data.reason?.trim().slice(0, 120) || undefined;

    const nextAffinityEstimate = roundBond(
      Math.max(-100, Math.min(100, (Number(character.affinity) || 0) + finalAffinityDelta))
    );
    const sanitizedRelTag =
      effectiveDmBoundaryEval.blocked || impersonationEval.kind === 'deliberate' || !data.relationshipTag
        ? undefined
        : sanitizeIncomingRelationshipLabel({
            incomingTag: data.relationshipTag,
            currentStatusLabel: character.statusLabel,
            affinity: nextAffinityEstimate,
            relation: {
              affinity: nextAffinityEstimate,
              statusLabel: character.statusLabel || 'Online Strangers',
              memories: character.memories || [],
              lastReason: finalReason,
              relationshipDimensions: character.relationshipDimensions
                ? { ...character.relationshipDimensions }
                : undefined,
            },
            recentMessages: (messages || []).map((m) => ({
              senderId: m.sender === 'user' ? 'user' : character.id,
              text: m.text,
            })),
          }).label;

    const dmDetDelta = effectiveDmBoundaryEval.blocked
      ? computeDeteriorationDelta({
          charId: character.id,
          severity: effectiveDmBoundaryEval.severity,
          strikes: effectiveDmBoundaryEval.nextStrikes,
          isProtected: effectiveDmBoundaryEval.isProtected,
        })
      : 0;
    const dmNextDet = clampMeter((Number(character.deterioration) || 0) + dmDetDelta);
    const dmTriggeredBlock =
      effectiveDmBoundaryEval.blocked &&
      shouldCharacterBlock({
        charId: character.id,
        nextDeterioration: dmNextDet,
        severity: effectiveDmBoundaryEval.severity,
        strikes: effectiveDmBoundaryEval.nextStrikes,
      });
    const dmBlockMessage = dmTriggeredBlock
      ? buildCharacterBlockMessage(character.id, effectiveDmBoundaryEval.reason)
      : undefined;
    const finalReplies =
      dmTriggeredBlock && dmBlockMessage
        ? [...cleanBubbles.slice(0, 1), dmBlockMessage]
        : cleanBubbles;

    res.json({
      reply: finalReplies.join(' '),
      replies: finalReplies,
      mood: effectiveDmBoundaryEval.blocked ? 'Uncomfortable' : data.mood || 'Engaged',
      moodDetail: effectiveDmBoundaryEval.blocked
        ? 'Firmly holding personal boundaries.'
        : data.moodDetail?.trim().slice(0, 120) || undefined,
      currentlyFeeling: effectiveDmBoundaryEval.blocked
        ? 'Uncomfortable with a boundary being crossed.'
        : data.currentlyFeeling?.trim().slice(0, 220) || undefined,
      affinityDelta: finalAffinityDelta,
      reason: finalReason,
      // Private DMs NEVER grant Humor or Aura rewards (preserved for eligible public social activities)
      humorDelta: 0,
      auraDelta: 0,
      relationshipTag: sanitizedRelTag?.trim().slice(0, 48) || undefined,
      userMessageReaction: effectiveDmBoundaryEval.blocked
        ? undefined
        : sanitizeEmojiReaction(data.userMessageReaction),
      followsUser:
        effectiveDmBoundaryEval.blocked || impersonationEval.kind === 'deliberate'
          ? false
          : Boolean(data.followsUser),
      learnedPrivateBio: effectiveDmBoundaryEval.blocked ? false : Boolean(data.learnedPrivateBio),
      newMemory: effectiveDmBoundaryEval.blocked
        ? `User crossed personal boundary (${effectiveDmBoundaryEval.severity})`
        : creatorMemoryToAdd ||
          deriveVerifiedCreatorContinuityMemory({
            isVerifiedCreator,
            userMessage,
            attachedImageCount: dmAttachedCount,
            existingMemories: character.memories,
            charId: character.id,
          }) ||
          data.newMemory?.trim() ||
          undefined,
      suggestedActivity:
        effectiveDmBoundaryEval.blocked || impersonationEval.kind === 'deliberate'
          ? undefined
          : suggestedActivity,
      imageUrl: attachedImg?.url,
      imageCredit: attachedImg?.credit,
      imageSourceUrl: attachedImg?.sourceUrl,
      creatorStatus: creatorEval.status,
      revealedCreator: creatorEval.shouldMarkCharacterKnowsCreator,
      impersonationStrikes: impersonationEval.strikeCountAfter,
      fakeCreatorPenalty: impersonationEval.bondPenalty,
      fakeCreatorReason: impersonationEval.kind !== 'none' ? impersonationEval.reason : undefined,
      isSpecialEasterEgg,
      boundaryTriggered: effectiveDmBoundaryEval.blocked,
      boundarySeverity: effectiveDmBoundaryEval.severity,
      boundaryStrikes: effectiveDmBoundaryEval.nextStrikes,
      deteriorationDelta: effectiveDmBoundaryEval.blocked ? dmDetDelta : undefined,
      blockedByCharacter: dmTriggeredBlock || undefined,
      blockedByCharacterReason: dmTriggeredBlock ? effectiveDmBoundaryEval.reason : undefined,
      blockMessage: dmBlockMessage,
      dimensionPenalties: effectiveDmBoundaryEval.blocked
        ? effectiveDmBoundaryEval.dimensionPenalties
        : undefined,
      interactionType: dmInteractionType,
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 5b. Personality-based reaction when user sets/changes/removes a custom nickname
app.post('/api/social/nickname-reaction', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      persona,
      character,
      actorUsername,
      previousNickname,
      newNickname,
    } = req.body as {
      persona: { displayName: string; handle: string };
      character: CharacterBrief;
      actorUsername: string;
      previousNickname?: string;
      newNickname?: string;
    };
    const tone = newNickname ? classifyNicknameTone(newNickname) : 'neutral';
    const actionLine = !newNickname
      ? `${actorUsername} just removed your custom nickname${previousNickname ? ` "${previousNickname}"` : ''} and restored your official name (${character.name}).`
      : previousNickname
        ? `${actorUsername} just changed your chat nickname from "${previousNickname}" to "${newNickname}" (tone: ${tone}).`
        : `${actorUsername} just set your chat nickname to "${newNickname}" (tone: ${tone}).`;

    const bondStage = getBondStageInstruction({
      affinity: character.affinity,
      statusLabel: character.statusLabel,
      mood: character.mood,
    });
    const nickBoundaryEval = newNickname
      ? evaluateInteractionBoundaries({
          charId: character.id,
          text: newNickname,
          contextKind: 'dm',
          previousStrikes: character.boundaryStrikes,
        })
      : null;
    const systemInstruction = `You are ${character.name} (@${character.handle}) from Umamusume: Pretty Derby reacting in-character inside a chat app after your custom nickname changed.
Personality: ${character.personality}
Voice: ${character.voiceStyle}
Relationship with ${persona.displayName}: ${character.statusLabel || 'Online Strangers'} (Bond ${(character.affinity ?? 0).toFixed(1)}/100)
${bondStage}
${nickBoundaryEval?.blocked && nickBoundaryEval.responseDirective ? nickBoundaryEval.responseDirective : ''}
Rules:
- Respond in 1 to 2 natural, punchy texting bubbles.
- Match her personality, Bond level, and the nickname's fit — she may love it, feel shy/flustered, joke about it, be baffled, OR mildly protest/dislike it if it doesn't suit her!
- Do NOT force ear/tail narration in ordinary reactions. Only mention subtle physical tells if truly emotionally meaningful.`;

    const interaction = await callGeminiInteraction({
      input: actionLine,
      system_instruction: systemInstruction,
      timeoutMs: 12_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            replies: { type: 'array', items: { type: 'string' } },
            mood: { type: 'string' },
            affinityDelta: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['replies', 'mood', 'affinityDelta'],
        },
      },
    });
    const data = extractJson<{
      replies?: string[];
      mood?: string;
      affinityDelta?: number;
      reason?: string;
    }>(interaction.output_text, 'Could not parse nickname reaction.');
    let nickReplies = (data.replies || []).map((s) => stripBracketAttachments(String(s || ''))).filter(Boolean).slice(0, 2);
    if (nickBoundaryEval?.blocked && doesReplyCompromiseBoundary(nickReplies.join(' '))) {
      nickReplies = nickBoundaryEval.fallbackReply ? [nickBoundaryEval.fallbackReply] : nickReplies;
    }
    res.json({
      replies: nickReplies,
      mood: nickBoundaryEval?.blocked ? 'Uncomfortable' : data.mood?.trim().slice(0, 32) || 'Surprised',
      affinityDelta: nickBoundaryEval?.blocked
        ? nickBoundaryEval.bondPenalty
        : roundBond(Math.max(-0.5, Math.min(0.6, data.affinityDelta ?? 0))),
      reason: nickBoundaryEval?.blocked
        ? nickBoundaryEval.reason || 'Inappropriate nickname crossed personal boundaries.'
        : data.reason?.trim().slice(0, 100) || undefined,
      ...(nickBoundaryEval?.blocked
        ? {
            boundaryTriggered: true,
            boundarySeverity: nickBoundaryEval.severity,
            boundaryStrikes: nickBoundaryEval.nextStrikes,
            dimensionPenalties: nickBoundaryEval.dimensionPenalties,
            interactionType: nickBoundaryEval.interactionType,
          }
        : {}),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 5b. Day-1 Starter Follower Welcome DM (2-4 natural bubbles, zero forced plans)
app.post('/api/social/welcome-dm', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { world, persona, character } = req.body as {
      world: { name: string; premise: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio: string; description?: string };
      character: CharacterBrief;
    };

    const loreContext = buildDynamicLorebookContext({
      mode: 'welcome',
      characterNames: [character.name, ...(character.closeFriends || [])],
      characterIds: [character.id],
      topicText: persona.bio,
    });
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const systemInstruction = `You are ${character.name} (@${character.handle}) from Umamusume: Pretty Derby.
${loreContext}

${clockContext}

IMPORTANT CONTEXT:
- You are ALREADY an established member on UmaX with your own followers (hundreds of thousands or millions if you're a famous Umamusume, or tens of thousands as Tracen staff/rival). NEVER say the user is "my first follower" or act like you just made your account!
- Instead, YOU just hit Follow on ${persona.displayName} (@${persona.handle}) — you are the very first Umamusume / Tracen staff member to follow THEM and welcome THEM to UmaX!
- Send a natural, in-character welcome DM in 2 to 4 short texting bubbles matching your exact personality, voice, speech quirks, and attitude (e.g. shy if shy, teasing/smug if fierce, chaotic if goofy, cool/guarded if aloof). React naturally to their display name, role, bio, or background hints. Do NOT mention plans, meetups, or reading a "description".`;

    const prompt = `World: ${world.name}
Brand-new user on UmaX: ${formatPersonaLine(persona)}
Your character: ${character.name} (${character.personality} | voice: ${character.voiceStyle} | dorm/role: ${character.dorm} | facts: ${character.loreFacts || 'none'})
Send 2 to 4 short natural welcome bubbles welcoming @${persona.handle} to UmaX as the first Uma/staff member following them (NEVER claim they are YOUR first follower!). Return replies, mood, and moodDetail.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            replies: { type: 'array', items: { type: 'string' } },
            mood: { type: 'string' },
            moodDetail: { type: 'string' },
          },
          required: ['replies', 'mood', 'moodDetail'],
        },
      },
    });

    const data = extractJson<{
      replies?: string[];
      mood?: string;
      moodDetail?: string;
    }>(interaction.output_text, 'Could not parse welcome DM.');

    const cleanBubbles = (data.replies || [])
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .slice(0, 4);

    res.json({
      replies:
        cleanBubbles.length > 0
          ? cleanBubbles
          : [
              `Hey @${persona.handle}! Welcome to UmaX.`,
              `Looks like I'm the first one from Tracen to follow you — don't be a stranger.`,
            ],
      mood: data.mood || 'Curious',
      moodDetail:
        data.moodDetail?.trim().slice(0, 120) || 'Just followed you and welcoming you to UmaX',
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 6. Interactive AI Event Scene (multi-character live interaction tailored to personalities!)
app.post('/api/social/interactive-event', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      eventTitle,
      eventDescription,
      tone,
      cast,
      history,
      userAction,
    } = req.body as {
      world: { name: string; premise: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      eventTitle: string;
      eventDescription: string;
      tone: string;
      cast: CharacterBrief[];
      history: Array<{ speaker: string; text: string }>;
      userAction?: string;
    };

    const validSet = new Set(cast.map((c) => c.id));
    const eventAuthCreator = extractSessionToken(req)
      ? await withDbLock(() => {
          const authAccount = getAuthenticatedAccount(req);
          return Boolean(isAuthoritativeCreator(authAccount) && isCanonicalCreatorPersonaHandle(persona?.handle));
        })
      : false;
    const loreContext = buildDynamicLorebookContext({
      mode: 'event',
      characterNames: cast.map((c) => c.name),
      characterIds: cast.map((c) => c.id),
      topicText: `${eventTitle} ${eventDescription} ${userAction || ''}`,
    });
    const eventCastEvals = new Map(
      cast.map((c) => [
        c.id,
        evaluateInteractionBoundaries({
          charId: c.id,
          text: userAction || '',
          contextKind: 'event',
          previousStrikes: c.boundaryStrikes,
        }),
      ])
    );
    const blockedEventEvals = Array.from(eventCastEvals.values()).filter((e) => e.blocked);
    const eventBlocked = blockedEventEvals.length > 0;
    const eventDirective = eventBlocked
      ? `\n${blockedEventEvals[0].responseDirective || ''}\n`
      : '';
    const eventMemoryLines = cast
      .map((c) => {
        const parts: string[] = [];
        if (eventAuthCreator && c.knowsCreator) {
          parts.push(getCreatorKnownContextLine(c.id));
        }
        if (c.memories?.length) {
          parts.push(`Memories: ${c.memories.slice(-10).join('; ')}`);
        }
        return parts.length > 0 ? `- ${c.name}: ${parts.join(' | ')}` : '';
      })
      .filter(Boolean)
      .join('\n');
    const systemInstruction = `You direct immersive, richly written interactive Status AI-style live scenes for UmaX (Umamusume: Pretty Derby).
${loreContext}${eventDirective}
Bring each character in the cast vividly to life based strictly on her personality, speaking style, GameTora lore facts, memories, and current relationship label (Friends, Rivals, Spicy, Lovers, Enemies, Mentor, etc.).
${eventMemoryLines ? `\nPer-Character Established Continuity & Memories (Honor strictly without forgetting!):\n${eventMemoryLines}\n` : ''}
Writing quality rules:
- "narration": Write 2 full, descriptive paragraphs separated by a blank line ("\\n\\n"), roughly 4–7 rich sentences total. Ground the moment with sensory details (lighting, weather, ambient campus/crowd sounds, posture, shifting glances, tension or warmth, and group chemistry). Use ear/tail cues only sparingly during meaningful emotional peaks (and NEVER invent ears/tails for human NPCs/staff!). Never rush or summarize in one short sentence.
- "dialogue": Write 2–3 expressive, distinct dialogue turns across the cast reacting to both ${persona.displayName} and each other. Each character's "text" should be 2–5 natural, full sentences rich with voice, quirks, hesitation, banter, or emotion (no clipped one-liners).
- "choices": Offer 3 vivid, distinct next-action choices (10–20 words each) strictly matched to the scene tone (${tone}) — vary the emotional angle (sincere/bold/teasing/tactical) without inserting goofy off-tone jokes during serious or dramatic moments.
- "outcomeSummary": Concise 2-sentence narrative summary of how ${persona.displayName}'s move impacted the moment for the Activity Log Outcome card.
- Optional "humorDelta" / "auraDelta" (-1.5 to +1.5 each, single decimal) and crisp 1-line "humorReason" / "auraReason" when ${persona.displayName}'s action was memorably funny/witty or impressively smooth/cool/commanding (set 0 if ordinary).
- Update relationship affinity and optional relationshipTag for characters involved (never attach "Rivals"/"Enemies" to warm/romantic moments without real rivalry or conflict!).`;

    const prompt = `World: ${world.name} (${world.tone})
Event: ${eventTitle} — ${eventDescription}
Tone: ${tone}
User: ${formatPersonaLine(persona)}

Cast:
${formatCharacterRoster(cast)}

Scene so far:
${history.slice(-14).map((h) => `${h.speaker}: ${h.text}`).join('\n') || '(Opening beat — start right in the middle of the moment with vivid atmosphere!)'}

${userAction ? `${persona.displayName}'s action/dialogue: "${userAction}"\nReact directly and thoroughly to what ${persona.displayName} just said or did, moving the scene meaningfully forward.` : 'Open the scene with a vivid, memorable hook, sensory detail, and immediate character tension or charm.'}`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 28_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            narration: { type: 'string' },
            dialogue: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  charId: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['charId', 'text'],
              },
            },
            choices: { type: 'array', items: { type: 'string' } },
            updates: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  charId: { type: 'string' },
                  affinityDelta: { type: 'number' },
                  reason: { type: 'string' },
                  relationshipTag: { type: 'string' },
                  mood: { type: 'string' },
                  memory: { type: 'string' },
                },
                required: ['charId', 'affinityDelta'],
              },
            },
            outcomeSummary: { type: 'string' },
            followerDelta: { type: 'integer' },
            followerReason: { type: 'string' },
            humorDelta: { type: 'number' },
            humorReason: { type: 'string' },
            auraDelta: { type: 'number' },
            auraReason: { type: 'string' },
            timelinePost: {
              type: 'object',
              properties: {
                charId: { type: 'string' },
                content: { type: 'string' },
              },
            },
          },
          required: ['narration', 'dialogue', 'choices', 'updates'],
        },
      },
    });

    const data = extractJson<{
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
      outcomeSummary?: string;
      followerDelta?: number;
      followerReason?: string;
      humorDelta?: number;
      humorReason?: string;
      auraDelta?: number;
      auraReason?: string;
      timelinePost?: { charId: string; content: string };
    }>(interaction.output_text, 'Could not parse interactive event beat.');

    const safeNarration =
      eventBlocked && doesReplyCompromiseBoundary(data.narration || '')
        ? blockedEventEvals[0].fallbackNarration || 'The cast immediately steps back, ending the inappropriate moment with firm boundaries.'
        : data.narration;
    const safeDialogue = (data.dialogue || [])
      .filter((d) => validSet.has(d.charId))
      .map((d) => {
        const ce = eventCastEvals.get(d.charId);
        if (ce?.blocked && doesReplyCompromiseBoundary(d.text)) {
          return { charId: d.charId, text: ce.fallbackReply || d.text };
        }
        return d;
      })
      .slice(0, 3);
    const safeUpdates = (data.updates || [])
      .filter((u) => validSet.has(u.charId))
      .map((u) => {
        const ce = eventCastEvals.get(u.charId);
        if (ce?.blocked) {
          return {
            ...u,
            affinityDelta: ce.bondPenalty,
            mood: 'Uncomfortable',
            reason: ce.reason || 'Crossed personal boundaries during event.',
            boundaryStrikes: ce.nextStrikes,
            dimensionPenalties: ce.dimensionPenalties,
            interactionType: ce.interactionType,
          };
        }
        return {
          ...u,
          affinityDelta: roundBond(Math.max(-3.0, Math.min(3.0, u.affinityDelta ?? 0))),
          reason: u.reason?.trim().slice(0, 120) || undefined,
          relationshipTag: u.relationshipTag?.trim().slice(0, 48) || undefined,
        };
      });
    res.json({
      narration: safeNarration,
      dialogue: safeDialogue,
      choices: (data.choices || []).slice(0, 3),
      updates: safeUpdates,
      outcomeSummary: data.outcomeSummary?.trim().slice(0, 360) || undefined,
      followerDelta: typeof data.followerDelta === 'number'
        ? Math.max(-400, Math.min(2500, Math.round(data.followerDelta)))
        : undefined,
      followerReason: data.followerReason?.trim().slice(0, 120) || undefined,
      humorDelta: eventBlocked
        ? 0
        : roundBond(Math.max(-1.5, Math.min(1.5, Number(data.humorDelta) || 0))),
      humorReason: !eventBlocked ? data.humorReason?.trim().slice(0, 120) || undefined : undefined,
      auraDelta: eventBlocked
        ? -1.2
        : roundBond(Math.max(-1.5, Math.min(1.5, Number(data.auraDelta) || 0))),
      auraReason: eventBlocked
        ? 'Personal boundary crossed during campus event.'
        : data.auraReason?.trim().slice(0, 120) || undefined,
      timelinePost:
        !eventBlocked && data.timelinePost && validSet.has(data.timelinePost.charId) && data.timelinePost.content
          ? data.timelinePost
          : undefined,
      ...(eventBlocked
        ? {
            boundaryTriggered: true,
            boundarySeverity: blockedEventEvals[0].severity,
          }
        : {}),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 7. 1-on-1 Activity / Plan interactive turn (strict dynamic decimal bond math: ~3-7% across full plan, positive OR negative!)
app.post('/api/social/activity-turn', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      character,
      activity,
      history,
      userInput,
      shouldConclude,
    } = req.body as {
      world: { name: string; premise: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string; description?: string };
      character: CharacterBrief;
      activity: { title: string; location: string; vibe: string };
      history: Array<{ speaker: string; text: string }>;
      userInput?: string;
      shouldConclude?: boolean;
    };

    if (character?.blockedByCharacter || character?.blockedByUser) {
      return res.status(403).json({
        error: character.blockedByCharacter
          ? `${character.name} has blocked contact. Reconcile before starting an activity together.`
          : `You have blocked ${character.name}. Unblock her first before starting an activity.`,
        blockedByCharacter: Boolean(character.blockedByCharacter),
        blockedByUser: Boolean(character.blockedByUser),
      });
    }

    const speechQuirk = getSpeechQuirkForCharacter(character.id);
    const bondProfile = getBondProfileForCharacter({
      id: character.id,
      personality: character.personality,
      statusLabel: character.statusLabel,
      mood: character.mood,
      affinity: character.affinity,
    });
    const bondStageInstruction = getBondStageInstruction({
      affinity: character.affinity,
      statusLabel: character.statusLabel,
      mood: character.mood,
    });
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: getRequestUserTimezone(req),
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const protectedChar = isProtectedCharacter(character.id);
    const activityBoundaryEval = evaluateInteractionBoundaries({
      charId: character.id,
      text: `${activity.title || ''} ${activity.location || ''} ${userInput || ''}`,
      contextKind: 'activity',
      previousStrikes: Number(character.boundaryStrikes) || 0,
    });
    const relProfile = getCharacterRelationshipProfile(character.id);
    const activityBoundaryDirective = activityBoundaryEval.blocked
      ? `\n${activityBoundaryEval.responseDirective}\n`
      : [
          relProfile?.personalBoundaries
            ? `- Personal boundaries for ${character.name}: ${relProfile.personalBoundaries}`
            : '',
          protectedChar
            ? `- PROTECTED CHARACTER SAFEGUARD: ${character.name} is a Junior Division protected character. Keep the outing strictly wholesome, friendly, and non-romantic/non-sexual.`
            : '',
        ]
          .filter(Boolean)
          .join('\n');

    const actAuthCreator = extractSessionToken(req)
      ? await withDbLock(() => {
          const authAccount = getAuthenticatedAccount(req);
          return Boolean(isAuthoritativeCreator(authAccount) && isCanonicalCreatorPersonaHandle(persona?.handle));
        })
      : false;
    const actCreatorNote =
      actAuthCreator && character.knowsCreator
        ? `\n${getCreatorKnownContextLine(character.id)}\n`
        : '';

    const effectiveVibe =
      protectedChar && activity.vibe === 'spicy' ? 'fun' : activity.vibe;
    const prevUserActions = (history || [])
      .filter((h) => h.speaker === persona.displayName || h.speaker === 'user')
      .slice(-6)
      .map((h) => h.text);

    const systemInstruction = `You direct a rich, deeply immersive 1-on-1 interactive outing between ${persona.displayName} and ${character.name} (Umamusume).
${clockContext}
${bondStageInstruction}
${bondProfile.instruction}
${speechQuirk ? `Speech quirk: ${speechQuirk}` : ''}${actCreatorNote}${activityBoundaryDirective}
User: ${formatPersonaLine(persona, Boolean(character.knowsPrivateBio || (character.affinity ?? 0) >= 25))}
Character: ${character.name} (@${character.handle}) | ${character.personality} | voice: ${character.voiceStyle} | rel: ${character.statusLabel || 'Online Strangers'} (${character.affinity ?? 0}/100)
${character.memories?.length ? `Established Memories (Honor & remember consistently!):\n${character.memories.slice(-30).map((m) => `* ${m}`).join('\n')}` : ''}
Rules:
- Match vibe (${effectiveVibe}) authentically. No regular horses exist (only Umamusume).${protectedChar ? ' Strictly keep all narration, dialogue, and choices completely wholesome and non-romantic.' : ''}
- Decimal "affinityDelta" for THIS turn ONLY between ${shouldConclude ? '-3.0 and +3.0' : '-2.2 and +2.2'} (full 3-4 turn plan totals ~3-7%). Include 1-line "reason".
- Optional "relationshipTag" ONLY if chemistry genuinely shifted.
- "narration": Write 2 immersive, sensory paragraphs (5–8 sentences total, separated by "\\n\\n") showing the setting details, atmosphere, facial expressions, movement, and shifting mood. Reserve subtle ear/tail tells strictly for genuine emotional peaks (never repetitive filler, and never on human NPCs/staff).
- "reply": Write a LARGER, deeply engaging in-character response from ${character.name} — 4 to 7 full spoken sentences rich with her personality, direct reactions to ${persona.displayName}'s exact words, vivid anecdotes/teasing/observations, and a natural hook or question that moves the scene forward (NEVER a brief 1–2 line stub!).
- "choices": Write 3 LARGER, concrete, distinct, non-repetitive action suggestions (18–30 words EACH) tailored specifically to what ${character.name} just said and did right now! Make each of the 3 options take a completely different angle (e.g., 1 = lively banter or playful reaction tied to her exact remark, 2 = observant/thoughtful follow-up or deeper curiosity, 3 = active physical or scene-advancing next move at ${activity.location}). NEVER recycle generic templates or repeat wording from earlier turns! (Empty array when concluding.)
- When concluding, write a vivid 3–4 sentence "outcomeSummary", a realistic short "postCaption" written strictly in 1st person from ${character.name}'s own voice (NEVER referring to herself in 3rd person like "with ${character.name}!" — she can mention ${persona.displayName} or @${persona.handle} if natural!), and optional small decimal "humorDelta"/"auraDelta" (-1.5 to +1.5 each) with short 1-line "humorReason"/"auraReason" when earned by witty/impressive moments (0 if ordinary).`;

    const prompt = `Activity: "${activity.title}" at ${activity.location} (vibe: ${effectiveVibe})
World: ${world.name}
History:
${history.slice(-18).map((h) => `${h.speaker}: ${h.text}`).join('\n') || '(Just arriving! Set the scene vividly with rich dialogue and atmosphere.)'}
${prevUserActions.length > 0 ? `\nRecent player actions already taken (DO NOT repeat or closely paraphrase these in choices):\n${prevUserActions.map((a) => `- ${a}`).join('\n')}` : ''}
${shouldConclude ? 'Conclude this hangout memorably with a full multi-sentence reply, rich outcomeSummary, decimal affinityDelta (-3.0 to +3.0), reason, optional relationshipTag, humorDelta/humorReason, auraDelta/auraReason, short memory, and postCaption.' : userInput ? `${persona.displayName}: "${userInput}"\nReact directly with a full 4–7 sentence spoken reply, 2 narrative paragraphs, 3 fresh 18–30 word choices, and decimal affinityDelta (-2.2 to +2.2).` : 'Open the scene richly right as you meet up with 2 paragraphs of narration, a 4–7 sentence greeting from her, and 3 distinct 18–30 word starter choices (affinityDelta 0.0 to 0.4).'}`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 22_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            narration: { type: 'string' },
            reply: { type: 'string' },
            choices: { type: 'array', items: { type: 'string' } },
            mood: { type: 'string' },
            affinityDelta: { type: 'number' },
            reason: { type: 'string' },
            relationshipTag: { type: 'string' },
            memory: { type: 'string' },
            outcomeSummary: { type: 'string' },
            postCaption: { type: 'string' },
            humorDelta: { type: 'number' },
            humorReason: { type: 'string' },
            auraDelta: { type: 'number' },
            auraReason: { type: 'string' },
          },
          required: ['narration', 'reply', 'choices', 'mood', 'affinityDelta', 'reason'],
        },
      },
    });

    const data = extractJson<{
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
    }>(interaction.output_text, 'Could not parse activity scene.');

    const turnCap = shouldConclude ? 3.0 : 2.2;
    const rawTurnDelta = roundBond(
      Math.max(-turnCap, Math.min(turnCap, data.affinityDelta ?? (userInput ? 0.9 : 0.2)))
    );
    const aiActivityBoundary =
      !activityBoundaryEval.blocked
        ? detectAiBoundarySignal({
            charId: character.id,
            contextKind: 'activity',
            previousStrikes: Number(character.boundaryStrikes) || 0,
            aiReason: data.reason || data.outcomeSummary,
            aiMood: data.mood,
            aiAffinityDelta: rawTurnDelta,
          })
        : null;
    const effectiveActBoundary = activityBoundaryEval.blocked
      ? activityBoundaryEval
      : aiActivityBoundary || activityBoundaryEval;

    let finalReply = data.reply;
    let finalNarration = data.narration;
    if (effectiveActBoundary.blocked && effectiveActBoundary.fallbackReply) {
      if (doesReplyCompromiseBoundary(`${data.narration || ''} ${data.reply || ''}`)) {
        finalReply = effectiveActBoundary.fallbackReply;
        finalNarration = effectiveActBoundary.fallbackNarration || data.narration;
      }
    }
    const safeChoices = effectiveActBoundary.blocked
      ? effectiveActBoundary.severity === 'severe'
        ? []
        : [
            'Apologize sincerely right away, take a step back, and let her know you completely respect her boundaries.',
            'Drop the topic immediately, thank her honestly for telling you, and end the outing politely on respectful terms.',
          ]
      : (data.choices || []).slice(0, 3);

    res.json({
      narration: finalNarration,
      reply: finalReply,
      choices: safeChoices,
      mood: effectiveActBoundary.blocked ? 'Uncomfortable' : data.mood || 'Engaged',
      affinityDelta: effectiveActBoundary.blocked
        ? effectiveActBoundary.bondPenalty
        : rawTurnDelta,
      reason: effectiveActBoundary.blocked
        ? effectiveActBoundary.reason
        : data.reason?.trim().slice(0, 120) || undefined,
      relationshipTag: effectiveActBoundary.blocked
        ? undefined
        : data.relationshipTag?.trim().slice(0, 48) || undefined,
      memory: effectiveActBoundary.blocked
        ? `User crossed boundary during outing (${effectiveActBoundary.severity})`
        : data.memory?.trim() || undefined,
      outcomeSummary: effectiveActBoundary.blocked
        ? `${character.name} cut the outing short after an inappropriate boundary violation.`
        : data.outcomeSummary?.trim() || undefined,
      postCaption: effectiveActBoundary.blocked ? undefined : data.postCaption?.trim() || undefined,
      humorDelta: effectiveActBoundary.blocked
        ? 0
        : roundBond(Math.max(-1.5, Math.min(1.5, Number(data.humorDelta) || 0))),
      humorReason: !effectiveActBoundary.blocked
        ? data.humorReason?.trim().slice(0, 120) || undefined
        : undefined,
      auraDelta: effectiveActBoundary.blocked
        ? -1.2
        : roundBond(Math.max(-1.5, Math.min(1.5, Number(data.auraDelta) || 0))),
      auraReason: effectiveActBoundary.blocked
        ? 'Inappropriate boundary violation lowered standing.'
        : data.auraReason?.trim().slice(0, 120) || undefined,
      boundaryTriggered: effectiveActBoundary.blocked,
      boundarySeverity: effectiveActBoundary.severity,
      boundaryStrikes: effectiveActBoundary.nextStrikes,
      ...(() => {
        if (!effectiveActBoundary.blocked) return {};
        const detDelta = computeDeteriorationDelta({
          charId: character.id,
          severity: effectiveActBoundary.severity,
          strikes: effectiveActBoundary.nextStrikes,
          isProtected: effectiveActBoundary.isProtected,
        });
        const nextDet = clampMeter((Number(character.deterioration) || 0) + detDelta);
        const triggeredBlock = shouldCharacterBlock({
          charId: character.id,
          nextDeterioration: nextDet,
          severity: effectiveActBoundary.severity,
          strikes: effectiveActBoundary.nextStrikes,
        });
        return {
          deteriorationDelta: detDelta,
          blockedByCharacter: triggeredBlock || undefined,
          blockedByCharacterReason: triggeredBlock ? effectiveActBoundary.reason : undefined,
          blockMessage: triggeredBlock
            ? buildCharacterBlockMessage(character.id, effectiveActBoundary.reason)
            : undefined,
        };
      })(),
      dimensionPenalties: effectiveActBoundary.blocked
        ? effectiveActBoundary.dimensionPenalties
        : undefined,
      interactionType: effectiveActBoundary.blocked
        ? effectiveActBoundary.interactionType
        : rawTurnDelta < 0
          ? 'divided_attention'
          : effectiveVibe === 'training'
            ? 'training_guidance'
            : effectiveVibe === 'deep'
              ? 'deep_talk'
              : effectiveVibe === 'spicy' && !protectedChar
                ? 'romantic_moment'
                : 'shared_recreation',
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 8. Generate fresh lore-grounded Quick Scenarios for Events
app.post('/api/social/generate-scenarios', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { world, excludeTitles, candidateCharacters, count = 4 } = req.body as {
      world: { name: string; premise: string; tone: string };
      excludeTitles?: string[];
      candidateCharacters: CharacterBrief[];
      count?: number;
    };

    const desired = Math.max(1, Math.min(6, Number(count) || 4));
    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const loreContext = buildDynamicLorebookContext({
      mode: 'event',
      characterNames: candidateCharacters.map((c) => c.name),
      characterIds: candidateCharacters.map((c) => c.id),
      topicText: 'tracen campus festival dorm racecourse overseas shrine hot spring',
    });

    const systemInstruction = `You invent vivid, detailed, non-repetitive Umamusume: Pretty Derby interactive Quick Scenarios grounded in official Tracen Academy lore.
${loreContext}
Rules:
- Generate EXACTLY ${desired} distinct, memorable event hooks mixing tones (hype, chaos, wholesome, drama, spicy, slice).
- Use real Tracen spots & lore (Ritto/Miho dorms, hollow stump, cafeteria parfaits, Fleetfoot/Shuntaisai festivals, Lab 302, Longchamp/Meydan/Fuchu, Yukoma Hot Springs, Winning Live studios, Sasami/Beauty Anshinzawa, gym "Catastrophe" rack, etc.).
- Every "title" should be specific and intriguing (5–10 words), NEVER generic.
- Every "description" MUST be rich and dramatic (3–4 full sentences, 45–85 words): introduce the inciting twist or secret, weave in specific cast quirks/dynamics, set real stakes or urgency, and end with an engaging choice/hook question (e.g., "How will you proceed?").
- Assign 2 to 4 fitting castIds ONLY from the provided candidate character IDs.`;

    const prompt = `World: ${world.name} (${world.tone})
Avoid repeating these titles: ${(excludeTitles || []).slice(0, 20).join(' | ') || '(none)'}

Available cast IDs:
${candidateCharacters.map((c) => `- ${c.id} (${c.name}, ${c.dorm}): ${c.personality}`).join('\n')}

Generate ${desired} fresh, detailed multi-sentence Quick Scenarios.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 18_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            scenarios: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  tone: { type: 'string' },
                  suggestedCast: { type: 'array', items: { type: 'string' } },
                },
                required: ['title', 'description', 'tone', 'suggestedCast'],
              },
            },
          },
          required: ['scenarios'],
        },
      },
    });

    const data = extractJson<{
      scenarios: Array<{
        title: string;
        description: string;
        tone: string;
        suggestedCast: string[];
      }>;
    }>(interaction.output_text, 'Could not parse generated scenarios.');

    const allowedTones = new Set(['chaos', 'hype', 'wholesome', 'drama', 'slice', 'spicy']);
    const fallbackIds = candidateCharacters.slice(0, 3).map((c) => c.id);
    res.json({
      scenarios: (data.scenarios || []).slice(0, desired).map((s) => {
        const cleanCast = (s.suggestedCast || []).filter((id) => validSet.has(id)).slice(0, 4);
        return {
          title: (s.title || 'Tracen Surprise').slice(0, 95),
          description: (s.description || 'Something unexpected is brewing on campus.').slice(0, 620),
          tone: (allowedTones.has(s.tone) ? s.tone : 'slice') as
            | 'chaos'
            | 'hype'
            | 'wholesome'
            | 'drama'
            | 'slice'
            | 'spicy',
          suggestedCast: cleanCast.length >= 2 ? cleanCast : fallbackIds,
        };
      }),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 9. Multi-Uma Group Chat (2-5 characters bantering together with per-member decimal bond deltas!)
app.post('/api/social/group-chat', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { world, persona, groupName, members, messages, userMessage, imageUrl, imageUrls, replyTo } = req.body as {
      world: { name: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio?: string; description?: string; followers?: number };
      groupName: string;
      members: CharacterBrief[];
      messages: Array<{ sender: string; text: string }>;
      userMessage: string;
      imageUrl?: string;
      imageUrls?: string[];
      replyTo?: { messageId: string; senderId: string; senderLabel: string; preview: string };
    };

    const validSet = new Set(members.map((m) => m.id));
    const { gcAccountId, gcVerifiedCreator } = extractSessionToken(req)
      ? await withDbLock(() => {
          const acc = getAuthenticatedAccount(req);
          return {
            gcAccountId: acc?.id || '',
            gcVerifiedCreator: Boolean(
              isAuthoritativeCreator(acc) && isCanonicalCreatorPersonaHandle(persona?.handle)
            ),
          };
        })
      : { gcAccountId: '', gcVerifiedCreator: false };
    const gcImageParts = buildGeminiImageParts({
      requesterAccountId: gcAccountId,
      imageUrls,
      legacyImageUrl: imageUrl,
      maxCount: 4,
    });
    const gcAttachedCount = gcImageParts.length || (imageUrls?.length || (imageUrl ? 1 : 0));
    // Strict per-member knowledge boundary: never leak private persona details or creator knowledge across Umas!
    const allKnowPrivate = members.length > 0 && members.every((m) => m.knowsPrivateBio || (m.affinity ?? 0) >= 25);
    const loreContext = buildDynamicLorebookContext({
      mode: 'reply',
      characterNames: members.map((m) => m.name),
      characterIds: members.map((m) => m.id),
      topicText: `${groupName} ${userMessage} ${(messages || []).slice(-6).map((m) => m.text).join(' ')}`,
    });

    const gcUserTz = getRequestUserTimezone(req);
    const gcNow = new Date();
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: gcUserTz,
      now: gcNow,
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const gcTemporalGapDirective = buildTemporalContinuityDirective({
      messages: messages || [],
      now: gcNow,
      userTimezone: gcUserTz,
      isUserSender: (m) => m.sender === persona.displayName || m.sender === 'user',
    });

    const memberRules = members
      .map((m) => {
        const bp = getBondProfileForCharacter({
          id: m.id,
          personality: m.personality,
          statusLabel: m.statusLabel,
          mood: m.mood,
          affinity: m.affinity,
        });
        const stage = getBondStageInstruction({
          affinity: m.affinity,
          statusLabel: m.statusLabel,
          mood: m.mood,
        });
        const memNote = m.memories?.length
          ? ` | her private memories: [${m.memories.slice(-14).join('; ')}]`
          : '';
        const creatorNote =
          gcVerifiedCreator && m.knowsCreator
            ? ` | ${getCreatorKnownContextLine(m.id)}`
            : '';
        const bioNote =
          m.knowsPrivateBio || (m.affinity ?? 0) >= 25
            ? ' | knows user private details'
            : ' | does NOT know user private details yet';
        return `- ${m.id} (${m.name}): ${m.statusLabel || 'Online Strangers'} (${(m.affinity ?? 0).toFixed(1)}/100) | mood: ${m.mood || 'neutral'} | tier: ${bp.label} (${bp.gainRange} / ${bp.lossRange})${bioNote}${creatorNote}${memNote} | ${stage}`;
      })
      .join('\n');

    const groupMemberEvals = new Map(
      members.map((m) => [
        m.id,
        evaluateInteractionBoundaries({
          charId: m.id,
          text: userMessage || '',
          contextKind: 'dm',
          previousStrikes: m.boundaryStrikes,
        }),
      ])
    );
    const blockedGroupEvals = Array.from(groupMemberEvals.values()).filter((e) => e.blocked);
    const groupBlocked = blockedGroupEvals.length > 0;
    const groupDirective = groupBlocked
      ? `\n${blockedGroupEvals[0].responseDirective || ''}\n`
      : '';
    const systemInstruction = `You run a lively private UmaX GROUP CHAT called "${groupName}" (Status AI style) with ${members.map((m) => m.name).join(', ')} and ${persona.displayName} (@${persona.handle}).
${loreContext}

${clockContext}${gcTemporalGapDirective ? `\n\n${gcTemporalGapDirective}` : ''}${groupDirective}

Roster & Bond Status:
${formatCharacterRoster(members)}

Per-member bond calibration & STRICT KNOWLEDGE BOUNDARIES:
${memberRules}

Rules:
- Knowledge boundaries: a member ONLY knows her own memories and facts shared in this group chat—NEVER let one Uma automatically know secrets learned only by another Uma!
- "replies": Generate 3 to 5 punchy, natural texting bubbles across the group! Have 2 to ${Math.min(4, members.length)} distinct members jump in — reacting BOTH to ${persona.displayName} AND to each other's messages (teasing, arguing, laughing, agreeing, dorm inside jokes, roommate chemistry!). Use ONLY exact member IDs in "charId".
- PHYSICAL EXPRESSIONS: Do NOT automatically narrate ear/tail movements in ordinary group banter; use subtle physical cues only during meaningful emotional beats (and never invent ears/tails on human NPCs/staff).
- Custom nicknames: If a member has a custom chat nickname noted in the roster, stay aware of it naturally while keeping everyone's official identity distinct.
- "reactions": OPTIONAL array of selective emoji reactions ({ charId, emoji }) to ${persona.displayName}'s message (0 to 2 members max, ONLY when genuinely natural/funny/touching — omit for ordinary messages).
- NEVER output bracketed placeholders like "[Sending attachment: ...]"! If a member wants to send a real photo/pic/selfie, set "attachPhotoCharId" to her exact member ID.
- "updates": Return a realistic decimal bond shift ("affinityDelta" strictly -1.5 to +1.5) for EVERY member who reacted, plus a short 1–2 word "mood" and concise 1-line "reason". Hard/tsundere characters are harder to gain bond with unless softened!
- "moodSummary": short 1-line group vibe summary (e.g. "Chaos erupting over rooftop yakisoba plans").`;

    const groupReplyContext = replyTo?.preview
      ? `\n[DIRECT REPLY CONTEXT]: ${persona.displayName} is replying specifically to ${replyTo.senderLabel}'s message: "${replyTo.preview.slice(0, 220)}". Focus reactions on THAT specific message.\n`
      : '';

    const formattedGroupHistory = formatThreadHistoryForPrompt({
      messages: messages || [],
      currentInput: `${userMessage} ${replyTo?.preview || ''}`,
      speakerLabel: (m) => m.sender,
      recentLimit: 22,
      recallLimit: 6,
      now: gcNow,
      userTimezone: gcUserTz,
    });

    const prompt = `World: ${world.name} (${world.tone})
Group: "${groupName}"
User: ${formatPersonaLine(persona, allKnowPrivate)}

Group conversation history:
${formattedGroupHistory === '(first message)' ? '(group chat just opened!)' : formattedGroupHistory}
${groupReplyContext}
${persona.displayName}: "${userMessage}"
${gcAttachedCount > 0 ? `(User shared ${gcAttachedCount} real photo${gcAttachedCount === 1 ? '' : 's'}/meme in the group chat — react naturally to what you see!)` : ''}

Generate 3 to 5 natural group chat bubbles and per-member decimal bond updates.`;

    const interactionInput:
      | string
      | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> =
      gcImageParts.length > 0 ? [...gcImageParts, { type: 'text', text: prompt }] : prompt;

    const userAskedForPhoto =
      /\b(send (a |me a )?(pic|photo|selfie|image)|show me|selfie)\b/i.test(userMessage);

    const interaction = await callGeminiInteraction({
      input: interactionInput,
      system_instruction: systemInstruction,
      timeoutMs: 22_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            replies: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  charId: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['charId', 'text'],
              },
            },
            updates: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  charId: { type: 'string' },
                  affinityDelta: { type: 'number' },
                  mood: { type: 'string' },
                  reason: { type: 'string' },
                },
                required: ['charId', 'affinityDelta'],
              },
            },
            attachPhotoCharId: { type: 'string' },
            moodSummary: { type: 'string' },
            reactions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  charId: { type: 'string' },
                  emoji: { type: 'string' },
                },
                required: ['charId', 'emoji'],
              },
            },
          },
          required: ['replies', 'updates'],
        },
      },
    });

    const data = extractJson<{
      replies: Array<{ charId: string; text: string }>;
      updates: Array<{ charId: string; affinityDelta: number; mood?: string; reason?: string }>;
      attachPhotoCharId?: string;
      moodSummary?: string;
      reactions?: Array<{ charId: string; emoji: string }>;
    }>(interaction.output_text, 'Could not parse group chat reply.');

    const cleanReplies = (data.replies || [])
      .filter((r) => validSet.has(r.charId) && stripBracketAttachments(r.text))
      .map((r) => {
        const rawText = stripBracketAttachments(r.text);
        const me = groupMemberEvals.get(r.charId);
        if (me?.blocked && doesReplyCompromiseBoundary(rawText)) {
          return { charId: r.charId, text: me.fallbackReply || rawText };
        }
        return { charId: r.charId, text: rawText };
      })
      .slice(0, 6);

    const photoCharId =
      !groupBlocked &&
      (data.attachPhotoCharId && validSet.has(data.attachPhotoCharId)
        ? data.attachPhotoCharId
        : userAskedForPhoto
          ? cleanReplies[0]?.charId
          : undefined);
    const photoChar = photoCharId ? members.find((m) => m.id === photoCharId) : undefined;
    const attachedImg = photoChar
      ? await findSafePostImageFast(photoChar.name, userMessage, 3800)
      : null;

    let anyBoundaryTriggered = groupBlocked;
    let firstBoundarySeverity = blockedGroupEvals[0]?.severity;

    const cleanUpdates = (data.updates || [])
      .filter((u) => validSet.has(u.charId))
      .map((u) => {
        const clampedDelta = roundBond(Math.max(-1.5, Math.min(1.5, u.affinityDelta ?? 0)));
        const me = groupMemberEvals.get(u.charId);
        const memberObj = members.find((m) => m.id === u.charId);
        const aiSignal =
          !me?.blocked
            ? detectAiBoundarySignal({
                charId: u.charId,
                contextKind: 'dm',
                previousStrikes: memberObj?.boundaryStrikes,
                aiReason: u.reason,
                aiMood: u.mood,
                aiAffinityDelta: clampedDelta,
              })
            : null;
        const effectiveMe = me?.blocked ? me : aiSignal;
        if (effectiveMe?.blocked) {
          anyBoundaryTriggered = true;
          if (!firstBoundarySeverity) firstBoundarySeverity = effectiveMe.severity;
          const detDelta = computeDeteriorationDelta({
            charId: u.charId,
            severity: effectiveMe.severity,
            strikes: effectiveMe.nextStrikes,
            isProtected: effectiveMe.isProtected,
          });
          const nextDet = clampMeter((Number(memberObj?.deterioration) || 0) + detDelta);
          const triggeredBlock = shouldCharacterBlock({
            charId: u.charId,
            nextDeterioration: nextDet,
            severity: effectiveMe.severity,
            strikes: effectiveMe.nextStrikes,
          });
          return {
            charId: u.charId,
            affinityDelta: effectiveMe.bondPenalty,
            mood: 'Uncomfortable',
            reason: effectiveMe.reason || 'Crossed personal boundaries in group chat.',
            boundaryStrikes: effectiveMe.nextStrikes,
            deteriorationDelta: detDelta,
            blockedByCharacter: triggeredBlock || undefined,
            blockedByCharacterReason: triggeredBlock ? effectiveMe.reason : undefined,
            dimensionPenalties: effectiveMe.dimensionPenalties,
            interactionType: effectiveMe.interactionType,
          };
        }
        return {
          charId: u.charId,
          affinityDelta: clampedDelta,
          mood: u.mood?.trim().slice(0, 32) || undefined,
          reason: u.reason?.trim().slice(0, 100) || undefined,
          interactionType: classifySafeDmInteraction(userMessage, u.charId, clampedDelta),
        };
      });

    const cleanReactions = anyBoundaryTriggered
      ? []
      : (data.reactions || [])
          .map((r) => ({ charId: r.charId, emoji: sanitizeEmojiReaction(r.emoji) }))
          .filter((r): r is { charId: string; emoji: string } => Boolean(validSet.has(r.charId) && r.emoji))
          .slice(0, 2);

    res.json({
      replies: cleanReplies,
      updates: cleanUpdates,
      moodSummary: anyBoundaryTriggered
        ? 'Members drew firm boundaries after an inappropriate message.'
        : data.moodSummary?.trim().slice(0, 110) || undefined,
      reactions: cleanReactions.length > 0 ? cleanReactions : undefined,
      ...(anyBoundaryTriggered
        ? {
            boundaryTriggered: true,
            boundarySeverity: firstBoundarySeverity || 'mild',
          }
        : {}),
      attachment:
        attachedImg && photoCharId
          ? {
              charId: photoCharId,
              imageUrl: attachedImg.url,
              imageCredit: attachedImg.credit,
              imageSourceUrl: attachedImg.sourceUrl,
            }
          : undefined,
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 10. Generate a fresh Uma Story (with optional real verified Safebooru fanart + starter comments + currentlyFeeling!)
app.post('/api/social/generate-story', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { world, persona, author, otherCharacters, recentPosts, preferImage } = req.body as {
      world: { name: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      author: CharacterBrief;
      otherCharacters: CharacterBrief[];
      recentPosts?: Array<{ authorName: string; content: string }>;
      preferImage?: boolean;
    };

    const validSet = new Set([author.id, ...otherCharacters.map((c) => c.id)]);
    const storyFollowerMap = new Map(
      [author, ...otherCharacters].map((c) => [c.id, c.followers ?? getCharacterFollowers(c.id)])
    );
    // Fetch Safebooru photo + scene tags FIRST so the Story headline/caption genuinely match what's visible in the photo!
    const shouldFetchImage = preferImage !== false && Math.random() < 0.78;
    const safeImg = shouldFetchImage
      ? await findSafePostImageFast(author.name, world.activeEvent || '', 3400)
      : null;

    const loreContext = buildDynamicLorebookContext({
      mode: 'reply',
      characterNames: [author.name, ...otherCharacters.map((c) => c.name)],
      characterIds: [author.id, ...otherCharacters.map((c) => c.id)],
      topicText: `${world.activeEvent || ''} ${(recentPosts || []).slice(0, 3).map((p) => p.content).join(' ')}`,
    });

    const isClose =
      (author.affinity ?? 0) >= 12 ||
      Boolean(author.following && author.followsUser) ||
      /friend|bestie|crush|lover|spicy|rival|mentor|mentee/.test((author.statusLabel || '').toLowerCase());
    const systemInstruction = `You write authentic Instagram / Status AI–style Stories for ${author.name} (@${author.handle}) at Tracen Academy.
${loreContext}
Character: ${author.name} (${author.personality}, voice: ${author.voiceStyle}).
Relation to ${persona.displayName} (@${persona.handle}): ${author.statusLabel || 'Online Strangers'} (${(author.affinity ?? 0).toFixed(1)}/100, mood: ${author.mood || 'neutral'}).
Rules:
- "headline": punchy short story text (3 to 8 words, natural casual voice, lowercase allowed).
- "caption": 1–2 sentences shown inside the story Comments sheet explaining what happened.
- ${
      safeImg?.sceneHint
        ? `PHOTO COHERENCE (CRITICAL): The attached photo visibly contains: ${safeImg.sceneHint}. Write "headline" and "caption" so they naturally fit what she is wearing/doing in that photo (e.g., dress/formal -> dressing up; car -> posing by a car; cafe/food -> the snack). NEVER print bracketed tag lists, booru tags, or metadata words like [blush, dress, hat, smile] verbatim!`
        : 'Keep the story grounded in her daily life at Tracen Academy.'
    }
- "currentlyFeeling": ${
      isClose
        ? `1–2 candid inner-monologue sentences reflecting her current mood about recent events or her bond with ${persona.displayName}.`
        : `1–2 candid inner-monologue sentences strictly about HER OWN life (training, roommates, snacks, upcoming races, dorm chaos, or fans). She does NOT know ${persona.displayName} well yet — DO NOT mention ${persona.displayName} or wonder if they will notice!`
    }
- "gradientFrom" / "gradientTo": two tasteful hex colors matching ${author.name}'s aesthetic (dark readable bottom).
- "comments": 2 to 3 lively comments reacting to her story (mix of other candidate Umas by exact ID + 1 fan NPC with isNpc: true).`;

    const prompt = `World: ${world.name} (${world.tone})
${safeImg?.sceneHint ? `Attached photo visual details: ${safeImg.sceneHint}` : ''}
Recent timeline: ${(recentPosts || []).slice(0, 3).map((p) => `${p.authorName}: ${p.content}`).join(' | ') || '(quiet morning)'}
Other Umas who can comment: ${otherCharacters.map((c) => `${c.id} (${c.name} @${c.handle})`).join(', ')}

Generate 1 fresh Story for ${author.name}.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 18_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            caption: { type: 'string' },
            currentlyFeeling: { type: 'string' },
            gradientFrom: { type: 'string' },
            gradientTo: { type: 'string' },
            comments: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  likes: { type: 'integer' },
                },
                required: ['authorId', 'content', 'likes'],
              },
            },
          },
          required: ['headline', 'caption', 'currentlyFeeling', 'gradientFrom', 'gradientTo', 'comments'],
        },
      },
    });

    const data = extractJson<{
      headline: string;
      caption: string;
      currentlyFeeling?: string;
      gradientFrom?: string;
      gradientTo?: string;
      comments?: RawReply[];
    }>(interaction.output_text, 'Could not parse generated story.');

    const cleanHex = (val: string | undefined, fallback: string) =>
      val && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback;

    res.json({
      headline: resolveMentionHandles((data.headline || 'long day at tracen').slice(0, 80)),
      caption: resolveMentionHandles((data.caption || 'Just felt like sharing a quick moment today.').slice(0, 220)),
      currentlyFeeling: stripImageMetadataTags(data.currentlyFeeling || '').slice(0, 220) || undefined,
      gradientFrom: cleanHex(data.gradientFrom, '#3B82F6'),
      gradientTo: cleanHex(data.gradientTo, '#111827'),
      imageUrl: safeImg?.url,
      imageCredit: safeImg?.credit,
      imageSourceUrl: safeImg?.sourceUrl,
      comments: (data.comments || [])
        .map((r) =>
          normalizeReply(r, validSet, 1.5, {
            isStory: true,
            followerMap: storyFollowerMap,
            userCommentLikes: 120,
          })
        )
        .filter((r): r is NonNullable<typeof r> => Boolean(r) && (r!.authorId === 'npc' || r!.authorId !== author.id))
        .slice(0, 4),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 11. Reply / comment on a Story (zero energy, supports text + attached image!)
app.post('/api/social/story-comment', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      world,
      persona,
      storyAuthor,
      storyHeadline,
      storyCaption,
      existingComments,
      userComment,
      imageUrl,
      candidateCharacters,
    } = req.body as {
      world: { name: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      storyAuthor?: CharacterBrief;
      storyHeadline: string;
      storyCaption: string;
      existingComments: Array<{ authorName: string; content: string }>;
      userComment: string;
      imageUrl?: string;
      candidateCharacters: CharacterBrief[];
    };

    const validSet = new Set([
      ...(storyAuthor ? [storyAuthor.id] : []),
      ...candidateCharacters.map((c) => c.id),
    ]);
    const loreContext = buildDynamicLorebookContext({
      mode: 'reply',
      characterNames: [
        ...(storyAuthor ? [storyAuthor.name] : []),
        ...candidateCharacters.map((c) => c.name),
      ],
      characterIds: Array.from(validSet),
      topicText: `${storyHeadline} ${storyCaption} ${userComment}`,
    });

    const storyOwnerEval = storyAuthor
      ? evaluateInteractionBoundaries({
          charId: storyAuthor.id,
          text: userComment || '',
          contextKind: 'dm',
          previousStrikes: storyAuthor.boundaryStrikes,
        })
      : null;
    const storyBlocked = Boolean(storyOwnerEval?.blocked);
    const storyDirective = storyBlocked && storyOwnerEval?.responseDirective
      ? `\n${storyOwnerEval.responseDirective}\n`
      : '';
    const systemInstruction = `You run live comments on a Status AI–style Umamusume Story (ZERO energy limits!).
${loreContext}${storyDirective}
Rules:
- Generate 2 to 4 lively replies! Always include the story owner (${storyAuthor?.name || 'an Uma'}) reacting personally to ${persona.displayName}, plus 1 other Uma or fan NPC.
- Return decimal "affinityDelta" (-1.5 to +1.5) + short "reason" for each reacting Uma, plus optional "currentlyFeeling" (1–2 inner monologue sentences) for the story owner.
- Calculate "followerDelta" (-100 to +600) + short "followerReason", "humorDelta" (-1.5 to +1.5) + "humorReason", "auraDelta" (-1.5 to +1.5) + "auraReason", and realistic "userCommentLikes" scaled to ${persona.displayName}'s follower count.`;

    const prompt = `World: ${world.name} (${world.tone})
Story by ${storyAuthor?.name || persona.displayName}: "${storyHeadline}" — ${storyCaption}
Previous comments:
${existingComments.slice(-6).map((c) => `- ${c.authorName}: ${c.content}`).join('\n') || '(none)'}
User ${formatPersonaLine(
      persona,
      Boolean(storyAuthor && (storyAuthor.knowsPrivateBio || (storyAuthor.affinity ?? 0) >= 25))
    )} commented: "${userComment}"
${imageUrl ? '(User attached a photo/meme in their story comment — react naturally to it!)' : ''}

Candidate Umas:
${formatCharacterRoster(candidateCharacters)}`;

    let interactionInput:
      | string
      | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> = prompt;
    if (imageUrl && imageUrl.startsWith('data:image/')) {
      const match = imageUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
      if (match) {
        interactionInput = [
          { type: 'image', mime_type: match[1], data: match[2] },
          { type: 'text', text: prompt },
        ];
      }
    }

    const interaction = await callGeminiInteraction({
      input: interactionInput,
      system_instruction: systemInstruction,
      timeoutMs: 18_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            currentlyFeeling: { type: 'string' },
            userCommentLikes: { type: 'integer' },
            followerDelta: { type: 'integer' },
            followerReason: { type: 'string' },
            humorDelta: { type: 'number' },
            humorReason: { type: 'string' },
            auraDelta: { type: 'number' },
            auraReason: { type: 'string' },
            replies: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  authorId: { type: 'string' },
                  isNpc: { type: 'boolean' },
                  npcName: { type: 'string' },
                  npcHandle: { type: 'string' },
                  content: { type: 'string' },
                  likes: { type: 'integer' },
                  affinityDelta: { type: 'number' },
                  reason: { type: 'string' },
                  mood: { type: 'string' },
                  relationshipTag: { type: 'string' },
                },
                required: ['authorId', 'content', 'likes'],
              },
            },
          },
          required: ['replies'],
        },
      },
    });

    const data = extractJson<{
      currentlyFeeling?: string;
      userCommentLikes?: number;
      followerDelta?: number;
      followerReason?: string;
      humorDelta?: number;
      humorReason?: string;
      auraDelta?: number;
      auraReason?: string;
      replies: RawReply[];
    }>(interaction.output_text, 'Could not parse story comments.');

    const scFollowerMap = new Map(
      [...(storyAuthor ? [storyAuthor] : []), ...candidateCharacters].map((c) => [
        c.id,
        c.followers ?? getCharacterFollowers(c.id),
      ])
    );
    const pPersona = persona as { followers?: number; aura?: number; humor?: number };
    const rawReplies = data.replies || [];
    const hasAuthorReply = Boolean(
      storyAuthor && rawReplies.some((r) => !r.isNpc && r.authorId === storyAuthor.id)
    );
    const umaReplyCount = rawReplies.filter((r) => !r.isNpc && r.authorId !== 'npc' && validSet.has(r.authorId)).length;
    const finalUserLikes = computePlayerStoryCommentLikes({
      playerFollowers: pPersona.followers ?? 10_000,
      aura: pPersona.aura ?? 50,
      humor: pPersona.humor ?? 50,
      hasAuthorReply,
      umaReplyCount,
      parentStoryAuthorFollowers: storyAuthor
        ? storyAuthor.followers ?? getCharacterFollowers(storyAuthor.id)
        : 0,
    });
    const safeStoryReplies = rawReplies
      .map((r) =>
        normalizeReply(r, validSet, 1.5, {
          isStory: true,
          followerMap: scFollowerMap,
          userCommentLikes: finalUserLikes,
        })
      )
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map((r) => {
        if (!storyBlocked || r.authorId === 'npc') return r;
        const se = evaluateInteractionBoundaries({
          charId: r.authorId,
          text: userComment || '',
          contextKind: 'dm',
          previousStrikes: candidateCharacters.find((c) => c.id === r.authorId)?.boundaryStrikes,
        });
        return {
          ...r,
          content: doesReplyCompromiseBoundary(r.content) ? se.fallbackReply || r.content : r.content,
          affinityDelta: Math.min(r.affinityDelta ?? 0, se.bondPenalty || -5),
          reason: se.reason || 'Crossed personal boundaries in story comment.',
        };
      })
      .slice(0, 4);
    res.json({
      currentlyFeeling: data.currentlyFeeling?.trim().slice(0, 220) || undefined,
      userCommentLikes: storyBlocked ? Math.min(8, finalUserLikes) : finalUserLikes,
      followerDelta: storyBlocked
        ? -40
        : typeof data.followerDelta === 'number'
          ? Math.max(-120, Math.min(800, Math.round(data.followerDelta)))
          : 0,
      followerReason: storyBlocked
        ? 'Your comment crossed personal boundaries.'
        : data.followerReason?.trim().slice(0, 120) || undefined,
      humorDelta: roundBond(Math.max(-1.5, Math.min(1.5, Number(data.humorDelta) || 0))),
      humorReason: data.humorReason?.trim().slice(0, 120) || undefined,
      auraDelta: storyBlocked
        ? -1.5
        : roundBond(Math.max(-1.5, Math.min(1.5, Number(data.auraDelta) || 0))),
      auraReason: storyBlocked
        ? 'Inappropriate story comment lowered your standing.'
        : data.auraReason?.trim().slice(0, 120) || undefined,
      replies: safeStoryReplies,
      ...(storyBlocked && storyOwnerEval
        ? {
            boundaryTriggered: true,
            boundarySeverity: storyOwnerEval.severity,
            boundaryStrikes: storyOwnerEval.nextStrikes,
            dimensionPenalties: storyOwnerEval.dimensionPenalties,
            interactionType: storyOwnerEval.interactionType,
          }
        : {}),
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 12. Proactive Autonomous DM (Uma texts the user first, shares pics, OR invites to a Plan!)
app.post('/api/social/proactive-dm', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { world, persona, character, messages, recentTimeline, reason, allowPlanInvite, upcomingPlans } = req.body as {
      world: { name: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string; description?: string };
      character: CharacterBrief;
      messages: Array<{ sender: string; text: string; createdAt?: string }>;
      recentTimeline?: Array<{ authorName: string; content: string }>;
      reason?: string;
      allowPlanInvite?: boolean;
      upcomingPlans?: UpcomingPlanRef[];
    };

    if (character?.blockedByCharacter || character?.blockedByUser) {
      return res.json({ skipped: true, replies: [], reason: 'Contact is currently blocked.' });
    }

    const allowPrivateBio = Boolean(character.knowsPrivateBio || (character.affinity ?? 0) >= 25);
    const canPropose = Boolean(allowPlanInvite);
    const speechQuirk = getSpeechQuirkForCharacter(character.id);
    const bp = getBondProfileForCharacter({
      id: character.id,
      personality: character.personality,
      statusLabel: character.statusLabel,
      mood: character.mood,
      affinity: character.affinity,
    });
    const stage = getBondStageInstruction({
      affinity: character.affinity,
      statusLabel: character.statusLabel,
      mood: character.mood,
    });

    const proUserTz = getRequestUserTimezone(req);
    const proNow = new Date();
    const clockContext = buildSimulationCalendarPromptContext({
      simClock: getRequestSimClock(req),
      userTimezone: proUserTz,
      now: proNow,
      recordedRaceResultsSummary: getRequestRaceResultsSummary(req),
    });
    const proTemporalGapDirective = buildTemporalContinuityDirective({
      messages: messages || [],
      now: proNow,
      userTimezone: proUserTz,
    });
    const upcomingPlansContext = formatUpcomingPlansContext(upcomingPlans);

    const proactiveAuthCreator = extractSessionToken(req)
      ? await withDbLock(() => {
          const acc = getAuthenticatedAccount(req);
          return Boolean(isAuthoritativeCreator(acc) && isCanonicalCreatorPersonaHandle(persona?.handle));
        })
      : false;
    const proactiveCreatorNote =
      proactiveAuthCreator && character.knowsCreator
        ? `\n${getCreatorKnownContextLine(character.id)}\n`
        : '';

    const formattedProactiveHistory = formatThreadHistoryForPrompt({
      messages: messages || [],
      currentInput: reason || '',
      speakerLabel: (m) => (m.sender === 'user' ? persona.displayName : character.name),
      recentLimit: 20,
      recallLimit: 6,
      now: proNow,
      userTimezone: proUserTz,
    });
    const hasOngoingConversation = (messages || []).length > 0;

    const systemInstruction = `You are ${character.name} (@${character.handle}) texting ${persona.displayName} (@${persona.handle}) FIRST on your own initiative!
${clockContext}${proTemporalGapDirective ? `\n\n${proTemporalGapDirective}` : ''}
${upcomingPlansContext}
${speechQuirk ? `Speech quirk: ${speechQuirk}` : ''}
Personality: ${character.personality}. Voice: ${character.voiceStyle}.
Relation: ${character.statusLabel || 'Mutuals'} (${(character.affinity ?? 0).toFixed(1)}/100) | mood: ${character.mood || 'neutral'} | tier: ${bp.label} | ${stage}
${character.memories?.length ? `Established Memories:\n${character.memories.slice(-24).map((m) => `* ${m}`).join('\n')}` : ''}${proactiveCreatorNote}
User: ${formatPersonaLine(persona, allowPrivateBio)}
Rules:
- Read the DM history and memories carefully BEFORE replying. ${
      hasOngoingConversation
        ? 'If you were recently talking about something specific or an unfinished topic, naturally build on or follow up on THAT conversation instead of abruptly switching subjects out of nowhere or repeating an awkward cold greeting.'
        : 'Since you have not DMed directly yet, send a natural first check-in referencing campus or a recent timeline moment.'
    }
- Send 1 to 2 short, natural CASUAL texting bubbles matching how ${character.name} actually texts.
- Do NOT pressure them, repeat lines you already sent recently, or spam hangout invitations! ${
      canPropose
        ? 'You may OPTIONALLY set "proposeActivity": true ONLY if a casual hangout fits naturally right now, with a fresh creative "activityTitle", "activityLocation", and "activityVibe" (chill | training | fun | spicy | deep | rivalry).'
        : 'Keep this purely normal conversation! Set "proposeActivity": false and DO NOT invite them to a hangout/plan.'
    }
- NEVER output bracketed placeholder text like "[Sending attachment: ...]". Set "sendPhoto": true only occasionally when sharing a pic feels natural!
- Match ${character.name}'s exact voice quirks and relationship vibe!
- Also return "mood", short "moodDetail", and "currentlyFeeling" (1–2 inner monologue sentences).`;

    const prompt = `World: ${world.name} (${world.tone})
Context trigger: ${reason || 'Checking in spontaneously after a quiet pause'}
DM history (stay grounded in this context!):
${formattedProactiveHistory === '(first message)' ? '(no prior messages yet — mutuals!)' : formattedProactiveHistory}
Recent timeline:
${(recentTimeline || []).slice(0, 3).map((p) => `- ${p.authorName}: ${p.content}`).join('\n') || '(quiet)'}

Send 1 to 2 natural, context-aware DM bubbles from ${character.name} that respect the conversation history and memories above.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      timeoutMs: 14_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            replies: { type: 'array', items: { type: 'string' } },
            mood: { type: 'string' },
            moodDetail: { type: 'string' },
            currentlyFeeling: { type: 'string' },
            sendPhoto: { type: 'boolean' },
            proposeActivity: { type: 'boolean' },
            activityTitle: { type: 'string' },
            activityLocation: { type: 'string' },
            activityVibe: { type: 'string' },
          },
          required: ['replies', 'mood'],
        },
      },
    });

    const data = extractJson<{
      replies?: string[];
      mood?: string;
      moodDetail?: string;
      currentlyFeeling?: string;
      sendPhoto?: boolean;
      proposeActivity?: boolean;
      activityTitle?: string;
      activityLocation?: string;
      activityVibe?: string;
    }>(interaction.output_text, 'Could not parse proactive DM.');

    const protectedChar = isProtectedCharacter(character.id);
    const clean = (data.replies || [])
      .map((s) => stripBracketAttachments(String(s || '')))
      .filter(Boolean)
      .filter((s) => !doesReplyCompromiseBoundary(s))
      .slice(0, 2);
    const attachedImg = data.sendPhoto
      ? await findSafePostImageFast(character.name, '', 3600)
      : null;
    const allowedVibes = new Set(
      protectedChar
        ? ['chill', 'training', 'fun', 'deep', 'rivalry']
        : ['chill', 'training', 'fun', 'spicy', 'deep', 'rivalry']
    );
    const proposedTitleEval = data.activityTitle
      ? evaluateInteractionBoundaries({
          charId: character.id,
          text: `${data.activityTitle} ${data.activityLocation || ''}`,
          contextKind: 'activity',
          previousStrikes: character.boundaryStrikes,
        })
      : null;
    const suggestedActivity =
      canPropose && data.proposeActivity && data.activityTitle && !proposedTitleEval?.blocked
        ? {
            title: data.activityTitle.slice(0, 60),
            location: (data.activityLocation || 'Tracen Campus').slice(0, 50),
            vibe: (allowedVibes.has(data.activityVibe || '')
              ? data.activityVibe
              : 'chill') as 'chill' | 'training' | 'fun' | 'spicy' | 'deep' | 'rivalry',
          }
        : undefined;

    res.json({
      replies: clean.length > 0 ? clean : [`Hey ${persona.displayName}, what are you up to right now?`],
      mood: data.mood?.trim().slice(0, 32) || 'Curious',
      moodDetail: data.moodDetail?.trim().slice(0, 120) || 'Decided to text you out of the blue.',
      currentlyFeeling: data.currentlyFeeling?.trim().slice(0, 220) || undefined,
      suggestedActivity,
      imageUrl: attachedImg?.url,
      imageCredit: attachedImg?.credit,
      imageSourceUrl: attachedImg?.sourceUrl,
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 8. Personalized character-specific DM reaction after Trainer activities, Plans,
// shrine/crane/lottery/Hot Spring Ticket, infirmary, recruitment, or Race Day.
app.post('/api/social/trainer-event-dm', async (req: Request, res: Response) => {
  const {
    persona,
    character,
    eventKind,
    eventSummary,
    context,
    isTrainee,
    reputation,
  } = (req.body || {}) as {
    persona?: { displayName?: string; role?: string };
    character?: CharacterBrief;
    eventKind?: TrainerEventKind;
    eventSummary?: string;
    context?: Record<string, string | number | undefined>;
    isTrainee?: boolean;
    reputation?: number;
  };

  if (!character?.id || !eventKind) {
    return res.status(400).json({ error: 'character and eventKind are required.' });
  }

  if (character.blockedByCharacter || character.blockedByUser) {
    return res.json({ reply: '', skipped: true, reason: 'Contact is currently blocked.' });
  }

  const eventCountry = typeof context?.country === 'string' ? context.country.trim() : undefined;
  const eventRacetrack = typeof context?.racetrack === 'string' ? context.racetrack.trim() : undefined;

  const safeFallback = buildCharacterEventDmFallback(character.id, eventKind, {
    statLabel: typeof context?.statLabel === 'string' ? context.statLabel : undefined,
    raceName: typeof context?.raceName === 'string' ? context.raceName : undefined,
    finishPosition: typeof context?.finishPosition === 'number' ? context.finishPosition : undefined,
    prizeName: typeof context?.prizeName === 'string' ? context.prizeName : undefined,
    activityLabel: typeof context?.activityLabel === 'string' ? context.activityLabel : undefined,
    fortuneLabel: typeof context?.fortuneLabel === 'string' ? context.fortuneLabel : undefined,
    pitchStyle: typeof context?.pitchStyle === 'string' ? context.pitchStyle : undefined,
    reason: typeof context?.reason === 'string' ? context.reason : undefined,
    planTitle: typeof context?.planTitle === 'string' ? context.planTitle : undefined,
    country: eventCountry,
    racetrack: eventRacetrack,
  });

  if (!process.env.GEMINI_API_KEY) {
    return res.json({ reply: safeFallback, usedFallback: true });
  }

  // Centralized boundary safeguard on trainer event summaries
  const protectedChar = isProtectedCharacter(character.id);
  const eventBoundaryEval = evaluateInteractionBoundaries({
    charId: character.id,
    text: String(eventSummary || ''),
    contextKind: 'event',
    previousStrikes: Number(character.boundaryStrikes) || 0,
  });
  if (eventBoundaryEval.blocked && eventBoundaryEval.fallbackReply) {
    return res.json({
      reply: eventBoundaryEval.fallbackReply,
      mood: 'Uncomfortable',
      usedFallback: true,
      boundaryTriggered: true,
      boundarySeverity: eventBoundaryEval.severity,
      boundaryStrikes: eventBoundaryEval.nextStrikes,
      dimensionPenalties: eventBoundaryEval.dimensionPenalties,
    });
  }

  try {
    const loreContext = buildDynamicLorebookContext({
      mode: 'trainer',
      characterNames: [character.name],
      characterIds: [character.id],
      topicText: `${eventKind} ${eventSummary || ''}`,
    });
    const speechQuirk = getSpeechQuirkForCharacter(character.id);
    const trainerDmAuthCreator = extractSessionToken(req)
      ? await withDbLock(() => {
          const acc = getAuthenticatedAccount(req);
          return Boolean(
            isAuthoritativeCreator(acc) &&
              isCanonicalCreatorPersonaHandle((persona as { handle?: string })?.handle)
          );
        })
      : false;
    const trainerCreatorNote =
      trainerDmAuthCreator && character.knowsCreator
        ? `\n${getCreatorKnownContextLine(character.id)}\n`
        : '';
    const destinationLockRule = eventCountry
      ? `\n- DESTINATION LOCK: This event is taking place strictly in ${eventCountry}${eventRacetrack ? ` (${eventRacetrack})` : ''}. Speak ONLY about ${eventCountry}${eventRacetrack ? ` and ${eventRacetrack}` : ''}; NEVER mention England, UK, Ascot, France, or any other country.`
      : '';
    const systemInstruction = `You are ${character.name} (@${character.handle}) sending a short, genuinely personal follow-up DM inside UmaX right after a shared event.
${loreContext}
Personality: ${character.personality}
Voice: ${character.voiceStyle}
${speechQuirk ? `Speech quirk: ${speechQuirk}` : ''}
Relationship: ${character.statusLabel || 'Acquaintances'} (Bond ${(character.affinity ?? 0).toFixed(1)}/100)${isTrainee ? ' · Official Trainer & Trainee' : ''}${typeof reputation === 'number' ? ` · Trainer Rep ${Math.round(reputation)}/100` : ''}
${character.memories?.length ? `Established Memories: ${character.memories.slice(-12).join(' | ')}` : ''}${trainerCreatorNote}
User: ${persona?.displayName || 'Trainer'} (${persona?.role || 'Tracen Trainer'})
Rules:
- Stay strictly in character — distinct voice, never generic template phrasing.
- Do NOT mention male partner terms ("boyfriend"/"husband"); all Umamusume are female.
${protectedChar ? `- PROTECTED CHARACTER SAFEGUARD: Keep replies strictly wholesome, friendly, and non-romantic/non-sexual.\n` : ''}- Do NOT force ears/tail mentions unless genuinely earned by a big emotional peak.
- Write 1–3 concise, expressive texting sentences directly reacting to the exact event.${destinationLockRule}`;

    const interaction = await callGeminiInteraction({
      input: `Event kind: ${eventKind}${eventCountry ? ` · Country: ${eventCountry}` : ''}${eventRacetrack ? ` · Racetrack: ${eventRacetrack}` : ''}\nWhat just happened: ${String(eventSummary || '').slice(0, 400)}\nSend your natural, personal follow-up DM right now.`,
      system_instruction: systemInstruction,
      timeoutMs: 10_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            mood: { type: 'string' },
          },
          required: ['reply'],
        },
      },
    });
    const data = extractJson<{ reply?: string; mood?: string }>(interaction.output_text, 'Failed to parse trainer event DM');
    let reply = (data.reply || '').trim();
    if (reply && eventCountry) {
      const leakedUk =
        eventCountry !== 'United Kingdom' &&
        /\b(England|United Kingdom|British|Royal Ascot|Ascot|Knavesmire|Newmarket|Epsom|York)\b/i.test(reply);
      const leakedFrance =
        eventCountry !== 'France' &&
        /\b(France|French|Paris|Longchamp|Chantilly|Deauville|Saint-Cloud|Prix de l'Arc)\b/i.test(reply);
      if (leakedUk || leakedFrance) {
        reply = '';
      }
    }
    return res.json({
      reply: reply || safeFallback,
      mood: data.mood?.trim().slice(0, 32) || undefined,
      usedFallback: !reply,
    });
  } catch {
    return res.json({ reply: safeFallback, usedFallback: true });
  }
});

// 8b. Editable AI-assisted recruitment pitch tailored to the target Uma's canon standards
app.post('/api/trainer/generate-pitch', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyMutationOrigin(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  const body = (req.body || {}) as {
    charId?: string;
    pitchStyle?: PitchStyle;
    bond?: number;
    reputation?: number;
    trainerName?: string;
    existingTraineeNames?: string[];
  };
  const charId = String(body.charId || '').trim();
  const char = CHARACTER_BY_ID[charId];
  const profile = getTraineeProfile(charId);
  if (!char || !profile) {
    return res.status(404).json({ error: 'Recruitable character not found.' });
  }
  const validStyles: PitchStyle[] = ['sincere', 'ambitious', 'analytical', 'gentle', 'bold'];
  const pitchStyle: PitchStyle = validStyles.includes(body.pitchStyle as PitchStyle)
    ? (body.pitchStyle as PitchStyle)
    : profile.preferredPitchStyle;
  const bond = Math.max(0, Math.min(100, Number(body.bond) || 0));
  const reputation = Math.max(0, Math.min(100, Number(body.reputation) || 0));
  const trainerName = String(body.trainerName || 'Trainer').trim().slice(0, 48) || 'Trainer';
  const rosterNames = Array.isArray(body.existingTraineeNames)
    ? body.existingTraineeNames.map((n) => String(n || '').trim().slice(0, 40)).filter(Boolean).slice(0, 8)
    : [];

  const styleLines: Record<PitchStyle, string> = {
    sincere: `I want to build a training plan around who you truly are, ${char.name}, not force you into someone else's mold. I'll show up every single morning, listen to how your legs actually feel, and earn your trust step by step.`,
    ambitious: `${char.name}, I'm aiming for the very top of the Twinkle Series with you — not just participating, but setting a standard the whole paddock remembers. Let's sharpen every stride toward a G1 crown together.`,
    analytical: `Looking closely at your stride profile and preferred distance, I've mapped out a balanced pacing and stamina progression tailored specifically to your strengths. With structured split work and smart recovery, we can peak cleanly for your target fixtures.`,
    gentle: `No rush and no pressure to be perfect on day one, ${char.name}. I'd be honored to walk beside you at your own pace, celebrate the small breakthroughs, and help make every race feel meaningful.`,
    bold: `You have the kind of presence that turns heads the moment the gate opens, ${char.name}. Trust me with your reins, and let's prove to everyone at Tracen Academy what we can accomplish side by side.`,
  };
  const rosterHint = rosterNames.length > 0 ? ` Working alongside ${rosterNames[0]} has shown me how much tailored care matters.` : '';
  const fallbackPitch = `${styleLines[pitchStyle]}${rosterHint} — ${trainerName}`;

  const pitchId = `pitch-${char.id}-${Date.now().toString(36)}`;
  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      pitchId,
      charId: char.id,
      charName: char.name,
      pitch: fallbackPitch,
      pitchStyle,
      usedFallback: true,
    });
  }

  const protectedChar = isProtectedCharacter(char.id);
  try {
    const interaction = await callGeminiInteraction({
      input: `Target Uma: ${char.name}
Personality: ${char.personality}
Recruitment expectation: ${profile.recruitmentExpectation}
Preferred pitch style: ${profile.preferredPitchStyle}
Requested pitch style: ${pitchStyle}
Current Bond: ${bond.toFixed(1)}/100 | Trainer Reputation: ${Math.round(reputation)}/100
Trainer name: ${trainerName}
Existing roster: ${rosterNames.length > 0 ? rosterNames.join(', ') : 'None yet (first trainee)'}
Write a thoughtful, natural 2–3 sentence recruitment pitch from the Trainer directly to ${char.name}.`,
      system_instruction: `You write authentic, respectful Trainer recruitment pitches inside Tracen Academy (Umamusume: Pretty Derby).
Rules:
- First-person voice from the Trainer addressing ${char.name} directly.
- Speak specifically to her canon racing outlook (${profile.trainerShouldDemonstrate}) and requested style (${pitchStyle}).
- Do NOT sound generic, desperate, or robotic. Do NOT mention numeric stats, percentages, or game mechanics.
${protectedChar ? '- PROTECTED CHARACTER SAFEGUARD: Keep the tone strictly wholesome, respectful, and focused on mentorship and racing.' : ''}
- Output JSON with a single "pitch" string (2–3 concise sentences, under 320 characters).`,
      timeoutMs: 9_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: { pitch: { type: 'string' } },
          required: ['pitch'],
        },
      },
    });
    const parsed = extractJson<{ pitch?: string }>(interaction.output_text, 'parse trainer pitch');
    const aiPitch = String(parsed.pitch || '').trim().slice(0, 420);
    if (aiPitch && !doesReplyCompromiseBoundary(aiPitch)) {
      return res.json({
        pitchId,
        charId: char.id,
        charName: char.name,
        pitch: aiPitch,
        pitchStyle,
        usedFallback: false,
      });
    }
    return res.json({
      pitchId,
      charId: char.id,
      charName: char.name,
      pitch: fallbackPitch,
      pitchStyle,
      usedFallback: true,
    });
  } catch {
    return res.json({
      pitchId,
      charId: char.id,
      charName: char.name,
      pitch: fallbackPitch,
      pitchStyle,
      usedFallback: true,
    });
  }
});

// 8b-2. Server-side recruitment validation (enforces pitch owner match, retirement & daily gates)
app.post('/api/trainer/validate-recruit', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyMutationOrigin(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  const body = (req.body || {}) as {
    selectedCharId?: string;
    pitchOwnerCharId?: string | null;
    pitchStyle?: PitchStyle;
    pitchNote?: string;
    bond?: number;
    reputation?: number;
    tazunaIntro?: boolean;
    existingTraineeIds?: string[];
    retiredCharIds?: string[];
    previousAttempts?: number;
    lastAttemptDay?: number;
    currentDay?: number;
  };
  const selectedCharId = String(body.selectedCharId || '').trim();
  const char = CHARACTER_BY_ID[selectedCharId];
  const profile = getTraineeProfile(selectedCharId);
  if (!char || !profile) {
    return res.status(404).json({ ok: false, error: 'Recruitable character not found.' });
  }
  if (Array.isArray(body.retiredCharIds) && body.retiredCharIds.includes(selectedCharId)) {
    return res.json({
      ok: false,
      code: 'retired',
      reason: `${char.name} has already retired or completed her active racing career.`,
      chancePercent: 0,
    });
  }
  const pitchMatch = validatePitchCharacterMatch({
    selectedCharId,
    pitchOwnerCharId: body.pitchOwnerCharId ? String(body.pitchOwnerCharId).trim() : null,
    pitchNote: body.pitchNote,
  });
  if (!pitchMatch.ok) {
    return res.json({
      ok: false,
      code: 'pitch-mismatch',
      mismatch: true,
      reason: pitchMatch.reason,
      chancePercent: 0,
    });
  }
  const validStyles: PitchStyle[] = ['sincere', 'ambitious', 'analytical', 'gentle', 'bold'];
  const pitchStyle: PitchStyle = validStyles.includes(body.pitchStyle as PitchStyle)
    ? (body.pitchStyle as PitchStyle)
    : profile.preferredPitchStyle;
  const preview = previewRecruitmentChance({
    char,
    bond: Math.max(0, Math.min(100, Number(body.bond) || 0)),
    reputation: Math.max(0, Math.min(100, Number(body.reputation) || 0)),
    pitchStyle,
    pitchNote: String(body.pitchNote || '').slice(0, 600),
    pitchOwnerCharId: body.pitchOwnerCharId || selectedCharId,
    tazunaIntro: Boolean(body.tazunaIntro),
    existingTraineeIds: Array.isArray(body.existingTraineeIds) ? body.existingTraineeIds : [],
    alreadyRecruited: Array.isArray(body.existingTraineeIds) && body.existingTraineeIds.includes(selectedCharId),
    previousAttempts: Number(body.previousAttempts) || 0,
    lastAttemptDay: body.lastAttemptDay ? Number(body.lastAttemptDay) : undefined,
    currentDay: Math.max(1, Math.floor(Number(body.currentDay) || 1)),
  });
  return res.json({
    ok: true,
    mismatch: false,
    chancePercent: preview.chancePercent,
    pitchQualityLabel: preview.pitchQualityLabel,
    blockedReason: preview.blockedReason,
  });
});

// 8c. Dynamic career event generator (optional AI voice polish over authoritative event mechanics)
app.post('/api/trainer/career-event', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyMutationOrigin(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  const body = (req.body || {}) as {
    trainer?: TrainerState;
    trainee?: TraineeRecord;
    dayNumber?: number;
  };
  if (!body.trainer || !body.trainee?.charId) {
    return res.status(400).json({ error: 'trainer and trainee are required.' });
  }
  const char = CHARACTER_BY_ID[body.trainee.charId];
  if (!char) {
    return res.status(404).json({ error: 'Character not found.' });
  }
  if (isTraineeRetired(body.trainee)) {
    return res.json({ event: null, usedFallback: true, reason: 'Trainee is retired/post-career.' });
  }
  const dayNumber = Math.max(1, Math.floor(Number(body.dayNumber) || 1));
  // Server-side anti-farming gate: max 1 random event check per day
  if (body.trainer.lastCareerEventCheckDay === dayNumber) {
    return res.json({ event: null, usedFallback: true, reason: 'Already checked for career events today.' });
  }
  if (body.trainer.activeCareerEvent && !body.trainer.activeCareerEvent.rewardClaimed) {
    return res.json({ event: body.trainer.activeCareerEvent, usedFallback: true, reason: 'Resolve current event first.' });
  }
  const baseEvent: DynamicCareerEvent | null = pickDynamicCareerEvent({
    trainer: body.trainer,
    trainee: body.trainee,
    dayNumber,
  });
  if (!baseEvent) {
    return res.json({ event: null, usedFallback: true });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.json({ event: baseEvent, usedFallback: true });
  }

  const protectedChar = isProtectedCharacter(char.id);
  try {
    const interaction = await callGeminiInteraction({
      input: `Character: ${char.name} (${char.personality})
Voice: ${char.voiceStyle}
Event kind: ${baseEvent.kind}${baseEvent.isSecret ? ' (Secret conditional milestone)' : ''}
Base title: ${baseEvent.title}
Base description: ${baseEvent.description}
Base dialogue: ${baseEvent.dialogue}
Polish the title, 1-sentence scene description, and 1–2 sentence in-character dialogue line from ${char.name}. Keep the exact same situation and mood so the existing choice buttons fit seamlessly.`,
      system_instruction: `You polish short in-menu Tracen Academy career event text for UmaX.
Rules:
- Preserve the exact premise and character relationships from the base event.
- Do NOT invent story-exclusive NPCs from Scenery (Act 1, Ch. 5) or An Inescapable Fear.
- Keep dialogue strictly in ${char.name}'s authentic voice.
${protectedChar ? '- PROTECTED CHARACTER SAFEGUARD: Keep strictly wholesome and non-romantic.' : ''}
- Never mention game mechanics or stat numbers.`,
      timeoutMs: 9_000,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            dialogue: { type: 'string' },
          },
          required: ['title', 'description', 'dialogue'],
        },
      },
    });
    const parsed = extractJson<{ title?: string; description?: string; dialogue?: string }>(
      interaction.output_text,
      'parse career event'
    );
    const nextTitle = String(parsed.title || '').trim().slice(0, 72);
    const nextDesc = String(parsed.description || '').trim().slice(0, 220);
    const nextDialogue = String(parsed.dialogue || '').trim().slice(0, 260);
    const safeOk =
      nextTitle &&
      nextDesc &&
      nextDialogue &&
      !doesReplyCompromiseBoundary(`${nextTitle} ${nextDesc} ${nextDialogue}`);
    if (!safeOk) {
      return res.json({ event: baseEvent, usedFallback: true });
    }
    return res.json({
      event: {
        ...baseEvent,
        title: nextTitle,
        description: nextDesc,
        dialogue: nextDialogue,
      },
      usedFallback: false,
    });
  } catch {
    return res.json({ event: baseEvent, usedFallback: true });
  }
});

// 13. UmaX 10.4 — Character Reconciliation Attempt (works offline/deterministic + optional Gemini voice polish)
app.post('/api/social/reconcile', async (req: Request, res: Response) => {
  try {
    const { charId, relation, method, message, mediatorCharId, currentDay, persona } = req.body as {
      charId?: string;
      relation?: CharacterRelation;
      method?: ReconciliationMethod;
      message?: string;
      mediatorCharId?: string;
      currentDay?: number;
      persona?: { displayName?: string; handle?: string; role?: string };
    };
    if (!charId || !relation || !method) {
      return res.status(400).json({ error: 'Missing required reconciliation fields.' });
    }
    const validMethods: ReconciliationMethod[] = [
      'sincere_apology',
      'public_apology',
      'friend_mediation',
      'reconciliation_activity',
      'consistent_improvement',
    ];
    if (!validMethods.includes(method)) {
      return res.status(400).json({ error: 'Unsupported reconciliation method.' });
    }
    const evalResult = evaluateReconciliationAttempt({
      charId,
      relation,
      method,
      message,
      mediatorCharId,
      currentDay,
    });
    const profile = getBlockingReconciliationProfile(charId);
    let responseText = evalResult.responseText;

    // Optional in-character voice refinement (never changes authoritative outcome/progress/unblock!)
    if (process.env.GEMINI_API_KEY && message && message.trim().length > 0 && method !== 'consistent_improvement') {
      try {
        const char = CHARACTER_BY_ID[charId];
        if (char) {
          const instruction = `You are ${char.name} (@${char.handle}) from Umamusume: Pretty Derby responding to a reconciliation attempt after you blocked ${persona?.displayName || 'the user'}.
Personality: ${char.personality}
Voice: ${char.voiceStyle}
Temperament on reconciliation: ${profile.temperament} (${profile.reconciliationNote})
AUTHORITATIVE OUTCOME (MUST MATCH): ${evalResult.outcome}${evalResult.unblocked ? ' (UNBLOCKED — giving a measured second chance)' : ' (STILL BLOCKED — do NOT unblock yet)'}
Write 1–3 concise, strictly in-character sentences reflecting this exact outcome without mentioning game mechanics or numeric scores.`;
          const aiRes = await callGeminiInteraction({
            input: `Reconciliation method: ${method}\nUser's message: ${String(message).slice(0, 400)}\nDraft reference: ${evalResult.responseText}`,
            system_instruction: instruction,
            timeoutMs: 9_000,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: { reply: { type: 'string' } },
                required: ['reply'],
              },
            },
          });
          const parsed = extractJson<{ reply?: string }>(aiRes.output_text, 'parse reconcile');
          const aiReply = (parsed.reply || '').trim();
          if (aiReply && !doesReplyCompromiseBoundary(aiReply)) {
            responseText = aiReply;
          }
        }
      } catch {
        // Keep authoritative deterministic character-voiced response
      }
    }

    return res.json({
      outcome: evalResult.outcome,
      progressDelta: evalResult.progressDelta,
      nextProgress: evalResult.nextProgress,
      unblocked: evalResult.unblocked,
      responseText,
      mediatorNotice: evalResult.mediatorNotice,
      nextReconciliation: {
        ...evalResult.nextReconciliation,
        history: evalResult.nextReconciliation.history.map((h, i, arr) =>
          i === arr.length - 1 ? { ...h, responseText } : h
        ),
      },
      nextDeterioration: evalResult.nextDeterioration,
      bondDelta: evalResult.bondDelta,
      nextRelation: evalResult.nextRelation,
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UmaX server running on http://localhost:${PORT}`);
  });
}

export { app };

if (process.env.UMAX_TEST_MODE !== '1') {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
