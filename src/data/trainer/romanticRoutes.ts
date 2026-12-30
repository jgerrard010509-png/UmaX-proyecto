/**
 * Complete Alphabetically Ordered (A–Z) Visual-Novel-Inspired Romantic Route System.
 *
 * Design Principles:
 *   - Narrative-driven 5-stage arc:
 *       1. professional-partnership
 *       2. personal-connection
 *       3. emotional-trust
 *       4. post-career-development
 *       5. romantic-ending (optional — Friendship & Professional endings remain valid!)
 *   - Strictly integrates with the existing 14 relationship dimensions (NO Sexual Interest!).
 *   - STRICT SAFEGUARD: All 8 protected Junior Division characters remain strictly
 *     platonic / mentorship-only and CANNOT enter romantic routes under any condition.
 *   - Covers ALL 146 recruitable Umamusume cleanly in A–Z order.
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { isProtectedCharacter } from '../relationships/protectedCharacters.js';
import { CHARACTER_RELATIONSHIP_PROFILE_BY_ID } from '../relationships/characterRelationshipProfiles.js';
import { isRecruitableUma } from './traineeProfiles.js';
import type { RomanticRouteStage } from '../../types/social.js';
import type { RelationshipDimensionKey } from '../relationships/relationshipDimensions.js';

export interface RouteChoiceOption {
  id: string;
  label: string;
  outcomeText: string;
  dimensionShifts: Partial<Record<RelationshipDimensionKey, number>>;
  setsEndingKind?: 'romantic' | 'friendship' | 'professional';
}

export interface RouteSceneDefinition {
  id: string;
  stage: RomanticRouteStage;
  title: string;
  setting: string;
  dialogue: string;
  requiresPostCareer?: boolean;
  requiredDimensions: Partial<Record<RelationshipDimensionKey, number>>;
  requiredBond: number;
  choices: RouteChoiceOption[];
}

export interface CharacterRomanticRouteDef {
  charId: string;
  name: string;
  eligible: boolean;
  blockedReason?: string;
  routeTitle: string;
  routeTheme: string;
  scenes: RouteSceneDefinition[];
}

export const ROMANTIC_STAGE_LABELS: Record<RomanticRouteStage, string> = {
  'professional-partnership': '1. Professional Partnership',
  'personal-connection': '2. Personal Connection',
  'emotional-trust': '3. Emotional Trust',
  'post-career-development': '4. Post-Career Development',
  'romantic-ending': '5. Ending Chapter',
};

const HANDCRAFTED_ROUTES: Record<string, { routeTitle: string; routeTheme: string; scene1: string; scene2: string; scene3: string; scene4: string; endingLine: string }> = {
  'aston-machan': {
    routeTitle: 'Keep Me in the Frame',
    routeTheme: 'Memory, quiet devotion, and being truly seen beyond the stopwatch.',
    scene1: '“Thank you for keeping our training log so neat, Trainer. Every little note feels like proof we really stood here together.”',
    scene2: '“When the camera flashes stop after dusk… I always check whether you are still standing by the fence. You are.”',
    scene3: '“I used to worry people would forget me between seasons. Around you, I finally believe I am not fading at all.”',
    scene4: '“Even after my racing shoes hang by the door, I still save my favorite afternoons for walking home with you.”',
    endingLine: '“Let’s keep writing the next chapter side by side — not as a mascot, just as two people who never forget each other.”',
  },
  'daiwa-scarlet': {
    routeTitle: 'Beyond First Place',
    routeTheme: 'Lowering proud armor and choosing honesty over perfection.',
    scene1: '“Don’t get complacent just because I accepted your schedule! Keep sharpening my times — I expect the best.”',
    scene2: '“W-why did you notice I skipped lunch? Fine… thank you for bringing something warm. Just don’t brag about it!”',
    scene3: '“Everyone expects me to never falter. With you… it feels weirdly safe to admit when my heart is racing too fast.”',
    scene4: '“Now that the championships are etched in history, I realized the person I wanted waiting at the finish line was always you.”',
    endingLine: '“Listen closely, because I’m only saying this once: you’re still my number one partner — in everything that comes next.”',
  },
  'gentildonna': {
    routeTitle: 'The Equal Beside the Crown',
    routeTheme: 'Mutual strength, aristocratic restraint, and earning genuine tenderness.',
    scene1: '“Order, focus, and unyielding resolve. Meet my eye without flinching, and this partnership shall endure.”',
    scene2: '“Most people either tremble or flatter. Yet you simply placed tea beside me and asked how I actually felt. Intriguing.”',
    scene3: '“Strength demands solitude — or so I believed until your steady presence made silence feel warmer than applause.”',
    scene4: '“My trophy hall stands complete. Curiously, the quiet evening I look forward to most is walking beside you without a single headline.”',
    endingLine: '“I do not offer my heart casually. Stand beside me as my equal, Trainer — and let us choose our next horizon together.”',
  },
  'manhattan-cafe': {
    routeTitle: 'Where the Shadows Rest',
    routeTheme: 'Quiet warmth, shared pour-over coffee, and stepping forward together.',
    scene1: '“Thank you for keeping your voice steady on the track. It makes it easier to hear my own footsteps.”',
    scene2: '“I brewed an extra cup tonight… no special reason. Just thought you might be tired from reviewing split sheets.”',
    scene3: '“My friend whispers less when you are nearby. I think she knows I’m safe when you wait for me past the final turn.”',
    scene4: '“After the roar of the grandstands faded, the quiet beside you turned out to be the warmest place I’ve ever known.”',
    endingLine: '“If you don’t mind sharing slow mornings and dark coffee with me… I’d like to stay right here beside you.”',
  },
  'rice-shower': {
    routeTitle: 'Blooming Under Gentle Skies',
    routeTheme: 'Rebuilding self-worth through unwavering patience and sincerity.',
    scene1: '“Thank you for walking patiently with Rice today. Every clear step makes me a tiny bit braver.”',
    scene2: '“You brought my favorite warm milk tea without even being asked… Rice’s chest feels all fuzzy and thankful.”',
    scene3: '“When people cheered before, I wondered if I deserved it. With you holding steady by my corner, I finally smile too.”',
    scene4: '“Even after my final race lap, I still want to visit the blue rose garden with you whenever the breeze turns warm.”',
    endingLine: '“I’m not afraid of tomorrow anymore, because you’re holding my hand on the quiet road ahead.”',
  },
  'rulership': {
    routeTitle: 'Calm After the Roar',
    routeTheme: 'Composed trust, mutual respect, and quiet devotion past the crown.',
    scene1: '“Clean judgment, steady tone. You understand the difference between authority and impatience — that earns my attention.”',
    scene2: '“It is rare to sit with someone who expects nothing theatrical from me, only honesty. I welcome these pauses.”',
    scene3: '“I do not confess uncertainty lightly, Trainer. Yet when I speak plainly with you, the weight feels lighter.”',
    scene4: '“With my competitive banner hung proudly, I find myself valuing our unhurried conversations more than any trophy.”',
    endingLine: '“Consider this my deliberate choice, not a passing whim: walk with me beyond the track, as partners in full.”',
  },
  'vodka': {
    routeTitle: 'Past the Final Straight',
    routeTheme: 'Dropping the cool act to reveal genuine loyalty and heart.',
    scene1: '“Yo, Trainer! Don’t lag behind my pace — we’ve got records to shatter!”',
    scene2: '“H-hey, don’t grin when you hand me a jacket after rain! Cool runners just… appreciate good timing, alright?”',
    scene3: '“Honestly? Even when I act fearless, knowing you got my back makes it ten times easier to go all-in.”',
    scene4: '“Now that the dirt and cheers are behind us, wanna take a long evening ride past the skyline? Just us two.”',
    endingLine: '“Screw playing it cool — I really fell for you, Trainer. Stick around for the whole wild ride, okay?”',
  },
};

export const ROMANTIC_ROUTES_LIST: CharacterRomanticRouteDef[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const isProtected = isProtectedCharacter(c.id);
    if (isProtected) {
      return {
        charId: c.id,
        name: c.name,
        eligible: false,
        blockedReason: 'Protected Junior Division character — strictly platonic mentorship and friendship only.',
        routeTitle: 'Trusted Mentorship & Friendship',
        routeTheme: 'Wholesome growth, teamwork, and supportive encouragement.',
        scenes: [],
      };
    }

    const hand = HANDCRAFTED_ROUTES[c.id];
    const rel = CHARACTER_RELATIONSHIP_PROFILE_BY_ID[c.id];
    const topic = rel?.preferredInteractions || 'honest teamwork and calm encouragement';

    const scenes: RouteSceneDefinition[] = [
      {
        id: `${c.id}-s1`,
        stage: 'professional-partnership',
        title: 'First Shared Rhythm',
        setting: 'Tracen Training Track · Sunset',
        dialogue:
          hand?.scene1 ||
          `“I appreciate how clearly you plan our work around my ${c.runningStyle} stride, Trainer. It feels good to share the same target.”`,
        requiredBond: 8,
        requiredDimensions: { respect: 15, trust: 15 },
        choices: [
          {
            id: 's1-support',
            label: 'Affirm her effort and listen closely',
            outcomeText: `${c.name} smiles warmly, clearly glad to be building this partnership with you.`,
            dimensionShifts: { trust: 4.5, respect: 3.5, comfort: 3.5 },
          },
          {
            id: 's1-tactical',
            label: 'Focus purely on next week’s split metrics',
            outcomeText: `${c.name} nods cleanly — professionalism remains rock solid.`,
            dimensionShifts: { respect: 5.0, intellectualConnection: 4.0 },
          },
        ],
      },
      {
        id: `${c.id}-s2`,
        stage: 'personal-connection',
        title: 'After the Stopwatch Stops',
        setting: 'Campus Courtyard Bench',
        dialogue:
          hand?.scene2 ||
          `“It’s strange how easy it feels to talk with you once practice wraps up. Usually I just head straight back to the dorm.”`,
        requiredBond: 22,
        requiredDimensions: { trust: 28, affection: 22, comfort: 26 },
        choices: [
          {
            id: 's2-open',
            label: `Spend an unhurried evening leaning into ${topic.slice(0, 42)}`,
            outcomeText: `Laughter lingers long after dusk — the gap between Trainer and confidant narrows naturally.`,
            dimensionShifts: { affection: 5.5, emotionalCloseness: 5.0, comfort: 4.0 },
          },
          {
            id: 's2-warm-friend',
            label: 'Keep things light, warm, and reassuringly friendly',
            outcomeText: `Both of you leave grinning — genuine camaraderie grows stronger.`,
            dimensionShifts: { playfulness: 4.5, comfort: 4.5, trust: 3.5 },
          },
        ],
      },
      {
        id: `${c.id}-s3`,
        stage: 'emotional-trust',
        title: 'Unspoken Weight',
        setting: 'Tama River Overlook · Dusk',
        dialogue:
          hand?.scene3 ||
          `“Sometimes I worry whether I’m carrying too many expectations… Thank you for being someone I don’t have to pretend in front of.”`,
        requiredBond: 38,
        requiredDimensions: { trust: 42, emotionalCloseness: 38, devotion: 28 },
        choices: [
          {
            id: 's3-confide',
            label: 'Promise to stay by her side honestly, win or lose',
            outcomeText: `${c.name} holds your gaze longer than before — unmistakable warmth blooms between you.`,
            dimensionShifts: { devotion: 6.5, emotionalCloseness: 6.0, romanticInterest: 5.5, trust: 4.5 },
          },
          {
            id: 's3-steadfast',
            label: 'Offer calm, dependable friendship without pressure',
            outcomeText: `Relief washes over her expression. Deep mutual loyalty anchors the moment.`,
            dimensionShifts: { trust: 6.0, admiration: 4.5, comfort: 5.0 },
          },
        ],
      },
      {
        id: `${c.id}-s4`,
        stage: 'post-career-development',
        title: 'Life Beyond the Gate',
        setting: 'Quiet Cafe Near Fuchu Station',
        dialogue:
          hand?.scene4 ||
          `“Now that the fierce racing calendar has settled, I keep realizing how much I still want you right beside me on ordinary days.”`,
        requiresPostCareer: true,
        requiredBond: 52,
        requiredDimensions: { trust: 52, affection: 48, emotionalCloseness: 48, devotion: 42 },
        choices: [
          {
            id: 's4-romance',
            label: 'Tell her you want to keep walking forward together romantically',
            outcomeText: `A heartfelt hush settles across the table — ${c.name} reaches across and smiles with shining sincerity.`,
            dimensionShifts: { romanticInterest: 8.0, affection: 6.5, devotion: 6.0, passion: 5.0 },
          },
          {
            id: 's4-friendship',
            label: 'Cherish an unbreakable lifelong friendship & partnership',
            outcomeText: `${c.name} nods softly, deeply grateful for your honesty and steady loyalty.`,
            dimensionShifts: { trust: 6.5, respect: 6.0, comfort: 6.0 },
          },
        ],
      },
      {
        id: `${c.id}-s5`,
        stage: 'romantic-ending',
        title: 'The Chapter After the Finish Line',
        setting: 'Tracen Cherry-Blossom Promenade',
        dialogue:
          hand?.endingLine ||
          `“Every stride brought us right here. Whatever tomorrow brings, I’m glad we chose to walk into it together.”`,
        requiresPostCareer: true,
        requiredBond: 62,
        requiredDimensions: { trust: 60, affection: 55 },
        choices: [
          {
            id: 'end-romantic',
            label: 'Seal the Romantic Ending together',
            outcomeText: `Romantic Ending unlocked with ${c.name}: a genuine story built through patience, care, and trust.`,
            dimensionShifts: { romanticInterest: 9.0, affection: 7.0, devotion: 8.0, longing: -4.0 },
            setsEndingKind: 'romantic',
          },
          {
            id: 'end-friendship',
            label: 'Choose the Lifelong Confidants Ending',
            outcomeText: `Friendship Ending unlocked with ${c.name}: enduring loyalty that lasts well past retirement.`,
            dimensionShifts: { trust: 7.0, respect: 7.0, comfort: 7.0 },
            setsEndingKind: 'friendship',
          },
          {
            id: 'end-professional',
            label: 'Choose the Legend & Trainer Ending',
            outcomeText: `Professional Ending unlocked with ${c.name}: an unforgettable legacy honored by Tracen Academy.`,
            dimensionShifts: { admiration: 8.0, respect: 8.0 },
            setsEndingKind: 'professional',
          },
        ],
      },
    ];

    return {
      charId: c.id,
      name: c.name,
      eligible: true,
      routeTitle: hand?.routeTitle || `With ${c.name}, Beyond the Track`,
      routeTheme: hand?.routeTheme || `Building genuine trust, honesty, and optional post-career romance through ${c.name}’s unique outlook.`,
      scenes,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const ROMANTIC_ROUTE_BY_ID: Record<string, CharacterRomanticRouteDef> =
  Object.fromEntries(ROMANTIC_ROUTES_LIST.map((r) => [r.charId, r]));
