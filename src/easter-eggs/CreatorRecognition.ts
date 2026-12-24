/**
 * Creator Recognition module (shared between server and client).
 *
 * Security invariants:
 *  - NEVER trust a username, handle, display name, or DM message as proof of creator identity.
 *  - Server-side session verification (`isVerifiedCreator`) is the ONLY authoritative source.
 *  - Characters do NOT automatically know the user is the creator even when logged into the
 *    verified creator account. They learn ONLY after the creator explicitly reveals it in that
 *    specific character's DM inside the current universe.
 */

export const CREATOR_CANONICAL_USERNAME = 'sahnenmann';
export const CREATOR_CANONICAL_HANDLE = 'sahnenmann';
/** Legacy misspelled alias kept strictly blocked for non-creators to prevent impersonation. */
export const LEGACY_CREATOR_HANDLES = ['sahnemann'] as const;

const CONFUSABLE_CHAR_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  '$': 's',
  'а': 'a',
  'е': 'e',
  'о': 'o',
  'р': 'p',
  'с': 'c',
  'х': 'x',
  'н': 'h',
  'м': 'm',
  'і': 'i',
  'α': 'a',
  'ε': 'e',
  'ν': 'n',
  'η': 'n',
  'μ': 'm',
  'σ': 's',
};

export function normalizeIdentityToken(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase();
}

export function foldConfusables(raw: string): string {
  const norm = normalizeIdentityToken(raw).replace(/[^a-z0-9\u0370-\u04ff]/g, '');
  let out = '';
  for (const ch of norm) {
    out += CONFUSABLE_CHAR_MAP[ch] ?? ch;
  }
  return out;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

/**
 * Returns true if the requested public handle matches the reserved canonical creator handle
 * `@sahnenmann`, the legacy misspelled alias `@sahnemann`, or obvious capitalization /
 * punctuation / homoglyph / leetspeak / near-typo bypass attempts.
 */
export function isReservedCreatorHandle(rawHandle: string): boolean {
  const folded = foldConfusables(rawHandle);
  if (!folded) return false;

  const exactBlocked = new Set([
    'sahnenmann',
    'sahnemann',
    'sahneman',
    'sahnenman',
    'sahnemannr',
    'sahnenmannr',
    'the_sahnenmann',
    'real_sahnenmann',
    'realsahnenmann',
    'officialsahnenmann',
    'official_sahnenmann',
    'umaxsahnenmann',
    'the_sahnemann',
    'real_sahnemann',
    'realsahnemann',
    'officialsahnemann',
    'official_sahnemann',
    'umaxsahnemann',
  ]);
  if (exactBlocked.has(folded)) return true;

  // Catch punctuation/suffix bypasses that wrap the reserved stem
  if (folded.includes('sahnenmann') || folded.includes('sahnemann')) return true;

  // Catch 1-character typo imitation on the core handle/username or legacy alias
  if (folded.length >= 8 && folded.length <= 12) {
    if (levenshtein(folded, CREATOR_CANONICAL_HANDLE) <= 1) return true;
    if (levenshtein(folded, CREATOR_CANONICAL_USERNAME) <= 1) return true;
    for (const legacy of LEGACY_CREATOR_HANDLES) {
      if (levenshtein(folded, legacy) <= 1) return true;
    }
  }

  return false;
}

/**
 * Returns true ONLY when the active persona handle strictly matches the official
 * canonical creator handle `@sahnenmann` (case-insensitive, stripping leading `@`).
 * Secondary personas under the creator account (e.g., `@chud`) return false so they
 * remain ordinary personas without creator privileges or reveals.
 */
export function isCanonicalCreatorPersonaHandle(rawHandle: string | undefined | null): boolean {
  if (!rawHandle) return false;
  return normalizeIdentityToken(rawHandle) === CREATOR_CANONICAL_HANDLE;
}

export interface CreatorClaimDetection {
  isClaimingCreator: boolean;
  isPlayfulJoke: boolean;
  confidence: 'none' | 'joke' | 'direct';
}

const DIRECT_CLAIM_PATTERNS: RegExp[] = [
  /\b(i am|i'm|im|this is|actually i'm|actually im)\s+(the\s+|your\s+)?(real\s+|true\s+|actual\s+|original\s+)?(creator|developer|dev|maker|author|owner|founder|programmer)\s+(of\s+|who\s+(built|made|created|coded|developed|designed)\s+)(umax|this app|this platform|this site|this game|this world|you|everything here)\b/i,
  /\b(i\s+(created|made|built|developed|coded|programmed|designed)\s+(umax|this app|this platform|this game|this whole platform|this entire platform|this entire app|this website))\b/i,
  /\b(i am|i'm|im)\s+@?(sahnenmann|sahnemann)\b/i,
  /\b(recognize|treat|call|acknowledge)\s+me\s+(as|like)\s+(the\s+|your\s+)?(real\s+)?(creator|developer|dev|maker)\b/i,
  /\b(my username is|my real handle is|my account is)\s+@?(sahnenmann|sahnemann)\b/i,
  /\b(developer-san|dev-san)\b.*\b(that'?s me|it'?s me|i am)\b/i,
  /\b(i am|i'm|im)\s+(your\s+)?(real\s+)?(developer|dev|creator)\b/i,
  /\b(yo soy|soy)\s+(el\s+|tu\s+)?(creador|desarrollador|programador|dueño)\s+(de\s+)?(umax|esta app|esta plataforma)?\b/i,
];

const JOKE_MARKERS_RE =
  /\b(jk|j\/k|just kidding|kidding|joking|haha+|lol|lmao|rofl|imagine if|what if i|pretend|hypothetically|sarcasm|\/s|broma|chiste)\b/i;

export function detectCreatorClaim(messageText: string): CreatorClaimDetection {
  const text = (messageText || '').trim();
  if (!text) {
    return { isClaimingCreator: false, isPlayfulJoke: false, confidence: 'none' };
  }

  const matched = DIRECT_CLAIM_PATTERNS.some((re) => re.test(text));
  if (!matched) {
    return { isClaimingCreator: false, isPlayfulJoke: false, confidence: 'none' };
  }

  const isPlayfulJoke = JOKE_MARKERS_RE.test(text);
  return {
    isClaimingCreator: true,
    isPlayfulJoke,
    confidence: isPlayfulJoke ? 'joke' : 'direct',
  };
}

export interface CreatorRecognitionOutcome {
  /** 'none' | 'verified_reveal' | 'already_known' | 'joke_claim' | 'fake_claim' */
  status: 'none' | 'verified_reveal' | 'already_known' | 'joke_claim' | 'fake_claim';
  /** True ONLY when the authenticated creator account revealed identity to this character */
  shouldMarkCharacterKnowsCreator: boolean;
  /** True if the character already knew and should continue honoring the reveal naturally */
  characterKnowsCreator: boolean;
}

/**
 * Evaluates creator recognition state strictly from server-verified account authority
 * plus this individual character's local `knowsCreator` flag in the current universe.
 */
export function evaluateCreatorRecognition(params: {
  messageText: string;
  isVerifiedCreator: boolean;
  characterAlreadyKnowsCreator: boolean;
  /**
   * True when the request comes from the authenticated creator account while actively
   * using a non-`@sahnenmann` secondary persona (e.g., `@chud`). Secondary personas
   * are treated as ordinary personas: no creator verification/reveal, and no
   * fake-creator penalty against the creator's own account.
   */
  isSecondaryCreatorPersona?: boolean;
}): CreatorRecognitionOutcome {
  const {
    messageText,
    isVerifiedCreator,
    characterAlreadyKnowsCreator,
    isSecondaryCreatorPersona = false,
  } = params;
  const detection = detectCreatorClaim(messageText);

  if (isSecondaryCreatorPersona) {
    return {
      status: 'none',
      shouldMarkCharacterKnowsCreator: false,
      characterKnowsCreator: false,
    };
  }

  if (isVerifiedCreator) {
    if (characterAlreadyKnowsCreator) {
      return {
        status: 'already_known',
        shouldMarkCharacterKnowsCreator: false,
        characterKnowsCreator: true,
      };
    }
    if (detection.isClaimingCreator) {
      return {
        status: 'verified_reveal',
        shouldMarkCharacterKnowsCreator: true,
        characterKnowsCreator: true,
      };
    }
    // Crucial rule: characters MUST NOT automatically know creator identity before revelation!
    return {
      status: 'none',
      shouldMarkCharacterKnowsCreator: false,
      characterKnowsCreator: false,
    };
  }

  // Non-creator account: NEVER grant creator recognition!
  if (detection.isClaimingCreator) {
    return {
      status: detection.isPlayfulJoke ? 'joke_claim' : 'fake_claim',
      shouldMarkCharacterKnowsCreator: false,
      characterKnowsCreator: false,
    };
  }

  return {
    status: 'none',
    shouldMarkCharacterKnowsCreator: false,
    characterKnowsCreator: false,
  };
}
