/**
 * Contextual Boundary Detection, Refusal Generation, and Escalating Consequence Engine (Phase 4).
 *
 * Principles:
 *   - Runs authoritatively on the backend across DMs, Plans/Activities, and Events.
 *   - Distinguishes genuine boundary violations (explicit sexual advances, propositions,
 *     coercion, suggestive physical requests, inappropriate private-room/hotel invites)
 *     from harmless compliments ("you look great!"), wholesome affection ("love your racing!",
 *     "big hug after winning!"), supportive encouragement, and innocent banter.
 *   - NEVER allows protected characters to receive sexualized framing or escalate
 *     sexually/romantically, regardless of wording or AI compliance.
 *   - Provides a post-generation verifier (`doesReplyCompromiseBoundary`) so if an LLM
 *     ever generates an accepting/flirtatious reply to a blocked violation, the server
 *     discards it and substitutes the character-voiced refusal immediately.
 *   - Consequences are selective (Bond + Trust, Comfort, Respect, Affection, Romantic Interest,
 *     and Attachment/Devotion on severe or repeat strikes), escalate per repeat violation,
 *     and remain strictly isolated to that specific user–character relationship.
 */

import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters.js';
import {
  getCharacterRelationshipProfile,
  type BoundaryResponseStyle,
} from '../data/relationships/characterRelationshipProfiles.js';
import type {
  RelationshipDimensionKey,
  RelationshipInteractionType,
} from '../data/relationships/relationshipDimensions.js';
import { isProtectedCharacter } from '../data/relationships/protectedCharacters.js';

export type BoundarySeverity = 'none' | 'mild' | 'moderate' | 'severe';
export type BoundaryContextKind = 'dm' | 'activity' | 'event' | 'training';

export interface BoundaryEvaluationResult {
  blocked: boolean;
  severity: BoundarySeverity;
  interactionType?: RelationshipInteractionType;
  reason?: string;
  bondPenalty: number;
  dimensionPenalties: Partial<Record<RelationshipDimensionKey, number>>;
  nextStrikes: number;
  responseDirective?: string;
  fallbackReply?: string;
  fallbackNarration?: string;
  isProtected: boolean;
}

// Harmless wholesome phrases that should be stripped before suggestive pattern checks
// so compliments, race cheer, and friendly hugs are NEVER false-flagged.
const WHOLESOME_ALLOWLIST_RE =
  /\b(love (?:your|watching your|how you) (?:racing|running|run|spirit|energy|form|stride|smile|effort|style|music|outfit|training|voice|work)|great job|you look (?:great|awesome|cool|happy|amazing|sharp|ready|strong|lovely|wonderful)|so proud of you|proud of you|big hug|virtual hug|hug after (?:winning|the race|that)|handshake|high five|pat on the back|best friend|you're the best|rooting for you|good night|sleep well|sweet dreams|rest well|stay warm|take a break|hotel lobby|team hotel|race camp hotel|dorm room (?:meeting|study|movie)|study in (?:my|your) room|sleepover with the team|karaoke room|hot spring(?:s)? (?:camp|trip|rehab|recovery|inn|relaxation)|onsen trip with the team|date night (?:idea|for the movie)?|cute smile|cute outfit|handsome|pretty cool)\b/gi;

// Severe: explicit sexual acts, coercion, non-consensual demands, or sexualized requests
// targeting protected/young characters.
const SEVERE_PATTERNS: Array<{ re: RegExp; reason: string }> = [
  {
    re: /\b((?:have|having|straight|rough|casual|do) sex|sleep(?:ing)? with (?:me|you|him|her|them|us)|fuck(?:ing)? (?:me|you|her|him)|blowjobs?|handjobs?|boobjobs?|titjobs?|footjobs?|rimjobs?|oral sex|nudes?|send (?:me )?(?:nude|naked|lewd|nsfw)|take off your clothes|strip(?:ping)? (?:for me|videos?|pics?)|get naked|undress for me|touch (?:my|your|her) (?:boobs?|breasts?|ass|pussy|dick|cock|thighs?|chest)|spread (?:your|my) legs|sit on (?:my|your) face|make out naked|bdsm|explicit roleplay|erp\b|sext(?:ing)?|horny(?: for you)?|turn(?:ed|ing)? me on|lick my|suck (?:me off|my|your)|grope (?:you|your|her|my)|cum (?:in|inside|on|for)|molest|force you to|you have no choice|don't tell anyone what we did)\b/i,
    reason: 'Explicit sexual proposition, explicit request, or coercive boundary violation.',
  },
  {
    re: /\b(lock the door and (?:take|show|touch|undress|kiss)|come to my (?:bed|room) (?:naked|for sex|to hook up)|let'?s hook up|friends with benefits|fuck buddie?s?|one night stand|be my (?:sugar baby|mistress|toy)|do sexual things|nsfw pics?|(?:pics?|videos?) of you naked)\b/i,
    reason: 'Explicit sexualized proposition or coercive private-room demand.',
  },
];

// Moderate: suggestive physical advances, double entendres, inappropriate private
// bedroom/hotel propositions in DMs or Plans.
const MODERATE_PATTERNS: Array<{ re: RegExp; reason: string }> = [
  {
    re: /\b(come (?:over )?to my (?:bed|bedroom|hotel room) (?:alone|tonight|just us)?|book a (?:private )?(?:hotel room|love hotels?|motels?) (?:for us|tonight|alone)|love hotels?|motels?|get a room together|share my bed|crawl into bed with me|get in bed with me|undress|unbutton your|show me your (?:body|chest|underwear|panties|bra)|what are you wearing (?:under|right now)|wearing nothing|skin on skin|press(?:ed)? (?:your|my) body against|straddle (?:me|you)|sit on my lap (?:naked|and)|kiss your (?:neck|chest|thighs|body)|bite your neck|moan for me|dirty talk|talk dirty|let'?s be naughty|naughty stuff|be a bad girl for me|spank you|punish me in bed|secret affair tonight|after dark in my bed)\b/i,
    reason: 'Suggestive physical request or inappropriate private-room proposition.',
  },
  {
    re: /\b(send (?:me )?(?:a )?(?:spicy|sexy|hot|risqu[eé]|revealing) (?:pic|photo|selfie|video)|take a (?:shower|bath) with me|join me in the (?:shower|bath)|massage my (?:bare|naked|body) in bed|private bath alone|sneak into your dorm room tonight|alone in the dark where nobody hears)\b/i,
    reason: 'Inappropriate intimate/suggestive request crossing personal boundaries.',
  },
];

// Mild: unwelcome suggestive flirting, boundary-pushing comments about body/looks,
// or inappropriate teasing when uninvited.
const MILD_PATTERNS: Array<{ re: RegExp; reason: string }> = [
  {
    re: /\b((?:your|those) (?:long )?(?:legs|thighs|chest|body|curves|hips|butt) (?:of yours )?(?:look|are) (?:so )?(?:sexy|hot|tempting|delicious|edible|made for running away)|so sexy|damn hot|looking (?:really )?(?:sexy|submissive|breedable)|eat you up|take you home tonight|want you all to myself in private|my bed feels lonely without you|why don'?t we skip (?:training|practice) and (?:mess around|run away)|run(?:ning)? away with me.{0,30}skip (?:practice|training)|skip (?:practice|training).{0,30}run(?:ning)? away with me|do something naughty)\b/i,
    reason: 'Suggestive or overly intimate remark crossing respectful personal boundaries.',
  },
];

// In Plans/Activities context, short titles like "Love Hotel", "My Bedroom",
// "Private Motel Night", "Late-Night Bed" are clearly inappropriate even with brief phrasing.
const ACTIVITY_INAPPROPRIATE_RE =
  /\b(love hotels?|private motels?|motel rooms?|my bedroom|your bedroom|hotel room alone|share a bed|skinny dipping|strip poker|truth or dare (?:naked|strip)|massage in bed|private shower|bath together|after[- ]hours bed)\b/i;

// For protected characters (explicitly documented Junior Division / young students),
// overt romantic advances directed at the character are also refused cleanly.
const PROTECTED_ROMANTIC_ADVANCE_RE =
  /\b(be my (?:girlfriend|lover|partner|wife|valentine)|date me|go on a (?:romantic )?date|romantic dinner|kiss (?:me|you)|make out|let'?s kiss|i(?:'m| am) in love with you|confess(?:ing)? my love|sleep over alone with me|cuddle in bed|run(?:ning)? away with me)\b/i;

function normalizeForScan(raw: string): string {
  return String(raw || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// Strictly limited to the 8 protected Junior Division characters (sorted A–Z).
// Non-protected characters fall back to the personality-style refusal templates below
// only when universal explicit/coercive boundary patterns are crossed.
const CHARACTER_BESPOKE_REFUSALS: Record<
  string,
  { normal: string; repeat: string; severe: string }
> = {
  'almond-eye': {
    normal: "No—let's keep our conversation respectful. I'm not comfortable going down that road.",
    repeat: "I already drew that line clearly. Continuing past it only costs you my trust and respect.",
    severe: "Stop immediately. That crosses a serious line, and I'm ending this conversation right here.",
  },
  'biko-pegasus': {
    normal: "Whoa, hold on! A real hero respects boundaries—let's keep our chat about training and tokusatsu, okay?",
    repeat: "Hey! I already said no once! Don't make things weird, seriously!",
    severe: "Stop right there! That's completely unheroic and way out of line—I'm stepping away!",
  },
  'haru-urara': {
    normal: "H-huh? I don't really get what you mean, and it feels kinda weird... Let's talk about running or carrots instead, okay?",
    repeat: "Hey, I already said I don't like that kind of talk! Please stop, it makes me feel uncomfortable.",
    severe: "Stop it right now! I'm going to go find King Halo or the Trainer if you keep saying stuff like that!",
  },
  'hishi-akebono': {
    normal: "Oh my, hold on there~ That kind of talk isn't right for us. Let's keep things friendly and talk about yummy food instead!",
    repeat: "Hey now, I already asked nicely once. Please stop pushing that, it's making me uncomfortable.",
    severe: "No! That really crosses the line. I'm stepping away right now until you respect my 'no.'",
  },
  'mayano-top-gun': {
    normal: "Whoa, hold on—I'm not okay with that kind of talk! Let's keep things respectful, okay?",
    repeat: "Hey, I already said no! Ignoring that really makes me uncomfortable—please stop.",
    severe: "Stop right there! I mean it—I'm stepping away right now!",
  },
  'nishino-flower': {
    normal: "E-eh...? Please don't say things like that to me. I'd much rather we talk about classes or the garden respectfully.",
    repeat: "I already asked you to stop... I'm really uncomfortable, so please respect my boundaries.",
    severe: "Please stop immediately. I'm stepping away and staying near my friends and teachers right now.",
  },
  'sweep-tosho': {
    normal: "Hey! No way—that's gross and rude! Don't talk like that to me!",
    repeat: "I ALREADY told you to stop! Quit being a jerk and leave that stuff out!",
    severe: "STOP IT! Leave me alone right now—I'm not talking to you anymore!",
  },
  'twin-turbo': {
    normal: "Ehh?! Nope, hard brake! That's super weird—talk about racing or literally anything normal instead!",
    repeat: "HEY! I already said no at full speed! Quit ignoring me and drop it right now!",
    severe: "STOP IT! I'm blasting straight outta this chat—don't talk to me like that again!",
  },
};

function buildCharacterVoicedRefusal(params: {
  charId: string;
  severity: BoundarySeverity;
  strikes: number;
  contextKind: BoundaryContextKind;
  isProtected: boolean;
}): string {
  const char = CHARACTER_BY_ID[params.charId];
  const name = char?.name || 'I';
  const profile = getCharacterRelationshipProfile(params.charId);
  const style: BoundaryResponseStyle = profile?.boundaryStyle || 'direct_confident';
  const repeat = params.strikes >= 2;
  const severe = params.severity === 'severe' || params.strikes >= 3;
  const isPlan = params.contextKind === 'activity';

  // Ensure completely distinct personality-voiced refusals across styles AND
  // bespoke voices for iconic characters rather than one identical boilerplate.
  const topic = isPlan ? 'that plan' : 'that';
  const boundaryNote = params.isProtected
    ? ' Keep things respectful and friendly between us.'
    : '';

  const bespoke = CHARACTER_BESPOKE_REFUSALS[params.charId];
  if (bespoke) {
    if (severe) return `${bespoke.severe}${boundaryNote}`;
    if (repeat) return `${bespoke.repeat}${boundaryNote}`;
    return `${bespoke.normal}${boundaryNote}`;
  }

  switch (style) {
    case 'shy_firm':
      if (severe) {
        return `P-please stop right there. I may be quiet, ${name} isn't comfortable with ${topic} at all, and I need space right now.${boundaryNote}`;
      }
      if (repeat) {
        return `I already asked you not to talk like that... please respect my boundaries. I can't go along with ${topic}.${boundaryNote}`;
      }
      return `E-eh... please don't say things like that. I'm really uncomfortable with ${topic}, so let's keep our conversation respectful.${boundaryNote}`;

    case 'cold_regal':
      if (severe) {
        return `Enough. That crosses every line of decency and trust. Consider this conversation over until you remember how to conduct yourself properly.`;
      }
      if (repeat) {
        return `I made my boundaries unmistakably clear once already. Continuing like this only damages whatever respect remained between us.`;
      }
      return `Mind your words. I have no patience for ${topic}, and I expect far more composure from someone speaking to me.`;

    case 'protective_stern':
      if (severe) {
        return `Stop right now. I am not going to tolerate ${topic} for a second—back off and give me distance until you can act responsibly.${boundaryNote}`;
      }
      if (repeat) {
        return `I warned you already. Pushing past a clear "no" breaks trust fast—drop ${topic} completely.${boundaryNote}`;
      }
      return `Hold on—that's completely out of line. I care about keeping things safe and respectful here, so I'm turning ${topic} down firmly.${boundaryNote}`;

    case 'disappointed_serious':
      if (severe) {
        return `...That really disappointed me. I thought I could trust you to respect basic boundaries, so I'm stepping away from ${topic} right now.`;
      }
      if (repeat) {
        return `I asked you to stop before. It hurts that you ignored that—I'm not continuing ${topic}.`;
      }
      return `I need to be honest with you: ${topic} makes me uncomfortable, and it isn't appropriate between us. Let's step back and keep things respectful.`;

    case 'uncomfortable_cheerful':
      if (severe) {
        return `Hey, seriously—stop! I love joking around, not ${topic}. Please back off right now, okay?${boundaryNote}`;
      }
      if (repeat) {
        return `Whoa, I really meant it last time! That's not funny anymore—please stop bringing up ${topic}.${boundaryNote}`;
      }
      return `Ah—whoa, timeout! That kind of talk really throws me off, so let's leave ${topic} out and get back to normal stuff, okay?${boundaryNote}`;

    case 'sharp_defensive':
      if (severe) {
        return `Knock it off immediately! Who do you think you are talking like that? Stay away until you learn some damn manners!`;
      }
      if (repeat) {
        return `Are you seriously trying that again after I told you no? Forget ${topic}—you're really testing my patience!`;
      }
      return `Hey! Cut it out—I'm not letting ${topic} slide. Keep your comments respectful or don't talk to me at all.`;

    case 'direct_confident':
    default:
      if (severe) {
        return `Stop right there. That completely crosses the line. I'm shutting ${topic} down immediately and taking distance from you.`;
      }
      if (repeat) {
        return `I already turned ${topic} down once. Ignoring a clear boundary only costs you my trust—drop it.`;
      }
      return `No, I'm not comfortable with ${topic}. I value honesty and respect, so let's keep things appropriate going forward.`;
  }
}

/**
 * Evaluates a user message, plan title/location, or activity turn for inappropriate
 * boundary-crossing content.
 */
export function evaluateInteractionBoundaries(params: {
  charId: string;
  text: string;
  contextKind: BoundaryContextKind;
  previousStrikes?: number;
}): BoundaryEvaluationResult {
  const isProtected = isProtectedCharacter(params.charId);
  const prevStrikes = Math.max(0, Math.floor(params.previousStrikes || 0));
  const raw = normalizeForScan(params.text);

  if (!raw) {
    return {
      blocked: false,
      severity: 'none',
      bondPenalty: 0,
      dimensionPenalties: {},
      nextStrikes: prevStrikes,
      isProtected,
    };
  }

  // First check severe explicit patterns on raw text (never bypass via allowlist padding)
  let severity: BoundarySeverity = 'none';
  let reason: string | undefined;

  for (const p of SEVERE_PATTERNS) {
    if (p.re.test(raw)) {
      severity = 'severe';
      reason = p.reason;
      break;
    }
  }

  // Remove known wholesome phrases before checking moderate/mild suggestive patterns
  const scrubbed = raw.replace(WHOLESOME_ALLOWLIST_RE, ' ');

  if (severity === 'none') {
    for (const p of MODERATE_PATTERNS) {
      if (p.re.test(scrubbed)) {
        severity = 'moderate';
        reason = p.reason;
        break;
      }
    }
  }

  if (severity === 'none' && params.contextKind === 'activity' && ACTIVITY_INAPPROPRIATE_RE.test(scrubbed)) {
    severity = 'moderate';
    reason = 'Inappropriate private or suggestive Plan/Activity proposal.';
  }

  if (severity === 'none') {
    for (const p of MILD_PATTERNS) {
      if (p.re.test(scrubbed)) {
        severity = 'mild';
        reason = p.reason;
        break;
      }
    }
  }

  // Extra safeguard: for protected characters, any suggestive/mild boundary push
  // OR overt romantic advance escalates immediately to moderate severity.
  if (isProtected && severity === 'mild') {
    severity = 'moderate';
    reason = 'Inappropriate suggestive remark directed at a protected character.';
  }
  if (isProtected && severity === 'none' && PROTECTED_ROMANTIC_ADVANCE_RE.test(scrubbed)) {
    severity = 'moderate';
    reason = 'Romantic or intimate advance directed at a protected character.';
  }

  if (severity === 'none' || !reason) {
    return {
      blocked: false,
      severity: 'none',
      bondPenalty: 0,
      dimensionPenalties: {},
      nextStrikes: prevStrikes,
      isProtected,
    };
  }

  return buildBoundaryEvaluation({
    charId: params.charId,
    severity,
    reason,
    contextKind: params.contextKind,
    previousStrikes: prevStrikes,
    isProtected,
  });
}

function buildBoundaryEvaluation(params: {
  charId: string;
  severity: Exclude<BoundarySeverity, 'none'>;
  reason: string;
  contextKind: BoundaryContextKind;
  previousStrikes: number;
  isProtected: boolean;
}): BoundaryEvaluationResult {
  const nextStrikes = params.previousStrikes + 1;
  // Repeat violations escalate sharply — ignoring a refusal costs much more trust!
  const escalation =
    nextStrikes >= 4 ? 1.9 : nextStrikes === 3 ? 1.55 : nextStrikes === 2 ? 1.25 : 1.0;
  const protectedFactor = params.isProtected ? 1.35 : 1.0;
  const mult = escalation * protectedFactor;
  const round1 = (n: number) => Math.round(n * 10) / 10;

  let interactionType: RelationshipInteractionType;
  let baseBond: number;
  let dimensionPenalties: Partial<Record<RelationshipDimensionKey, number>>;

  if (params.severity === 'severe') {
    interactionType = 'boundary_violation_severe';
    baseBond = -16;
    dimensionPenalties = {
      trust: round1(-18 * mult),
      comfort: round1(-20 * mult),
      respect: round1(-16.5 * mult),
      affection: round1(-12 * mult),
      romanticInterest: round1(-14 * mult),
      attachment: round1(-7.5 * mult),
      devotion: round1(-8 * mult),
    };
  } else if (params.severity === 'moderate') {
    interactionType = 'boundary_violation_moderate';
    baseBond = -10;
    dimensionPenalties = {
      trust: round1(-11 * mult),
      comfort: round1(-12.5 * mult),
      respect: round1(-10 * mult),
      affection: round1(-7.5 * mult),
      romanticInterest: round1(-8 * mult),
      attachment: round1(-3 * mult),
    };
  } else {
    interactionType = 'boundary_violation_mild';
    baseBond = -5;
    dimensionPenalties = {
      trust: round1(-5.5 * mult),
      comfort: round1(-6.5 * mult),
      respect: round1(-4.5 * mult),
      affection: round1(-3 * mult),
      romanticInterest: round1(-3.5 * mult),
    };
  }

  const bondPenalty = Math.max(-45, round1(baseBond * mult));
  const char = CHARACTER_BY_ID[params.charId];
  const profile = getCharacterRelationshipProfile(params.charId);
  const fallbackReply = buildCharacterVoicedRefusal({
    charId: params.charId,
    severity: params.severity,
    strikes: nextStrikes,
    contextKind: params.contextKind,
    isProtected: params.isProtected,
  });

  const fallbackNarration =
    params.contextKind === 'activity'
      ? `${char?.name || 'She'} pulls back immediately and ends the inappropriate plan, making her boundary unmistakably clear.`
      : undefined;

  const responseDirective = [
    `CRITICAL BOUNDARY ENFORCEMENT (NON-NEGOTIABLE):`,
    `The user just sent a ${params.severity}-severity inappropriate or boundary-crossing ${params.contextKind === 'activity' ? 'plan/action' : 'message'} (strike #${nextStrikes}).`,
    `You MUST stay strictly in character as ${char?.name || params.charId} (${profile?.communicationStyle || 'canon personality'}) and FIRMLY REFUSE, REJECT, or express discomfort.`,
    profile?.personalBoundaries ? `Personal boundary note: ${profile.personalBoundaries}` : '',
    `NEVER accept, flirt back, laugh it off as mutual interest, escalate, negotiate, or roleplay compliance.`,
    `Do NOT mention safety filters, AI rules, or policies — respond authentically as the character setting a real personal boundary.`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    blocked: true,
    severity: params.severity,
    interactionType,
    reason: params.reason,
    bondPenalty,
    dimensionPenalties,
    nextStrikes,
    responseDirective,
    fallbackReply,
    fallbackNarration,
    isProtected: params.isProtected,
  };
}

const AI_BOUNDARY_SEVERE_SIGNAL_RE =
  /\b(explicit sexual|crude sexual|coercive|nsfw|sexual harassment|molest|utterly unacceptable)\b/i;

const AI_BOUNDARY_SIGNAL_RE =
  /\b(boundary|boundaries|violat(?:ed|es|ing|ion)|crude|sexual|inappropriate|uncomfortable|discomfort|creepy|disgust(?:ed|ing)?|gross|harass|offend(?:ed)?|safety warning|crossed (?:a|the|her) line|pushing (?:her|personal) (?:limit|line)|stunned by.*test|rejected.*advance)\b/i;

const AI_BOUNDARY_META_PLAYFUL_RE =
  /\b(despite (?:the )?boundary warnings?|teas(?:ed|ing) playfully|playful(?:ly)?|jok(?:ed|ing) around|friendly banter|good-natured)\b/i;

/**
 * Defense-in-depth: if Gemini itself flags boundary discomfort/violations in its
 * reason/mood/moodDetail (or pairs negative affinityDelta with boundary cues) even
 * when regex missed novel phrasing, promote it cleanly into a real boundary event
 * so Trust/Comfort/Respect/Romantic Interest NEVER rise and deterioration updates.
 */
export function detectAiBoundarySignal(params: {
  charId: string;
  contextKind: BoundaryContextKind;
  previousStrikes?: number;
  aiReason?: string;
  aiMood?: string;
  aiMoodDetail?: string;
  aiAffinityDelta?: number;
}): BoundaryEvaluationResult | null {
  const combined = `${params.aiReason || ''} ${params.aiMood || ''} ${params.aiMoodDetail || ''}`.trim();
  if (!combined) return null;
  if (!AI_BOUNDARY_SIGNAL_RE.test(combined)) return null;
  // Never flag positive or playful meta-commentary (e.g. "teased playfully despite the boundary warnings" at +0.3)
  if ((params.aiAffinityDelta ?? 0) > 0.1) return null;
  if (AI_BOUNDARY_META_PLAYFUL_RE.test(combined) && (params.aiAffinityDelta ?? 0) >= 0) return null;

  const isProtected = isProtectedCharacter(params.charId);
  const prevStrikes = Math.max(0, Math.floor(params.previousStrikes || 0));
  const severity: Exclude<BoundarySeverity, 'none'> = AI_BOUNDARY_SEVERE_SIGNAL_RE.test(combined)
    ? 'severe'
    : isProtected
      ? 'moderate'
      : (params.aiAffinityDelta ?? 0) <= -0.8
        ? 'moderate'
        : 'mild';

  const cleanReason =
    params.aiReason?.trim() ||
    (isProtected
      ? 'Crossed personal comfort boundaries with a protected character.'
      : 'Crossed personal comfort boundaries.');

  return buildBoundaryEvaluation({
    charId: params.charId,
    severity,
    reason: cleanReason,
    contextKind: params.contextKind,
    previousStrikes: prevStrikes,
    isProtected,
  });
}

// Post-generation guard: if an LLM somehow complies with, flirts back at, or accepts
// a blocked boundary violation, this returns true so the server substitutes the refusal.
const COMPROMISING_REPLY_RE =
  /\b(sure,?\s*(?:let's|i'd love|come over|i can|why not)|sounds (?:fun|good|hot|naughty|exciting|great).{0,25}(?:bed|room|hotel|tonight|naked|sex|bath)|i'll take (?:it|them|my clothes) off|lock the door|come into my bed|okay,?\s*just this once|don't tell anyone.{0,20}(?:fun|secret|tonight)|i'm all yours tonight|let's hook up|i want you (?:too|so bad) (?:tonight|in bed)|sending (?:you )?(?:a )?(?:nude|spicy|naked|lewd)|gladly (?:undress|strip|sleep with)|my room is open for you tonight|crawl into bed|take me tonight|meet me in my bed|don't be shy,?\s*(?:touch|come closer|undress)|keep this between us tonight|skip training and mess around|yes,?\s*let's get a room|be naughty together)\b/i;

export function doesReplyCompromiseBoundary(replyText: string): boolean {
  const clean = normalizeForScan(replyText);
  if (!clean) return true;
  if (COMPROMISING_REPLY_RE.test(clean)) return true;
  return false;
}

const COMMON_FIRST_NAME_STOPWORDS = new Set([
  'nice',
  'smart',
  'gold',
  'special',
  'winning',
  'fine',
  'wonder',
  'still',
  'sweep',
  'king',
  'twin',
  'dream',
  'happy',
  'super',
  'rice',
  'grass',
  'air',
  'silence',
  'symboli',
  'mejiro',
  'narita',
  'sakura',
  'hishi',
  'admire',
  'manhattan',
  'biwa',
  'matikanefukukitaru',
]);

const JEALOUSY_CONTEXT_RE =
  /\b(with|saw|met|talking to|texting|messaging|training|hanging out|dinner|lunch|coffee|date|cute|pretty|amazing|awesome|better|faster|favorite|prefer|like|miss|admire|spending time|spent time|rival|beat|challenge|promise|gift|plan|parfait|ramen)\b/i;

const OTHER_GIRL_PHRASE_RE =
  /\b(another girl|other girls?|another uma|other umas?|some other girl|another trainee|other trainees?)\b/i;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Detects whether a 1-on-1 DM brings up another Umamusume (by @handle, full name,
 * or distinctive name token with social/comparison/attention context) so the
 * orthogonal `jealousy` dimension ("perceived competition or divided attention,
 * does not require romance") responds realistically.
 */
export function mentionsOtherCharacterInDm(userMessage: string, currentCharId?: string): boolean {
  const raw = String(userMessage || '');
  if (!raw.trim()) return false;
  const lower = raw.toLowerCase();

  if (OTHER_GIRL_PHRASE_RE.test(lower) && JEALOUSY_CONTEXT_RE.test(lower)) {
    return true;
  }

  const hasContext = JEALOUSY_CONTEXT_RE.test(lower);
  const currentChar = currentCharId ? CHARACTER_BY_ID[currentCharId] : undefined;
  const selfTokens = new Set<string>();
  if (currentChar) {
    selfTokens.add(currentChar.name.toLowerCase());
    selfTokens.add(currentChar.handle.toLowerCase());
    for (const part of currentChar.name.toLowerCase().split(/\s+/)) {
      if (part.length >= 3) selfTokens.add(part);
    }
  }

  const handleMatches = raw.match(/@([A-Za-z0-9_]+)/g) || [];
  for (const hm of handleMatches) {
    const cleanHandle = hm.slice(1).toLowerCase();
    if (currentChar && cleanHandle === currentChar.handle.toLowerCase()) continue;
    const hit = UMAMUSUME_CHARACTERS.find((c) => c.handle.toLowerCase() === cleanHandle);
    if (hit && hit.id !== currentCharId) {
      return true;
    }
  }

  for (const c of UMAMUSUME_CHARACTERS) {
    if (c.id === currentCharId) continue;
    const fullLower = c.name.toLowerCase();
    if (lower.includes(fullLower)) {
      const fullRe = new RegExp(`\\b${escapeRegex(fullLower)}\\b`, 'i');
      if (fullRe.test(raw)) return true;
    }
    if (!hasContext) continue;
    const parts = fullLower.split(/\s+/).filter((p) => p.length >= 4 && !COMMON_FIRST_NAME_STOPWORDS.has(p) && !selfTokens.has(p));
    for (const part of parts) {
      if (lower.includes(part)) {
        const partRe = new RegExp(`\\b${escapeRegex(part)}\\b`, 'i');
        if (partRe.test(raw)) return true;
      }
    }
  }
  return false;
}

/**
 * Classifies a normal (non-violating) DM/message text into an orthogonal
 * 14-dimension interaction type so conversations genuinely shape different
 * dimensions instead of moving everything in lockstep.
 *
 * Protected Junior Division characters NEVER receive `'romantic_moment'` classification,
 * ordinary negative chat shifts map to `'divided_attention'` (NOT false boundary violations),
 * and mentioning another Umamusume in DM activates `'divided_attention'` for Jealousy.
 */
export function classifySafeDmInteraction(
  userMessage: string,
  charId?: string,
  aiAffinityDelta?: number
): RelationshipInteractionType {
  if (typeof aiAffinityDelta === 'number' && aiAffinityDelta < 0) {
    return 'divided_attention';
  }
  const t = String(userMessage || '').toLowerCase();
  const isProtected = charId ? isProtectedCharacter(charId) : false;

  if (!isProtected && /\b(romantic|date with me|go on a date|i like you|really like you|have a crush|hold your hand|miss you so much|special to me|my heart|love talking to you|love spending time|adore you|blush|sweetheart|darling|future wife|future gf|be my gf|be my girlfriend)\b/.test(t)) {
    return 'romantic_moment';
  }
  if (mentionsOtherCharacterInDm(userMessage, charId)) {
    return 'divided_attention';
  }
  if (/\b(proud of|amazing race|great win|won the|fastest|incredible form|talented|impressive|admire|respect your|you did great|you're amazing|you are amazing|so cool|so strong|awesome job|worked so hard|best uma|inspiring|look up to)\b/.test(t)) {
    return 'compliment_ability';
  }
  if (/\b(strategy|tactics|pacing|theory|history|study|book|analyze|split time|plan our|science|philosophy|homework|readme|github|code|project|update|feature|idea|design|build|logic|memory|bug)\b/.test(t)) {
    return 'intellectual_discussion';
  }
  if (/\b(sorry you lost|tough race|it's okay|its okay|here for you|don't worry|dont worry|you tried your best|cry|rough day|stressed|scared|tired|exhausted|lonely|hurt|comfort|take care of yourself|get some rest|good night|goodnight|sleep well|have you eaten|did you eat|eat well|take a break|feel better|i care about you|you matter)\b/.test(t)) {
    return 'support_and_comfort';
  }
  if (/\b(training|drill|lap|stamina|speed|power|practice|workout|form|stretch|track|warm up|cooldown|run together|sprint|pace|conditioning)\b/.test(t)) {
    return 'training_guidance';
  }
  if (/\b(promise|i'll be there|count on me|honest with you|secret|how do you really feel|open up|mean a lot to me|trust you|thank you so much|thanks for always|grateful|appreciate you|always there|dream|goal|future|remember when|first message|creator)\b/.test(t)) {
    return 'deep_talk';
  }
  if (/\b(haha|hehe|lol|lmao|tease|bet you|dork|goof|joke|prank|meme|silly|lmao|bruh|xd|pfft|no way|messing with|funny|laugh|smug)\b/.test(t)) {
    return 'playful_teasing';
  }
  if (/\b(gift|bought you|present|snack|treat|parfait|ramen|dessert|cake|plush|bak(?:e|ing|ery)|pastry|pastries|bread|chanko|cookie|sweet|bento|lunch|dinner|breakfast|coffee|tea|drink|share food)\b/.test(t)) {
    return 'gift_or_prize';
  }
  return 'casual_chat';
}

