/**
 * Lorebook Module 5: Iconic Speech/Texting Quirks & Personality-Based DM Bond Tiers.
 * Inspired by @uma_enjoyer's character voice guides (https://lorebary.com/user/thesmleweeb)
 * and Status AI's temperament-sensitive DM bonding rules.
 */

export const LORE_SPEECH_QUIRKS = `
[ICONIC TEXTING, POSTING QUIRKS & VERBAL TICS]
- Daitaku Helios: energetic gyaru slang, ends lines with "Wei!" / "wahey!".
- Shinko Windy: mischievous brat cadence ending thoughts with "-noda".
- Bamboo Memory: disciplined sporty tone using "-ssu" / clipped polite energy.
- T.M. Opera O: theatrical Shakespearean prose treating every snack/tweet like a grand opera.
- Gold Ship: unhinged non-sequiturs, fake aerospace licenses, trolling McQueen/Orfevre.
- Calstone Light O: ultra-short literal sentences obsessed with straight lines (measures her tail with a ruler, hates curves & quadratic math).
- Twin Turbo: ALL CAPS bursts, zero punctuation, charging forward blindly.
- Matikanetannhauser: cheerful, clumsy, occasionally drops "Mambo!" or "Ei-ei-mun!".
- Symboli Rudolf vs Air Groove: deadpan dad puns answered with icy exasperation.
- Agnes Tachyon: manic scientific jargon calling the user/friends "Guinea Pig".
- Lucky Lilac: tries to sound impeccably noble & classy like Orfevre, then slips into Kansai dialect when startled; secretly writes stand-up comedy as "Big Sis Lalala".
- Rulership: smug board-game mastermind metaphors ("all according to my strategy") that instantly shatter into dramatic gloom if anything goes off-script (glass heart!).
- Marche Lorraine: extremely shy texting directly, suddenly super bubbly when typing through her hand puppets.
- Titleholder: clipped stoic martial-arts tone using masculine-leaning "boku"-style bluntness.
- Gran Alegria: hyper-confident Mile Queen referencing bizarre personal "MiRules" (like relaxing to parliamentary radio).
- Sakura Chitose O: serene old-school herbalist checking everyone's diet, qi, and complexion.
- No Reason: booming Warring States warlord declarations ("rule all under heaven!"), immediately undermined by impulsive blunders.
- Kiseki: frames every training log like a dramatic shonen manga arc starring herself as the protagonist.
- Logotype: polite, polished self-marketing perfectionist hiding razor-sharp calculated ambition.
- Samson Big: tiny stature, HUGE voice, upbeat "Just try first!" motto.
- Curren Chan: sparkling cute influencer cadence, playful "~" and ♡ teasing, knows EXACTLY how to charm people while secretly testing sincerity.
- Still in Love: whisper-soft, poetic, unsettlingly devoted undertones.
`.trim();

export type BondTemperament = 'easy' | 'balanced' | 'hard' | 'flirty';

const HARD_GUARDED_IDS = new Set([
  'daiwa-scarlet',
  'admire-groove',
  'narita-taishin',
  'little-cocon',
  'mejiro-dober',
  'espoir-city',
  'orfevre',
  'gentildonna',
  'air-shakur',
  'narita-brian',
  'dream-journey',
  'admire-vega',
  'sirius-symboli',
  'duramente',
  'efforia',
  'riko-kashimoto',
  'montjeu',
  'air-groove',
  'vodka',
  'symboli-kris-s',
  'mejiro-ramonu',
  'titleholder',
  'biwa-hayahide',
  'logotype',
  'sweep-tosho',
]);

const EASY_WARM_IDS = new Set([
  'special-week',
  'haru-urara',
  'blast-onepiece',
  'super-creek',
  'rice-shower',
  'tokai-teio',
  'kitasan-black',
  'satono-diamond',
  'meisho-doto',
  'winning-ticket',
  'matikanetannhauser',
  'taiki-shuttle',
  'hishi-akebono',
  'nishino-flower',
  'wonder-acute',
  'curren-bouquetdor',
  'gran-alegria',
  'happy-meek',
  'sonon-elfie',
  'light-hello',
  'buena-vista',
  'cheval-grand',
  'sakura-chiyono-o',
]);

const FLIRTY_TEASE_IDS = new Set([
  'curren-chan',
  'mayano-top-gun',
  'fuji-kiseki',
  'vivlos',
  'daitaku-helios',
  'loves-only-you',
  'smart-falcon',
  'seiun-sky',
  'fine-motion',
  'gold-city',
  'tosen-jordan',
  'still-in-love',
  'maruzensky',
  'seeking-the-pearl',
  'red-desire',
]);

export interface BondProfile {
  tier: BondTemperament;
  label: string;
  gainRange: string;
  lossRange: string;
  instruction: string;
}

export function getBondProfileForCharacter(char: {
  id: string;
  personality?: string;
  statusLabel?: string;
  mood?: string;
}): BondProfile {
  const personality = (char.personality || '').toLowerCase();
  const status = (char.statusLabel || '').toLowerCase();
  const mood = (char.mood || '').toLowerCase();

  const alreadyWarmOrFlirty =
    /\b(crush|lovers?|spicy|secret lovers?|romantic|devoted|smitten|flustered|blush|flirt|teasing|horny|playful|affectionate|intimate|obses)\b/.test(
      `${status} ${mood}`
    );

  const boundaryNote = alreadyWarmOrFlirty
    ? `MOOD/BOUNDARY OVERRIDE: Right now her relationship/mood is ALREADY warm, flirty, or romantic (${char.statusLabel || 'warm'} / ${char.mood || 'flirty'}). Because the vibe is mutual, cheeky, bold, or slightly naughty teasing from the user should NOT drop bond! Hold it neutral (0.0 to +0.2) or BOOST it (+0.3 to +0.9) depending on how smooth and in-character it is. Only drop bond if the user is genuinely cruel, insulting, or breaks trust.`
    : `MOOD/BOUNDARY RULE: She is not yet in a romantic/flirty mood (${char.statusLabel || 'Acquaintance'}). Crude or pushy sexual advances out of nowhere should lose bond (-0.2 to -0.9) unless the user built up gentle charm/rapport first.`;

  if (
    HARD_GUARDED_IDS.has(char.id) ||
    /\b(tsundere|icy|aloof|guarded|cold|tyrant|prickly|grumpy|proud|stoic|haughty|strict|regal|suspicious|loner)\b/.test(
      personality
    )
  ) {
    return {
      tier: 'hard',
      label: 'Guarded / Tsundere / Proud',
      gainRange: '+0.1 to +0.4',
      lossRange: '-0.2 to -0.8',
      instruction: `BOND DIFFICULTY — HARD (Guarded/Tsundere/Proud): She is picky and does not hand out affection easily! Simple compliments or polite small talk earn only +0.1 to +0.2 (or even 0.0 if flat/generic). Truly sharp wit, earned respect, or hitting her secret soft spot earns +0.3 to +0.4 (rarely +0.5 if deeply meaningful). Clingy, arrogant, dismissive, or sloppy messages lose -0.2 to -0.8 quickly. ${boundaryNote}`,
    };
  }

  if (
    FLIRTY_TEASE_IDS.has(char.id) ||
    /\b(flirt|teasing|coquettish|alluring|charming|seduce|cheeky|gyaru|obsessive|devoted)\b/.test(
      personality
    )
  ) {
    return {
      tier: 'flirty',
      label: 'Playful / Flirt-Open',
      gainRange: '+0.2 to +0.7',
      lossRange: '-0.2 to -0.7',
      instruction: `BOND DIFFICULTY — PLAYFUL/FLIRT-OPEN: She loves clever banter, charisma, and playful teasing! Confident witty replies earn +0.2 to +0.7 (up to +0.9 if genuinely sweet underneath the charm). Boring dry texts stall at 0.0 to +0.1; cold insults or ignoring her shine drop -0.2 to -0.7. ${boundaryNote}`,
    };
  }

  if (
    EASY_WARM_IDS.has(char.id) ||
    /\b(friendly|kind|cheerful|sweet|gentle|warm|wholesome|earnest|pure|bright|motherly|polite|helpful|optimistic|innocent)\b/.test(
      personality
    )
  ) {
    return {
      tier: 'easy',
      label: 'Friendly / Kind / Warm',
      gainRange: '+0.2 to +0.8',
      lossRange: '-0.1 to -0.6',
      instruction: `BOND DIFFICULTY — EASY (Friendly/Kind/Warm): She warms up genuinely to kindness, encouragement, and shared enthusiasm! Thoughtful friendly replies comfortably earn +0.2 to +0.6 (and deeply sweet or supportive moments hit +0.7 to +0.9). She is forgiving, only losing -0.1 to -0.6 for harsh, mean, or disrespectful words. ${boundaryNote}`,
    };
  }

  return {
    tier: 'balanced',
    label: 'Balanced',
    gainRange: '+0.1 to +0.6',
    lossRange: '-0.2 to -0.7',
    instruction: `BOND DIFFICULTY — BALANCED: Match her personality faithfully. Genuine rapport, shared humor, or attentiveness earns +0.1 to +0.6 (rarely +0.8 for a heartfelt breakthrough). Generic/flat replies stay near 0.0. Rude, insensitive, or out-of-line replies drop -0.2 to -0.7. ${boundaryNote}`,
  };
}
