const RECENT_IMAGE_IDS_KEY = 'umax_recent_image_ids_v1';
const MAX_RECENT_IMAGE_IDS = 80;

export interface PlayerStoryLikeParams {
  playerFollowers: number;
  aura?: number;
  humor?: number;
  hasAuthorReply?: boolean;
  umaReplyCount?: number;
  parentStoryAuthorFollowers?: number;
}

/**
 * Scales player Story comment likes realistically from the player's actual follower
 * count (~10%–35%+ of playerFollowers), adjusted by Aura, Humor, and whether the
 * Story author or other Umas replied.
 * Example: a 10,000-follower player pulls ~1,500–4,200+ likes instead of ~400.
 */
export function computePlayerStoryCommentLikes(params: PlayerStoryLikeParams): number {
  const followers = Math.max(100, params.playerFollowers || 10_000);
  const aura = Math.max(0, Math.min(100, params.aura ?? 50));
  const humor = Math.max(0, Math.min(100, params.humor ?? 50));

  // Base engagement: 10% at low Aura/Humor up to ~26% at high Aura/Humor
  const statFactor = (aura * 0.55 + humor * 0.45) / 100; // 0.0 -> 1.0
  let rate = 0.10 + statFactor * 0.16;

  // Story author / Uma engagement visibility boost
  if (params.hasAuthorReply) rate += 0.06;
  if ((params.umaReplyCount ?? 0) > 0) {
    rate += Math.min(0.08, (params.umaReplyCount ?? 0) * 0.025);
  }
  if ((params.parentStoryAuthorFollowers ?? 0) >= 1_500_000) {
    rate += 0.04;
  } else if ((params.parentStoryAuthorFollowers ?? 0) >= 500_000) {
    rate += 0.02;
  }

  // Natural jitter (±15%)
  const jitter = 0.85 + Math.random() * 0.3;
  const raw = Math.round(followers * rate * jitter);
  return Math.max(15, Math.min(950_000, raw));
}

/**
 * Keeps random low-follower NPC Story comment likes realistically below the player's.
 */
export function computeNpcStoryCommentLikes(playerCommentLikes: number): number {
  const ratio = 0.04 + Math.random() * 0.14;
  return Math.max(4, Math.min(Math.max(20, Math.round(playerCommentLikes * 0.45)), Math.round(playerCommentLikes * ratio)));
}

/**
 * Rolling localStorage tracker of recently used fanart IDs/URLs so resets don't repeat images.
 */
export function loadRecentImageIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_IMAGE_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(-MAX_RECENT_IMAGE_IDS)
      : [];
  } catch {
    return [];
  }
}

export function rememberImageIds(ids: string[]): void {
  if (!ids || ids.length === 0) return;
  try {
    const existing = loadRecentImageIds();
    const seen = new Set(existing);
    for (const id of ids) {
      if (id && !seen.has(id)) {
        seen.add(id);
        existing.push(id);
      }
    }
    localStorage.setItem(
      RECENT_IMAGE_IDS_KEY,
      JSON.stringify(existing.slice(-MAX_RECENT_IMAGE_IDS))
    );
  } catch {
    // ignore storage errors
  }
}

export function extractImageDedupKey(url?: string, credit?: string): string | null {
  if (credit) {
    const m = credit.match(/#([A-Za-z0-9_-]+)/);
    if (m) return m[1];
  }
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.pathname.split('/').pop() || url.slice(-48);
  } catch {
    return url.slice(-48);
  }
}
