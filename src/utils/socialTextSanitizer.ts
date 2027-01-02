const ATTACHMENT_BRACKET_RE =
  /\[\s*(?:sending|attached|attachment|image|photo|selfie|pic|picture|video|sticker|gif|media|audio|voice|clip|alt|caption|tags?|metadata|booru)\b[^\]]*\]/gi;

// Matches labeled metadata snippets such as:
//   "visible photo tags: [blush, dress, hat, smile]"
//   "photo shows [1girl, solo, smile]"
//   "(tags: blush, dress, hat)"
//   "image tags: blush, dress, smile"
const LABELED_METADATA_RE =
  /(?:^|\s)[(\[]?\s*(?:visible\s+photo\s+tags|photo\s+tags|image\s+tags|photo\s+shows|attached\s+photo\s+visual\s+details|visual\s+tags|tags|metadata)\s*:\s*(?:\[[^\]]*\]|[^.!?\n()[\]]{3,160})\s*[)\]]?/gi;

// Matches standalone bracketed comma-separated tag lists such as:
//   "[blush, dress, hat, smile]"
//   "[1girl, solo, horse ears, ribbon, smile]"
// Preserves normal prose/labels like "[G1]", "[Update]", "[Breaking]", "[Arima Kinen]".
const COMMA_TAG_LIST_BRACKET_RE =
  /\[\s*([a-z0-9_'-]+(?:\s+[a-z0-9_'-]+){0,3}(?:\s*,\s*[a-z0-9_'-]+(?:\s+[a-z0-9_'-]+){0,3})+)\s*\]/gi;

const KNOWN_SINGLE_META_TAGS = new Set([
  'blush',
  'smile',
  'smiling',
  'grin',
  'wink',
  'hat',
  'dress',
  'uniform',
  'school_uniform',
  'swimsuit',
  'kimono',
  'maid',
  'selfie',
  'portrait',
  'solo',
  '1girl',
  '2girls',
  'chibi',
  'monochrome',
  'looking_at_viewer',
  'open_mouth',
  'closed_eyes',
  'horse_ears',
  'horse_girl',
  'animal_ears',
  'long_hair',
  'short_hair',
  'twintails',
  'ponytail',
  'ribbon',
  'bow',
  'gloves',
  'boots',
  'outdoors',
  'indoors',
  'background',
  'simple_background',
  'white_background',
]);

/**
 * Removes leaked image-generation / booru / attachment metadata tags such as
 * "[blush, dress, hat, smile]" or "visible photo tags: [...]" from visible
 * social feed captions, replies, and story text while preserving natural text,
 * mentions, hashtags, URLs, and normal labels like "[G1]" or "[Update]".
 */
export function stripImageMetadataTags(text: string): string {
  if (!text) return '';
  let out = String(text);

  // Strip explicit bracket attachment placeholders and labeled metadata clauses
  out = out.replace(ATTACHMENT_BRACKET_RE, ' ');
  out = out.replace(LABELED_METADATA_RE, (match) => {
    const leadingSpace = /^\s/.test(match) ? ' ' : '';
    return leadingSpace;
  });

  // Strip bracketed comma-separated tag lists (only when items look like raw tags, not sentences)
  out = out.replace(COMMA_TAG_LIST_BRACKET_RE, (full, inner: string) => {
    const parts = inner
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length < 2) return full;
    // Reject if any segment contains uppercase sentence words with > 1 word where it looks like a proper title list
    // (e.g. "[Tokyo Racecourse, Nakayama Racecourse]"). Allow booru lowercase/underscore tags or known tags.
    const looksLikeMetadataList = parts.every((part) => {
      const hasSentencePunct = /[.!?;:]/.test(part);
      if (hasSentencePunct) return false;
      const isLowerOrSlug = part === part.toLowerCase() || part.includes('_');
      return isLowerOrSlug;
    });
    return looksLikeMetadataList ? ' ' : full;
  });

  // Strip standalone single-token bracketed booru tags (e.g. "[blush]", "[1girl]", "[horse_ears]")
  out = out.replace(/\[\s*([a-z0-9_'-]+)\s*\]/g, (full, token: string) => {
    const normalized = token.toLowerCase().trim();
    if (KNOWN_SINGLE_META_TAGS.has(normalized)) return ' ';
    if (normalized.includes('_') && normalized.length >= 4) return ' ';
    return full;
  });

  // Clean up spacing and dangling empty wrappers/punctuation left behind by stripping
  out = out
    .replace(/\(\s*\)/g, ' ')
    .replace(/\[\s*\]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.;!?])/g, '$1')
    .replace(/([,;:])\s*([.!?])/g, '$2')
    .replace(/^[,;:\s—-]+(?=\S)/, '')
    .replace(/\s+[,;:-]\s*$/, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return out;
}
