/**
 * Complete Alphabetically Ordered (A–Z) Individual Career, Personal, Hidden & Legacy Objectives.
 *
 * Covers ALL 146 recruitable Umamusume (49 A–G, 44 H–N, 53 O–Z) in one consolidated A–Z registry:
 *   1. Career Goals   (major championships, Triple Crown/Tiara, rivalries, distances)
 *   2. Personal Goals (friendship, confidence, hobbies, personal growth)
 *   3. Hidden Goals   (revealed via milestones, secrets, bond progression)
 *   4. Legacy Goals   (what the trainee wishes to leave behind & post-career ambitions)
 *
 * ZERO generic fallback templates — every entry is individually researched and authored.
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { ALL_RACES_CALENDAR, getAnyRaceById } from './internationalRaces.js';
import { isRecruitableUma } from './traineeProfiles.js';
import type { TraineeObjective } from '../../types/social.js';

export interface CharacterObjectivesBundle {
  charId: string;
  name: string;
  career: Omit<TraineeObjective, 'completed' | 'revealed'>[];
  personal: Omit<TraineeObjective, 'completed' | 'revealed'>[];
  hidden: Omit<TraineeObjective, 'completed' | 'revealed'>[];
  legacy: Omit<TraineeObjective, 'completed' | 'revealed'>[];
  potentialChallenges: string[];
  keyRivalNames: string[];
  isExplicit: boolean;
}

export type ExplicitObjectivesEntry = Pick<
  CharacterObjectivesBundle,
  'career' | 'personal' | 'hidden' | 'legacy' | 'potentialChallenges' | 'keyRivalNames'
>;

/**
 * Complete explicit objectives map covering ALL 146/146 recruitable Umamusume (A–Z).
 * Zero generic fallback templates — every entry is authored individually.
 */
export const EXPLICIT_OBJECTIVES_BY_ID: Record<string, ExplicitObjectivesEntry> = {
  'admire-groove': {
    career: [
      { id: "ag-c1", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Capture Kyoto’s 2200m autumn filly-and-mare championship with aristocratic poise.", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "ag-c2", category: 'career', title: "Defend the Queen Elizabeth II Cup", description: "Echo her historic 2003–2004 back-to-back Queen Elizabeth II Cup reign.", targetRaceId: "queen-elizabeth-ii-cup", conditionSummary: "Win twice across seasons", progressTarget: 1, isMandatory: false },
      { id: "ag-c3", category: 'career', title: "Rose Stakes Classic Trial", description: "Dominate Hanshin’s autumn filly trial as she did in 2003 (2000m in her era; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "ag-c4", category: 'career', title: "Win the Hanshin Himba Stakes", description: "Honor her 2005 Hanshin spring mares G2 victory with sharp tactical speed.", targetRaceId: "hanshin-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "ag-c5", category: 'career', title: "Challenge the Oka Sho", description: "Take on the 1600m first leg of the 2003 Triple Tiara where she placed 3rd.", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "ag-c6", category: 'career', title: "Challenge the Shuka Sho", description: "Duel Still in Love across Kyoto’s 2000m final Tiara leg (2nd in 2003).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "ag-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Contest Tokyo’s 2000m older-horse showcase (3rd in 2004).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "ag-c8", category: 'career', title: "Win the Mermaid Stakes", description: "Capture Hanshin’s 2000m fillies-and-mares turf G3 as she did in 2004.", targetRaceId: "mermaid-stakes", progressTarget: 1, isMandatory: false },
      { id: "ag-c9", category: 'career', title: "Graded Turf Sovereignty", description: "Secure 4 graded turf victories carrying her family’s silver-blue standard.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'ag-p1', category: 'personal', title: 'Quiet Paper Cranes', description: 'Carve out peaceful origami afternoons far from press scrums and camera flashes.', progressTarget: 2 },
      { id: 'ag-p2', category: 'personal', title: "Keep Paddock Prep Quiet & Measured", description: "Settle pre-race nerves with quiet rhythmic stretching far from bustling media corridors.", progressTarget: 2 },
      { id: 'ag-p3', category: 'personal', title: 'Tea Beyond Lineage Expectations', description: 'Spend an unhurried afternoon with Air Groove and Red Desire talking about music rather than pedigrees.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ag-h1', category: 'hidden', title: 'Bloom Without Armor', description: 'Drop her rigid guard during an unhurried evening conversation where trust speaks louder than lineage.', conditionSummary: 'Reach high Trust & Comfort while avoiding overwork' },
    ],
    legacy: [
      { id: 'ag-l1', category: 'legacy', title: 'A Silver-Blue Legacy of Her Own', description: 'Stand proudly beside — never beneath — the Empress’s shadow as a legend in her own right.' },
    ],
    potentialChallenges: ['Dislikes press scrums and sudden physical contact; respect personal space and calm pacing.'],
    keyRivalNames: ['Air Groove', 'Still in Love', 'Red Desire'],
  },
  'admire-vega': {
    career: [
      { id: "av-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Deliver a blistering late charge down Fuchu’s 2400m straight to fulfill the promise she carries.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "av-c2", category: 'career', title: "Kyoto Shimbun Hai Victory", description: "Capture the autumn 2200m stepping stone toward the Kikuka Sho.", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "av-c3", category: 'career', title: "Radio Tampa Hai Juvenile Win", description: "Build her early reputation in the classic winter 2000m juvenile test (Hopeful-era precursor).", targetRaceId: "hopeful-stakes", progressTarget: 1, isMandatory: false },
      { id: "av-c4", category: 'career', title: "Contend in the Satsuki Sho", description: "Face TM Opera O and Narita Top Road in the 2000m first Classic leg.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "av-c5", category: 'career', title: "Challenge the Kikuka Sho", description: "Complete the 1999 Classic triad across Kyoto’s 3000m test.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "av-c6", category: 'career', title: "Yayoi Sho Spring Prep", description: "Test early Classic acceleration over Nakayama’s 2000m trial (2nd in 1999).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "av-c7", category: 'career', title: "Starlight End-Closer Form", description: "Record 3 wins in 2000m–2400m turf fixtures with decisive final-furlong kicks.", progressTarget: 3, isMandatory: false },
      { id: "av-c8", category: 'career', title: "Carry the 1999 Classic Rivalry", description: "Race against both TM Opera O and Narita Top Road across the Classic trail.", targetRaceIds: ["satsuki-sho","tokyo-yushun","kikuka-sho"], progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'av-p1', category: 'personal', title: 'Let the Quiet Star Shine for Two', description: 'Share calm nights reading aloud under cold skies without carrying guilt alone.', progressTarget: 2 },
      { id: 'av-p2', category: 'personal', title: "Fuzzy Slipper Comfort Check", description: "Take an unhurried stroll and unwind in her favorite warm slippers on chilly evenings.", progressTarget: 2 },
      { id: 'av-p3', category: 'personal', title: "Stargaze After Evening Cool-Downs", description: "Step out onto the quiet dorm balcony with Narita Top Road to watch crisp winter constellations.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'av-h1', category: 'hidden', title: 'Permission to Smile', description: 'Allow herself to enjoy a victory celebration without looking away from the cheers.', conditionSummary: 'Win 2 major turf races with steady morale and high Emotional Closeness' },
    ],
    legacy: [
      { id: 'av-l1', category: 'legacy', title: 'Twin Constellation Across the Finish', description: 'Carry both dreams to the wire and prove grief never dims a true star.' },
    ],
    potentialChallenges: ['Avoids crowded venues and carries heavy survivor guilt; steady gentle rest calls matter.'],
    keyRivalNames: ['TM Opera O', 'Narita Top Road'],
  },
  'agnes-digital': {
    career: [
      { id: "ad-c1", category: 'career', title: "Win the February Stakes", description: "Claim Japan’s flagship 1600m dirt G1 and prove her all-surface brilliance.", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "ad-c2", category: 'career', title: "Win the Mile Championship", description: "Outkick Japan’s premier milers across Kyoto’s 1600m turf G1.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "ad-c3", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Topple legends TM Opera O and Meisho Doto over 2000m Tokyo turf.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "ad-c4", category: 'career', title: "Win the Yasuda Kinen", description: "Add Tokyo’s 1600m spring mile G1 to her astonishing multi-surface tally.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "ad-c5", category: 'career', title: "Win the Hong Kong Cup", description: "Travel to Sha Tin and conquer the 2000m G1 Hong Kong Cup as she did in 2001.", targetRaceId: "hk-cup", progressTarget: 1, isMandatory: false },
      { id: "ad-c6", category: 'career', title: "Unicorn Stakes Dirt Breakthrough", description: "Show early dirt speed in the three-year-old dirt G3 (Tokyo 1600m in 2000; Kyoto 1900m on the modern calendar).", targetRaceId: "unicorn-stakes", progressTarget: 1, isMandatory: false },
      { id: "ad-c7", category: 'career', title: "Challenge the Dubai World Cup", description: "Measure her dirt grit on Meydan’s global stage (contested in 2002).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: false },
      { id: "ad-c8", category: 'career', title: "Dual-Surface Graded Legend", description: "Win graded races on both Turf and Dirt across her eclectic campaign.", progressTarget: 5, isMandatory: false },
      { id: "ad-c9", category: 'career', title: "Challenge the Champions Cup", description: "Contest Japan’s premier autumn dirt championship in tribute to her Morioka/Tokyo dirt triumphs.", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'ad-p1', category: 'personal', title: 'Respectful Superfan Field Notes', description: 'Keep praising her fellow Umamusume without burning herself out juggling merch runs and practice.', progressTarget: 2 },
      { id: 'ad-p2', category: 'personal', title: "Miracle Massage Thank-You", description: "Put her famously miraculous massage skills to good use cheering up hardworking classmates.", progressTarget: 2 },
      { id: 'ad-p3', category: 'personal', title: 'Organize Her Photocard Binder', description: 'Sort her prized fan snapshots cleanly by generation without letting practice hours slip past dinner.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ad-h1', category: 'hidden', title: 'Even Otaku Stand Center Stage', description: 'Earn admiration from the very heroes she worships by winning on both Turf and Dirt.', conditionSummary: 'Win both a Dirt and a Turf fixture with high mood' },
    ],
    legacy: [
      { id: 'ad-l1', category: 'legacy', title: 'Patron Saint of All-Surface Passion', description: 'Prove pure love for racing can rewrite every rule about turf versus dirt.' },
    ],
    potentialChallenges: ['Gets distracted by shipping debates and tends to give away too much energy helping others.'],
    keyRivalNames: ['TM Opera O', 'Meisho Doto', 'Agnes Tachyon'],
  },
  'agnes-tachyon': {
    career: [
      { id: "at-c1", category: 'career', title: "Win the Satsuki Sho Undefeated", description: "Prove her astonishing acceleration theory in Nakayama’s 2000m Classic opener.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "at-c2", category: 'career', title: "Win the Yayoi Sho Trial", description: "Command Nakayama’s 2000m Satsuki Sho prep in effortless style.", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: true },
      { id: "at-c3", category: 'career', title: "Radio Tampa Hai Juvenile Triumph", description: "Open her graded ledger at 2000m against elite juvenile rivals.", targetRaceId: "hopeful-stakes", progressTarget: 1, isMandatory: false },
      { id: "at-c4", category: 'career', title: "Protect the Tokyo Yushun Dream", description: "Manage leg health and Wit carefully to reach the Derby her real career missed.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "at-c5", category: 'career', title: "Unblemished Acceleration Data", description: "Log 4 consecutive turf victories with balanced durability training.", progressTarget: 4, isMandatory: false },
      { id: "at-c6", category: 'career', title: "Classic-Generation Showdown", description: "Test her physics against Manhattan Cafe and Jungle Pocket across middle distances.", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "at-c7", category: 'career', title: "Beyond the 4-Start Horizon", description: "Sustain peak turf form into older-horse G1 contention without injury.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'at-p1', category: 'personal', title: 'Tea, Sweets & Health Checks', description: 'Agree to regular leg inspections and sweet-tea breaks instead of pulling all-nighters in the lab.', progressTarget: 2 },
      { id: 'at-p2', category: 'personal', title: "Organize Lab Notes by Sunset", description: "Sort scribbled acceleration formulas into one tidy binder so Manhattan Cafe can walk through safely.", progressTarget: 2 },
      { id: 'at-p3', category: 'personal', title: 'Drink Plain Black Tea Without Sugar Experiments', description: 'Survive one afternoon café break beside Manhattan Cafe using zero mystery syrups or lab vials.', progressTarget: 3 },
      { id: 'at-p4', category: 'personal', title: 'Keep One Sleep-Log Streak Above Seven Hours', description: 'Let Jungle Pocket and Manhattan Cafe drag her away from flasks before midnight.', progressTarget: 4 },
    ],
    hidden: [
      { id: 'at-h1', category: 'hidden', title: 'The Guinea Pig’s True Value', description: 'Admit she genuinely wants to run alongside her Trainer — not merely observe data points.', conditionSummary: 'Complete 6+ injury-free trainings with high Trust' },
    ],
    legacy: [
      { id: 'at-l1', category: 'legacy', title: 'A Formula Written on Turf', description: 'Leave a dazzling blueprint of speed that inspires every scientist and runner who follows.' },
    ],
    potentialChallenges: ['Notoriously reckless with leg strain and hates interruptions during lab experiments.'],
    keyRivalNames: ['Manhattan Cafe', 'Jungle Pocket', 'Dantsu Flame'],
  },
  'air-groove': {
    career: [
      { id: "agv-c1", category: 'career', title: "Win the Yushun Himba (Oaks)", description: "Command Tokyo’s 2400m filly Classic with razor-sharp authority.", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "agv-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Triumph over top colts and older runners in Tokyo’s 2000m autumn championship.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "agv-c3", category: 'career', title: "Back-to-Back Sapporo Kinen", description: "Claim Hokkaido’s premier 2000m summer G2 twice like her 1997–1998 double.", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "agv-c4", category: 'career', title: "Win the Osaka Hai", description: "Add Hanshin’s 2000m spring championship (G2 in her era) to her regal record.", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "agv-c5", category: 'career', title: "Win the Tulip Sho", description: "Set the tone for her Classic spring in Hanshin’s 1600m Oka Sho trial.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "agv-c6", category: 'career', title: "Win the Mermaid Stakes", description: "Demonstrate sharp three-year-old form against older mares at Hanshin.", targetRaceId: "mermaid-stakes", progressTarget: 1, isMandatory: false },
      { id: "agv-c7", category: 'career', title: "Challenge the Japan Cup", description: "Test the Empress standard against international guests at Tokyo (2nd twice).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "agv-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Close the season battling Japan’s best at Nakayama (3rd in 1997).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "agv-c9", category: 'career', title: "Horse of the Year Standard", description: "Collect 6 graded wins embodying the 1997 Horse of the Year Empress.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'agv-p1', category: 'personal', title: 'Greenhouse Sanctuary', description: 'Tend flowers quietly between Council duties and demanding workout blocks.', progressTarget: 2 },
      { id: 'agv-p2', category: 'personal', title: "Inspect Trackside Turf Conditions", description: "Walk the backstretch calmly after council meetings to enjoy the morning breeze without carrying a clipboard.", progressTarget: 2 },
      { id: 'agv-p3', category: 'personal', title: 'Laugh Through One Awkward Council Pun', description: 'Unwind after Student Council paperwork by tending campus roses and enduring Symboli Rudolf’s worst joke.', progressTarget: 3 },
      { id: 'agv-p4', category: 'personal', title: 'Share Tea in the Botanical Courtyard', description: 'Take a whole hour off council discipline simply admiring sunlit blooms.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'agv-h1', category: 'hidden', title: 'Beyond the Vice President’s Ledger', description: 'Let herself laugh freely after a clean victory without correcting anyone’s pun first.', conditionSummary: 'Maintain strong Comfort & Respect across 3 wins' },
    ],
    legacy: [
      { id: 'agv-l1', category: 'legacy', title: 'The Undying Empress of Tracen', description: 'Set a standard of poise, duty, and competitive fire admired by generations.' },
    ],
    potentialChallenges: ['Carries heavy Student Council responsibilities and dislikes sudden flashes or sloppy excuses.'],
    keyRivalNames: ['Silence Suzuka', 'Symboli Rudolf', 'Mejiro Dober'],
  },
  'air-messiah': {
    career: [
      { id: "am-c1", category: 'career', title: "Win the Shuka Sho", description: "Storm down Kyoto’s inner 2000m straight to defeat Rhein Kraft as she did in 2005.", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "am-c2", category: 'career', title: "Win the Rose Stakes", description: "Take Hanshin’s autumn filly trial on the road to Kyoto (2000m in 2005; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: true },
      { id: "am-c3", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Duel Cesario across Tokyo’s 2400m filly Classic (narrow 2nd in 2005).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: false },
      { id: "am-c4", category: 'career', title: "Contend in the Oka Sho", description: "Battle her brilliant 2005 filly generation over Hanshin’s 1600m Classic.", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "am-c5", category: 'career', title: "Challenge the Queen Elizabeth II Cup", description: "Step up against older mares at Kyoto’s 2200m autumn test.", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "am-c6", category: 'career', title: "Challenge the Victoria Mile", description: "Contest Tokyo’s 1600m spring mares championship (2nd in 2006).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "am-c7", category: 'career', title: "Tulip Sho Spring Tune-Up", description: "Run in Hanshin’s key 1600m Oka Sho trial (3rd in 2005).", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "am-c8", category: 'career', title: "Graceful Heir to Air Groove", description: "Score 3 graded turf victories upholding the Shuka Sho heroine’s quiet determination.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'ams-p1', category: 'personal', title: 'Spotless Chalkboards, Clear Mind', description: 'Balance perfectionist habits with warm encouragement beside her closest peers.', progressTarget: 2 },
      { id: 'ams-p2', category: 'personal', title: "Organize Her Music Score Stand", description: "Arrange sheet music and calm evening playlists peacefully away from heavy race expectations.", progressTarget: 2 },
      { id: 'ams-p3', category: 'personal', title: 'Write Honest Praise in Her Own Margin', description: 'Accept compliments from Rhein Kraft and Cesario without brushing every achievement off as luck.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ams-h1', category: 'hidden', title: 'Carried Forward by Two Hearts', description: 'Realize her victory belongs to herself just as much as the legacy she honors.', conditionSummary: 'Win the Shuka Sho or reach high Emotional Closeness' },
    ],
    legacy: [
      { id: 'ams-l1', category: 'legacy', title: 'A Promise Finally Fulfilled', description: 'Answer a decades-old dream with grace, grit, and quiet determination.' },
    ],
    potentialChallenges: ['Struggles with sudden spotlight pressure and overthinks small imperfections.'],
    keyRivalNames: ['Cesario', 'Rhein Kraft', 'Daring Heart'],
  },
  'air-shakur': {
    career: [
      { id: "as-c1", category: 'career', title: "Win the Satsuki Sho", description: "Snatch Nakayama’s 2000m Classic opener with grit and biting focus.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "as-c2", category: 'career', title: "Win the Kikuka Sho", description: "Outlast every challenger in Kyoto’s 3000m autumn stamina Classic.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "as-c3", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Relive the razor-thin 7cm classic duel against Agnes Flight (2nd in 2000).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "as-c4", category: 'career', title: "King George VI & Queen Elizabeth Quest", description: "Travel to Ascot, UK to test her raw talent across 2406m European turf (contested 2000).", targetRaceId: "king-george-vi", progressTarget: 1, isMandatory: false },
      { id: "as-c5", category: 'career', title: "Challenge the Arima Kinen", description: "Square off with TM Opera O and Meisho Doto at Nakayama’s winter finale.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "as-c6", category: 'career', title: "Kobe Shimbun Hai Prep", description: "Contest Hanshin’s 2400m Kikuka Sho stepping stone (2nd in 2000).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "as-c7", category: 'career', title: "Yayoi Sho Trial", description: "Build Classic momentum at Nakayama’s 2000m spring trial (3rd in 2000).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "as-c8", category: 'career', title: "Osaka Hai Older-Horse Challenge", description: "Test middle-distance sharpness at Hanshin (2nd in 2002).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "as-c9", category: 'career', title: "Double-Crown Classic Resolve", description: "Complete at least 3 graded turf victories proving her thorny brilliance.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'ask-p1', category: 'personal', title: 'Debug the Off-Track Routine', description: 'Share coding notes and low-key breaks where logic doesn’t have to stay lonely.', progressTarget: 2 },
      { id: 'ask-p2', category: 'personal', title: "Fine-Tune Her Espresso Roast Ratios", description: "Brew balanced dark-roast cups in the dorm kitchen while trading dry banter with Meisho Doto.", progressTarget: 2 },
      { id: 'ask-p3', category: 'personal', title: 'Trade Street-Food Recommendations With Fine Motion', description: 'Close the laptop for one evening walk and let Fine Motion pick a noisy local noodle stall.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ask-h1', category: 'hidden', title: 'The Unquantifiable Variable', description: 'Admit that trust between runner and Trainer cannot be reduced to raw probability.', conditionSummary: 'Reach high Intellectual Connection & Trust' },
    ],
    legacy: [
      { id: 'ask-l1', category: 'legacy', title: 'Logic Tempered by Fire', description: 'Prove analytical precision and rebellious edge make an unstoppable tandem.' },
    ],
    potentialChallenges: ['Brusque when pushed carelessly; cicadas and noisy distractions test her focus.'],
    keyRivalNames: ['Agnes Tachyon', 'Fine Motion'],
  },
  'almond-eye': {
    career: [
      { id: "ae-c1", category: 'career', title: "Sweep the Fillies’ Triple Tiara", description: "Capture Oka Sho, Yushun Himba, and Shuka Sho in historic 2018 fashion.", targetRaceId: "shuka-sho", targetRaceIds: ["oka-sho","yushun-himba","shuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "ae-c2", category: 'career', title: "Win the Japan Cup (World-Record Standard)", description: "Command Tokyo’s 2400m flagship like her unforgettable 2018 & 2020 victories.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "ae-c3", category: 'career', title: "Win the Dubai Turf", description: "Travel to Meydan, UAE and claim the 1800m turf G1 as she did in 2019.", targetRaceId: "dubai-turf", progressTarget: 1, isMandatory: true },
      { id: "ae-c4", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Dominate Tokyo’s 2000m autumn championship like her 2019–2020 double.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "ae-c5", category: 'career', title: "Win the Victoria Mile", description: "Showcase devastating mile speed in Tokyo’s 1600m mares G1.", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "ae-c6", category: 'career', title: "Shinzan Kinen Breakthrough", description: "Launch her graded campaign with a dazzling rally in Kyoto’s 1600m G3.", targetRaceId: "shinzan-kinen", progressTarget: 1, isMandatory: false },
      { id: "ae-c7", category: 'career', title: "Challenge the Yasuda Kinen", description: "Test lightning mile acceleration against Japan’s sharpest milers (3rd in 2019, 2nd in 2020).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "ae-c8", category: 'career', title: "Nine-Crown Record Run", description: "Accumulate 8+ graded victories worthy of Japan’s nine-G1 queen.", progressTarget: 8, isMandatory: false },
      { id: "ae-c9", category: 'career', title: "Global Turf Icon", description: "Win at least 1 overseas Group 1 alongside domestic G1 glory.", targetRaceIds: ["dubai-turf","japan-cup"], progressTarget: 2, isMandatory: false },
    ],
    personal: [
      { id: 'ae-p1', category: 'personal', title: 'Spot-the-Difference Breaks', description: 'Keep playful focus between fierce G1 preparations with lighthearted challenges.', progressTarget: 2 },
      { id: 'ae-p2', category: 'personal', title: "Review Race Tape With Fresh Eyes", description: "Study rival finishing kicks calmly for twenty minutes, then close the notebook to enjoy easy campus laughs.", progressTarget: 2 },
      { id: 'ae-p3', category: 'personal', title: "Stay Cool Beyond the Spotlight", description: "Skip stifling saunas and disguises for an easy, honest afternoon off the podium.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'ae-h1', category: 'hidden', title: 'Nine-Crown Horizon', description: 'Forge a dazzling domestic and overseas record worthy of a generational icon.', conditionSummary: 'Win an international G1 or achieve 4+ total wins' },
    ],
    legacy: [
      { id: 'ae-l1', category: 'legacy', title: 'A Radiant Standard Worldwide', description: 'Inspire future generations to chase records far beyond Japan’s borders.' },
    ],
    potentialChallenges: ['Hates losing even in casual games; manage overseas acclimation carefully.'],
    keyRivalNames: ['Chrono Genesis', 'Gran Alegria', 'Daring Tact'],
  },
  'aston-machan': {
    career: [
      { id: "asm-c1", category: 'career', title: "Win the Sprinters Stakes", description: "Wire Nakayama’s 1200m autumn sprint G1 just as she bravely did in 2007.", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "asm-c2", category: 'career', title: "Win the Fillies’ Revue", description: "Claim Hanshin’s 1400m spring filly trial with unstoppable front-running speed.", targetRaceId: "fillies-revue", progressTarget: 1, isMandatory: true },
      { id: "asm-c3", category: 'career', title: "Win the Fantasy Stakes", description: "Capture Kyoto’s 1400m juvenile fillies G3.", targetRaceId: "fantasy-stakes", progressTarget: 1, isMandatory: false },
      { id: "asm-c4", category: 'career', title: "Challenge the Hanshin Juvenile Fillies", description: "Duel Vodka in the 2006 juvenile fillies championship (2nd).", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "asm-c5", category: 'career', title: "Challenge the Oka Sho", description: "Take her sprinter-miler speed into Hanshin’s 1600m Classic.", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "asm-c6", category: 'career', title: "Challenge the NHK Mile Cup", description: "Contest Tokyo’s 1600m three-year-old championship.", targetRaceId: "nhk-mile-cup", progressTarget: 1, isMandatory: false },
      { id: "asm-c7", category: 'career', title: "Remembered Across Every Sprint", description: "Win 4 graded fixtures at 1200m–1400m so her name is never forgotten.", progressTarget: 4, isMandatory: false },
      { id: "asm-c8", category: 'career', title: "Defend Early-Season Form", description: "Post a spring sprint statement in the Ocean Stakes or Takamatsunomiya Kinen.", targetRaceId: "ocean-stakes", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'am-p1', category: 'personal', title: 'Scrapbook of Firsts', description: 'Collect everyday outings, photos, and darts challenges she can look back on anytime.', progressTarget: 2 },
      { id: 'am-p2', category: 'personal', title: "Nature Notes & Quiet Impressions", description: "Pause to observe clouds, bugs, and small campus details so every shared day stays unforgettable.", progressTarget: 2 },
      { id: 'am-p3', category: 'personal', title: 'Leave a Ribbon Where Friends Find It', description: 'Pose for candid mascot photos with Curren Chan and Vodka so her smile stays in everyone’s camera roll.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'am-h1', category: 'hidden', title: 'Never Forgotten', description: 'Earn her own plushie and celebrate a milestone where the whole paddock chants her name.', conditionSummary: 'Win her own plushie or reach high Emotional Closeness' },
    ],
    legacy: [
      { id: 'am-l1', category: 'legacy', title: 'A Mascot Remembered Forever', description: 'Leave an unmistakable joyful mark on Tracen’s halls and fan memories.' },
    ],
    potentialChallenges: ['Balances quiet longing for permanence with high-tempo sprint conditioning.'],
    keyRivalNames: ['Vodka', 'Daiwa Scarlet'],
  },
  'bamboo-memory': {
    career: [
      { id: "bm-c1", category: 'career', title: "Win the Yasuda Kinen", description: "Outrun Japan’s top milers in Tokyo’s 1600m spring G1 (1989).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "bm-c2", category: 'career', title: "Win the Sprinters Stakes", description: "Seize Nakayama’s 1200m sprint crown with ferocious closing grit (1990).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "bm-c3", category: 'career', title: "Win the Swan Stakes", description: "Capture Kyoto’s 1400m autumn sprint-mile G2 prep (1989).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: false },
      { id: "bm-c4", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Honor her 1990 Takamatsunomiya Hai victory (G2 in her era, now G1).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "bm-c5", category: 'career', title: "Challenge the Mile Championship", description: "Relive her razor-thin 1989 photo-finish duel with Oguri Cap (2nd).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "bm-c6", category: 'career', title: "Contend in the Keio Hai Spring Cup", description: "Sharpen sprint-mile sharpness over Tokyo’s 1400m turf G2.", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "bm-c7", category: 'career', title: "Contend in the CBC Sho", description: "Keep up fighting discipline committee spirit across summer sprint company.", targetRaceId: "cbc-sho", progressTarget: 1, isMandatory: false },
      { id: "bm-c8", category: 'career', title: "Iron Sprint-Mile Campaign", description: "Claim 5 graded wins across sprint and mile divisions.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'bm-p1', category: 'personal', title: 'Slow Down at the Lunch Table', description: 'Practice chewing properly and resting thoroughly alongside early-bird patrol duties.', progressTarget: 2 },
      { id: 'bm-p2', category: 'personal', title: "Lead Morning Warm-Up Cadences", description: "Channel discipline-committee enthusiasm into crisp, upbeat stretch counts everyone enjoys.", progressTarget: 2 },
      { id: 'bm-p3', category: 'personal', title: 'Polish Kendo Bogu Without Patrol Overwork', description: 'Finish hall-monitor rounds on time and share quiet dojo tea with Yaeno Muteki instead of double shifts.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'bm-h1', category: 'hidden', title: 'Heart Behind the Armband', description: 'Earn an exuberant team salute for fairness and fierce sportsmanship.', conditionSummary: 'Reach high Respect & win 3 graded fixtures' },
    ],
    legacy: [
      { id: 'bm-l1', category: 'legacy', title: 'Captain of Honest Competition', description: 'Be remembered for fighting cleanly from first bell to final photo.' },
    ],
    potentialChallenges: ['Overcommits to disciplinary patrols and bolts through meals when excited.'],
    keyRivalNames: ['Oguri Cap', 'Yaeno Muteki'],
  },
  'believe': {
    career: [
      { id: "blv-c1", category: 'career', title: "Win the Sprinters Stakes", description: "Become Sunday Silence’s first G1 sprint champion over 1200m (2002).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "blv-c2", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Complete the sprint G1 double at Chukyo in March (2003).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: true },
      { id: "blv-c3", category: 'career', title: "Win the Centaur Stakes", description: "Take Hanshin’s 1200m autumn sprint trial (2002).", targetRaceId: "centaur-stakes", progressTarget: 1, isMandatory: false },
      { id: "blv-c4", category: 'career', title: "Win the Hakodate Sprint Stakes", description: "Showcase summer coastal speed over 1200m in Hokkaido (2003).", targetRaceId: "hakodate-sprint-stakes", progressTarget: 1, isMandatory: false },
      { id: "blv-c5", category: 'career', title: "Hong Kong Sprint Challenge", description: "Bring Japan’s elite female sprinter speed to Sha Tin’s 1200m G1 stage.", targetRaceId: "hk-sprint", progressTarget: 1, isMandatory: false },
      { id: "blv-c6", category: 'career', title: "Challenge the Keihan Hai", description: "Test late-season sprint sharpening across Kyoto’s 1200m G3.", targetRaceId: "keihan-hai", progressTarget: 1, isMandatory: false },
      { id: "blv-c7", category: 'career', title: "Maternal Sprint Poise", description: "Score 5 graded sprint victories honoring the 2003 Best Older Mare.", progressTarget: 5, isMandatory: false },
      { id: "blv-c8", category: 'career', title: "Defend the Sprint Crown", description: "Run back-to-back top-tier 1200m finals across spring and autumn.", targetRaceIds: ["takamatsunomiya-kinen","sprinters-stakes"], progressTarget: 2, isMandatory: false },
    ],
    personal: [
      { id: 'blv-p1', category: 'personal', title: 'Quiet Craftsmanship Off the Track', description: 'Balance meticulous gear care with relaxed evenings away from sad films.', progressTarget: 2 },
      { id: 'blv-p2', category: 'personal', title: "Late-Night Radio English Study", description: "Keep threading needles neatly and tuning into English broadcasts in quiet evening hours.", progressTarget: 2 },
      { id: 'blv-p3', category: 'personal', title: 'Teach Younger Sprinters Starting-Gate Poise', description: 'Pass along quiet gate routines to Curren Chan over calm post-practice stretches.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'blv-h1', category: 'hidden', title: 'The Pinnacle of Effort', description: 'Hear the quiet crowd erupt when her painstaking preparation becomes effortless speed.', conditionSummary: 'Win both spring and autumn sprint G1s or reach high Speed' },
    ],
    legacy: [
      { id: 'blv-l1', category: 'legacy', title: 'Master Artisan of 1200m', description: 'Show that steady craft can outlast flashy bursts across an entire era.' },
    ],
    potentialChallenges: ['Refuses shortcuts even when fatigued; remind her rest is part of the craft.'],
    keyRivalNames: ['Calstone Light O', 'Durandal'],
  },
  'biko-pegasus': {
    career: [
      { id: "bp-c1", category: 'career', title: "Win the Keisei Hai", description: "Deliver the sharp 1994 juvenile/3yo graded breakthrough at Nakayama.", targetRaceId: "keisei-hai", progressTarget: 1, isMandatory: true },
      { id: "bp-c2", category: 'career', title: "Win the Centaur Stakes", description: "Strike late down the outside in the 1995 autumn sprint trial.", targetRaceId: "centaur-stakes", progressTarget: 1, isMandatory: true },
      { id: "bp-c3", category: 'career', title: "Challenge the Sprinters Stakes", description: "Chase her elusive G1 crown after back-to-back 2nd-place finishes (1994–1995).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "bp-c4", category: 'career', title: "Challenge the Takamatsunomiya Kinen", description: "Push for redemption after finishing 2nd in 1996.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "bp-c5", category: 'career', title: "Challenge the Yasuda Kinen", description: "Carry her hero’s charge down Tokyo’s 1600m straight (contested 1995–1997).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "bp-c6", category: 'career', title: "Challenge the Mile Championship", description: "Stand tall against Japan’s best autumn milers.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "bp-c7", category: 'career', title: "Contend in the Swan Stakes", description: "Sharpen her explosive sprint finish in Kyoto’s 1400m G2.", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: false },
      { id: "bp-c8", category: 'career', title: "Heroic Comeback Campaign", description: "Earn 3 graded victories while keeping fans cheering across seasons.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'bp-p1', category: 'personal', title: 'Heroic Snack Discipline', description: 'Keep track of her lunchtime appetite alongside Akebono’s giant feasts.', progressTarget: 2 },
      { id: 'bp-p2', category: 'personal', title: "Trade Hero Notes on High Branches", description: "Share her favorite superhero stunts without accidentally polishing off three bento boxes at once.", progressTarget: 2 },
      { id: 'bp-p3', category: 'personal', title: 'Customize a Mini Hero Emblem Patch', description: 'Stitch a bright justice emblem onto her gym bag alongside Hishi Akebono’s snacks.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'bp-h1', category: 'hidden', title: 'True Hero Without a Costume', description: 'Lift a younger runner’s spirit with honest grit and wholesome teamwork.', conditionSummary: 'Complete 3 outings with steady energy and zero injuries' },
    ],
    legacy: [
      { id: 'bp-l1', category: 'legacy', title: 'Symbol of Never Backing Down', description: 'Leave behind a dazzling heroic smile every rookie remembers.' },
    ],
    potentialChallenges: ['Unconsciously eats huge portions and pushes recklessly when playing the hero.'],
    keyRivalNames: ['Hishi Akebono', 'Sakura Bakushin O'],
  },
  'biwa-hayahide': {
    career: [
      { id: "bh-c1", category: 'career', title: "Win the Kikuka Sho", description: "Dominate Kyoto’s 3000m autumn Classic in record-setting fashion (1993).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "bh-c2", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Affirm her staying supremacy across Kyoto’s 3200m marathon (1994).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "bh-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Crush the Grand Prix field by five lengths (1994).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "bh-c4", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s autumn Classic trial with clinical precision (1993).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "bh-c5", category: 'career', title: "Win the Kyoto Kinen", description: "Open her 1994 Horse-of-the-Year defense with commanding poise.", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "bh-c6", category: 'career', title: "Win the Sankei Sho All Comers", description: "Deliver a dominant autumn tune-up at Nakayama (1994).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "bh-c7", category: 'career', title: "Win the Daily Hai Nisai Stakes", description: "Begin her flawless top-2 streak in the juvenile G2.", targetRaceId: "daily-hai-nisai-stakes", progressTarget: 1, isMandatory: false },
      { id: "bh-c8", category: 'career', title: "BNW Classic Rivalry", description: "Duel Narita Taishin and Winning Ticket in Satsuki Sho & Tokyo Yushun (2nd in both).", targetRaceIds: ["satsuki-sho","tokyo-yushun"], progressTarget: 2, isMandatory: false },
      { id: "bh-c9", category: 'career', title: "Challenge the Arima Kinen", description: "Battle Tokai Teio in the unforgettable 1993 finale (2nd).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "bh-c10", category: 'career', title: "Model Consistency Standard", description: "Claim 7 graded wins maintaining an unmatched podium streak.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'bh-p1', category: 'personal', title: 'Haircare & Rainy-Season Calm', description: 'Laugh off humidity and tidying worries with her BNW companions.', progressTarget: 2 },
      { id: 'bh-p2', category: 'personal', title: "Sketch Track Geometry Cleanly", description: "Map clean cornering lines over roasted barley tea with Ikuno Dictus before shutting the notebook for dinner.", progressTarget: 2 },
      { id: 'bh-p3', category: 'personal', title: 'Trust Instincts Without Over-Measuring', description: 'Enjoy a boardwalk stroll with Winning Ticket and Narita Taishin without bringing wind-resistance charts.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'bh-h1', category: 'hidden', title: 'Beyond the Equation', description: 'Embrace a wild cheering sprint alongside her sister Narita Brian.', conditionSummary: 'Win 3 graded races with high Wit' },
    ],
    legacy: [
      { id: 'bh-l1', category: 'legacy', title: 'The Model of Tactical Perfection', description: 'Prove calm intellect and blazing heart belong side by side.' },
    ],
    potentialChallenges: ['Overanalyzes setbacks and loathes rainy-season hair frizz.'],
    keyRivalNames: ['Winning Ticket', 'Narita Taishin', 'Narita Brian'],
  },
  'blast-onepiece': {
    career: [
      { id: "bo-c1", category: 'career', title: "Win the Arima Kinen", description: "Overpower older champions at Nakayama as a 3yo just like 2018.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "bo-c2", category: 'career', title: "Win the Sapporo Kinen", description: "Capture Hokkaido’s premier 2000m summer G2 (2019).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: true },
      { id: "bo-c3", category: 'career', title: "Win the American Jockey Club Cup", description: "Claim Nakayama’s 2200m winter G2 with towering stride power (2020).", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: false },
      { id: "bo-c4", category: 'career', title: "Win the Mainichi Hai", description: "Storm to her first graded title at Hanshin over 1800m (2018).", targetRaceId: "mainichi-hai", progressTarget: 1, isMandatory: false },
      { id: "bo-c5", category: 'career', title: "Win the Niigata Kinen", description: "Demonstrate big-frame acceleration down Niigata’s long summer straight (2018).", targetRaceId: "niigata-kinen", progressTarget: 1, isMandatory: false },
      { id: "bo-c6", category: 'career', title: "Challenge the Kikuka Sho", description: "Test 3000m stamina against the 2018 Classic cohort (4th).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "bo-c7", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Journey to ParisLongchamp like her ambitious 2019 French expedition.", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "bo-c8", category: 'career', title: "Contend in the Osaka Hai", description: "Clash with elite older runners at Hanshin’s 2000m spring G1.", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "bo-c9", category: 'career', title: "Grand-Frame Graded Record", description: "Build 5 graded turf wins across 1800m–2500m tests.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'bo-p1', category: 'personal', title: 'Bonds Across Every Stable', description: 'Bring teammates together through warm encouragement and open-hearted camaraderie.', progressTarget: 2 },
      { id: 'bo-p2', category: 'personal', title: "Value-Pack Caramel Treasure Box", description: "Keep brightening hallways with joyful energy and neatly stashing keepsakes in her caramel tin.", progressTarget: 2 },
      { id: 'bo-p3', category: 'personal', title: 'Host a Picnic Across Dorm Lines', description: 'Bring Ritto and Miho friends together around one oversized picnic blanket stacked with shared snacks.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'bo-h1', category: 'hidden', title: 'Giant Wave at Nakayama', description: 'Deliver a breakthrough upset against older champions on heavy winter turf.', conditionSummary: 'Win the Arima Kinen or build high Power & Trust' },
    ],
    legacy: [
      { id: 'bo-l1', category: 'legacy', title: 'A Friendly Titan Remembered', description: 'Leave proof that warmth and sheer power lift an entire generation together.' },
    ],
    potentialChallenges: ['Requires deep Power and Stamina conditioning to handle heavy Nakayama inclines.'],
    keyRivalNames: ['Almond Eye', 'Kiseki'],
  },
  'bubble-gum-fellow': {
    career: [
      { id: "bgf-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Capture the 1995 juvenile turf G1 crown with polished maturity.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "bgf-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Become the first modern 3yo to defeat older stars in Tokyo’s 2000m G1 (1996).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "bgf-c3", category: 'career', title: "Win the Spring Stakes", description: "Command Nakayama’s 1800m Classic trial (1996).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "bgf-c4", category: 'career', title: "Win the Naruo Kinen", description: "Carry heavy older-horse form to victory in the 1997 G2 edition.", targetRaceId: "naruo-kinen", progressTarget: 1, isMandatory: false },
      { id: "bgf-c5", category: 'career', title: "Win the Mainichi Okan", description: "Topple top middle-distance rivals in Tokyo’s 1800m autumn G2 (1997).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "bgf-c6", category: 'career', title: "Challenge the Japan Cup", description: "Test her brilliant turn of foot against global guests (2nd in 1997).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "bgf-c7", category: 'career', title: "Challenge the Yasuda Kinen", description: "Sprint home against top milers at Tokyo (3rd in 1997).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "bgf-c8", category: 'career', title: "Golden-Era Middle-Distance Form", description: "Log 5 graded wins highlighting Sunday Silence’s pioneer champion.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'bgf-p1', category: 'personal', title: 'Balloon Art & Harmony Breaks', description: 'Unwind with a cappella songs and creative morale boosters for the squad.', progressTarget: 2 },
      { id: 'bgf-p2', category: 'personal', title: "Host a Cheerful Rookie Sprint Clinic", description: "Encourage nervous underclassmen with warm pacing pointers and upbeat smiles along the practice chute.", progressTarget: 2 },
      { id: 'bgf-p3', category: 'personal', title: 'Lead an Impromptu Dorm Cheer', description: 'Turn a sluggish rainy evening into an upbeat chorus with Sakura Chitose O and Fenomeno.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'bgf-h1', category: 'hidden', title: 'Captain’s Quiet Recovery', description: 'Return stronger after resting carefully instead of masking fatigue.', conditionSummary: 'Reach high Trust without active injury conditions' },
    ],
    legacy: [
      { id: 'bgf-l1', category: 'legacy', title: 'Trailblazing Spirit of the Era', description: 'Inspire younger runners to dream big from their very first classic.' },
    ],
    potentialChallenges: ['Pushes hard to set a fearless example; watch for fatigue after sharp races.'],
    keyRivalNames: ['Sakura Laurel', 'Marvelous Sunday'],
  },
  'buena-vista': {
    career: [
      { id: "bv-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies", description: "Unleash her electric closing burst to claim the 2008 juvenile crown.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "bv-c2", category: 'career', title: "Win the Oka Sho & Yushun Himba", description: "Take both spring legs of the 2009 Fillies’ Triple Tiara.", targetRaceId: "yushun-himba", targetRaceIds: ["oka-sho","yushun-himba"], progressTarget: 2, isMandatory: true },
      { id: "bv-c3", category: 'career', title: "Win the Victoria Mile", description: "Display decisive queenly acceleration in Tokyo’s 1600m mares G1 (2010).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "bv-c4", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Outclass the 2010 older-horse field across Tokyo’s 2000m championship.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "bv-c5", category: 'career', title: "Win the Japan Cup", description: "Seize emotional redemption down Tokyo’s 2400m straight (2011).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "bv-c6", category: 'career', title: "Win the Tulip Sho", description: "Begin her Classic spring with a signature Hanshin trial victory (2009).", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "bv-c7", category: 'career', title: "Win the Kyoto Kinen", description: "Launch her 2010 Horse-of-the-Year season at Kyoto (2200m G2).", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "bv-c8", category: 'career', title: "Challenge the Dubai Sheema Classic", description: "Travel to Meydan, UAE for 2410m turf prestige (2nd in 2010).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: false },
      { id: "bv-c9", category: 'career', title: "Challenge the Arima Kinen", description: "Battle Nakayama’s grand winter finale (2nd in 2009 & 2010).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "bv-c10", category: 'career', title: "Six-G1 Empress Legacy", description: "Accumulate 7+ graded wins worthy of a beloved two-time champion mare.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'bv-p1', category: 'personal', title: 'Homemade Bentos & Quiet Archery', description: 'Share thoughtful bento lunches and centered kyudo breathing sessions.', progressTarget: 2 },
      { id: 'bv-p2', category: 'personal', title: "Polish Her Starting-Gate Balance", description: "Enjoy light agility drills and sunny courtyard chats with Special Week between serious stakes camps.", progressTarget: 2 },
      { id: 'bv-p3', category: 'personal', title: 'Share Old Family Photo Albums With Friends', description: 'Open treasured childhood snapshots beside Special Week and Gentildonna over warm roasted green tea.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'bv-h1', category: 'hidden', title: 'The Breathtaking View Found', description: 'Turn every heart-stopping near-miss into a triumph shared side by side.', conditionSummary: 'Win the Japan Cup or earn 4+ career victories' },
    ],
    legacy: [
      { id: 'bv-l1', category: 'legacy', title: 'Beloved Jewel of Her Era', description: 'Stand remembered forever for unwavering grace and breathtaking finishing speed.' },
    ],
    potentialChallenges: ['Strong sense of duty keeps her running through tough margins; guard her stamina and mood.'],
    keyRivalNames: ['Orfevre', 'Red Desire', 'Victoire Pisa'],
  },
  'calstone-light-o': {
    career: [
      { id: "clo-c1", category: 'career', title: "Win the Sprinters Stakes", description: "Blast clear down Nakayama’s 1200m G1 sprint straight (2004).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "clo-c2", category: 'career', title: "Win the Ibis Summer Dash", description: "Honor her immortal 1000m Niigata straight record wins (2002 & 2004).", targetRaceId: "ibis-summer-dash", progressTarget: 1, isMandatory: true },
      { id: "clo-c3", category: 'career', title: "Challenge the Takamatsunomiya Kinen", description: "Test maximum sprint velocity around Chukyo’s 1200m G1.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "clo-c4", category: 'career', title: "Contend in the Silk Road Stakes", description: "Sharpen straight-line early speed in Kyoto’s winter 1200m G3.", targetRaceId: "silk-road-stakes", progressTarget: 1, isMandatory: false },
      { id: "clo-c5", category: 'career', title: "Contend in the Centaur Stakes", description: "Take her front-running fury into Hanshin’s 1200m autumn prep.", targetRaceId: "centaur-stakes", progressTarget: 1, isMandatory: false },
      { id: "clo-c6", category: 'career', title: "Challenge the Hong Kong Sprint", description: "Match blistering raw speed against Asia’s finest at Sha Tin.", targetRaceId: "hk-sprint", progressTarget: 1, isMandatory: false },
      { id: "clo-c7", category: 'career', title: "Contend in the Ocean Stakes", description: "Open spring sprint preparations briskly at Nakayama.", targetRaceId: "ocean-stakes", progressTarget: 1, isMandatory: false },
      { id: "clo-c8", category: 'career', title: "Idaten Straight-Line Legend", description: "Score 4 graded sprint wins upholding her blistering 1000m–1200m legacy.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'clo-p1', category: 'personal', title: 'Corridor Sweeps & Simple Goals', description: 'Keep training instructions direct and clear — quadratic equations need not apply.', progressTarget: 2 },
      { id: 'clo-p2', category: 'personal', title: "Straight-Line Hallway Cleanup", description: "Channel dizzy-bat stamina into gleaming floor-wiping without overthinking quadratic equations.", progressTarget: 2 },
      { id: 'clo-p3', category: 'personal', title: 'Turn One Corner Without Overthinking', description: 'Take a winding shopping-arcade stroll with Believe and Durandal instead of taking only straight crosswalks.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'clo-h1', category: 'hidden', title: 'Zero Corners Needed', description: 'Show that single-minded honesty outruns hesitation every time.', conditionSummary: 'Build high Speed with 3+ clean victories' },
    ],
    legacy: [
      { id: 'clo-l1', category: 'legacy', title: 'Flash Faster Than Daylight', description: 'Leave an unforgettable streak of pure velocity etched in turf lore.' },
    ],
    potentialChallenges: ['Takes instructions literally; keep tactical briefings crisp and straightforward.'],
    keyRivalNames: ['Believe', 'Durandal'],
  },
  'casino-drive': {
    career: [
      { id: "cd-c1", category: 'career', title: "Win the Peter Pan Stakes", description: "Echo her brilliant 2008 Belmont Park 3yo breakout victory in the Grade 2 Peter Pan Stakes.", targetRaceId: "peter-pan-stakes", progressTarget: 1, isMandatory: true },
      { id: "cd-c2", category: 'career', title: "Challenge the Belmont Stakes", description: "Reach the 2414m US classic she was withdrawn from on race morning in 2008 due to a bruised foot.", targetRaceId: "belmont-stakes", progressTarget: 1, isMandatory: true },
      { id: "cd-c3", category: 'career', title: "Contend in the Breeders’ Cup Classic", description: "Test top-level US dirt class at Santa Anita (12th in 2008 on synthetic).", targetRaceId: "breeders-cup-classic", progressTarget: 1, isMandatory: false },
      { id: "cd-c4", category: 'career', title: "Challenge the February Stakes", description: "Stand tall against Japan’s premier 1600m dirt stars (2nd in 2009).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "cd-c5", category: 'career', title: "Win the Alexandrite Stakes", description: "Claim Nakayama’s 1800m winter dirt Open fixture as she did in January 2009.", targetRaceId: "alexandrite-stakes", progressTarget: 1, isMandatory: false },
      { id: "cd-c6", category: 'career', title: "Contend in the Champions Cup (Japan Cup Dirt)", description: "Step onto Japan’s premier 1800m dirt championship stage (6th in 2008).", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: false },
      { id: "cd-c7", category: 'career', title: "Contend in the Dubai World Cup", description: "Experience Meydan’s global dirt stage (8th in 2009 at Nad Al Sheba).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: false },
      { id: "cd-c8", category: 'career', title: "Trans-Pacific Dirt Ambassador", description: "Claim 3+ dirt victories across Japan and the United States.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'cd-p1', category: 'personal', title: 'Leadership Beyond Checklists', description: 'Learn to trust her Trainer with risks instead of carrying every contingency alone.', progressTarget: 2 },
      { id: 'cd-p2', category: 'personal', title: "Choose Her Own Look Off-Track", description: "Shake off old dress-up-doll habits by picking relaxed travel outfits strictly on her own terms.", progressTarget: 2 },
      { id: 'cd-p3', category: 'personal', title: 'Play Low-Stakes Card Games for Fun', description: 'Join Forever Young and Marche Lorraine for casual card rounds where strategy takes a back seat to laughs.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'cd-h1', category: 'hidden', title: 'All-In on the Highest Peak', description: 'Turn bold planning into an overseas-caliber dirt triumph.', conditionSummary: 'Win 3+ races while maintaining strong energy discipline' },
    ],
    legacy: [
      { id: 'cd-l1', category: 'legacy', title: 'Architect of Global Dirt Ambition', description: 'Prove Japanese dirt contenders can dream of the tallest summits anywhere.' },
    ],
    potentialChallenges: ['Balances ambitious project plans with tough dirt stamina requirements.'],
    keyRivalNames: ['Forever Young', 'Marche Lorraine'],
  },
  'cesario': {
    career: [
      { id: "ces-c1", category: 'career', title: "Win the Yushun Himba (Japanese Oaks)", description: "Sweep Tokyo’s 2400m filly Classic with a breathtaking last-furlong surge (2005).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "ces-c2", category: 'career', title: "Win the American Oaks (US Grade 1)", description: "Make history at Santa Anita as the first Japanese-trained horse to win a US Grade 1.", targetRaceId: "american-oaks", progressTarget: 1, isMandatory: true },
      { id: "ces-c3", category: 'career', title: "Win the Flower Cup", description: "Claim Nakayama’s 1800m spring filly G3 in effortless style (2005).", targetRaceId: "flower-cup", progressTarget: 1, isMandatory: false },
      { id: "ces-c4", category: 'career', title: "Challenge the Oka Sho", description: "Relive her dramatic near-miss against Rhein Kraft (2nd in 2005).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "ces-c5", category: 'career', title: "Keep the 6-Start Brilliance Intact", description: "Stay remarkably sharp across 4+ graded wins while protecting her delicate legs.", progressTarget: 4, isMandatory: false },
      { id: "ces-c6", category: 'career', title: "US Summer Turf Showcase", description: "Test American West Coast turf class in California’s Del Mar Oaks.", targetRaceId: "del-mar-oaks", progressTarget: 1, isMandatory: false },
      { id: "ces-c7", category: 'career', title: "Japan-to-America Double Crown", description: "Win both the Yushun Himba and American Oaks in one unforgettable career.", targetRaceIds: ["yushun-himba","american-oaks"], progressTarget: 2, isMandatory: true },
    ],
    personal: [
      { id: 'cs-p1', category: 'personal', title: 'Hum Warmly Before Big Flights', description: 'Balance stern race-day resolve with singing and calm travel routines.', progressTarget: 2 },
      { id: 'cs-p2', category: 'personal', title: "Trade Tragedies for Comedy Nights", description: "Balance serious racing ambition with singing practice and cheerful comedy plays.", progressTarget: 2 },
      { id: 'cs-p3', category: 'personal', title: 'Bookmark Favorite Bilingual Poetry Lines', description: 'Spend a calm library hour trading English and Japanese verses with Rhein Kraft and Air Messiah.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'cs-h1', category: 'hidden', title: 'Queen of Both Shores', description: 'Win in both Japan and the United States with composed preparation.', conditionSummary: 'Win the American Oaks or 3+ total races' },
    ],
    legacy: [
      { id: 'cs-l1', category: 'legacy', title: 'A Bridge Across Oceans', description: 'Leave an enduring lineage admired from Fuchu to California.' },
    ],
    potentialChallenges: ['Long Pacific flights require steady rest days and careful acclimation.'],
    keyRivalNames: ['Rhein Kraft', 'Air Messiah', 'Daring Heart'],
  },
  'cheval-grand': {
    career: [
      { id: "cg-c1", category: 'career', title: "Win the Japan Cup", description: "Deliver her crowning 2017 Tokyo 2400m triumph over Kitasan Black and Rey de Oro.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "cg-c2", category: 'career', title: "Win the Hanshin Daishoten", description: "Capture Hanshin’s grueling 3000m spring stayers G2 (2016).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "cg-c3", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown after repeated podium runs (3rd 2016, 2nd 2017 & 2018).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "cg-c4", category: 'career', title: "Challenge the Dubai Sheema Classic", description: "Travel to Meydan, UAE for 2410m turf prestige (2nd in 2019).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: false },
      { id: "cg-c5", category: 'career', title: "Challenge the King George VI & Queen Elizabeth", description: "Bring quiet Japanese staying grit to Ascot’s 2406m G1 (contested 2019).", targetRaceId: "king-george-vi", progressTarget: 1, isMandatory: false },
      { id: "cg-c6", category: 'career', title: "Challenge the Juddmonte International", description: "Test York’s historic 2063m Knavesmire stage (contested 2019).", targetRaceId: "juddmonte-international", progressTarget: 1, isMandatory: false },
      { id: "cg-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Show late-season staying heart at Nakayama (3rd in 2017).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "cg-c8", category: 'career', title: "Contend in the Kyoto Daishoten", description: "Keep consistent 2400m autumn prep form against staying rivals.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "cg-c9", category: 'career', title: "Steady Stayer’s Resolve", description: "Earn 4+ graded wins across long-distance and international turf.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'cg-p1', category: 'personal', title: 'Harbor Fishing & Quiet Confidence', description: 'Reclaim calm joy away from loud introductions and sibling comparisons.', progressTarget: 2 },
      { id: 'cg-p2', category: 'personal', title: "Catalog Favorite Lures & Harbor Sketches", description: "Keep a calm pocket notebook of coastal sketches and steady split times far from noisy interviews.", progressTarget: 2 },
      { id: 'cg-p3', category: 'personal', title: 'Speak Up First at V-Sisters Dinner', description: 'Tell Verxina and Vivlos honestly what flavor cake she wants before anyone guesses for her.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'cg-h1', category: 'hidden', title: 'I Am Enough to Stand First', description: 'Claim a G1 victory knowing she earned every cheer by her own strength.', conditionSummary: 'Win the Japan Cup or reach high Comfort & Respect' },
    ],
    legacy: [
      { id: 'cg-l1', category: 'legacy', title: 'Quiet Stayer Who Rose Tallest', description: 'Prove shy persistence can topple even the loudest legends.' },
    ],
    potentialChallenges: ['Self-conscious beside Verxina and Vivlos; gentle praise unlocks huge resolve.'],
    keyRivalNames: ['Kitasan Black', 'Verxina', 'Vivlos'],
  },
  'chrono-genesis': {
    career: [
      { id: "chg-c1", category: 'career', title: "Win the Shuka Sho", description: "Claim Kyoto’s 2000m final Tiara jewel with clinical closing power (2019).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "chg-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Honor her devastating back-to-back Grand Prix romps (2020 & 2021).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "chg-c3", category: 'career', title: "Win the Arima Kinen", description: "Triumph at Nakayama’s 2500m winter finale (2020).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "chg-c4", category: 'career', title: "Win the Queen Cup", description: "Launch her three-year-old campaign over Tokyo’s 1600m G3 (2019).", targetRaceId: "queen-cup", progressTarget: 1, isMandatory: false },
      { id: "chg-c5", category: 'career', title: "Win the Kyoto Kinen", description: "Dominate Kyoto’s 2200m winter G2 in heavy turf (2020).", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "chg-c6", category: 'career', title: "Challenge the Dubai Sheema Classic", description: "Duel global turf titans across Meydan’s 2410m (narrow 2nd in 2021).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: false },
      { id: "chg-c7", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Take her grand grey stride to ParisLongchamp’s autumn showcase (contested 2021).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "chg-c8", category: 'career', title: "Classic Tiara Podiums", description: "Stand strong in the Oka Sho and Yushun Himba (3rd in both 2019).", targetRaceIds: ["oka-sho","yushun-himba"], progressTarget: 2, isMandatory: false },
      { id: "chg-c9", category: 'career', title: "Chronicle of a Grand Prix Queen", description: "Win 6+ graded races uniting domestic crowns and overseas voyages.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'chg-p1', category: 'personal', title: 'Chronicles of the Paddock', description: 'Share her racing history notebooks and careful scheduling with her Trainer.', progressTarget: 2 },
      { id: 'chg-p2', category: 'personal', title: "Notebook Breaks on Humid Days", description: "Keep crisp schedules neatly organized while making time to enjoy racing trivia with friends.", progressTarget: 2 },
      { id: 'chg-p3', category: 'personal', title: 'Curate a Season Snapshot Scrapbook', description: 'Print favorite film photos of Gran Alegria and Almond Eye with handwritten race-day timestamps.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'chg-h1', category: 'hidden', title: 'Grand Prix Historian', description: 'Claim both the Takarazuka Kinen and Arima Kinen in the same storied career.', conditionSummary: 'Win 2+ Grand Prix G1s or reach high Intellectual Connection' },
    ],
    legacy: [
      { id: 'chg-l1', category: 'legacy', title: 'A New Era Etched in Ink', description: 'Become the very history future generations eagerly read aloud.' },
    ],
    potentialChallenges: ['Excessive humidity drains her quickly; monitor energy during summer campaigns.'],
    keyRivalNames: ['Almond Eye', 'Loves Only You', 'Curren Bouquetd\'or'],
  },
  'copano-rickey': {
    career: [
      { id: "cr-c1", category: 'career', title: "Win the February Stakes (Back-to-Back)", description: "Capture Tokyo’s 1600m dirt G1 twice like her historic 2014–2015 double.", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "cr-c2", category: 'career', title: "Win the Kashiwa Kinen", description: "Rule Funabashi’s 1600m JpnI dirt flagship like her three wins (2014, 2016, 2017).", targetRaceId: "kashiwa-kinen", progressTarget: 1, isMandatory: true },
      { id: "cr-c3", category: 'career', title: "Win the JBC Classic", description: "Conquer Japan’s premier 2000m JpnI dirt classic (2014 & 2015).", targetRaceId: "jbc-classic", progressTarget: 1, isMandatory: false },
      { id: "cr-c4", category: 'career', title: "Win the Mile Championship Nambu Hai", description: "Command Morioka’s 1600m autumn JpnI dirt mile (2016 & 2017).", targetRaceId: "mile-championship-nambu-hai", progressTarget: 1, isMandatory: false },
      { id: "cr-c5", category: 'career', title: "Win the Teio Sho", description: "Seize Oi’s 2000m mid-year JpnI dirt showdown (2016).", targetRaceId: "teio-sho", progressTarget: 1, isMandatory: false },
      { id: "cr-c6", category: 'career', title: "Win the Tokyo Daishoten", description: "Crown her record 11th G1/JpnI triumph under Oi’s December 29 lights (2017).", targetRaceId: "tokyo-daishoten", progressTarget: 1, isMandatory: false },
      { id: "cr-c7", category: 'career', title: "Challenge the Champions Cup", description: "Purge past bad luck and chase Japan’s 1800m autumn JRA dirt G1.", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: true },
      { id: "cr-c8", category: 'career', title: "Eleven-Crown Spirit on Sand", description: "Accumulate 7+ dirt victories celebrating her 11 G1/JpnI national record.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'cr-p1', category: 'personal', title: 'Tidy Room, Clear Fortune', description: 'Declutter the dorm desk and tend good-luck plants between heavy dirt blocks.', progressTarget: 2 },
      { id: 'cr-p2', category: 'personal', title: "Declutter & Kashiwa-Mochi Tea", description: "Sweep away dust cleanly for bright feng-shui mood and savor oak-leaf mochi afterward.", progressTarget: 2 },
      { id: 'cr-p3', category: 'personal', title: 'Match Lucky Colors Without Redoing Her Closet', description: 'Pick one bright feng-shui charm for the morning and leave the wardrobe neat before heading out.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'cr-h1', category: 'hidden', title: 'Luck Forged by Discipline', description: 'Recognize that her own relentless grit — not just Feng Shui — wins championships.', conditionSummary: 'Win 3+ races with high mood and Power' },
    ],
    legacy: [
      { id: 'cr-l1', category: 'legacy', title: 'Radiant Ace of Japanese Dirt', description: 'Leave an unforgettable joyful record across sand tracks nationwide.' },
    ],
    potentialChallenges: ['Dusty training areas bother her; keep preparation spaces clean and upbeat.'],
    keyRivalNames: ['Hokko Tarumae', 'Wonder Acute'],
  },
  'curren-bouquetdor': {
    career: [
      { id: "cbq-c1", category: 'career', title: "Win the Sweetpea Stakes Trial", description: "Capture Tokyo’s 1800m spring filly OP trial (her famous real-life black-type win).", targetRaceId: "sweetpea-stakes", progressTarget: 1, isMandatory: true },
      { id: "cbq-c2", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Strive for victory after finishing a brave 2nd in 2019.", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "cbq-c3", category: 'career', title: "Challenge the Shuka Sho", description: "Battle Chrono Genesis across Kyoto’s 2000m final Tiara leg (2nd in 2019).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: false },
      { id: "cbq-c4", category: 'career', title: "Challenge the Japan Cup", description: "Stand toe-to-toe with Almond Eye, Contrail, and Daring Tact (4th in 2020).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "cbq-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Put her boundless stamina on display over 3200m (3rd in 2021).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "cbq-c6", category: 'career', title: "Challenge the Kyoto Kinen", description: "Break through her silver-collector streak (2nd in 2020).", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "cbq-c7", category: 'career', title: "Challenge the Sankei Sho All Comers", description: "Contest Nakayama’s 2200m autumn G2 (2nd in 2020).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "cbq-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Give everything in Nakayama’s winter 2500m showdown.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "cbq-c9", category: 'career', title: "Break the Silver Spell", description: "Secure 3 graded victories to finally claim the top step of the podium.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'cbd-p1', category: 'personal', title: 'Handmade Balms & Braided Ribbons', description: 'Care for her squad’s hands and tails after tense classic campaigns.', progressTarget: 2 },
      { id: 'cbd-p2', category: 'personal', title: "Arrange Fresh Courtyard Bouquets", description: "Pick bright seasonal stems for the dorm lounge table while trading calm encouragement with friends.", progressTarget: 2 },
      { id: 'cbd-p3', category: 'personal', title: 'Press Seasonal Petals Into Bookmarks', description: 'Dry pressed camellia and cosmos blooms to tuck inside thank-you notes for quiet dormmates.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'cbd-h1', category: 'hidden', title: 'A Wish Fulfilled in Gold', description: 'Stand atop the winner’s circle with every supporter’s wish braided into her ribbon.', conditionSummary: 'Win a G1 or reach high Devotion & Comfort' },
    ],
    legacy: [
      { id: 'cbd-l1', category: 'legacy', title: 'Bouquet of Unyielding Kindness', description: 'Prove gentle hearts can fight nose-to-nose against the greatest champions.' },
    ],
    potentialChallenges: ['So many close second places can weigh on confidence; celebrate steady gains.'],
    keyRivalNames: ['Chrono Genesis', 'Almond Eye'],
  },
  'curren-chan': {
    career: [
      { id: "cc-c1", category: 'career', title: "Win the Sprinters Stakes", description: "Turn heads across Nakayama’s 1200m autumn sprint G1 (2011).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "cc-c2", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Sweep Japan’s sprint G1 crown at Chukyo (2012).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: true },
      { id: "cc-c3", category: 'career', title: "Win the Hanshin Himba Stakes", description: "Flash dazzling spring speed in Hanshin’s mares G2 (2011).", targetRaceId: "hanshin-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "cc-c4", category: 'career', title: "Win the Hakodate Sprint Stakes", description: "Open her iconic 2011 winning streak in Hokkaido.", targetRaceId: "hakodate-sprint-stakes", progressTarget: 1, isMandatory: false },
      { id: "cc-c5", category: 'career', title: "Win the Keeneland Cup", description: "Stay adorable and invincible across Sapporo’s 1200m summer G3.", targetRaceId: "keeneland-cup", progressTarget: 1, isMandatory: false },
      { id: "cc-c6", category: 'career', title: "Challenge the Hong Kong Sprint", description: "Charm Sha Tin’s packed grandstands over 1200m turf.", targetRaceId: "hk-sprint", progressTarget: 1, isMandatory: false },
      { id: "cc-c7", category: 'career', title: "Contend in the Ocean Stakes", description: "Tune up spring sprint acceleration at Nakayama.", targetRaceId: "ocean-stakes", progressTarget: 1, isMandatory: false },
      { id: "cc-c8", category: 'career', title: "Cuteness & Speed Double", description: "Claim 5+ graded sprint wins conquering every camera angle.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'cc-p1', category: 'personal', title: 'Piano Keys & Golden-Hour Selfies', description: 'Unwind off-camera and share candid smiles without performing for likes.', progressTarget: 2 },
      { id: 'cc-p2', category: 'personal', title: "Try a New Dessert Recipe With Friends", description: "Bake sweet berry tarts with Aston Machan purely for laughs without staging a promotional photo.", progressTarget: 2 },
      { id: 'cc-p3', category: 'personal', title: 'Go Unfiltered in One Candid Voice Memo', description: 'Send an honest, unedited encouragement message to friends without rehearsing camera angles first.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'cc-h1', category: 'hidden', title: 'Cuteness Backed by Steel', description: 'Show critics her adorable smile hides one of Tracen’s sharpest competitive instincts.', conditionSummary: 'Win 2 sprint G1s or reach high Speed & Respect' },
    ],
    legacy: [
      { id: 'cc-l1', category: 'legacy', title: 'Eternal #1 Sprint Icon', description: 'Turn every stadium roar into timeless affection that never fades.' },
    ],
    potentialChallenges: ['Tends to hide serious fatigue behind bubbly selfies; watch her energy bar closely.'],
    keyRivalNames: ['Smart Falcon', 'Aston Machan'],
  },
  'daiichi-ruby': {
    career: [
      { id: "dr-c1", category: 'career', title: "Win the Yasuda Kinen", description: "Become the first mare to win Tokyo’s 1600m graded Yasuda Kinen (1991).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "dr-c2", category: 'career', title: "Win the Sprinters Stakes", description: "Complete a dazzling sprint-mile G1 double at Nakayama (1991).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "dr-c3", category: 'career', title: "Win the Keio Hai Spring Cup", description: "Command Tokyo’s 1400m spring G2 lead-in (1991).", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "dr-c4", category: 'career', title: "Challenge the Mile Championship", description: "Duel Daitaku Helios across Kyoto’s 1600m autumn G1 (2nd in 1991).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "dr-c5", category: 'career', title: "Contend in the Swan Stakes", description: "Sharpen sprint-mile elegance at Kyoto’s 1400m G2 (2nd in 1991).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: false },
      { id: "dr-c6", category: 'career', title: "Contend in the Takamatsunomiya Kinen", description: "Test Chukyo’s premier speed duel against top male rivals.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "dr-c7", category: 'career', title: "Splendid Clan Bloodline", description: "Carry her regal pedigree to 4+ graded wins across 1200m–1600m.", progressTarget: 4, isMandatory: false },
      { id: "dr-c8", category: 'career', title: "Rivalry With Daitaku Helios", description: "Run both premier mile championships across spring and autumn.", targetRaceIds: ["yasuda-kinen","mile-championship"], progressTarget: 2, isMandatory: false },
    ],
    personal: [
      { id: 'dr-p1', category: 'personal', title: 'Fountain Pens & Quiet Chess', description: 'Exchange calm strategic matches far from loud stadium chatter.', progressTarget: 2 },
      { id: 'dr-p2', category: 'personal', title: "Curate Classical Violin Recordings", description: "Unwind after disciplined turf work by listening to crisp orchestral suites over evening tea.", progressTarget: 2 },
      { id: 'dr-p3', category: 'personal', title: 'Try One Trendy Cafe Drink With Helios', description: 'Humor Daitaku Helios at a loud dessert counter and admit the seasonal parfait tastes surprisingly good.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'dr-h1', category: 'hidden', title: 'Smile Earned Through Merit', description: 'Offer a genuine unguarded smile after proving herself without relying on prestige.', conditionSummary: 'Reach high Respect & Trust alongside 2+ wins' },
    ],
    legacy: [
      { id: 'dr-l1', category: 'legacy', title: 'Unblemished Crown of Discipline', description: 'Leave an enduring standard of precision, etiquette, and razor timing.' },
    ],
    potentialChallenges: ['Refuses sloppy execution or ill-fitting prep; keep plans spotless and punctual.'],
    keyRivalNames: ['Daitaku Helios', 'K.S.Miracle'],
  },
  'daitaku-helios': {
    career: [
      { id: "dh-c1", category: 'career', title: "Back-to-Back Mile Championship", description: "Rule Kyoto’s 1600m autumn mile G1 twice like her 1991–1992 repeat.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "dh-c2", category: 'career', title: "Win the Mainichi Okan", description: "Blast out front and hold off the field over Tokyo’s 1800m G2 (1992).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: true },
      { id: "dh-c3", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Honor her bold 1991 Takamatsunomiya Hai (G2 then, G1 today) conquest.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "dh-c4", category: 'career', title: "Challenge the Yasuda Kinen", description: "Bring maximum party-pace speed down Tokyo’s 1600m straight.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "dh-c5", category: 'career', title: "Contend in the Keio Hai Spring Cup", description: "Keep the front-running vibes electric over 1400m.", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "dh-c6", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Push her fearless early tempo against middle-distance kings.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "dh-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Partner with Mejiro Palmer for a wild front-running Christmas show.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "dh-c8", category: 'career', title: "Bakushin-Level Mile Energy", description: "Rack up 5+ graded turf wins with unapologetic swagger.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'dh-p1', category: 'personal', title: 'Old Maid & Real Talk', description: 'Share hype Umastagram moments AND honest quieter check-ins without formal speeches.', progressTarget: 2 },
      { id: 'dh-p2', category: 'personal', title: "Choreograph an Upbeat Finish Salute", description: "Bring vibrant dance-floor rhythm to cool-down stretches while checking in warmly with Mejiro Palmer.", progressTarget: 2 },
      { id: 'dh-p3', category: 'personal', title: 'Spin a Relaxed Sunset Playlist', description: 'Put together a mellow twilight mix for Mejiro Palmer and Daiichi Ruby after high-tempo track intervals.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'dh-h1', category: 'hidden', title: 'No Cap, Pure Heart', description: 'Show the crowd her goofy slang covers fierce dedication to winning cleanly.', conditionSummary: 'Win the Mile Championship with high mood & bond' },
    ],
    legacy: [
      { id: 'dh-l1', category: 'legacy', title: 'Legend of Unstoppable Vibes', description: 'Remind Tracen forever that joy and blazing speed run hand in hand.' },
    ],
    potentialChallenges: ['Hates silence and rigid formal lectures; keep coaching upbeat and direct.'],
    keyRivalNames: ['Daiichi Ruby', 'Mejiro Palmer'],
  },
  'daiwa-scarlet': {
    career: [
      { id: "ds-c1", category: 'career', title: "Win the Oka Sho", description: "Beat Vodka head-to-head in Hanshin’s 1600m first Classic (2007).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: true },
      { id: "ds-c2", category: 'career', title: "Win the Shuka Sho", description: "Claim Kyoto’s 2000m final Tiara crown from the front (2007).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "ds-c3", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Outlast older mares across Kyoto’s 2200m autumn G1 (2007).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "ds-c4", category: 'career', title: "Win the Arima Kinen", description: "Lead every step of Nakayama’s 2500m winter finale (2008).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "ds-c5", category: 'career', title: "Win the Rose Stakes", description: "Command Hanshin’s 1800m autumn trial en route to Kyoto (2007).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "ds-c6", category: 'career', title: "Win the Osaka Hai", description: "Wire Hanshin’s 2000m spring championship (G2 in 2008).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "ds-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Relive the legendary 2cm photo finish against Vodka (2nd in 2008).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "ds-c8", category: 'career', title: "Tulip Sho Classic Preview", description: "Set the rivalry alight in Hanshin’s 1600m trial (2nd in 2007).", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "ds-c9", category: 'career', title: "Perfection Streak (Top-2 Always)", description: "Secure 6+ graded victories embodying her flawless 12-start top-2 record.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ds-p1', category: 'personal', title: 'Balance Pride & Cooperation', description: 'Learn to trust her Trainer with honest fatigue reports instead of hiding strain.', progressTarget: 2 },
      { id: 'ds-p2', category: 'personal', title: "Meet Halfway With Vodka", description: "Keep ruler-straight precision in class while letting stubborn pride soften over shared dorm chores.", progressTarget: 2 },
      { id: 'ds-p3', category: 'personal', title: "Reward Effort Without Perfectionism", description: "Take a relaxed outing after acing study goals instead of cramming through every free hour.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'ds-h1', category: 'hidden', title: 'Rival’s Quiet Respect', description: 'Unlock an unbroken victory stride while staying healthy and energized.', conditionSummary: 'Win 3 races without active injury conditions' },
    ],
    legacy: [
      { id: 'ds-l1', category: 'legacy', title: 'Golden Standard of Tracen', description: 'Be remembered as the rival who forced an entire generation to rise higher.' },
    ],
    potentialChallenges: ['Hides fatigue to avoid looking second-best; benefits from firm rest calls.'],
    keyRivalNames: ['Vodka'],
  },
  'dantsu-flame': {
    career: [
      { id: "df-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Claim Hanshin’s 2200m Grand Prix G1 at last (2002).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "df-c2", category: 'career', title: "Win the Arlington Cup", description: "Secure her early 2001 three-year-old 1600m G3 breakthrough.", targetRaceId: "arlington-cup", progressTarget: 1, isMandatory: false },
      { id: "df-c3", category: 'career', title: "Win the Niigata Daishoten", description: "Show veteran grit across Niigata’s 2000m summer G3 (2003).", targetRaceId: "niigata-daishoten", progressTarget: 1, isMandatory: false },
      { id: "df-c4", category: 'career', title: "Challenge the Satsuki Sho", description: "Duel Agnes Tachyon across Nakayama’s 2000m Classic (2nd in 2001).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "df-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Battle Jungle Pocket in Tokyo’s 2400m Derby (2nd in 2001).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "df-c6", category: 'career', title: "Challenge the Yasuda Kinen", description: "Sprint down Tokyo’s 1600m straight (2nd in 2002).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "df-c7", category: 'career', title: "Kisaragi Sho Trial", description: "Build Classic promise at Kyoto’s 1800m winter G3 (2nd in 2001).", targetRaceId: "kisaragi-sho", progressTarget: 1, isMandatory: false },
      { id: "df-c8", category: 'career', title: "Outlasting the Golden Trio", description: "Win 4 graded fixtures proving her quiet persistence never broke.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'df-p1', category: 'personal', title: 'Pick an Outfit She Truly Loves', description: 'Help her make confident choices for herself without deferring to everyone else.', progressTarget: 2 },
      { id: 'df-p2', category: 'personal', title: "Grated Cheese Snack Stash", description: "Trust her uncanny dinner-guessing intuition and pack a small smile-worthy cheese treat for outings.", progressTarget: 2 },
      { id: 'df-p3', category: 'personal', title: 'Cook an Honest Dinner for New-Era Rivals', description: 'Set out a warm home-style meal so Jungle Pocket and Agnes Tachyon actually sit at one table.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'df-h1', category: 'hidden', title: 'Not Just the Nice One', description: 'Hear her friends applaud as she steps boldly into the center spotlight.', conditionSummary: 'Win the Takarazuka Kinen or earn 3+ victories' },
    ],
    legacy: [
      { id: 'df-l1', category: 'legacy', title: 'Warm Flame That Never Went Out', description: 'Be remembered for tireless sincerity and an unforgettable summer triumph.' },
    ],
    potentialChallenges: ['Easily pushed around by louder teammates; reinforce her own goals gently.'],
    keyRivalNames: ['Jungle Pocket', 'Agnes Tachyon', 'Manhattan Cafe'],
  },
  'daring-heart': {
    career: [
      { id: "dh2-c1", category: 'career', title: "Win the Queen Stakes", description: "Claim Sapporo’s 1800m summer mares G3 with effortless poise (2006).", targetRaceId: "queen-stakes", progressTarget: 1, isMandatory: true },
      { id: "dh2-c2", category: 'career', title: "Win the Fuchu Himba Stakes", description: "Honor her back-to-back 2006–2007 Fuchu Himba Stakes victories at Tokyo.", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: true },
      { id: "dh2-c3", category: 'career', title: "Challenge the NHK Mile Cup", description: "Chase the elusive G1 after finishing a game 2nd in 2005.", targetRaceId: "nhk-mile-cup", progressTarget: 1, isMandatory: true },
      { id: "dh2-c4", category: 'career', title: "Challenge the Oka Sho", description: "Duel Rhein Kraft and Cesario at Hanshin (3rd in 2005).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "dh2-c5", category: 'career', title: "Challenge the Victoria Mile", description: "Display Tokyo 1600m brilliance against elite mares (3rd in 2007).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "dh2-c6", category: 'career', title: "Contend in the Queen Elizabeth II Cup", description: "Step up to Kyoto’s 2200m autumn championship.", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "dh2-c7", category: 'career', title: "Contend in the Shuka Sho", description: "Take on her strong 2005 filly generation over 2000m.", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: false },
      { id: "dh2-c8", category: 'career', title: "Foundational Mares Bloodline", description: "Score 4 graded victories worthy of Daring Tact’s celebrated granddam.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'dht-p1', category: 'personal', title: 'Acoustic Guitar & Tail Care', description: 'Improvise relaxed songs after sharp sprint-and-mile conditioning days.', progressTarget: 2 },
      { id: 'dht-p2', category: 'personal', title: "Late-Night Shark Movie Marathon", description: "Unwind from acoustic guitar jams with cheesy shark flicks far from strong newspaper ink.", progressTarget: 2 },
      { id: 'dht-p3', category: 'personal', title: 'Tune Acoustic Chords on the Dorm Balcony', description: 'Play soft evening chords for Rhein Kraft and Cesario while brushing out her tail after twilight practice.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'dht-h1', category: 'hidden', title: 'Encore Beneath the Floodlights', description: 'Win the crowd’s heart with fearless poise when odds run tight.', conditionSummary: 'Reach high Mood & win 3 graded fixtures' },
    ],
    legacy: [
      { id: 'dht-l1', category: 'legacy', title: 'Refined Melody of the Mile', description: 'Leave behind a radiant fighting spirit admired throughout her generation.' },
    ],
    potentialChallenges: ['Dislikes cluttered press rooms and newsprint ink; keep recovery spaces fresh.'],
    keyRivalNames: ['Rhein Kraft', 'Cesario', 'Air Messiah'],
  },
  'daring-tact': {
    career: [
      { id: "dt-c1", category: 'career', title: "Undefeated Fillies’ Triple Tiara", description: "Sweep Oka Sho, Yushun Himba, and Shuka Sho in historic 2020 fashion.", targetRaceId: "shuka-sho", targetRaceIds: ["oka-sho","yushun-himba","shuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "dt-c2", category: 'career', title: "Challenge the Japan Cup", description: "Stand bravely beside Almond Eye and Contrail (3rd in 2020).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "dt-c3", category: 'career', title: "Challenge the Queen Elizabeth II Cup (HK)", description: "Travel to Sha Tin for Hong Kong’s 2000m G1 (3rd in 2021).", targetRaceId: "hk-qeii-cup", progressTarget: 1, isMandatory: true },
      { id: "dt-c4", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Show fierce comeback courage after injury (3rd in 2022).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "dt-c5", category: 'career', title: "Challenge the Victoria Mile", description: "Test sharp mile speed down Tokyo’s broad stretch.", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "dt-c6", category: 'career', title: "Challenge the Queen Elizabeth II Cup (Kyoto)", description: "Aim for Japan’s autumn mares crown over 2200m.", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "dt-c7", category: 'career', title: "Contend in the Kinko Sho", description: "Keep sharp middle-distance comeback rhythm in Chukyo’s spring 2000m G2.", targetRaceId: "kinko-sho", progressTarget: 1, isMandatory: false },
      { id: "dt-c8", category: 'career', title: "Legacy of Unbroken Courage", description: "Record 5+ graded victories honoring Japan’s first undefeated Triple Tiara.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'dt-p1', category: 'personal', title: 'Sketchbooks in the Quiet Meadow', description: 'Capture animals and plants on paper far from social media notifications.', progressTarget: 2 },
      { id: 'dt-p2', category: 'personal', title: "Calligraphy Dreams & Meadow Sketches", description: "Keep sketching animals outdoors and honor the quiet handwritten goals taped on her wall.", progressTarget: 2 },
      { id: 'dt-p3', category: 'personal', title: 'Bring Wildflower Sketches Back to Ritto', description: 'Draw hillside wildflowers during country walks and pin the best sketches above her desk.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'dt-h1', category: 'hidden', title: 'Child of Unbroken Nature', description: 'Channel quiet earthy resilience through every recovery cycle.', conditionSummary: 'Win 3+ races while staying healthy and calm' },
    ],
    legacy: [
      { id: 'dt-l1', category: 'legacy', title: 'Pure Grace Etched in History', description: 'Leave an undefeated spirit cherished by generations of fans.' },
    ],
    potentialChallenges: ['Dislikes artificial noise and rigid social-media hype; let nature recharge her.'],
    keyRivalNames: ['Almond Eye', 'Win Marilyn', 'Chrono Genesis'],
  },
  'dream-journey': {
    career: [
      { id: "dj-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Charge from last to first to seize the 2006 juvenile G1.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "dj-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Complete the 2009 spring Grand Prix triumph at Hanshin.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "dj-c3", category: 'career', title: "Win the Arima Kinen", description: "Sweep the 2009 Grand Prix double at Nakayama over Buena Vista.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "dj-c4", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Claim Hanshin’s 2400m autumn Classic trial (2007).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "dj-c5", category: 'career', title: "Win the Sankei Osaka Hai", description: "Capture Hanshin’s 2000m spring championship (G2 in 2009).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "dj-c6", category: 'career', title: "Win the Asahi Challenge Cup", description: "Show blistering late acceleration over 2000m (2008).", targetRaceId: "challenge-cup", progressTarget: 1, isMandatory: false },
      { id: "dj-c7", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Test her compact frame across 3200m (3rd in 2009).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "dj-c8", category: 'career', title: "Challenge the Kikuka Sho", description: "Bring her razor end-closer kick to Kyoto’s 3000m Classic.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "dj-c9", category: 'career', title: "Small Frame, Giant Heart", description: "Earn 6+ graded turf wins paving the road for her sister Orfevre.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'dj-p1', category: 'personal', title: 'Carefully Packed Quiet Hours', description: 'Share thoughtful, unhurried tea conversations free of deceit or rush.', progressTarget: 2 },
      { id: 'dj-p2', category: 'personal', title: "Share a Quiet Tea With Orfevre", description: "Set aside careful packing lists for an unhurried sisterly check-in with her dorm roommate.", progressTarget: 2 },
      { id: 'dj-p3', category: 'personal', title: 'Keep One Souvenir Map Unmarked by Plans', description: 'Wander through an unfamiliar station market with Orfevre and Stay Gold without scouting exits first.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'dj-h1', category: 'hidden', title: 'Behind the Serene Smile', description: 'Earn her rare, unguarded honesty by never once breaking a promise.', conditionSummary: 'Reach high Trust & Respect with zero failed promises' },
    ],
    legacy: [
      { id: 'dj-l1', category: 'legacy', title: 'The Eldest Journey Remembered', description: 'Carve an eerie, unforgettable benchmark that even Orfevre respects.' },
    ],
    potentialChallenges: ['Extremely guarded; shallow praise or careless scheduling drops trust sharply.'],
    keyRivalNames: ['Orfevre', 'Buena Vista'],
  },
  'duramente': {
    career: [
      { id: "dur-c1", category: 'career', title: "Win the Satsuki Sho & Tokyo Yushun", description: "Capture the 2015 Classic Double with breathtaking acceleration.", targetRaceId: "tokyo-yushun", targetRaceIds: ["satsuki-sho","tokyo-yushun"], progressTarget: 2, isMandatory: true },
      { id: "dur-c2", category: 'career', title: "Win the Nakayama Kinen", description: "Return from injury in triumphant fashion over 1800m (2016).", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: true },
      { id: "dur-c3", category: 'career', title: "Challenge the Dubai Sheema Classic", description: "Travel to Meydan, UAE for 2410m turf prestige (2nd in 2016).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: true },
      { id: "dur-c4", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Give everything in the dramatic 2016 Hanshin finale (2nd).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "dur-c5", category: 'career', title: "Kyodo News Hai Trial", description: "Test her explosive stride at Tokyo’s 1800m winter G3 (2nd in 2015).", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "dur-c6", category: 'career', title: "Complete the Triple Crown Dream", description: "Protect her legs enough to challenge the Kikuka Sho that injury stole.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "dur-c7", category: 'career', title: "Dynamic Bloodline Supremacy", description: "Score 4+ graded wins celebrating King Kamehameha & Admire Groove’s heir.", progressTarget: 4, isMandatory: false },
      { id: "dur-c8", category: 'career', title: "Overseas Ambition Fulfilled", description: "Run in at least one elite international G1 fixture alongside domestic Classics.", targetRaceIds: ["dubai-sheema-classic","prix-arc-de-triomphe"], progressTarget: 2, isMandatory: false },
    ],
    personal: [
      { id: 'dm-p1', category: 'personal', title: 'Master Mornings Beyond the Track', description: 'Relax over simple breakfasts (even imperfectly cracked eggs) alongside tough drills.', progressTarget: 2 },
      { id: 'dm-p2', category: 'personal', title: "Crack an Egg Without Overpowering It", description: "Practice gentle kitchen finesse alongside her explosive fitness-test athleticism.", progressTarget: 2 },
      { id: 'dm-p3', category: 'personal', title: 'Accept Recovery Days Without Guilt', description: 'Drink barley tea beside Satono Crown and Kitasan Black while letting tired legs heal properly.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'dm-h1', category: 'hidden', title: 'Strength Tempered by Care', description: 'Complete a fierce conditioning block while prioritizing leg recovery.', conditionSummary: 'Complete 6+ injury-free trainings with high Power' },
    ],
    legacy: [
      { id: 'dm-l1', category: 'legacy', title: 'Crystallization of Excellence', description: 'Leave an electrifying silhouette that defines an entire generation of champions.' },
    ],
    potentialChallenges: ['Tremendous raw output risks leg strain; manage heavy speed/power turns prudently.'],
    keyRivalNames: ['Kitasan Black', 'Satono Crown'],
  },
  'durandal': {
    career: [
      { id: "drl-c1", category: 'career', title: "Win the Sprinters Stakes", description: "Unleash an impossible outside kick down Nakayama’s 1200m G1 (2003).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "drl-c2", category: 'career', title: "Back-to-Back Mile Championship", description: "Defend Kyoto’s 1600m autumn mile G1 twice like her 2003–2004 double.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "drl-c3", category: 'career', title: "Challenge the Takamatsunomiya Kinen", description: "Sweep home late at Chukyo’s 1200m sprint G1 (2nd in 2004).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "drl-c4", category: 'career', title: "Challenge the Swan Stakes", description: "Test explosive closing speed at Kyoto’s 1400m G2 (3rd in 2003).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: false },
      { id: "drl-c5", category: 'career', title: "Challenge the Centaur Stakes", description: "Kick from the clouds in Hanshin’s 1200m sprint prep.", targetRaceId: "centaur-stakes", progressTarget: 1, isMandatory: false },
      { id: "drl-c6", category: 'career', title: "Contend in the Yasuda Kinen", description: "Match her lightning burst against Tokyo’s premier spring milers.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "drl-c7", category: 'career', title: "Challenge the Hong Kong Mile", description: "Bring the Holy Sword’s closing speed to Sha Tin’s 1600m G1.", targetRaceId: "hk-mile", progressTarget: 1, isMandatory: false },
      { id: "drl-c8", category: 'career', title: "Master of the Final 600m", description: "Win 4+ graded sprint/mile races with dazzling end-closer execution.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'drd-p1', category: 'personal', title: 'Romance Drama Reviews & Garden Weeding', description: 'Channel earnest chivalry into relaxed hobbies between intense mile sessions.', progressTarget: 2 },
      { id: 'drd-p2', category: 'personal', title: "Polish Her Racing Spikes Like Steel", description: "Channel earnest knightly pride into spotless gear upkeep and fresh sliced tomatoes after twilight runs.", progressTarget: 2 },
      { id: 'drd-p3', category: 'personal', title: 'Guard Her Sleep Schedule Like a Knight', description: 'Put down romance novels by midnight so morning sprints stay crisp and joyful.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'drd-h1', category: 'hidden', title: 'Never Yielding the Final Inch', description: 'Earn thunderous awe for a dramatic come-from-behind sprint triumph.', conditionSummary: 'Win both Mile Championship and Sprinters Stakes or 3+ wins' },
    ],
    legacy: [
      { id: 'drd-l1', category: 'legacy', title: 'Holy Sword of the Straight', description: 'Be whispered forever whenever someone makes an impossible late charge.' },
    ],
    potentialChallenges: ['Dislikes solo travel and refuses to surrender; back up bold goals with solid recovery.'],
    keyRivalNames: ['Calstone Light O', 'Believe'],
  },
  'efforia': {
    career: [
      { id: "eff-c1", category: 'career', title: "Win the Satsuki Sho", description: "Sweep unbeaten through Nakayama’s 2000m Classic opener (2021).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "eff-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Topple Contrail and Gran Alegria in Tokyo’s 2000m G1 (2021).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "eff-c3", category: 'career', title: "Win the Arima Kinen", description: "Crown a Horse-of-the-Year season at Nakayama’s 2500m finale (2021).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "eff-c4", category: 'career', title: "Win the Kyodo News Hai", description: "Announce her Classic credentials over Tokyo’s 1800m winter G3 (2021).", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "eff-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Relive the heartbreaking nose battle against Shahryar (2nd in 2021).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "eff-c6", category: 'career', title: "Challenge the Osaka Hai", description: "Seek spring older-horse redemption over Hanshin’s 2000m G1.", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "eff-c7", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Fight back against mid-career adversity in Hanshin’s Grand Prix.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "eff-c8", category: 'career', title: "2021 Horse of the Year Standard", description: "Collect 5+ graded turf victories balancing speed and stamina.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'eff-p1', category: 'personal', title: 'Destiny Chosen by Hand', description: 'Balance lofty family heritage with quiet moments choosing her own path.', progressTarget: 2 },
      { id: 'eff-p2', category: 'personal', title: "Still Breath at the Kyudo Range", description: "Refine the calm mental stillness behind her sharpshooting bow form between race blocks.", progressTarget: 2 },
      { id: 'eff-p3', category: 'personal', title: 'Write a Short Postcard Beyond Competition', description: 'Send a relaxed seasonal greeting to Titleholder and Epiphaneia without analyzing split times.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'eff-h1', category: 'hidden', title: 'Poised Through the Turning Tide', description: 'Hold calm confidence even when fierce rivals close the gap.', conditionSummary: 'Win 3 graded races with high Wit & Trust' },
    ],
    legacy: [
      { id: 'eff-l1', category: 'legacy', title: 'Heir of a Brilliant Year', description: 'Stand proudly beside Titleholder as a pillar of modern Japanese racing.' },
    ],
    potentialChallenges: ['Carries heavy destiny expectations; steady reassurance protects morale after losses.'],
    keyRivalNames: ['Titleholder', 'Logotype'],
  },
  'eishin-flash': {
    career: [
      { id: "ef-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Deliver a razor-sharp 32.7s final 600m to stun Fuchu (2010).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "ef-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Weave effortlessly down the rail to win Tokyo’s 2000m G1 (2012).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "ef-c3", category: 'career', title: "Win the Keisei Hai", description: "Secure her early graded breakthrough at Nakayama (2010).", targetRaceId: "keisei-hai", progressTarget: 1, isMandatory: false },
      { id: "ef-c4", category: 'career', title: "Win the Mainichi Okan", description: "Execute clockwork precision in Tokyo’s 1800m autumn G2 (2013).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "ef-c5", category: 'career', title: "Challenge the Arima Kinen", description: "Duel Orfevre across Nakayama’s 2500m winter stage (2nd in 2011).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "ef-c6", category: 'career', title: "Challenge the Dubai World Cup", description: "Bring disciplined German-bred versatility to Meydan’s 2000m stage (contested 2012).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: false },
      { id: "ef-c7", category: 'career', title: "Challenge the Queen Elizabeth II Cup (HK)", description: "Run abroad with clockwork poise at Sha Tin (3rd in 2013).", targetRaceId: "hk-qeii-cup", progressTarget: 1, isMandatory: false },
      { id: "ef-c8", category: 'career', title: "Challenge the Satsuki Sho", description: "Show early Classic sharpness (3rd in 2010).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: false },
      { id: "ef-c9", category: 'career', title: "Grosser Preis von Baden Pilgrimage", description: "Honor her German roots on Iffezheim’s lush 2400m turf.", targetRaceId: "grosser-preis-von-baden", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'ef-p1', category: 'personal', title: 'Five Minutes Off-Schedule', description: 'Allow herself a spontaneous coffee break without rewriting her entire planner.', progressTarget: 2 },
      { id: 'ef-p2', category: 'personal', title: "Read a Storybook Out Loud", description: "Step off strict stopwatch intervals to share warm, expressive reading time with younger friends.", progressTarget: 2 },
      { id: 'ef-p3', category: 'personal', title: 'Bake One Pastry Without Measuring Grams', description: 'Try baking sweet rolls with Gold City using intuition instead of stopwatch intervals.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ef-h1', category: 'hidden', title: 'Grace Beyond the Stopwatch', description: 'Celebrate an unscripted outing that ends up better than the itinerary.', conditionSummary: 'Complete 3 outings with high Trust & Comfort' },
    ],
    legacy: [
      { id: 'ef-l1', category: 'legacy', title: 'Standard of Exactitude', description: 'Be remembered for disciplined elegance from gate break to victory salute.' },
    ],
    potentialChallenges: ['Anxious when schedules slip abruptly; give advance notice before changing plans.'],
    keyRivalNames: ['Victoire Pisa', 'Rose Kingdom', 'Smart Falcon'],
  },
  'el-condor-pasa': {
    career: [
      { id: "ecp-c1", category: 'career', title: "Win the NHK Mile Cup", description: "Power home unbeaten in Tokyo’s 1600m three-year-old G1 (1998).", targetRaceId: "nhk-mile-cup", progressTarget: 1, isMandatory: true },
      { id: "ecp-c2", category: 'career', title: "Win the Japan Cup", description: "Defeat Air Groove and Special Week on Tokyo’s 2400m stage (1998).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "ecp-c3", category: 'career', title: "Win the Grand Prix de Saint-Cloud", description: "Conquer Europe’s 2400m French Group 1 as she did in 1999.", targetRaceId: "grand-prix-de-saint-cloud", progressTarget: 1, isMandatory: true },
      { id: "ecp-c4", category: 'career', title: "Win the Prix Foy", description: "Take ParisLongchamp’s premier Arc trial (1999).", targetRaceId: "prix-foy", progressTarget: 1, isMandatory: false },
      { id: "ecp-c5", category: 'career', title: "Prix de l’Arc de Triomphe Redemption", description: "Chase the crown she missed by half a length to Montjeu (2nd in 1999).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: true },
      { id: "ecp-c6", category: 'career', title: "Win the New Zealand Trophy", description: "Claim the 1600m NHK Mile stepping stone (1400m in 1998; Nakayama 1600m on the modern calendar).", targetRaceId: "new-zealand-trophy", progressTarget: 1, isMandatory: false },
      { id: "ecp-c7", category: 'career', title: "Challenge the Prix d’Ispahan", description: "Test French spring middle-distance speed (2nd in 1999).", targetRaceId: "prix-dispahan", progressTarget: 1, isMandatory: false },
      { id: "ecp-c8", category: 'career', title: "Contend in the Mainichi Okan", description: "Relive the legendary 1998 clash against Silence Suzuka & Grass Wonder (2nd).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "ecp-c9", category: 'career', title: "Kyodo News Hai Dirt/Turf Origin", description: "Honor her flexible 1998 juvenile-to-3yo start.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "ecp-c10", category: 'career', title: "World’s Strongest Mask", description: "Amass 6+ graded victories across Japan and France.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ecp-p1', category: 'personal', title: 'Fiesta Spirit Everywhere', description: 'Keep camp morale electric through tough overseas prep without forgetting recovery.', progressTarget: 2 },
      { id: 'ecp-p2', category: 'personal', title: "Fresh Fabric Softener & Mask Care", description: "Keep her prized mask crisp and share laughs with Miho roommate Grass Wonder.", progressTarget: 2 },
      { id: 'ecp-p3', category: 'personal', title: 'Let Friends See Her Unmasked Smile', description: 'Share spicy tacos with Grass Wonder and Special Week in a trusted corner away from stage lights.', progressTarget: 3 },
      { id: 'ecp-p4', category: 'personal', title: 'Iron Her Cape Before International Flights', description: 'Pack mask spares and hot sauce neatly before every overseas boarding call.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ecp-h1', category: 'hidden', title: 'World’s Strongest Stride', description: 'Break through on heavy European autumn ground without losing heart.', conditionSummary: 'Compete in France with high bond' },
    ],
    legacy: [
      { id: 'ecp-l1', category: 'legacy', title: 'Pioneer of the European Dream', description: 'Show every challenger that Japan belongs on Paris’s grandest stage.' },
    ],
    potentialChallenges: ['Heavy French turf rewards Power, Stamina, and full acclimation before race day.'],
    keyRivalNames: ['Special Week', 'Grass Wonder'],
  },
  'epiphaneia': {
    career: [
      { id: "epi-c1", category: 'career', title: "Win the Kikuka Sho", description: "Crush the 2013 3000m Classic by five lengths at Kyoto.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "epi-c2", category: 'career', title: "Win the Japan Cup", description: "Deliver her breathtaking 4-length 2014 Tokyo 2400m coronation.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "epi-c3", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn Classic trial (2013).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "epi-c4", category: 'career', title: "Classic Runner-Up Redemption", description: "Challenge Satsuki Sho and Tokyo Yushun (2nd in both 2013).", targetRaceIds: ["satsuki-sho","tokyo-yushun"], progressTarget: 2, isMandatory: true },
      { id: "epi-c5", category: 'career', title: "Challenge the Dubai World Cup", description: "Test international dirt-era prestige at Meydan (contested 2015).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: false },
      { id: "epi-c6", category: 'career', title: "Challenge the Queen Elizabeth II Cup (HK)", description: "Run fiercely abroad at Sha Tin (4th in 2014).", targetRaceId: "hk-qeii-cup", progressTarget: 1, isMandatory: false },
      { id: "epi-c7", category: 'career', title: "Yayoi Sho Spring Trial", description: "Channel fiery early pace cleanly over Nakayama’s 2000m.", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "epi-c8", category: 'career', title: "Contend in the Arima Kinen", description: "Harness explosive power through Nakayama’s 2500m winter test.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "epi-c9", category: 'career', title: "Tame the Fire, Keep the Speed", description: "Score 4+ graded wins proving poise unlocks generational power.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'epi-p1', category: 'personal', title: 'Sailing Breezes & Good Traits', description: 'Celebrate teammates’ bright qualities while practicing calm breathing before the gate.', progressTarget: 2 },
      { id: 'epi-p2', category: 'personal', title: "Share Galette des Rois With Friends", description: "Find everyone’s brightest traits over crispy pastry—even if shoelaces take two tries.", progressTarget: 2 },
      { id: 'epi-p3', category: 'personal', title: 'Slow Down for Calm Tea With Rulership', description: 'Sit still through a full pot of black tea and listen patiently without jumping ahead to tomorrow’s drills.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'epi-h1', category: 'hidden', title: 'Fate Met With Composure', description: 'Win cleanly with balanced pacing instead of fighting her own stride.', conditionSummary: 'Win the Japan Cup or Kikuka Sho with high Wit' },
    ],
    legacy: [
      { id: 'epi-l1', category: 'legacy', title: 'Roaring Beacon of the Track', description: 'Leave an unforgettable fusion of pure fire and enduring brilliance.' },
    ],
    potentialChallenges: ['Prone to over-exuberant pacing early; strong Wit and calm pre-race routines pay off.'],
    keyRivalNames: ['Rulership', 'Orfevre', 'Cesario'],
  },
  'espoir-city': {
    career: [
      { id: "ec-c1", category: 'career', title: "Win the Champions Cup (Japan Cup Dirt)", description: "Lead aggressively to claim the 2009 1800m dirt G1.", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: true },
      { id: "ec-c2", category: 'career', title: "Win the February Stakes", description: "Dominate Tokyo’s 1600m dirt G1 from the front (2010).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "ec-c3", category: 'career', title: "Win the Kashiwa Kinen", description: "Capture Funabashi’s 1600m JpnI flagship like her three victories (2009, 2010, 2012).", targetRaceId: "kashiwa-kinen", progressTarget: 1, isMandatory: false },
      { id: "ec-c4", category: 'career', title: "Win the Mile Championship Nambu Hai", description: "Rule Morioka’s 1600m autumn JpnI mile (2009, 2012, 2013).", targetRaceId: "mile-championship-nambu-hai", progressTarget: 1, isMandatory: false },
      { id: "ec-c5", category: 'career', title: "Win the JBC Sprint", description: "Unleash blazing front-running speed to win the 2013 JBC Sprint (JpnI).", targetRaceId: "jbc-sprint", progressTarget: 1, isMandatory: false },
      { id: "ec-c6", category: 'career', title: "Win the March Stakes", description: "Secure her 2009 JRA graded dirt breakthrough at Nakayama.", targetRaceId: "march-stakes", progressTarget: 1, isMandatory: false },
      { id: "ec-c7", category: 'career', title: "Challenge the Breeders’ Cup Classic", description: "Carry Japanese dirt ambition to North America (contested 2010).", targetRaceId: "breeders-cup-classic", progressTarget: 1, isMandatory: true },
      { id: "ec-c8", category: 'career', title: "Nine-Time JpnI/G1 Dirt Ruler", description: "Accumulate 6+ dirt victories honoring her 9 G1/JpnI titles.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ec-p1', category: 'personal', title: 'Clean Room, Steady Temper', description: 'Channel restless defiance into tidy focus and dice-stacking patience.', progressTarget: 2 },
      { id: 'ec-p2', category: 'personal', title: "Dice-Stacking Focus Break", description: "Cool off fiery competitiveness with steady dice towers and zero popping-candy pranks.", progressTarget: 2 },
      { id: 'ec-p3', category: 'personal', title: 'Share Headphones on the Evening Bus', description: 'Let Furioso and Smart Falcon hear her favorite rock track without getting flustered over compliments.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ec-h1', category: 'hidden', title: 'Soft Heart Beneath the Bark', description: 'Let herself cheer warmly for her friends without acting too tough.', conditionSummary: 'Build high Trust & Comfort across 3 wins' },
    ],
    legacy: [
      { id: 'ec-l1', category: 'legacy', title: 'Unbreakable Dirt Standard', description: 'Leave a gritty, storied record across Japan’s fiercest sand tracks.' },
    ],
    potentialChallenges: ['Hot-tempered when underestimated; straight honest respect works far better than lectures.'],
    keyRivalNames: ['Transcend', 'Copano Rickey', 'Furioso'],
  },
  'fenomeno': {
    career: [
      { id: "fen-c1", category: 'career', title: "Back-to-Back Tenno Sho (Spring)", description: "Conquer Kyoto’s 3200m staying summit twice (2013 & 2014).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "fen-c2", category: 'career', title: "Win the Aoba Sho", description: "Dominate Tokyo’s 2400m Derby trial (2012).", targetRaceId: "aoba-sho", progressTarget: 1, isMandatory: false },
      { id: "fen-c3", category: 'career', title: "Win the St Lite Kinen", description: "Take Nakayama’s 2200m autumn Classic trial (2012).", targetRaceId: "st-lite-kinen", progressTarget: 1, isMandatory: false },
      { id: "fen-c4", category: 'career', title: "Win the Nikkei Sho", description: "Prove staying authority at Nakayama’s 2500m spring prep (2013).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: true },
      { id: "fen-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Relive her agonizing nose finish against Deep Brillante (2nd in 2012).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "fen-c6", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Duel Eishin Flash down Tokyo’s 2000m stretch (2nd in 2012).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "fen-c7", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Stand strong beside Gold Ship and Gentildonna.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "fen-c8", category: 'career', title: "Disciplinary Staying Standard", description: "Win 5+ graded races honoring the 2013 world-top-rated stayer.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'fnm-p1', category: 'personal', title: 'Calligraphy & Thank-You Letters', description: 'Write sincere letters of appreciation between keeping order around her wilder siblings.', progressTarget: 2 },
      { id: 'fnm-p2', category: 'personal', title: "Admire Fruit Patterns & Quiet Ink", description: "Relax strict posture with careful brushwork and pretty sliced fruit snacks after patrol.", progressTarget: 2 },
      { id: 'fnm-p3', category: 'personal', title: 'Enjoy One Unscheduled Sunday Stroll', description: 'Walk through the shopping district with Gold Ship without turning the outing into patrol duty.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'fnm-h1', category: 'hidden', title: 'Officer With the Warmest Heart', description: 'Accept quiet praise without lecturing herself about duty first.', conditionSummary: 'Win the Tenno Sho (Spring) with high Trust' },
    ],
    legacy: [
      { id: 'fnm-l1', category: 'legacy', title: 'Twin Pillars of Spring Justice', description: 'Be remembered as the iron-willed stayer who never cut a single corner.' },
    ],
    potentialChallenges: ['Stresses herself trying to keep everyone in line; ensure she gets genuine rest days.'],
    keyRivalNames: ['Gold Ship', 'Orfevre'],
  },
  'fine-motion': {
    career: [
      { id: "fm-c1", category: 'career', title: "Win the Shuka Sho Undefeated", description: "Glide home in Kyoto’s 2000m final Tiara jewel (2002).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "fm-c2", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Sweep older mares over Kyoto’s 2200m G1 (2002).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "fm-c3", category: 'career', title: "Win the Rose Stakes", description: "Take Hanshin’s autumn filly trial (2000m in 2002; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "fm-c4", category: 'career', title: "Win the Sapporo Kinen", description: "Claim Hokkaido’s premier 2000m summer G2 (2004).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "fm-c5", category: 'career', title: "Challenge the Mile Championship", description: "Match her rapid Irish-bred acceleration against Japan’s milers (2nd in 2003).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "fm-c6", category: 'career', title: "Challenge the Irish 1,000 Guineas", description: "Honor her Irish heritage across The Curragh’s 1609m turf.", targetRaceId: "irish-1000-guineas", progressTarget: 1, isMandatory: false },
      { id: "fm-c7", category: 'career', title: "Challenge the Matron Stakes", description: "Grace Leopardstown’s prestigious Irish mares G1.", targetRaceId: "matron-stakes", progressTarget: 1, isMandatory: false },
      { id: "fm-c8", category: 'career', title: "Royal Grace on Turf", description: "Score 5+ graded wins blending Irish elegance with Japanese brilliance.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'fm-p1', category: 'personal', title: 'Student Days Beyond Royal Duties', description: 'Collect ordinary cafeteria outings and campus adventures she’ll cherish forever.', progressTarget: 2 },
      { id: 'fm-p2', category: 'personal', title: "Keep-Ups on the Academy Lawn", description: "Enjoy carefree student keep-ups and peaceful chatter away from royal protocol.", progressTarget: 2 },
      { id: 'fm-p3', category: 'personal', title: 'Find the Best Ramen Stand With Shakur', description: 'Track down a hidden neighborhood ramen shop and convince Air Shakur to order extra chashu.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'fm-h1', category: 'hidden', title: 'More Than a Foreign Guest', description: 'Leave a memory in Japan she carries proudly long after graduation.', conditionSummary: 'Complete 3 outings and win 2 graded races' },
    ],
    legacy: [
      { id: 'fm-l1', category: 'legacy', title: 'Brightest Autumn Chapter', description: 'Be remembered for radiant peacemaking grace and undefeated classic sparkle.' },
    ],
    potentialChallenges: ['Too trusting at times; help her prepare seriously for fierce tactical races.'],
    keyRivalNames: ['Air Shakur', 'Air Groove'],
  },
  'forever-young': {
    career: [
      { id: "fy-c1", category: 'career', title: "Win the Zen-Nippon Nisai Yushun", description: "Cap her undefeated 2yo season at Kawasaki’s 1600m JpnI (2023).", targetRaceId: "zen-nippon-nisai-yushun", progressTarget: 1, isMandatory: false },
      { id: "fy-c2", category: 'career', title: "Win the Saudi Derby (G3)", description: "Stay unbeaten in Riyadh’s 1600m dirt G3 (2024).", targetRaceId: "saudi-derby", progressTarget: 1, isMandatory: true },
      { id: "fy-c3", category: 'career', title: "Win the UAE Derby (G2)", description: "Conquer Meydan’s 1900m dirt classic to punch her US ticket (2024).", targetRaceId: "uae-derby", progressTarget: 1, isMandatory: true },
      { id: "fy-c4", category: 'career', title: "Challenge the Kentucky Derby", description: "Fight bravely to the wire at Churchill Downs (3rd by a nose in 2024).", targetRaceId: "kentucky-derby", progressTarget: 1, isMandatory: true },
      { id: "fy-c5", category: 'career', title: "Win the Japan Dirt Classic", description: "Claim Oi’s 2000m 3yo Dirt Triple Crown finale (2024).", targetRaceId: "japan-dirt-classic", progressTarget: 1, isMandatory: false },
      { id: "fy-c6", category: 'career', title: "Win the Tokyo Daishoten", description: "Rule Oi’s December 29 international dirt G1 finale (2024).", targetRaceId: "tokyo-daishoten", progressTarget: 1, isMandatory: false },
      { id: "fy-c7", category: 'career', title: "Win the Saudi Cup (Back-to-Back)", description: "Capture the world’s richest race in Riyadh (2025 & historic 2026 repeat).", targetRaceId: "saudi-cup", progressTarget: 1, isMandatory: true },
      { id: "fy-c8", category: 'career', title: "Win the Breeders’ Cup Classic", description: "Make history as the first Japanese-trained Breeders’ Cup Classic winner (2025).", targetRaceId: "breeders-cup-classic", progressTarget: 1, isMandatory: true },
      { id: "fy-c9", category: 'career', title: "Win the Jockey Club Gold Cup (US Grade 1)", description: "Command New York’s 2000m Grade 1 dirt flagship (2026).", targetRaceId: "jockey-club-gold-cup", progressTarget: 1, isMandatory: false },
      { id: "fy-c10", category: 'career', title: "Challenge the Dubai World Cup", description: "Chase global supremacy on Meydan’s 2000m dirt stage (3rd in 2025, 2nd in 2026).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: false },
      { id: "fy-c11", category: 'career', title: "Global Dirt Trailblazer", description: "Score victories across Saudi Arabia, UAE, and the United States.", targetRaceIds: ["saudi-cup","uae-derby","breeders-cup-classic"], progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'fy-p1', category: 'personal', title: 'Fearless Style Across Time Zones', description: 'Stay composed and upbeat through back-to-back desert travel windows.', progressTarget: 2 },
      { id: 'fy-p2', category: 'personal', title: "Nap Anywhere Between Flights", description: "Channel her uncanny ability to sleep on any pillow into smart jet-lag recovery on tour.", progressTarget: 2 },
      { id: 'fy-p3', category: 'personal', title: "Keep Global Dreams Grounded", description: "Trade bold overseas stories casually without letting pressure crowd out relaxed laughs.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'fy-h1', category: 'hidden', title: 'Global Dirt Vanguard', description: 'Forge an unbroken overseas dirt reputation across Riyadh, Dubai, and beyond.', conditionSummary: 'Win an overseas dirt G1/G2' },
    ],
    legacy: [
      { id: 'fy-l1', category: 'legacy', title: 'New Frontier of Japanese Dirt', description: 'Carve a bold path across the world’s richest sand ovals.' },
    ],
    potentialChallenges: ['Back-to-back desert flights demand careful fatigue monitoring and acclimation.'],
    keyRivalNames: ['Victoire Pisa', 'Marche Lorraine', 'Casino Drive'],
  },
  'fuji-kiseki': {
    career: [
      { id: "fk-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Command the 1994 juvenile championship unbeaten.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "fk-c2", category: 'career', title: "Win the Yayoi Sho", description: "Display terrifying power in Nakayama’s 2000m spring trial (1995).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: true },
      { id: "fk-c3", category: 'career', title: "Defend the Satsuki Sho Dream", description: "Step onto the Classic stage injury took from her in 1995.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "fk-c4", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Carry her flawless 4-for-4 talent down Fuchu’s 2400m straight.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "fk-c5", category: 'career', title: "Protect the Tendon, Keep the Magic", description: "Complete 4+ turf victories without sustaining an injury.", progressTarget: 4, isMandatory: false },
      { id: "fk-c6", category: 'career', title: "Mile Championship Showcase", description: "Unleash the dazzling speed Sunday Silence’s first star promised.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "fk-c7", category: 'career', title: "Phantom Classic Horizon", description: "Test older-horse class at Tokyo’s 2000m Tenno Sho (Autumn).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'fk-p1', category: 'personal', title: 'Playful Magic Off the Clock', description: 'Keep delighting dormmates with clever surprises while resting her own legs cleanly.', progressTarget: 2 },
      { id: 'fk-p2', category: 'personal', title: "Top-Hat Dove Rehearsal", description: "Polish dazzling stage tricks and sweet dorm warmth without overdoing sugary snacks.", progressTarget: 2 },
      { id: 'fk-p3', category: 'personal', title: 'Let Someone Else Handle the Spotlight', description: 'Sit in the audience beside Hishi Amazon and enjoy a magic show without playing host for once.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'fk-h1', category: 'hidden', title: 'The Show That Never Stops', description: 'Carry her sparkling charisma all the way past spring without injury setbacks.', conditionSummary: 'Win 3+ races with zero active injuries' },
    ],
    legacy: [
      { id: 'fk-l1', category: 'legacy', title: 'Classiest Star of Ritto Dorm', description: 'Leave an unforgettable legacy of warmth, showmanship, and effortless speed.' },
    ],
    potentialChallenges: ['Prioritizes protecting others over her own limits; verify leg health early.'],
    keyRivalNames: ['Hishi Amazon', 'Narita Brian', 'Maruzensky'],
  },
  'furioso': {
    career: [
      { id: "fur-c1", category: 'career', title: "Win the Zen-Nippon Nisai Yushun", description: "Seize Kawasaki’s 1600m juvenile dirt G1 as she did in 2006.", targetRaceId: "zen-nippon-nisai-yushun", progressTarget: 1, isMandatory: false },
      { id: "fur-c2", category: 'career', title: "Win the Japan Dirt Classic", description: "Claim Oi’s 2000m 3yo dirt crown (2007 Japan Dirt Derby record).", targetRaceId: "japan-dirt-classic", progressTarget: 1, isMandatory: true },
      { id: "fur-c3", category: 'career', title: "Win the Teio Sho (Twice)", description: "Conquer Oi’s 2000m JpnI dirt Grand Prix (2008 & 2010).", targetRaceId: "teio-sho", progressTarget: 1, isMandatory: true },
      { id: "fur-c4", category: 'career', title: "Win the Kawasaki Kinen", description: "Lift Kawasaki’s 2100m JpnI dirt staying title (2011).", targetRaceId: "kawasaki-kinen", progressTarget: 1, isMandatory: false },
      { id: "fur-c5", category: 'career', title: "Win the Kashiwa Kinen", description: "Celebrate victory right at home in Funabashi (2011).", targetRaceId: "kashiwa-kinen", progressTarget: 1, isMandatory: false },
      { id: "fur-c6", category: 'career', title: "Win the Diolite Kinen", description: "Dominate Funabashi’s 2400m staying JpnII dirt test.", targetRaceId: "diolite-kinen", progressTarget: 1, isMandatory: false },
      { id: "fur-c7", category: 'career', title: "Challenge the February Stakes", description: "Stand toe-to-toe with JRA’s elite milers (2nd in 2011).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "fur-c8", category: 'career', title: "Four-Time NAR Hero Grit", description: "Log 5+ dirt victories honoring her 6 G1/JpnI wins & fierce local pride.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'fur-p1', category: 'personal', title: 'Handmade Funabashi Tour', description: 'Share her hand-drawn hometown map and quiet pride with her Trainer.', progressTarget: 2 },
      { id: 'fur-p2', category: 'personal', title: "Cheerful Dirt-Squad Sparring", description: "Trade friendly sand-kick challenges with Espoir City and Transcend to keep regional grit sharp.", progressTarget: 2 },
      { id: 'fur-p3', category: 'personal', title: "Quiet Evening Stretch Routine", description: "Maintain steady hip and ankle mobility after intense dirt miles so travel weeks never stiffen her stride.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'fur-h1', category: 'hidden', title: 'Regional Pride on the Grandest Stage', description: 'Prove a regional champion belongs nose-to-nose against central G1 stars.', conditionSummary: 'Win 2+ dirt fixtures with high Guts & Trust' },
    ],
    legacy: [
      { id: 'fur-l1', category: 'legacy', title: 'Heart of Funabashi Forever', description: 'Be remembered for relentless silver consistency and unshakeable hometown love.' },
    ],
    potentialChallenges: ['Homesickness creeps in during long away stints; steady warmth anchors her focus.'],
    keyRivalNames: ['Espoir City', 'Transcend', 'Smart Falcon'],
  },
  'fusaichi-pandora': {
    career: [
      { id: "fp-c1", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Claim Kyoto’s 2200m autumn mares championship (2006).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "fp-c2", category: 'career', title: "Win the Sapporo Kinen", description: "Show mature summer speed over Hokkaido’s 2000m G2 (2007).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: true },
      { id: "fp-c3", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Battle Kawakami Princess across Tokyo’s 2400m filly Classic (2nd in 2006).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "fp-c4", category: 'career', title: "Challenge the Shuka Sho", description: "Duel the 2006 filly generation at Kyoto’s 2000m (3rd in 2006).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: false },
      { id: "fp-c5", category: 'career', title: "Contend in the Oka Sho", description: "Take Sunday Silence’s final-crop spark to Hanshin’s 1600m Classic.", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "fp-c6", category: 'career', title: "Contend in the Rose Stakes", description: "Run strongly in Hanshin’s autumn filly trial (2000m in 2006; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "fp-c7", category: 'career', title: "Contend in the Tulip Sho", description: "Test spring readiness over 1600m at Hanshin.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "fp-c8", category: 'career', title: "Mother of Legends Standard", description: "Earn 3+ graded wins paving a golden legacy for Almond Eye.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'fp-p1', category: 'personal', title: 'Gentle Hopes & Quick-Changes', description: 'Keep practice encouraging and bright without overly harsh lecturing.', progressTarget: 2 },
      { id: 'fp-p2', category: 'personal', title: "Quick-Change & Lottery Luck Day", description: "Enjoy playful outfit swaps and light raffle games keeping every mood bright and easy.", progressTarget: 2 },
      { id: 'fp-p3', category: 'personal', title: 'Celebrate Effort Even on Quiet Days', description: 'Give Buena Vista a cheerful pep talk before reminding herself she shines without grand applause.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'fp-h1', category: 'hidden', title: 'Pandora’s Brightest Wish', description: 'Turn hopeful persistence into a dazzling G1 breakthrough.', conditionSummary: 'Win the Queen Elizabeth II Cup or reach high Comfort' },
    ],
    legacy: [
      { id: 'fp-l1', category: 'legacy', title: 'Endless Hope Across Generations', description: 'Inspire future runners with a radiant heart that never turns bitter.' },
    ],
    potentialChallenges: ['Overly harsh criticism dents her mood sharply; steady encouragement shines best.'],
    keyRivalNames: ['Kawakami Princess', 'Buena Vista'],
  },
  'gentildonna': {
    career: [
      { id: "gen-c1", category: 'career', title: "Sweep the Fillies’ Triple Tiara", description: "Capture Oka Sho, Yushun Himba, and Shuka Sho (2012).", targetRaceId: "shuka-sho", targetRaceIds: ["oka-sho","yushun-himba","shuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "gen-c2", category: 'career', title: "Back-to-Back Japan Cup", description: "Hold off Orfevre and defend Tokyo’s 2400m crown (2012 & 2013).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "gen-c3", category: 'career', title: "Win the Dubai Sheema Classic", description: "Conquer Meydan’s 2410m turf G1 in dramatic fashion (2014).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: true },
      { id: "gen-c4", category: 'career', title: "Win the Arima Kinen", description: "Retire on top with Nakayama’s 2500m winter crown (2014).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "gen-c5", category: 'career', title: "Win the Shinzan Kinen", description: "Kick off her 2012 Triple Tiara year at Kyoto (1600m G3).", targetRaceId: "shinzan-kinen", progressTarget: 1, isMandatory: false },
      { id: "gen-c6", category: 'career', title: "Win the Rose Stakes", description: "Take Hanshin’s 1800m autumn trial with regal strength (2012).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "gen-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Clash fiercely over Tokyo’s 2000m (2nd in 2013 & 2014).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "gen-c8", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Duel Gold Ship across Hanshin’s 2200m Grand Prix.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "gen-c9", category: 'career', title: "Iron-Willed Seven-G1 Queen", description: "Record 7+ graded wins across Japan and the UAE.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'gd-p1', category: 'personal', title: 'Grace Beyond Power', description: 'Discover rare moments of genuine ease where she does not need steel armor.', progressTarget: 2 },
      { id: 'gd-p2', category: 'personal', title: "Refined Form Without Overkill", description: "Enjoy poised farriery and mascara care with Buena Vista—maybe skip cracking walnuts with her toes.", progressTarget: 2 },
      { id: 'gd-p3', category: 'personal', title: "Respect Earned Quietly", description: "Trade fierce sparring posture for calm mutual admiration outside the racetrack.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'gd-h1', category: 'hidden', title: 'Equal Beside the Throne', description: 'Earn her unguarded respect through fearless coaching and unwavering consistency.', conditionSummary: 'Reach high Respect & Trust dimensions' },
    ],
    legacy: [
      { id: 'gd-l1', category: 'legacy', title: 'Undisputed Empress of Strength', description: 'Leave a standard of excellence whispered across generations.' },
    ],
    potentialChallenges: ['Refuses mediocrity; demanding recruitment and intense conditioning standards.'],
    keyRivalNames: ['Orfevre', 'Gold Ship', 'Verxina'],
  },
  'gold-city': {
    career: [
      { id: "gc-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies / Sansai", description: "Honor her 1986 Hanshin Sansai Stakes G1 triumph.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: true },
      { id: "gc-c2", category: 'career', title: "Challenge the Satsuki Sho", description: "Push for redemption after finishing a sharp 2nd in 1987.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "gc-c3", category: 'career', title: "Challenge the Kikuka Sho", description: "Duel the 1987 Classic field across Kyoto’s 3000m (2nd).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "gc-c4", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Shine under Fuchu’s spotlight with poised stride control.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "gc-c5", category: 'career', title: "Contend in the Kyoto Shimbun Hai", description: "Build Classic autumn momentum over Kyoto’s 2200m G2.", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "gc-c6", category: 'career', title: "Contend in the Arima Kinen", description: "Close the season battling legends at Nakayama.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "gc-c7", category: 'career', title: "Contend in the Tenno Sho (Autumn)", description: "Prove substance matches style at Tokyo’s 2000m G1.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "gc-c8", category: 'career', title: "More Than a Pretty Coat", description: "Claim 3+ graded turf victories silencing every skeptic.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'gc-p1', category: 'personal', title: 'Morning Alarms & Honest Mirrors', description: 'Build dependable sleep routines while shedding shallow modeling expectations.', progressTarget: 2 },
      { id: 'gc-p2', category: 'personal', title: "Walk Off Runway Posture", description: "Trade rigid studio heels for comfortable sneakers on an easy sunset stroll with Yukino Bijin.", progressTarget: 2 },
      { id: 'gc-p3', category: 'personal', title: 'Wash Off Stage Makeup Without Rushing', description: 'Enjoy casual skincare chats with Tosen Jordan and Yukino Bijin away from magazine deadlines.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'gc-h1', category: 'hidden', title: 'Beauty Earned in Sweat', description: 'Win decisively when people only expected her to pose for cameras.', conditionSummary: 'Win 3+ races with steady rest habits' },
    ],
    legacy: [
      { id: 'gc-l1', category: 'legacy', title: 'Gold Standard of Real Grit', description: 'Be remembered as a fierce competitor whose beauty came from relentless work.' },
    ],
    potentialChallenges: ['Struggles with early mornings and bristles at being reduced to appearance alone.'],
    keyRivalNames: ['Yukino Bijin', 'Tosen Jordan'],
  },
  'gold-ship': {
    career: [
      { id: "gs-c1", category: 'career', title: "Win the Satsuki Sho & Kikuka Sho", description: "Claim the 2012 Classic Double with outrageous sweeping moves.", targetRaceId: "kikuka-sho", targetRaceIds: ["satsuki-sho","kikuka-sho"], progressTarget: 2, isMandatory: true },
      { id: "gs-c2", category: 'career', title: "Win the Arima Kinen", description: "Sweep Nakayama’s 2500m winter festival as a 3yo (2012).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "gs-c3", category: 'career', title: "Back-to-Back Takarazuka Kinen", description: "Defend Hanshin’s 2200m Grand Prix twice (2013 & 2014).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true, historicalNote: "Gold Ship won the Takarazuka Kinen back-to-back in 2013 and 2014, then infamously reared in the starting gate in 2015, losing lengths at the break and finishing 15th." },
      { id: "gs-c4", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Conquer Kyoto’s 3200m marathon in wild 2015 fashion.", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "gs-c5", category: 'career', title: "Win the Kyodo News Hai", description: "Launch her 2012 Classic spring at Tokyo (1800m G3).", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "gs-c6", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn Classic trial (2012).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "gs-c7", category: 'career', title: "Back-to-Back Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon three times (2013–2015).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "gs-c8", category: 'career', title: "Challenge the Japan Cup", description: "Deliver her unforgettable full-crowd spectacle at Tokyo.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "gs-c9", category: 'career', title: "Pure Unpredictable Legend", description: "Rack up 7+ graded wins keeping fans laughing and gasping.", progressTarget: 7, isMandatory: false },
      { id: "gs-c10", category: 'career', title: "Calm the Gate & Bounce Back", description: "Keep Gold Ship composed through the Takarazuka Kinen or bounce back with resilient form after a tough setback.", conditionSummary: "Run Takarazuka Kinen with follow-up wins, rebound after a non-1st finish, or reach 4+ wins in Good/Great mood", progressTarget: 1, isMandatory: false, historicalNote: "Inspired by Gold Ship’s chaotic 2015 Takarazuka Kinen gate incident — a reminder that composure and quick mental resets matter alongside raw stamina." },
    ],
    personal: [
      { id: 'gs-p1', category: 'personal', title: 'Keep Practice Unpredictably Fun', description: 'Mix varied recreation outings so boredom never derails her focus.', progressTarget: 2 },
      { id: 'gs-p2', category: 'personal', title: "Surprise Trivia Showdown", description: "Put her scarily sharp trivia brain to work while keeping roommate Stay Gold out of trouble.", progressTarget: 2 },
      { id: 'gs-p3', category: 'personal', title: "Five Minutes Sitting Still", description: "Pull off one unexpectedly calm outing without launching a single chaotic side quest.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'gs-h1', category: 'hidden', title: 'Plan 564 Unlocked', description: 'Keep her motivated through unconventional victory streaks.', conditionSummary: 'Complete 3 outings and win 2 races' },
    ],
    legacy: [
      { id: 'gs-l1', category: 'legacy', title: 'Legend Nobody Can Duplicate', description: 'Inspire runners to win freely without surrendering who they are.' },
    ],
    potentialChallenges: ['Mood swings and chaotic detours require calm patience and humor.'],
    keyRivalNames: ['Gentildonna', 'Mejiro McQueen', 'Fenomeno'],
  },
  'gran-alegria': {
    career: [
      { id: "ga-c1", category: 'career', title: "Win the Oka Sho", description: "Smash the 2019 Hanshin 1600m Classic with effortless speed.", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: true },
      { id: "ga-c2", category: 'career', title: "Win the Yasuda Kinen", description: "Defeat Almond Eye in Tokyo’s 1600m spring G1 (2020).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "ga-c3", category: 'career', title: "Win the Sprinters Stakes", description: "Soar from dead last to win Nakayama’s 1200m G1 (2020).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: false },
      { id: "ga-c4", category: 'career', title: "Back-to-Back Mile Championship", description: "Rule the 1600m autumn mile twice (2020 & 2021).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "ga-c5", category: 'career', title: "Win the Victoria Mile", description: "Obliterate Tokyo’s 1600m mares G1 by four lengths (2021).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "ga-c6", category: 'career', title: "Win the Hanshin Cup", description: "Claim the year-end 1400m G2 in devastating style (2019).", targetRaceId: "hanshin-cup", progressTarget: 1, isMandatory: false },
      { id: "ga-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Duel Efforia and Contrail over 2000m (3rd in 2021).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "ga-c8", category: 'career', title: "Challenge the Osaka Hai", description: "Test 2000m stretch grit in the rain at Hanshin (4th in 2021).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "ga-c9", category: 'career', title: "Queen of Sprint & Mile", description: "Win 6+ graded turf fixtures across 1200m–2000m.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ga-p1', category: 'personal', title: 'Soft-Serve Swirls & Team Energy', description: 'Keep post-practice morale bright with sporty games and cheerful chatter.', progressTarget: 2 },
      { id: 'ga-p2', category: 'personal', title: "Miho Dorm Chaos With Maurice", description: "Trade loud MiRules and upbeat chats with laid-back roommate Maurice on easy evenings.", progressTarget: 2 },
      { id: 'ga-p3', category: 'personal', title: "Share Why 哩 Is the Coolest Kanji", description: "Turn soft-serve swirl breaks into cheerful mile-distance trivia—no deep-sea fish allowed!", progressTarget: 3 },
    ],
    hidden: [
      { id: 'ga-h1', category: 'hidden', title: 'Infinite Miles Unbroken', description: 'Claim Sprint and Mile G1 supremacy in one radiant campaign.', conditionSummary: 'Win 2+ Sprint/Mile G1s or defeat top turf rivals' },
    ],
    legacy: [
      { id: 'ga-l1', category: 'legacy', title: 'Strongest Smile Over a Mile', description: 'Leave an unmistakable benchmark of joyful acceleration across 1200m–1600m.' },
    ],
    potentialChallenges: ['Gets uneasy in eerie quiet places; upbeat companionship keeps her sharp.'],
    keyRivalNames: ['Almond Eye', 'Chrono Genesis'],
  },
  'grass-wonder': {
    career: [
      { id: "gw-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Run unbeaten through the 1997 juvenile turf G1 crown.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "gw-c2", category: 'career', title: "Back-to-Back Arima Kinen", description: "Hold off Special Week in legendary Nakayama finales (1998 & 1999).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "gw-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Topple Special Week in the 1999 Hanshin Grand Prix.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "gw-c4", category: 'career', title: "Win the Keio Hai Spring Cup", description: "Sharpen sprint-mile power at Tokyo’s 1400m G2 (1999).", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "gw-c5", category: 'career', title: "Win the Mainichi Okan", description: "Claim Tokyo’s 1800m autumn G2 in her 1999 peak.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "gw-c6", category: 'career', title: "Challenge the Yasuda Kinen", description: "Duel Air Jihad down Tokyo’s 1600m straight (narrow 2nd in 1999).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "gw-c7", category: 'career', title: "Keisei Hai Juvenile Test", description: "Recall her blazing 1997 unbeaten juvenile streak.", targetRaceId: "keisei-hai", progressTarget: 1, isMandatory: false },
      { id: "gw-c8", category: 'career', title: "Challenge the Japan Cup", description: "Test her steel against the Golden Generation at 2400m.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "gw-c9", category: 'career', title: "Golden Generation Duelist", description: "Secure 6+ graded victories across 1400m–2500m.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'gw-p1', category: 'personal', title: 'Wagashi, Tea & Karuta Discipline', description: 'Share calm cultural afternoons that honor patience and precision.', progressTarget: 2 },
      { id: 'gw-p2', category: 'personal', title: "Skirt Care & Quiet Tea Poise", description: "Preserve graceful Japanese tea manners and mentor juniors calmly amid El Condor Pasa’s energy.", progressTarget: 2 },
      { id: 'gw-p3', category: 'personal', title: 'Practice Naginata Forms at Dawn Peacefully', description: 'Complete smooth morning katas before welcoming El Condor Pasa and Maurice for warm matcha.', progressTarget: 3 },
      { id: 'gw-p4', category: 'personal', title: 'Host an Unhurried Tea Ceremony', description: 'Invite Special Week and Seiun Sky to slow down and savor quiet seasonal sweets.', progressTarget: 4 },
    ],
    hidden: [
      { id: 'gw-h1', category: 'hidden', title: 'Steel Beneath the Silk Sleeve', description: 'Reveal her razor-sharp competitive edge during a tight championship finish.', conditionSummary: 'Win the Arima Kinen or Takarazuka Kinen' },
    ],
    legacy: [
      { id: 'gw-l1', category: 'legacy', title: 'Tranquil Giant of the Golden Era', description: 'Be remembered for spotless poise concealing terrifying finishing power.' },
    ],
    potentialChallenges: ['Hides fierce irritation beneath polite smiles when history or form is disrespected.'],
    keyRivalNames: ['Special Week', 'El Condor Pasa'],
  },
  'haru-urara': {
    career: [
      { id: "hu-c1", category: 'career', title: "Make Debut With a Smile", description: "Finish her very first official race with bright spirit and zero regret.", targetRaceId: "hanshin-make-debut-dirt", progressTarget: 1, isMandatory: true },
      { id: "hu-c2", category: 'career', title: "Keep Running Through the Slumps", description: "Start 5 races regardless of finishing position — never stop smiling.", progressTarget: 5, isMandatory: false },
      { id: "hu-c3", category: 'career', title: "Chase the Miraculous First Win", description: "Secure a very first victory in any official race fixture.", conditionSummary: "Win 1 official race", progressTarget: 1, isMandatory: false },
      { id: "hu-c4", category: 'career', title: "Brave the Negishi Stakes", description: "Dream of challenging central Tokyo dirt sprinters with the pure Kochi heart of her 113 official starts.", targetRaceId: "negishi-stakes", progressTarget: 1, isMandatory: false },
      { id: "hu-c5", category: 'career', title: "Stand Tall at the February Stakes", description: "Dream big on Japan’s grandest 1600m dirt stage.", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "hu-c6", category: 'career', title: "Test the Capella Stakes", description: "Bring cheerful stubborn sprint energy to Nakayama’s 1200m dirt G3.", targetRaceId: "capella-stakes", progressTarget: 1, isMandatory: false },
      { id: "hu-c7", category: 'career', title: "Defy the 113-Start Myth", description: "Build stamina and morale across 8+ starts without letting fatigue break her spirit.", progressTarget: 8, isMandatory: false },
      { id: "hu-c8", category: 'career', title: "Dream of Arima Kinen", description: "Qualify for and step onto Nakayama’s fan-beloved winter turf festival.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'hu-p1', category: 'personal', title: 'Carrot Snacks & High-Fives', description: 'Keep practice bright, fun, and full of joyful encouragement alongside King Halo and friends.', progressTarget: 2 },
      { id: 'hu-p2', category: 'personal', title: "Practice Big Words Together", description: "Laugh warmly over tricky tongue-twisters with King Halo while celebrating every honest finish.", progressTarget: 2 },
      { id: 'hu-p3', category: 'personal', title: "Thank Every Trackside Supporter", description: "Wave brightly at fans and friends who cheer for her pure sunshine spirit.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'hu-h1', category: 'hidden', title: 'Pink Blossom of Never Giving Up', description: 'Win hearts everywhere by finishing healthy, happy, and proud no matter the odds.', conditionSummary: 'Complete 3 outings with high Comfort & zero injuries' },
    ],
    legacy: [
      { id: 'hu-l1', category: 'legacy', title: 'Tracen’s Brightest Lucky Star', description: 'Prove forever that courage and smiles can inspire a whole nation.' },
    ],
    potentialChallenges: ['Turf races are poorly suited to her strengths; prioritize Dirt sprints and positive morale.'],
    keyRivalNames: ['King Halo', 'Rice Shower'],
  },
  'hishi-akebono': {
    career: [
      { id: "ha-c1", category: 'career', title: "Win the Sprinters Stakes", description: "Thunder down Nakayama’s 1200m G1 as the heaviest turf G1 winner (560kg, 1995).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "ha-c2", category: 'career', title: "Win the Swan Stakes", description: "Show astonishing agile sprint speed at Kyoto’s 1400m G2 (1995).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: true },
      { id: "ha-c3", category: 'career', title: "Challenge the Takamatsunomiya Kinen", description: "Push her towering sprint frame at Chukyo’s 1200m G1.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "ha-c4", category: 'career', title: "Challenge the Mile Championship", description: "Finish boldly over Kyoto’s 1600m (3rd in 1995).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "ha-c5", category: 'career', title: "Challenge the Yasuda Kinen", description: "Sprint fiercely against Tokyo’s premier milers (3rd in 1995).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "ha-c6", category: 'career', title: "Contend in the Keio Hai Spring Cup", description: "Carry her warm powerhouse speed over Tokyo’s 1400m.", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "ha-c7", category: 'career', title: "Contend in the Silk Road Stakes", description: "Keep winter sprint conditioning bright and buoyant.", targetRaceId: "silk-road-stakes", progressTarget: 1, isMandatory: false },
      { id: "ha-c8", category: 'career', title: "Gentle Giant Sprint Record", description: "Win 4+ sprint/mile fixtures proving size and grace go hand-in-hand.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'ha-p1', category: 'personal', title: 'Buono Recovery Banquets', description: 'Share joyful home-cooked meals with teammates while keeping weight pacing smart.', progressTarget: 2 },
      { id: 'ha-p2', category: 'personal', title: "Fresh Recipe Notebook Page", description: "Fill another thick notebook with warm sweets recipes and generous meals shared peacefully.", progressTarget: 2 },
      { id: 'ha-p3', category: 'personal', title: 'Share Freshly Baked Bread With the Dorm', description: 'Pull golden loaves from the kitchen oven and watch Biko Pegasus and Sakura Bakushin O beam.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ha-h1', category: 'hidden', title: 'Warmest Welcome at the Gate', description: 'Bring unstoppable team spirit to every paddock while staying healthy and rested.', conditionSummary: 'Complete 3 outings and win 2 sprint/mile races' },
    ],
    legacy: [
      { id: 'ha-l1', category: 'legacy', title: 'Giant Smile of the 1200m', description: 'Leave behind memories as hearty, generous, and towering as her sprint kick.' },
    ],
    potentialChallenges: ['Big frame thrives on high Power and steady nutrition timing rather than crash cuts.'],
    keyRivalNames: ['Biko Pegasus', 'Sakura Bakushin O'],
  },
  'hishi-amazon': {
    career: [
      { id: "ham-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies", description: "Seize the 1993 juvenile fillies G1 crown with explosive closing power.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: true },
      { id: "ham-c2", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Capture Kyoto’s autumn filly Classic in dramatic fashion (1994).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "ham-c3", category: 'career', title: "Win the Rose Stakes", description: "Command Hanshin’s autumn filly trial (2000m Chukyo in 1994; 1800m Hanshin on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "ham-c4", category: 'career', title: "Win the All Comers", description: "Beat older male stars across Nakayama’s 2200m autumn G2 (1995).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "ham-c5", category: 'career', title: "Win the Queen Stakes", description: "Launch her unforgettable 1994 winning streak (2000m at Nakayama then; 1800m Sapporo turf on the modern calendar).", targetRaceId: "queen-stakes", progressTarget: 1, isMandatory: false },
      { id: "ham-c6", category: 'career', title: "Win the New Zealand Trophy", description: "Run down colts across the spring 3yo mile/sprint test (1400m Tokyo in 1994; 1600m Nakayama on the modern calendar).", targetRaceId: "new-zealand-trophy", progressTarget: 1, isMandatory: false },
      { id: "ham-c7", category: 'career', title: "Win the Kyoto Kinen", description: "Show veteran toughness over Kyoto’s 2200m winter G2 (1995).", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "ham-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Relive her fierce 1994 duel chasing Narita Brian (2nd).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "ham-c9", category: 'career', title: "Challenge the Japan Cup", description: "Push foreign stars to the wire in Tokyo (2nd in 1995).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "ham-c10", category: 'career', title: "Queen of the Late Charge", description: "Rack up 7+ graded turf wins proving nothing stops the Amazoness.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'ham-p1', category: 'personal', title: 'Dorm Leader Off the Clock', description: 'Let someone else cook dinner once in a while so she can actually rest her legs.', progressTarget: 2 },
      { id: 'ham-p2', category: 'personal', title: "Home-Cooked Dorm Check-In", description: "Take a proud breather after cooking for everyone and ironing cleanly at her own pace.", progressTarget: 2 },
      { id: 'ham-p3', category: 'personal', title: 'Take a Night Off From Dorm Inspections', description: 'Let Fuji Kiseki pour the drinks while she relaxes by the courtyard fountain after evening curfew.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ham-h1', category: 'hidden', title: 'One-on-One Legend', description: 'Outkick a formidable G1 rival down the final stretch through pure grit.', conditionSummary: 'Win 3 races with high Power & Guts' },
    ],
    legacy: [
      { id: 'ham-l1', category: 'legacy', title: 'Unbowed Iron Lady of Miho', description: 'Be remembered for fearless duels and fierce big-sister warmth.' },
    ],
    potentialChallenges: ['Always takes care of dormmates first; insist on real recovery time for herself.'],
    keyRivalNames: ['Narita Brian', 'Fuji Kiseki'],
  },
  'hishi-miracle': {
    career: [
      { id: "hm-c1", category: 'career', title: "Win the Kikuka Sho", description: "Pull off a seismic 3000m Classic upset at Kyoto (2002).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "hm-c2", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Stun Japan’s stayers across Kyoto’s 3200m crown (2003).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "hm-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Complete the miraculous 2003 Grand Prix upset at Hanshin.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "hm-c4", category: 'career', title: "Break Through the Maiden Wall", description: "Celebrate her real-life 10-start maiden tenacity by logging 3 early wins.", progressTarget: 3, isMandatory: false },
      { id: "hm-c5", category: 'career', title: "Challenge the Hanshin Daishoten", description: "Test 3000m spring stamina prior to Kyoto (2nd in 2003).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "hm-c6", category: 'career', title: "Contend in the Kyoto Daishoten", description: "Keep relaxed autumn long-distance form.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "hm-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Bring ordinary-girl miracle grit to Nakayama’s winter stage.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "hm-c8", category: 'career', title: "Miracle Three-G1 Standard", description: "Claim 4+ graded turf victories proving late bloomers can rule Japan.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'hm-p1', category: 'personal', title: 'Honest Naps & Steady Effort', description: 'Balance her wonderfully laid-back rhythm with just enough prep to surprise everyone.', progressTarget: 2 },
      { id: 'hm-p2', category: 'personal', title: "Local Train Forest Bathing", description: "Skip rushed schedules for a slow local train ride to a quiet shady spot—away from swimming pools.", progressTarget: 2 },
      { id: 'hm-p3', category: 'personal', title: 'Finish Pool Laps Without Complaining Once', description: 'Surprise Nice Nature and Seiun Sky by swimming the full recovery set with a grin afterward.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'hm-h1', category: 'hidden', title: 'Average Girl, Triple Stayer', description: 'Defy every doubter by stacking staying G1 glory when nobody expected it.', conditionSummary: 'Win 2+ Long/Medium G1s with steady morale' },
    ],
    legacy: [
      { id: 'hm-l1', category: 'legacy', title: 'Everyday Miracle Maker', description: 'Show every unflashy dreamer that persistence builds unforgettable legends.' },
    ],
    potentialChallenges: ['Prefers comfort over grueling routines; keep drills encouraging and bite-sized.'],
    keyRivalNames: ['Neo Universe', 'Nice Nature'],
  },
  'hokko-tarumae': {
    career: [
      { id: "ht-c1", category: 'career', title: "Win the Champions Cup", description: "Capture Chukyo’s 1800m dirt G1 like her 2014 crowning run.", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: true },
      { id: "ht-c2", category: 'career', title: "Win the Kawasaki Kinen (Three-Peat)", description: "Dominate Kawasaki’s 2100m JpnI staying fixture (2014–2016).", targetRaceId: "kawasaki-kinen", progressTarget: 1, isMandatory: true },
      { id: "ht-c3", category: 'career', title: "Win the Tokyo Daishoten", description: "Rule Oi’s December 29 international dirt G1 finale (2013 & 2014).", targetRaceId: "tokyo-daishoten", progressTarget: 1, isMandatory: false },
      { id: "ht-c4", category: 'career', title: "Win the Teio Sho", description: "Capture Oi’s 2000m mid-year JpnI crown (2013 & 2015).", targetRaceId: "teio-sho", progressTarget: 1, isMandatory: false },
      { id: "ht-c5", category: 'career', title: "Win the Kashiwa Kinen", description: "Kick off her JpnI haul at Funabashi’s 1600m flagship (2013).", targetRaceId: "kashiwa-kinen", progressTarget: 1, isMandatory: false },
      { id: "ht-c6", category: 'career', title: "Win the JBC Classic", description: "Conquer Japan’s itinerant 2000m JpnI dirt championship (2013).", targetRaceId: "jbc-classic", progressTarget: 1, isMandatory: false },
      { id: "ht-c7", category: 'career', title: "Challenge the February Stakes", description: "Strive for victory at Tokyo’s 1600m dirt G1 (2nd in 2014, 3rd in 2013).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: false },
      { id: "ht-c8", category: 'career', title: "Challenge the Dubai World Cup", description: "Represent Tomakomai and Japan at Meydan’s 2000m dirt G1 (contested 2014–2015).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: true },
      { id: "ht-c9", category: 'career', title: "Ten-G1/JpnI Record Holder", description: "Secure 7+ dirt victories honoring Japan’s first 10-G1/JpnI dirt titan.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'ht-p1', category: 'personal', title: 'Hometown Tourism Broadcasts', description: 'Share Tomakomai pride and calm study notes between intense sand sessions.', progressTarget: 2 },
      { id: 'ht-p2', category: 'personal', title: "Tomakomai Quiz & Good-Luck Clean", description: "Spread hometown charm with fresh quizzes and tidy lucky corners between dirt stakes.", progressTarget: 2 },
      { id: 'ht-p3', category: 'personal', title: 'Enjoy a Sightseeing Day Just for Herself', description: 'Visit an aquarium beside Copano Rickey and Wonder Acute without handing out tourism pamphlets.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ht-h1', category: 'hidden', title: 'Idol Forged in Hard Clay', description: 'Prove humble local pride can shine just as bright as any metropolitan stage.', conditionSummary: 'Win 3+ dirt fixtures with high Trust' },
    ],
    legacy: [
      { id: 'ht-l1', category: 'legacy', title: 'Star of Hokkaido’s Dirt Roads', description: 'Be remembered forever as the dependable idol who never forgot home.' },
    ],
    potentialChallenges: ['Takes hometown responsibilities very seriously; prevent quiet burnout.'],
    keyRivalNames: ['Copano Rickey', 'Wonder Acute'],
  },
  'ikuno-dictus': {
    career: [
      { id: "id-c1", category: 'career', title: "Win the Keihan Hai", description: "Capture Kyoto’s autumn 1200m–2000m G3 breakthrough (1991 edition).", targetRaceId: "keihan-hai", progressTarget: 1, isMandatory: true },
      { id: "id-c2", category: 'career', title: "Win the All Comers", description: "Beat older male stars across Nakayama’s 2200m G2/G3 (1992).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: true },
      { id: "id-c3", category: 'career', title: "Win the Kokura Daishoten / Summer Form", description: "Honor her 1992 Kokura Kinen summer middle-distance triumph.", targetRaceId: "kokura-daishoten", progressTarget: 1, isMandatory: false },
      { id: "id-c4", category: 'career', title: "Challenge the Yasuda Kinen", description: "Push for G1 glory after finishing 2nd in 1993.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "id-c5", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Show remarkable poise against top contenders (2nd in 1993).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "id-c6", category: 'career', title: "Contend in the Kyoto Kinen", description: "Maintain spotless winter conditioning.", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "id-c7", category: 'career', title: "Contend in the Fuchu Himba Stakes", description: "Stay sharp and consistent in Tokyo mares competition.", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "id-c8", category: 'career', title: "Iron Woman Durability", description: "Complete 8+ starts injury-free honoring her legendary 51-start career.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'id-p1', category: 'personal', title: 'Structured Notebooks & Quiet Walks', description: 'Organize clear training metrics while sharing relaxed off-duty afternoons.', progressTarget: 2 },
      { id: 'id-p2', category: 'personal', title: "Even Braid, Steady Schedule", description: "Keep her signature braid spotless and swap tidy planner checklists with Mejiro McQueen.", progressTarget: 2 },
      { id: 'id-p3', category: 'personal', title: 'Leave One Blank Page in Her Planner', description: 'Take an unplanned bakery walk with Mejiro McQueen and Nice Nature with nothing penciled in.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'id-h1', category: 'hidden', title: 'Unblemished Conditioning Record', description: 'Earn deep mutual pride through disciplined, injury-free longevity.', conditionSummary: 'Complete 6+ injury-free trainings with high Respect & Trust' },
    ],
    legacy: [
      { id: 'id-l1', category: 'legacy', title: 'The Iron Lady of Tracen', description: 'Be honored forever for consistency, intellect, and extraordinary heart.' },
    ],
    potentialChallenges: ['Dislikes chaotic last-minute changes; communicate adjustments cleanly and early.'],
    keyRivalNames: ['Mejiro McQueen', 'Nice Nature', 'Matikanetannhauser'],
  },
  'inari-one': {
    career: [
      { id: "io-c1", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Thunder from Oi to seize Kyoto’s 3200m marathon (1989).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "io-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Claim Hanshin’s 2200m Grand Prix G1 (1989).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "io-c3", category: 'career', title: "Win the Arima Kinen", description: "Outlast Oguri Cap and Super Creek in Nakayama’s 2500m thriller (1989).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "io-c4", category: 'career', title: "Challenge the Mainichi Okan", description: "Join the legendary 1989 clash with Oguri Cap (2nd).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "io-c5", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Stand tall with the Heisei Big Three (3rd in 1989).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "io-c6", category: 'career', title: "Challenge the Hanshin Daishoten", description: "Prove staying toughness over 3000m.", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "io-c7", category: 'career', title: "Challenge the Champions Cup", description: "Honor her Oi regional dirt origins on JRA’s top sand stage.", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: false },
      { id: "io-c8", category: 'career', title: "Heisei Big Three Legend", description: "Score 5+ graded wins uniting dirt toughness and turf majesty.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'io-p1', category: 'personal', title: 'Old-Town Lantern Walks', description: 'Share lively Edo stories and hearty street-food outings with her squad.', progressTarget: 2 },
      { id: 'io-p2', category: 'personal', title: "Post-Bath Fruit Milk Ritual", description: "Unwind after festival games and spirited sparring with chilled fruit milk—no long lines required.", progressTarget: 2 },
      { id: 'io-p3', category: 'personal', title: 'Cheer at a Summer Matsuri Drum Booth', description: 'Clap along to taiko beats with Tamamo Cross and Oguri Cap over shaved ice.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'io-h1', category: 'hidden', title: 'One of the Heisei Big Three', description: 'Hold her own alongside Oguri Cap and Super Creek in major championships.', conditionSummary: 'Win 2+ Grand Prix / Spring G1 fixtures' },
    ],
    legacy: [
      { id: 'io-l1', category: 'legacy', title: 'Thunderbolt of Oi and Nakayama', description: 'Prove regional spirit burns brightest on the nation’s grandest stages.' },
    ],
    potentialChallenges: ['Brash pride flares up after close defeats; direct, spirited coaching wins her back fast.'],
    keyRivalNames: ['Oguri Cap', 'Super Creek', 'Tamamo Cross'],
  },
  'ines-fujin': {
    career: [
      { id: "if-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Take the 1989 juvenile turf G1 crown with fearless front-running pace.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "if-c2", category: 'career', title: "Win the Kyodo News Hai", description: "Command Tokyo’s 1800m winter Classic trial (1990).", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "if-c3", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Lead wire-to-wire before 196,517 roaring fans (1990).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "if-c4", category: 'career', title: "Challenge the Satsuki Sho", description: "Relive her fierce Classic battle against Haku Taisei (2nd in 1990).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "if-c5", category: 'career', title: "Yayoi Sho Trial", description: "Build spring momentum over Nakayama’s 2000m.", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "if-c6", category: 'career', title: "Defend the Kikuka Sho Horizon", description: "Aim for the autumn Classic stage her short 8-start career missed.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "if-c7", category: 'career', title: "Protect Her Hard-Working Legs", description: "Record 4+ graded wins while avoiding overwork injuries.", progressTarget: 4, isMandatory: false },
      { id: "if-c8", category: 'career', title: "Nakayama Call Across Seasons", description: "Test older-horse endurance at the Arima Kinen.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'if-p1', category: 'personal', title: 'Rest Between Part-Time Shifts', description: 'Ensure she actually rests instead of juggling chores, family duties, and heavy sprints.', progressTarget: 2 },
      { id: 'if-p2', category: 'personal', title: "Quick Home Recipe Night", description: "Cook something warm and budget-friendly with roommate Mejiro Ryan instead of taking extra shifts.", progressTarget: 2 },
      { id: 'if-p3', category: 'personal', title: 'Sit Down First While Friends Cook Dinner', description: 'Let Mejiro Ryan and Winning Ticket serve her a warm plate instead of leaping up to wash dishes.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'if-h1', category: 'hidden', title: 'Ines Call Across the Straight', description: 'Stand healthy and smiling atop Tokyo’s grandest winner’s circle.', conditionSummary: 'Win the Tokyo Yushun with zero active injuries' },
    ],
    legacy: [
      { id: 'if-l1', category: 'legacy', title: 'Unforgettable Smile of the Derby', description: 'Leave a legacy of tireless family devotion and fearless front speed.' },
    ],
    potentialChallenges: ['Overworks herself quietly to support her sisters; guard her energy carefully.'],
    keyRivalNames: ['Mejiro Ryan', 'Mejiro McQueen'],
  },
  'jungle-pocket': {
    career: [
      { id: "jp-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Roar down Fuchu’s 2400m straight to conquer the 2001 Derby.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "jp-c2", category: 'career', title: "Win the Japan Cup", description: "Defeat TM Opera O in Tokyo’s 2400m autumn championship (2001).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "jp-c3", category: 'career', title: "Win the Kyodo News Hai", description: "Launch her 2001 Classic year at Tokyo (1800m G3).", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "jp-c4", category: 'career', title: "Challenge the Satsuki Sho", description: "Battle Agnes Tachyon over Nakayama’s 2000m (3rd in 2001).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "jp-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (2nd in 2002).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "jp-c6", category: 'career', title: "Challenge the Kikuka Sho", description: "Show relentless heart across Kyoto’s 3000m Classic.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "jp-c7", category: 'career', title: "Sapporo Kinen Summer Prep", description: "Keep sharp middle-distance fire alive.", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "jp-c8", category: 'career', title: "Roaring Tokyo Specialist", description: "Claim 5+ graded turf victories honoring the 2001 Horse of the Year.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'jp-p1', category: 'personal', title: 'Steady Fire Beyond Bravado', description: 'Channel fierce restlessness into sharp timing instead of blind sprints.', progressTarget: 2 },
      { id: 'jp-p2', category: 'personal', title: "Huddle Up Beyond Tree Climbing", description: "Turn blazing pep-talk energy into supportive check-ins far from gloomy ghost stories.", progressTarget: 2 },
      { id: 'jp-p3', category: 'personal', title: 'Listen Quietly Under Campus Ginkgo Trees', description: 'Slow her stride beside Dantsu Flame and Manhattan Cafe when evening breezes cool the track.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'jp-h1', category: 'hidden', title: 'Strongest Voice at the Wire', description: 'Claim the Derby and Japan Cup proving raw heart tops every theory.', conditionSummary: 'Win the Japan Cup or Tokyo Yushun with high Guts' },
    ],
    legacy: [
      { id: 'jp-l1', category: 'legacy', title: 'Reign of Pure Charisma', description: 'Leave a thunderous roar echoing down Tokyo’s backstretch forever.' },
    ],
    potentialChallenges: ['Hot-blooded after setbacks; keep focus aimed forward without mocking her doubts.'],
    keyRivalNames: ['Agnes Tachyon', 'Manhattan Cafe', 'Dantsu Flame'],
  },
  'ks-miracle': {
    career: [
      { id: "ksm-c1", category: 'career', title: "Win the Swan Stakes", description: "Burn up Kyoto’s 1400m in blazing record time (1991).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: true },
      { id: "ksm-c2", category: 'career', title: "Challenge the Mile Championship", description: "Run bravely against Daitaku Helios & Daiichi Ruby (3rd in 1991).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "ksm-c3", category: 'career', title: "Challenge the Sprinters Stakes", description: "Rewrite fate safely and cross Nakayama’s 1200m finish line victorious.", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "ksm-c4", category: 'career', title: "Challenge the Yasuda Kinen", description: "Show Tokyo milers her fragile, radiant sprint-mile genius.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "ksm-c5", category: 'career', title: "Challenge the Takamatsunomiya Kinen", description: "Chase Chukyo’s 1200m sprint crown with healthy stride care.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "ksm-c6", category: 'career', title: "Keep the Miracle Alive", description: "Score 3+ graded sprint/mile wins without sustaining a single injury.", progressTarget: 3, isMandatory: false },
      { id: "ksm-c7", category: 'career', title: "Keio Hai Spring Cup Trial", description: "Build dazzling spring velocity down Tokyo’s 1400m stretch.", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'ksm-p1', category: 'personal', title: 'Kindness Shared Quietly', description: 'Take calm restorative breaks alongside Helios and Ruby without overextending.', progressTarget: 2 },
      { id: 'ksm-p2', category: 'personal', title: "Swan Keepsakes & Gentle Melodies", description: "Unwind playing soft tunes by ear among cherished swan-themed trinkets with mild snacks.", progressTarget: 2 },
      { id: 'ksm-p3', category: 'personal', title: 'Play a Gentle Encore at Twilight', description: 'Practice calm piano phrases in the music room so Mejiro Palmer and Daiichi Ruby leave smiling.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ksm-h1', category: 'hidden', title: 'A Miracle Built on Care', description: 'Finish her racing arc healthy, radiant, and surrounded by lifelong friends.', conditionSummary: 'Win 2+ graded races with zero active injuries' },
    ],
    legacy: [
      { id: 'ksm-l1', category: 'legacy', title: 'Miracle Born of Gentleness', description: 'Prove forever that quiet kindness holds unstoppable finishing strength.' },
    ],
    potentialChallenges: ['Always watch fatigue closely; protect her delicate conditioning without pushing red lines.'],
    keyRivalNames: ['Daiichi Ruby', 'Daitaku Helios'],
  },
  'katsuragi-ace': {
    career: [
      { id: "ka-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Seize Hanshin’s 2200m Grand Prix crown (1984).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "ka-c2", category: 'career', title: "Win the Japan Cup", description: "Become the first Japanese-trained Japan Cup winner with a daring escape (1984).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "ka-c3", category: 'career', title: "Win the Osaka Hai", description: "Capture Hanshin’s 2000m spring championship (G2 in 1984).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "ka-c4", category: 'career', title: "Win the Mainichi Okan", description: "Blast out front across Tokyo’s 1800m G2 (1984).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "ka-c5", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Take the classic autumn 3yo trial (1983).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "ka-c6", category: 'career', title: "Win the Keihan Hai", description: "Flash middle-distance versatility in Kyoto’s 1984 G3.", targetRaceId: "keihan-hai", progressTarget: 1, isMandatory: false },
      { id: "ka-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Relive her bold battle with Symboli Rudolf (2nd in 1984).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "ka-c8", category: 'career', title: "Pioneer of Japan’s World Stage", description: "Claim 6+ graded turf victories honoring her trailblazing 1984 campaign.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ka-p1', category: 'personal', title: 'Simple Meals & Honest Grit', description: 'Keep her feet grounded and spirits blazing between monumental G1 showdowns.', progressTarget: 2 },
      { id: 'ka-p2', category: 'personal', title: "Fresh Soil & Jump-Rope Calm", description: "Ground proud racing fire with quiet gardening, jump rope drills, and proper home-cooked rice.", progressTarget: 2 },
      { id: 'ka-p3', category: 'personal', title: 'Trade Hometown Snacks With Old Rivals', description: 'Bring crisp orchard apples to share with Symboli Rudolf and Mr. C.B. after brisk morning work.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ka-h1', category: 'hidden', title: 'First Japanese Hero of Tokyo 2400m', description: 'Rewrite history wire-to-wire when everyone counted her out.', conditionSummary: 'Win the Japan Cup with high Front/Speed form' },
    ],
    legacy: [
      { id: 'ka-l1', category: 'legacy', title: 'The Unbreakable Ace', description: 'Be honored forever for breaking barriers with guts and honest speed.' },
    ],
    potentialChallenges: ['Stubborn pride pushes hard after losses; channel rivalry into smart pace work.'],
    keyRivalNames: ['Mr. C.B.', 'Symboli Rudolf'],
  },
  'kawakami-princess': {
    career: [
      { id: "kp-c1", category: 'career', title: "Win the Yushun Himba (Oaks)", description: "Sweep Tokyo’s 2400m filly Classic unbeaten (2006).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "kp-c2", category: 'career', title: "Win the Shuka Sho", description: "Storm Kyoto’s 2000m final Tiara jewel unbeaten (2006).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "kp-c3", category: 'career', title: "Queen Elizabeth II Cup Redemption", description: "Cross the line cleanly and claim the Kyoto 2200m G1 she lost to DQ in 2006.", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "kp-c4", category: 'career', title: "Challenge the Victoria Mile", description: "Display princess power over Tokyo’s 1600m G1 (2nd in 2008).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "kp-c5", category: 'career', title: "Contend in the Fuchu Himba Stakes", description: "Stay poised and disciplined across Tokyo’s mares G2.", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "kp-c6", category: 'career', title: "Contend in the Sapporo Kinen", description: "Prove big-hearted summer middle-distance talent.", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "kp-c7", category: 'career', title: "Contend in the Rose Stakes", description: "Take her powerhouse stride into Hanshin’s autumn trial (2000m in 2006; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "kp-c8", category: 'career', title: "Unbreakable Princess Punch", description: "Score 4+ graded victories balancing ferocious power with clean lines.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'kp-p1', category: 'personal', title: 'Fairytale Grace & Clean Tackles', description: 'Practice gentle etiquette alongside her unstoppable spitfire enthusiasm.', progressTarget: 2 },
      { id: 'kp-p2', category: 'personal', title: "Practical Grace on Everyday Errands", description: "Use cheerful princess poise—and fearless bug-catching confidence—to help classmates cleanly.", progressTarget: 2 },
      { id: 'kp-p3', category: 'personal', title: 'Hold a Tea Cup Without Bending the Spoon', description: 'Join King Halo and Cesario for elegant pastry manners without launching any tabletop cutlery.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'kp-h1', category: 'hidden', title: 'Her Very Own Knight’s Applause', description: 'Earn admiration from King Halo after fighting fiercely and fairly to the wire.', conditionSummary: 'Win the Yushun Himba or reach high Respect' },
    ],
    legacy: [
      { id: 'kp-l1', category: 'legacy', title: 'The Fiercest Princess of Tracen', description: 'Leave proof that fairy tales belong to the brave who never pull back.' },
    ],
    potentialChallenges: ['Impulsive excitement can invite reckless fouls or fatigue; coach sharp timing.'],
    keyRivalNames: ['King Halo', 'Sweep Tosho', 'Fusaichi Pandora'],
  },
  'king-halo': {
    career: [
      { id: "kh-c1", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Claim her unforgettable emotional 2000 G1 sprint victory at Chukyo.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: true },
      { id: "kh-c2", category: 'career', title: "Win the Nakayama Kinen", description: "Display classy versatility over 1800m (1999).", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "kh-c3", category: 'career', title: "Win the Tokyo Shimbun Hai", description: "Storm to victory in Tokyo’s 1600m winter G3 (1999).", targetRaceId: "tokyo-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "kh-c4", category: 'career', title: "Challenge the Satsuki Sho", description: "Battle Special Week & Seiun Sky (2nd in 1998).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "kh-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Stand tall in the Golden Generation’s 2400m Classic.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "kh-c6", category: 'career', title: "Challenge the Mile Championship", description: "Sprint late in Kyoto’s 1600m autumn G1 (2nd in 1999).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "kh-c7", category: 'career', title: "Challenge the Sprinters Stakes", description: "Push for a sprint G1 double (3rd in 1999 & 2000).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: false },
      { id: "kh-c8", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Prove her grit against middle-distance kings.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "kh-c9", category: 'career', title: "First-Rate King’s Pride", description: "Claim 5+ graded victories silencing every doubt about her lineage.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'kh-p1', category: 'personal', title: 'Running for Her Own Applause', description: 'Release the sting of her mother’s expectations and celebrate her own triumph.', progressTarget: 2 },
      { id: 'kh-p2', category: 'personal', title: "Raffle Persistence & Fashion Eye", description: "Keep designing first-rate outfits and laughing through stubborn raffle tries beside Haru Urara.", progressTarget: 2 },
      { id: 'kh-p3', category: 'personal', title: 'Receive Help From Haru Urara Graciously', description: 'Let her sunny roommate braid her hair and carry groceries after a long weekend away.', progressTarget: 3 },
      { id: 'kh-p4', category: 'personal', title: 'Frame One Genuine Smile Without Posing', description: 'Enjoy candid celebratory photos with Golden Generation peers after honest hard work.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'kh-h1', category: 'hidden', title: 'First-Rate Beyond Any Doubt', description: 'Earn a tear-jerking ovation from the very crowd that once doubted her.', conditionSummary: 'Win the Takamatsunomiya Kinen or 3+ wins with high Guts' },
    ],
    legacy: [
      { id: 'kh-l1', category: 'legacy', title: 'Unconquered Queen of Tenacity', description: 'Be loved forever as the proudest fighter who never bent her knee.' },
    ],
    potentialChallenges: ['Masks deep loneliness behind loud boasts; consistent loyalty means the world to her.'],
    keyRivalNames: ['Special Week', 'Seiun Sky', 'Grass Wonder'],
  },
  'kiseki': {
    career: [
      { id: "kis-c1", category: 'career', title: "Win the Kikuka Sho", description: "Power through driving rain and mud to claim Kyoto’s 3000m Classic (2017).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "kis-c2", category: 'career', title: "Challenge the Japan Cup", description: "Push Almond Eye to a world-record 2:20.6 (brave 2nd in 2018).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "kis-c3", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Journey to ParisLongchamp’s autumn showcase (contested 2019).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: true },
      { id: "kis-c4", category: 'career', title: "Challenge the Osaka Hai", description: "Lead fiercely across Hanshin’s 2000m spring G1 (2nd in 2019).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "kis-c5", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Show relentless front-running spirit (2nd in 2019 & 2020).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "kis-c6", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Set brave fractions across Tokyo’s 2000m (3rd in 2018).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "kis-c7", category: 'career', title: "Challenge the Hong Kong Vase", description: "Test her staying heart at Sha Tin’s 2400m G1.", targetRaceId: "hk-vase", progressTarget: 1, isMandatory: false },
      { id: "kis-c8", category: 'career', title: "Contend in the Kobe Shimbun Hai", description: "Build autumn Classic momentum at Hanshin (2nd in 2017).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "kis-c9", category: 'career', title: "Relentless Iron Pacemaker", description: "Record 4+ graded wins celebrating her unforgettable heart.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'ksk-p1', category: 'personal', title: 'Creative Sketches & Clear Pace', description: 'Channel passionate creative energy into disciplined pacing rather than burning out early.', progressTarget: 2 },
      { id: 'ksk-p2', category: 'personal', title: "Rediscover Old Manga Panels", description: "Take impatient pre-race waiting off her mind by sketching stories and polishing book notes.", progressTarget: 2 },
      { id: 'ksk-p3', category: 'personal', title: 'Finish Sketching One Complete Storyboard', description: 'Ink a dramatic underdog comic chapter beside Marche Lorraine before training lights dim.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ksk-h1', category: 'hidden', title: 'Masterpiece in Heavy Rain', description: 'Turn tough footing into a stunning front-running showcase.', conditionSummary: 'Win the Kikuka Sho or earn 3+ graded wins' },
    ],
    legacy: [
      { id: 'ksk-l1', category: 'legacy', title: 'Painter of Unforgettable Races', description: 'Leave an electrifying record of courage painted across every corner.' },
    ],
    potentialChallenges: ['Tends to spend everything early; balance Stamina and Wit to finish strong.'],
    keyRivalNames: ['Almond Eye', 'Blast Onepiece'],
  },
  'kitasan-black': {
    career: [
      { id: "kb-c1", category: 'career', title: "Win the Kikuka Sho", description: "Claim Kyoto’s 3000m autumn Classic (2015).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "kb-c2", category: 'career', title: "Back-to-Back Tenno Sho (Spring)", description: "Rule Kyoto’s 3200m marathon twice (2016 & record 2017).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "kb-c3", category: 'career', title: "Win the Japan Cup", description: "Command Tokyo’s 2400m championship from the front (2016).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "kb-c4", category: 'career', title: "Win the Osaka Hai", description: "Capture Hanshin’s inaugural 2000m G1 Osaka Hai (2017).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "kb-c5", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Prevail through epic Tokyo mud and rain (2017).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "kb-c6", category: 'career', title: "Win the Arima Kinen", description: "Close out her 7-G1 legend with a festival finale (2017).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "kb-c7", category: 'career', title: "Win the Spring Stakes", description: "Announce her Classic arrival at Nakayama (2015).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "kb-c8", category: 'career', title: "Win the St Lite Kinen", description: "Take Nakayama’s 2200m Kikuka Sho prep (2015).", targetRaceId: "st-lite-kinen", progressTarget: 1, isMandatory: false },
      { id: "kb-c9", category: 'career', title: "Win the Kyoto Daishoten", description: "Kick off her soaring 2016 autumn in effortless control.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "kb-c10", category: 'career', title: "Matsuri Legend of Seven Crowns", description: "Accumulate 8+ graded victories worthy of a two-time Horse of the Year.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'kb-p1', category: 'personal', title: 'Neighborhood Errands & Rest Days', description: 'Balance helping every friend on campus with resting her own hard-working legs.', progressTarget: 2 },
      { id: 'kb-p2', category: 'personal', title: "Warm Shoulder Massages & Tea", description: "Share her famously soothing massage skills with hardworking friends and Satono Diamond.", progressTarget: 2 },
      { id: 'kb-p3', category: 'personal', title: "Keep Festival Joy Unhurried", description: "Enjoy lively neighborhood errands without turning every good deed into an endurance marathon.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'kb-h1', category: 'hidden', title: 'Matsuri Queen of Seven Crowns', description: 'Lead the entire grandstand in song after a towering championship victory.', conditionSummary: 'Win 2+ major G1s with high Stamina & Bond' },
    ],
    legacy: [
      { id: 'kb-l1', category: 'legacy', title: 'Festival Beacon of All Japan', description: 'Leave an enduring standard of warmth, grit, and unstoppable joy.' },
    ],
    potentialChallenges: ['Never says no to helping classmates; prevent hidden overwork fatigue.'],
    keyRivalNames: ['Satono Diamond', 'Duramente', 'Cheval Grand'],
  },
  'logotype': {
    career: [
      { id: "log-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Claim the 2012 juvenile turf G1 crown with gritty resolve.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "log-c2", category: 'career', title: "Win the Satsuki Sho", description: "Smash the race record across Nakayama’s 2000m Classic (2013).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "log-c3", category: 'career', title: "Win the Spring Stakes", description: "Command Nakayama’s 1800m Classic trial (2013).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "log-c4", category: 'career', title: "Win the Yasuda Kinen", description: "Stun Maurice to end a 3-year drought in Tokyo’s 1600m G1 (2016).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "log-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Test 2400m stamina against her 2013 Classic peers.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "log-c6", category: 'career', title: "Challenge the Nakayama Kinen", description: "Show strong middle-distance poise over 1800m (2nd in 2015).", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "log-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Take her gutsy front-running craft onto Tokyo’s 2000m G1 stage.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "log-c8", category: 'career', title: "Comeback Champion Spirit", description: "Record 5+ graded wins celebrating her enduring fighting heart.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'lgt-p1', category: 'personal', title: 'Patience Through Long Droughts', description: 'Stay resilient and proud through quiet seasons before hitting peak form again.', progressTarget: 2 },
      { id: 'lgt-p2', category: 'personal', title: "Break In Her Three Denim Pairs", description: "Step away from trackside blueprints to enjoy calm casual walks in her favorite carefully worn jeans.", progressTarget: 2 },
      { id: 'lgt-p3', category: 'personal', title: 'Share Tactical Notes With Younger Runners', description: 'Sit down with Titleholder and Efforia to walk through pace charts over black coffee.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'lgt-h1', category: 'hidden', title: 'Three Years Never Faded', description: 'Prove classic class never disappears by capturing a senior mile G1.', conditionSummary: 'Win the Yasuda Kinen or 3+ total races' },
    ],
    legacy: [
      { id: 'lgt-l1', category: 'legacy', title: 'Timeless Mark Across Distances', description: 'Be remembered for conquering juvenile, classic, and senior G1 stages alike.' },
    ],
    potentialChallenges: ['Confidence dips during long winless streaks; remind her of her proven record.'],
    keyRivalNames: ['Titleholder', 'Efforia'],
  },
  'loves-only-you': {
    career: [
      { id: "loy-c1", category: 'career', title: "Win the Yushun Himba (Oaks)", description: "Sweep unbeaten through Tokyo’s 2400m filly Classic (2019).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "loy-c2", category: 'career', title: "Win the Queen Elizabeth II Cup (HK)", description: "Claim Sha Tin’s 2000m G1 as she did in April 2021.", targetRaceId: "hk-qeii-cup", progressTarget: 1, isMandatory: true },
      { id: "loy-c3", category: 'career', title: "Win the Breeders’ Cup Filly & Mare Turf", description: "Make history at Del Mar as Japan’s first Breeders’ Cup winner (2021).", targetRaceId: "breeders-cup-filly-mare-turf", progressTarget: 1, isMandatory: true },
      { id: "loy-c4", category: 'career', title: "Win the Hong Kong Cup", description: "Cap her 2021 Eclipse Award year by winning Sha Tin’s 2000m G1 finale.", targetRaceId: "hk-cup", progressTarget: 1, isMandatory: true },
      { id: "loy-c5", category: 'career', title: "Win the Kyoto Kinen", description: "Kick off her extraordinary 2021 world tour at 2200m.", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "loy-c6", category: 'career', title: "Challenge the Dubai Sheema Classic", description: "Duel global stars at Meydan’s 2410m G1 (3rd in 2021).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: false },
      { id: "loy-c7", category: 'career', title: "Challenge the Queen Elizabeth II Cup (Kyoto)", description: "Defend Japan’s autumn mares crown (3rd in 2019 & 2020).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "loy-c8", category: 'career', title: "Contend in the Sapporo Kinen", description: "Shine against older males in Hokkaido’s 2000m summer G2 (2nd in 2021).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "loy-c9", category: 'career', title: "Global Ambassador of Love", description: "Score victories across Japan, Hong Kong, and the United States.", targetRaceIds: ["yushun-himba","hk-cup","breeders-cup-filly-mare-turf"], progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'loy-p1', category: 'personal', title: 'Grace Across Every Time Zone', description: 'Keep livestream cheer high while protecting real sleep before long-haul flights.', progressTarget: 2 },
      { id: 'loy-p2', category: 'personal', title: "Fighting-Game Night & Crisp Edits", description: "Trade editing timelines for cheerful couch matches—and strictly skip horror games.", progressTarget: 2 },
      { id: 'loy-p3', category: 'personal', title: 'Keep One Moment Off-Stream Just for Friends', description: 'Put the phone away during sunset dessert runs with Chrono Genesis and Marche Lorraine.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'loy-h1', category: 'hidden', title: 'Beloved on Every Continent', description: 'Earn admiration across Japan, the USA, and Hong Kong.', conditionSummary: 'Win an international G1 with high Comfort' },
    ],
    legacy: [
      { id: 'loy-l1', category: 'legacy', title: 'Ambassador of Japanese Turf', description: 'Leave a radiant trail of joy across international grandstands.' },
    ],
    potentialChallenges: ['Managing dual-hemisphere peak timing between November and December trips.'],
    keyRivalNames: ['Chrono Genesis', 'Marche Lorraine'],
  },
  'lucky-lilac': {
    career: [
      { id: "ll-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies", description: "Close out an unbeaten 2017 juvenile season at Hanshin (1600m G1).", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "ll-c2", category: 'career', title: "Win the Tulip Sho", description: "Command Hanshin’s 1600m Oka Sho trial (2018).", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "ll-c3", category: 'career', title: "Back-to-Back Queen Elizabeth II Cup", description: "Capture Kyoto/Hanshin’s 2200m autumn mares G1 twice (2019 & 2020).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "ll-c4", category: 'career', title: "Win the Osaka Hai", description: "Topple elite older males in Hanshin’s 2000m spring G1 (2020).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: true },
      { id: "ll-c5", category: 'career', title: "Challenge the Hong Kong Vase", description: "Test Sha Tin’s 2400m global stage (2nd in 2019).", targetRaceId: "hk-vase", progressTarget: 1, isMandatory: true },
      { id: "ll-c6", category: 'career', title: "Challenge the Oka Sho", description: "Duel Almond Eye across Hanshin’s 1600m Classic (2nd in 2018).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "ll-c7", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Stand proudly on Tokyo’s 2400m Classic podium (3rd in 2018).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: false },
      { id: "ll-c8", category: 'career', title: "Contend in the Sapporo Kinen", description: "Show mature summer speed over Hokkaido’s 2000m G2 (3rd in 2020).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "ll-c9", category: 'career', title: "Lucky Four-Leaf Dynasty", description: "Earn 6+ graded turf victories upholding Orfevre’s proudest daughter.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'll-p1', category: 'personal', title: 'Patience Through Every Winter', description: 'Trust steady conditioning and quiet hope even when rivalries run fierce.', progressTarget: 2 },
      { id: 'll-p2', category: 'personal', title: "Secret Comedy Prompt Notebook", description: "Polish homemade cleaning gear while sneaking in clever lines under her secret comedy pen name.", progressTarget: 2 },
      { id: 'll-p3', category: 'personal', title: 'Write Down Three Stand-Up Bits That Landed', description: 'Test harmless Kansai punchlines on Believe and Almond Eye until both crack a smile.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'll-h1', category: 'hidden', title: 'Lilac in Full Spring Bloom', description: 'Turn every classic silver medal into four-G1 enduring brilliance.', conditionSummary: 'Win the Osaka Hai or Queen Elizabeth II Cup' },
    ],
    legacy: [
      { id: 'll-l1', category: 'legacy', title: 'Enduring Flower of Kansai', description: 'Be honored for blooming taller every season she stepped onto the turf.' },
    ],
    potentialChallenges: ['Measures herself sharply against Almond Eye; celebrate her own distinct greatness.'],
    keyRivalNames: ['Almond Eye', 'Chrono Genesis', 'Believe'],
  },
  'manhattan-cafe': {
    career: [
      { id: "mc-c1", category: 'career', title: "Win the Kikuka Sho", description: "Emerge from the autumn shadows to conquer Kyoto’s 3000m Classic (2001).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "mc-c2", category: 'career', title: "Win the Arima Kinen", description: "Defeat TM Opera O in Nakayama’s 2500m winter finale (2001).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "mc-c3", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Affirm her staying reign across Kyoto’s 3200m marathon (2002).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "mc-c4", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Journey to ParisLongchamp’s shadowed turf stage (contested 2002).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "mc-c5", category: 'career', title: "Contend in the St Lite Kinen", description: "Test autumn staying awakening at Nakayama (4th in 2001).", targetRaceId: "st-lite-kinen", progressTarget: 1, isMandatory: false },
      { id: "mc-c6", category: 'career', title: "Contend in the Nikkei Sho", description: "Keep disciplined long-distance rhythm in Nakayama’s 2500m G2.", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "mc-c7", category: 'career', title: "Contend in the Hanshin Daishoten", description: "Measure quiet stamina over 3000m against elite stayers.", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "mc-c8", category: 'career', title: "Following the Midnight Friend", description: "Claim 4+ graded long-distance turf victories across 2200m–3200m.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'mc-p1', category: 'personal', title: 'Quiet Coffee Rituals', description: 'Share calm rest days and warm pour-overs that keep her body grounded.', progressTarget: 2 },
      { id: 'mc-p2', category: 'personal', title: "Crisp Trail Morning With Warm Coffee", description: "Trade sunny glare for cool shaded paths and peaceful mountain air with Yukino Bijin nearby.", progressTarget: 2 },
      { id: 'mc-p3', category: 'personal', title: 'Bake Coffee Biscotti for Yukino Bijin', description: 'Pair her favorite dark roast with crisp homemade cookies to surprise her cheerful roommate.', progressTarget: 3 },
      { id: 'mc-p4', category: 'personal', title: 'Map Three Quietest Cafes Near Campus', description: 'Discover peaceful corner booths with soft jazz and warm pour-over coffee.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mc-h1', category: 'hidden', title: 'Walking Ahead of Her Friend', description: 'Reach a breakthrough where her own footsteps lead the way.', conditionSummary: 'Build high Stamina & Emotional Closeness' },
    ],
    legacy: [
      { id: 'mc-l1', category: 'legacy', title: 'A Brew Worth Remembering', description: 'Leave behind quiet grace and iron resilience beside her lifelong dream.' },
    ],
    potentialChallenges: ['Sensitive to severe fatigue; watch low-energy lines closely.'],
    keyRivalNames: ['Agnes Tachyon', 'Jungle Pocket', 'Dantsu Flame'],
  },
  'marche-lorraine': {
    career: [
      { id: "ml-c1", category: 'career', title: "Win the Breeders’ Cup Distaff (US Grade 1)", description: "Shock the racing world at Del Mar over 1811m dirt (2021).", targetRaceId: "breeders-cup-distaff", progressTarget: 1, isMandatory: true },
      { id: "ml-c2", category: 'career', title: "Win the Ladies' Prelude", description: "Launch her 2020 graded winning streak at Oi (NAR JpnII).", targetRaceId: "ladies-prelude", progressTarget: 1, isMandatory: false },
      { id: "ml-c3", category: 'career', title: "Win the TCK Jo-o Hai", description: "Seize Oi’s winter 1800m fillies-and-mares dirt title (2021, NAR JpnIII).", targetRaceId: "tck-jo-o-hai", progressTarget: 1, isMandatory: false },
      { id: "ml-c4", category: 'career', title: "Win the Empress Hai", description: "Conquer Kawasaki’s 2100m dirt mares championship (2021, NAR JpnII).", targetRaceId: "empress-hai", progressTarget: 1, isMandatory: true },
      { id: "ml-c5", category: 'career', title: "Win the Breeders' Gold Cup", description: "Command Mombetsu’s 2000m dirt mares test ahead of Del Mar (2021, NAR JpnIII).", targetRaceId: "breeders-gold-cup", progressTarget: 1, isMandatory: false },
      { id: "ml-c6", category: 'career', title: "Challenge the JBC Ladies' Classic", description: "Battle for the NAR JpnI mares crown where she placed 3rd in 2020.", targetRaceId: "jbc-ladies-classic", progressTarget: 1, isMandatory: true },
      { id: "ml-c7", category: 'career', title: "Challenge the Heian Stakes", description: "Face top male JRA dirt contenders where she placed 3rd (2021, G3).", targetRaceId: "heian-stakes", progressTarget: 1, isMandatory: false },
      { id: "ml-c8", category: 'career', title: "Contend in the Saudi Cup", description: "Cap her bold career on Riyadh’s global dirt stage (6th in 2022, G1).", targetRaceId: "saudi-cup", progressTarget: 1, isMandatory: false },
      { id: "ml-c9", category: 'career', title: "World-Shocking Sand Queen", description: "Score 4+ graded dirt victories honoring her 5 G1/JpnI–JpnIII wins.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'ml-p1', category: 'personal', title: 'Quiet Confidence Beyond the Puppet', description: 'Speak her own bold dreams aloud without hiding behind shy jokes.', progressTarget: 2 },
      { id: 'ml-p2', category: 'personal', title: "Acrylic Canvas After Dusk", description: "Let quiet courage shine straight through her acrylic brush strokes, even when her puppet rests.", progressTarget: 2 },
      { id: 'ml-p3', category: 'personal', title: 'Speak Without Her Hand Puppet at Cafe Tables', description: 'Order pastries in her own warm voice alongside Forever Young and Loves Only You.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ml-h1', category: 'hidden', title: 'Miracle Under American Lights', description: 'Claim a breathtaking international victory with grit and nerve.', conditionSummary: 'Win the Breeders’ Cup Distaff' },
    ],
    legacy: [
      { id: 'ml-l1', category: 'legacy', title: 'Queen of Quiet Persistence', description: 'Prove relentless heart can shock the entire globe.' },
    ],
    potentialChallenges: ['Blistering American dirt fractions demand high Power and Guts.'],
    keyRivalNames: ['Loves Only You', 'Forever Young'],
  },
  'maruzensky': {
    career: [
      { id: "mz-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Crush the 1976 juvenile championship by 13 lengths like the Supercar.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "mz-c2", category: 'career', title: "Claim the Forbidden Tokyo Yushun", description: "Run the 2400m Derby foreign-bred rules barred her from in 1977.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "mz-c3", category: 'career', title: "Claim the Satsuki Sho", description: "Unleash unmatched speed down Nakayama’s Classic stretch.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: false },
      { id: "mz-c4", category: 'career', title: "Command the Yasuda Kinen", description: "Show Tokyo’s 1600m mile division what pure perfection looks like.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "mz-c5", category: 'career', title: "Challenge the Arima Kinen", description: "Bring vintage flair to Nakayama’s grand winter festival.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "mz-c6", category: 'career', title: "Unbeaten 8-for-8 Spirit", description: "Win 6+ turf races with dominant speed honoring her flawless 8-start record.", progressTarget: 6, isMandatory: false },
      { id: "mz-c7", category: 'career', title: "Mainichi Okan Turbo Test", description: "Cruise ahead effortlessly over Tokyo’s 1800m turf G2.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'mz-p1', category: 'personal', title: 'Retro Tunes & Fresh Cruises', description: 'Enjoy relaxed drives and keep younger classmates smiling with groovy advice.', progressTarget: 2 },
      { id: 'mz-p2', category: 'personal', title: "Stay in the Driver’s Seat", description: "Enjoy breezy retro cruises cleanly—just remember she gets carsick if stuck as a passenger!", progressTarget: 2 },
      { id: 'mz-p3', category: 'personal', title: "Trade Vintage Vinyl Recommendations", description: "Spin classic city-pop records in the dorm lounge while sharing warm pep talks with Sakura Chiyono O.", progressTarget: 3 },
      { id: 'mz-p4', category: 'personal', title: 'Wax Her Red Convertible Beside Friends', description: 'Turn weekend car care into a carefree seaside hangout with younger runners.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mz-h1', category: 'hidden', title: 'Super-Car Never Caught', description: 'Protect an undefeated streak through smart conditioning and zero injuries.', conditionSummary: 'Win 3+ races undefeated with high Speed' },
    ],
    legacy: [
      { id: 'mz-l1', category: 'legacy', title: 'Timeless Pioneer of Speed', description: 'Leave an iconic red blur etched forever into Tracen folklore.' },
    ],
    potentialChallenges: ['Gets playfully defensive about retro slang; guard high-speed legs against strain.'],
    keyRivalNames: ['Symboli Rudolf', 'Fuji Kiseki'],
  },
  'marvelous-sunday': {
    career: [
      { id: "ms-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Claim Hanshin’s 2200m Grand Prix crown in marvelous style (1997).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "ms-c2", category: 'career', title: "Win the Epsom Cup", description: "Secure her 1996 graded breakthrough over Tokyo’s 1800m G3.", targetRaceId: "epsom-cup", progressTarget: 1, isMandatory: false },
      { id: "ms-c3", category: 'career', title: "Back-to-Back Sapporo Kinen", description: "Dominate Hokkaido’s 2000m summer feature twice (1996 & 1997).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: true },
      { id: "ms-c4", category: 'career', title: "Win the Asahi Challenge Cup", description: "Keep her sensational 1996 streak rolling at 2000m.", targetRaceId: "challenge-cup", progressTarget: 1, isMandatory: false },
      { id: "ms-c5", category: 'career', title: "Challenge the Arima Kinen", description: "Stand proudly with Mayano Top Gun & Sakura Laurel (2nd in 1996 & 1997).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "ms-c6", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (3rd in 1997).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "ms-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Clash fiercely with Air Groove & Bubble Gum Fellow.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "ms-c8", category: 'career', title: "Marvelous Ten-Win Spirit", description: "Log 5+ graded victories celebrating her radiant 10-for-15 consistency.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'ms-p1', category: 'personal', title: 'Marvelous Mood Check-Ins', description: 'Keep her sunny worldview balanced with real hydration and sleep.', progressTarget: 2 },
      { id: 'ms-p2', category: 'personal', title: "Ancient History Wonders Together", description: "Swap bitter coffee for joyful storytelling and share her surprising trivia about ancient eras.", progressTarget: 2 },
      { id: 'ms-p3', category: 'personal', title: 'Collect Five Little Wonders Around Campus', description: 'Spot rainbow puddles, sleeping cats, and sunlit clouds to brighten Haru Urara’s afternoon.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ms-h1', category: 'hidden', title: 'Sunday Sunlight Unbroken', description: 'Turn a tough autumn field into a heartwarming comeback celebration.', conditionSummary: 'Win the Takarazuka Kinen with peak mood' },
    ],
    legacy: [
      { id: 'ms-l1', category: 'legacy', title: 'Spirit That Brightened Every Track', description: 'Leave a radiant smile that turns heavy days golden forever.' },
    ],
    potentialChallenges: ['High energy sometimes hides fatigue; make sure breaks actually recharge her.'],
    keyRivalNames: ['Sakura Laurel', 'Mayano Top Gun'],
  },
  'matikanefukukitaru': {
    career: [
      { id: "mf-c1", category: 'career', title: "Win the Kikuka Sho", description: "Follow the omens straight to Kyoto’s 3000m Classic crown (1997).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "mf-c2", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn Classic trial (1997).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: true },
      { id: "mf-c3", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Keep her miraculous 1997 autumn surge blazing at Kyoto (G2).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "mf-c4", category: 'career', title: "Challenge the Kinko Sho", description: "Test older-horse fortune in Chukyo’s spring 2000m G2.", targetRaceId: "kinko-sho", progressTarget: 1, isMandatory: false },
      { id: "mf-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Aim for a second long-distance blessing at Kyoto’s 3200m.", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "mf-c6", category: 'career', title: "Challenge the Arima Kinen", description: "Wrap the season under lucky winter stars at Nakayama.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "mf-c7", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Bring cheerful fortune to Hanshin’s summer Grand Prix.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "mf-c8", category: 'career', title: "Blessings of Shiraoki", description: "Win 4+ graded turf fixtures turning superstition into true grit.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'mfk-p1', category: 'personal', title: 'Shrine Visits Without Panicking', description: 'Learn to laugh off minor misfortunes and trust real training progress.', progressTarget: 2 },
      { id: 'mfk-p2', category: 'personal', title: "Calm Calligraphy Between Omens", description: "Use her impressive Japanese calligraphy skill to steady anxious thoughts alongside Matikanetannhauser.", progressTarget: 2 },
      { id: 'mfk-p3', category: 'personal', title: 'Choose Lucky Socks Without Checking Ten Omens', description: 'Walk out the dorm door beside Matikanetannhauser smiling on pure confidence instead of divination.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mfk-h1', category: 'hidden', title: 'True Fortune Was Inside All Along', description: 'Claim a major victory even after shrugging off a shaky morning fortune.', conditionSummary: 'Win 3+ races after completing a shrine outing' },
    ],
    legacy: [
      { id: 'mfk-l1', category: 'legacy', title: 'Tracen’s Cheerful Shrine Maiden', description: 'Be remembered for bringing laughter, charms, and shock upsets together.' },
    ],
    potentialChallenges: ['Panics dramatically over bad fortunes; calm reassurance steadies her instantly.'],
    keyRivalNames: ['Silence Suzuka', 'Special Week'],
  },
  'matikanetannhauser': {
    career: [
      { id: "mt-c1", category: 'career', title: "Win the Diamond Stakes", description: "Claim Tokyo’s 3400m winter staying G3 (1993).", targetRaceId: "diamond-stakes", progressTarget: 1, isMandatory: true },
      { id: "mt-c2", category: 'career', title: "Win the Meguro Kinen", description: "Show Tokyo 2500m staying class in the 1993 G2.", targetRaceId: "meguro-kinen", progressTarget: 1, isMandatory: true },
      { id: "mt-c3", category: 'career', title: "Win the American Jockey Club Cup", description: "Triumph over Nakayama’s 2200m winter G2 (1994).", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: false },
      { id: "mt-c4", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Honor her 1995 Takamatsunomiya Hai victory (G2 2000m then; 1200m sprint G1 on the modern calendar).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "mt-c5", category: 'career', title: "Challenge the Kikuka Sho", description: "Show earnest heart behind Rice Shower & Mihono Bourbon (3rd in 1992).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "mt-c6", category: 'career', title: "Challenge the Japan Cup", description: "Stand tall alongside global guests at Tokyo (3rd in 1994).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "mt-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Bring cheerful \"Ei, Ei, Mun!\" grit to Nakayama’s winter stage.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "mt-c8", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Show up without a nosebleed and fight for Tokyo’s 2000m crown.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "mt-c9", category: 'career', title: "Ordinary Girl’s Graded Record", description: "Score 4+ graded turf victories earning love across every distance.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'mth-p1', category: 'personal', title: 'Keep Laughing Past Nosebleeds', description: 'Celebrate small improvements with Team Canopus without feeling ordinary.', progressTarget: 2 },
      { id: 'mth-p2', category: 'personal', title: "Keep Her Third Hat Safe", description: "Celebrate honest everyday grit, tug-of-war laughs, and zero tomato-juice mishaps with Matikanefukukitaru.", progressTarget: 2 },
      { id: 'mth-p3', category: 'personal', title: "Cheer From the Trackside Fence", description: "Bring unstoppable 'Ei, Ei, Mun!' warmth to Team Canopus time trials with Nice Nature and Twin Turbo.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'mth-h1', category: 'hidden', title: 'Unpolished Gem Shining Bright', description: 'Earn thunderous applause for pure stubborn heart in a tough graded field.', conditionSummary: 'Win 3 graded races with high Guts & Comfort' },
    ],
    legacy: [
      { id: 'mth-l1', category: 'legacy', title: 'Beloved Star of Everyday Effort', description: 'Show every rookie that you don’t need noble titles to steal the crowd’s heart.' },
    ],
    potentialChallenges: ['Self-deprecating moments when comparing to prodigies; cheer her grit sincerely.'],
    keyRivalNames: ['Nice Nature', 'Ikuno Dictus', 'Twin Turbo'],
  },
  'maurice': {
    career: [
      { id: "mau-c1", category: 'career', title: "Win the Make Debut", description: "Launch her career cleanly over autumn turf like her 2013 debut victory.", targetRaceId: "nakayama-autumn-debut", progressTarget: 1, isMandatory: true },
      { id: "mau-c2", category: 'career', title: "Challenge the Shinzan Kinen", description: "Test her early 3yo turf mile legs (5th in 2014 before blooming a year later).", targetRaceId: "shinzan-kinen", progressTarget: 1, isMandatory: false },
      { id: "mau-c3", category: 'career', title: "Challenge the Spring Stakes", description: "Measure her honest stride at Nakayama 1800m without forcing a Classic run (4th in 2014).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "mau-c4", category: 'career', title: "Win the Lord Derby Challenge Trophy", description: "Break through into graded racing during her sensational 6-for-6 2015 campaign (G3).", targetRaceId: "lord-derby-challenge-trophy", progressTarget: 1, isMandatory: true },
      { id: "mau-c5", category: 'career', title: "Win the Yasuda Kinen", description: "Seize her first G1 crown over Tokyo’s 1600m turf mile (2015).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "mau-c6", category: 'career', title: "Win the Mile Championship", description: "Complete Japan’s spring-and-autumn mile double at Kyoto (2015).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "mau-c7", category: 'career', title: "Win the Hong Kong Mile", description: "Cap an unbeaten 2015 Horse of the Year season on Sha Tin’s global stage.", targetRaceId: "hk-mile", progressTarget: 1, isMandatory: false },
      { id: "mau-c8", category: 'career', title: "Win the Champions Mile", description: "Return to Sha Tin in spring 2016 and extend her international mile reign.", targetRaceId: "hk-champions-mile", progressTarget: 1, isMandatory: false },
      { id: "mau-c9", category: 'career', title: "Challenge the Sapporo Kinen", description: "Test 2000m stamina up north after an upset defeat to Logotype (2nd in 2016).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "mau-c10", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Step up to 2000m at Tokyo and conquer Japan’s premier middle-distance shield (2016).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "mau-c11", category: 'career', title: "Win the Hong Kong Cup", description: "Close out her legendary late-blooming career with Sha Tin’s 2000m crown (2016).", targetRaceId: "hk-cup", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'mau-p1', category: 'personal', title: 'Make Kids Laugh Without Cameras', description: 'Keep her gentle humor alive with silly tongue-out faces during relaxed outings.', progressTarget: 2 },
      { id: 'mau-p2', category: 'personal', title: 'Unwind After Locking In', description: 'Remember to circle and massage her ears and ease off tension after intense focus sessions.', progressTarget: 3 },
      { id: 'mau-p3', category: 'personal', title: 'Laugh Off Accidental Fame', description: 'Enjoy quiet Miho Dorm walks with Gran Alegria instead of panicking over praise found online.', progressTarget: 4 },
    ],
    hidden: [
      { id: 'mau-h1', category: 'hidden', title: 'Six-for-Six Awakening', description: 'Unleash her full late-blooming streak across graded miles and 2000m without ever doubting her pace.', conditionSummary: 'Win Yasuda Kinen, Mile Championship, and Tenno Sho (Autumn)' },
    ],
    legacy: [
      { id: 'mau-l1', category: 'legacy', title: 'The Humble Beast of Asia', description: 'Prove that patience, quiet focus, and honest effort can conquer both Japan and Hong Kong.' },
    ],
    potentialChallenges: ['Slow early development before her 2015 breakout; closes tabs quickly whenever embarrassed by her own fame online.'],
    keyRivalNames: ['Logotype'],
  },
  'mayano-top-gun': {
    career: [
      { id: "mtg-c1", category: 'career', title: "Win the Kikuka Sho", description: "Conquer Kyoto’s 3000m autumn Classic (1995).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "mtg-c2", category: 'career', title: "Win the Arima Kinen", description: "Wire Nakayama’s 2500m winter finale as a 3yo (1995).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "mtg-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Seize Hanshin’s 2200m summer Grand Prix (1996).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "mtg-c4", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Unleash an astonishing end-closer surge over 3200m (1997).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "mtg-c5", category: 'career', title: "Win the Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon prep (1997).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "mtg-c6", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Duel Bubble Gum Fellow & Sakura Laurel (2nd in 1996).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "mtg-c7", category: 'career', title: "Challenge the Kobe Shimbun Hai", description: "Take flight toward the autumn Classic (2nd in 1995).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "mtg-c8", category: 'career', title: "Versatile Top-Gun Ace", description: "Record 6+ graded victories across every running style.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'mtg-p1', category: 'personal', title: 'Growing Up One Step at a Time', description: 'Keep playful Junior-Division dreams wholesome while mastering mature race tactics.', progressTarget: 2 },
      { id: 'mtg-p2', category: 'personal', title: "Fold the Perfect Paper Airplane", description: "Channel quick-study curiosity into sky-high paper crafts alongside energetic roommate Tokai Teio.", progressTarget: 2 },
      { id: 'mtg-p3', category: 'personal', title: 'Write Down One Grown-Up Patience Lesson', description: 'Watch Tokai Teio cool down calmly and practice waiting patiently for big moments.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mtg-h1', category: 'hidden', title: 'Copycat Genius Mastered', description: 'Adapt cleanly between Front, Pace, and Late strategies in winning form.', conditionSummary: 'Win 3+ races with high Wit & zero injuries' },
    ],
    legacy: [
      { id: 'mtg-l1', category: 'legacy', title: 'Fearless Young Ace of the Skies', description: 'Leave an inspiring bright trail of versatility and joyful ambition.' },
    ],
    potentialChallenges: ['Energetic impatience tempts reckless pacing; keep coaching steady and encouraging.'],
    keyRivalNames: ['Narita Brian', 'Marvelous Sunday', 'Sakura Laurel'],
  },
  'meisho-doto': {
    career: [
      { id: "md-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Defeat TM Opera O at last in Hanshin’s 2200m Grand Prix (2001).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "md-c2", category: 'career', title: "Win the Nikkei Sho", description: "Command Nakayama’s 2500m spring staying G2 (2001).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "md-c3", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Battle TM Opera O across Kyoto’s 3200m (2nd in 2001).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "md-c4", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Stand right beside the Overlord (2nd in 2000).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "md-c5", category: 'career', title: "Challenge the Japan Cup", description: "Push the 2000 Grand Slam legend to the wire (2nd in 2000).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "md-c6", category: 'career', title: "Challenge the Arima Kinen", description: "Relive the legendary 2000 photo finish against TM Opera O (2nd).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "md-c7", category: 'career', title: "Win the All Comers", description: "Build autumn momentum at Nakayama’s 2200m G2 (2000).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "md-c8", category: 'career', title: "Win the Kinko / Winter Staying G2", description: "Claim 4+ graded middle/long victories proving heart conquers silver.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'md-p1', category: 'personal', title: 'Small Victories Diary', description: 'Record every proud milestone so she stops dismissing herself as clumsy.', progressTarget: 2 },
      { id: 'md-p2', category: 'personal', title: "Spicy Lunch & Enka Sing-Along", description: "Build cheerful confidence sharing surprisingly spicy dishes and warm hummed enka beside Air Shakur.", progressTarget: 2 },
      { id: 'md-p3', category: 'personal', title: 'Adopt Calm Mornings Feeding Campus Cats', description: 'Spend twenty peaceful minutes greeting stray kittens beside Taiki Shuttle before track warm-ups.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'md-h1', category: 'hidden', title: 'Finally Standing First!', description: 'Hear the whole grandstand erupt when her perseverance breaks the Overlord’s streak.', conditionSummary: 'Win the Takarazuka Kinen with high Trust & Comfort' },
    ],
    legacy: [
      { id: 'md-l1', category: 'legacy', title: 'Hero of Gentle Persistence', description: 'Prove even a trembling pessimist can rise to the very summit.' },
    ],
    potentialChallenges: ['Spirals into self-doubt after minor stumbles; calm reassurance restores her stride.'],
    keyRivalNames: ['TM Opera O', 'Agnes Digital'],
  },
  'mejiro-ardan': {
    career: [
      { id: "ma-c1", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Duel Sakura Chiyono O in the unforgettable 1988 Derby (2nd).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "ma-c2", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Honor her 1989 Takamatsunomiya Hai triumph (G2 2000m then; 1200m sprint G1 on the modern calendar).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: true },
      { id: "ma-c3", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Strive for G1 redemption across Tokyo’s 2000m (3rd 1989, 2nd 1990).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "ma-c4", category: 'career', title: "Challenge the Japan Cup", description: "Display poised strength against global turf stars.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "ma-c5", category: 'career', title: "Challenge the Yasuda Kinen", description: "Bring sharp mile-to-middle form down Tokyo’s broad stretch.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "ma-c6", category: 'career', title: "Contend in the Mainichi Okan", description: "Keep fragile legs balanced in autumn G2 trials.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "ma-c7", category: 'career', title: "Contend in the Sankei Osaka Hai", description: "Test early-spring poise against elite older runners.", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "ma-c8", category: 'career', title: "Glass-Legged Elegance", description: "Claim 3+ graded wins without pushing into injury.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'ma-p1', category: 'personal', title: 'Treasuring Every Single Day', description: 'Balance poetic determination with smart rest calls that preserve her future.', progressTarget: 2 },
      { id: 'ma-p2', category: 'personal', title: "Gentle Care & Bright Window Walks", description: "Practice neat bandage wrapping and admire sunlit shops without rushing a single delicate step.", progressTarget: 2 },
      { id: 'ma-p3', category: 'personal', title: 'Press Autumn Leaves Inside Glass Frames', description: 'Walk softly along the garden path with Sakura Chiyono O gathering crimson maple leaves.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ma-h1', category: 'hidden', title: 'Glass Turned to Diamond', description: 'Complete a triumphant season without sacrificing her long-term wellbeing.', conditionSummary: 'Win 3+ races with zero active injuries' },
    ],
    legacy: [
      { id: 'ma-l1', category: 'legacy', title: 'A Radiant Moment Etched Forever', description: 'Leave an exquisite glow of elegance and bravery across every turf oval.' },
    ],
    potentialChallenges: ['Fragile legs demand meticulous energy limits and zero risky red-zone sessions.'],
    keyRivalNames: ['Sakura Chiyono O', 'Yaeno Muteki', 'Mejiro Ramonu'],
  },
  'mejiro-bright': {
    career: [
      { id: "mb-c1", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Honor the Mejiro family tradition across Kyoto’s 3200m crown (1998).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "mb-c2", category: 'career', title: "Win the Stayers Stakes", description: "Conquer Nakayama’s marathon 3600m staying G2 (1997).", targetRaceId: "stayers-stakes", progressTarget: 1, isMandatory: false },
      { id: "mb-c3", category: 'career', title: "Win the American Jockey Club Cup", description: "Claim Nakayama’s 2200m winter G2 (1998).", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: false },
      { id: "mb-c4", category: 'career', title: "Win the Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon prep (1998).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: true },
      { id: "mb-c5", category: 'career', title: "Win the Nikkei Shinshun Hai", description: "Take Kyoto’s 2400m winter G2 in relaxed closing rhythm (1999).", targetRaceId: "nikkei-shinshun-hai", progressTarget: 1, isMandatory: false },
      { id: "mb-c6", category: 'career', title: "Win the Kyodo News Hai", description: "Secure her early 1997 three-year-old 1800m G3.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "mb-c7", category: 'career', title: "Challenge the Kikuka Sho", description: "Show unhurried stamina across Kyoto’s 3000m (3rd in 1997).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "mb-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Close the season battling the Golden Generation (2nd in 1998).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "mb-c9", category: 'career', title: "Unfazed Stayer’s Seven Crowns", description: "Collect 6+ graded turf victories across long-distance classics.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'mbr-p1', category: 'personal', title: 'Unhurried Tea & Quiet Pacing', description: 'Honor her gentle tempo off the track so she stays serene under pressure.', progressTarget: 2 },
      { id: 'mbr-p2', category: 'personal', title: "Watch Passing Trains & Sew Doll Clothes", description: "Keep her wonderfully sleepy pace stitching tiny doll outfits beside Tsurumaru Tsuyoshi.", progressTarget: 2 },
      { id: 'mbr-p3', category: 'personal', title: "Finish Ice Cream Before It Melts", description: "Turn relaxed summer outings into gentle laughs without losing her serene unhurried rhythm.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'mbr-h1', category: 'hidden', title: 'Slow Pace, Unstoppable Heart', description: 'Outlast flashier rivals through sheer enduring Mejiro stamina.', conditionSummary: 'Win the Tenno Sho (Spring) or build high Stamina' },
    ],
    legacy: [
      { id: 'mbr-l1', category: 'legacy', title: 'Graceful Stayer of the Golden Era', description: 'Prove gentle composure reaches the finish line right on time.' },
    ],
    potentialChallenges: ['Never rush her tempo; steady Stamina and gentle coaching win championships.'],
    keyRivalNames: ['Mejiro Dober', 'Mejiro McQueen'],
  },
  'mejiro-dober': {
    career: [
      { id: "mdo-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies", description: "Claim the 1996 juvenile fillies G1 crown.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "mdo-c2", category: 'career', title: "Win the Yushun Himba (Oaks)", description: "Conquer Tokyo’s 2400m filly Classic (1997).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "mdo-c3", category: 'career', title: "Win the Shuka Sho", description: "Complete the 1997 autumn filly Classic double at Kyoto.", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "mdo-c4", category: 'career', title: "Back-to-Back Queen Elizabeth II Cup", description: "Rule Kyoto’s 2200m mares G1 twice (1998 & 1999).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "mdo-c5", category: 'career', title: "Win the Sankei Sho All Comers", description: "Defeat older male stars across Nakayama’s 2200m G2 (1997).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "mdo-c6", category: 'career', title: "Win the Fuchu Himba Stakes", description: "Dominate Tokyo’s 1800m autumn mares G2 (1998).", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "mdo-c7", category: 'career', title: "Challenge the Oka Sho", description: "Relive her sharp 1997 spring battle (2nd).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "mdo-c8", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Show fearless poise against top males (3rd in 1998).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "mdo-c9", category: 'career', title: "Five-G1 Mejiro Mare Legacy", description: "Score 6+ graded turf victories honoring the 1998–1999 Best Older Mare.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'mdb-p1', category: 'personal', title: 'Healing Old Doubts Gently', description: 'Build steady confidence through respectful, unpressured dialogue.', progressTarget: 2 },
      { id: 'mdb-p2', category: 'personal', title: "Tea Tasting & Secret Manga Sketches", description: "Unwind over fragrant loose-leaf tea and quiet sketchbook pages alongside sunny Taiki Shuttle.", progressTarget: 2 },
      { id: 'mdb-p3', category: 'personal', title: 'Show One Finished Illustration Proudly', description: 'Share a clean sketchbook page with Taiki Shuttle and Mejiro Ryan without hiding it under her sleeve.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mdb-h1', category: 'hidden', title: 'No Longer Looking Down', description: 'Walk proudly into a roaring paddock meeting fans’ eyes with a calm smile.', conditionSummary: 'Win the Queen Elizabeth II Cup with high Trust' },
    ],
    legacy: [
      { id: 'mdb-l1', category: 'legacy', title: 'Quiet Queen of Kyoto Turf', description: 'Inspire hesitant runners to trust their voice and seize the straight.' },
    ],
    potentialChallenges: ['Easily flustered by loud, pushy behavior; keep communication gentle and respectful.'],
    keyRivalNames: ['Mejiro Bright', 'Air Groove', 'Mejiro Ryan'],
  },
  'mejiro-mcqueen': {
    career: [
      { id: "mm-c1", category: 'career', title: "Win the Kikuka Sho", description: "Claim Kyoto’s 3000m Classic launching a staying dynasty (1990).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "mm-c2", category: 'career', title: "Back-to-Back Tenno Sho (Spring)", description: "Rule Kyoto’s 3200m marathon twice (1991 & 1992).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "mm-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Sweep Hanshin’s 2200m Grand Prix crown (1993).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "mm-c4", category: 'career', title: "Back-to-Back Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon twice (1991 & 1992).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "mm-c5", category: 'career', title: "Win the Kyoto Daishoten", description: "Own Kyoto’s 2400m autumn staying prep (1991 & 1993).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "mm-c6", category: 'career', title: "Win the Osaka Hai", description: "Capture Hanshin’s 2000m spring showcase (G2 in 1993).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "mm-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Outrun the bitter 1991 disqualification and claim Tokyo’s 2000m G1.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "mm-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Battle Mejiro Ryan & Tokai Teio at Nakayama (2nd in 1991).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "mm-c9", category: 'career', title: "Mejiro House Crown Jewel", description: "Record 7+ graded turf wins worthy of a Hall of Fame stayer.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'mmq-p1', category: 'personal', title: 'Balanced Sweets & Mejiro Grace', description: 'Fit occasional refined treats cleanly into disciplined stamina plans.', progressTarget: 2 },
      { id: 'mmq-p2', category: 'personal', title: "Compare Classical Tea Blends", description: "Pair quiet Mejiro etiquette with Ikuno Dictus’s tidy schedules over fragrant afternoon oolong.", progressTarget: 2 },
      { id: 'mmq-p3', category: 'personal', title: "Cheer Quietly Like a True Ace", description: "Keep dignified composure even when baseball hype sneaks out during tight finishes.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'mmq-h1', category: 'hidden', title: 'Crown Jewel Without Compromise', description: 'Claim a towering staying double while staying calm through Gold Ship’s antics.', conditionSummary: 'Win both Kikuka Sho & Tenno Sho (Spring) or high Stamina' },
    ],
    legacy: [
      { id: 'mmq-l1', category: 'legacy', title: 'Eternal Stayer of the Mejiros', description: 'Be remembered as the pinnacle of aristocratic endurance and dignity.' },
    ],
    potentialChallenges: ['Secret sweet tooth tempts late-night snacks; manage conditioning consistently.'],
    keyRivalNames: ['Tokai Teio', 'Rice Shower', 'Gold Ship'],
  },
  'mejiro-palmer': {
    career: [
      { id: "mp-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Stun the nation with a fearless wire-to-wire escape (1992).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "mp-c2", category: 'career', title: "Win the Arima Kinen", description: "Complete the outrageous 1992 Grand Prix front-running sweep at Nakayama.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "mp-c3", category: 'career', title: "Win the Sapporo Kinen", description: "Open her turf comeback in Hokkaido’s 2000m feature (1991).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "mp-c4", category: 'career', title: "Win the Niigata Daishoten", description: "Take the 1992 2000m summer G3 from the front.", targetRaceId: "niigata-daishoten", progressTarget: 1, isMandatory: false },
      { id: "mp-c5", category: 'career', title: "Win the Hanshin Daishoten", description: "Shock stayers with brave front-running grit over 3000m (1993).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: true },
      { id: "mp-c6", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Hold bold tempo over Kyoto’s 3200m marathon (3rd in 1993).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "mp-c7", category: 'career', title: "Contend in the Kyoto Daishoten", description: "Keep her joyful bold escapes flowing through autumn.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "mp-c8", category: 'career', title: "Underdog Escape Legend", description: "Earn 5+ graded wins proving courage turns chaos into glory.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'mp-p1', category: 'personal', title: 'Besties & Honest Encouragement', description: 'Enjoy bright hangouts with Helios while realizing her own run matters too.', progressTarget: 2 },
      { id: 'mp-p2', category: 'personal', title: "Slang Notebook & Relaxed Putting", description: "Jot down fun new slang and enjoy breezy park games far away from stiff hurdles.", progressTarget: 2 },
      { id: 'mp-p3', category: 'personal', title: 'Host a No-Formality Rooftop Lunch', description: 'Bring Mejiro McQueen and Daitaku Helios together over easy sandwiches and warm laughter.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mp-h1', category: 'hidden', title: 'More Than a Friendly Escape', description: 'Earn thunderous respect winning a Grand Prix on sheer daring pace.', conditionSummary: 'Win the Takarazuka Kinen or Arima Kinen' },
    ],
    legacy: [
      { id: 'mp-l1', category: 'legacy', title: 'Bold Spirit of the Great Escape', description: 'Prove fun-loving front-runners can rewrite championship history.' },
    ],
    potentialChallenges: ['Needs reassurance that not matching McQueen’s style doesn’t make her lesser.'],
    keyRivalNames: ['Daitaku Helios', 'Mejiro Ryan', 'Mejiro McQueen'],
  },
  'mejiro-ramonu': {
    career: [
      { id: "mr-c1", category: 'career', title: "Sweep the Original Triple Tiara", description: "Capture Oka Sho, Yushun Himba, and Queen Elizabeth II Cup undefeated (1986).", targetRaceId: "queen-elizabeth-ii-cup", targetRaceIds: ["oka-sho","yushun-himba","queen-elizabeth-ii-cup"], progressTarget: 3, isMandatory: true },
      { id: "mr-c2", category: 'career', title: "Win the Rose Stakes", description: "Command the 1986 autumn Tiara trial flawlessly.", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: true },
      { id: "mr-c3", category: 'career', title: "Win the Fillies’ Revue", description: "Honor her 1986 Hanshin spring trial sweep.", targetRaceId: "fillies-revue", progressTarget: 1, isMandatory: false },
      { id: "mr-c4", category: 'career', title: "Win the Flora Stakes", description: "Echo her 1986 East 4yo Fillies trial dominance.", targetRaceId: "flora-stakes", progressTarget: 1, isMandatory: false },
      { id: "mr-c5", category: 'career', title: "Win the Queen Cup / Juvenile Fillies", description: "Set the tone for Japan’s first Triple Tiara queen.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "mr-c6", category: 'career', title: "Challenge the Arima Kinen", description: "Close her historic 1986 campaign against older male champions.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "mr-c7", category: 'career', title: "Contend in the Shuka Sho", description: "Honor the modern final leg of the Triple Tiara she pioneered.", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: false },
      { id: "mr-c8", category: 'career', title: "First Queen of the Tiara", description: "Record 6+ graded turf victories upholding 1986’s flawless sweep.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'mrm-p1', category: 'personal', title: 'Stillness Before the Curtain', description: 'Earn her rare quiet attention through genuine poise and unwavering standards.', progressTarget: 2 },
      { id: 'mrm-p2', category: 'personal', title: "Oil Painting & Fresh Cut Flowers", description: "Spend an unhurried afternoon with genuine blossoms, calm yoga, and zero microwave shortcuts.", progressTarget: 2 },
      { id: 'mrm-p3', category: 'personal', title: 'Stay Through One Full Afternoon Tea Chat', description: 'Listen to Mejiro Ardan and Symboli Rudolf unhurriedly in the sunroom instead of slipping away early.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mrm-h1', category: 'hidden', title: 'Bewitching Flower Unrivaled', description: 'Unlock an unspoken bond built on shared awe for the sport itself.', conditionSummary: 'Reach high Respect & win 3+ major races' },
    ],
    legacy: [
      { id: 'mrm-l1', category: 'legacy', title: 'First Empress of the Tiara', description: 'Leave an austere, peerless masterpiece whispered through every era.' },
    ],
    potentialChallenges: ['Aloof from noisy hype or timid coaching; demand excellence without shouting.'],
    keyRivalNames: ['Symboli Rudolf', 'Mr. C.B.', 'Mejiro Ardan'],
  },
  'mejiro-ryan': {
    career: [
      { id: "mry-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Defeat Mejiro McQueen to seize her crowning 1991 Grand Prix G1.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "mry-c2", category: 'career', title: "Win the Yayoi Sho", description: "Break through Nakayama’s 2000m Classic trial (1990).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "mry-c3", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Take Kyoto’s 2200m autumn Classic trial (1990).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "mry-c4", category: 'career', title: "Win the Nikkei Sho", description: "Prove late-career staying strength at Nakayama (1992).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "mry-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Relive the 1990 Derby duel against Ines Fujin (2nd).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "mry-c6", category: 'career', title: "Challenge the Arima Kinen", description: "Stand brave against Oguri Cap’s miracle finale (2nd in 1990).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "mry-c7", category: 'career', title: "Challenge the Satsuki Sho", description: "Battle her strong 1990 Classic cohort (3rd).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: false },
      { id: "mry-c8", category: 'career', title: "Honest Muscle & Heart", description: "Secure 5+ graded wins celebrating her steadfast work ethic.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'mr-p1', category: 'personal', title: 'Manga Breaks & Confidence Boosts', description: 'Balance earnest weight-room discipline with cozy romance-manga afternoons.', progressTarget: 2 },
      { id: 'mr-p2', category: 'personal', title: "Choose Her Own Evening Outfit", description: "Balance disciplined resistance workouts with a carefree outing beside roommate Ines Fujin.", progressTarget: 2 },
      { id: 'mr-p3', category: 'personal', title: 'Lend Her Favorite Shoujo Manga Volume', description: 'Swap cozy romantic chapters with Ines Fujin after finishing barbell cool-downs cleanly.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mr-h1', category: 'hidden', title: 'No Longer Always Second', description: 'Break through every near-miss to seize her glorious summer crown.', conditionSummary: 'Win the Takarazuka Kinen or build high Power & Trust' },
    ],
    legacy: [
      { id: 'mr-l1', category: 'legacy', title: 'Purest Heart of the Mejiros', description: 'Be remembered for tireless effort and genuine unshakeable warmth.' },
    ],
    potentialChallenges: ['Blushes nervously over compliments; straightforward praise boosts her morale best.'],
    keyRivalNames: ['Mejiro McQueen', 'Ines Fujin', 'Mejiro Palmer'],
  },
  'mihono-bourbon': {
    career: [
      { id: "mbn-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Charge unbeaten to the 1991 juvenile turf G1 crown.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: false },
      { id: "mbn-c2", category: 'career', title: "Win the Satsuki Sho & Tokyo Yushun", description: "Dominate the 1992 Classic Double wire-to-wire.", targetRaceId: "tokyo-yushun", targetRaceIds: ["satsuki-sho","tokyo-yushun"], progressTarget: 2, isMandatory: true },
      { id: "mbn-c3", category: 'career', title: "Win the Spring Stakes", description: "Crush Nakayama’s 1800m Classic trial (1992).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "mbn-c4", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Extend her unbeaten streak in Kyoto’s 2200m trial (1992).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "mbn-c5", category: 'career', title: "Kikuka Sho Triple Crown Duel", description: "Stand against Rice Shower across Kyoto’s 3000m (2nd in 1992).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "mbn-c6", category: 'career', title: "Defy the Injury Cutoff", description: "Stay sound beyond 1992 to test older stars in the Takarazuka Kinen.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "mbn-c7", category: 'career', title: "Slope-Training Supremacy", description: "Complete 5+ graded turf victories with flawless pacing discipline.", progressTarget: 5, isMandatory: false },
      { id: "mbn-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Run proudly in Nakayama’s grand winter finale.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'mb-p1', category: 'personal', title: 'Identity Beyond Directives', description: 'Explore hobbies, laughter, and personal wishes outside strict training schedules.', progressTarget: 2 },
      { id: 'mb-p2', category: 'personal', title: "Analog Calm With Nishino Flower", description: "Keep gadgets safely powered down and enjoy gentle staring contests and quiet dorm warmth.", progressTarget: 2 },
      { id: 'mb-p3', category: 'personal', title: 'Save One Spontaneous Polaroid With Rice Shower', description: 'Follow Nishino Flower’s tip to snap a warm unscripted keepsake photo after evening stretches.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mb-h1', category: 'hidden', title: 'Heart Inside the Machine', description: 'Discover warmth and spontaneity during an unhurried outing.', conditionSummary: 'Complete 3 outings with high Trust' },
    ],
    legacy: [
      { id: 'mb-l1', category: 'legacy', title: 'More Than a Record Time', description: 'Be remembered for both precision speed and heartfelt friendship.' },
    ],
    potentialChallenges: ['Heavy stamina training demands for 3000m while keeping schedules human.'],
    keyRivalNames: ['Rice Shower'],
  },
  'mr-cb': {
    career: [
      { id: "mrcb-c1", category: 'career', title: "Sweep the Classic Triple Crown", description: "Claim Satsuki Sho, Tokyo Yushun, and Kikuka Sho (1983).", targetRaceId: "kikuka-sho", targetRaceIds: ["satsuki-sho","tokyo-yushun","kikuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "mrcb-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Sweep Tokyo’s 2000m older-horse crown (1984).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "mrcb-c3", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m spring trial (1983).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "mrcb-c4", category: 'career', title: "Challenge the Japan Cup", description: "Face Symboli Rudolf & Katsuragi Ace on the 1984 global stage.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "mrcb-c5", category: 'career', title: "Challenge the Arima Kinen", description: "Run her free-spirited race in Nakayama’s 2500m winter test (3rd in 1984).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "mrcb-c6", category: 'career', title: "Kyodo News Hai Origin", description: "Begin her soaring Classic tale over Tokyo’s 1800m.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "mrcb-c7", category: 'career', title: "Contend in the Tenno Sho (Spring)", description: "Honor her carefree spirit across Kyoto’s 3200m marathon.", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "mrcb-c8", category: 'career', title: "Free-Spirited Triple Crown Legend", description: "Accumulate 6+ graded turf victories on her own terms.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'mcb-p1', category: 'personal', title: 'Wanderer’s Sky & Open Maps', description: 'Give her room to breathe instead of trapping her in rigid lectures.', progressTarget: 2 },
      { id: 'mcb-p2', category: 'personal', title: "Take the Stairs & Write One Poem", description: "Skip crowded elevators for breezy meandering walks that spark honest lines of poetry.", progressTarget: 2 },
      { id: 'mcb-p3', category: 'personal', title: 'Sit Still Long Enough for Campus Portraits', description: 'Pause beneath the cherry trees beside Katsuragi Ace so friends can capture one clear group shot.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'mcb-h1', category: 'hidden', title: 'Racing Because It’s Alive', description: 'Share a breathtaking finish where she grins wider than the cheering crowd.', conditionSummary: 'Win the Tenno Sho (Autumn) or 3+ graded races' },
    ],
    legacy: [
      { id: 'mcb-l1', category: 'legacy', title: 'The Free Wind of Tracen', description: 'Leave proof that absolute joy can conquer the Triple Crown itself.' },
    ],
    potentialChallenges: ['Dislikes micromanagement; trust her instincts while keeping fitness crisp.'],
    keyRivalNames: ['Symboli Rudolf', 'Katsuragi Ace'],
  },
  'nakayama-festa': {
    career: [
      { id: "nf-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Outduel Buena Vista to capture Hanshin’s 2200m Grand Prix (2010).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "nf-c2", category: 'career', title: "French Arc Campaign (Prix Foy & Arc)", description: "Conquer both ParisLongchamp milestones after her unforgettable 2010 runner-up double.", targetRaceId: "prix-arc-de-triomphe", targetRaceIds: ["prix-foy","prix-arc-de-triomphe"], progressTarget: 2, isMandatory: true },
      { id: "nf-c3", category: 'career', title: "Win the Tokyo Sports Hai Nisai Stakes", description: "Land her sharp 2008 juvenile G3 breakthrough.", targetRaceId: "tokyo-sports-hai-nisai-stakes", progressTarget: 1, isMandatory: false },
      { id: "nf-c4", category: 'career', title: "Win the St Lite Kinen", description: "Claim Nakayama’s 2200m autumn Classic trial (2009).", targetRaceId: "st-lite-kinen", progressTarget: 1, isMandatory: false },
      { id: "nf-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish bravely in Japan’s 2400m Classic (4th in 2009).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "nf-c6", category: 'career', title: "Challenge the Satsuki Sho", description: "Defy the odds in Nakayama’s 2000m Classic (8th in 2009).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: false },
      { id: "nf-c7", category: 'career', title: "Challenge the Japan Cup", description: "Test gritty toughness against Tokyo’s autumn stars.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "nf-c8", category: 'career', title: "Gambler’s All-or-Nothing Spirit", description: "Claim 4+ graded wins across Japan and France.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'nf-p1', category: 'personal', title: 'Honest Stakes & Smart Recovery', description: 'Respect the line between fearless courage and throwing away her health.', progressTarget: 2 },
      { id: 'nf-p2', category: 'personal', title: "Water Dorm Plants Without Fizz", description: "Reveal her gentler streak caring quietly for small plants and animals with plain cold water.", progressTarget: 2 },
      { id: 'nf-p3', category: 'personal', title: 'Leave a Spare Umbrella by the Dorm Door', description: 'Look out quietly for Gold Ship and Orfevre on stormy afternoons without making a speech about it.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nf-h1', category: 'hidden', title: 'House Doesn’t Always Win', description: 'Land a stunning upset victory keeping calm under razor-thin odds.', conditionSummary: 'Win the Takarazuka Kinen or an international race' },
    ],
    legacy: [
      { id: 'nf-l1', category: 'legacy', title: 'The Ultimate Gambler of Turf', description: 'Leave a legend told whenever an underdog goes all-in and wins.' },
    ],
    potentialChallenges: ['Thrives on tension but plays reckless when bored; stay steady and sharp.'],
    keyRivalNames: ['Orfevre', 'Gold Ship', 'Dream Journey'],
  },
  'narita-brian': {
    career: [
      { id: "nb-c1", category: 'career', title: "Sweep the Classic Triple Crown", description: "Tear apart Satsuki Sho, Tokyo Yushun, and Kikuka Sho (1994).", targetRaceId: "kikuka-sho", targetRaceIds: ["satsuki-sho","tokyo-yushun","kikuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "nb-c2", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Command the 1993 juvenile turf G1 crown.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: false },
      { id: "nb-c3", category: 'career', title: "Win the Arima Kinen", description: "Beat Hishi Amazon and older heroes in Nakayama’s 1994 finale.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "nb-c4", category: 'career', title: "Win the Spring Stakes", description: "Crush Nakayama’s 1800m Classic trial (1994).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "nb-c5", category: 'career', title: "Back-to-Back Hanshin Daishoten", description: "Relive her immortal 1996 nose duel against Mayano Top Gun (1995 & 1996).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: true },
      { id: "nb-c6", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (2nd in 1996).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "nb-c7", category: 'career', title: "Win the Kyodo News Hai", description: "Open her 1994 Triple Crown year effortlessly at Tokyo.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "nb-c8", category: 'career', title: "Shadow-Roll Monolith", description: "Secure 8+ graded wins worthy of Japan’s fiercest Triple Crown beast.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'nb-p1', category: 'personal', title: 'Silent Respect With Biwa', description: 'Accept quiet care from her sister and Trainer without snarling away rest.', progressTarget: 2 },
      { id: 'nb-p2', category: 'personal', title: "Unbothered Evening Quiet", description: "Keep calm distance from noisy crowds while sharing crisp dry respect with roommate Tanino Gimlet.", progressTarget: 2 },
      { id: 'nb-p3', category: 'personal', title: 'Eat One Extra Serving of Vegetables Calmly', description: 'Finish dinner beside Biwa Hayahide and Tanino Gimlet without sliding carrots onto anyone’s plate.', progressTarget: 3 },
      { id: 'nb-p4', category: 'personal', title: 'Walk Campus Grounds Beside Biwa Unhurriedly', description: 'Share quiet sibling companionship after sunset without talking tactics.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nb-h1', category: 'hidden', title: 'Hunger Met by an Equal', description: 'Discover a rival and partner worthy of every ounce of her fierce spirit.', conditionSummary: 'Reach high Respect & win 3+ G1/graded races' },
    ],
    legacy: [
      { id: 'nb-l1', category: 'legacy', title: 'The Shadow Roll Monster', description: 'Stand eternal among the fiercest Triple Crown legends ever known.' },
    ],
    potentialChallenges: ['Zero patience for soft excuses or controlling rules; keep guidance blunt and fearless.'],
    keyRivalNames: ['Hishi Amazon', 'Biwa Hayahide', 'Mayano Top Gun'],
  },
  'narita-taishin': {
    career: [
      { id: "nt-c1", category: 'career', title: "Win the Satsuki Sho", description: "Slice through the pack to seize Nakayama’s 2000m Classic (1993).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "nt-c2", category: 'career', title: "Win the Meguro Kinen", description: "Display decisive older-horse stamina at Tokyo (1994).", targetRaceId: "meguro-kinen", progressTarget: 1, isMandatory: false },
      { id: "nt-c3", category: 'career', title: "BNW Tokyo Yushun Clash", description: "Face Winning Ticket & Biwa Hayahide in Fuchu’s 2400m Derby (3rd in 1993).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "nt-c4", category: 'career', title: "Challenge the Kikuka Sho", description: "Show unyielding grit across Kyoto’s 3000m (returning from illness).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "nt-c5", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Make a gritty comeback push against Biwa Hayahide (2nd in 1994).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "nt-c6", category: 'career', title: "Contend in the Yayoi Sho", description: "Sharpen early Classic finish at Nakayama (2nd in 1993).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "nt-c7", category: 'career', title: "Contend in the Tenno Sho (Autumn)", description: "Unleash razor closing speed down Tokyo’s 2000m stretch.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "nt-c8", category: 'career', title: "Tiny Titan End-Closer", description: "Collect 4+ graded wins silencing every doubt about her size.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'nt-p1', category: 'personal', title: 'Cool Trust Beneath the Guard', description: 'Let her friends celebrate her without retreating into a solitary corner.', progressTarget: 2 },
      { id: 'nt-p2', category: 'personal', title: "Rhythm Game High Score Break", description: "Take space away from packed grandstands to nail crisp rhythm-game combos cleanly.", progressTarget: 2 },
      { id: 'nt-p3', category: 'personal', title: 'Walk Back With BNW After Sunset', description: 'Drop the headphones halfway home so Winning Ticket and Biwa Hayahide’s chatter keeps her company.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nt-h1', category: 'hidden', title: 'Smallest Frame, Loudest Finish', description: 'Deliver a jaw-dropping late kick when the whole crowd wrote her off.', conditionSummary: 'Win 3+ races with high Speed/Power and Trust' },
    ],
    legacy: [
      { id: 'nt-l1', category: 'legacy', title: 'Blade of Unyielding Pride', description: 'Be remembered for proving determination outgrows any expectation.' },
    ],
    potentialChallenges: ['Bristles at pity or patronizing praise; talk straight and respect her grit.'],
    keyRivalNames: ['Biwa Hayahide', 'Winning Ticket'],
  },
  'narita-top-road': {
    career: [
      { id: "ntr-c1", category: 'career', title: "Win the Kikuka Sho", description: "Edge out Admire Vega and TM Opera O in Kyoto’s 3000m Classic (1999).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "ntr-c2", category: 'career', title: "Win the Yayoi Sho", description: "Secure her 1999 Classic-trial breakthrough at Nakayama.", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "ntr-c3", category: 'career', title: "Win the Kisaragi Sho", description: "Kick off her soaring three-year-old campaign at Kyoto (1999).", targetRaceId: "kisaragi-sho", progressTarget: 1, isMandatory: false },
      { id: "ntr-c4", category: 'career', title: "Win the Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon twice (2001 & 2002).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: true },
      { id: "ntr-c5", category: 'career', title: "Win the Kyoto Daishoten", description: "Dominate Kyoto’s 2400m autumn staying prep (2002).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "ntr-c6", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Relive the heartbreaking 1999 duel against Admire Vega (2nd).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "ntr-c7", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (3rd in 2000, 2nd in 2001 & 2002).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "ntr-c8", category: 'career', title: "Challenge the Japan Cup", description: "Stand bravely beside TM Opera O & Meisho Doto.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "ntr-c9", category: 'career', title: "Earnest Captain’s Record", description: "Win 6+ graded turf fixtures carrying her whole generation’s trust.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ntr-p1', category: 'personal', title: 'Lead Her Own Story', description: 'Stop calling herself a supporting character and embrace the spotlight she earned.', progressTarget: 2 },
      { id: 'ntr-p2', category: 'personal', title: "Long Passes & Bright Flower Beds", description: "Unwind with lively soccer drills and fresh petals without worrying over crows or perfection.", progressTarget: 2 },
      { id: 'ntr-p3', category: 'personal', title: 'Organize an Unhurried Study Session for Friends', description: 'Brew citrus tea for Admire Vega and TM Opera O during calm pre-exam library evenings.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ntr-h1', category: 'hidden', title: 'Front Page Heroine', description: 'Hear her hometown cheer as she finally stands at the center of the winner’s circle.', conditionSummary: 'Win the Kikuka Sho or earn 3+ graded wins' },
    ],
    legacy: [
      { id: 'ntr-l1', category: 'legacy', title: 'Honest Heart at the Summit', description: 'Leave an inspiring story proving sincerity never stays second forever.' },
    ],
    potentialChallenges: ['Burdened by wanting to never disappoint fans; remind her it’s okay to lean on you.'],
    keyRivalNames: ['TM Opera O', 'Admire Vega'],
  },
  'neo-universe': {
    career: [
      { id: "nu-c1", category: 'career', title: "Win the Satsuki Sho & Tokyo Yushun", description: "Claim the 2003 Classic Double across Nakayama and Tokyo.", targetRaceId: "tokyo-yushun", targetRaceIds: ["satsuki-sho","tokyo-yushun"], progressTarget: 2, isMandatory: true },
      { id: "nu-c2", category: 'career', title: "Win the Kisaragi Sho", description: "Open her Classic spring at Kyoto (1800m G3, 2003).", targetRaceId: "kisaragi-sho", progressTarget: 1, isMandatory: false },
      { id: "nu-c3", category: 'career', title: "Win the Spring Stakes", description: "Dominate Nakayama’s 1800m Classic trial (2003).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "nu-c4", category: 'career', title: "Win the Osaka Hai", description: "Capture Hanshin’s 2000m spring championship (G2 in 2004).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: true },
      { id: "nu-c5", category: 'career', title: "Challenge the Kikuka Sho", description: "Chase the Triple Crown across Kyoto’s 3000m (3rd in 2003).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "nu-c6", category: 'career', title: "Challenge the Japan Cup", description: "Test international turf stars down Tokyo’s 2400m straight.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "nu-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Show cosmic composure in Nakayama’s winter finale.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "nu-c8", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Honor her late-career Kyoto 3200m test.", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "nu-c9", category: 'career', title: "Starlit Double-Crown Record", description: "Score 5+ graded turf victories linking worlds across timelines.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'nu-p1', category: 'personal', title: 'Grounded Anchors in This Timeline', description: 'Enjoy quiet everyday warmth beside her Trainer without drifting too far away.', progressTarget: 2 },
      { id: 'nu-p2', category: 'personal', title: "Split a Treat Cleanly in Half", description: "Bridge cosmic thoughts with gentle everyday warmth by sharing favorite snacks side by side.", progressTarget: 2 },
      { id: 'nu-p3', category: 'personal', title: 'Draw Constellation Maps on Sidewalk Chalk', description: 'Sketch glowing star charts beside Hishi Miracle and Still in Love under crisp twilight.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nu-h1', category: 'hidden', title: 'A Future Chosen Together', description: 'Smile peacefully knowing this timeline is her very favorite one.', conditionSummary: 'Win both Satsuki Sho & Derby or reach high Emotional Closeness' },
    ],
    legacy: [
      { id: 'nu-l1', category: 'legacy', title: 'Starlight Across Every Era', description: 'Leave a gentle, cosmic mystery cherished by everyone she raced beside.' },
    ],
    potentialChallenges: ['Speaks in dreamy cosmic metaphors; listen patiently to catch what she needs.'],
    keyRivalNames: ['Hishi Miracle', 'Still in Love'],
  },
  'nice-nature': {
    career: [
      { id: "nn-c1", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Take Kyoto’s 2200m autumn Classic trial (1991).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: true },
      { id: "nn-c2", category: 'career', title: "Win the Naruo Kinen", description: "Deliver her 1991 autumn older-horse breakthrough G2.", targetRaceId: "naruo-kinen", progressTarget: 1, isMandatory: false },
      { id: "nn-c3", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Honor her 1994 Takamatsunomiya Hai triumph (G2 2000m then; 1200m sprint G1 on the modern calendar).", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: true },
      { id: "nn-c4", category: 'career', title: "Arima Kinen Three-Peat Redemption", description: "Aim past her iconic three consecutive 3rds (1991–1993) at Nakayama.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "nn-c5", category: 'career', title: "Challenge the Mile Championship", description: "Finish boldly on Kyoto’s 1600m stage (3rd in 1992).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "nn-c6", category: 'career', title: "Contend in the Kikuka Sho", description: "Show underdog grit in Kyoto’s 3000m Classic (4th in 1991).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "nn-c7", category: 'career', title: "Contend in the Mainichi Okan", description: "Keep cheerful reliability sharp in autumn Tokyo G2s.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "nn-c8", category: 'career', title: "Bronze Collector to Gold", description: "Log 4+ graded wins proving \"supporting roles\" shine brightest.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'nn-p1', category: 'personal', title: 'Stop Selling Herself Short', description: 'Let herself dream bigger than third place during honest courtyard chats.', progressTarget: 2 },
      { id: 'nn-p2', category: 'personal', title: "Leftover Magic & Ping-Pong Laughs", description: "Turn everyday finds into tasty snacks and easy table-tennis rounds far from noisy feeds.", progressTarget: 2 },
      { id: 'nn-p3', category: 'personal', title: 'Accept a Warm Compliment Without Deflecting', description: 'Say thank you cleanly when Team Canopus and Tokai Teio praise her quiet dependability.', progressTarget: 3 },
      { id: 'nn-p4', category: 'personal', title: 'Lead Team Canopus Through One Smooth Clean-Up', description: 'Turn locker-room tidying into warm banter with Twin Turbo and Matikanetannhauser.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nn-h1', category: 'hidden', title: 'Everyone’s Favorite #1', description: 'Hear the whole shopping district erupt because she finally claimed gold.', conditionSummary: 'Win the Arima Kinen or 3+ races with high Comfort' },
    ],
    legacy: [
      { id: 'nn-l1', category: 'legacy', title: 'Beloved Heart of Team Canopus', description: 'Be cherished forever for wry warmth and relentless underdog grit.' },
    ],
    potentialChallenges: ['Deflects ambition with cynical jokes; steady sincere belief breaks through gently.'],
    keyRivalNames: ['Tokai Teio', 'Matikanetannhauser', 'Ikuno Dictus'],
  },
  'nishino-flower': {
    career: [
      { id: "nf2-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies", description: "Claim the 1991 juvenile fillies G1 crown.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "nf2-c2", category: 'career', title: "Win the Oka Sho", description: "Sweep Hanshin’s 1600m Classic in radiant fashion (1992).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: true },
      { id: "nf2-c3", category: 'career', title: "Win the Sprinters Stakes", description: "Beat older male stars across Nakayama’s 1200m G1 (1992).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "nf2-c4", category: 'career', title: "Win the Daily Hai Nisai Stakes", description: "Showcase early brilliance in the 1991 juvenile G2.", targetRaceId: "daily-hai-nisai-stakes", progressTarget: 1, isMandatory: false },
      { id: "nf2-c5", category: 'career', title: "Win the Tulip Sho / Spring Trial", description: "Honor her sparkling early 1992 sprint-mile dominance.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "nf2-c6", category: 'career', title: "Challenge the Mile Championship", description: "Test autumn mile toughness against Daitaku Helios (3rd in 1992).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "nf2-c7", category: 'career', title: "Challenge the Yasuda Kinen", description: "Show fearless heart down Tokyo’s 1600m straight.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "nf2-c8", category: 'career', title: "Prodigy’s Six-Graded Record", description: "Earn 5+ graded turf victories honoring her 3-G1 brilliance.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'nf-fl-p1', category: 'personal', title: 'Tea & Teamwork Without Rush', description: 'Keep her thoughtful Junior-Division spirit bright and well rested.', progressTarget: 2 },
      { id: 'nf-fl-p2', category: 'personal', title: "Garden Blooms & Juggling Giggles", description: "Brighten Miho-Ritto mornings tending flowers and showing off endless cheerful juggling with Mihono Bourbon.", progressTarget: 2 },
      { id: 'nf-fl-p3', category: 'personal', title: 'Pack Seasonal Bentos With Handwritten Notes', description: 'Surprise Mihono Bourbon and Seiun Sky with crisp homemade lunches tucked under pastel cloths.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nf-fl-h1', category: 'hidden', title: 'Smallest Petal, Brightest Scent', description: 'Surprise senior competitors by staying completely healthy and poised.', conditionSummary: 'Win 2+ Sprint/Mile G1s with zero injuries' },
    ],
    legacy: [
      { id: 'nf-fl-l1', category: 'legacy', title: 'Tracen’s Sweetest Prodigy', description: 'Be remembered forever for kindness paired with sparkling classic speed.' },
    ],
    potentialChallenges: ['Tries so hard to please everyone that she forgets to report tiredness; check energy proactively.'],
    keyRivalNames: ['Seiun Sky', 'Sakura Bakushin O'],
  },
  'no-reason': {
    career: [
      { id: "nr-c1", category: 'career', title: "Win the Satsuki Sho", description: "Pull off a thunderous 15th-favorite upset at Nakayama (2002).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "nr-c2", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Follow her Classic shock down Fuchu’s 2400m straight.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "nr-c3", category: 'career', title: "Kikuka Sho Gate Redemption", description: "Stay composed at the Kyoto gate and complete the 3000m Classic.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "nr-c4", category: 'career', title: "Contend in the Wakagoma / Spring Trial", description: "Build Classic grit across early 2000m tests (Wakagoma Stakes).", targetRaceId: "wakagoma-stakes", progressTarget: 1, isMandatory: false },
      { id: "nr-c5", category: 'career', title: "Contend in the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn trial (2nd in 2002).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "nr-c6", category: 'career', title: "Contend in the Nakayama Kinen", description: "Test older-horse sharpness at her lucky Nakayama venue.", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "nr-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Prove the lightning bolt can strike twice.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "nr-c8", category: 'career', title: "Defy the One-Hit Label", description: "Score 3+ graded turf victories rewriting her wild reputation.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'nr-p1', category: 'personal', title: 'Channel Bold Chaos Smartly', description: 'Focus dramatic ambition into crisp gate breaks and clean pacing.', progressTarget: 2 },
      { id: 'nr-p2', category: 'personal', title: "Tea Utensils & Classic Pages", description: "Steady sharp instincts over quiet classic reading and thoughtful tea appraisal.", progressTarget: 2 },
      { id: 'nr-p3', category: 'personal', title: 'Polish Armor Keepsakes With Quiet Patience', description: 'Set aside noisy boasts for one calm hour beside Yaeno Muteki and Symboli Rudolf.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nr-h1', category: 'hidden', title: 'Clean Break From the Gate', description: 'Stay composed at the start line and turn raw power into flawless execution.', conditionSummary: 'Win the Satsuki Sho with high Wit & Power' },
    ],
    legacy: [
      { id: 'nr-l1', category: 'legacy', title: 'Dreamer Who Needed No Excuse', description: 'Inspire bold challengers to chase impossible dreams purely for the thrill.' },
    ],
    potentialChallenges: ['Explosive enthusiasm risks messy starts; steady Wit training pays huge dividends.'],
    keyRivalNames: ['Symboli Kris S', 'Tanino Gimlet'],
  },
  'north-flight': {
    career: [
      { id: "nfl-c1", category: 'career', title: "Win the Yasuda Kinen", description: "Defeat Sakura Bakushin O to claim Tokyo’s 1600m G1 (1994).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "nfl-c2", category: 'career', title: "Win the Mile Championship", description: "Sweep Kyoto’s 1600m autumn G1 and retire Queen of the Mile (1994).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "nfl-c3", category: 'career', title: "Win the Fuchu Himba Stakes", description: "Capture Tokyo’s 1800m mares G3/G2 (1993).", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "nfl-c4", category: 'career', title: "Win the Fillies’ Revue / Hanshin Himba", description: "Honor her 1993 Hanshin Himba Tokubetsu triumph.", targetRaceId: "fillies-revue", progressTarget: 1, isMandatory: false },
      { id: "nfl-c5", category: 'career', title: "Win the Keio Hai Spring Cup / Mile Trial", description: "Sharpen flawless 1400m–1600m form across spring.", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "nfl-c6", category: 'career', title: "Challenge the Victoria Mile", description: "Bring the Queen of the Mile to Tokyo’s modern mares G1.", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "nfl-c7", category: 'career', title: "Perfect Mile Mastery", description: "Stay undefeated across 1600m fixtures and claim 5+ graded wins.", progressTarget: 5, isMandatory: false },
      { id: "nfl-c8", category: 'career', title: "Rivalry With Sakura Bakushin O", description: "Race both major sprint-mile summits at Chukyo and Tokyo.", targetRaceIds: ["yasuda-kinen","mile-championship"], progressTarget: 2, isMandatory: false },
    ],
    personal: [
      { id: 'nfl-p1', category: 'personal', title: 'Style Polished Off-Camera', description: 'Balance radiant fashion flair with quiet recovery routines after big miles.', progressTarget: 2 },
      { id: 'nfl-p2', category: 'personal', title: "Outfit Coord & Memory Match", description: "Keep bright chic style flowing with calm yoga and card-matching games—easy on foot massages.", progressTarget: 2 },
      { id: 'nfl-p3', category: 'personal', title: 'Share Styling Tips Without Overworking', description: 'Enjoy relaxed boutique browsing with Gold City and Sakura Bakushin O after weekend workouts.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'nfl-h1', category: 'hidden', title: 'Queen of the Golden Mile', description: 'Claim both the Yasuda Kinen and Mile Championship in unforgettable fashion.', conditionSummary: 'Win 2+ Mile G1s with high Speed & mood' },
    ],
    legacy: [
      { id: 'nfl-l1', category: 'legacy', title: 'Timeless Radiance of 1600m', description: 'Leave an exquisite mile record admired by fashionistas and purists alike.' },
    ],
    potentialChallenges: ['Demands crisp recovery to keep peak sharpness across spring and autumn miles.'],
    keyRivalNames: ['Sakura Bakushin O', 'Gold City'],
  },
  'oguri-cap': {
    career: [
      { id: "oc-c1", category: 'career', title: "Win the Mile Championship", description: "Deliver her legendary razor-thin 1989 Kyoto 1600m victory over Bamboo Memory.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "oc-c2", category: 'career', title: "Win the Yasuda Kinen", description: "Crush the mile record down Tokyo’s 1600m straight (1990).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "oc-c3", category: 'career', title: "Win the Mainichi Okan", description: "Capture back-to-back Tokyo 1800m thrills (1988 & 1989).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "oc-c4", category: 'career', title: "Win the All Comers", description: "Claim Nakayama’s 2200m autumn prep (1989).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "oc-c5", category: 'career', title: "Win the Arima Kinen (Miracle Finale)", description: "Sweep Nakayama’s winter G1 twice (1988 & unforgettable 1990 farewell).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "oc-c6", category: 'career', title: "Challenge the Japan Cup", description: "Push Horlicks to a world record (narrow 2nd in 1989).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "oc-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Stand tall with Tamamo Cross & Super Creek (2nd in 1988 & 1989).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "oc-c8", category: 'career', title: "Win the New Zealand Trophy", description: "Launch her iconic 1988 central JRA surge (Tokyo 1600m then; Nakayama 1600m G2 on the modern calendar).", targetRaceId: "new-zealand-trophy", progressTarget: 1, isMandatory: false },
      { id: "oc-c9", category: 'career', title: "Ashen Beast’s Ten-Graded Tour", description: "Win 8+ graded races carrying Kasamatsu’s pride to national legend.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'oc-p1', category: 'personal', title: 'Generous Cafeteria Budget', description: 'Balance legendary post-race appetites with steady recovery routines and warm company.', progressTarget: 2 },
      { id: 'oc-p2', category: 'personal', title: "Share the Table With Tamamo Cross", description: "Keep Kasamatsu warmth bright over generous dinners and tidy nail-care breaks with her rival roommate.", progressTarget: 2 },
      { id: 'oc-p3', category: 'personal', title: "Dry Land Over Deep Pools", description: "Recover gladly from grueling training blocks with hearty meals instead of extra laps in the pool.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'oc-h1', category: 'hidden', title: 'Cinderella Gray Unforgotten', description: 'Turn regional pride into a nationwide phenomenon across Dirt and Turf.', conditionSummary: 'Win the Arima Kinen or achieve 4+ career victories' },
    ],
    legacy: [
      { id: 'oc-l1', category: 'legacy', title: 'The People’s Gray Monster', description: 'Be cherished forever for uniting an entire nation behind one honest stride.' },
    ],
    potentialChallenges: ['Appetite is bottomless; keep cafeteria bills and stamina blocks balanced cleanly.'],
    keyRivalNames: ['Tamamo Cross', 'Super Creek', 'Inari One'],
  },
  'orfevre': {
    career: [
      { id: "orf-c1", category: 'career', title: "Sweep the Classic Triple Crown", description: "Conquer Satsuki Sho, Tokyo Yushun, and Kikuka Sho (2011).", targetRaceId: "kikuka-sho", targetRaceIds: ["satsuki-sho","tokyo-yushun","kikuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "orf-c2", category: 'career', title: "Win the Arima Kinen (2x)", description: "Dominate Nakayama’s 2500m winter finale (2011 & 8-length 2013 farewell).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "orf-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Claim Hanshin’s 2200m Grand Prix crown (2012).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "orf-c4", category: 'career', title: "Back-to-Back Prix Foy", description: "Rule ParisLongchamp’s premier Arc trial twice (2012 & 2013).", targetRaceId: "prix-foy", progressTarget: 1, isMandatory: false },
      { id: "orf-c5", category: 'career', title: "Prix de l’Arc de Triomphe Redemption", description: "Conquer ParisLongchamp’s 2400m after consecutive 2nds (2012 & 2013).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: true },
      { id: "orf-c6", category: 'career', title: "Win the Spring Stakes", description: "Command Nakayama’s 1800m Classic trial (2011).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: false },
      { id: "orf-c7", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn Classic trial (2011).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "orf-c8", category: 'career', title: "Win the Sankei Osaka Hai", description: "Open her final 2013 year over Hanshin’s 2000m.", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "orf-c9", category: 'career', title: "Challenge the Japan Cup", description: "Relive her titanic 2012 duel with Gentildonna (2nd).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "orf-c10", category: 'career', title: "Golden Tyrant’s Reign", description: "Accumulate 8+ graded victories across Japan and France.", progressTarget: 8, isMandatory: false },
      { id: "orf-c11", category: 'career', title: "Rally Through the Hanshin Daishoten", description: "Control her fierce stride around the bend and surge home (win or finish top-2 in the 3000m Hanshin Daishoten).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false, historicalNote: "In the 2012 Hanshin Daishoten, Orfevre drifted wildly toward the outer rail rounding the turn, lost huge ground, and still launched a ferocious late charge to finish 2nd by half a length." },
    ],
    personal: [
      { id: 'orf-p1', category: 'personal', title: 'Tame the Golden Flame', description: 'Channel volatile brilliance into disciplined international focus.', progressTarget: 2 },
      { id: 'orf-p2', category: 'personal', title: "Command Humid Days Gracefully", description: "Balance sovereign poise with rare unhurried evenings beside older sister Dream Journey.", progressTarget: 2 },
      { id: 'orf-p3', category: 'personal', title: 'Acknowledge a Humble Effort Directly', description: 'Offer genuine quiet respect to Dream Journey and Win Variation over golden evening tea.', progressTarget: 3 },
      { id: 'orf-p4', category: 'personal', title: 'Take One Walk Free From Golden Expectations', description: 'Leave regal pressure at the gate and breathe cool evening air calmly.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'orf-h1', category: 'hidden', title: 'Crown Beyond the Horizon', description: 'Stand undefeated beside her Trainer at ParisLongchamp.', conditionSummary: 'Win the Prix de l’Arc de Triomphe or reach high Respect' },
    ],
    legacy: [
      { id: 'orf-l1', category: 'legacy', title: 'The Golden Sovereign', description: 'Carve a fiercely unforgettable legend across Japan and France.' },
    ],
    potentialChallenges: ['Longchamp’s heavy turf and fierce temperament demand patient acclimation.'],
    keyRivalNames: ['Gentildonna', 'Gold Ship', 'Win Variation'],
  },
  'phalaenopsis': {
    career: [
      { id: "pha-c1", category: 'career', title: "Win the Oka Sho", description: "Bloom early across Hanshin’s 1600m Classic (1998).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: true },
      { id: "pha-c2", category: 'career', title: "Win the Shuka Sho", description: "Take Kyoto’s 2000m autumn Tiara crown (1998).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "pha-c3", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Cap her career over Kyoto’s 2200m G1 (2000).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "pha-c4", category: 'career', title: "Win the Tulip Sho", description: "Secure her early 1998 Oka Sho trial victory.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "pha-c5", category: 'career', title: "Win the Rose Stakes", description: "Command Hanshin’s autumn Classic trial (2000m in 1998; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "pha-c6", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Finish boldly across Tokyo’s 2400m Classic (3rd in 1998).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: false },
      { id: "pha-c7", category: 'career', title: "Challenge the Sapporo Kinen", description: "Show mature middle-distance strength in Hokkaido.", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: false },
      { id: "pha-c8", category: 'career', title: "Orchid’s Three-G1 Grace", description: "Earn 5+ graded turf victories honoring her radiant filly reign.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'phl-p1', category: 'personal', title: 'Quiet Peace Beyond the Battlefield', description: 'Set aside heavy armor during calm afternoons beside Samson Big and teammates.', progressTarget: 2 },
      { id: 'phl-p2', category: 'personal', title: "Hanafuda in Open Air", description: "Scout hidden neighborhood shops and enjoy crisp hanafuda rounds away from stuffy closed rooms.", progressTarget: 2 },
      { id: 'phl-p3', category: 'personal', title: 'Arrange White Orchids in the Dorm Foyer', description: 'Tend delicate blossoms quietly beside Samson Big before returning to afternoon pace work.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'phl-h1', category: 'hidden', title: 'Orchid Unbroken by Storm', description: 'Stand radiant and proud claiming Kyoto’s autumn crown.', conditionSummary: 'Win the Queen Elizabeth II Cup or reach high Guts' },
    ],
    legacy: [
      { id: 'phl-l1', category: 'legacy', title: 'Flower of the Battlefield', description: 'Be remembered for fearless grace that shattered every chain before her.' },
    ],
    potentialChallenges: ['Carries intense fighting focus; ensure real downtime cools her stride between races.'],
    keyRivalNames: ['Samson Big', 'Biwa Hayahide'],
  },
  'red-desire': {
    career: [
      { id: "rd-c1", category: 'career', title: "Win the Shuka Sho", description: "Edge out Buena Vista across Kyoto’s 2000m final Tiara leg (2009).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "rd-c2", category: 'career', title: "Win Al Maktoum Challenge (UAE)", description: "Conquer Meydan’s international stage like her 2010 Dubai triumph.", targetRaceId: "al-maktoum-challenge", progressTarget: 1, isMandatory: true },
      { id: "rd-c3", category: 'career', title: "Challenge the Dubai Sheema Classic", description: "Push global stars to the wire at Meydan’s 2410m G1.", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: false },
      { id: "rd-c4", category: 'career', title: "Challenge the Oka Sho", description: "Chase Buena Vista in Hanshin’s 1600m Classic (2nd in 2009).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: false },
      { id: "rd-c5", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Stand fierce against Buena Vista (2nd in 2009).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "rd-c6", category: 'career', title: "Challenge the Japan Cup", description: "Hold her own against older international heroes (3rd in 2009).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "rd-c7", category: 'career', title: "Challenge the Breeders’ Cup Filly & Mare Turf", description: "Test North American turf class (4th in 2010).", targetRaceId: "breeders-cup-filly-mare-turf", progressTarget: 1, isMandatory: false },
      { id: "rd-c8", category: 'career', title: "Fierce Crimson Ambition", description: "Win 4+ graded fixtures across Japan and overseas.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'rd-p1', category: 'personal', title: 'Resolve Without Rigidity', description: 'Share candid check-ins alongside Admire Groove without bearing every burden silently.', progressTarget: 2 },
      { id: 'rd-p2', category: 'personal', title: "Fresh Cookies & Grape Juice Toast", description: "Channel caring first-aid diligence into baking warm cookies and relaxing with chilled grape juice.", progressTarget: 2 },
      { id: 'rd-p3', category: 'personal', title: 'Keep a Simple Gratitude Log Beside Poems', description: 'Pair theatrical diary entries with honest thanks for Buena Vista and Admire Groove’s support.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'rd-h1', category: 'hidden', title: 'Savior’s Quiet Dawn', description: 'Turn every silver heartache against Buena Vista into a resounding triumph.', conditionSummary: 'Win the Shuka Sho with high Trust & Guts' },
    ],
    legacy: [
      { id: 'rd-l1', category: 'legacy', title: 'Scarlet Saint of Determination', description: 'Prove steadfast conviction shines brightest across every trial.' },
    ],
    potentialChallenges: ['Pushes hard after rival clashes; monitor recovery energy carefully.'],
    keyRivalNames: ['Buena Vista', 'Admire Groove'],
  },
  'rhein-kraft': {
    career: [
      { id: "rk-c1", category: 'career', title: "Win the Oka Sho", description: "Outduel Cesario down Hanshin’s 1600m Classic straight (2005).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: true },
      { id: "rk-c2", category: 'career', title: "Win the NHK Mile Cup", description: "Capture Tokyo’s 1600m three-year-old crown against colts (2005).", targetRaceId: "nhk-mile-cup", progressTarget: 1, isMandatory: true },
      { id: "rk-c3", category: 'career', title: "Win the Fantasy Stakes", description: "Take Kyoto’s 1400m juvenile fillies G3 (2004).", targetRaceId: "fantasy-stakes", progressTarget: 1, isMandatory: false },
      { id: "rk-c4", category: 'career', title: "Win the Fillies’ Revue", description: "Dominate Hanshin’s 1400m spring trial (2005).", targetRaceId: "fillies-revue", progressTarget: 1, isMandatory: false },
      { id: "rk-c5", category: 'career', title: "Challenge the Hanshin Juvenile Fillies", description: "Place brightly in the 2004 juvenile championship (3rd).", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "rk-c6", category: 'career', title: "Challenge the Shuka Sho", description: "Face Air Messiah across Kyoto’s 2000m (2nd in 2005).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "rk-c7", category: 'career', title: "Challenge the Mile Championship", description: "Stand strong against Japan’s premier milers (3rd in 2005).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "rk-c8", category: 'career', title: "Bright Smile Across Every Mile", description: "Score 5+ graded turf victories honoring her radiant sprint-mile courage.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'rk-p1', category: 'personal', title: 'Bright Letters for Tomorrow', description: 'Keep her glowing optimism grounded with regular rest and warm friendship outings.', progressTarget: 2 },
      { id: 'rk-p2', category: 'personal', title: "Handmade Crafts & Sunny Climbs", description: "Celebrate cheerful curiosity with DIY keepsakes and crisp afternoon energy—zero bugs invited.", progressTarget: 2 },
      { id: 'rk-p3', category: 'personal', title: 'Bake Ribbon Cookies for the 2005 Tiara Circle', description: 'Gather Cesario, Air Messiah, and Daring Heart around fresh afternoon pastries and bright stories.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'rk-h1', category: 'hidden', title: 'A Future Still Shining', description: 'Complete a radiant spring-to-autumn campaign healthy and smiling beside her friends.', conditionSummary: 'Win both Oka Sho & NHK Mile Cup or stay injury-free' },
    ],
    legacy: [
      { id: 'rk-l1', category: 'legacy', title: 'Sunlight of the 2005 Classics', description: 'Leave a luminous smile that warms every generation who watches her run.' },
    ],
    potentialChallenges: ['Hides fatigue behind bright cheers; double-check energy before intense mile sessions.'],
    keyRivalNames: ['Cesario', 'Air Messiah', 'Daring Heart'],
  },
  'rice-shower': {
    career: [
      { id: "rs-c1", category: 'career', title: "Win the Kikuka Sho", description: "Shatter Mihono Bourbon’s Triple Crown dream in record 3000m style (1992).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "rs-c2", category: 'career', title: "Win the Tenno Sho (Spring) (2x)", description: "Defeat Mejiro McQueen (1993) and reclaim Kyoto’s 3200m crown (1995).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "rs-c3", category: 'career', title: "Win the Nikkei Sho", description: "Prove staying toughness at Nakayama’s 2500m spring G2 (1993).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "rs-c4", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish boldly behind Mihono Bourbon (2nd in 1992).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "rs-c5", category: 'career', title: "Complete the Takarazuka Kinen Safely", description: "Cross Hanshin’s 2200m finish line healthy and cheered by all.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "rs-c6", category: 'career', title: "Contend in the Kyodo News Hai", description: "Test early Classic grit over Tokyo’s 1800m.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "rs-c7", category: 'career', title: "Contend in the Hanshin Daishoten", description: "Sharpen long-distance endurance over 3000m.", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "rs-c8", category: 'career', title: "From Heel to Beloved Hero", description: "Earn 5+ graded turf victories proving kindness wins every heart.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'rs-p1', category: 'personal', title: 'Quiet Self-Confidence', description: 'Overcome self-doubt through gentle encouragement and reliable pacing.', progressTarget: 2 },
      { id: 'rs-p2', category: 'personal', title: "Warm Bread Breakfast & Reading", description: "Start mornings gently with fresh bakery bread and quiet story hours beside Zenno Rob Roy.", progressTarget: 2 },
      { id: 'rs-p3', category: 'personal', title: "Keep Her Sketchbook Full of Smiles", description: "Draw bright little moments from every outing to chase away gloomy worries.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'rs-h1', category: 'hidden', title: 'Blue Rose Heroine', description: 'Collect victories while keeping morale steady and feeling cherished.', conditionSummary: 'Reach high Comfort & win 3 races' },
    ],
    legacy: [
      { id: 'rs-l1', category: 'legacy', title: 'A Heel Who Became a Hero', description: 'Leave a gentle legacy proving courage transforms boos into adoration.' },
    ],
    potentialChallenges: ['Needs gentle reassurance when morale dips after tough races.'],
    keyRivalNames: ['Mihono Bourbon', 'Mejiro McQueen'],
  },
  'rose-kingdom': {
    career: [
      { id: "rk2-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Close out an undefeated 2009 juvenile G1 campaign.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "rk2-c2", category: 'career', title: "Win the Japan Cup", description: "Break the family G1 curse on Tokyo’s 2400m stage (2010).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "rk2-c3", category: 'career', title: "Win the Tokyo Sports Hai Nisai Stakes", description: "Shine over Tokyo’s 1800m juvenile feature (2009).", targetRaceId: "tokyo-sports-hai-nisai-stakes", progressTarget: 1, isMandatory: false },
      { id: "rk2-c4", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Claim Hanshin’s 2400m autumn Classic trial (2010).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "rk2-c5", category: 'career', title: "Win the Kyoto Daishoten", description: "Prove mature older-horse stamina over 2400m (2011).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "rk2-c6", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Push Eishin Flash hard down Fuchu’s straight (2nd in 2010).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "rk2-c7", category: 'career', title: "Challenge the Kikuka Sho", description: "Duel Big Week across Kyoto’s 3000m (2nd in 2010).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "rk2-c8", category: 'career', title: "Rose Dynasty Heir", description: "Record 6+ graded turf victories crowning the Rose clan.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'rsk-p1', category: 'personal', title: 'Honoring the Family Crest Gently', description: 'Balance noble duty with relaxed laughs beside Victoire Pisa and Eishin Flash.', progressTarget: 2 },
      { id: 'rsk-p2', category: 'personal', title: "Gentle Tales & Refined Meals", description: "Keep calm noble etiquette effortless at quiet cafes far from sharp disinfectant smells.", progressTarget: 2 },
      { id: 'rsk-p3', category: 'personal', title: 'Try Street Takoyaki With Friends Safely', description: 'Share sizzling paper boats with Victoire Pisa and Eishin Flash outside the strict mansion menu.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'rsk-h1', category: 'hidden', title: 'A Rose Without Thorns', description: 'Claim the Japan Cup proud of her own relentless stride.', conditionSummary: 'Win the Japan Cup or earn 3+ graded wins' },
    ],
    legacy: [
      { id: 'rsk-l1', category: 'legacy', title: 'Crown of Perseverance', description: 'Leave behind a cherished legacy of dignity and hard-earned silver-to-gold grit.' },
    ],
    potentialChallenges: ['Carries lofty family expectations; celebrate progress steadily after tough finishes.'],
    keyRivalNames: ['Victoire Pisa', 'Eishin Flash'],
  },
  'royce-and-royce': {
    career: [
      { id: "rr-c1", category: 'career', title: "Challenge the Satsuki Sho", description: "Show fearless composure on the Classic opener stage.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "rr-c2", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Stand proud behind Narita Brian in Fuchu’s 2400m Derby (4th in 1994).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "rr-c3", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Collect podium bravery across Tokyo’s 2000m G1 (3rd in 1995).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "rr-c4", category: 'career', title: "Challenge the Japan Cup", description: "Push global stars down Tokyo’s 2400m straight (3rd in 1994).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "rr-c5", category: 'career', title: "Contend in the Kyodo News Hai", description: "Test sharp early three-year-old Tokyo turf speed (2nd in 1994).", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "rr-c6", category: 'career', title: "Contend in the All Comers", description: "Fight bravely in Nakayama’s 2200m autumn G2.", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "rr-c7", category: 'career', title: "Contend in the Arima Kinen", description: "Finish the season battling Japan’s legends.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "rr-c8", category: 'career', title: "Beyond the Bronze-Collector Legend", description: "Earn her elusive first 3 graded victories through pure persistence.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'rr-p1', category: 'personal', title: 'Self-Produced Victory Scrapbook', description: 'Channel flashy originality into disciplined fundamentals that hold past the curve.', progressTarget: 2 },
      { id: 'rr-p2', category: 'personal', title: "Clean Spreadsheets, Clean Mind", description: "Scratch that organizing itch with crisp mental-math drills and neatly packed gear.", progressTarget: 2 },
      { id: 'rr-p3', category: 'personal', title: 'Enjoy One Afternoon Without Brand Metrics', description: 'Kick back with Biwa Hayahide and Winning Ticket eating honey toast without charting engagement.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'rr-h1', category: 'hidden', title: 'Substance Behind the Spotlight', description: 'Turn bold bravado into an unmistakable championship performance.', conditionSummary: 'Win 3+ races with high Wit & Trust' },
    ],
    legacy: [
      { id: 'rr-l1', category: 'legacy', title: 'Unforgettable Dark-Horse Legend', description: 'Show every generation that bold self-belief turns heads at the wire.' },
    ],
    potentialChallenges: ['Gets carried away chasing flashy headlines; anchor plans in steady pacing.'],
    keyRivalNames: ['Biwa Hayahide', 'Winning Ticket', 'Narita Taishin'],
  },
  'rulership': {
    career: [
      { id: "rul-c1", category: 'career', title: "Win the Queen Elizabeth II Cup (HK)", description: "Conquer Sha Tin’s 2000m G1 in crushing style (2012).", targetRaceId: "hk-qeii-cup", progressTarget: 1, isMandatory: true },
      { id: "rul-c2", category: 'career', title: "Win the Nikkei Shinshun Hai", description: "Capture Kyoto’s 2400m winter G2 (2011).", targetRaceId: "nikkei-shinshun-hai", progressTarget: 1, isMandatory: false },
      { id: "rul-c3", category: 'career', title: "Win the American Jockey Club Cup", description: "Dominate Nakayama’s 2200m winter G2 (2012).", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: true },
      { id: "rul-c4", category: 'career', title: "Win the Naruo Kinen", description: "Launch her graded breakthrough over 1800m (2010 Hanshin edition; 2000m turf G3 on the modern calendar).", targetRaceId: "naruo-kinen", progressTarget: 1, isMandatory: false },
      { id: "rul-c5", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Master clean starts on Tokyo’s 2000m G1 (3rd in 2012).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "rul-c6", category: 'career', title: "Challenge the Japan Cup", description: "Push Gentildonna & Orfevre hard (3rd in 2012).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "rul-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Close strong at Nakayama’s 2500m winter finale (3rd in 2012).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "rul-c8", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Show late explosive fury at Hanshin (2nd in 2012).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "rul-c9", category: 'career', title: "King of Clean Starts", description: "Claim 5+ graded wins uniting Air Groove’s poise with overseas glory.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'rl-p1', category: 'personal', title: 'Composure When the Glass Cracks', description: 'Share candid strategic talks and headset-calm breaks without sulking after a minor slip.', progressTarget: 2 },
      { id: 'rl-p2', category: 'personal', title: "Calm Board Game Match", description: "Test sharp psychological instincts over a quiet tabletop board game away from buzzing crowds.", progressTarget: 2 },
      { id: 'rl-p3', category: 'personal', title: 'Smile Through a Minor Practice Hiccup', description: 'Laugh off a tripped cone beside Epiphaneia and Admire Groove instead of stewing overnight.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'rl-h1', category: 'hidden', title: 'Checkmate Beyond Fragile Pride', description: 'Bounce back stronger after a setback through mutual clarity and steady respect.', conditionSummary: 'Win the HK QEII Cup or reach strong Respect & Intellectual Connection' },
    ],
    legacy: [
      { id: 'rl-l1', category: 'legacy', title: 'Sovereign Tactician of Sha Tin', description: 'Leave a towering legacy forged from shrewd planning and genuine resilience.' },
    ],
    potentialChallenges: ['Glass-hearted pride reels after unexpected setbacks; steady reassurance gets her back on the board fast.'],
    keyRivalNames: ['Orfevre', 'Epiphaneia', 'Admire Groove'],
  },
  'sakura-bakushin-o': {
    career: [
      { id: "sbo-c1", category: 'career', title: "Back-to-Back Sprinters Stakes", description: "Obliterate Nakayama’s 1200m G1 twice (1993 & 1994).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "sbo-c2", category: 'career', title: "Win the Swan Stakes", description: "Blast clear down Kyoto’s 1400m G2 in record time (1994).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: true },
      { id: "sbo-c3", category: 'career', title: "Win the Takamatsunomiya Kinen", description: "Conquer Chukyo’s sprint jewel with pure Bakushin spirit.", targetRaceId: "takamatsunomiya-kinen", progressTarget: 1, isMandatory: false },
      { id: "sbo-c4", category: 'career', title: "Win the Keio Hai Spring Cup", description: "Command Tokyo’s 1400m spring G2 prep (complementing her 1992 1200m Crystal Cup victory).", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "sbo-c5", category: 'career', title: "Challenge the Mile Championship", description: "Duel North Flight across Kyoto’s 1600m (2nd in 1994).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "sbo-c6", category: 'career', title: "Challenge the Yasuda Kinen", description: "Match raw sprint torque against Japan’s top milers.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "sbo-c7", category: 'career', title: "Contend in the Ocean Stakes", description: "Keep short-distance class leadership sharp every spring.", targetRaceId: "ocean-stakes", progressTarget: 1, isMandatory: false },
      { id: "sbo-c8", category: 'career', title: "Unbeatable 1200m–1400m Monarch", description: "Secure 6+ sprint/mile graded wins honoring 11-for-12 below 1400m.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'sbo-p1', category: 'personal', title: 'Class Rep Duties & Smart Pacing', description: 'Help classmates enthusiastically while learning 1200m is her true kingdom.', progressTarget: 2 },
      { id: 'sbo-p2', category: 'personal', title: "Simple Plans, Full Bakushin", description: "Keep class-rep pride gleaming with clear two-step goals—and protect her prized shogi lances.", progressTarget: 2 },
      { id: 'sbo-p3', category: 'personal', title: 'Listen Twice Before Sprinting Down the Hall', description: 'Slow down long enough to hear Maruzensky and North Flight’s full sentence before charging ahead.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sbo-h1', category: 'hidden', title: '1200m Queen Unrivaled', description: 'Accept with a huge grin that mastering sprints makes her truly unbeatable.', conditionSummary: 'Win Sprinters Stakes with high Speed & Trust' },
    ],
    legacy: [
      { id: 'sbo-l1', category: 'legacy', title: 'Pure Bakushin Legend', description: 'Leave an electrifying banner of enthusiasm and record sprint speed.' },
    ],
    potentialChallenges: ['Keep her cheerfully focused on Sprint/Mile targets rather than 3200m fantasies.'],
    keyRivalNames: ['North Flight', 'Nishino Flower', 'Biko Pegasus'],
  },
  'sakura-chitose-o': {
    career: [
      { id: "sco-c1", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Outkick the field to claim Tokyo’s 2000m G1 (1995).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "sco-c2", category: 'career', title: "Win the Nakayama Kinen", description: "Secure her 1995 spring 1800m G2 breakthrough.", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: true },
      { id: "sco-c3", category: 'career', title: "Challenge the Yasuda Kinen", description: "Test brisk mile closing power down Tokyo’s 1600m stretch (3rd in 1995).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "sco-c4", category: 'career', title: "Challenge the Arima Kinen", description: "Stand brave at Nakayama’s winter finale (3rd in 1995).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "sco-c5", category: 'career', title: "Contend in the Mainichi Okan", description: "Build autumn rhythm at Tokyo’s 1800m G2.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "sco-c6", category: 'career', title: "Contend in the American Jockey Club Cup", description: "Prove durable middle-distance authority.", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: false },
      { id: "sco-c7", category: 'career', title: "Contend in the Japan Cup", description: "Represent the 1995 Champion Older Turf Star on Tokyo’s global stage.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "sco-c8", category: 'career', title: "Nine-Win Quiet Strength", description: "Claim 4+ graded turf victories upholding her proud Sakura name.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'sco-p1', category: 'personal', title: 'Food as Medicine Rituals', description: 'Share thoughtful herbal meals and calm tea discussions keeping everyone healthy.', progressTarget: 2 },
      { id: 'sco-p2', category: 'personal', title: "Light Another Calm Candle", description: "Pair gentle restorative teas with her cozy candle collection on peaceful evening breaks.", progressTarget: 2 },
      { id: 'sco-p3', category: 'personal', title: 'Brew Fresh Chamomile Tea for Tired Teammates', description: 'Set out warm herbal infusions for Bubble Gum Fellow and Sakura Laurel after autumn breezes turn cool.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sco-h1', category: 'hidden', title: 'Calm Mind, Swift Finish', description: 'Claim a major G1 title without slipping into fatigue or stress.', conditionSummary: 'Win the Tenno Sho (Autumn) with zero injuries' },
    ],
    legacy: [
      { id: 'sco-l1', category: 'legacy', title: 'The Composed Sage of Tracen', description: 'Leave proof that harmony of body and mind outperforms frantic rushing.' },
    ],
    potentialChallenges: ['Needs well-paced recovery nutrition; never rush heavy double-blocks unnecessarily.'],
    keyRivalNames: ['Sakura Laurel', 'Bubble Gum Fellow'],
  },
  'sakura-chiyono-o': {
    career: [
      { id: "sch-c1", category: 'career', title: "Win the Asahi Hai Futurity Stakes", description: "Take the 1987 juvenile turf G1 crown with honest grit.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: true },
      { id: "sch-c2", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m Classic trial (1988).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "sch-c3", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Hold off Mejiro Ardan as Showa’s final Derby winner (1988).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "sch-c4", category: 'career', title: "Challenge the Satsuki Sho", description: "Fight fiercely in Nakayama’s 2000m opener (3rd in 1988).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "sch-c5", category: 'career', title: "Challenge the Kikuka Sho", description: "Bring her earnest notebook heart to Kyoto’s 3000m Classic.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "sch-c6", category: 'career', title: "Challenge the Japan Cup", description: "Test older-horse class against international turf guests.", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "sch-c7", category: 'career', title: "Contend in the Kyodo News Hai", description: "Sharpen early Classic Tokyo composure.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "sch-c8", category: 'career', title: "Defy the Injury Early Exit", description: "Earn 4+ graded wins while staying strong past age three.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'sch-p1', category: 'personal', title: 'Training Notebooks & Cherry Blossoms', description: 'Balance diligent study with relaxing walks alongside Mejiro Ardan and Yaeno Muteki.', progressTarget: 2 },
      { id: 'sch-p2', category: 'personal', title: "Homemade Wagashi & Red Cars", description: "Craft neat Japanese sweets and enjoy crisp walks on solid ground away from motion-sick rides.", progressTarget: 2 },
      { id: 'sch-p3', category: 'personal', title: "Share Warm Advice With First-Years", description: "Pass along neat pacing tips to younger sprinters while keeping honest pride in her own steady gains.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'sch-h1', category: 'hidden', title: 'Blossoming on Derby Day', description: 'Outkick a fierce 1988 classic field with sincere unyielding heart.', conditionSummary: 'Win the Tokyo Yushun or reach high Trust & Guts' },
    ],
    legacy: [
      { id: 'sch-l1', category: 'legacy', title: 'Sincere Heart of Springtime', description: 'Inspire rookies forever with earnest sweat and honest admiration.' },
    ],
    potentialChallenges: ['Tends to overthink mistakes in her journal; steady praise builds huge momentum.'],
    keyRivalNames: ['Yaeno Muteki', 'Mejiro Ardan', 'Maruzensky'],
  },
  'sakura-laurel': {
    career: [
      { id: "sl-c1", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Storm past Narita Brian across Kyoto’s 3200m crown (1996).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "sl-c2", category: 'career', title: "Win the Arima Kinen", description: "Sweep Nakayama’s 2500m winter finale (1996).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "sl-c3", category: 'career', title: "Win the Nakayama Kimpai", description: "Launch her comeback tale in Nakayama’s New Year 2000m G3 (1995).", targetRaceId: "nakayama-kimpai", progressTarget: 1, isMandatory: false },
      { id: "sl-c4", category: 'career', title: "Win the Nakayama Kinen", description: "Return from severe fracture to win 1996’s 1800m G2.", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "sl-c5", category: 'career', title: "Win the Sankei Sho All Comers", description: "Command Nakayama’s 2200m autumn G2 (1996).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: false },
      { id: "sl-c6", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Stand fiercely in Tokyo’s 2000m showcase (3rd in 1996).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "sl-c7", category: 'career', title: "Challenge the Prix Foy & Arc", description: "Protect her legs and realize the French expedition injured her in 1997.", targetRaceId: "prix-foy", progressTarget: 1, isMandatory: true },
      { id: "sl-c8", category: 'career', title: "1996 Horse of the Year Comeback", description: "Record 6+ graded turf victories proving patience blooms gloriously.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'sl-p1', category: 'personal', title: 'Patience Through Winter', description: 'Protect fragile momentum with smart rest days until the sakura bloom.', progressTarget: 2 },
      { id: 'sl-p2', category: 'personal', title: "French Practice & Crisp Salad Bowls", description: "Prep cheerful French phrases well before departure and keep spirits light over fresh greens.", progressTarget: 2 },
      { id: 'sl-p3', category: 'personal', title: 'Share Sunny Encouragement on Rainy Days', description: 'Bring warm cocoa to Mayano Top Gun and Marvelous Sunday when grey clouds linger over practice.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sl-h1', category: 'hidden', title: 'Spring Returns After Every Snow', description: 'Claim both Tenno Sho (Spring) and Arima Kinen while staying healthy.', conditionSummary: 'Win 2+ major stayer G1s with zero injuries' },
    ],
    legacy: [
      { id: 'sl-l1', category: 'legacy', title: 'Gentle Flower of Persistence', description: 'Prove winter delays never defeat a patient, unbreakable heart.' },
    ],
    potentialChallenges: ['Never gamble injured legs for an extra drill; steady care pays legendary returns.'],
    keyRivalNames: ['Narita Brian', 'Mayano Top Gun', 'Marvelous Sunday'],
  },
  'samson-big': {
    career: [
      { id: "sb-c1", category: 'career', title: "Win the Kisaragi Sho", description: "Capture Kyoto’s 1800m winter G3 — her real-life graded triumph (1994).", targetRaceId: "kisaragi-sho", progressTarget: 1, isMandatory: true },
      { id: "sb-c2", category: 'career', title: "Challenge the Satsuki Sho", description: "Face Narita Brian across Nakayama’s 2000m Classic.", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "sb-c3", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish bravely beside Narita Brian across Fuchu’s 2400m.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "sb-c4", category: 'career', title: "Challenge the Kikuka Sho", description: "Bring small-body giant spirit to Kyoto’s 3000m Classic.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "sb-c5", category: 'career', title: "Contend in the Asahi Hai Futurity Stakes", description: "Test juvenile grit at 1600m.", targetRaceId: "asahi-hai-futurity-stakes", progressTarget: 1, isMandatory: false },
      { id: "sb-c6", category: 'career', title: "Contend in the Kyoto Shimbun Hai", description: "Run fiercely in autumn Classic preps.", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "sb-c7", category: 'career', title: "Contend in the Fukushima Kinen", description: "Keep cheerful middle-distance spirit blazing.", targetRaceId: "fukushima-kinen", progressTarget: 1, isMandatory: false },
      { id: "sb-c8", category: 'career', title: "Big Heart in a Compact Frame", description: "Claim 3+ graded wins proving courage never measures height.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'sb-p1', category: 'personal', title: 'Big Dreams, Steady Steps', description: 'Channel huge heart into sustainable energy habits alongside Haru Urara.', progressTarget: 2 },
      { id: 'sb-p2', category: 'personal', title: "Small Steps, Proud Heart", description: "Keep cheerful underdog fire glowing across steady outings without measuring worth by height.", progressTarget: 2 },
      { id: 'sb-p3', category: 'personal', title: 'Celebrate Small Personal Bests Loudly', description: 'Treat Phalaenopsis and Haru Urara to croquettes after shaving tenths off weekly splits.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sb-h1', category: 'hidden', title: 'Little Giant’s Roar', description: 'Pull off a cheering upset against taller favorites with pure guts.', conditionSummary: 'Win 3+ races with high Guts & Trust' },
    ],
    legacy: [
      { id: 'sb-l1', category: 'legacy', title: 'Heart Bigger Than Any Stadium', description: 'Inspire every underdog to step into the biggest gate smiling.' },
    ],
    potentialChallenges: ['Small frame tires fast in high-power drills; alternate recovery days thoughtfully.'],
    keyRivalNames: ['Phalaenopsis', 'Narita Brian'],
  },
  'satono-crown': {
    career: [
      { id: "sc-c1", category: 'career', title: "Win the Hong Kong Vase", description: "Topple Highland Reel at Sha Tin’s 2400m G1 (2016).", targetRaceId: "hk-vase", progressTarget: 1, isMandatory: true },
      { id: "sc-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Surge past Kitasan Black at Hanshin’s 2200m Grand Prix (2017).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "sc-c3", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m Classic trial (2015).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "sc-c4", category: 'career', title: "Win the Tokyo Sports Hai Nisai Stakes", description: "Land her sharp 2014 juvenile G3 triumph.", targetRaceId: "tokyo-sports-hai-nisai-stakes", progressTarget: 1, isMandatory: false },
      { id: "sc-c5", category: 'career', title: "Win the Kyoto Kinen", description: "Show supreme soft-ground 2200m mastery (2016 & 2017).", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "sc-c6", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish fiercely behind Duramente (3rd in 2015).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "sc-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Clash with Kitasan Black through Tokyo’s dramatic rain (2nd in 2017).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "sc-c8", category: 'career', title: "Shatter the Rain & Rivalries", description: "Claim 6+ graded victories across Japan and Hong Kong.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'sc-p1', category: 'personal', title: 'Big-Sister Poise & Magic Tricks', description: 'Guide Satono Diamond warmly while carving out calm breathing room for herself.', progressTarget: 2 },
      { id: 'sc-p2', category: 'personal', title: "Test Fresh Rain Boots on Damp Trails", description: "Turn drizzly afternoons into bright moments pacing steadily beside Satono Diamond.", progressTarget: 2 },
      { id: 'sc-p3', category: 'personal', title: 'Teach a Card Sleight Without Any Tell', description: 'Perform crisp close-up tricks for Satono Diamond and Duramente over afternoon tea.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sc-h1', category: 'hidden', title: 'Crown Pulled From the Hat', description: 'Claim a breathtaking G1 upset when heavy turf turns fierce.', conditionSummary: 'Win the Takarazuka Kinen or reach high Respect' },
    ],
    legacy: [
      { id: 'sc-l1', category: 'legacy', title: 'Magician of the Satono Banner', description: 'Leave proof that sharp preparation creates magic when it matters most.' },
    ],
    potentialChallenges: ['Quietly bears pressure for the Satono family; celebrate her individual flair.'],
    keyRivalNames: ['Kitasan Black', 'Duramente', 'Satono Diamond'],
  },
  'satono-diamond': {
    career: [
      { id: "sd-c1", category: 'career', title: "Win the Kikuka Sho", description: "Break the Satono jinx across Kyoto’s 3000m Classic (2016).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "sd-c2", category: 'career', title: "Win the Arima Kinen", description: "Topple Kitasan Black in Nakayama’s 2500m winter thriller (2016).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "sd-c3", category: 'career', title: "Win the Kisaragi Sho", description: "Shine over Kyoto’s 1800m winter G3 (2016).", targetRaceId: "kisaragi-sho", progressTarget: 1, isMandatory: false },
      { id: "sd-c4", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn Classic trial (2016).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "sd-c5", category: 'career', title: "Win the Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon (2017).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "sd-c6", category: 'career', title: "Win the Kyoto Daishoten", description: "Deliver a triumphant 2018 comeback over 2400m.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "sd-c7", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Relive the heartbreaking 8cm battle against Makahiki (2nd in 2016).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "sd-c8", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Journey to France for the 2400m world dream (contested 2017).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "sd-c9", category: 'career', title: "Diamond Cut to Perfection", description: "Score 7+ graded turf wins uniting elegance and power.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'sd-p1', category: 'personal', title: 'Curiosity Beyond the Estate', description: 'Enjoy playful campus discoveries while keeping her eyes fixed on G1 gold.', progressTarget: 2 },
      { id: 'sd-p2', category: 'personal', title: "Claw Machines & Jukebox Tunes", description: "Step outside crowded estate galas to enjoy bright arcade wins with Kitasan Black.", progressTarget: 2 },
      { id: 'sd-p3', category: 'personal', title: 'Discover a New Arcade Game With Kitasan', description: 'Enjoy harmless arcade tokens with Kitasan Black away from strict estate etiquette schedules.', progressTarget: 3 },
      { id: 'sd-p4', category: 'personal', title: 'Save Pressed Four-Leaf Clovers With Kitasan', description: 'Turn campus lawn walks into shared good-luck keepsakes across seasons.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sd-h1', category: 'hidden', title: 'Diamond Uncut by Any Jinx', description: 'Shatter every superstition with clean victories in Kikuka Sho & Arima Kinen.', conditionSummary: 'Win 2+ Long/Medium G1s with high Trust' },
    ],
    legacy: [
      { id: 'sd-l1', category: 'legacy', title: 'Hardest Will on the Turf', description: 'Leave an unbreakable shine across the history of the Satono banner.' },
    ],
    potentialChallenges: ['Refuses to let jinxes scare her, yet pushes quietly hard to prove herself.'],
    keyRivalNames: ['Kitasan Black', 'Mejiro McQueen', 'Satono Crown'],
  },
  'seeking-the-pearl': {
    career: [
      { id: "stp-c1", category: 'career', title: "Win the NHK Mile Cup", description: "Capture Tokyo’s 1600m three-year-old crown (1997).", targetRaceId: "nhk-mile-cup", progressTarget: 1, isMandatory: true },
      { id: "stp-c2", category: 'career', title: "Win the Prix Maurice de Gheest (France)", description: "Make history at Deauville as Japan’s first overseas G1 winner (1998).", targetRaceId: "prix-maurice-de-gheest", progressTarget: 1, isMandatory: true },
      { id: "stp-c3", category: 'career', title: "Win the New Zealand Trophy", description: "Claim the spring 3yo G2 prep (1400m Tokyo in 1997; 1600m Nakayama on the modern calendar).", targetRaceId: "new-zealand-trophy", progressTarget: 1, isMandatory: false },
      { id: "stp-c4", category: 'career', title: "Win the Daily Hai Nisai Stakes", description: "Take her juvenile G2 triumph (1996).", targetRaceId: "daily-hai-nisai-stakes", progressTarget: 1, isMandatory: false },
      { id: "stp-c5", category: 'career', title: "Win the Silk Road Stakes", description: "Show explosive winter 1200m speed at Kyoto (1998).", targetRaceId: "silk-road-stakes", progressTarget: 1, isMandatory: false },
      { id: "stp-c6", category: 'career', title: "Win the Flower Cup & Shinzan Kinen", description: "Run through her versatile 1997 graded spree.", targetRaceIds: ["shinzan-kinen","flower-cup"], progressTarget: 2, isMandatory: false },
      { id: "stp-c7", category: 'career', title: "Challenge the Prix Jacques le Marois", description: "Keep flying high down Deauville’s straight mile.", targetRaceId: "prix-jacques-le-marois", progressTarget: 1, isMandatory: false },
      { id: "stp-c8", category: 'career', title: "World-Class Trailblazer", description: "Record 6+ graded victories across Japan and France.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'stp-p1', category: 'personal', title: 'Boldness Without Borders', description: 'Approach new tracks and international crowds with sparkling confidence.', progressTarget: 2 },
      { id: 'stp-p2', category: 'personal', title: "Pantomime Without Holding Back", description: "Channel fearless showmanship into lively pantomime games and expressive sunny strolls.", progressTarget: 2 },
      { id: 'stp-p3', category: 'personal', title: 'Give Honest Praise to Emerging Sprinters', description: 'Cheer loudly for Shinko Windy and Taiki Shuttle while flaunting bright sunlit fashion.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'stp-h1', category: 'hidden', title: 'Trailblazer of Deauville', description: 'Claim Japan’s iconic European straight-course breakthrough.', conditionSummary: 'Win Prix Maurice de Gheest' },
    ],
    legacy: [
      { id: 'stp-l1', category: 'legacy', title: 'First Jewel in France', description: 'Open the gates of European Group 1 glory for generations to follow.' },
    ],
    potentialChallenges: ['Adapting explosive turf speed to Europe’s undulating straight courses.'],
    keyRivalNames: ['Taiki Shuttle', 'El Condor Pasa'],
  },
  'seiun-sky': {
    career: [
      { id: "ss-c1", category: 'career', title: "Win the Satsuki Sho", description: "Pull off a clever front-running theft at Nakayama (1998).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "ss-c2", category: 'career', title: "Win the Kikuka Sho", description: "Set a 3000m world record running away at Kyoto (1998).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "ss-c3", category: 'career', title: "Win the Kyoto Daishoten", description: "Outsmart the field over 2400m (1998).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "ss-c4", category: 'career', title: "Win the Nikkei Sho", description: "Keep slick pacing control at Nakayama’s 2500m (1999).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "ss-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (3rd in 1999).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "ss-c6", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Match wits with Special Week at Fuchu.", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "ss-c7", category: 'career', title: "Contend in the Yayoi Sho", description: "Test spring Classic tactics (2nd in 1998).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "ss-c8", category: 'career', title: "Lazy Genius Trickster", description: "Claim 5+ graded wins using brains, patience, and pace craft.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'ss-p1', category: 'personal', title: 'Fishing Rods & Quiet Schemes', description: 'Balance lazy-looking riverbank naps with razor-sharp race-day tactics.', progressTarget: 2 },
      { id: 'ss-p2', category: 'personal', title: "Cool Down Spicy Meals With a Nap", description: "Keep mischievous energy breezy over mild lunches and wide open riverbank fishing spots.", progressTarget: 2 },
      { id: 'ss-p3', category: 'personal', title: "Sketch Clever Pacing Traps With Chalk", description: "Map sly corner-acceleration lines on the clubhouse board before disappearing for a peaceful afternoon.", progressTarget: 3 },
      { id: 'ss-p4', category: 'personal', title: 'Nap in Sunbeams Without Sleeping Through Check-Ins', description: 'Find the sweetest afternoon shade spot while still meeting Nishino Flower on time.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ss-h1', category: 'hidden', title: 'Cloud Nobody Could Catch', description: 'Deliver a spotless double escape across Satsuki Sho and Kikuka Sho.', conditionSummary: 'Win 2+ G1s with high Wit & Front speed' },
    ],
    legacy: [
      { id: 'ss-l1', category: 'legacy', title: 'Trickster Genius of 1998', description: 'Prove cleverness and daring beats raw brute strength on any day.' },
    ],
    potentialChallenges: ['Plays aloof to dodge boring drills; frame workouts as games of wit.'],
    keyRivalNames: ['Special Week', 'King Halo', 'Grass Wonder'],
  },
  'shinko-windy': {
    career: [
      { id: "sw-c1", category: 'career', title: "Win the February Stakes", description: "Capture the historic first-ever JRA Dirt G1 (1997).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "sw-c2", category: 'career', title: "Win the Unicorn Stakes", description: "Dominate the inaugural 1996 three-year-old dirt G3.", targetRaceId: "unicorn-stakes", progressTarget: 1, isMandatory: true },
      { id: "sw-c3", category: 'career', title: "Win the Heian Stakes", description: "Claim Kyoto’s 1800m winter dirt G3 (1997).", targetRaceId: "heian-stakes", progressTarget: 1, isMandatory: false },
      { id: "sw-c4", category: 'career', title: "Contend in the Negishi Stakes", description: "Flash fierce Tokyo 1400m dirt speed.", targetRaceId: "negishi-stakes", progressTarget: 1, isMandatory: false },
      { id: "sw-c5", category: 'career', title: "Contend in the Procyon Stakes", description: "Keep mischievous sand momentum roaring.", targetRaceId: "procyon-stakes", progressTarget: 1, isMandatory: false },
      { id: "sw-c6", category: 'career', title: "Contend in the Musashino Stakes", description: "Battle older dirt stars over Tokyo’s 1600m.", targetRaceId: "musashino-stakes", progressTarget: 1, isMandatory: false },
      { id: "sw-c7", category: 'career', title: "Challenge the Champions Cup", description: "Bring her wild bite-first grin to Japan’s 1800m autumn dirt G1.", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: false },
      { id: "sw-c8", category: 'career', title: "Pioneer of JRA Dirt G1s", description: "Secure 4+ dirt victories without getting suspended for biting.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'sw-p1', category: 'personal', title: 'No Biting During Paddock Check', description: 'Channel mischievous energy into clean competitive fire and friendly laughs.', progressTarget: 2 },
      { id: 'sw-p2', category: 'personal', title: "Playful Pranks, Gentle Bedtime", description: "Burn off rooftop-climbing energy cleanly during the day so nights stay cozy and restful.", progressTarget: 2 },
      { id: 'sw-p3', category: 'personal', title: 'Say Sorry Cleanly After Pranks Go Sideways', description: 'Return borrowed gym gear promptly and earn genuine headpats from Seeking the Pearl.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sw-h1', category: 'hidden', title: 'Surprisingly Dependable Partner', description: 'Earn genuine admiration when she stops pranking long enough to win big.', conditionSummary: 'Win the February Stakes with steady Trust' },
    ],
    legacy: [
      { id: 'sw-l1', category: 'legacy', title: 'Feisty Hurricane of the Dirt', description: 'Be remembered for unforgettable laughs and blazing 1600m grit.' },
    ],
    potentialChallenges: ['Loves getting reactions with pranks; stay firm, amused, and consistent.'],
    keyRivalNames: ['Smart Falcon', 'Agnes Digital'],
  },
  'silence-suzuka': {
    career: [
      { id: "ssz-c1", category: 'career', title: "Win the Takarazuka Kinen", description: "Lead every magical stride in Hanshin’s 2200m Grand Prix (1998).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "ssz-c2", category: 'career', title: "Win the Mainichi Okan", description: "Outrun El Condor Pasa and Grass Wonder across Tokyo’s 1800m (1998).", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: true },
      { id: "ssz-c3", category: 'career', title: "Win the Nakayama Kinen", description: "Command Nakayama’s 1800m spring G2 (1998).", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "ssz-c4", category: 'career', title: "Win the Kinko Sho", description: "Echo her unforgettable 11-length 1998 Chukyo 2000m G2 front-running rout.", targetRaceId: "kinko-sho", progressTarget: 1, isMandatory: false },
      { id: "ssz-c5", category: 'career', title: "Win the Hong Kong / Overseas Sprint-Mile", description: "Recall her bold 1997 Hong Kong journey at Sha Tin.", targetRaceId: "hk-cup", progressTarget: 1, isMandatory: false },
      { id: "ssz-c6", category: 'career', title: "Tenno Sho (Autumn) Miracle Finish", description: "Glide past the 4th corner in front and cross Tokyo’s 2000m wire untouched.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "ssz-c7", category: 'career', title: "Challenge the Yasuda Kinen", description: "Sprint solo down Tokyo’s broad 1600m straight.", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: false },
      { id: "ssz-c8", category: 'career', title: "Unreachable View in Front", description: "Win 6+ graded turf fixtures defending pure front-running beauty.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'sz-p1', category: 'personal', title: 'Shared Views Past the Rail', description: 'Enjoy quiet wind-swept walks beside Special Week and her Trainer.', progressTarget: 2 },
      { id: 'sz-p2', category: 'personal', title: "Pen-Spinning Calm Between Laps", description: "Enjoy quiet shaded corners away from dense crowds alongside supportive roommate Special Week.", progressTarget: 2 },
      { id: 'sz-p3', category: 'personal', title: "Breathe Easy Past the Morning Breeze", description: "Savor serene morning air and steady distance focus without forcing loud spotlights.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'sz-h1', category: 'hidden', title: 'Beyond the Sound Barrier', description: 'Claim an unblemished front-running triumph keeping her completely safe and strong.', conditionSummary: 'Win Tenno Sho (Autumn) with zero injuries' },
    ],
    legacy: [
      { id: 'sz-l1', category: 'legacy', title: 'Eternal Otherworldly Front-Runner', description: 'Leave an unforgettable emerald blur shining forever at the very front.' },
    ],
    potentialChallenges: ['Always guard leg safety aggressively during high-speed autumn stretches.'],
    keyRivalNames: ['Special Week', 'Air Groove', 'Taiki Shuttle'],
  },
  'sirius-symboli': {
    career: [
      { id: "srs-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Seize Fuchu’s 2400m Classic with rebellious flair (1985).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "srs-c2", category: 'career', title: "Challenge the Prix Ganay (France)", description: "Relive her pioneering 1986 French G1 voyage.", targetRaceId: "prix-ganay", progressTarget: 1, isMandatory: false },
      { id: "srs-c3", category: 'career', title: "Challenge the Prix Foy (France)", description: "Stand fiercely at ParisLongchamp (3rd in 1986).", targetRaceId: "prix-foy", progressTarget: 1, isMandatory: false },
      { id: "srs-c4", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Run boldly in Europe’s crown jewel (1986).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: true },
      { id: "srs-c5", category: 'career', title: "Grosser Preis von Baden Challenge", description: "Honor her European touring grit on German 2400m turf.", targetRaceId: "grosser-preis-von-baden", progressTarget: 1, isMandatory: false },
      { id: "srs-c6", category: 'career', title: "Challenge the Arima Kinen", description: "Return home to Nakayama’s winter showdown.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "srs-c7", category: 'career', title: "Challenge the Mainichi Okan", description: "Prove rebellious speed sharpens over 1800m.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "srs-c8", category: 'career', title: "Lone Star Across Continents", description: "Earn 3+ graded wins proving her trailblazing pride across Japan & Europe.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'ssy-p1', category: 'personal', title: 'Honest Ambition Beneath Swagger', description: 'Show the loyalty hiding behind her teasing Lone-Star exterior.', progressTarget: 2 },
      { id: 'ssy-p2', category: 'personal', title: "Open Skies Over Small Talk", description: "Cut past empty flattery with honest grit, brisk outdoor walks, and sky-high pilot daydreams.", progressTarget: 2 },
      { id: 'ssy-p3', category: 'personal', title: 'Walk Back Through Academy Gates Before Sunset', description: 'Drop by the trackside bench beside Symboli Rudolf and Nakayama Festa for an honest check-in.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ssy-h1', category: 'hidden', title: 'Brightest Star Without a Crown', description: 'Earn respect across Japan and beyond on her own defiant terms.', conditionSummary: 'Win the Tokyo Yushun or reach high Respect & Trust' },
    ],
    legacy: [
      { id: 'ssy-l1', category: 'legacy', title: 'Rebel Star of the Symbolis', description: 'Leave proof that chasing the widest sky beats playing it safe.' },
    ],
    potentialChallenges: ['Rebels against stuffy lectures; match her bluntness with steady confidence.'],
    keyRivalNames: ['Symboli Rudolf', 'Mr. C.B.', 'Nakayama Festa'],
  },
  'smart-falcon': {
    career: [
      { id: "sf-c1", category: 'career', title: "Win the JBC Classic (Back-to-Back)", description: "Lead Japan’s premier 2000m JpnI dirt championship twice (2010 & 2011).", targetRaceId: "jbc-classic", progressTarget: 1, isMandatory: true },
      { id: "sf-c2", category: 'career', title: "Win the Tokyo Daishoten (Back-to-Back)", description: "Rule Oi’s December 29 international dirt G1 finale (2010 & 2011).", targetRaceId: "tokyo-daishoten", progressTarget: 1, isMandatory: true },
      { id: "sf-c3", category: 'career', title: "Win the Teio Sho", description: "Capture Oi’s 2000m mid-year JpnI dirt showdown (2011).", targetRaceId: "teio-sho", progressTarget: 1, isMandatory: false },
      { id: "sf-c4", category: 'career', title: "Win the Kawasaki Kinen", description: "Deliver a dazzling wire-to-wire triumph at Kawasaki (2012, JpnI).", targetRaceId: "kawasaki-kinen", progressTarget: 1, isMandatory: false },
      { id: "sf-c5", category: 'career', title: "Win the Nippon TV Hai", description: "Command Funabashi’s 1800m autumn JpnII dirt test (2011).", targetRaceId: "nippon-tv-hai", progressTarget: 1, isMandatory: false },
      { id: "sf-c6", category: 'career', title: "Challenge the Dubai World Cup", description: "Shine like a sand idol on Meydan’s global dirt stage (contested 2012).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: true },
      { id: "sf-c7", category: 'career', title: "Nineteen-Graded Sand Idol", description: "Score 7+ dirt victories honoring her phenomenal 23-win career.", progressTarget: 7, isMandatory: false },
    ],
    personal: [
      { id: 'sf-p1', category: 'personal', title: 'Live Prep & Real Rest', description: 'Balance idol choreography and fan letters with genuine leg recovery.', progressTarget: 2 },
      { id: 'sf-p2', category: 'personal', title: "Hand-Drawn Idol Signs", description: "Pour warm fan-first devotion into bright handmade posters while sneaking in smart rest breaks.", progressTarget: 2 },
      { id: 'sf-p3', category: 'personal', title: 'Rest Her Voice After Fan-Club Rehearsals', description: 'Sip warm honey lemon beside Eishin Flash and Curren Chan instead of practicing encore chants past midnight.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sf-h1', category: 'hidden', title: 'Sold-Out Sand Stage', description: 'Win the crowd over proving Dirt Umadols pack unstoppable championship speed.', conditionSummary: 'Win 3+ dirt races with peak mood' },
    ],
    legacy: [
      { id: 'sf-l1', category: 'legacy', title: 'Top Umadol of the Dirt', description: 'Be loved forever for sparkling smiles matched by relentless front speed.' },
    ],
    potentialChallenges: ['Overbooks concerts and fan meets; protect sleep before major dirt G1s.'],
    keyRivalNames: ['Copano Rickey', 'Espoir City', 'Eishin Flash'],
  },
  'sounds-of-earth': {
    career: [
      { id: "soe-c1", category: 'career', title: "Challenge the Kikuka Sho", description: "Duel Toho Jackal across Kyoto’s 3000m Classic (2nd in 2014).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "soe-c2", category: 'career', title: "Challenge the Arima Kinen", description: "Push Gold Actor to the wire at Nakayama (2nd in 2015).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "soe-c3", category: 'career', title: "Challenge the Japan Cup", description: "Play fierce accompaniment behind Kitasan Black (2nd in 2016).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "soe-c4", category: 'career', title: "Challenge the Kobe Shimbun Hai", description: "Take strong autumn Classic form into Hanshin (2nd in 2014).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "soe-c5", category: 'career', title: "Challenge the Kyoto Shimbun Hai", description: "Show musical early promise (2nd in 2014).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "soe-c6", category: 'career', title: "Challenge the Nikkei Sho", description: "Keep consistent 2500m harmony (2nd in 2016).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "soe-c7", category: 'career', title: "Challenge the Kyoto Daishoten", description: "Stay razor-sharp in autumn staying preps.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "soe-c8", category: 'career', title: "Crescendo Past Two Wins", description: "Claim 3+ graded wins breaking her famous \"strongest 2-win horse\" curse.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'soe-p1', category: 'personal', title: 'Duet Rehearsals After Dusk', description: 'Share expressive musical enthusiasm keeping practice vibrant and inspired.', progressTarget: 2 },
      { id: 'soe-p2', category: 'personal', title: "Polish Silverware & Spin the Globe", description: "Find fresh melodic inspiration over quiet dusk notes—skipping wasabi completely.", progressTarget: 2 },
      { id: 'soe-p3', category: 'personal', title: 'Play an Unplugged Cello Lullaby for Friends', description: 'Fill the twilight courtyard with warm melodies while Maurice and Kitasan Black unwind nearby.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'soe-h1', category: 'hidden', title: 'Standing Ovation at Last', description: 'Finally step to the top podium after pouring soul into every race.', conditionSummary: 'Win the Arima Kinen or Kikuka Sho' },
    ],
    legacy: [
      { id: 'soe-l1', category: 'legacy', title: 'Maestro of the Silver Strings', description: 'Be remembered for magnificent duels that elevated every champion she faced.' },
    ],
    potentialChallenges: ['Emotional highs and lows swing hard after tight losses; keep tempo balanced.'],
    keyRivalNames: ['Duramente', 'Kitasan Black'],
  },
  'special-week': {
    career: [
      { id: "swk-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Deliver Japan’s #1 promise down Fuchu’s 2400m straight (1998).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "swk-c2", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Conquer Kyoto’s 3200m marathon (1999).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "swk-c3", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Outkick Stay Gold in Tokyo’s 2000m record run (1999).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "swk-c4", category: 'career', title: "Win the Japan Cup", description: "Defeat Montjeu to claim global pride at Tokyo (1999).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "swk-c5", category: 'career', title: "Win the Kisaragi Sho", description: "Kick off her 1998 Classic year at Kyoto (1800m G3).", targetRaceId: "kisaragi-sho", progressTarget: 1, isMandatory: false },
      { id: "swk-c6", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Claim autumn Classic prep momentum (1998).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "swk-c7", category: 'career', title: "Win the American Jockey Club Cup", description: "Open her glorious 1999 older-horse season (2200m G2).", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: false },
      { id: "swk-c8", category: 'career', title: "Win the Hanshin Daishoten", description: "Dominate Hanshin’s 3000m spring marathon (1999).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "swk-c9", category: 'career', title: "Challenge the Arima Kinen", description: "Relive the legendary 4cm finale against Grass Wonder (2nd in 1999).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "swk-c10", category: 'career', title: "Supreme General of Japan", description: "Accumulate 8+ graded turf victories upholding her timeless legacy.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'spw-p1', category: 'personal', title: 'Letters Home & Shared Meals', description: 'Keep her big country heart warm beside Suzuka and the Golden Generation.', progressTarget: 2 },
      { id: 'spw-p2', category: 'personal', title: "Master the Train Pass & Milk Tasting", description: "Turn crisp food-report notes into joyful outings beside roommate Silence Suzuka.", progressTarget: 2 },
      { id: 'spw-p3', category: 'personal', title: "Send Another Proud Postcard Home", description: "Keep Hokkaido roots bright by sharing honest victories and favorite meals with family.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'spw-h1', category: 'hidden', title: 'Japan’s Unmistakable #1', description: 'Rise from nervous rookie to the unmistakable #1 Umamusume in Japan.', conditionSummary: 'Win both Tokyo Yushun and Japan Cup' },
    ],
    legacy: [
      { id: 'spw-l1', category: 'legacy', title: 'Pure-Hearted Champion of 1998', description: 'Leave an inspiring beacon shining brightly for every girl from the countryside.' },
    ],
    potentialChallenges: ['Eats generously when cheering up; balance big dinners with sharp conditioning.'],
    keyRivalNames: ['Silence Suzuka', 'Grass Wonder', 'El Condor Pasa'],
  },
  'stay-gold': {
    career: [
      { id: "sg-c1", category: 'career', title: "Win the Dubai Sheema Classic", description: "Claim Japan’s historic first Dubai World Cup night victory (2001).", targetRaceId: "dubai-sheema-classic", progressTarget: 1, isMandatory: true },
      { id: "sg-c2", category: 'career', title: "Win the Hong Kong Vase", description: "Retire on top with a miraculous Sha Tin 2400m G1 sweep (2001).", targetRaceId: "hk-vase", progressTarget: 1, isMandatory: true },
      { id: "sg-c3", category: 'career', title: "Win the Meguro Kinen", description: "Break her 28-race winless streak in Tokyo’s 2500m G2 (2000).", targetRaceId: "meguro-kinen", progressTarget: 1, isMandatory: false },
      { id: "sg-c4", category: 'career', title: "Win the Nikkei Shinshun Hai", description: "Carry momentum into her golden 2001 farewell tour.", targetRaceId: "nikkei-shinshun-hai", progressTarget: 1, isMandatory: false },
      { id: "sg-c5", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Push Special Week to the limit (2nd in 1999).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "sg-c6", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Fight fiercely in Hanshin’s summer Grand Prix.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "sg-c7", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (2nd in 1998).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "sg-c8", category: 'career', title: "Complete the Kyoto Daishoten Cleanly", description: "Finish Kyoto’s 2400m prep smoothly without crossing lanes.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "sg-c9", category: 'career', title: "Golden Journey Across the Sea", description: "Log 4+ graded victories across Japan, UAE, and Hong Kong.", targetRaceIds: ["dubai-sheema-classic","hk-vase","meguro-kinen"], progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'sg-p1', category: 'personal', title: 'Wanderer’s Heart', description: 'Balance restless curiosity across tracks with dependable recovery habits.', progressTarget: 2 },
      { id: 'sg-p2', category: 'personal', title: "Collect Another Bear Souvenir", description: "Follow restless wanderer instincts to quirky little keepsakes—and behave during checkups.", progressTarget: 2 },
      { id: 'sg-p3', category: 'personal', title: 'Send Home One Postcard From Every Trip', description: 'Mail cheerful roadside snapshots back to Gold Ship and Dream Journey from train stops afar.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sg-h1', category: 'hidden', title: 'Golden Finish Overseas', description: 'Turn every near-miss into a triumphant finale across the sea.', conditionSummary: 'Win the Hong Kong Vase' },
    ],
    legacy: [
      { id: 'sg-l1', category: 'legacy', title: 'A Traveler Remembered Forever', description: 'Leave an adventurous legacy echoed by bold challengers like Orfevre and Gold Ship.' },
    ],
    potentialChallenges: ['Prefers staying sharp without overtraining before international flights.'],
    keyRivalNames: ['Orfevre', 'Gold Ship', 'Dream Journey'],
  },
  'still-in-love': {
    career: [
      { id: "sil-c1", category: 'career', title: "Sweep the Fillies’ Triple Tiara", description: "Claim Oka Sho, Yushun Himba, and Shuka Sho in unforgettable 2003 devotion.", targetRaceId: "shuka-sho", targetRaceIds: ["oka-sho","yushun-himba","shuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "sil-c2", category: 'career', title: "Challenge the Queen Elizabeth II Cup", description: "Duel Admire Groove in Kyoto’s 2200m autumn mares G1 (2nd in 2003).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "sil-c3", category: 'career', title: "Challenge the Tulip Sho", description: "Set her Classic spring alight over Hanshin’s 1600m trial (2nd in 2003).", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "sil-c4", category: 'career', title: "Contend in the Rose Stakes", description: "Face Admire Groove across Hanshin’s autumn trial (2000m in 2003; 1800m on the modern calendar).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "sil-c5", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Show fearless composure battling older male champions.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "sil-c6", category: 'career', title: "Challenge the Fuchu Himba Stakes", description: "Stay calm and steady across Tokyo’s autumn mares test.", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "sil-c7", category: 'career', title: "Challenge the Victoria Mile", description: "Display delicate yet devastating mile speed at Tokyo.", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "sil-c8", category: 'career', title: "Second Triple Tiara Queen", description: "Win 4+ graded turf fixtures uniting fierce instinct with mutual trust.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'sil-p1', category: 'personal', title: 'Steady Voice in the Quiet', description: 'Keep gentle grounding habits close so instinct never overwhelms her peace.', progressTarget: 2 },
      { id: 'sil-p2', category: 'personal', title: "Bobbin Lace & Red Berry Jam", description: "Nurture gentle everyday warmth making sweet berry jam with quiet coffee moments nearby.", progressTarget: 2 },
      { id: 'sil-p3', category: 'personal', title: 'Arrange Crimson Tea Cups Calmly With Friends', description: 'Share quiet afternoon tea beside Neo Universe and Sweep Tosho without feeling overwhelmed.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sil-h1', category: 'hidden', title: 'Harmonic Pulse at the Wire', description: 'Claim the Triple Tiara while preserving calm warmth beside her Trainer.', conditionSummary: 'Win the Shuka Sho with high Trust & Comfort' },
    ],
    legacy: [
      { id: 'sil-l1', category: 'legacy', title: 'Second Empress of the Tiara', description: 'Be remembered for haunting elegance and unforgettable competitive fire.' },
    ],
    potentialChallenges: ['Intense focus can spiral sharply; calm grounding breaks keep her centered.'],
    keyRivalNames: ['Admire Groove', 'Neo Universe'],
  },
  'super-creek': {
    career: [
      { id: "sc2-c1", category: 'career', title: "Win the Kikuka Sho", description: "Take Kyoto’s 3000m Classic with Yutaka Take’s first G1 (1988).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "sc2-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Outlast Oguri Cap down Tokyo’s 2000m stretch (1989).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "sc2-c3", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Affirm her staying throne across Kyoto’s 3200m marathon (1990).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "sc2-c4", category: 'career', title: "Win the Kyoto Daishoten", description: "Command Kyoto’s 2400m autumn staying prep twice (1989 & 1990).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "sc2-c5", category: 'career', title: "Win the Sankei Osaka Hai", description: "Sweep Hanshin’s 2000m spring championship (G2 in 1990).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "sc2-c6", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Launch her 1988 Classic autumn at Kyoto (2200m G2).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "sc2-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Stand brave beside Oguri Cap & Inari One (2nd in 1989).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "sc2-c8", category: 'career', title: "Heisei Big Three Caretaker", description: "Claim 6+ graded turf victories balancing tenderness with staying steel.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'sc-ck-p1', category: 'personal', title: 'Remembering to Care for Herself', description: 'Let her Trainer spoil HER gently for once instead of mothering everyone else.', progressTarget: 2 },
      { id: 'sc-ck-p2', category: 'personal', title: "Round Rice Cakes Shared Warm", description: "Let friends return her kindness once in a while over freshly rolled rice cakes.", progressTarget: 2 },
      { id: 'sc-ck-p3', category: 'personal', title: 'Let Friends Tie Her Apron Strings for Once', description: 'Sit comfortably with Oguri Cap and Tamamo Cross while someone else pours her tea.', progressTarget: 3 },
      { id: 'sc-ck-p4', category: 'personal', title: 'Bake Honey Cookies Without Overbooking Herself', description: 'Share warm trays with friends while keeping her own evening schedule light.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sc-ck-h1', category: 'hidden', title: 'Gentle Giant of Stayers', description: 'Complete a spotless staying campaign with zero leg setbacks.', conditionSummary: 'Win the Tenno Sho (Spring) with zero injuries' },
    ],
    legacy: [
      { id: 'sc-ck-l1', category: 'legacy', title: 'Soothing Pillar of 1988', description: 'Leave a timeless blend of maternal kindness and iron 3200m resolve.' },
    ],
    potentialChallenges: ['Pampers everyone else first; remind her to report minor leg soreness right away.'],
    keyRivalNames: ['Oguri Cap', 'Inari One', 'Tamamo Cross'],
  },
  'sweep-tosho': {
    career: [
      { id: "swt-c1", category: 'career', title: "Win the Shuka Sho", description: "Unleash a wicked late kick to steal Kyoto’s 2000m Tiara jewel (2004).", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "swt-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Become the first mare in 39 years to claim Hanshin’s Grand Prix (2005).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "swt-c3", category: 'career', title: "Win the Queen Elizabeth II Cup", description: "Weave magically down Kyoto’s 2200m stretch (2005).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "swt-c4", category: 'career', title: "Win the Tulip Sho", description: "Set her mischievous Classic spring aflame at Hanshin (2004).", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "swt-c5", category: 'career', title: "Win the Kyoto Daishoten", description: "Cast her winning spell over older staying rivals (2006).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "swt-c6", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Finish boldly across Tokyo’s 2400m Classic (2nd in 2004).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: false },
      { id: "swt-c7", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Clash fiercely in Tokyo’s 2000m showcase.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "swt-c8", category: 'career', title: "Wicked Little Witch’s Six Graded Wins", description: "Collect 6+ graded wins (3 G1, 1 G2, 2 G3) proving stubborn magic pays off.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'swt-p1', category: 'personal', title: 'Witch Training & Good Naps', description: 'Channel playful stubbornness into consistent gate prep (no skipping drills!).', progressTarget: 2 },
      { id: 'swt-p2', category: 'personal', title: "Herb Garden Naming Walks", description: "Keep broomstick-high whimsy lively outdoors naming campus plants cleanly on foot.", progressTarget: 2 },
      { id: 'swt-p3', category: 'personal', title: 'Label Potion Jars Neat Enough to Read', description: 'Tidy her herbal alchemy shelf beside Zenno Rob Roy before demanding grand adventures.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'swt-h1', category: 'hidden', title: 'Greatest Apprentice Witch', description: 'Shock the grandstands with a dazzling End-Closer G1 streak.', conditionSummary: 'Win 2+ G1s with healthy mood & trust' },
    ],
    legacy: [
      { id: 'swt-l1', category: 'legacy', title: 'Fiery Witch of Tracen', description: 'Be remembered for wicked closing speed and sparkling mischievous charm.' },
    ],
    potentialChallenges: ['Hates boring lectures and refuses drills when grumpy; keep coaching playful.'],
    keyRivalNames: ['Kawakami Princess', 'Zenno Rob Roy'],
  },
  'symboli-kris-s': {
    career: [
      { id: "sks-c1", category: 'career', title: "Back-to-Back Tenno Sho (Autumn)", description: "Smash Tokyo’s 2000m autumn championship twice (2002 & 2003).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "sks-c2", category: 'career', title: "Back-to-Back Arima Kinen", description: "Obliterate Nakayama’s 2500m finale (2002 & record 9-length 2003).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "sks-c3", category: 'career', title: "Win the Aoba Sho", description: "Dominate Tokyo’s 2400m Derby trial (2002).", targetRaceId: "aoba-sho", progressTarget: 1, isMandatory: false },
      { id: "sks-c4", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Claim Hanshin’s 2400m autumn Classic prep (2002).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "sks-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish fiercely behind Tanino Gimlet (2nd in 2002).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "sks-c6", category: 'career', title: "Challenge the Japan Cup", description: "Stand tall on Tokyo’s 2400m world stage (3rd in 2002 & 2003).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "sks-c7", category: 'career', title: "US-Bred Iron Discipline", description: "Secure 6+ graded victories honoring the 2002–2003 Horse of the Year.", progressTarget: 6, isMandatory: false },
      { id: "sks-c8", category: 'career', title: "Autumn Crown Double", description: "Capture both Tenno Sho (Autumn) and Arima Kinen in one season.", targetRaceIds: ["tenno-sho-autumn","arima-kinen"], progressTarget: 2, isMandatory: false },
    ],
    personal: [
      { id: 'sks-p1', category: 'personal', title: 'Quiet Bonds Beyond the Mission', description: 'Share relaxed off-duty afternoons with Zenno Rob Roy and Tanino Gimlet.', progressTarget: 2 },
      { id: 'sks-p2', category: 'personal', title: "Protein Shake & One Unsquinted Photo", description: "Blend calm recovery drinks for teammates and relax enough to smile softly off the clock.", progressTarget: 2 },
      { id: 'sks-p3', category: 'personal', title: 'Share Silent Afternoon Coffee With Friends', description: 'Enjoy calm companionship with Zenno Rob Roy and Tanino Gimlet without speaking a word.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'sks-h1', category: 'hidden', title: 'The Jet-Black Colossus', description: 'Claim both Tenno Sho (Autumn) and Arima Kinen with unshakeable calm.', conditionSummary: 'Win 2+ major championship G1s' },
    ],
    legacy: [
      { id: 'sks-l1', category: 'legacy', title: 'Unmovable Pillar of Modern Turf', description: 'Leave an awe-inspiring standard of quiet efficiency and unstoppable power.' },
    ],
    potentialChallenges: ['Taciturn and literal; deliver crisp direct briefings with zero fluff.'],
    keyRivalNames: ['Tanino Gimlet', 'Zenno Rob Roy', 'Tap Dance City'],
  },
  'symboli-rudolf': {
    career: [
      { id: "sr-c1", category: 'career', title: "Undefeated Classic Triple Crown", description: "Sweep Satsuki Sho, Tokyo Yushun, and Kikuka Sho undefeated (1984).", targetRaceId: "kikuka-sho", targetRaceIds: ["satsuki-sho","tokyo-yushun","kikuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "sr-c2", category: 'career', title: "Back-to-Back Arima Kinen", description: "Command Nakayama’s winter finale twice (1984 & 1985).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "sr-c3", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Affirm imperial staying reign across Kyoto’s 3200m (1985).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "sr-c4", category: 'career', title: "Win the Japan Cup", description: "Claim Tokyo’s 2400m flagship world stage (1985).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "sr-c5", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m Classic trial (1984).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "sr-c6", category: 'career', title: "Win the St Lite Kinen", description: "Take Nakayama’s 2200m autumn Classic prep (1984).", targetRaceId: "st-lite-kinen", progressTarget: 1, isMandatory: false },
      { id: "sr-c7", category: 'career', title: "Win the Nikkei Sho", description: "Showcase flawless spring form over 2500m (1985).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "sr-c8", category: 'career', title: "Challenge the San Luis Rey Stakes", description: "Honor her 1986 American expedition at Santa Anita Park (6th in the 2414m turf marathon).", targetRaceId: "san-luis-rey-stakes", progressTarget: 1, isMandatory: false },
      { id: "sr-c9", category: 'career', title: "Emperor’s Seven-G1 Standard", description: "Collect 8+ graded victories embodying the immortal Emperor.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'sr-p1', category: 'personal', title: 'Deadpan Puns After Council Hours', description: 'Share relaxed off-duty smiles without carrying the whole academy alone.', progressTarget: 2 },
      { id: 'sr-p2', category: 'personal', title: "Quiet Chess Away From Crowds", description: "Step briefly out of Emperor posture for crisp chess matches and remembered faces.", progressTarget: 2 },
      { id: 'sr-p3', category: 'personal', title: 'Spend One Evening Without Any Official Titles', description: 'Share relaxed stories with Tokai Teio and Katsuragi Ace far from student-council podiums.', progressTarget: 3 },
      { id: 'sr-p4', category: 'personal', title: 'Finish Paperwork Early for Starlit Walks', description: 'Clear student council desks before dinner to take quiet evening walks beside Air Groove.', progressTarget: 4 },
    ],
    hidden: [
      { id: 'sr-h1', category: 'hidden', title: 'The Emperor Smiles Freely', description: 'Earn her rare, unguarded laughter alongside complete mutual trust.', conditionSummary: 'Reach high Respect & Trust with 3+ wins' },
    ],
    legacy: [
      { id: 'sr-l1', category: 'legacy', title: 'Eternal Seven-Crown Emperor', description: 'Stand forever as the towering standard every future champion chases.' },
    ],
    potentialChallenges: ['Very high expectations; demands strategic foresight and rock-solid integrity.'],
    keyRivalNames: ['Mr. C.B.', 'Katsuragi Ace', 'Air Groove'],
  },
  'taiki-shuttle': {
    career: [
      { id: "ts-c1", category: 'career', title: "Win the Mile Championship (2x)", description: "Dominate Kyoto’s 1600m autumn G1 twice (1997 & 1998).", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: true },
      { id: "ts-c2", category: 'career', title: "Win the Yasuda Kinen", description: "Rule Tokyo’s 1600m spring G1 by 2.5 lengths (1998).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "ts-c3", category: 'career', title: "Win the Prix Jacques le Marois (France)", description: "Conquer Deauville’s straight mile G1 on the world stage (1998).", targetRaceId: "prix-jacques-le-marois", progressTarget: 1, isMandatory: true },
      { id: "ts-c4", category: 'career', title: "Win the Unicorn Stakes", description: "Open her blazing graded ledger on dirt (Tokyo 1600m in 1997; Kyoto 1900m on the modern calendar).", targetRaceId: "unicorn-stakes", progressTarget: 1, isMandatory: false },
      { id: "ts-c5", category: 'career', title: "Win the Swan Stakes", description: "Blast clear over Kyoto’s 1400m G2 (1997).", targetRaceId: "swan-stakes", progressTarget: 1, isMandatory: false },
      { id: "ts-c6", category: 'career', title: "Win the Keio Hai Spring Cup", description: "Sharpen Tokyo 1400m speed for France (1998).", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "ts-c7", category: 'career', title: "Challenge the Sprinters Stakes", description: "Honor her final 1998 sprint farewell at Nakayama (3rd).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: false },
      { id: "ts-c8", category: 'career', title: "Unbeaten Miler Across Continents", description: "Win 6+ graded sprint/mile fixtures across Japan and France.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ts-p1', category: 'personal', title: 'Bring Sunshine to Normandy', description: 'Keep the whole camp smiling through international travel prep.', progressTarget: 2 },
      { id: 'ts-p2', category: 'personal', title: "Sunny Team Hangouts", description: "Fill free afternoons with quick-draw laughter and warm companionship alongside Mejiro Dober.", progressTarget: 2 },
      { id: 'ts-p3', category: 'personal', title: 'Grill Perfect Vegetable Skewers at Camp', description: 'Host a lively sunset barbecue with Mejiro Dober and El Condor Pasa where everyone gets plenty.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ts-h1', category: 'hidden', title: 'Fastest Mile in Two Worlds', description: 'Pair domestic dominance with a dazzling French straight-mile triumph.', conditionSummary: 'Win Prix Jacques le Marois' },
    ],
    legacy: [
      { id: 'ts-l1', category: 'legacy', title: 'Legend of the Straight Mile', description: 'Be remembered for fearless, radiant speed across oceans.' },
    ],
    potentialChallenges: ['Balancing blazing early fractions against deep European ground.'],
    keyRivalNames: ['Seeking the Pearl', 'Silence Suzuka'],
  },
  'tamamo-cross': {
    career: [
      { id: "tc-c1", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Storm home through Kyoto’s 3200m marathon (1988).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "tc-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Claim Hanshin’s 2200m Grand Prix crown (1988).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "tc-c3", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Outduel Oguri Cap across Tokyo’s 2000m (1988).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "tc-c4", category: 'career', title: "Win the Naruo Kinen", description: "Open her meteoric 1987–1988 winning streak.", targetRaceId: "naruo-kinen", progressTarget: 1, isMandatory: false },
      { id: "tc-c5", category: 'career', title: "Win the Hanshin Daishoten", description: "Command Hanshin’s 3000m spring marathon prep (1988).", targetRaceId: "hanshin-daishoten", progressTarget: 1, isMandatory: false },
      { id: "tc-c6", category: 'career', title: "Win the Nikkei Shinshun Hai / Winter G2", description: "Honor her thunderous early 1988 Kyoto Kimpai victory.", targetRaceId: "kyoto-kimpai", progressTarget: 1, isMandatory: false },
      { id: "tc-c7", category: 'career', title: "Challenge the Arima Kinen", description: "Stand brave against Oguri Cap in Nakayama’s 1988 finale (2nd).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "tc-c8", category: 'career', title: "White Lightning’s Eight-Win Streak", description: "Log 6+ graded turf victories electrifying every grandstand.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'tc-p1', category: 'personal', title: 'Warm Naniwa Dinners & Big Pride', description: 'Keep hunger-fueled hustle grounded with hearty affordable meals and family pride.', progressTarget: 2 },
      { id: 'tc-p2', category: 'personal', title: "Bean-Sprout Feast & Budget Wins", description: "Show off sharp kitchen savings and trade fiery playful banter with roommate Oguri Cap.", progressTarget: 2 },
      { id: 'tc-p3', category: 'personal', title: 'Treat Herself to Extra Takoyaki Without Guilt', description: 'Order the double platter beside Oguri Cap and Inari One after disciplined interval sprints.', progressTarget: 3 },
      { id: 'tc-p4', category: 'personal', title: 'Send Cheerful Voice Messages Back to Kansai', description: 'Catch up warmly with family back home while sharing snacks in the dorm.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'tc-h1', category: 'hidden', title: 'White Lightning Unstoppable', description: 'Claim both Tenno Sho crowns proving raw grit outruns pedigree.', conditionSummary: 'Win 2+ championship G1s with high Guts' },
    ],
    legacy: [
      { id: 'tc-l1', category: 'legacy', title: 'Thunder of the Kansai Skies', description: 'Be cheered forever as the fiery gray lightning bolt beside Oguri Cap.' },
    ],
    potentialChallenges: ['Short temper when teased about height or budget; back her fiery pride fiercely.'],
    keyRivalNames: ['Oguri Cap', 'Super Creek', 'Inari One'],
  },
  'tanino-gimlet': {
    career: [
      { id: "tg-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Charge through Fuchu’s 2400m straight like a wrecking ball (2002).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "tg-c2", category: 'career', title: "Win the Spring Stakes", description: "Claim Nakayama’s 1800m Classic trial (2002).", targetRaceId: "spring-stakes", progressTarget: 1, isMandatory: true },
      { id: "tg-c3", category: 'career', title: "Win the Shinzan Kinen", description: "Blast to her first graded title at Kyoto (1600m G3, 2002).", targetRaceId: "shinzan-kinen", progressTarget: 1, isMandatory: false },
      { id: "tg-c4", category: 'career', title: "Win the Arlington Cup", description: "Stay ferocious over Hanshin’s 1600m G3 (2002).", targetRaceId: "arlington-cup", progressTarget: 1, isMandatory: false },
      { id: "tg-c5", category: 'career', title: "Challenge the Satsuki Sho", description: "Relive her surging 3rd behind No Reason (2002).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "tg-c6", category: 'career', title: "Challenge the NHK Mile Cup", description: "Finish fiercely over Tokyo’s 1600m (3rd in 2002).", targetRaceId: "nhk-mile-cup", progressTarget: 1, isMandatory: false },
      { id: "tg-c7", category: 'career', title: "Beyond the 8-Start Derby Exit", description: "Stay sound past age three to contest the Kikuka Sho.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "tg-c8", category: 'career', title: "Vodka’s Fierce Legacy", description: "Score 5+ graded turf victories keeping every fence standing.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'tg-p1', category: 'personal', title: 'Leave the Paddock Fences Standing', description: 'Channel theatrical dramatic flair into clean finishes rather than kicked wooden posts.', progressTarget: 2 },
      { id: 'tg-p2', category: 'personal', title: "Practice Poised Victory Bowing", description: "Pair dramatic philosophy quotes with crisp, unhurried cool-downs beside roommate Narita Brian.", progressTarget: 2 },
      { id: 'tg-p3', category: 'personal', title: 'Fix the Courtyard Bench Without Theatrics', description: 'Put her carpentry flair to peaceful use while trading quiet jokes with Vodka and Narita Brian.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'tg-h1', category: 'hidden', title: 'Aesthetic Beyond Destruction', description: 'Claim the Derby uninjured and pass that fiery torch onward.', conditionSummary: 'Win the Tokyo Yushun with zero active injuries' },
    ],
    legacy: [
      { id: 'tg-l1', category: 'legacy', title: 'Poet of Divine Acceleration', description: 'Be remembered for smashing expectations with unforgettable style.' },
    ],
    potentialChallenges: ['Dramatic stubbornness masks careful devotion; guard legs tightly after Derby bursts.'],
    keyRivalNames: ['Symboli Kris S', 'Vodka', 'No Reason'],
  },
  'tap-dance-city': {
    career: [
      { id: "tdc-c1", category: 'career', title: "Win the Japan Cup", description: "Lead wire-to-wire by a record 9 lengths in Tokyo’s 2400m rain (2003).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "tdc-c2", category: 'career', title: "Win the Takarazuka Kinen", description: "Control Hanshin’s 2200m Grand Prix from the front (2004).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "tdc-c3", category: 'career', title: "Win the Kyoto Daishoten", description: "Kick off her soaring 2003 autumn over 2400m.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "tdc-c4", category: 'career', title: "Win the Asahi Challenge Cup", description: "Secure her 2002 graded breakthrough over 2000m.", targetRaceId: "challenge-cup", progressTarget: 1, isMandatory: false },
      { id: "tdc-c5", category: 'career', title: "Challenge the Arima Kinen", description: "Stand tall against Symboli Kris S & Zenno Rob Roy (2nd in 2004).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "tdc-c6", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Bring fearless Japanese front-running to ParisLongchamp (contested 2004).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "tdc-c7", category: 'career', title: "Win the Kinko Sho (Three-Peat)", description: "Honor her unforgettable 2003–2005 Chukyo 2000m G2 three-peat.", targetRaceId: "kinko-sho", progressTarget: 1, isMandatory: false },
      { id: "tdc-c8", category: 'career', title: "Billion-Yen Front-Runner", description: "Accumulate 5+ graded victories dancing solo ahead of the pack.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'tdc-p1', category: 'personal', title: 'Grand Dreams & Smart Tempo', description: 'Pair boundless charisma with honest energy recovery between giant voyages.', progressTarget: 2 },
      { id: 'tdc-p2', category: 'personal', title: "Even Pizza Slices & Easy Timing", description: "Bring peacekeeping warmth to big group dinners—and maybe arrive five minutes early for once.", progressTarget: 2 },
      { id: 'tdc-p3', category: 'personal', title: 'Keep Jazz Steps Synced With Paddock Calm', description: 'Hum classic brass tunes beside Symboli Kris S during relaxed evening stretch routines.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'tdc-h1', category: 'hidden', title: 'Standing Ovation in Tokyo', description: 'Pull off a wire-to-wire championship masterpiece that leaves the crowd breathless.', conditionSummary: 'Win the Japan Cup or Takarazuka Kinen' },
    ],
    legacy: [
      { id: 'tdc-l1', category: 'legacy', title: 'Unforgettable Showman of Gold', description: 'Inspire everyone forever to chase romance with everything they have.' },
    ],
    potentialChallenges: ['Bold all-or-nothing pacing demands deep Stamina and smart cool-downs.'],
    keyRivalNames: ['Symboli Kris S', 'Zenno Rob Roy'],
  },
  'titleholder': {
    career: [
      { id: "th-c1", category: 'career', title: "Win the Kikuka Sho", description: "Wire Kyoto’s 3000m autumn Classic in daring style (2021).", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: true },
      { id: "th-c2", category: 'career', title: "Win the Tenno Sho (Spring)", description: "Storm 7 lengths clear over 3200m (2022).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "th-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Break the 2200m race record from the front (2022).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: true },
      { id: "th-c4", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m Classic trial (2021).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "th-c5", category: 'career', title: "Back-to-Back Nikkei Sho", description: "Rule Nakayama’s 2500m spring G2 twice (2022 & 2023).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "th-c6", category: 'career', title: "Challenge the Satsuki Sho", description: "Fight bravely behind Efforia (2nd in 2021).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: false },
      { id: "th-c7", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Set courageous fractions at ParisLongchamp (contested 2022).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "th-c8", category: 'career', title: "Challenge the Arima Kinen", description: "Conclude her career with a brave 3rd-place stand (2023).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "th-c9", category: 'career', title: "Front-Running Iron Champion", description: "Collect 6+ graded turf victories honoring Duramente’s proudest heir.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'th-p1', category: 'personal', title: 'Unbreakable Front Pace', description: 'Refine even breathing and recovery so aggressive early splits stay sustainable.', progressTarget: 2 },
      { id: 'th-p2', category: 'personal', title: "Plainspoken Check-Ins Off-Track", description: "Let honest, simple updates build quiet trust beyond relentless front-running drills.", progressTarget: 2 },
      { id: 'th-p3', category: 'personal', title: 'Share Quiet Praise With Stablemates', description: 'Give honest encouragement to Efforia and Logotype over plain post-run sports drinks.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'th-h1', category: 'hidden', title: 'Crown Held From Gate to Wire', description: 'Pair Tenno Sho (Spring) and Takarazuka Kinen in a historic stayer sweep.', conditionSummary: 'Win 2+ championship G1s with high Stamina' },
    ],
    legacy: [
      { id: 'th-l1', category: 'legacy', title: 'Standard Bearer of Front Stayers', description: 'Leave proof that fearless solo pace commands even Europe’s respect.' },
    ],
    potentialChallenges: ['Aggressive pacing burns energy quickly; reinforce Stamina and Wit together.'],
    keyRivalNames: ['Efforia', 'Logotype'],
  },
  'tm-opera-o': {
    career: [
      { id: "tmo-c1", category: 'career', title: "Win the Satsuki Sho", description: "Announce the Overlord’s rise at Nakayama (1999).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: false },
      { id: "tmo-c2", category: 'career', title: "Back-to-Back Tenno Sho (Spring)", description: "Rule Kyoto’s 3200m marathon twice (2000 & 2001).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: true },
      { id: "tmo-c3", category: 'career', title: "Win the Takarazuka Kinen", description: "Seize Hanshin’s 2200m summer Grand Prix (2000).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "tmo-c4", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Sweep Tokyo’s 2000m G1 during her undefeated 2000 Grand Slam.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "tmo-c5", category: 'career', title: "Win the Japan Cup", description: "Complete the Tokyo 2400m jewel over Meisho Doto (2000).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "tmo-c6", category: 'career', title: "Win the Arima Kinen", description: "Thread the needle to finish 8-for-8 in 2000.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "tmo-c7", category: 'career', title: "Back-to-Back Kyoto Daishoten", description: "Command Kyoto’s 2400m autumn G2 twice (2000 & 2001).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "tmo-c8", category: 'career', title: "Win the Kyoto Kinen & Hanshin Daishoten", description: "Open 2000’s immaculate sweep with back-to-back spring G2s.", targetRaceIds: ["kyoto-kinen","hanshin-daishoten"], progressTarget: 2, isMandatory: false },
      { id: "tmo-c9", category: 'career', title: "Centurial Overlord’s Grand Slam", description: "Accumulate 8+ graded victories echoing the unbeaten 2000 season.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'tmo-p1', category: 'personal', title: 'Bow Gracefully Behind the Curtain', description: 'Share sincere quiet moments beneath the grand speeches and operatic laughs.', progressTarget: 2 },
      { id: 'tmo-p2', category: 'personal', title: "Impromptu Arias for Biwa Hayahide", description: "Share theatrical sparkle freely while laughing lightly through ordinary academy chores.", progressTarget: 2 },
      { id: 'tmo-p3', category: 'personal', title: 'Write One Sincere Thank-You Note Without Rhymes', description: 'Hand Biwa Hayahide and Meisho Doto an earnest everyday compliment straight from the heart.', progressTarget: 3 },
      { id: 'tmo-p4', category: 'personal', title: 'Rehearse Curtain Bows With Meisho Doto', description: 'Spend a lighthearted afternoon cheering Doto on until both are laughing.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'tmo-h1', category: 'hidden', title: 'Undefeated Year of Eight Crowns', description: 'Achieve an astonishing winning streak that silences every mocking voice.', conditionSummary: 'Win 3+ major G1s with peak mood & Trust' },
    ],
    legacy: [
      { id: 'tmo-l1', category: 'legacy', title: 'Overlord of the Century’s End', description: 'Leave an immortal symphony of triumph sung across every grandstand.' },
    ],
    potentialChallenges: ['Theatrical ego masks fierce preparation; play along enthusiastically to shine together.'],
    keyRivalNames: ['Meisho Doto', 'Admire Vega', 'Narita Top Road'],
  },
  'tokai-teio': {
    career: [
      { id: "tt-c1", category: 'career', title: "Win the Satsuki Sho & Tokyo Yushun", description: "Sweep the 1991 Classic Double unbeaten like her legend Symboli Rudolf.", targetRaceId: "tokyo-yushun", targetRaceIds: ["satsuki-sho","tokyo-yushun"], progressTarget: 2, isMandatory: true },
      { id: "tt-c2", category: 'career', title: "Win the Japan Cup", description: "Topple international champions in Tokyo’s 2400m G1 (1992).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "tt-c3", category: 'career', title: "Miracle Arima Kinen Comeback", description: "Win after 364 days off to stun Biwa Hayahide (1993).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "tt-c4", category: 'career', title: "Win the Osaka Hai", description: "Capture Hanshin’s 2000m spring championship (G2 in 1992).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: false },
      { id: "tt-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Rudolf’s legacy across Kyoto’s 3200m marathon.", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "tt-c6", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Outrun the bitter 1992 defeat with healthy stride rhythm.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "tt-c7", category: 'career', title: "Protect the Fragile Fractures", description: "Keep her springy Teio Step sound across 5+ graded turf victories.", progressTarget: 5, isMandatory: false },
      { id: "tt-c8", category: 'career', title: "Beyond the Double Crown", description: "Reach the Kikuka Sho her fractured 1991 autumn stole away.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'tt-p1', category: 'personal', title: 'Bouncing High Without Skipping Rest', description: 'Keep playful honey-drink energy smartly balanced with careful leg checks.', progressTarget: 2 },
      { id: 'tt-p2', category: 'personal', title: "Flexible Stretches Over Doctor Visits", description: "Keep playful springy rhythm bright with smart stretching and cheerful days beside Mayano Top Gun.", progressTarget: 2 },
      { id: 'tt-p3', category: 'personal', title: "Make Even Rest Days Feel Heroic", description: "Turn smart recovery afternoons into fun walks instead of sneaking onto the turf early.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'tt-h1', category: 'hidden', title: 'Even Brighter Than Before', description: 'Celebrate a triumphant comeback without surrendering her irrepressible grin.', conditionSummary: 'Win the Arima Kinen or achieve 3+ healthy wins' },
    ],
    legacy: [
      { id: 'tt-l1', category: 'legacy', title: 'The Unbeatable Monarch’s Heir', description: 'Leave a radiant legend proving comeback courage outshines any trophy.' },
    ],
    potentialChallenges: ['Hides leg aches so she doesn’t miss fun drills; check energy faithfully.'],
    keyRivalNames: ['Mejiro McQueen', 'Symboli Rudolf', 'Nice Nature'],
  },
  'tosen-jordan': {
    career: [
      { id: "tj-c1", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Set a blistering 1:56.1 record across Tokyo’s 2000m (2011).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "tj-c2", category: 'career', title: "Win the American Jockey Club Cup", description: "Claim Nakayama’s 2200m winter G2 (2011).", targetRaceId: "american-jcc", progressTarget: 1, isMandatory: false },
      { id: "tj-c3", category: 'career', title: "Win the Sapporo Kinen", description: "Show supreme Hokkaido summer strength over 2000m (2011).", targetRaceId: "sapporo-kinen", progressTarget: 1, isMandatory: true },
      { id: "tj-c4", category: 'career', title: "Challenge the Japan Cup", description: "Push Buena Vista to the wire in Tokyo (2nd in 2011, 3rd in 2013).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "tj-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Test delicate hooves across Kyoto’s 3200m (2nd in 2012).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "tj-c6", category: 'career', title: "Contend in the Kyodo News Hai", description: "Sharpen early Classic composure at Tokyo.", targetRaceId: "kyodo-news-hai", progressTarget: 1, isMandatory: false },
      { id: "tj-c7", category: 'career', title: "Contend in the Mainichi Okan", description: "Protect her hooves while gearing up for autumn G1 glory.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "tj-c8", category: 'career', title: "Record-Breaking Care Routine", description: "Secure 4+ graded wins while keeping her hooves healthy.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'tj-p1', category: 'personal', title: 'Nail Care & Smart Warm-Ups', description: 'Keep hooves immaculate and training steady even when Gold Ship acts chaotic.', progressTarget: 2 },
      { id: 'tj-p2', category: 'personal', title: "Casual Pickup Hoops With Friends", description: "Burn off restless energy playing upbeat half-court basketball with Winning Ticket after light turf days.", progressTarget: 2 },
      { id: 'tj-p3', category: 'personal', title: "Sketch Sneaker & Streetwear Ideas", description: "Fill a tidy pocket sketchbook with fresh streetwear colorways beside Gold City after evening recovery.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'tj-h1', category: 'hidden', title: 'Record Breaker Under 1:57', description: 'Leave every skeptical critic stunned by her blazing autumn turf speed.', conditionSummary: 'Win the Tenno Sho (Autumn) with high Speed' },
    ],
    legacy: [
      { id: 'tj-l1', category: 'legacy', title: 'Stylish Record Holder of Fuchu', description: 'Be remembered for smashing clocks while never looking basic.' },
    ],
    potentialChallenges: ['Sensitive hooves require careful recovery; never ignore minor soreness.'],
    keyRivalNames: ['Gold Ship', 'Orfevre', 'Gold City'],
  },
  'transcend': {
    career: [
      { id: "trn-c1", category: 'career', title: "Back-to-Back Champions Cup (JC Dirt)", description: "Become the first repeat Japan Cup Dirt winner (2010 & 2011).", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: true },
      { id: "trn-c2", category: 'career', title: "Win the February Stakes", description: "Dominate Tokyo’s 1600m dirt G1 from the front (2011).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: true },
      { id: "trn-c3", category: 'career', title: "Challenge the Dubai World Cup", description: "Duel Victoire Pisa for a historic Japanese 1–2 at Meydan (2nd in 2011).", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: true },
      { id: "trn-c4", category: 'career', title: "Contend in the Unicorn Stakes", description: "Build front-running dirt confidence (Tokyo 1600m in 2009; Kyoto 1900m on the modern calendar).", targetRaceId: "unicorn-stakes", progressTarget: 1, isMandatory: false },
      { id: "trn-c5", category: 'career', title: "Contend in the Musashino Stakes", description: "Sharpen 1600m dirt sharpness ahead of winter G1s.", targetRaceId: "musashino-stakes", progressTarget: 1, isMandatory: false },
      { id: "trn-c6", category: 'career', title: "Contend in the Antares Stakes", description: "Prove steady 1800m sand strength at Hanshin.", targetRaceId: "antares-stakes", progressTarget: 1, isMandatory: false },
      { id: "trn-c7", category: 'career', title: "Contend in the Negishi Stakes", description: "Keep blistering early dirt speed tuned.", targetRaceId: "negishi-stakes", progressTarget: 1, isMandatory: false },
      { id: "trn-c8", category: 'career', title: "2011 Best Dirt Horse Standard", description: "Claim 5+ dirt victories honoring her electric front-running prime.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'trn-p1', category: 'personal', title: 'Thrills Worth Chasing Safely', description: 'Channel playful info-broker curiosity into sharp tactical edge and rest.', progressTarget: 2 },
      { id: 'trn-p2', category: 'personal', title: "Staring Contest & Video Cut", description: "Feed curious adrenaline safely with playful editing projects and unbeatable staring matches.", progressTarget: 2 },
      { id: 'trn-p3', category: 'personal', title: 'Unplug From Screens for a Sunset Jog', description: 'Leave the tablet in her locker and chat freely with Smart Falcon and Copano Rickey.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'trn-h1', category: 'hidden', title: 'Beyond the Known Horizon', description: 'Sweep February Stakes and Champions Cup with effortless poise.', conditionSummary: 'Win 2+ Dirt G1s with high Wit' },
    ],
    legacy: [
      { id: 'trn-l1', category: 'legacy', title: 'Sleek Vanguard of Sand', description: 'Be remembered for turning relentless grit into thrilling front-running art.' },
    ],
    potentialChallenges: ['Gets bored with repetitive routines; rotate varied drills and outings.'],
    keyRivalNames: ['Espoir City', 'Smart Falcon', 'Hokko Tarumae'],
  },
  'tsurumaru-tsuyoshi': {
    career: [
      { id: "tst-c1", category: 'career', title: "Win the Kyoto Daishoten", description: "Stun TM Opera O & Mejiro Bright in Kyoto’s 2400m G2 (1999).", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: true },
      { id: "tst-c2", category: 'career', title: "Win the Asahi Challenge Cup", description: "Secure her 1999 2000m G3 breakthrough victory.", targetRaceId: "challenge-cup", progressTarget: 1, isMandatory: true },
      { id: "tst-c3", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Run bravely in Tokyo’s 2000m showcase.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "tst-c4", category: 'career', title: "Challenge the Arima Kinen", description: "Show fragile-body iron heart against the Golden Generation.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "tst-c5", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Step up to Hanshin’s 2200m summer Grand Prix.", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "tst-c6", category: 'career', title: "Contend in the Kyoto Kinen", description: "Stay steady and injury-free across winter 2200m G2s.", targetRaceId: "kyoto-kinen", progressTarget: 1, isMandatory: false },
      { id: "tst-c7", category: 'career', title: "Keep Her Delicate Body Whole", description: "Log 4+ graded runs without sustaining a single breakdown.", progressTarget: 4, isMandatory: false },
      { id: "tst-c8", category: 'career', title: "Prove Her Heart Beats Frailty", description: "Win 3+ graded turf races honoring her unforgettable 1999 flare.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'ttz-p1', category: 'personal', title: 'Pacing Heart Before Fever', description: 'Learn to rest proudly before pushing too hard on dizzy days.', progressTarget: 2 },
      { id: 'ttz-p2', category: 'personal', title: "Fresh Smoothie Lab With Bright", description: "Whip up energizing homemade smoothies far from sharp patch scents beside Mejiro Bright.", progressTarget: 2 },
      { id: 'ttz-p3', category: 'personal', title: 'Wear a Warm Scarf Before Evening Winds Pick Up', description: 'Remember preventive rest beside Mejiro Bright so stamina builds steadily week by week.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ttz-h1', category: 'hidden', title: '110% Without Collapse', description: 'Win Kyoto Daishoten while finishing safe, strong, and beaming.', conditionSummary: 'Win 2+ graded races with zero active injuries' },
    ],
    legacy: [
      { id: 'ttz-l1', category: 'legacy', title: 'Unbreakable Heart of 1998', description: 'Inspire everyone who fights uphill battles with fierce devotion.' },
    ],
    potentialChallenges: ['Frail stamina pushes past red lines eagerly; enforce gentle rest days strictly.'],
    keyRivalNames: ['Special Week', 'Grass Wonder', 'Symboli Rudolf'],
  },
  'twin-turbo': {
    career: [
      { id: "twt-c1", category: 'career', title: "Win the Radio Nikkei Sho", description: "Kick off her fearless front-running legend at Fukushima (1991).", targetRaceId: "radio-nikkei-sho", progressTarget: 1, isMandatory: true },
      { id: "twt-c2", category: 'career', title: "Win the Tanabata Sho", description: "Bolt clear over 2000m summer turf at Fukushima (1993).", targetRaceId: "tanabata-sho", progressTarget: 1, isMandatory: false },
      { id: "twt-c3", category: 'career', title: "Win the Sankei Sho All Comers", description: "Deliver her unforgettable 5-length front-running upset (1993).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: true },
      { id: "twt-c4", category: 'career', title: "Challenge the Arima Kinen", description: "Bring maximum \"FULL THROTTLE\" chaos to Nakayama’s winter stage.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "twt-c5", category: 'career', title: "Challenge the Tenno Sho (Autumn)", description: "Push outrageous early fractions down Tokyo’s 2000m straight.", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: false },
      { id: "twt-c6", category: 'career', title: "Contend in the Fukushima Kinen", description: "Own her beloved Fukushima home course.", targetRaceId: "fukushima-kinen", progressTarget: 1, isMandatory: false },
      { id: "twt-c7", category: 'career', title: "Contend in the Niigata Kinen", description: "Never lift off the throttle over summer middle distances.", targetRaceId: "niigata-kinen", progressTarget: 1, isMandatory: false },
      { id: "twt-c8", category: 'career', title: "All-Gas Heartbreaker", description: "Win 4+ graded races honoring her immortal all-or-nothing style.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'twt-p1', category: 'personal', title: 'Pit Stops Count as Strategy', description: 'Keep her boundless Junior-Division cheer healthy with real rest stops.', progressTarget: 2 },
      { id: 'twt-p2', category: 'personal', title: "Moonwalk Breaks Over Kanji Drills", description: "Keep explosive unstoppable grin bright celebrating small wins beyond tough kanji study.", progressTarget: 2 },
      { id: 'twt-p3', category: 'personal', title: 'Finish Eating Lunch Before Racing Outside', description: 'Sit at the Canopus table for ten full minutes with Nice Nature and Mejiro Palmer.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'twt-h1', category: 'hidden', title: 'Zero Brakes, Pure Heart', description: 'Deliver an electrifying upset that lifts Teio and all of Team Canopus.', conditionSummary: 'Win 3+ races with high Speed & zero injuries' },
    ],
    legacy: [
      { id: 'twt-l1', category: 'legacy', title: 'Loudest Front-Runner Ever', description: 'Leave an unforgettable joyful roar whenever someone sprints all-out from the start.' },
    ],
    potentialChallenges: ['Burns through energy like rocket fuel; protect recovery before every outing.'],
    keyRivalNames: ['Tokai Teio', 'Nice Nature', 'Ikuno Dictus'],
  },
  'verxina': {
    career: [
      { id: "vx-c1", category: 'career', title: "Back-to-Back Victoria Mile", description: "Rule Tokyo’s 1600m spring mares G1 twice (2013 & 2014).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: true },
      { id: "vx-c2", category: 'career', title: "Win the Queen Cup", description: "Launch her 2012 Classic campaign at Tokyo (1600m G3).", targetRaceId: "queen-cup", progressTarget: 1, isMandatory: false },
      { id: "vx-c3", category: 'career', title: "Triple Tiara Duel With Gentildonna", description: "Challenge Oka Sho, Yushun Himba, & Shuka Sho (2nd in all three, 2012).", targetRaceIds: ["oka-sho","yushun-himba","shuka-sho"], progressTarget: 3, isMandatory: true },
      { id: "vx-c4", category: 'career', title: "Challenge the Queen Elizabeth II Cup", description: "Push older mares to the wire at Kyoto (2nd in 2012).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: true },
      { id: "vx-c5", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Finish bravely beside Gold Ship & Gentildonna (3rd in 2014).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "vx-c6", category: 'career', title: "Contend in the Rose Stakes", description: "Keep razor-sharp poise against her rival across autumn trials (2nd in 2012).", targetRaceId: "rose-stakes", progressTarget: 1, isMandatory: false },
      { id: "vx-c7", category: 'career', title: "Eldest Sister’s Poise", description: "Claim 4+ graded turf victories earning every ounce of Gentildonna’s respect.", progressTarget: 4, isMandatory: false },
      { id: "vx-c8", category: 'career', title: "Challenge the Fuchu Himba Stakes", description: "Display sharp Tokyo 1800m speed across mares stakes.", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
    ],
    personal: [
      { id: 'vx-p1', category: 'personal', title: 'Dignity Beyond Silver', description: 'Let herself smile beside Vivlos and Cheval Grand without hiding frustration.', progressTarget: 2 },
      { id: 'vx-p2', category: 'personal', title: "Kickboxing & Backflip Cool-Down", description: "Blow off runner-up tension cleanly with crisp workouts and sisterly downtime.", progressTarget: 2 },
      { id: 'vx-p3', category: 'personal', title: 'Leave Sisterly Worries Behind for One Evening', description: 'Go bowling or grab crepes with Cheval Grand and Vivlos purely for laughs.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'vx-h1', category: 'hidden', title: 'The Queen’s Rightful Throne', description: 'Break past every runner-up heartbreak into radiant back-to-back glory.', conditionSummary: 'Win the Victoria Mile with high Trust & Mood' },
    ],
    legacy: [
      { id: 'vx-l1', category: 'legacy', title: 'Proud Eldest of the Sisters', description: 'Be remembered for tireless poise facing one of racing’s fiercest eras.' },
    ],
    potentialChallenges: ['Takes losses to Gentildonna deeply to heart; firm belief steadies her resolve.'],
    keyRivalNames: ['Gentildonna', 'Cheval Grand', 'Vivlos'],
  },
  'victoire-pisa': {
    career: [
      { id: "vp-c1", category: 'career', title: "Win the Satsuki Sho", description: "Claim Nakayama’s 2000m Classic opener (2010).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "vp-c2", category: 'career', title: "Win the Arima Kinen", description: "Topple Buena Vista by a nose at Nakayama (2010).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: true },
      { id: "vp-c3", category: 'career', title: "Win the Dubai World Cup", description: "Make history at Meydan for Japan in 2011.", targetRaceId: "dubai-world-cup", progressTarget: 1, isMandatory: true },
      { id: "vp-c4", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m spring trial (2010).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "vp-c5", category: 'career', title: "Win the Nakayama Kinen", description: "Open her 2011 world-beating campaign over 1800m.", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "vp-c6", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish fiercely on Fuchu’s 2400m Classic podium (3rd in 2010).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "vp-c7", category: 'career', title: "Challenge the Prix de l’Arc de Triomphe", description: "Journey to ParisLongchamp like her 2010 French adventure (contested).", targetRaceId: "prix-arc-de-triomphe", progressTarget: 1, isMandatory: false },
      { id: "vp-c8", category: 'career', title: "Win the Hopeful-Era Juvenile Classic", description: "Honor her 2009 Radio Nikkei Hai Nisai Stakes breakthrough.", targetRaceId: "hopeful-stakes", progressTarget: 1, isMandatory: false },
      { id: "vp-c9", category: 'career', title: "Hope Across Oceans", description: "Collect 6+ graded victories spanning Japan, France, and the UAE.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'vp-p1', category: 'personal', title: 'Carry Everyone’s Prayers', description: 'Channel pressure into steady, courageous stride work and warm circle bonds.', progressTarget: 2 },
      { id: 'vp-p2', category: 'personal', title: "Ring Toss Bullseyes & Sweet Shares", description: "Keep her warm circle bright dividing snacks evenly and acing cheerful arcade games.", progressTarget: 2 },
      { id: 'vp-p3', category: 'personal', title: 'Fold Wishing Cranes for Overseas Friends', description: 'Spend a gentle rainy hour with Sounds of Earth crafting small tokens of encouragement.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'vp-h1', category: 'hidden', title: 'Light Over the Desert', description: 'Claim a stirring victory under Meydan’s night sky.', conditionSummary: 'Win the Dubai World Cup' },
    ],
    legacy: [
      { id: 'vp-l1', category: 'legacy', title: 'A Victory That Lifted Hearts', description: 'Leave an inspiring overseas benchmark remembered forever.' },
    ],
    potentialChallenges: ['Shifting from Japanese turf precision to Meydan’s 2000m surface.'],
    keyRivalNames: ['Eishin Flash', 'Rose Kingdom', 'Forever Young'],
  },
  'vivlos': {
    career: [
      { id: "vv-c1", category: 'career', title: "Win the Shuka Sho", description: "Storm down Kyoto’s inner 2000m straight like 2016.", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: true },
      { id: "vv-c2", category: 'career', title: "Win the Dubai Turf", description: "Travel to Meydan, UAE and conquer the 1800m G1 (2017).", targetRaceId: "dubai-turf", progressTarget: 1, isMandatory: true },
      { id: "vv-c3", category: 'career', title: "Defend the Dubai Turf", description: "Push global stars to the wire on Meydan’s turf (2nd in 2018 & 2019).", targetRaceId: "dubai-turf", conditionSummary: "Run Dubai Turf twice", progressTarget: 1, isMandatory: false },
      { id: "vv-c4", category: 'career', title: "Challenge the Hong Kong Mile", description: "Sparkle under Sha Tin’s lights (2nd in 2018).", targetRaceId: "hk-mile", progressTarget: 1, isMandatory: true },
      { id: "vv-c5", category: 'career', title: "Challenge the Fuchu Himba Stakes", description: "Flash bright Tokyo 1800m sharpness (2nd in 2017).", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "vv-c6", category: 'career', title: "Contend in the Tulip Sho", description: "Begin her glamorous Classic buildup at Hanshin.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "vv-c7", category: 'career', title: "Contend in the Victoria Mile", description: "Honor her sister Verxina across Tokyo’s 1600m mares G1.", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "vv-c8", category: 'career', title: "Glamorous World Traveler", description: "Record 4+ graded wins across Japan and overseas.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'vv-p1', category: 'personal', title: 'Sparkle With Real Discipline', description: 'Pair playful charm with sharp conditioning ahead of overseas trips.', progressTarget: 2 },
      { id: 'vv-p2', category: 'personal', title: "Twenty Ways to Say Please", description: "Enjoy breezy cold-weather outings and playful sister banter—no loud surprises needed.", progressTarget: 2 },
      { id: 'vv-p3', category: 'personal', title: 'Split Dessert Fairly With Her Older Sisters', description: 'Surprise Verxina and Cheval Grand with their favorite pastries instead of keeping the whole box.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'vv-h1', category: 'hidden', title: 'Jewel of the Desert Night', description: 'Win Meydan’s Dubai Turf with high mood and bond.', conditionSummary: 'Win the Dubai Turf' },
    ],
    legacy: [
      { id: 'vv-l1', category: 'legacy', title: 'Globetrotting Star of Tracen', description: 'Be remembered for sparkling grace across Tokyo and Dubai.' },
    ],
    potentialChallenges: ['Keeping focus sharp amid glamorous overseas travel distractions.'],
    keyRivalNames: ['Verxina', 'Cheval Grand', 'Almond Eye'],
  },
  'vodka': {
    career: [
      { id: "vod-c1", category: 'career', title: "Win the Hanshin Juvenile Fillies", description: "Claim the 2006 juvenile fillies crown in record style.", targetRaceId: "hanshin-juvenile-fillies", progressTarget: 1, isMandatory: false },
      { id: "vod-c2", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Become the first filly in 64 years to win the Derby (2007).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "vod-c3", category: 'career', title: "Back-to-Back Yasuda Kinen", description: "Rule Tokyo’s 1600m spring mile twice (2008 & 2009).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "vod-c4", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Edge Daiwa Scarlet by 2cm in Tokyo’s immortal photo finish (2008).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "vod-c5", category: 'career', title: "Win the Victoria Mile", description: "Annihilate Tokyo’s 1600m mares G1 by 7 lengths (2009).", targetRaceId: "victoria-mile", progressTarget: 1, isMandatory: false },
      { id: "vod-c6", category: 'career', title: "Win the Japan Cup", description: "Crowned with her seventh G1 by a nose over Oken Bruce Lee (2009).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: false },
      { id: "vod-c7", category: 'career', title: "Win the Tulip Sho", description: "Open her fiery 2007 Classic rivalry at Hanshin.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "vod-c8", category: 'career', title: "Challenge the Dubai Duty Free / Turf", description: "Take her fearless rebellion to Meydan (contested 2008).", targetRaceId: "dubai-turf", progressTarget: 1, isMandatory: false },
      { id: "vod-c9", category: 'career', title: "Seven-G1 Queen of Fuchu", description: "Score 8+ graded turf victories celebrating Tokyo’s greatest rebel.", progressTarget: 8, isMandatory: false },
    ],
    personal: [
      { id: 'vk-p1', category: 'personal', title: 'Cool Heart Underneath Swagger', description: 'Admit when tired or worried without feeling less cool.', progressTarget: 2 },
      { id: 'vk-p2', category: 'personal', title: "Air-Bike Grit & Cool Glass Slides", description: "Practice badass counter-slides quietly and laugh off romance teasing beside Daiwa Scarlet.", progressTarget: 2 },
      { id: 'vk-p3', category: 'personal', title: 'Tune Her Dream Motorcycle Specs Calmly', description: 'Flip through bike magazines with Tanino Gimlet while secretly cheering on Daiwa Scarlet.', progressTarget: 3 },
      { id: 'vk-p4', category: 'personal', title: 'Write Down One Honest Dream Beyond Swagger', description: 'Jot real goals into a pocket notebook without worrying who peeks over her shoulder.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'vk-h1', category: 'hidden', title: 'Legend in the Making', description: 'Chain explosive victories fueled by Power and sheer determination.', conditionSummary: 'Win 3 races with high Power' },
    ],
    legacy: [
      { id: 'vk-l1', category: 'legacy', title: 'The Coolest Runner Ever', description: 'Leave a fearless roar echoing down the final straight.' },
    ],
    potentialChallenges: ['Acts tougher than she feels when energy dips below 40%.'],
    keyRivalNames: ['Daiwa Scarlet', 'Aston Machan'],
  },
  'win-marilyn': {
    career: [
      { id: "wm-c1", category: 'career', title: "Win the Flora Stakes", description: "Claim Tokyo’s 2000m spring Oaks trial (2020).", targetRaceId: "flora-stakes", progressTarget: 1, isMandatory: false },
      { id: "wm-c2", category: 'career', title: "Win the Nikkei Sho", description: "Capture Nakayama’s 2500m spring G2 (2021).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: false },
      { id: "wm-c3", category: 'career', title: "Win the Sankei Sho All Comers", description: "Beat tough older males across Nakayama’s 2200m G2 (2021).", targetRaceId: "all-comers", progressTarget: 1, isMandatory: true },
      { id: "wm-c4", category: 'career', title: "Win the Hong Kong Vase", description: "Soar at Sha Tin’s 2400m G1 for her crowning triumph (2022).", targetRaceId: "hk-vase", progressTarget: 1, isMandatory: true },
      { id: "wm-c5", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Stand bravely behind Daring Tact (2nd in 2020).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "wm-c6", category: 'career', title: "Challenge the Queen Elizabeth II Cup", description: "Finish fiercely in the 2200m mares G1 (held at Hanshin in 2022 during Kyoto’s renovation; Kyoto 2200m on the calendar).", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "wm-c7", category: 'career', title: "Challenge the Breeders’ Cup Filly & Mare Turf", description: "Cap her farewell with a spirited North American run (2023).", targetRaceId: "breeders-cup-filly-mare-turf", progressTarget: 1, isMandatory: false },
      { id: "wm-c8", category: 'career', title: "Four-G1/G2 Courageous Queen", description: "Claim 4+ graded turf victories across Japan and Hong Kong.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'wm-p1', category: 'personal', title: 'Steady Courage Across Seasons', description: 'Keep her resilient heart fresh from spring trials through December abroad.', progressTarget: 2 },
      { id: 'wm-p2', category: 'personal', title: "Lighthearted Days Between Campaigns", description: "Step back from intense multi-season stakes to celebrate bright everyday wins with warmth.", progressTarget: 2 },
      { id: 'wm-p3', category: 'personal', title: 'Pack Seasonal Snacks for Distant Rivals', description: 'Share fruit sandwiches with Daring Tact and Chrono Genesis between busy campaign flights.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'wm-h1', category: 'hidden', title: 'Sha Tin’s December Jewel', description: 'Turn domestic persistence into an unforgettable Hong Kong Vase triumph.', conditionSummary: 'Win the Hong Kong Vase' },
    ],
    legacy: [
      { id: 'wm-l1', category: 'legacy', title: 'Tough-as-Steel Overseas Champion', description: 'Be honored for outlasting elite fields from Nakayama all the way to Sha Tin.' },
    ],
    potentialChallenges: ['Demands deep Stamina and smart acclimation between domestic and Hong Kong targets.'],
    keyRivalNames: ['Daring Tact', 'Chrono Genesis', 'Almond Eye'],
  },
  'win-variation': {
    career: [
      { id: "wv-c1", category: 'career', title: "Win the Aoba Sho", description: "Dominate Tokyo’s 2400m Derby trial (2011).", targetRaceId: "aoba-sho", progressTarget: 1, isMandatory: true },
      { id: "wv-c2", category: 'career', title: "Win the Nikkei Sho", description: "Conquer Nakayama’s 2500m staying G2 after long recovery (2014).", targetRaceId: "nikkei-sho", progressTarget: 1, isMandatory: true },
      { id: "wv-c3", category: 'career', title: "Duel Orfevre in the Derby & Kikuka Sho", description: "Chase the Triple Crown tyrant (2nd in both 2011 Classics).", targetRaceIds: ["tokyo-yushun","kikuka-sho"], progressTarget: 2, isMandatory: true },
      { id: "wv-c4", category: 'career', title: "Challenge the Arima Kinen", description: "Show immense heart at Nakayama (2nd behind Orfevre in 2013).", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "wv-c5", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m crown (2nd in 2014).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "wv-c6", category: 'career', title: "Contend in the Kobe Shimbun Hai", description: "Run tough behind Orfevre over Hanshin’s 2400m (2nd in 2011).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "wv-c7", category: 'career', title: "Contend in the Kyoto Daishoten", description: "Maintain strong staying poise across autumn G2s.", targetRaceId: "kyoto-daishoten", progressTarget: 1, isMandatory: false },
      { id: "wv-c8", category: 'career', title: "Relentless Rival’s Pride", description: "Claim 4+ graded wins proving silver tenacity earns eternal respect.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'wv-p1', category: 'personal', title: 'Keep Standing Tall After Silver', description: 'Celebrate steady recovery and genuine pride in every courageous run.', progressTarget: 2 },
      { id: 'wv-p2', category: 'personal', title: "Stretching & Watermelon Laughs", description: "Keep fierce proud spirit light with calm stretches and cheerful familiar walks.", progressTarget: 2 },
      { id: 'wv-p3', category: 'personal', title: 'Practice Smooth Ballet Turns After Dusk', description: 'Find poised balance in the studio beside Verxina after challenging turf sessions.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'wv-h1', category: 'hidden', title: 'Eighth Time Rising Gold', description: 'Finally turn relentless perseverance into a towering G1 triumph.', conditionSummary: 'Win the Kikuka Sho or Arima Kinen' },
    ],
    legacy: [
      { id: 'wv-l1', category: 'legacy', title: 'Unbroken Spirit of 2011', description: 'Be loved forever for rising eight times stronger against a tyrant.' },
    ],
    potentialChallenges: ['Hard losses sting sharply; keep morale bright and trust unwavering.'],
    keyRivalNames: ['Orfevre', 'Gentildonna', 'Verxina'],
  },
  'winning-ticket': {
    career: [
      { id: "wt-c1", category: 'career', title: "Win the Tokyo Yushun (Japanese Derby)", description: "Tearful triumph in Fuchu’s 2400m Classic (1993).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "wt-c2", category: 'career', title: "Win the Yayoi Sho", description: "Command Nakayama’s 2000m spring trial (1993).", targetRaceId: "yayoi-sho", progressTarget: 1, isMandatory: false },
      { id: "wt-c3", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Take Kyoto’s 2200m autumn Classic trial (1993).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "wt-c4", category: 'career', title: "BNW Classic Triad", description: "Battle Biwa Hayahide & Narita Taishin across Satsuki Sho & Kikuka Sho (3rd in Kikuka Sho).", targetRaceIds: ["satsuki-sho","kikuka-sho"], progressTarget: 2, isMandatory: true },
      { id: "wt-c5", category: 'career', title: "Challenge the Kikuka Sho", description: "Show pure burning passion over Kyoto’s 3000m.", targetRaceId: "kikuka-sho", progressTarget: 1, isMandatory: false },
      { id: "wt-c6", category: 'career', title: "Challenge the Japan Cup", description: "Carry Derby pride against global guests (3rd in 1993).", targetRaceId: "japan-cup", progressTarget: 1, isMandatory: true },
      { id: "wt-c7", category: 'career', title: "Contend in the Arima Kinen", description: "Run hard and cry proud tears at Nakayama.", targetRaceId: "arima-kinen", progressTarget: 1, isMandatory: false },
      { id: "wt-c8", category: 'career', title: "Every Race Is a Ticket to Smile", description: "Secure 4+ graded turf victories honoring the heartfelt Derby hero.", progressTarget: 4, isMandatory: false },
    ],
    personal: [
      { id: 'wt-p1', category: 'personal', title: 'Happy Tears & Cool Heads', description: 'Keep passionate excitement paired with crisp race-day energy control.', progressTarget: 2 },
      { id: 'wt-p2', category: 'personal', title: "Go All Out Cheering Friends", description: "Channel huge open-hearted tears and cheers into steady support beside Tosen Jordan.", progressTarget: 2 },
      { id: 'wt-p3', category: 'personal', title: "Lead Full-Voice Crowd Warm-Ups", description: "Pump up BNW teammates before morning drills with genuine booming cheers and wide grins.", progressTarget: 3 },
    ],
    hidden: [
      { id: 'wt-h1', category: 'hidden', title: 'Derby Dream Delivered', description: 'Claim Tokyo Yushun while keeping her loyal cheering circle smiling wide.', conditionSummary: 'Win the Tokyo Yushun with high Comfort & Guts' },
    ],
    legacy: [
      { id: 'wt-l1', category: 'legacy', title: 'Purest Heart of BNW', description: 'Be remembered forever for roaring emotion and unforgettable Derby joy.' },
    ],
    potentialChallenges: ['Cries buckets when moved or stressed; pack spare tissues and gentle pacing.'],
    keyRivalNames: ['Biwa Hayahide', 'Narita Taishin'],
  },
  'wonder-acute': {
    career: [
      { id: "wa-c1", category: 'career', title: "Win the JBC Classic", description: "Claim Japan’s premier 2000m JpnI dirt championship (2012).", targetRaceId: "jbc-classic", progressTarget: 1, isMandatory: true },
      { id: "wa-c2", category: 'career', title: "Win the Teio Sho", description: "Seize Oi’s 2000m mid-year JpnI dirt title (2014).", targetRaceId: "teio-sho", progressTarget: 1, isMandatory: false },
      { id: "wa-c3", category: 'career', title: "Win the Kashiwa Kinen", description: "Write history at Funabashi as a 9-year-old JpnI winner (2015).", targetRaceId: "kashiwa-kinen", progressTarget: 1, isMandatory: true },
      { id: "wa-c4", category: 'career', title: "Win the Sirius Stakes", description: "Launch her long graded dirt climb at Hanshin (2009).", targetRaceId: "sirius-stakes", progressTarget: 1, isMandatory: false },
      { id: "wa-c5", category: 'career', title: "Win the Musashino Stakes", description: "Claim Tokyo’s 1600m dirt G3 (2009).", targetRaceId: "musashino-stakes", progressTarget: 1, isMandatory: false },
      { id: "wa-c6", category: 'career', title: "Challenge the Champions Cup", description: "Fight to the wire across 1800m dirt (2nd in 2011–2013).", targetRaceId: "champions-cup", progressTarget: 1, isMandatory: true },
      { id: "wa-c7", category: 'career', title: "Challenge the February Stakes", description: "Stand strong at Tokyo’s 1600m dirt G1 (3rd in 2012 & 2014).", targetRaceId: "february-stakes", progressTarget: 1, isMandatory: false },
      { id: "wa-c8", category: 'career', title: "Oldest Flat G1/JpnI Champion Spirit", description: "Log 6+ dirt victories honoring her miraculous 9-year-old Kashiwa Kinen win.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'wa-p1', category: 'personal', title: 'Warm Tea & Mentoring Rookies', description: 'Share calm encouragement with younger teammates while respecting her own rest.', progressTarget: 2 },
      { id: 'wa-p2', category: 'personal', title: "Beadwork & Carved Daikon Calm", description: "Enjoy cozy unhurried afternoons crafting delicate beads and sharing gentle period-drama chats.", progressTarget: 2 },
      { id: 'wa-p3', category: 'personal', title: 'Knit Cozy Scarves for Junior Dirt Runners', description: 'Pass along gentle pacing stories to Hokko Tarumae and Copano Rickey between stitches.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'wa-h1', category: 'hidden', title: 'Backbone of Tempered Steel', description: 'Stay healthy and triumphant across a long, storied dirt campaign.', conditionSummary: 'Win 3+ dirt races with zero active injuries' },
    ],
    legacy: [
      { id: 'wa-l1', category: 'legacy', title: 'Enduring Pillar of Dirt Racing', description: 'Prove gentle wisdom outlasts fleeting bursts season after season.' },
    ],
    potentialChallenges: ['Prefers patient measured recovery rather than exhausting back-to-back speed blocks.'],
    keyRivalNames: ['Copano Rickey', 'Hokko Tarumae'],
  },
  'yaeno-muteki': {
    career: [
      { id: "ym-c1", category: 'career', title: "Win the Satsuki Sho", description: "Capture Nakayama’s 2000m Classic opener (1988).", targetRaceId: "satsuki-sho", progressTarget: 1, isMandatory: true },
      { id: "ym-c2", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Outduel Oguri Cap across Tokyo’s 2000m (1990).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "ym-c3", category: 'career', title: "Win the Kyoto Shimbun Hai", description: "Take Kyoto’s 2200m autumn Classic trial (1988).", targetRaceId: "kyoto-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "ym-c4", category: 'career', title: "Win the Naruo Kinen", description: "Show late-season toughness over middle distances (2500m in 1988; 2000m Kyoto/Hanshin G3 on the modern calendar).", targetRaceId: "naruo-kinen", progressTarget: 1, isMandatory: false },
      { id: "ym-c5", category: 'career', title: "Win the Osaka Hai", description: "Command Hanshin’s 2000m spring championship (G2 in 1989).", targetRaceId: "osaka-hai", progressTarget: 1, isMandatory: true },
      { id: "ym-c6", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish fiercely behind Sakura Chiyono O (4th in 1988).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: false },
      { id: "ym-c7", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Stand tall against Inari One & Oguri Cap (3rd in 1990).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "ym-c8", category: 'career', title: "Invincible Karateka Grit", description: "Claim 6+ graded turf victories upholding disciplined strength.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'ym-p1', category: 'personal', title: 'Gentle Moments Beyond the Dojo', description: 'Share peaceful breaks honoring both quiet kindness and fierce honor.', progressTarget: 2 },
      { id: 'ym-p2', category: 'personal', title: "Steady Brushwork & Clean Floors", description: "Practice neat sewing and calm handwriting whenever fiery fighting spirit runs warm.", progressTarget: 2 },
      { id: 'ym-p3', category: 'personal', title: 'Admit She Likes Cute Plushie Keychains', description: 'Clip a tiny soft mascot onto her gym bag beside Bamboo Memory with an honest blush.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'ym-h1', category: 'hidden', title: 'Path of Unyielding Honor', description: 'Seize Tenno Sho (Autumn) through pure clean tenacity.', conditionSummary: 'Win the Tenno Sho (Autumn) with high Guts & Respect' },
    ],
    legacy: [
      { id: 'ym-l1', category: 'legacy', title: 'Samurai Spirit of the 1988 Era', description: 'Leave a storied example of rugged courtesy and fearless finish power.' },
    ],
    potentialChallenges: ['Takes even minor tactical lapses personally; keep feedback respectful and direct.'],
    keyRivalNames: ['Sakura Chiyono O', 'Mejiro Ardan', 'Bamboo Memory'],
  },
  'yamanin-zephyr': {
    career: [
      { id: "yz-c1", category: 'career', title: "Back-to-Back Yasuda Kinen", description: "Rule Tokyo’s 1600m spring mile twice (1992 & 1993).", targetRaceId: "yasuda-kinen", progressTarget: 1, isMandatory: true },
      { id: "yz-c2", category: 'career', title: "Win the Keio Hai Spring Cup", description: "Command Tokyo’s 1400m spring G2 prep (1993).", targetRaceId: "keio-hai-spring-cup", progressTarget: 1, isMandatory: false },
      { id: "yz-c3", category: 'career', title: "Win the Tenno Sho (Autumn)", description: "Hold off Rice Shower down Tokyo’s 2000m stretch (1993).", targetRaceId: "tenno-sho-autumn", progressTarget: 1, isMandatory: true },
      { id: "yz-c4", category: 'career', title: "Challenge the Sprinters Stakes", description: "Finish boldly over Nakayama’s 1200m (2nd in 1992).", targetRaceId: "sprinters-stakes", progressTarget: 1, isMandatory: true },
      { id: "yz-c5", category: 'career', title: "Challenge the Mile Championship", description: "Stand tall against Japan’s premier milers.", targetRaceId: "mile-championship", progressTarget: 1, isMandatory: false },
      { id: "yz-c6", category: 'career', title: "Contend in the Mainichi Okan", description: "Keep breeze-light middle-distance rhythm sharp.", targetRaceId: "mainichi-okan", progressTarget: 1, isMandatory: false },
      { id: "yz-c7", category: 'career', title: "Contend in the Nakayama Kinen", description: "Test early-spring speed across 1800m.", targetRaceId: "nakayama-kinen", progressTarget: 1, isMandatory: false },
      { id: "yz-c8", category: 'career', title: "Gentle West Wind’s Three G1s", description: "Collect 5+ graded victories sweeping sprint, mile, and 2000m.", progressTarget: 5, isMandatory: false },
    ],
    personal: [
      { id: 'yz-p1', category: 'personal', title: 'Listening to the Wind Quietly', description: 'Pair peaceful contemplation with explosive race-day confidence.', progressTarget: 2 },
      { id: 'yz-p2', category: 'personal', title: "Kites & Soft Trumpet Notes", description: "Follow natural outdoor breezes flying kites and practicing gentle wind-instrument melodies.", progressTarget: 2 },
      { id: 'yz-p3', category: 'personal', title: 'Listen to Distant Chimes on Quiet Mornings', description: 'Watch early banners flutter beside Silence Suzuka before morning breezes wake the track.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'yz-h1', category: 'hidden', title: 'A Gentle Breeze Turned Storm', description: 'Win both Yasuda Kinen and Tenno Sho (Autumn) against stacked odds.', conditionSummary: 'Win 2+ championship G1s with high Wit & Power' },
    ],
    legacy: [
      { id: 'yz-l1', category: 'legacy', title: 'The Gale Beneath Quiet Skies', description: 'Prove calm spirits summon the fiercest winds when the wire draws near.' },
    ],
    potentialChallenges: ['Understated nature hides deep determination; listen closely for subtle fatigue cues.'],
    keyRivalNames: ['Daitaku Helios', 'Mejiro Palmer', 'Silence Suzuka'],
  },
  'yukino-bijin': {
    career: [
      { id: "yb-c1", category: 'career', title: "Win the Queen Stakes", description: "Claim Nakayama/Sapporo’s 1800m–2000m mares G3 (1993).", targetRaceId: "queen-stakes", progressTarget: 1, isMandatory: true },
      { id: "yb-c2", category: 'career', title: "Challenge the Oka Sho", description: "Duel Vega down Hanshin’s 1600m Classic straight (2nd in 1993).", targetRaceId: "oka-sho", progressTarget: 1, isMandatory: true },
      { id: "yb-c3", category: 'career', title: "Challenge the Yushun Himba (Oaks)", description: "Fight bravely against Vega across Tokyo’s 2400m (2nd in 1993).", targetRaceId: "yushun-himba", progressTarget: 1, isMandatory: true },
      { id: "yb-c4", category: 'career', title: "Contend in the Tulip Sho", description: "Set her sparkling hometown dreams alight in spring trials.", targetRaceId: "tulip-sho", progressTarget: 1, isMandatory: false },
      { id: "yb-c5", category: 'career', title: "Contend in the Shuka Sho", description: "Honor the modern final filly Classic at Kyoto.", targetRaceId: "shuka-sho", progressTarget: 1, isMandatory: false },
      { id: "yb-c6", category: 'career', title: "Contend in the Queen Elizabeth II Cup", description: "Step up to Kyoto’s 2200m autumn mares G1.", targetRaceId: "queen-elizabeth-ii-cup", progressTarget: 1, isMandatory: false },
      { id: "yb-c7", category: 'career', title: "Contend in the Fuchu Himba Stakes", description: "Shine in city lights at Tokyo’s mares G2.", targetRaceId: "fuchu-himba-stakes", progressTarget: 1, isMandatory: false },
      { id: "yb-c8", category: 'career', title: "Snow-Bright Country Grit", description: "Secure 3+ graded wins proving earnest heart shines anywhere.", progressTarget: 3, isMandatory: false },
    ],
    personal: [
      { id: 'yb-p1', category: 'personal', title: 'City Style, Homegrown Heart', description: 'Admire Gold City’s flair while remembering her own warmth is already radiant.', progressTarget: 2 },
      { id: 'yb-p2', category: 'personal', title: "Hot Pot Nights & Crisp Braids", description: "Share cozy hometown hot-pot dinners and skillful hair-braiding with Manhattan Cafe.", progressTarget: 2 },
      { id: 'yb-p3', category: 'personal', title: 'Send City Fashion Snapshots Back Home', description: 'Ask Gold City for styling tips and mail cheerful photos back to her Morioka family.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'yb-h1', category: 'hidden', title: 'Beauty From Pure Hard Work', description: 'Turn humble hometown hustle into a dazzling classic G1 moment.', conditionSummary: 'Win 2+ graded races with high Comfort & Trust' },
    ],
    legacy: [
      { id: 'yb-l1', category: 'legacy', title: 'Snow-Bright Star of Morioka', description: 'Be cherished forever for earnest sparkle and unshakeable hometown love.' },
    ],
    potentialChallenges: ['Gets flustered trying too hard to look glamorous; remind her authenticity shines brightest.'],
    keyRivalNames: ['Gold City', 'Manhattan Cafe'],
  },
  'zenno-rob-roy': {
    career: [
      { id: "zrr-c1", category: 'career', title: "Autumn Triple Crown Sweep", description: "Conquer Tenno Sho (Autumn), Japan Cup, and Arima Kinen (2004).", targetRaceId: "arima-kinen", targetRaceIds: ["tenno-sho-autumn","japan-cup","arima-kinen"], progressTarget: 3, isMandatory: true },
      { id: "zrr-c2", category: 'career', title: "Win the Aoba Sho", description: "Dominate Tokyo’s 2400m Derby trial (2003).", targetRaceId: "aoba-sho", progressTarget: 1, isMandatory: false },
      { id: "zrr-c3", category: 'career', title: "Win the Kobe Shimbun Hai", description: "Take Hanshin’s 2400m autumn Classic trial (2003).", targetRaceId: "kobe-shimbun-hai", progressTarget: 1, isMandatory: false },
      { id: "zrr-c4", category: 'career', title: "Challenge the Juddmonte International (UK)", description: "Duel Electrocutionist at York’s 2063m (narrow 2nd in 2005).", targetRaceId: "juddmonte-international", progressTarget: 1, isMandatory: true },
      { id: "zrr-c5", category: 'career', title: "Challenge the Tokyo Yushun (Derby)", description: "Finish fiercely behind Neo Universe (2nd in 2003).", targetRaceId: "tokyo-yushun", progressTarget: 1, isMandatory: true },
      { id: "zrr-c6", category: 'career', title: "Challenge the Tenno Sho (Spring)", description: "Chase Kyoto’s 3200m staying crown (2nd in 2004).", targetRaceId: "tenno-sho-spring", progressTarget: 1, isMandatory: false },
      { id: "zrr-c7", category: 'career', title: "Challenge the Takarazuka Kinen", description: "Run hard in Hanshin’s summer Grand Prix (3rd in 2005).", targetRaceId: "takarazuka-kinen", progressTarget: 1, isMandatory: false },
      { id: "zrr-c8", category: 'career', title: "Challenge the York Stakes Prep", description: "Experience York’s historic Knavesmire middle-distance course.", targetRaceId: "york-stakes", progressTarget: 1, isMandatory: false },
      { id: "zrr-c9", category: 'career', title: "Chronicle of a True Hero", description: "Collect 6+ graded turf victories across Japan and Britain.", progressTarget: 6, isMandatory: false },
    ],
    personal: [
      { id: 'zrr-p1', category: 'personal', title: 'Write a True Hero’s Chapter', description: 'Find quiet courage balancing classic storybooks with real-world turf battles.', progressTarget: 2 },
      { id: 'zrr-p2', category: 'personal', title: "Precise Directions & Calm Walks", description: "Guide friends cleanly on sunny dry paths and share peaceful quiet chapters with Rice Shower.", progressTarget: 2 },
      { id: 'zrr-p3', category: 'personal', title: 'Recommend Favorite Adventure Novels', description: 'Leave handwritten sticky-note reviews inside library books for Rice Shower and Sweep Tosho.', progressTarget: 3 },
    ],
    hidden: [
      { id: 'zrr-h1', category: 'hidden', title: 'Knavesmire Legend', description: 'Claim a stirring chapter in the United Kingdom beside her Trainer.', conditionSummary: 'Run or win Juddmonte International Stakes' },
    ],
    legacy: [
      { id: 'zrr-l1', category: 'legacy', title: 'Chronicle of British Valor', description: 'Leave an earnest, unforgettable tale shared across continents.' },
    ],
    potentialChallenges: ['Adapting to York’s sweeping bends and shifting island weather.'],
    keyRivalNames: ['Symboli Kris S', 'Tap Dance City', 'Sweep Tosho'],
  },
};

export const CHARACTER_OBJECTIVES_LIST: CharacterObjectivesBundle[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const explicit = EXPLICIT_OBJECTIVES_BY_ID[c.id];
    if (!explicit) {
      throw new Error(`[UmaX Update B] Missing explicit objective definition for recruitable Uma: ${c.id}`);
    }
    return {
      charId: c.id,
      name: c.name,
      career: explicit.career,
      personal: explicit.personal,
      hidden: explicit.hidden,
      legacy: explicit.legacy,
      potentialChallenges: explicit.potentialChallenges,
      keyRivalNames: explicit.keyRivalNames,
      isExplicit: true,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const CHARACTER_OBJECTIVES_BY_ID: Record<string, CharacterObjectivesBundle> =
  Object.fromEntries(CHARACTER_OBJECTIVES_LIST.map((b) => [b.charId, b]));

export function buildInitialObjectivesForTrainee(charId: string): TraineeObjective[] {
  const bundle = CHARACTER_OBJECTIVES_BY_ID[charId];
  if (!bundle) return [];
  return [
    ...bundle.career.map((o) => ({
      ...o,
      revealed: true,
      completed: false,
      progressCurrent: 0,
      completedRaceIds: o.targetRaceIds ? [] : o.completedRaceIds,
      isMandatory: o.isMandatory ?? Boolean(o.targetRaceId || o.targetRaceIds?.length),
    })),
    ...bundle.personal.map((o) => ({ ...o, revealed: true, completed: false, progressCurrent: 0 })),
    ...bundle.hidden.map((o) => ({ ...o, revealed: false, completed: false, progressCurrent: 0 })),
    ...bundle.legacy.map((o) => ({ ...o, revealed: true, completed: false, progressCurrent: 0 })),
  ];
}

export function getScoutObjectivesPreview(charId: string): {
  career: TraineeObjective[];
  personal: TraineeObjective[];
  hidden: TraineeObjective[];
  legacy: TraineeObjective[];
  keyRivalNames: string[];
  potentialChallenges: string[];
} | undefined {
  const bundle = CHARACTER_OBJECTIVES_BY_ID[charId];
  if (!bundle) return undefined;
  const initial = buildInitialObjectivesForTrainee(charId);
  return {
    career: initial.filter((o) => o.category === 'career'),
    personal: initial.filter((o) => o.category === 'personal'),
    hidden: initial.filter((o) => o.category === 'hidden'),
    legacy: initial.filter((o) => o.category === 'legacy'),
    keyRivalNames: bundle.keyRivalNames,
    potentialChallenges: bundle.potentialChallenges,
  };
}

export function validateCareerObjectivesAgainstCalendar(): {
  valid: boolean;
  totalCharacters: number;
  brokenReferences: Array<{ charId: string; objectiveId: string; raceId: string }>;
  duplicateObjectiveIds: Array<{ objectiveId: string; charIds: string[] }>;
  duplicateRaceIds: string[];
  calendarIssues: Array<{ raceId: string; issue: string }>;
} {
  const brokenReferences: Array<{ charId: string; objectiveId: string; raceId: string }> = [];
  const objSeen = new Map<string, string[]>();

  for (const bundle of CHARACTER_OBJECTIVES_LIST) {
    for (const obj of [...bundle.career, ...bundle.personal, ...bundle.hidden, ...bundle.legacy]) {
      const owners = objSeen.get(obj.id) || [];
      owners.push(bundle.charId);
      objSeen.set(obj.id, owners);
    }
    for (const obj of bundle.career) {
      if (obj.targetRaceId && !getAnyRaceById(obj.targetRaceId)) {
        brokenReferences.push({
          charId: bundle.charId,
          objectiveId: obj.id,
          raceId: obj.targetRaceId,
        });
      }
      if (Array.isArray(obj.targetRaceIds)) {
        for (const rId of obj.targetRaceIds) {
          if (!getAnyRaceById(rId)) {
            brokenReferences.push({
              charId: bundle.charId,
              objectiveId: obj.id,
              raceId: rId,
            });
          }
        }
      }
    }
  }

  const duplicateObjectiveIds: Array<{ objectiveId: string; charIds: string[] }> = [];
  for (const [objectiveId, charIds] of objSeen.entries()) {
    if (charIds.length > 1) {
      duplicateObjectiveIds.push({ objectiveId, charIds });
    }
  }

  const raceSeen = new Set<string>();
  const duplicateRaceIds: string[] = [];
  const calendarIssues: Array<{ raceId: string; issue: string }> = [];

  for (const race of ALL_RACES_CALENDAR) {
    if (!race.id || typeof race.id !== 'string') {
      calendarIssues.push({ raceId: String(race.id || '<missing>'), issue: 'Missing or invalid race id' });
      continue;
    }
    if (raceSeen.has(race.id)) {
      duplicateRaceIds.push(race.id);
    } else {
      raceSeen.add(race.id);
    }
    if (!race.name?.trim()) calendarIssues.push({ raceId: race.id, issue: 'Missing race name' });
    if (!race.racetrack?.trim()) calendarIssues.push({ raceId: race.id, issue: 'Missing racetrack' });
    if (!race.surface?.trim()) calendarIssues.push({ raceId: race.id, issue: 'Missing surface' });
    const parsedDist = parseInt(String(race.distance || '').replace(/[^0-9]/g, ''), 10);
    if (!Number.isFinite(parsedDist) || parsedDist <= 0) {
      calendarIssues.push({ raceId: race.id, issue: `Invalid distance: ${race.distance}` });
    }
    if (!Number.isInteger(race.month) || race.month < 1 || race.month > 12) {
      calendarIssues.push({ raceId: race.id, issue: `Invalid month: ${race.month}` });
    }
    if (!Number.isInteger(race.day) || race.day < 1 || race.day > 31) {
      calendarIssues.push({ raceId: race.id, issue: `Invalid day: ${race.day}` });
    }
    if ((race.country || 'Japan') === 'United States' && race.gradeSystem !== 'US-Graded') {
      calendarIssues.push({ raceId: race.id, issue: `Expected US-Graded system, got ${race.gradeSystem || 'undefined'}` });
    }
  }

  return {
    valid:
      brokenReferences.length === 0 &&
      duplicateObjectiveIds.length === 0 &&
      duplicateRaceIds.length === 0 &&
      calendarIssues.length === 0,
    totalCharacters: CHARACTER_OBJECTIVES_LIST.length,
    brokenReferences,
    duplicateObjectiveIds,
    duplicateRaceIds,
    calendarIssues,
  };
}
