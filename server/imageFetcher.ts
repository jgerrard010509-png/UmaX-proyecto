/**
 * Multi-source verified general-audience Umamusume fanart & scenery fetcher.
 * Sources (all HEAD-verified, hotlink-safe, safe/general rating):
 *   1. Danbooru (safe rating:g + tag_count_character:1 -> guaranteed single solo subject!)
 *   2. Safebooru (strict solo + randomized pid offset + primary-subject check rejecting cameos/plushies)
 *   3. Reddit r/UmaMusume (over_18:false direct i.redd.it art mentioning only target character)
 *   4. Zerochan (verified HEAD image fallback)
 *   5. Wikimedia Commons (verified scenery fallback for non-character queries)
 */

export interface SafePostImageResult {
  url: string;
  credit: string;
  sourceUrl: string;
  source?: 'safebooru' | 'danbooru' | 'reddit' | 'zerochan' | 'wikimedia';
  imageId?: string;
  sceneTags?: string[];
  sceneHint?: string;
}

const IMAGE_CACHE = new Map<string, { value: SafePostImageResult | null; ts: number }>();
const IMAGE_CACHE_TTL_MS = 1000 * 60 * 15;
const SERVER_RECENT_IDS: string[] = [];
const MAX_SERVER_RECENT_IDS = 120;

const ALLOWED_IMAGE_HOSTS = [
  'safebooru.org',
  'cdn.donmai.us',
  'i.redd.it',
  'static.zerochan.net',
  'upload.wikimedia.org',
];

function rememberServerImageId(id?: string): void {
  if (!id) return;
  const idx = SERVER_RECENT_IDS.indexOf(id);
  if (idx !== -1) SERVER_RECENT_IDS.splice(idx, 1);
  SERVER_RECENT_IDS.push(id);
  while (SERVER_RECENT_IDS.length > MAX_SERVER_RECENT_IDS) {
    SERVER_RECENT_IDS.shift();
  }
}

export function isAllowedPostImageUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host.includes('gametora')) return false;
    return ALLOWED_IMAGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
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
      2100
    );
    if (!res.ok) return false;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    return ct.startsWith('image/') && !ct.includes('svg');
  } catch {
    return false;
  }
}

export function toBooruCharTag(charName: string): string {
  const cleaned = charName
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[.'’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '_');
  return cleaned ? `${cleaned}_(umamusume)` : '';
}

const DISALLOWED_SOLO_TAGS = new Set([
  '2girls', '3girls', '4girls', '5girls', '6+girls', 'multiple_girls',
  '2boys', 'multiple_boys', 'group', 'crowd', 'duo', 'trio',
  'plush_toy', 'stuffed_toy', 'doll', 'dakimakura', 'chibi_only_cameo',
  'comic', '4koma', 'manga', 'monochrome', 'greyscale', 'lineart', 'sketch',
  'parody_meme', 'comparison', 'character_sheet', 'reference_sheet',
]);

const VISUAL_SCENE_KEYWORDS = new Set([
  'car', 'sports_car', 'vehicle', 'race_car', 'motorcycle', 'bicycle', 'train', 'bus', 'airplane',
  'formal', 'dress', 'evening_gown', 'suit', 'tuxedo', 'wedding_dress', 'cocktail_dress', 'kimono',
  'yukata', 'casual', 'streetwear', 'hoodie', 'sweater', 'coat', 'scarf', 'sunglasses', 'glasses',
  'swimsuit', 'bikini', 'beach', 'ocean', 'pool', 'summer', 'winter', 'snow', 'autumn', 'spring',
  'rain', 'umbrella', 'sunset', 'sunrise', 'night', 'starry_sky', 'moon', 'fireworks', 'sky', 'clouds',
  'cherry_blossoms', 'flowers', 'park', 'forest', 'mountain', 'city', 'street', 'crosswalk', 'alley',
  'cafe', 'coffee', 'tea', 'matcha', 'parfait', 'ice_cream', 'cake', 'dessert', 'ramen', 'burger',
  'pizza', 'food', 'eating', 'drinking', 'holding_cup', 'convenience_store', 'shopping', 'bakery',
  'restaurant', 'kitchen', 'cooking', 'bento', 'onigiri', 'donut', 'strawberry', 'chocolate',
  'classroom', 'school', 'library', 'hallway', 'rooftop', 'gym', 'stadium', 'racetrack', 'track',
  'running', 'jogging', 'stretching', 'training', 'bedroom', 'bed', 'couch', 'desk', 'mirror',
  'smartphone', 'selfie', 'taking_picture', 'camera', 'headphones', 'music', 'guitar', 'microphone',
  'stage', 'concert', 'spotlight', 'live', 'book', 'reading', 'studying', 'notebook', 'laptop',
  'cat', 'dog', 'bird', 'festival', 'lantern', 'shrine', 'christmas', 'halloween',
  'gift', 'ribbon', 'hat', 'cap', 'waving', 'peace_sign', 'pointing', 'pointing_at_viewer',
  'smile', 'laughing', 'sleeping', 'yawning', 'tired', 'sweat', 'blush', 'pout', 'wink',
  'sparkle', 'confetti', 'trophy', 'medal', 'racing_suit', 'chibi', 'smug', 'salute', 'heart_hands',
  'sitting', 'standing', 'lying', 'looking_back', 'arms_up', 'v', 'double_v', 'school_uniform',
]);

export function extractVisualSceneTags(rawTags?: string): { sceneTags: string[]; sceneHint?: string } {
  if (!rawTags) return { sceneTags: [] };
  const tokens = rawTags.toLowerCase().split(/\s+/).filter(Boolean);
  const matched: string[] = [];
  for (const t of tokens) {
    if (matched.length >= 7) break;
    if (VISUAL_SCENE_KEYWORDS.has(t)) {
      matched.push(t.replace(/_/g, ' '));
    }
  }
  const unique = Array.from(new Set(matched));
  return {
    sceneTags: unique,
    sceneHint: unique.length > 0 ? unique.join(', ') : undefined,
  };
}

/**
 * Ensures the target character is the PRIMARY/SOLO subject and no other
 * Umamusume character tag sneaks in (prevents e.g. a Vivlos Story pulling a
 * Cheval Grand drawing that merely tags Vivlos as a plushie or background cameo).
 */
function passesPrimarySoloCheck(
  rawTags: string | undefined,
  targetCharTag: string,
  allKnownUmaTags: Set<string>
): boolean {
  if (!rawTags) return true;
  const tokens = rawTags.toLowerCase().split(/\s+/).filter(Boolean);
  const tokenSet = new Set(tokens);

  if (!tokenSet.has(targetCharTag.toLowerCase())) return false;
  if (!tokenSet.has('solo')) return false;

  for (const bad of DISALLOWED_SOLO_TAGS) {
    if (tokenSet.has(bad)) return false;
  }

  // Reject if any OTHER Umamusume character tag is present
  for (const t of tokens) {
    if (t === targetCharTag.toLowerCase()) continue;
    if (allKnownUmaTags.has(t)) return false;
    if (t.endsWith('_(umamusume)')) return false;
  }

  return true;
}

function buildExcludeSet(clientExcludeIds?: string[]): Set<string> {
  const s = new Set<string>(SERVER_RECENT_IDS);
  if (clientExcludeIds) {
    for (const id of clientExcludeIds) {
      if (id) s.add(String(id));
    }
  }
  return s;
}

async function searchSafebooruSolo(
  charName: string,
  allKnownUmaTags: Set<string>,
  excludeSet: Set<string>
): Promise<SafePostImageResult | null> {
  const charTag = toBooruCharTag(charName);
  if (!charTag) return null;

  // Randomize page offset (0..4) for genuine variety across refreshes & resets
  const pages = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, 2);
  const tags = `${charTag} solo rating:general -2girls -multiple_girls -comic -4koma -manga -monochrome -plush_toy -doll`;

  for (const pid of pages) {
    const apiUrl = `https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&limit=24&pid=${pid}&tags=${encodeURIComponent(tags)}`;
    try {
      const res = await fetchWithTimeout(apiUrl, {
        headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
      });
      if (!res.ok) continue;
      const text = await res.text();
      if (!text.trim().startsWith('[')) continue;

      const items = JSON.parse(text) as Array<{
        id?: number;
        rating?: string;
        tags?: string;
        sample_url?: string;
        file_url?: string;
        width?: number;
        height?: number;
      }>;

      const candidates = items
        .filter((item) => {
          const idStr = item.id ? String(item.id) : '';
          if (idStr && excludeSet.has(idStr)) return false;
          if (item.rating && item.rating !== 'general' && item.rating !== 'g' && item.rating !== 'safe') {
            return false;
          }
          const rawUrl = item.sample_url || item.file_url || '';
          if (!rawUrl || /\.(webm|mp4|gif|zip)$/i.test(rawUrl)) return false;
          if (item.width && item.height) {
            const ratio = item.width / item.height;
            if (ratio < 0.45 || ratio > 2.3) return false;
          }
          return passesPrimarySoloCheck(item.tags, charTag, allKnownUmaTags);
        })
        .sort(() => Math.random() - 0.5)
        .slice(0, 5);

      for (const item of candidates) {
        const candidateUrl = item.sample_url || item.file_url || '';
        if (await verifyImageUrl(candidateUrl)) {
          const idStr = item.id ? String(item.id) : undefined;
          rememberServerImageId(idStr);
          const { sceneTags, sceneHint } = extractVisualSceneTags(item.tags);
          return {
            url: candidateUrl,
            credit: `Fan art via Safebooru${idStr ? ` (#${idStr})` : ''}`,
            sourceUrl: idStr
              ? `https://safebooru.org/index.php?page=post&s=view&id=${idStr}`
              : 'https://safebooru.org/',
            source: 'safebooru',
            imageId: idStr,
            sceneTags,
            sceneHint,
          };
        }
      }
    } catch {
      continue;
    }
  }
  return null;
}

async function searchDanbooruSolo(
  charName: string,
  excludeSet: Set<string>
): Promise<SafePostImageResult | null> {
  const charTag = toBooruCharTag(charName);
  if (!charTag) return null;

  const page = 1 + Math.floor(Math.random() * 4);
  const tags = `${charTag} solo rating:g`;
  const apiUrl = `https://danbooru.donmai.us/posts.json?limit=20&page=${page}&tags=${encodeURIComponent(tags)}`;

  try {
    const res = await fetchWithTimeout(apiUrl, {
      headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
    });
    if (!res.ok) return null;
    const items = (await res.json()) as Array<{
      id?: number;
      rating?: string;
      tag_count_character?: number;
      tag_string_general?: string;
      large_file_url?: string;
      file_url?: string;
      image_width?: number;
      image_height?: number;
    }>;
    if (!Array.isArray(items)) return null;

    const candidates = items
      .filter((item) => {
        const idStr = item.id ? `db_${item.id}` : '';
        if (idStr && excludeSet.has(idStr)) return false;
        if (item.rating !== 'g') return false;
        // Strict guarantee: ONLY 1 character tag on the entire illustration!
        if (typeof item.tag_count_character === 'number' && item.tag_count_character !== 1) return false;
        const url = item.large_file_url || item.file_url || '';
        if (!url || /\.(webm|mp4|gif|zip)$/i.test(url)) return false;
        const general = (item.tag_string_general || '').toLowerCase();
        if (/\b(comic|4koma|manga|monochrome|plush_toy|doll|2girls|multiple_girls)\b/.test(general)) {
          return false;
        }
        if (item.image_width && item.image_height) {
          const ratio = item.image_width / item.image_height;
          if (ratio < 0.45 || ratio > 2.3) return false;
        }
        return true;
      })
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);

    for (const item of candidates) {
      const candidateUrl = item.large_file_url || item.file_url || '';
      if (await verifyImageUrl(candidateUrl)) {
        const idStr = item.id ? `db_${item.id}` : undefined;
        rememberServerImageId(idStr);
        const { sceneTags, sceneHint } = extractVisualSceneTags(item.tag_string_general);
        return {
          url: candidateUrl,
          credit: `Fan art via Danbooru${item.id ? ` (#${item.id})` : ''}`,
          sourceUrl: item.id
            ? `https://danbooru.donmai.us/posts/${item.id}`
            : 'https://danbooru.donmai.us/',
          source: 'danbooru',
          imageId: idStr,
          sceneTags,
          sceneHint,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function searchRedditSolo(
  charName: string,
  otherNamesLower: string[],
  excludeSet: Set<string>
): Promise<SafePostImageResult | null> {
  const apiUrl = `https://www.reddit.com/r/UmaMusume/search.json?q=${encodeURIComponent(
    `"${charName}"`
  )}&restrict_sr=1&sort=top&t=year&limit=18`;
  try {
    const res = await fetchWithTimeout(apiUrl, {
      headers: { 'User-Agent': 'UmaX-Social-App/1.0 (community fanart lookup)' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      data?: {
        children?: Array<{
          data?: {
            id?: string;
            title?: string;
            over_18?: boolean;
            permalink?: string;
            url_overridden_by_dest?: string;
            post_hint?: string;
            link_flair_text?: string;
          };
        }>;
      };
    };
    const targetLower = charName.toLowerCase();
    const candidates = (data.data?.children || [])
      .map((c) => c.data)
      .filter((p): p is NonNullable<typeof p> => {
        if (!p || p.over_18) return false;
        const idStr = p.id ? `rd_${p.id}` : '';
        if (idStr && excludeSet.has(idStr)) return false;
        const imgUrl = p.url_overridden_by_dest || '';
        if (!imgUrl.startsWith('https://i.redd.it/')) return false;
        if (/\.(gif|mp4|webm)$/i.test(imgUrl)) return false;
        const title = (p.title || '').toLowerCase();
        if (!title.includes(targetLower)) return false;
        // Skip meme/comic/cosplay/multi-character posts
        if (/\b(meme|comic|manga|tier|pull|gacha|cosplay|plush|figure|merch|edit)\b/.test(title)) {
          return false;
        }
        const flair = (p.link_flair_text || '').toLowerCase();
        if (/meme|fluff|discussion|guide|news|question/.test(flair)) return false;
        // Ensure no OTHER Umamusume name is also featured in the title
        for (const other of otherNamesLower) {
          if (other !== targetLower && other.length >= 5 && title.includes(other)) {
            return false;
          }
        }
        return true;
      })
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    for (const p of candidates) {
      const candidateUrl = p.url_overridden_by_dest || '';
      if (await verifyImageUrl(candidateUrl)) {
        const idStr = p.id ? `rd_${p.id}` : undefined;
        rememberServerImageId(idStr);
        return {
          url: candidateUrl,
          credit: `Fan art via Reddit r/UmaMusume${p.id ? ` (#${p.id})` : ''}`,
          sourceUrl: p.permalink ? `https://www.reddit.com${p.permalink}` : 'https://www.reddit.com/r/UmaMusume/',
          source: 'reddit',
          imageId: idStr,
          sceneTags: [],
          sceneHint: p.title ? p.title.slice(0, 80) : undefined,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function searchZerochanSolo(
  charName: string,
  excludeSet: Set<string>
): Promise<SafePostImageResult | null> {
  const cleanName = charName.replace(/\([^)]*\)/g, '').trim();
  if (!cleanName) return null;
  const page = 1 + Math.floor(Math.random() * 2);
  const apiUrl = `https://www.zerochan.net/${encodeURIComponent(cleanName)}?json&p=${page}&l=14`;
  try {
    const res = await fetchWithTimeout(apiUrl, {
      headers: { 'User-Agent': 'UmaX-Social-App/1.0' },
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('json')) return null;
    const data = (await res.json()) as {
      items?: Array<{
        id?: number;
        width?: number;
        height?: number;
        tag?: string;
        tags?: string[];
        thumbnail?: string;
      }>;
    };
    const items = (data.items || [])
      .filter((it) => {
        const idStr = it.id ? `zc_${it.id}` : '';
        if (idStr && excludeSet.has(idStr)) return false;
        const primary = (it.tag || '').toLowerCase();
        if (!primary.includes(cleanName.toLowerCase())) return false;
        const url = (it.thumbnail || '').replace('/240/', '/600/');
        return url.startsWith('https://static.zerochan.net/');
      })
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    for (const it of items) {
      const candidateUrl = (it.thumbnail || '').replace('/240/', '/600/');
      if (await verifyImageUrl(candidateUrl)) {
        const idStr = it.id ? `zc_${it.id}` : undefined;
        rememberServerImageId(idStr);
        const { sceneTags, sceneHint } = extractVisualSceneTags((it.tags || []).join(' '));
        return {
          url: candidateUrl,
          credit: `Fan art via Zerochan${it.id ? ` (#${it.id})` : ''}`,
          sourceUrl: it.id ? `https://www.zerochan.net/${it.id}` : 'https://www.zerochan.net/',
          source: 'zerochan',
          imageId: idStr,
          sceneTags,
          sceneHint,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

function extractSceneryQuery(postText: string): string | null {
  const lower = postText.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/\b(parfait|strawberry cake|shortcake|ice cream|sundae)\b/, 'strawberry parfait dessert'],
    [/\b(ramen|udon|soba|tonkotsu)\b/, 'japanese ramen bowl'],
    [/\b(coffee|latte|espresso|cappuccino|café)\b/, 'latte art cafe coffee'],
    [/\b(matcha|green tea|barley tea)\b/, 'japanese matcha tea'],
    [/\b(sunset|golden hour|evening sky)\b/, 'sunset sky clouds'],
    [/\b(stars|night sky|constellation|stargaz\w*)\b/, 'night sky stars japan'],
    [/\b(rain|raining|umbrella|puddle|downpour)\b/, 'rainy street japan'],
    [/\b(sakura|cherry blossom)\b/, 'cherry blossom japan'],
    [/\b(tokyo racecourse|grandstand|paddock|derby day)\b/, 'Tokyo Racecourse'],
    [/\b(shibuya|akihabara|harajuku)\b/, 'Tokyo street evening'],
    [/\b(bento|onigiri|rice ball)\b/, 'japanese bento lunch'],
    [/\b(burger|hamburger)\b/, 'japanese burger lunch'],
    [/\b(chanko|stew|hot pot)\b/, 'japanese hot pot stew'],
  ];
  for (const [re, query] of rules) {
    if (re.test(lower)) return query;
  }
  return null;
}

async function searchWikimediaImage(query: string): Promise<SafePostImageResult | null> {
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(
    query
  )}&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1200&format=json&origin=*`;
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
            }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages || {}).sort(() => Math.random() - 0.5);
    for (const page of pages.slice(0, 4)) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (!info.mime || !['image/jpeg', 'image/png', 'image/webp'].includes(info.mime)) continue;
      const url = info.thumburl || info.url || '';
      if (await verifyImageUrl(url)) {
        return {
          url,
          credit: `Photo via Wikimedia Commons`,
          sourceUrl: info.descriptionurl || 'https://commons.wikimedia.org/',
          source: 'wikimedia',
          sceneHint: query,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function findSafeMultiSourceImage(params: {
  charName: string;
  postText?: string;
  allKnownUmaTags: Set<string>;
  allKnownUmaNamesLower: string[];
  excludeIds?: string[];
  timeoutMs?: number;
}): Promise<SafePostImageResult | null> {
  const { charName, postText = '', allKnownUmaTags, allKnownUmaNamesLower, excludeIds, timeoutMs = 4200 } = params;
  const excludeSet = buildExcludeSet(excludeIds);

  // Scenery override only when user explicitly posts about scenery & no charName
  const sceneryQuery = extractSceneryQuery(postText);
  if (!charName && sceneryQuery) {
    return await searchWikimediaImage(sceneryQuery);
  }

  // Shuffle source priority for genuine visual variety (Danbooru & Safebooru lead; Reddit & Zerochan diversify!)
  const primaryOrder: Array<'danbooru' | 'safebooru' | 'reddit' | 'zerochan'> =
    Math.random() < 0.48
      ? ['danbooru', 'safebooru', 'reddit', 'zerochan']
      : Math.random() < 0.85
        ? ['safebooru', 'danbooru', 'reddit', 'zerochan']
        : ['reddit', 'safebooru', 'danbooru', 'zerochan'];

  const runSearch = async (): Promise<SafePostImageResult | null> => {
    for (const src of primaryOrder) {
      let result: SafePostImageResult | null = null;
      if (src === 'danbooru') {
        result = await searchDanbooruSolo(charName, excludeSet);
      } else if (src === 'safebooru') {
        result = await searchSafebooruSolo(charName, allKnownUmaTags, excludeSet);
      } else if (src === 'reddit') {
        result = await searchRedditSolo(charName, allKnownUmaNamesLower, excludeSet);
      } else if (src === 'zerochan') {
        result = await searchZerochanSolo(charName, excludeSet);
      }
      if (result) return result;
    }
    if (sceneryQuery) {
      return await searchWikimediaImage(sceneryQuery);
    }
    return null;
  };

  try {
    return await Promise.race([
      runSearch(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
  } catch {
    return null;
  }
}

// Keep lightweight cache check available for scenery lookups if needed
export function getCachedScenery(key: string): SafePostImageResult | null | undefined {
  const entry = IMAGE_CACHE.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.ts > IMAGE_CACHE_TTL_MS) {
    IMAGE_CACHE.delete(key);
    return undefined;
  }
  return entry.value;
}
