import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { NPC_COLOR_POOL, TRACEN_WORLD_LOREBOOK } from './src/data/lorebook.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL = 'gemini-helium';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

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
}): Promise<{ output_text?: string }> {
  const attempts: Array<{ model: string; thinking: 'low' | 'minimal'; delayMs: number }> = [
    { model: MODEL, thinking: 'low', delayMs: 0 },
    { model: FALLBACK_MODEL, thinking: 'minimal', delayMs: 650 },
    { model: MODEL, thinking: 'minimal', delayMs: 1200 },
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
          setTimeout(() => reject(new Error('Request timed out due to heavy traffic')), 28_000)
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
  affinity?: number;
  statusLabel?: string;
  memories?: string[];
}

interface RawReply {
  authorId: string;
  isNpc?: boolean;
  npcName?: string;
  npcHandle?: string;
  content: string;
  likes: number;
  affinityDelta?: number;
  mood?: string;
  memory?: string;
}

function pickNpcColor(handle: string): string {
  let hash = 0;
  for (let i = 0; i < handle.length; i++) hash = (hash * 31 + handle.charCodeAt(i)) | 0;
  return NPC_COLOR_POOL[Math.abs(hash) % NPC_COLOR_POOL.length];
}

function normalizeReply(r: RawReply, validSet: Set<string>) {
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
      content: r.content,
      likes: Math.max(2, Math.min(4500, Math.round(r.likes || 38))),
      affinityDelta: 0,
      mood: undefined,
      memory: undefined,
    };
  }
  if (!validSet.has(r.authorId)) return null;
  return {
    authorId: r.authorId,
    content: r.content,
    likes: Math.max(12, Math.min(12000, Math.round(r.likes || 180))),
    affinityDelta:
      typeof r.affinityDelta === 'number'
        ? Math.max(-20, Math.min(20, Math.round(r.affinityDelta)))
        : undefined,
    mood: r.mood,
    memory: r.memory,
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
app.use(express.json({ limit: '4mb' }));

function formatPersonaLine(persona: {
  displayName: string;
  handle: string;
  role: string;
  bio?: string;
}): string {
  const bioText = persona.bio?.trim();
  return `${persona.displayName} (@${persona.handle}, ${persona.role})${
    bioText ? ` — Bio: "${bioText.slice(0, 220)}"` : ''
  }`;
}

interface SafePostImageResult {
  url: string;
  credit: string;
  sourceUrl: string;
}

const IMAGE_CACHE = new Map<string, { value: SafePostImageResult | null; ts: number }>();
const IMAGE_CACHE_TTL_MS = 1000 * 60 * 30;

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isAllowedPostImageUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host.includes('gametora')) return false;
    return (
      host === 'safebooru.org' ||
      host.endsWith('.safebooru.org') ||
      host === 'upload.wikimedia.org'
    );
  } catch {
    return false;
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 2800
): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyImageUrl(url: string): Promise<boolean> {
  if (!isAllowedPostImageUrl(url)) return false;
  try {
    const res = await fetchWithTimeout(
      url,
      {
        method: 'HEAD',
        headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
      },
      2200
    );
    if (!res.ok) return false;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    return ct.startsWith('image/') && !ct.includes('svg');
  } catch {
    return false;
  }
}

function toSafebooruCharTag(charName: string): string {
  const cleaned = charName
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[.'’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '_');
  return cleaned ? `${cleaned}_(umamusume)` : '';
}

function extractSceneryQuery(postText: string): string | null {
  const lower = postText.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/parfait|dessert|cake|sweet|ice cream/, 'strawberry parfait dessert'],
    [/ramen|noodle|udon|soba/, 'japanese ramen bowl'],
    [/coffee|latte|cafe|espresso/, 'latte art cafe coffee'],
    [/tea|matcha|barley tea/, 'japanese matcha tea'],
    [/sunset|golden hour|evening sky/, 'sunset sky clouds'],
    [/star|night sky|constellation|stargaz/, 'night sky stars japan'],
    [/rain|umbrella|puddle|wet track/, 'rainy street japan'],
    [/cherry|sakura|blossom/, 'cherry blossom japan'],
    [/racecourse|stadium|turf|track|paddock|grandstand|derby/, 'Tokyo Racecourse'],
    [/tokyo|shibuya|akihabara|station/, 'Tokyo street evening'],
    [/park|courtyard|bench|campus/, 'japanese park trees'],
    [/meal|lunch|dinner|feast|bento|rice ball|onigiri/, 'japanese bento lunch'],
  ];
  for (const [re, query] of rules) {
    if (re.test(lower)) return query;
  }
  return null;
}

async function searchSafebooruImage(charName: string): Promise<SafePostImageResult | null> {
  const charTag = toSafebooruCharTag(charName);
  if (!charTag) return null;

  const tags = `${charTag} rating:general -comic -4koma -manga -monochrome -text`;
  const apiUrl = `https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&limit=16&tags=${encodeURIComponent(tags)}`;

  try {
    const res = await fetchWithTimeout(apiUrl, {
      headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim().startsWith('[')) return null;

    const items = JSON.parse(text) as Array<{
      id?: number;
      rating?: string;
      sample_url?: string;
      file_url?: string;
      directory?: string;
      image?: string;
      width?: number;
      height?: number;
    }>;

    const candidates = items
      .filter((item) => {
        if (item.rating && item.rating !== 'general' && item.rating !== 'g' && item.rating !== 'safe') {
          return false;
        }
        const rawUrl = item.sample_url || item.file_url || '';
        if (!rawUrl || /\.(webm|mp4|gif|zip)$/i.test(rawUrl)) return false;
        if (item.width && item.height) {
          const ratio = item.width / item.height;
          if (ratio < 0.45 || ratio > 2.4) return false;
        }
        return true;
      })
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);

    for (const item of candidates) {
      const candidateUrl = item.sample_url || item.file_url || '';
      if (await verifyImageUrl(candidateUrl)) {
        const postId = item.id ? `#${item.id}` : '';
        return {
          url: candidateUrl,
          credit: `Fan art via Safebooru${postId ? ` (${postId})` : ''}`,
          sourceUrl: item.id
            ? `https://safebooru.org/index.php?page=post&s=view&id=${item.id}`
            : 'https://safebooru.org/',
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function searchWikimediaImage(query: string): Promise<SafePostImageResult | null> {
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1200&format=json&origin=*`;
  try {
    const res = await fetchWithTimeout(apiUrl, {
      headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              mime?: string;
              descriptionurl?: string;
              extmetadata?: {
                Artist?: { value?: string };
                LicenseShortName?: { value?: string };
              };
            }>;
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages || {});
    const candidates = pages
      .map((p) => ({
        title: p.title || '',
        info: p.imageinfo?.[0],
      }))
      .filter((entry) => {
        const mime = entry.info?.mime || '';
        const candidateUrl = entry.info?.thumburl || entry.info?.url || '';
        if (!candidateUrl) return false;
        return mime === 'image/jpeg' || mime === 'image/png';
      })
      .slice(0, 4);

    for (const entry of candidates) {
      const info = entry.info!;
      const imgUrl = info.thumburl || info.url || '';
      if (await verifyImageUrl(imgUrl)) {
        const artistRaw = info.extmetadata?.Artist?.value
          ? stripHtmlTags(info.extmetadata.Artist.value).slice(0, 60)
          : '';
        const license = info.extmetadata?.LicenseShortName?.value
          ? stripHtmlTags(info.extmetadata.LicenseShortName.value).slice(0, 40)
          : '';
        const creditParts = ['Photo via Wikimedia Commons'];
        if (artistRaw) creditParts.push(artistRaw);
        if (license) creditParts.push(license);
        return {
          url: imgUrl,
          credit: creditParts.join(' · '),
          sourceUrl: info.descriptionurl || 'https://commons.wikimedia.org/',
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function findSafePostImage(
  charName: string,
  postText: string
): Promise<SafePostImageResult | null> {
  const sceneryQuery = extractSceneryQuery(postText);
  const cacheKey = `${charName.toLowerCase()}::${sceneryQuery || 'fanart'}`;
  const cached = IMAGE_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < IMAGE_CACHE_TTL_MS) {
    return cached.value;
  }

  const preferScenery = Boolean(sceneryQuery && Math.random() < 0.45);
  let result: SafePostImageResult | null = null;

  if (preferScenery && sceneryQuery) {
    result = await searchWikimediaImage(sceneryQuery);
    if (!result && charName) {
      result = await searchSafebooruImage(charName);
    }
  } else {
    if (charName) {
      result = await searchSafebooruImage(charName);
    }
    if (!result && sceneryQuery) {
      result = await searchWikimediaImage(sceneryQuery);
    }
  }

  IMAGE_CACHE.set(cacheKey, { value: result, ts: Date.now() });
  return result;
}

async function findSafePostImageFast(
  charName: string,
  postText: string,
  timeoutMs = 3500
): Promise<SafePostImageResult | null> {
  return Promise.race([
    findSafePostImage(charName, postText),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ]);
}

// Health endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
});

// Safe general-audience post image lookup (strictly separate from GameTora avatars)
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
    const systemInstruction = `You run a realistic, unscripted Twitter/X timeline for "Umamusume: Pretty Derby" at Tracen Academy.
${TRACEN_WORLD_LOREBOOK}

Style rules:
- Write like REAL people tweeting — natural lowercase moments, dry jokes, slang, drama, rivalry, trash talk, subtle flirting, teasing, venting, late-night thoughts, and unfiltered authentic personality. Do NOT sound polished, robotic, preachy, or sanitized.
- Stay accurate to each character's official GameTora facts, quirks, dorm, friends/rivals, and voice. Never mention regular horses (only Umamusume exist in this world).
- RELATIONSHIP-AWARE POSTS: Check each character's "relation to user" and memories! If any candidate has a non-default relationship with ${persona.displayName} (@${persona.handle}):
  * Enemies / hostile: sometimes throw sharp shade, provoke them, subtweet complaints, or start petty arguments.
  * Rivals / Fierce Rivals: challenge them, brag about split times, dare them to beat her.
  * Crush / Lovers: sometimes drop cute/flirty hints, vaguepost about them, blush when fans notice, or casually mention hanging out.
  * Spicy: tease boldly, post suggestive/cheeky double-meaning banter or late-night tension.
  * Friends / Close Friends / Besties: joke around, tag them, share inside jokes.
  * Mentor / Mentee: post training pride, shoutouts, or advice.
  Mix normal daily posts with 1–2 posts subtly or directly reflecting these bonds!
- For EVERY post, generate 4 to 6 lively replies mixing real Umamusume characters (1–2) AND ordinary fans / spectators / classmates / bloggers (isNpc: true, authorId: "npc", invented casual names like "daiki", "yumi_coffee", "turfwatcher99", "haru fan #1").
- Only use exact candidate IDs for Umamusume posts/replies.`;

    const prompt = `World: ${world.name}
Premise: ${world.premise}
Tone: ${world.tone}
${world.activeEvent ? `Active Event: ${world.activeEvent}` : ''}
User persona: ${formatPersonaLine(persona)}
${topicHint ? `Focus topic / trend: ${topicHint}` : ''}

Recent timeline context (don't repeat these exact jokes):
${recentPosts
  .slice(0, 8)
  .map((p) => `- ${p.authorName}: ${p.content}`)
  .join('\n') || '(empty)'}

Candidate Umamusume characters (exact IDs & current relations with ${persona.displayName}):
${formatCharacterRoster(candidateCharacters)}

Generate 3 fresh timeline posts (mix regular daily life + posts shaped by any strong relationship with ${persona.displayName}!) each with 4 to 6 replies (mix of Umamusume + ordinary fans with isNpc: true). Also return 1 short trending hashtag.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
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
      npcAuthor?: { name: string; handle: string; avatarColor: string };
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
        return {
          authorId: isNpcPost ? 'npc' : p.authorId,
          npcAuthor: isNpcPost
            ? {
                name: (p.npcName || cleanHandle || 'Spectator').slice(0, 28),
                handle: cleanHandle || 'trackside_viewer',
                avatarColor: pickNpcColor(cleanHandle || 'trackside_viewer'),
              }
            : undefined,
          content: p.content,
          likes: Math.max(40, Math.min(28000, Math.round(p.likes || 850))),
          reposts: Math.max(5, Math.min(8000, Math.round(p.reposts || 180))),
          hashtags: (p.hashtags || []).map((h) => h.replace(/^#/, '')).slice(0, 3),
          replies: (p.replies || [])
            .map((r) => normalizeReply(r, validSet))
            .filter((r): r is NonNullable<typeof r> => Boolean(r) && (r!.authorId === 'npc' || r!.authorId !== p.authorId))
            .slice(0, 6),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    // Attach 1 verified safe web/fanart image (never GameTora avatars) to an Umamusume post
    const charNameById = new Map(candidateCharacters.map((c) => [c.id, c.name]));
    const visualCandidate = sanitizedPosts.find(
      (p) => p.authorId !== 'npc' && extractSceneryQuery(p.content)
    ) || sanitizedPosts.find((p) => p.authorId !== 'npc');
    if (visualCandidate) {
      const safeImg = await findSafePostImageFast(
        charNameById.get(visualCandidate.authorId) || '',
        visualCandidate.content,
        3200
      );
      if (safeImg) {
        visualCandidate.imageUrl = safeImg.url;
        visualCandidate.imageCredit = safeImg.credit;
        visualCandidate.imageSourceUrl = safeImg.sourceUrl;
      }
    }

    res.json({ posts: sanitizedPosts, trend: data.trend });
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
      quotedPost,
      candidateCharacters,
    } = req.body as {
      world: { name: string; premise: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio: string };
      postContent: string;
      imageUrl?: string;
      quotedPost?: { authorName: string; content: string };
      candidateCharacters: CharacterBrief[];
    };

    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const systemInstruction = `You power live Twitter/X reactions for an Umamusume: Pretty Derby social simulator.
${TRACEN_WORLD_LOREBOOK}

The user just posted! Pick 2 to 3 relevant Umamusume characters from the candidate roster (prioritize anyone mentioned or connected to the topic), PLUS 1 random ordinary person/fan/student NPC (isNpc: true, authorId: "npc", realistic everyday name/handle!) reacting naturally like a real Twitter comment section.
Keep replies natural, casual, short (1–2 sentences), non-robotic, and authentic to their lorebook personality.`;

    const prompt = `World: ${world.name} (${world.tone})
${world.activeEvent ? `Active Event: ${world.activeEvent}` : ''}
User: ${formatPersonaLine(persona)}
User's new post: "${postContent}"
${imageUrl ? '(The user attached a photo to this post — react naturally to it!)' : ''}
${quotedPost ? `Quoting ${quotedPost.authorName}: "${quotedPost.content}"` : ''}

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Return 3 to 4 replies (2–3 candidate Umamusume + 1 random fan NPC), engagement counts, followerDelta, and affinity shifts for the Umamusume characters.`;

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
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            likes: { type: 'integer' },
            reposts: { type: 'integer' },
            followerDelta: { type: 'integer' },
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
                  affinityDelta: { type: 'integer' },
                  mood: { type: 'string' },
                  memory: { type: 'string' },
                },
                required: ['authorId', 'content', 'likes'],
              },
            },
          },
          required: ['likes', 'reposts', 'followerDelta', 'replies'],
        },
      },
    });

    const data = extractJson<{
      likes: number;
      reposts: number;
      followerDelta: number;
      replies: RawReply[];
    }>(interaction.output_text, 'Could not parse reactions.');

    res.json({
      likes: Math.max(8, Math.min(20000, Math.round(data.likes || 120))),
      reposts: Math.max(0, Math.min(5000, Math.round(data.reposts || 18))),
      followerDelta: Math.max(-50, Math.min(450, Math.round(data.followerDelta || 12))),
      replies: (data.replies || [])
        .map((r) => normalizeReply(r, validSet))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .slice(0, 4),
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
    const desiredCount = Math.min(6, Math.max(3, (postLikes || 0) > 2500 ? 6 : (postLikes || 0) > 800 ? 5 : 4));
    const systemInstruction = `You are continuing an unscripted Twitter/X comment thread inside UmaX (Umamusume: Pretty Derby).
${TRACEN_WORLD_LOREBOOK}
Rules:
- Generate EXACTLY ${desiredCount} replies reacting to ${persona.displayName}'s comment!
- ${postAuthorId !== 'user' && postAuthorId !== 'npc' ? `ALWAYS include a reply from the post owner "${postAuthorName}" (authorId="${postAuthorId}") reacting directly in her voice & relationship to ${persona.displayName}!` : 'Include direct reactions to the comment.'}
- Include 1 to 2 OTHER Umamusume characters from the candidate roster jumping into the thread (teasing, defending, arguing, hyping, or reacting to the ship/drama/banter!).
- Fill the remaining replies with ordinary fan / student / spectator NPCs (isNpc: true, authorId: "npc", realistic everyday names & handles!) reacting like real Twitter comments.
- Keep each reply snappy (1–2 sentences), bold, unfiltered, natural, and authentic to their relationships (sharp if enemies, flirty if crush/lovers, spicy if teasing, chaotic if friends).`;

    const prompt = `World: ${world.name} (${world.tone})
Original post by ${postAuthorName} (id="${postAuthorId}", ${postLikes || 300} likes): "${postContent}"
Thread so far:
${threadHistory.slice(-10).map((m) => `- ${m.authorName}: ${m.content}`).join('\n') || '(none)'}
User ${formatPersonaLine(persona)} just commented: "${userReply}"

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Generate ${desiredCount} follow-up replies (always including ${postAuthorName} if she is an Umamusume, plus 1-2 other Umas, plus fan NPCs). Include affinityDelta (-18 to +18), optional relationshipTag shift, mood, and memory for Umamusume characters.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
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
                  affinityDelta: { type: 'integer' },
                  mood: { type: 'string' },
                  memory: { type: 'string' },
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
      'Could not parse thread replies.'
    );

    res.json({
      replies: (data.replies || [])
        .map((r) => normalizeReply(r, validSet))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .slice(0, 6),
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
      existingReplies,
      targetCount = 20,
      candidateCharacters,
    } = req.body as {
      world: { name: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      postAuthorId: string;
      postAuthorName: string;
      postContent: string;
      existingReplies: Array<{ authorName: string; content: string }>;
      targetCount?: number;
      candidateCharacters: CharacterBrief[];
    };

    const count = Math.max(10, Math.min(24, Number(targetCount) || 20));
    const validSet = new Set(candidateCharacters.map((c) => c.id));
    const systemInstruction = `You generate bustling, realistic Twitter/X comment sections for UmaX (Umamusume: Pretty Derby).
${TRACEN_WORLD_LOREBOOK}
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

    res.json({
      replies: (data.replies || [])
        .map((r) => normalizeReply(r, validSet))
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
    const { mode, world, persona, characters } = req.body as {
      mode: 'activity' | 'event';
      world: { name: string; premise: string; tone: string };
      persona: { displayName: string; handle: string; role: string; bio?: string };
      characters: CharacterBrief[];
    };

    const isActivity = mode === 'activity';
    const systemInstruction = isActivity
      ? `You invent creative, super in-character 1-on-1 hangout/activity plans for UmaX (Umamusume: Pretty Derby) based on the character's exact personality, quirks, hobbies, GameTora lore, and current relationship with ${persona.displayName}.`
      : `You invent dramatic, funny, chaotic, hype, or spicy interactive scenario events for UmaX (Umamusume: Pretty Derby) tailored specifically to the cast's exact personalities, rivalries, quirks, and relationships with ${persona.displayName}.`;

    const prompt = `World: ${world.name} — ${world.premise}
User: ${formatPersonaLine(persona)}
Selected character(s):
${formatCharacterRoster(characters)}

${
  isActivity
    ? 'Return 1 compelling activity plan with title (4-8 words), location (specific spot), and vibe (one of: chill, training, fun, spicy, deep, rivalry).'
    : 'Return 1 vivid event idea with title (4-8 words), description (1-2 punchy sentences setting up immediate action/tension/comedy), and tone (one of: hype, chaos, wholesome, drama, spicy, slice).'
}`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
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
    const systemInstruction = `You direct live breaking Twitter/X events for an Umamusume: Pretty Derby social simulator.
${TRACEN_WORLD_LOREBOOK}
Generate 4 lively, interconnected timeline posts reacting to the breaking campus event (3 from distinct Umamusume characters + 1 optional eyewitness student/reporter NPC with isNpc: true, or 4 Umamusume characters with random fan NPCs replying in threads!). Make it feel like a real trending moment exploding on Twitter.`;

    const prompt = `World: ${world.name} — ${world.premise}
User: ${formatPersonaLine(persona)}
BREAKING EVENT: ${eventTitle}
Details: ${eventDescription}
Event Tone: ${tone}

Candidate Umamusume characters:
${formatCharacterRoster(candidateCharacters)}

Generate 4 event reaction posts with cross-character & NPC fan replies, plus 2 trending hashtags.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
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
      npcAuthor?: { name: string; handle: string; avatarColor: string };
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
        return {
          authorId: isNpcPost ? 'npc' : p.authorId,
          npcAuthor: isNpcPost
            ? {
                name: (p.npcName || cleanHandle || 'Campus Eye').slice(0, 28),
                handle: cleanHandle || 'tracen_witness',
                avatarColor: pickNpcColor(cleanHandle || 'tracen_witness'),
              }
            : undefined,
          content: p.content,
          likes: Math.max(400, Math.min(35000, Math.round(p.likes || 2200))),
          reposts: Math.max(80, Math.min(12000, Math.round(p.reposts || 540))),
          hashtags: (p.hashtags || []).map((h) => h.replace(/^#/, '')).slice(0, 3),
          replies: (p.replies || [])
            .map((r) => normalizeReply(r, validSet))
            .filter((r): r is NonNullable<typeof r> => Boolean(r) && (r!.authorId === 'npc' || r!.authorId !== p.authorId))
            .slice(0, 3),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .slice(0, 4);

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

// 5. 1-on-1 Direct Message with official GameTora + world lorebook accuracy + Plan Detection + Relationship Tags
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
    } = req.body as {
      world: { name: string; premise: string; tone: string; activeEvent?: string };
      persona: { displayName: string; handle: string; role: string; bio: string };
      character: CharacterBrief;
      messages: Array<{ sender: 'user' | 'character'; text: string }>;
      recentTimeline: Array<{ authorName: string; content: string }>;
      userMessage: string;
    };

    const systemInstruction = `You are roleplaying as ${character.name} (@${character.handle}) from Umamusume: Pretty Derby inside a private UmaX DM chat.
${TRACEN_WORLD_LOREBOOK}

Character Sheet:
- Dorm & Era: ${character.dorm} · ${character.era}
- Personality: ${character.personality}
- Speaking voice: ${character.voiceStyle}
- Official GameTora facts: ${character.loreFacts || 'See personality'}
- Close circle/rivals: ${character.closeFriends.join(', ')}
- Relationship with ${persona.displayName}: ${character.statusLabel || 'Acquaintance'} (affinity ${character.affinity ?? 0}/100)
${character.memories?.length ? `- Things you remember:\n${character.memories.map((m) => `  * ${m}`).join('\n')}` : ''}

Rules:
- Text like a real, unfiltered private DM: natural, sharp, unscripted, 1 to 3 concise sentences, never robotic, stiff, or preachy. Match her exact personality — teasing, fierce, flirty, argumentative, shy, proud, or affectionate depending on her bond with ${persona.displayName}.
- Update mood (1 word) and affinityDelta (-20 to +20). Be honest: if ${persona.displayName} is rude, insulting, dismissive, creepy, or messes up, give a NEGATIVE affinityDelta (-4 to -20)! If they connect, joke well, or impress her, give a POSITIVE delta (+2 to +20).
- ONLY if the relationship vibe meaningfully shifts based on what was said (e.g. flirting/chemistry -> "Spicy" or "Crush" or "Lovers"; rivalry/challenge -> "Rivals" or "Fierce Rivals"; hostility/arguments -> "Enemies"; coaching/guiding -> "Mentor" or "Mentee"; close bond -> "Friends" or "Close Friends" or "Besties"), return relationshipTag matching one of those exact labels. Otherwise omit it.
- IMPORTANT: Most DMs are NORMAL back-and-forth conversations (joking, venting, teasing, flirting, arguing, gossiping about posts). Do NOT rush to end chats in a plan/activity! Set proposeActivity to false BY DEFAULT. ONLY set proposeActivity to true if ${persona.displayName} explicitly asks to meet up, hang out, eat together, train together, go on a date, or make a specific plan right now.`;

    const prompt = `World: ${world.name} (${world.tone})
${world.activeEvent ? `Current event: ${world.activeEvent}` : ''}
User: ${formatPersonaLine(persona)}

Recent timeline posts:
${recentTimeline.slice(0, 5).map((p) => `- ${p.authorName}: ${p.content}`).join('\n') || '(quiet)'}

DM history:
${messages.slice(-14).map((m) => `${m.sender === 'user' ? persona.displayName : character.name}: ${m.text}`).join('\n') || '(first message)'}

Latest message from ${persona.displayName}: "${userMessage}"

Reply directly as ${character.name}.`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            mood: { type: 'string' },
            affinityDelta: { type: 'integer' },
            relationshipTag: { type: 'string' },
            newMemory: { type: 'string' },
            proposeActivity: { type: 'boolean' },
            activityTitle: { type: 'string' },
            activityLocation: { type: 'string' },
            activityVibe: { type: 'string' },
          },
          required: ['reply', 'mood', 'affinityDelta', 'proposeActivity'],
        },
      },
    });

    const data = extractJson<{
      reply: string;
      mood: string;
      affinityDelta: number;
      relationshipTag?: string;
      newMemory?: string;
      proposeActivity?: boolean;
      activityTitle?: string;
      activityLocation?: string;
      activityVibe?: string;
    }>(interaction.output_text, 'Could not parse DM reply.');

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

    res.json({
      reply: data.reply,
      mood: data.mood || 'Engaged',
      affinityDelta: Math.max(-20, Math.min(20, Math.round(data.affinityDelta ?? 0))),
      relationshipTag: data.relationshipTag?.trim() || undefined,
      newMemory: data.newMemory?.trim() || undefined,
      suggestedActivity,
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
    const systemInstruction = `You direct interactive Status AI-style live scenes for UmaX (Umamusume: Pretty Derby).
${TRACEN_WORLD_LOREBOOK}
Bring each character in the cast vividly to life based strictly on her personality, speaking style, GameTora lore facts, and current relationship label (Friends, Rivals, Spicy, Lovers, Enemies, Mentor, etc.).
Write punchy, readable scene beats: a short vivid narrator line (1-2 sentences) followed by 1-2 short natural in-character dialogue lines. Offer 3 crisp, distinct next-action choices for ${persona.displayName}. Update relationship affinity and optional relationshipTag for characters involved.`;

    const prompt = `World: ${world.name} (${world.tone})
Event: ${eventTitle} — ${eventDescription}
Tone: ${tone}
User: ${formatPersonaLine(persona)}

Cast:
${formatCharacterRoster(cast)}

Scene so far:
${history.slice(-10).map((h) => `${h.speaker}: ${h.text}`).join('\n') || '(Opening beat — start right in the middle of the moment!)'}

${userAction ? `${persona.displayName}'s action/dialogue: "${userAction}"` : 'Open the scene with immediate hook & tension/charm.'}`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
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
                  affinityDelta: { type: 'integer' },
                  relationshipTag: { type: 'string' },
                  mood: { type: 'string' },
                  memory: { type: 'string' },
                },
                required: ['charId', 'affinityDelta'],
              },
            },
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
        relationshipTag?: string;
        mood?: string;
        memory?: string;
      }>;
      timelinePost?: { charId: string; content: string };
    }>(interaction.output_text, 'Could not parse interactive event beat.');

    res.json({
      narration: data.narration,
      dialogue: (data.dialogue || []).filter((d) => validSet.has(d.charId)).slice(0, 3),
      choices: (data.choices || []).slice(0, 3),
      updates: (data.updates || []).filter((u) => validSet.has(u.charId)),
      timelinePost:
        data.timelinePost && validSet.has(data.timelinePost.charId) && data.timelinePost.content
          ? data.timelinePost
          : undefined,
    });
  } catch (err) {
    const e = formatUpstreamError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// 7. 1-on-1 Activity / Plan interactive turn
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
      persona: { displayName: string; handle: string; role: string; bio?: string };
      character: CharacterBrief;
      activity: { title: string; location: string; vibe: string };
      history: Array<{ speaker: string; text: string }>;
      userInput?: string;
      shouldConclude?: boolean;
    };

    const systemInstruction = `You direct a 1-on-1 interactive outing/activity scene between ${persona.displayName} and ${character.name} from Umamusume: Pretty Derby.
${TRACEN_WORLD_LOREBOOK}
User: ${formatPersonaLine(persona)}
Character:
- Name: ${character.name} (@${character.handle})
- Personality: ${character.personality}
- Voice: ${character.voiceStyle}
- Official GameTora facts: ${character.loreFacts || 'See personality'}
- Current relationship: ${character.statusLabel || 'Acquaintance'} (affinity ${character.affinity ?? 0}/100)
${character.memories?.length ? `- Memories: ${character.memories.join(' | ')}` : ''}

Match the activity vibe (${activity.vibe}) authentically to ${character.name}'s personality (e.g., shy if shy, teasing if fiery, intense if rivalrous, tender if close/spicy). Keep narration vivid and concise (1-2 sentences) and her reply natural (1-3 sentences). Give 3 engaging next choices unless concluding.`;

    const prompt = `Activity: "${activity.title}" at ${activity.location} (vibe: ${activity.vibe})
World: ${world.name}

History:
${history.slice(-12).map((h) => `${h.speaker}: ${h.text}`).join('\n') || '(Just arriving! Set the scene immediately.)'}

${shouldConclude ? 'Wrap up this hangout memorably with a strong closing beat, summary, affinityDelta, relationshipTag shift if earned, a short memory, and a realistic UmaX post she might make afterward!' : userInput ? `${persona.displayName}: "${userInput}"` : 'Start the activity right as you two meet up.'}`;

    const interaction = await callGeminiInteraction({
      input: prompt,
      system_instruction: systemInstruction,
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
            affinityDelta: { type: 'integer' },
            relationshipTag: { type: 'string' },
            memory: { type: 'string' },
            outcomeSummary: { type: 'string' },
            postCaption: { type: 'string' },
          },
          required: ['narration', 'reply', 'choices', 'mood', 'affinityDelta'],
        },
      },
    });

    const data = extractJson<{
      narration: string;
      reply: string;
      choices: string[];
      mood: string;
      affinityDelta: number;
      relationshipTag?: string;
      memory?: string;
      outcomeSummary?: string;
      postCaption?: string;
    }>(interaction.output_text, 'Could not parse activity scene.');

    res.json({
      narration: data.narration,
      reply: data.reply,
      choices: (data.choices || []).slice(0, 3),
      mood: data.mood || 'Engaged',
      affinityDelta: Math.max(-20, Math.min(25, Math.round(data.affinityDelta || 6))),
      relationshipTag: data.relationshipTag?.trim() || undefined,
      memory: data.memory?.trim() || undefined,
      outcomeSummary: data.outcomeSummary?.trim() || undefined,
      postCaption: data.postCaption?.trim() || undefined,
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

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
