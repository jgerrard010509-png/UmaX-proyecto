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
import { getAnyRaceById } from './internationalRaces.js';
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
      { id: 'ag-c1', category: 'career', title: 'Consecutive Queen Elizabeth II Cup', description: 'Capture Kyoto’s 2200m autumn filly-and-mare championship with aristocratic composure.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
      { id: 'ag-c2', category: 'career', title: 'Honor the Empress Bloodline', description: 'Contest the Shuka Sho and Yasuda Kinen-caliber turf stages carrying her mother’s towering standard.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'ag-c3', category: 'career', title: 'Prove Solo Sovereignty', description: 'Win 3 graded turf fixtures with disciplined late-straight execution.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ag-p1', category: 'personal', title: 'Quiet Paper Cranes', description: 'Carve out peaceful origami afternoons far from press scrums and camera flashes.', progressTarget: 2 },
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
      { id: 'av-c1', category: 'career', title: 'Seize the Tokyo Yushun (Derby)', description: 'Deliver a blistering late charge down Fuchu’s 2400m straight for the promise she carries.', targetRaceId: 'tokyo-yushun', progressTarget: 1, isMandatory: true },
      { id: 'av-c2', category: 'career', title: 'Clash with the 1999 Classic Rivals', description: 'Face TM Opera O and Narita Top Road across the Satsuki Sho and Kikuka Sho.', targetRaceId: 'kikuka-sho', targetRaceIds: ['satsuki-sho', 'kikuka-sho'], progressTarget: 2, isMandatory: true },
      { id: 'av-c3', category: 'career', title: 'Starlight End-Closer Mastery', description: 'Build decisive closing power across 2000m–2400m turf stages.', progressTarget: 2 },
    ],
    personal: [
      { id: 'av-p1', category: 'personal', title: 'Let the Quiet Star Shine for Two', description: 'Share calm nights reading aloud under cold skies without carrying guilt alone.', progressTarget: 2 },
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
      { id: 'ad-c1', category: 'career', title: 'Conquer Both Dirt and Turf G1s', description: 'Claim the February Stakes on sand and prove her dual-surface genius.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'ad-c2', category: 'career', title: 'Mile Championship Mastery', description: 'Outkick Japan’s premier milers with unstoppable fangirl devotion.', targetRaceId: 'mile-championship', progressTarget: 1 },
      { id: 'ad-c3', category: 'career', title: 'Tenno Sho (Autumn) Giant-Slayer', description: 'Run beside legends like TM Opera O and Meisho Doto across 2000m Tokyo turf.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
    ],
    personal: [
      { id: 'ad-p1', category: 'personal', title: 'Respectful Superfan Field Notes', description: 'Keep praising her fellow Umamusume without burning herself out juggling merch runs and practice.', progressTarget: 2 },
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
      { id: 'at-c1', category: 'career', title: 'Satsuki Sho Speed Hypothesis', description: 'Prove her astonishing acceleration theory across Nakayama’s 2000m Classic opener.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'at-c2', category: 'career', title: 'Protect the Classic Experiment', description: 'Build durability and Wit carefully enough to reach Tokyo Yushun without breaking stride.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'at-c3', category: 'career', title: 'Break Through the Physical Limit', description: 'Log 3 graded victories fueled by disciplined data rather than reckless gambles.', progressTarget: 3 },
    ],
    personal: [
      { id: 'at-p1', category: 'personal', title: 'Tea, Sweets & Health Checks', description: 'Agree to regular leg inspections and sweet-tea breaks instead of pulling all-nighters in the lab.', progressTarget: 2 },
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
      { id: 'agv-c1', category: 'career', title: 'Claim the Yushun Himba (Oaks)', description: 'Command Tokyo’s 2400m filly classic with razor-sharp pacing authority.', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'agv-c2', category: 'career', title: 'Tenno Sho (Autumn) Empress Crown', description: 'Triumph against the strongest older contenders over Tokyo’s 2000m championship.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'agv-c3', category: 'career', title: 'Sapporo Kinen Authority', description: 'Demonstrate back-to-back northern summer consistency.', targetRaceId: 'sapporo-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'agv-p1', category: 'personal', title: 'Greenhouse Sanctuary', description: 'Tend flowers quietly between Council duties and demanding workout blocks.', progressTarget: 2 },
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
      { id: 'ams-c1', category: 'career', title: 'Deliver the Shuka Sho Victory', description: 'Fulfill her mother’s cherished dream on Kyoto’s 2000m autumn filly classic.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'ams-c2', category: 'career', title: 'Rose Stakes Stepping Stone', description: 'Sharpen her sweeping late finish through Kansai’s key tiara trial.', targetRaceId: 'rose-stakes', progressTarget: 1 },
      { id: 'ams-c3', category: 'career', title: 'Challenge the 2005 Tiara Trio', description: 'Go toe-to-toe with Cesario and Rhein Kraft across classic turf distances.', rivalCharId: 'cesario', progressTarget: 2 },
    ],
    personal: [
      { id: 'ams-p1', category: 'personal', title: 'Spotless Chalkboards, Clear Mind', description: 'Balance perfectionist habits with warm encouragement beside her closest peers.', progressTarget: 2 },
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
      { id: 'ask-c1', category: 'career', title: 'Calculate the Satsuki Sho', description: 'Execute a razor-precise late surge to unlock the Classic opener.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'ask-c2', category: 'career', title: 'Conquer the Kikuka Sho', description: 'Solve Kyoto’s 3000m stamina equation and silence every skeptic.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'ask-c3', category: 'career', title: 'Chase the 7cm Margin', description: 'Push her closing burst in the Tokyo Yushun to close out every fraction.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
    ],
    personal: [
      { id: 'ask-p1', category: 'personal', title: 'Debug the Off-Track Routine', description: 'Share coding notes and low-key breaks where logic doesn’t have to stay lonely.', progressTarget: 2 },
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
      { id: 'ae-c1', category: 'career', title: 'Sweep the Fillies’ Triple Tiara', description: 'Dominate the Oka Sho, Yushun Himba, and Shuka Sho with relentless nine-crown hunger.', targetRaceId: 'shuka-sho', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'ae-c2', category: 'career', title: 'Conquer the Japan Cup', description: 'Run a blazing 2400m championship standard on Tokyo’s international turf.', targetRaceId: 'japan-cup', progressTarget: 1, isMandatory: true },
      { id: 'ae-c3', category: 'career', title: 'Illuminate the Dubai Turf', description: 'Capture Meydan’s 1800m Dubai Turf under the desert floodlights.', targetRaceId: 'dubai-turf', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'ae-p1', category: 'personal', title: 'Spot-the-Difference Breaks', description: 'Keep playful focus between fierce G1 preparations with lighthearted challenges.', progressTarget: 2 },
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
      { id: 'am-c1', category: 'career', title: 'Claim Sprinters Stakes Glory', description: 'Unleash blistering early speed on Japan’s premier 1200m sprint stage.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'am-c2', category: 'career', title: 'Outshine the 2007 Spotlight', description: 'Claim 3 victories against the bright generation anchored by Vodka and Daiwa Scarlet.', progressTarget: 3 },
      { id: 'am-c3', category: 'career', title: 'Fillies’ Revue Warm-Up', description: 'Set the tone early with a crisp 1400m dash at Hanshin.', targetRaceId: 'fillies-revue', progressTarget: 1 },
    ],
    personal: [
      { id: 'am-p1', category: 'personal', title: 'Scrapbook of Firsts', description: 'Collect everyday outings, photos, and darts challenges she can look back on anytime.', progressTarget: 2 },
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
      { id: 'bm-c1', category: 'career', title: 'Yasuda Kinen Hot-Blooded Sprint', description: 'Channel pure discipline and closing grit into Tokyo’s 1600m championship.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
      { id: 'bm-c2', category: 'career', title: 'Sprinters Stakes Showdown', description: 'Roar down Nakayama’s final straight with fearless late acceleration.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'bm-c3', category: 'career', title: 'Mile Championship Honor', description: 'Square off with Oguri Cap’s generation at Kyoto’s autumn mile showcase.', targetRaceId: 'mile-championship', progressTarget: 1 },
    ],
    personal: [
      { id: 'bm-p1', category: 'personal', title: 'Slow Down at the Lunch Table', description: 'Practice chewing properly and resting thoroughly alongside early-bird patrol duties.', progressTarget: 2 },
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
      { id: 'blv-c1', category: 'career', title: 'Craft the Sprinters Stakes Victory', description: 'Polish every start and corner into artisan 1200m precision.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'blv-c2', category: 'career', title: 'Claim the Takamatsunomiya Kinen', description: 'Complete Japan’s spring-and-autumn sprint double at Chukyo.', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'blv-c3', category: 'career', title: 'Fine-Tune Every Fraction', description: 'Win 3 sprint/mile races with disciplined pace control.', progressTarget: 3 },
    ],
    personal: [
      { id: 'blv-p1', category: 'personal', title: 'Quiet Craftsmanship Off the Track', description: 'Balance meticulous gear care with relaxed evenings away from sad films.', progressTarget: 2 },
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
      { id: 'bp-c1', category: 'career', title: 'Sprint Hero’s Debut Surge', description: 'Show fearless hero-style acceleration across 1200m–1400m turf stages.', targetRaceId: 'silk-road-stakes', progressTarget: 1 },
      { id: 'bp-c2', category: 'career', title: 'Challenge the Takamatsunomiya Kinen', description: 'Charge down Chukyo’s final straight for the fans waving cardboard capes.', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'bp-c3', category: 'career', title: 'Sprinters Stakes Finale', description: 'Face Japan’s fastest rivals in the autumn championship showdown.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
    ],
    personal: [
      { id: 'bp-p1', category: 'personal', title: 'Heroic Snack Discipline', description: 'Keep track of her lunchtime appetite alongside Akebono’s giant feasts.', progressTarget: 2 },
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
      { id: 'bh-c1', category: 'career', title: 'Victory by Formula: Kikuka Sho', description: 'Execute a spotless 3000m race plan claiming the autumn classic crown.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'bh-c2', category: 'career', title: 'Tenno Sho (Spring) Domination', description: 'Command 3200m of stamina and logic at Kyoto.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'bh-c3', category: 'career', title: 'Takarazuka Kinen Precision', description: 'Conquer Hanshin’s midsummer 2200m grand prix with unmistakable poise.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'bh-p1', category: 'personal', title: 'Haircare & Rainy-Season Calm', description: 'Laugh off humidity and tidying worries with her BNW companions.', progressTarget: 2 },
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
      { id: 'bo-c1', category: 'career', title: 'Storm the Arima Kinen', description: 'Shock Nakayama’s grand winter finale with relentless power and heart.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'bo-c2', category: 'career', title: 'Build Summer-to-Autumn Momentum', description: 'Prove consistent class across key 2000m–2400m trials like Sapporo Kinen.', targetRaceId: 'sapporo-kinen', progressTarget: 1 },
      { id: 'bo-c3', category: 'career', title: 'Three Graded Benchmarks', description: 'Win 3 domestic turf fixtures connecting fans across the grandstand.', progressTarget: 3 },
    ],
    personal: [
      { id: 'bo-p1', category: 'personal', title: 'Bonds Across Every Stable', description: 'Bring teammates together through warm encouragement and open-hearted camaraderie.', progressTarget: 2 },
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
      { id: 'bgf-c1', category: 'career', title: 'Asahi Hai Vanguard Triumph', description: 'Charge out front early as captain of the next generation’s speedsters.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'bgf-c2', category: 'career', title: 'Tenno Sho (Autumn) Breakthrough', description: 'Claim Tokyo’s 2000m championship with daring tactical fire.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'bgf-c3', category: 'career', title: 'Lead by Example on Turf', description: 'Capture 3 turf wins across Mile and Medium distances.', progressTarget: 3 },
    ],
    personal: [
      { id: 'bgf-p1', category: 'personal', title: 'Balloon Art & Harmony Breaks', description: 'Unwind with a cappella songs and creative morale boosters for the squad.', progressTarget: 2 },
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
      { id: 'bv-c1', category: 'career', title: 'Command the Classic Filly Crown', description: 'Sweep Oka Sho and Yushun Himba toward that breathtaking view ahead.', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'bv-c2', category: 'career', title: 'Tenno Sho (Autumn) Redemption', description: 'Deliver an unstoppable late burst across Tokyo’s 2000m championship.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'bv-c3', category: 'career', title: 'Japan Cup Crowning Glory', description: 'Claim 2400m supremacy in front of a roaring international Tokyo crowd.', targetRaceId: 'japan-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'bv-p1', category: 'personal', title: 'Homemade Bentos & Quiet Archery', description: 'Share thoughtful bento lunches and centered kyudo breathing sessions.', progressTarget: 2 },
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
      { id: 'clo-c1', category: 'career', title: 'Pure Straight-Line Supremacy', description: 'Unleash maximum-velocity acceleration toward the Sprinters Stakes crown.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'clo-c2', category: 'career', title: 'Blaze Through Silk Road Stakes', description: 'Set the tone for an electrifying sprint campaign with clean front speed.', targetRaceId: 'silk-road-stakes', progressTarget: 1 },
      { id: 'clo-c3', category: 'career', title: 'Outrun the Speed Ceiling', description: 'Log 3 sprint victories fueled by pure straight-line conviction.', progressTarget: 3 },
    ],
    personal: [
      { id: 'clo-p1', category: 'personal', title: 'Corridor Sweeps & Simple Goals', description: 'Keep training instructions direct and clear — quadratic equations need not apply.', progressTarget: 2 },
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
      { id: 'cd-c1', category: 'career', title: 'Dominate Domestic Dirt Prep', description: 'Showcase smooth sand speed on Japan’s premier 1600m dirt benchmark.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'cd-c2', category: 'career', title: 'Target World Dirt Championships', description: 'Build power and resilience worthy of international dirt showcases.', progressTarget: 2 },
      { id: 'cd-c3', category: 'career', title: 'Command the Project Schedule', description: 'Claim 3 high-stakes victories with sharp execution.', progressTarget: 3 },
    ],
    personal: [
      { id: 'cd-p1', category: 'personal', title: 'Leadership Beyond Checklists', description: 'Learn to trust her Trainer with risks instead of carrying every contingency alone.', progressTarget: 2 },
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
      { id: 'cs-c1', category: 'career', title: 'Conquer the Yushun Himba (Oaks)', description: 'Prove her radiant poise across Tokyo’s 2400m classic stage.', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'cs-c2', category: 'career', title: 'Triumph in the American Oaks', description: 'Cross the Pacific to Santa Anita and claim California’s premier turf G1.', targetRaceId: 'american-oaks', progressTarget: 1 },
      { id: 'cs-c3', category: 'career', title: 'Unbroken Golden Stride', description: 'Keep her classic momentum sharp across domestic and overseas outings.', progressTarget: 3 },
    ],
    personal: [
      { id: 'cs-p1', category: 'personal', title: 'Hum Warmly Before Big Flights', description: 'Balance stern race-day resolve with singing and calm travel routines.', progressTarget: 2 },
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
      { id: 'cg-c1', category: 'career', title: 'Defeat the Giants: Japan Cup', description: 'Step out of every shadow and claim Tokyo’s 2400m international crown.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'cg-c2', category: 'career', title: 'Tenno Sho (Spring) Endurance', description: 'Test iron staying power against Kitasan Black over 3200m.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'cg-c3', category: 'career', title: 'Arima Kinen Resolve', description: 'Fight relentlessly through Nakayama’s final straight for her own banner.', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'cg-p1', category: 'personal', title: 'Harbor Fishing & Quiet Confidence', description: 'Reclaim calm joy away from loud introductions and sibling comparisons.', progressTarget: 2 },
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
      { id: 'chg-c1', category: 'career', title: 'Shuka Sho Historical Chapter', description: 'Launch her grand-prix era with a commanding 2000m Kyoto classic victory.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'chg-c2', category: 'career', title: 'Takarazuka Kinen Grand Prix', description: 'Conquer Hanshin’s 2200m summer stage with unmistakable poise.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'chg-c3', category: 'career', title: 'Arima Kinen Coronation', description: 'Inscribe her name beside the legends of Nakayama’s winter finale.', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'chg-p1', category: 'personal', title: 'Chronicles of the Paddock', description: 'Share her racing history notebooks and careful scheduling with her Trainer.', progressTarget: 2 },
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
      { id: 'cr-c1', category: 'career', title: 'Back-to-Back February Stakes', description: 'Claim Tokyo’s 1600m dirt mile G1 with lucky-charm front speed.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'cr-c2', category: 'career', title: 'Champions Cup Sand Dominance', description: 'Defend her throne across Chukyo’s 1800m winter dirt showcase.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'cr-c3', category: 'career', title: 'Road to 11 Dirt Crowns', description: 'Stack 3 commanding victories keeping the Feng Shui energy sparkling.', progressTarget: 3 },
    ],
    personal: [
      { id: 'cr-p1', category: 'personal', title: 'Tidy Room, Clear Fortune', description: 'Declutter the dorm desk and tend good-luck plants between heavy dirt blocks.', progressTarget: 2 },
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
      { id: 'cbd-c1', category: 'career', title: 'Yushun Himba Silver Break', description: 'Turn every razor-close finish into gold on Tokyo’s 2400m stage.', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'cbd-c2', category: 'career', title: 'Japan Cup Floral Showdown', description: 'Go stride-for-stride with Almond Eye and Chrono Genesis across 2400m.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'cbd-c3', category: 'career', title: 'Claim Her Own G1 Bouquet', description: 'Log 3 heartfelt turf wins transforming silver heartache into glory.', progressTarget: 3 },
    ],
    personal: [
      { id: 'cbd-p1', category: 'personal', title: 'Handmade Balms & Braided Ribbons', description: 'Care for her squad’s hands and tails after tense classic campaigns.', progressTarget: 2 },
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
      { id: 'cc-c1', category: 'career', title: 'Sprinters Stakes Spotlight', description: 'Steal every camera flash across Nakayama’s 1200m autumn championship.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'cc-c2', category: 'career', title: 'Takamatsunomiya Kinen Sweep', description: 'Capture Chukyo’s spring sprint crown with effortless charm and speed.', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'cc-c3', category: 'career', title: 'Trendsetting Sprint Streak', description: 'Rack up 3 dazzling sprint/mile wins powering her Umastagram hype.', progressTarget: 3 },
    ],
    personal: [
      { id: 'cc-p1', category: 'personal', title: 'Piano Keys & Golden-Hour Selfies', description: 'Unwind off-camera and share candid smiles without performing for likes.', progressTarget: 2 },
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
      { id: 'dr-c1', category: 'career', title: 'Claim the Takamatsunomiya Kinen', description: 'Demonstrate immaculate late acceleration on Chukyo’s 1200m turf stage.', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'dr-c2', category: 'career', title: 'Sprinters Stakes Elegance', description: 'Secure autumn sprint supremacy worthy of her glorious house.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'dr-c3', category: 'career', title: 'Yasuda Kinen Precision', description: 'Test her noble poise against Tokyo’s premier 1600m championship field.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'dr-p1', category: 'personal', title: 'Fountain Pens & Quiet Chess', description: 'Exchange calm strategic matches far from loud stadium chatter.', progressTarget: 2 },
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
      { id: 'dh-c1', category: 'career', title: 'Back-to-Back Mile Championship', description: 'Blast Kyoto’s 1600m field with pure good-vibes front-running swagger!', targetRaceId: 'mile-championship', progressTarget: 1 },
      { id: 'dh-c2', category: 'career', title: 'Yasuda Kinen Hype Train', description: 'Turn Tokyo’s 1600m straight into the loudest party of the spring.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
      { id: 'dh-c3', category: 'career', title: 'Steal the Show on Turf', description: 'Win 3 Mile/Sprint races riding pure confidence and pace mastery.', progressTarget: 3 },
    ],
    personal: [
      { id: 'dh-p1', category: 'personal', title: 'Old Maid & Real Talk', description: 'Share hype Umastagram moments AND honest quieter check-ins without formal speeches.', progressTarget: 2 },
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
      { id: 'ds-c1', category: 'career', title: 'Pursue the Triple Tiara', description: 'Target the Oka Sho, Yushun Himba (Oaks), and Shuka Sho as the unmistakable #1.', targetRaceId: 'shuka-sho', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'ds-c2', category: 'career', title: 'Establish Herself as #1 Over Vodka', description: 'Stay atop her fiercely competitive rivalry with Vodka across classic distances.', rivalCharId: 'vodka', targetRaceId: 'tenno-sho-autumn', progressTarget: 1, isMandatory: true },
      { id: 'ds-c3', category: 'career', title: 'Arima Kinen Crown', description: 'Lead wire-to-wire across Nakayama’s 2500m grand finale to silence every doubt.', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'ds-p1', category: 'personal', title: 'Balance Pride & Cooperation', description: 'Learn to trust her Trainer with honest fatigue reports instead of hiding strain.', progressTarget: 2 },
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
      { id: 'df-c1', category: 'career', title: 'Takarazuka Kinen Breakout', description: 'Outkick every towering favorite across Hanshin’s 2200m midsummer grand prix.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'df-c2', category: 'career', title: 'Stand Beside the 2001 Trio', description: 'Battle Jungle Pocket, Agnes Tachyon, and Manhattan Cafe in classic turf stages.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'df-c3', category: 'career', title: 'Prove Her Own Steadfast Stride', description: 'Claim 3 solid graded wins showing quiet resilience beats flashiness.', progressTarget: 3 },
    ],
    personal: [
      { id: 'df-p1', category: 'personal', title: 'Pick an Outfit She Truly Loves', description: 'Help her make confident choices for herself without deferring to everyone else.', progressTarget: 2 },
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
      { id: 'dht-c1', category: 'career', title: 'Mile Queen’s Spring Sparkle', description: 'Challenge the elite 1600m stage from Oka Sho through Victoria Mile.', targetRaceId: 'victoria-mile', progressTarget: 1 },
      { id: 'dht-c2', category: 'career', title: 'Shine Among the 2005 Fillies', description: 'Stand toe-to-toe with Rhein Kraft, Cesario, and Air Messiah.', rivalCharId: 'rhein-kraft', progressTarget: 2 },
      { id: 'dht-c3', category: 'career', title: 'Fuchu Turf Elegance', description: 'Earn 3 crisp turf victories with confident pacing.', progressTarget: 3 },
    ],
    personal: [
      { id: 'dht-p1', category: 'personal', title: 'Acoustic Guitar & Tail Care', description: 'Improvise relaxed songs after sharp sprint-and-mile conditioning days.', progressTarget: 2 },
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
      { id: 'dt-c1', category: 'career', title: 'Undefeated Triple Tiara Dream', description: 'Target Oka Sho, Yushun Himba, and Shuka Sho with fearless natural grace.', targetRaceId: 'yushun-himba', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'dt-c2', category: 'career', title: 'Complete the Shuka Sho Crown', description: 'Surge past every challenger down Kyoto’s 2000m autumn curve.', targetRaceId: 'shuka-sho', progressTarget: 1, isMandatory: true },
      { id: 'dt-c3', category: 'career', title: 'Stand Tall Against Champions', description: 'Test her resolve on Japan Cup-level 2400m turf.', targetRaceId: 'japan-cup', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'dt-p1', category: 'personal', title: 'Sketchbooks in the Quiet Meadow', description: 'Capture animals and plants on paper far from social media notifications.', progressTarget: 2 },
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
      { id: 'dj-c1', category: 'career', title: 'Arima Kinen Grand Prix Mastery', description: 'Deliver a razor-clean closing strike across Nakayama’s 2500m winter test.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'dj-c2', category: 'career', title: 'Takarazuka Kinen Summer Conquest', description: 'Claim Hanshin’s 2200m grand prix with chilling composure.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'dj-c3', category: 'career', title: 'Asahi Hai Early Promise', description: 'Establish her quiet dominance from her juvenile mile debut.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
    ],
    personal: [
      { id: 'dj-p1', category: 'personal', title: 'Carefully Packed Quiet Hours', description: 'Share thoughtful, unhurried tea conversations free of deceit or rush.', progressTarget: 2 },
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
      { id: 'dm-c1', category: 'career', title: 'Seize the Satsuki Sho', description: 'Rip around Nakayama’s fourth turn with crushing generational power.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'dm-c2', category: 'career', title: 'Claim the Tokyo Yushun (Derby)', description: 'Confirm her bloodline supremacy across Fuchu’s 2400m straight.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'dm-c3', category: 'career', title: 'Dual-Classic Dominance', description: 'Match Kitasan Black across Japan’s fiercest championship stages.', rivalCharId: 'kitasan-black', progressTarget: 2 },
    ],
    personal: [
      { id: 'dm-p1', category: 'personal', title: 'Master Mornings Beyond the Track', description: 'Relax over simple breakfasts (even imperfectly cracked eggs) alongside tough drills.', progressTarget: 2 },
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
      { id: 'drd-c1', category: 'career', title: 'Back-to-Back Mile Championship', description: 'Unleash her sacred last-second blade down Kyoto’s 1600m straight.', targetRaceId: 'mile-championship', progressTarget: 1 },
      { id: 'drd-c2', category: 'career', title: 'Sprinters Stakes Flash Finish', description: 'Carve straight through the outer pack across Nakayama’s 1200m sprint.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'drd-c3', category: 'career', title: 'Sharpen the Finishing Strike', description: 'Claim 3 explosive Turf victories from dead last to first.', progressTarget: 3 },
    ],
    personal: [
      { id: 'drd-p1', category: 'personal', title: 'Romance Drama Reviews & Garden Weeding', description: 'Channel earnest chivalry into relaxed hobbies between intense mile sessions.', progressTarget: 2 },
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
      { id: 'eff-c1', category: 'career', title: 'Claim the Satsuki Sho', description: 'Assert classic authority through crisp Nakayama 2000m pacing.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'eff-c2', category: 'career', title: 'Tenno Sho (Autumn) Sovereignty', description: 'Outduel the older G1 titans across Tokyo’s 2000m showcase.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'eff-c3', category: 'career', title: 'Arima Kinen Coronation', description: 'Seal her breakthrough season atop Nakayama’s 2500m winter grand prix.', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'eff-p1', category: 'personal', title: 'Destiny Chosen by Hand', description: 'Balance lofty family heritage with quiet moments choosing her own path.', progressTarget: 2 },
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
      { id: 'ef-c1', category: 'career', title: 'Execute the Tokyo Yushun (Derby)', description: 'Deliver a razor-timed 2400m finish straight out of her master timetable.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'ef-c2', category: 'career', title: 'Tenno Sho (Autumn) Precision', description: 'Claim Tokyo’s 2000m championship right on the scheduled second.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'ef-c3', category: 'career', title: 'Clockwork Consistency', description: 'Log 3 domestic graded victories honoring meticulous preparation.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ef-p1', category: 'personal', title: 'Five Minutes Off-Schedule', description: 'Allow herself a spontaneous coffee break without rewriting her entire planner.', progressTarget: 2 },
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
      { id: 'ecp-c1', category: 'career', title: 'Conquer the Japan Cup', description: 'Unleash fearless versatility on Tokyo’s international 2400m turf.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'ecp-c2', category: 'career', title: 'Grand Prix de Saint-Cloud', description: 'Claim France’s historic 2400m summer benchmark in commanding fashion.', targetRaceId: 'grand-prix-de-saint-cloud', progressTarget: 1 },
      { id: 'ecp-c3', category: 'career', title: 'Challenge the Arc de Triomphe', description: 'Go toe-to-toe with Europe’s best at ParisLongchamp.', targetRaceId: 'prix-arc-de-triomphe', progressTarget: 1 },
    ],
    personal: [
      { id: 'ecp-p1', category: 'personal', title: 'Fiesta Spirit Everywhere', description: 'Keep camp morale electric through tough overseas prep without forgetting recovery.', progressTarget: 2 },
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
      { id: 'epi-c1', category: 'career', title: 'Dominate the Kikuka Sho', description: 'Unleash thunderous staying power over Kyoto’s 3000m autumn classic.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'epi-c2', category: 'career', title: 'Command the Japan Cup', description: 'Blast four lengths clear on Tokyo’s 2400m international showdown.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'epi-c3', category: 'career', title: 'Harness the Runaway Fire', description: 'Channel fierce energy into 3 disciplined graded victories.', progressTarget: 3 },
    ],
    personal: [
      { id: 'epi-p1', category: 'personal', title: 'Sailing Breezes & Good Traits', description: 'Celebrate teammates’ bright qualities while practicing calm breathing before the gate.', progressTarget: 2 },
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
      { id: 'ec-c1', category: 'career', title: 'February Stakes Sand Rule', description: 'Take control early and dominate Tokyo’s 1600m dirt championship.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'ec-c2', category: 'career', title: 'Champions Cup Grit', description: 'Stare down every dirt contender across Chukyo’s 1800m winter showcase.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'ec-c3', category: 'career', title: 'Tough Dirt Streak', description: 'Earn 3 dirt victories proving nobody pushes her off the rail.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ec-p1', category: 'personal', title: 'Clean Room, Steady Temper', description: 'Channel restless defiance into tidy focus and dice-stacking patience.', progressTarget: 2 },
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
      { id: 'fnm-c1', category: 'career', title: 'Defend the Tenno Sho (Spring)', description: 'Stand unyielding across Kyoto’s grueling 3200m marathon classic.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'fnm-c2', category: 'career', title: 'Nikkei Sho Patrol', description: 'Showcase textbook stamina discipline across Nakayama’s 2500m trial.', targetRaceId: 'nikkei-sho', progressTarget: 1 },
      { id: 'fnm-c3', category: 'career', title: 'Outlast Gold Ship’s Chaos', description: 'Hold iron composure through 3 major turf battles.', rivalCharId: 'gold-ship', progressTarget: 3 },
    ],
    personal: [
      { id: 'fnm-p1', category: 'personal', title: 'Calligraphy & Thank-You Letters', description: 'Write sincere letters of appreciation between keeping order around her wilder siblings.', progressTarget: 2 },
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
      { id: 'fm-c1', category: 'career', title: 'Claim the Shuka Sho', description: 'Float effortlessly past the pack on Kyoto’s 2000m autumn classic.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'fm-c2', category: 'career', title: 'Queen Elizabeth II Cup Grace', description: 'Add another sparkling jewel over Kyoto’s 2200m turf championship.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
      { id: 'fm-c3', category: 'career', title: 'Make Every Race a Memory', description: 'Capture 3 turf wins savoring Japan’s grandest stadiums.', progressTarget: 3 },
    ],
    personal: [
      { id: 'fm-p1', category: 'personal', title: 'Student Days Beyond Royal Duties', description: 'Collect ordinary cafeteria outings and campus adventures she’ll cherish forever.', progressTarget: 2 },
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
      { id: 'fy-c1', category: 'career', title: 'Command the UAE Derby', description: 'Assert global dirt authority at Meydan’s 1900m desert classic.', targetRaceId: 'uae-derby', progressTarget: 1 },
      { id: 'fy-c2', category: 'career', title: 'Chase the Saudi Cup', description: 'Face the world’s top sand champions under Riyadh’s dusk lights.', targetRaceId: 'saudi-cup', progressTarget: 1 },
      { id: 'fy-c3', category: 'career', title: 'Build Global Dirt Credibility', description: 'Target North America’s premier dirt showdown alongside her overseas campaign.', targetRaceId: 'breeders-cup-classic', progressTarget: 1 },
    ],
    personal: [
      { id: 'fy-p1', category: 'personal', title: 'Fearless Style Across Time Zones', description: 'Stay composed and upbeat through back-to-back desert travel windows.', progressTarget: 2 },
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
      { id: 'fk-c1', category: 'career', title: 'Claim the Asahi Hai Futurity', description: 'Charm the entire stadium with flawless juvenile mile command.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'fk-c2', category: 'career', title: 'Yayoi Sho Stagecraft', description: 'Deliver a dazzling prelude across Nakayama’s 2000m turf.', targetRaceId: 'yayoi-sho', progressTarget: 1 },
      { id: 'fk-c3', category: 'career', title: 'Protect the Unfinished Classic', description: 'Stay healthy and radiant across 3 graded performances.', progressTarget: 3 },
    ],
    personal: [
      { id: 'fk-p1', category: 'personal', title: 'Playful Magic Off the Clock', description: 'Keep delighting dormmates with clever surprises while resting her own legs cleanly.', progressTarget: 2 },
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
      { id: 'fur-c1', category: 'career', title: 'Champion the Dirt Circuit', description: 'Showcase tireless Funabashi pride across Tokyo’s 1600m dirt G1.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'fur-c2', category: 'career', title: 'Champions Cup Endurance', description: 'Outlast heavy winter sand rivals down Chukyo’s tough 1800m lane.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'fur-c3', category: 'career', title: 'Iron Will of Chiba', description: 'Collect 3 hard-fought victories worthy of her hometown banner.', progressTarget: 3 },
    ],
    personal: [
      { id: 'fur-p1', category: 'personal', title: 'Handmade Funabashi Tour', description: 'Share her hand-drawn hometown map and quiet pride with her Trainer.', progressTarget: 2 },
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
      { id: 'fp-c1', category: 'career', title: 'Queen Elizabeth II Cup Glory', description: 'Bloom fiercely across Kyoto’s 2200m autumn championship.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1, isMandatory: true },
      { id: 'fp-c2', category: 'career', title: 'Chasing the 2006 Tiara Field', description: 'Test her late surge in the Shuka Sho and Yushun Himba.', targetRaceId: 'shuka-sho', targetRaceIds: ['yushun-himba', 'shuka-sho'], progressTarget: 2, isMandatory: true },
      { id: 'fp-c3', category: 'career', title: 'Marshmallow Heart, Iron Kick', description: 'Win 3 turf races combining soft poise with sharp acceleration.', progressTarget: 3 },
    ],
    personal: [
      { id: 'fp-p1', category: 'personal', title: 'Gentle Hopes & Quick-Changes', description: 'Keep practice encouraging and bright without overly harsh lecturing.', progressTarget: 2 },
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
      { id: 'gd-c1', category: 'career', title: 'Command the Triple Tiara', description: 'Dominate the Oka Sho, Yushun Himba, and Shuka Sho with unyielding strength.', targetRaceId: 'shuka-sho', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'gd-c2', category: 'career', title: 'Conquer the Japan Cup', description: 'Assert absolute supremacy across Tokyo’s 2400m championship turf.', targetRaceId: 'japan-cup', progressTarget: 1, isMandatory: true },
      { id: 'gd-c3', category: 'career', title: 'Dubai Sheema Classic Glory', description: 'Travel to Meydan in the UAE and claim the 2410m Dubai Sheema Classic.', targetRaceId: 'dubai-sheema-classic', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'gd-p1', category: 'personal', title: 'Grace Beyond Power', description: 'Discover rare moments of genuine ease where she does not need steel armor.', progressTarget: 2 },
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
      { id: 'gc-c1', category: 'career', title: 'Hanshin Juvenile Fillies Crown', description: 'Prove she is more than a magazine cover from her very first major stage.', targetRaceId: 'hanshin-juvenile-fillies', progressTarget: 1 },
      { id: 'gc-c2', category: 'career', title: 'Silky Late Turf Surge', description: 'Capture 3 graded turf fixtures with cool poise and blazing finish.', progressTarget: 3 },
      { id: 'gc-c3', category: 'career', title: 'Autumn Championship Test', description: 'Challenge the elite across Kyoto’s 1600m Mile Championship.', targetRaceId: 'mile-championship', progressTarget: 1 },
    ],
    personal: [
      { id: 'gc-p1', category: 'personal', title: 'Morning Alarms & Honest Mirrors', description: 'Build dependable sleep routines while shedding shallow modeling expectations.', progressTarget: 2 },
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
      { id: 'gs-c1', category: 'career', title: 'Stayer’s Grand Stage', description: 'Unleash her iconic late surge in Kikuka Sho and Tenno Sho (Spring).', targetRaceId: 'kikuka-sho', targetRaceIds: ['kikuka-sho', 'tenno-sho-spring'], progressTarget: 2, isMandatory: true },
      { id: 'gs-c2', category: 'career', title: 'Takarazuka Kinen Showstopper', description: 'Shock Hanshin’s 2200m summer crowd on her own unpredictable terms.', targetRaceId: 'takarazuka-kinen', progressTarget: 1, isMandatory: true },
      { id: 'gs-c3', category: 'career', title: 'Arima Kinen Finale', description: 'Deliver an unforgettable winter victory that keeps fans guessing till the wire.', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'gs-p1', category: 'personal', title: 'Keep Practice Unpredictably Fun', description: 'Mix varied recreation outings so boredom never derails her focus.', progressTarget: 2 },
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
      { id: 'ga-c1', category: 'career', title: 'Dominate the Mile Double', description: 'Blast away the field in both Yasuda Kinen and Mile Championship.', targetRaceId: 'mile-championship', targetRaceIds: ['yasuda-kinen', 'mile-championship'], progressTarget: 2, isMandatory: true },
      { id: 'ga-c2', category: 'career', title: 'Sprinters Stakes Lightning', description: 'Drop to 1200m and mow down the pack down Nakayama’s final straight.', targetRaceId: 'sprinters-stakes', progressTarget: 1, isMandatory: true },
      { id: 'ga-c3', category: 'career', title: 'Victoria Mile Radiance', description: 'Shine effortlessly across Tokyo’s 1600m spring championship.', targetRaceId: 'victoria-mile', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'ga-p1', category: 'personal', title: 'Soft-Serve Swirls & Team Energy', description: 'Keep post-practice morale bright with sporty games and cheerful chatter.', progressTarget: 2 },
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
      { id: 'gw-c1', category: 'career', title: 'Arima Kinen Winter Sovereignty', description: 'Claim Nakayama’s 2500m grand finale with serene steel.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'gw-c2', category: 'career', title: 'Takarazuka Kinen Duel', description: 'Best Special Week in Hanshin’s electric 2200m midsummer showdown.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'gw-c3', category: 'career', title: 'Asahi Hai Early Promise', description: 'Establish her quiet dominance over the Golden Generation right away.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
    ],
    personal: [
      { id: 'gw-p1', category: 'personal', title: 'Wagashi, Tea & Karuta Discipline', description: 'Share calm cultural afternoons that honor patience and precision.', progressTarget: 2 },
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
      { id: 'hu-c1', category: 'career', title: 'Finish Every Race With a Smile', description: 'Run 3 spirited Dirt fixtures giving every single fan in the stands a reason to cheer!', progressTarget: 3 },
      { id: 'hu-c2', category: 'career', title: 'Challenge the February Stakes', description: 'Step onto Tokyo’s 1600m dirt G1 stage carrying Kochi’s hopes and unstoppable heart.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'hu-c3', category: 'career', title: 'Earn Her Shining First Victory', description: 'Surprise the whole academy by crossing the wire in first place together!', progressTarget: 1 },
    ],
    personal: [
      { id: 'hu-p1', category: 'personal', title: 'Carrot Snacks & High-Fives', description: 'Keep practice bright, fun, and full of joyful encouragement alongside King Halo and friends.', progressTarget: 2 },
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
      { id: 'ha-c1', category: 'career', title: 'Sprinters Stakes Buono Bash', description: 'Thunder down Nakayama’s 1200m straight with colossal stride power!', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'ha-c2', category: 'career', title: 'Dominate the Silk Road Stage', description: 'Deliver a sparkling winter sprint victory fueling her championship campaign.', targetRaceId: 'silk-road-stakes', progressTarget: 1 },
      { id: 'ha-c3', category: 'career', title: 'Big Heart, Big Speed', description: 'Log 3 cheerful graded victories across Sprint and Mile turf.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ha-p1', category: 'personal', title: 'Buono Recovery Banquets', description: 'Share joyful home-cooked meals with teammates while keeping weight pacing smart.', progressTarget: 2 },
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
      { id: 'ham-c1', category: 'career', title: 'Queen Elizabeth II Cup Showdown', description: 'Unleash fierce End-Closer power across Kyoto’s 2200m autumn championship.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
      { id: 'ham-c2', category: 'career', title: 'Hanshin Juvenile Fillies Statement', description: 'Claim the juvenile turf crown announcing Miho Dorm’s fiery ace.', targetRaceId: 'hanshin-juvenile-fillies', progressTarget: 1 },
      { id: 'ham-c3', category: 'career', title: 'Challenge Narita Brian Head-On', description: 'Face the fiercest rival of her generation without backing down an inch.', rivalCharId: 'narita-brian', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'ham-p1', category: 'personal', title: 'Dorm Leader Off the Clock', description: 'Let someone else cook dinner once in a while so she can actually rest her legs.', progressTarget: 2 },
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
      { id: 'hm-c1', category: 'career', title: 'Shock the Kikuka Sho', description: 'Turn an ordinary slow morning into an extraordinary 3000m Classic upset!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'hm-c2', category: 'career', title: 'Tenno Sho (Spring) Miracle', description: 'Outlast Kyoto’s brutal 3200m stamina test on pure heart.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'hm-c3', category: 'career', title: 'Takarazuka Kinen Believer', description: 'Claim Hanshin’s 2200m summer grand prix proving miracles happen twice.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'hm-p1', category: 'personal', title: 'Honest Naps & Steady Effort', description: 'Balance her wonderfully laid-back rhythm with just enough prep to surprise everyone.', progressTarget: 2 },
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
      { id: 'ht-c1', category: 'career', title: 'Represent Tomakomai at February Stakes', description: 'Carry her hometown banner across Tokyo’s 1600m premier dirt G1.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'ht-c2', category: 'career', title: 'Champions Cup Sand Dominance', description: 'Claim Chukyo’s 1800m winter dirt crown with grounded grit.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'ht-c3', category: 'career', title: 'Iron Dirt Consistency', description: 'Rack up 3 commanding dirt victories shining brighter than stadium floodlights.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ht-p1', category: 'personal', title: 'Hometown Tourism Broadcasts', description: 'Share Tomakomai pride and calm study notes between intense sand sessions.', progressTarget: 2 },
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
      { id: 'id-c1', category: 'career', title: 'Takarazuka Kinen Iron Grit', description: 'Test extraordinary durability against the toughest 2200m summer field.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'id-c2', category: 'career', title: 'Yasuda Kinen Precision', description: 'Showcase adaptable Mile pacing at Tokyo with spotless control.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
      { id: 'id-c3', category: 'career', title: 'Iron-Horse Durability Streak', description: 'Win 3 races cleanly while keeping her body free of injury.', progressTarget: 3 },
    ],
    personal: [
      { id: 'id-p1', category: 'personal', title: 'Structured Notebooks & Quiet Walks', description: 'Organize clear training metrics while sharing relaxed off-duty afternoons.', progressTarget: 2 },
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
      { id: 'io-c1', category: 'career', title: 'Tenno Sho (Spring) Lightning', description: 'Outlast Kyoto’s 3200m marathon with pure Edo-born spirit!', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'io-c2', category: 'career', title: 'Takarazuka Kinen Showdown', description: 'Charge past Oguri Cap’s generation across Hanshin’s 2200m summer stage.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'io-c3', category: 'career', title: 'Arima Kinen Festival Finale', description: 'Deliver an electric winter triumph on Nakayama’s grand oval.', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'io-p1', category: 'personal', title: 'Old-Town Lantern Walks', description: 'Share lively Edo stories and hearty street-food outings with her squad.', progressTarget: 2 },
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
      { id: 'if-c1', category: 'career', title: 'Tokyo Yushun (Derby) Front Charge', description: 'Lead 190,000 roaring voices wire-to-wire down Fuchu’s 2400m straight!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'if-c2', category: 'career', title: 'Asahi Hai Juvenile Spark', description: 'Claim early front-runner acclaim before the classic spring campaign.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'if-c3', category: 'career', title: 'Run Strong for Family', description: 'Log 3 disciplined Front-Runner wins without burning out.', progressTarget: 3 },
    ],
    personal: [
      { id: 'if-p1', category: 'personal', title: 'Rest Between Part-Time Shifts', description: 'Ensure she actually rests instead of juggling chores, family duties, and heavy sprints.', progressTarget: 2 },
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
      { id: 'jp-c1', category: 'career', title: 'Roar Across the Tokyo Yushun', description: 'Unleash an earth-shaking late charge claiming the 2400m Derby!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'jp-c2', category: 'career', title: 'Conquer the Japan Cup', description: 'Outkick the toughest global challengers under Fuchu’s autumn sky.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'jp-c3', category: 'career', title: 'Outrun the 2001 Golden Quartet', description: 'Clash fiercely with Agnes Tachyon, Manhattan Cafe, and Dantsu Flame.', rivalCharId: 'agnes-tachyon', progressTarget: 2 },
    ],
    personal: [
      { id: 'jp-p1', category: 'personal', title: 'Steady Fire Beyond Bravado', description: 'Channel fierce restlessness into sharp timing instead of blind sprints.', progressTarget: 2 },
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
      { id: 'ksm-c1', category: 'career', title: 'Deliver the Swan-Song Sprint', description: 'Channel quiet grace into a breathtaking victory in the Sprinters Stakes.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'ksm-c2', category: 'career', title: 'Takamatsunomiya Kinen Precision', description: 'Show smooth, effortless acceleration across Chukyo’s 1200m sprint.', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'ksm-c3', category: 'career', title: 'Run Safely, Shine Gently', description: 'Win 3 Sprint/Mile fixtures while safeguarding her health at every turn.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ksm-p1', category: 'personal', title: 'Kindness Shared Quietly', description: 'Take calm restorative breaks alongside Helios and Ruby without overextending.', progressTarget: 2 },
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
      { id: 'ka-c1', category: 'career', title: 'Topple the Undefeated: Japan Cup', description: 'Pull off a thunderous front-running victory silencing every giant!', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'ka-c2', category: 'career', title: 'Takarazuka Kinen Charge', description: 'Command Hanshin’s 2200m summer stage with fearless early pace.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'ka-c3', category: 'career', title: 'Challenge the Dual Titans', description: 'Take the fight straight to Mr. C.B. and Symboli Rudolf across 2000m–2400m.', rivalCharId: 'symboli-rudolf', progressTarget: 2 },
    ],
    personal: [
      { id: 'ka-p1', category: 'personal', title: 'Simple Meals & Honest Grit', description: 'Keep her feet grounded and spirits blazing between monumental G1 showdowns.', progressTarget: 2 },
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
      { id: 'kp-c1', category: 'career', title: 'Yushun Himba Royal Decree', description: 'Blast down Tokyo’s 2400m classic straight with princess-worthy power!', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'kp-c2', category: 'career', title: 'Shuka Sho Tiara Battle', description: 'Charge hard through Kyoto’s 2000m final turn refusing to lose an inch.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'kp-c3', category: 'career', title: 'Three Fiery Victories', description: 'Prove a princess conquers the track through relentless strength.', progressTarget: 3 },
    ],
    personal: [
      { id: 'kp-p1', category: 'personal', title: 'Fairytale Grace & Clean Tackles', description: 'Practice gentle etiquette alongside her unstoppable spitfire enthusiasm.', progressTarget: 2 },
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
      { id: 'kh-c1', category: 'career', title: 'Takamatsunomiya Kinen Crown', description: 'Silence every sneer by conquering Chukyo’s 1200m sprint G1 in style!', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'kh-c2', category: 'career', title: 'Stand Proud Against the Classics', description: 'Test her unbreakable pride across Mile and Medium stages beside the Golden Era.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'kh-c3', category: 'career', title: 'First-Rate Victory Streak', description: 'Claim 3 hard-earned wins proving royalty is earned on the turf.', progressTarget: 3 },
    ],
    personal: [
      { id: 'kh-p1', category: 'personal', title: 'Running for Her Own Applause', description: 'Release the sting of her mother’s expectations and celebrate her own triumph.', progressTarget: 2 },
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
      { id: 'ksk-c1', category: 'career', title: 'Claim the Kikuka Sho Miracle', description: 'Defy grueling weather and 3000m stamina demands at Kyoto!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'ksk-c2', category: 'career', title: 'Japan Cup Record Pace', description: 'Push relentlessly from the front across Tokyo’s 2400m international showdown.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'ksk-c3', category: 'career', title: 'Forge a Bold Racing Canvas', description: 'Log 3 graded turf performances that inspire fans worldwide.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ksk-p1', category: 'personal', title: 'Creative Sketches & Clear Pace', description: 'Channel passionate creative energy into disciplined pacing rather than burning out early.', progressTarget: 2 },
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
      { id: 'kb-c1', category: 'career', title: 'Kick Off the Festival: Kikuka Sho', description: 'Claim Kyoto’s 3000m classic crown to launch her legendary G1 run.', targetRaceId: 'kikuka-sho', progressTarget: 1, isMandatory: true },
      { id: 'kb-c2', category: 'career', title: 'Tenno Sho Double Crown', description: 'Dominate both staying endurance (Spring 3200m) and championship speed (Autumn 2000m).', targetRaceId: 'tenno-sho-spring', targetRaceIds: ['tenno-sho-spring', 'tenno-sho-autumn'], progressTarget: 2, isMandatory: true },
      { id: 'kb-c3', category: 'career', title: 'Arima Kinen Grand Finale', description: 'Close out Nakayama’s 2500m winter festival with thunderous cheers!', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'kb-p1', category: 'personal', title: 'Neighborhood Errands & Rest Days', description: 'Balance helping every friend on campus with resting her own hard-working legs.', progressTarget: 2 },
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
      { id: 'lgt-c1', category: 'career', title: 'Asahi Hai Juvenile Breakthrough', description: 'Stun the mile field early and announce a fierce new classic contender.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'lgt-c2', category: 'career', title: 'Satsuki Sho Record Dash', description: 'Storm Nakayama’s 2000m classic opener with blistering speed and poise.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'lgt-c3', category: 'career', title: 'Yasuda Kinen Comeback Glory', description: 'Control the pace wire-to-wire across Tokyo’s 1600m mile championship.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'lgt-p1', category: 'personal', title: 'Patience Through Long Droughts', description: 'Stay resilient and proud through quiet seasons before hitting peak form again.', progressTarget: 2 },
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
      { id: 'loy-c1', category: 'career', title: 'Yushun Himba Classic Crown', description: 'Sparkle undefeated across Tokyo’s 2400m filly championship.', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'loy-c2', category: 'career', title: 'Breeders’ Cup Filly & Mare Turf', description: 'Deliver a historic overseas triumph in North America.', targetRaceId: 'breeders-cup-filly-mare-turf', progressTarget: 1 },
      { id: 'loy-c3', category: 'career', title: 'Hong Kong Cup Crown', description: 'Close the global season atop Sha Tin’s flagship 2000m G1.', targetRaceId: 'hk-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'loy-p1', category: 'personal', title: 'Grace Across Every Time Zone', description: 'Keep livestream cheer high while protecting real sleep before long-haul flights.', progressTarget: 2 },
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
      { id: 'll-c1', category: 'career', title: 'Hanshin Juvenile Fillies Spark', description: 'Bloom bright as a winter flower claiming her first G1 crown.', targetRaceId: 'hanshin-juvenile-fillies', progressTarget: 1 },
      { id: 'll-c2', category: 'career', title: 'Osaka Hai Breakthrough', description: 'Beat older champions across Hanshin’s crisp 2000m spring test.', targetRaceId: 'osaka-hai', progressTarget: 1 },
      { id: 'll-c3', category: 'career', title: 'Queen Elizabeth II Cup Double', description: 'Reign serenely over Kyoto’s 2200m autumn championship.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'll-p1', category: 'personal', title: 'Patience Through Every Winter', description: 'Trust steady conditioning and quiet hope even when rivalries run fierce.', progressTarget: 2 },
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
      { id: 'mc-c1', category: 'career', title: 'Conquer the Kikuka Sho', description: 'Build stamina mastery to run down Kyoto’s 3000m autumn classic.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'mc-c2', category: 'career', title: 'Tenno Sho (Spring) Endurance', description: 'Follow her quiet pace through Kyoto’s grueling 3200m test.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'mc-c3', category: 'career', title: 'Arima Kinen Midnight Surge', description: 'Catch the elusive shadow ahead under Nakayama’s winter twilight.', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'mc-p1', category: 'personal', title: 'Quiet Coffee Rituals', description: 'Share calm rest days and warm pour-overs that keep her body grounded.', progressTarget: 2 },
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
      { id: 'ml-c1', category: 'career', title: 'Build Domestic Dirt Stamina', description: 'Win 2 races sharpening her surging finish for the world dirt stage.', progressTarget: 2 },
      { id: 'ml-c2', category: 'career', title: 'Challenge Champions Cup Sand', description: 'Sharpen tough dirt resolve against Japan’s winter sand veterans.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'ml-c3', category: 'career', title: 'Breeders’ Cup Distaff Upset', description: 'Defy every odd in North America’s premier dirt showcase.', targetRaceId: 'breeders-cup-distaff', progressTarget: 1 },
    ],
    personal: [
      { id: 'ml-p1', category: 'personal', title: 'Quiet Confidence Beyond the Puppet', description: 'Speak her own bold dreams aloud without hiding behind shy jokes.', progressTarget: 2 },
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
      { id: 'mz-c1', category: 'career', title: 'Asahi Hai Futurity Demolition', description: 'Roar out of the gate leaving the whole field in her stylish rearview mirror!', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'mz-c2', category: 'career', title: 'Unbeaten Coastal Drive', description: 'Run 3 blistering front-running races with pure horsepower and charm.', progressTarget: 3 },
      { id: 'mz-c3', category: 'career', title: 'Yasuda Kinen Speed Show', description: 'Share her classic thrill on Tokyo’s wide 1600m straightaway.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'mz-p1', category: 'personal', title: 'Retro Tunes & Fresh Cruises', description: 'Enjoy relaxed drives and keep younger classmates smiling with groovy advice.', progressTarget: 2 },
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
      { id: 'ms-c1', category: 'career', title: 'Takarazuka Kinen Marvelous Day', description: 'Deliver a dazzling midsummer 2200m win radiating pure optimism!', targetRaceId: 'takarazuka-kinen', progressTarget: 1, isMandatory: true },
      { id: 'ms-c2', category: 'career', title: 'Challenge the Autumn Classics', description: 'Square off across Tenno Sho (Autumn) and Arima Kinen with sparkling energy.', targetRaceId: 'tenno-sho-autumn', targetRaceIds: ['tenno-sho-autumn', 'arima-kinen'], progressTarget: 2, isMandatory: true },
      { id: 'ms-c3', category: 'career', title: 'Spread Three Marvelous Victories', description: 'Lift the entire stadium’s spirit through joyful winning consistency.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ms-p1', category: 'personal', title: 'Marvelous Mood Check-Ins', description: 'Keep her sunny worldview balanced with real hydration and sleep.', progressTarget: 2 },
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
      { id: 'mfk-c1', category: 'career', title: 'Fortune Favors the Kikuka Sho', description: 'Ride pure faith and surprising stamina through Kyoto’s 3000m classic!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'mfk-c2', category: 'career', title: 'Kobe Shimbun Hai Omen', description: 'Unlock autumn classic momentum with a bold trial breakthrough.', targetRaceId: 'kobe-shimbun-hai', progressTarget: 1 },
      { id: 'mfk-c3', category: 'career', title: 'Make Her Own Good Luck', description: 'Capture 3 turf wins fueled by earnest effort — not just omikuji slips.', progressTarget: 3 },
    ],
    personal: [
      { id: 'mfk-p1', category: 'personal', title: 'Shrine Visits Without Panicking', description: 'Learn to laugh off minor misfortunes and trust real training progress.', progressTarget: 2 },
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
      { id: 'mth-c1', category: 'career', title: 'Stand Proud in the Classics', description: 'Chase every step of the classic route with unforgettable honest cheer!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'mth-c2', category: 'career', title: 'Meguro Kinen Breakthrough', description: 'Reward years of hard work with a gritty 2500m turf triumph.', targetRaceId: 'meguro-kinen', progressTarget: 1 },
      { id: 'mth-c3', category: 'career', title: 'All Comers Determination', description: 'Outwork stronger favorites with infectious Mambo optimism.', targetRaceId: 'all-comers', progressTarget: 1 },
    ],
    personal: [
      { id: 'mth-p1', category: 'personal', title: 'Keep Laughing Past Nosebleeds', description: 'Celebrate small improvements with Team Canopus without feeling ordinary.', progressTarget: 2 },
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
  'mayano-top-gun': {
    career: [
      { id: 'mtg-c1', category: 'career', title: 'Kikuka Sho Takeoff', description: 'Blast clear of Kyoto’s 3000m pack with dazzling aerial pacing!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'mtg-c2', category: 'career', title: 'Arima Kinen Ace Flight', description: 'Wire Nakayama’s 2500m grand finale proving she can hang with legends.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'mtg-c3', category: 'career', title: 'Tenno Sho (Spring) Record Run', description: 'Soar across Kyoto’s 3200m marathon with fearless speed.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
    ],
    personal: [
      { id: 'mtg-p1', category: 'personal', title: 'Growing Up One Step at a Time', description: 'Keep playful Junior-Division dreams wholesome while mastering mature race tactics.', progressTarget: 2 },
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
      { id: 'md-c1', category: 'career', title: 'Topple the Overlord: Takarazuka Kinen', description: 'Break through years of silver medals to claim Hanshin’s 2200m G1!', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'md-c2', category: 'career', title: 'All Comers Determination', description: 'Prove humble steady resolve earns roaring cheers across Nakayama.', targetRaceId: 'all-comers', progressTarget: 1 },
      { id: 'md-c3', category: 'career', title: 'Stand Beside TM Opera O', description: 'Fight nose-to-nose against her theatrical rival without flinching.', rivalCharId: 'tm-opera-o', progressTarget: 2 },
    ],
    personal: [
      { id: 'md-p1', category: 'personal', title: 'Small Victories Diary', description: 'Record every proud milestone so she stops dismissing herself as clumsy.', progressTarget: 2 },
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
      { id: 'ma-c1', category: 'career', title: 'Shine in the Tokyo Yushun', description: 'Step boldly onto Fuchu’s 2400m classic stage with crystalline poise.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'ma-c2', category: 'career', title: 'Tenno Sho (Autumn) Determination', description: 'Challenge the sharpest contenders over Tokyo’s 2000m turf.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'ma-c3', category: 'career', title: 'Brilliant Healthy Campaign', description: 'Capture 3 graded wins while protecting her fragile legs fiercely.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ma-p1', category: 'personal', title: 'Treasuring Every Single Day', description: 'Balance poetic determination with smart rest calls that preserve her future.', progressTarget: 2 },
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
      { id: 'mbr-c1', category: 'career', title: 'Tenno Sho (Spring) Stayer Crown', description: 'Float calmly behind early speed and surge past everyone over 3200m.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'mbr-c2', category: 'career', title: 'Hanshin Daishoten Endurance', description: 'Showcase her serene, unhurried staying rhythm over 3000m.', targetRaceId: 'hanshin-daishoten', progressTarget: 1 },
      { id: 'mbr-c3', category: 'career', title: 'Stayers Stakes Marathon', description: 'Enjoy every unhurried meter of Nakayama’s grand 3600m test.', targetRaceId: 'stayers-stakes', progressTarget: 1 },
    ],
    personal: [
      { id: 'mbr-p1', category: 'personal', title: 'Unhurried Tea & Quiet Pacing', description: 'Honor her gentle tempo off the track so she stays serene under pressure.', progressTarget: 2 },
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
      { id: 'mdb-c1', category: 'career', title: 'Shuka Sho Autumn Spark', description: 'Break past her shyness to conquer Kyoto’s 2000m filly classic.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'mdb-c2', category: 'career', title: 'Queen Elizabeth II Cup Double', description: 'Defend Kyoto’s 2200m autumn championship with quiet resolve.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
      { id: 'mdb-c3', category: 'career', title: 'Stand Proud Beside the Mejiros', description: 'Win 3 graded turf fixtures carrying both grace and grit.', progressTarget: 3 },
    ],
    personal: [
      { id: 'mdb-p1', category: 'personal', title: 'Healing Old Doubts Gently', description: 'Build steady confidence through respectful, unpressured dialogue.', progressTarget: 2 },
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
      { id: 'mmq-c1', category: 'career', title: 'Kikuka Sho Lineage Honor', description: 'Claim Kyoto’s 3000m autumn classic upholding three generations of Mejiro pride.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'mmq-c2', category: 'career', title: 'Tenno Sho (Spring) Dynasty', description: 'Command 3200m of staying majesty at Kyoto with spotless pacing.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'mmq-c3', category: 'career', title: 'Takarazuka Kinen Grand Prix', description: 'Seal Hanshin’s 2200m summer crown ahead of every fierce challenger.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'mmq-p1', category: 'personal', title: 'Balanced Sweets & Mejiro Grace', description: 'Fit occasional refined treats cleanly into disciplined stamina plans.', progressTarget: 2 },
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
      { id: 'mp-c1', category: 'career', title: 'Takarazuka Kinen Runaway Surprise', description: 'Set the tempo fearlessly and hold off Hanshin’s 2200m field!', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'mp-c2', category: 'career', title: 'Arima Kinen Grand Escape', description: 'Pull off a heart-pounding wire-to-wire Nakayama winter upset!', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'mp-c3', category: 'career', title: 'Run Her Own Joyful Way', description: 'Collect 3 front-running victories ignoring stuffy expectations.', progressTarget: 3 },
    ],
    personal: [
      { id: 'mp-p1', category: 'personal', title: 'Besties & Honest Encouragement', description: 'Enjoy bright hangouts with Helios while realizing her own run matters too.', progressTarget: 2 },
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
      { id: 'mrm-c1', category: 'career', title: 'The Original Triple Tiara', description: 'Command Oka Sho, Yushun Himba, and Shuka Sho with transcendent beauty.', targetRaceId: 'shuka-sho', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'mrm-c2', category: 'career', title: 'Yushun Himba Sovereignty', description: 'Float effortlessly past the field across Tokyo’s 2400m classic.', targetRaceId: 'yushun-himba', progressTarget: 1, isMandatory: true },
      { id: 'mrm-c3', category: 'career', title: 'Unconditional Love for Turf', description: 'Claim 3 pristine victories where racing becomes pure art.', progressTarget: 3 },
    ],
    personal: [
      { id: 'mrm-p1', category: 'personal', title: 'Stillness Before the Curtain', description: 'Earn her rare quiet attention through genuine poise and unwavering standards.', progressTarget: 2 },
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
      { id: 'mr-c1', category: 'career', title: 'Takarazuka Kinen Muscle Triumph', description: 'Overpower Hanshin’s 2200m grand prix with honest sweat and heart!', targetRaceId: 'takarazuka-kinen', progressTarget: 1, isMandatory: true },
      { id: 'mr-c2', category: 'career', title: 'Duel the 1990 Classic Rivals', description: 'Go stride-for-stride across Tokyo Yushun and Arima Kinen.', targetRaceId: 'arima-kinen', targetRaceIds: ['tokyo-yushun', 'arima-kinen'], progressTarget: 2, isMandatory: true },
      { id: 'mr-c3', category: 'career', title: 'Honest Workout Streak', description: 'Build steady strength earning 3 well-deserved graded wins.', progressTarget: 3 },
    ],
    personal: [
      { id: 'mr-p1', category: 'personal', title: 'Manga Breaks & Confidence Boosts', description: 'Balance earnest weight-room discipline with cozy romance-manga afternoons.', progressTarget: 2 },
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
      { id: 'mb-c1', category: 'career', title: 'Pursue the Classic Triple Crown', description: 'Target Satsuki Sho, Tokyo Yushun (Derby), and Kikuka Sho with relentless precision.', targetRaceId: 'satsuki-sho', targetRaceIds: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'mb-c2', category: 'career', title: 'Tokyo Yushun (Derby) Front Execution', description: 'Hold flawless split discipline all the way down Fuchu’s 2400m straight.', targetRaceId: 'tokyo-yushun', progressTarget: 1, isMandatory: true },
      { id: 'mb-c3', category: 'career', title: 'Conquer the Kikuka Sho 3000m', description: 'Develop Stamina and pacing discipline to challenge Kyoto’s ultimate classic.', targetRaceId: 'kikuka-sho', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'mb-p1', category: 'personal', title: 'Identity Beyond Directives', description: 'Explore hobbies, laughter, and personal wishes outside strict training schedules.', progressTarget: 2 },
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
      { id: 'mcb-c1', category: 'career', title: 'Free-Spirited Triple Crown', description: 'Chase Satsuki Sho, Tokyo Yushun, and Kikuka Sho running strictly on joy!', targetRaceId: 'tokyo-yushun', targetRaceIds: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'mcb-c2', category: 'career', title: 'Tenno Sho (Autumn) Surge', description: 'Sweep past every stunned favorite on Tokyo’s 2000m championship straight.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1, isMandatory: true },
      { id: 'mcb-c3', category: 'career', title: 'Run Unbound by Rules', description: 'Deliver 3 exhilarating End-Closer victories on pure instinct.', progressTarget: 3 },
    ],
    personal: [
      { id: 'mcb-p1', category: 'personal', title: 'Wanderer’s Sky & Open Maps', description: 'Give her room to breathe instead of trapping her in rigid lectures.', progressTarget: 2 },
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
      { id: 'nf-c1', category: 'career', title: 'Takarazuka Kinen High-Stakes Win', description: 'Shock the odds in Hanshin’s 2200m summer grand prix without flinching!', targetRaceId: 'takarazuka-kinen', progressTarget: 1, isMandatory: true },
      { id: 'nf-c2', category: 'career', title: 'Gamble on the European Stage', description: 'Take on ParisLongchamp’s autumn turf across Prix Foy and the Prix de l’Arc de Triomphe.', targetRaceId: 'prix-arc-de-triomphe', targetRaceIds: ['prix-foy', 'prix-arc-de-triomphe'], progressTarget: 2, isMandatory: true },
      { id: 'nf-c3', category: 'career', title: 'All-In Championship Streak', description: 'Claim 3 thrilling victories where guts beat raw favorites.', progressTarget: 3 },
    ],
    personal: [
      { id: 'nf-p1', category: 'personal', title: 'Honest Stakes & Smart Recovery', description: 'Respect the line between fearless courage and throwing away her health.', progressTarget: 2 },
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
      { id: 'nb-c1', category: 'career', title: 'Classic Triple Crown Rampage', description: 'Devour Satsuki Sho, Tokyo Yushun, and Kikuka Sho with lone-wolf ferocity.', targetRaceId: 'tokyo-yushun', targetRaceIds: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'nb-c2', category: 'career', title: 'Arima Kinen Dominance', description: 'Tear past every challenger across Nakayama’s 2500m winter test.', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
      { id: 'nb-c3', category: 'career', title: 'Hanshin Daishoten Duel', description: 'Answer every ounce of grit over Kyoto/Hanshin’s grueling 3000m duel.', targetRaceId: 'hanshin-daishoten', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'nb-p1', category: 'personal', title: 'Silent Respect With Biwa', description: 'Accept quiet care from her sister and Trainer without snarling away rest.', progressTarget: 2 },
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
      { id: 'nt-c1', category: 'career', title: 'Strike Back in the Kikuka Sho', description: 'Turn every doubt into fuel with a razor-sharp 3000m closing surge.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'nt-c2', category: 'career', title: 'Outkick BNW Rivals', description: 'Stand tall beside Biwa Hayahide and Winning Ticket across classic stages.', rivalCharId: 'winning-ticket', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'nt-c3', category: 'career', title: 'Prove Size Never Sets Limits', description: 'Log 3 sharp End-Closer wins silencing every dismissive whisper.', progressTarget: 3 },
    ],
    personal: [
      { id: 'nt-p1', category: 'personal', title: 'Cool Trust Beneath the Guard', description: 'Let her friends celebrate her without retreating into a solitary corner.', progressTarget: 2 },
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
      { id: 'ntr-c1', category: 'career', title: 'Seize the Kikuka Sho Crown', description: 'Earn her own gleaming G1 triumph across Kyoto’s 3000m classic!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'ntr-c2', category: 'career', title: 'Hanshin Daishoten Statement', description: 'Showcase textbook staying strength ahead of the spring championships.', targetRaceId: 'hanshin-daishoten', progressTarget: 1 },
      { id: 'ntr-c3', category: 'career', title: 'Stand Equal to the 1999 Stars', description: 'Battle TM Opera O and Admire Vega head-to-head without shrinking back.', rivalCharId: 'tm-opera-o', progressTarget: 2 },
    ],
    personal: [
      { id: 'ntr-p1', category: 'personal', title: 'Lead Her Own Story', description: 'Stop calling herself a supporting character and embrace the spotlight she earned.', progressTarget: 2 },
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
      { id: 'nu-c1', category: 'career', title: 'Satsuki Sho Signal', description: 'Execute a celestial classic opener across Nakayama’s 2000m turf.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'nu-c2', category: 'career', title: 'Tokyo Yushun (Derby) Orbit', description: 'Claim Fuchu’s 2400m crown in harmony with every star watching.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'nu-c3', category: 'career', title: 'Align the Classic Constellations', description: 'Log 3 luminous turf victories honoring her unique view of time.', progressTarget: 3 },
    ],
    personal: [
      { id: 'nu-p1', category: 'personal', title: 'Grounded Anchors in This Timeline', description: 'Enjoy quiet everyday warmth beside her Trainer without drifting too far away.', progressTarget: 2 },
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
      { id: 'nn-c1', category: 'career', title: 'Break the Bronze Curse at Arima Kinen', description: 'Turn Nakayama’s familiar 2500m winter stage into her proudest triumph!', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'nn-c2', category: 'career', title: 'Kinko Sho / Kyoto Kinen Grit', description: 'Prove she is far more than a charming supporting cast member.', targetRaceId: 'all-comers', progressTarget: 1 },
      { id: 'nn-c3', category: 'career', title: 'Three Earned First-Place Ribbons', description: 'Stack 3 victories that leave her genuinely speechless in the best way.', progressTarget: 3 },
    ],
    personal: [
      { id: 'nn-p1', category: 'personal', title: 'Stop Selling Herself Short', description: 'Let herself dream bigger than third place during honest courtyard chats.', progressTarget: 2 },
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
      { id: 'nf-fl-c1', category: 'career', title: 'Hanshin Juvenile Fillies Bloom', description: 'Set a radiant early benchmark across 1600m turf with gentle speed.', targetRaceId: 'hanshin-juvenile-fillies', progressTarget: 1 },
      { id: 'nf-fl-c2', category: 'career', title: 'Oka Sho Spring Blossom', description: 'Unleash crisp pace acceleration across Hanshin’s 1600m classic.', targetRaceId: 'oka-sho', progressTarget: 1 },
      { id: 'nf-fl-c3', category: 'career', title: 'Sprinters Stakes Spark', description: 'Bloom tallest over Nakayama’s 1200m autumn championship.', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
    ],
    personal: [
      { id: 'nf-fl-p1', category: 'personal', title: 'Tea & Teamwork Without Rush', description: 'Keep her thoughtful Junior-Division spirit bright and well rested.', progressTarget: 2 },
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
      { id: 'nr-c1', category: 'career', title: 'Satsuki Sho Shockwave', description: 'Charge out of nowhere to claim Nakayama’s 2000m classic opener!', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'nr-c2', category: 'career', title: 'Conquer the Realm on Turf', description: 'Build fierce ambition across classic 2000m–2400m showdowns.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'nr-c3', category: 'career', title: 'Three Unstoppable Triumphs', description: 'Earn 3 graded victories proving passion needs no permission.', progressTarget: 3 },
    ],
    personal: [
      { id: 'nr-p1', category: 'personal', title: 'Channel Bold Chaos Smartly', description: 'Focus dramatic ambition into crisp gate breaks and clean pacing.', progressTarget: 2 },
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
      { id: 'nfl-c1', category: 'career', title: 'Yasuda Kinen Runway', description: 'Shine brightest down Tokyo’s 1600m championship straight.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
      { id: 'nfl-c2', category: 'career', title: 'Mile Championship Sweep', description: 'Pair spring and autumn 1600m supremacy in flawless style.', targetRaceId: 'mile-championship', progressTarget: 1 },
      { id: 'nfl-c3', category: 'career', title: 'Outshine Sakura Bakushin O', description: 'Go toe-to-toe across Japan’s fastest Sprint/Mile clash.', rivalCharId: 'sakura-bakushin-o', progressTarget: 2 },
    ],
    personal: [
      { id: 'nfl-p1', category: 'personal', title: 'Style Polished Off-Camera', description: 'Balance radiant fashion flair with quiet recovery routines after big miles.', progressTarget: 2 },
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
      { id: 'oc-c1', category: 'career', title: 'Claim the Mile Championship', description: 'Prove her unstoppable versatility across Kyoto’s 1600m autumn championship.', targetRaceId: 'mile-championship', progressTarget: 1 },
      { id: 'oc-c2', category: 'career', title: 'Yasuda Kinen Speed Benchmark', description: 'Unleash blistering straight-line acceleration over Tokyo’s 1600m turf.', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
      { id: 'oc-c3', category: 'career', title: 'Arima Kinen Miracle Finale', description: 'Deliver a roaring Christmas triumph answering every fan across Japan!', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'oc-p1', category: 'personal', title: 'Generous Cafeteria Budget', description: 'Balance legendary post-race appetites with steady recovery routines and warm company.', progressTarget: 2 },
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
      { id: 'orf-c1', category: 'career', title: 'Claim the Classic Triple Crown', description: 'Reign across Satsuki Sho, Tokyo Yushun (Derby), and Kikuka Sho.', targetRaceId: 'kikuka-sho', targetRaceIds: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'orf-c2', category: 'career', title: 'Arima Kinen Coronation', description: 'Command Nakayama’s grand winter finale with tyrant-like authority.', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
      { id: 'orf-c3', category: 'career', title: 'Prix de l’Arc de Triomphe', description: 'Lead a bold European campaign to ParisLongchamp’s supreme 2400m G1.', targetRaceId: 'prix-arc-de-triomphe', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'orf-p1', category: 'personal', title: 'Tame the Golden Flame', description: 'Channel volatile brilliance into disciplined international focus.', progressTarget: 2 },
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
      { id: 'phl-c1', category: 'career', title: 'Queen Elizabeth II Cup Triumph', description: 'Bloom fiercely across Kyoto’s 2200m autumn championship.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1, isMandatory: true },
      { id: 'phl-c2', category: 'career', title: 'Challenge the Classic Tiara Route', description: 'Prove fierce battlefield elegance across Shuka Sho and Rose Stakes.', targetRaceId: 'shuka-sho', targetRaceIds: ['rose-stakes', 'shuka-sho'], progressTarget: 2, isMandatory: true },
      { id: 'phl-c3', category: 'career', title: 'Mow Down Every Doubt', description: 'Earn 3 gritty graded turf victories refusing to yield an inch.', progressTarget: 3 },
    ],
    personal: [
      { id: 'phl-p1', category: 'personal', title: 'Quiet Peace Beyond the Battlefield', description: 'Set aside heavy armor during calm afternoons beside Samson Big and teammates.', progressTarget: 2 },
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
      { id: 'rd-c1', category: 'career', title: 'Shuka Sho Redemption', description: 'Outkick Buena Vista down Kyoto’s 2000m autumn classic straight!', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'rd-c2', category: 'career', title: 'Challenge the Japan Cup Field', description: 'Stand unyielding across Tokyo’s 2400m international stage.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'rd-c3', category: 'career', title: 'Unbending Classic Form', description: 'Claim 3 graded victories forging her own path through fierce rivals.', progressTarget: 3 },
    ],
    personal: [
      { id: 'rd-p1', category: 'personal', title: 'Resolve Without Rigidity', description: 'Share candid check-ins alongside Admire Groove without bearing every burden silently.', progressTarget: 2 },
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
      { id: 'rk-c1', category: 'career', title: 'Oka Sho Sunshine Crown', description: 'Capture Hanshin’s 1600m classic opener with radiant determination!', targetRaceId: 'oka-sho', progressTarget: 1 },
      { id: 'rk-c2', category: 'career', title: 'NHK Mile Cup Triumph', description: 'Take command down Tokyo’s 1600m straight claiming her second spring G1.', targetRaceId: 'nhk-mile-cup', progressTarget: 1 },
      { id: 'rk-c3', category: 'career', title: 'Shine With the 2005 Trio', description: 'Share brilliant turf milestones alongside Cesario and Air Messiah.', rivalCharId: 'cesario', progressTarget: 2 },
    ],
    personal: [
      { id: 'rk-p1', category: 'personal', title: 'Bright Letters for Tomorrow', description: 'Keep her glowing optimism grounded with regular rest and warm friendship outings.', progressTarget: 2 },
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
      { id: 'rs-c1', category: 'career', title: 'Kikuka Sho Breakthrough', description: 'Build Stamina and Guts to prove herself on Kyoto’s 3000m classic stage.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'rs-c2', category: 'career', title: 'Tenno Sho (Spring) Resolve', description: 'Outlast Kyoto’s 3200m marathon turning whispers into thunderous applause.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'rs-c3', category: 'career', title: 'Run for Everyone’s Cheers', description: 'Earn 3 decisive wins proving perseverance changes hearts.', progressTarget: 3 },
    ],
    personal: [
      { id: 'rs-p1', category: 'personal', title: 'Quiet Self-Confidence', description: 'Overcome self-doubt through gentle encouragement and reliable pacing.', progressTarget: 2 },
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
      { id: 'rsk-c1', category: 'career', title: 'Asahi Hai Futurity Crown', description: 'Carry his family’s rose banner across the juvenile mile championship.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'rsk-c2', category: 'career', title: 'Japan Cup Determination', description: 'Battle through Tokyo’s 2400m international showdown with royal poise.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'rsk-c3', category: 'career', title: 'Kobe Shimbun Hai Benchmark', description: 'Display crisp classic pacing across Hanshin’s key 2400m trial.', targetRaceId: 'kobe-shimbun-hai', progressTarget: 1 },
    ],
    personal: [
      { id: 'rsk-p1', category: 'personal', title: 'Honoring the Family Crest Gently', description: 'Balance noble duty with relaxed laughs beside Victoire Pisa and Eishin Flash.', progressTarget: 2 },
    ],
    hidden: [
      { id: 'rsk-h1', category: 'hidden', title: 'A Rose Without Thorns', description: 'Claim the Japan Cup proud of his own relentless stride.', conditionSummary: 'Win the Japan Cup or earn 3+ graded wins' },
    ],
    legacy: [
      { id: 'rsk-l1', category: 'legacy', title: 'Prince of Perseverance', description: 'Leave behind a cherished legacy of dignity and hard-earned silver-to-gold grit.' },
    ],
    potentialChallenges: ['Carries lofty family expectations; celebrate progress steadily after tough finishes.'],
    keyRivalNames: ['Victoire Pisa', 'Eishin Flash'],
  },
  'royce-and-royce': {
    career: [
      { id: 'rr-c1', category: 'career', title: 'Challenge the Classic Route', description: 'Chase Satsuki Sho and Tokyo Yushun with bold tactical ambition.', targetRaceId: 'tokyo-yushun', targetRaceIds: ['satsuki-sho', 'tokyo-yushun'], progressTarget: 2, isMandatory: true },
      { id: 'rr-c2', category: 'career', title: 'St. Lite Kinen Statement', description: 'Prove unique perspective wins races across Nakayama’s 2200m trial.', targetRaceId: 'st-lite-kinen', progressTarget: 1, isMandatory: true },
      { id: 'rr-c3', category: 'career', title: 'Claim Her Own Legend', description: 'Log 3 crisp graded wins earning headlines on her own terms.', progressTarget: 3 },
    ],
    personal: [
      { id: 'rr-p1', category: 'personal', title: 'Self-Produced Victory Scrapbook', description: 'Channel flashy originality into disciplined fundamentals that hold past the curve.', progressTarget: 2 },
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
      { id: 'rl-c1', category: 'career', title: 'American Jockey Club Cup Command', description: 'Execute flawless board-game strategy across Nakayama’s 2200m G2 fixture.', targetRaceId: 'american-jcc', progressTarget: 1 },
      { id: 'rl-c2', category: 'career', title: 'Nikkei Shinshun Hai & Naruo Kinen', description: 'Build tactical momentum across 2000m–2400m Japanese graded fixtures.', targetRaceId: 'nikkei-shinshun-hai', progressTarget: 1 },
      { id: 'rl-c3', category: 'career', title: 'Hong Kong QEII Cup Conquest', description: 'Deliver a commanding overseas triumph in Sha Tin’s 2000m Queen Elizabeth II Cup (G1).', targetRaceId: 'hk-qeii-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'rl-p1', category: 'personal', title: 'Composure When the Glass Cracks', description: 'Share candid strategic talks and headset-calm breaks without sulking after a minor slip.', progressTarget: 2 },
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
      { id: 'sbo-c1', category: 'career', title: 'Back-to-Back Sprinters Stakes', description: 'Lead the charge screaming down Nakayama’s 1200m sprint championship!', targetRaceId: 'sprinters-stakes', progressTarget: 1 },
      { id: 'sbo-c2', category: 'career', title: 'Takamatsunomiya Kinen Dash', description: 'Dominate Chukyo’s 1200m straight at FULL BAKUSHIN SPEED!', targetRaceId: 'takamatsunomiya-kinen', progressTarget: 1 },
      { id: 'sbo-c3', category: 'career', title: 'Three Lightning Sprint Wins', description: 'Outrun every challenger in pure 1200m–1400m brilliance.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sbo-p1', category: 'personal', title: 'Class Rep Duties & Smart Pacing', description: 'Help classmates enthusiastically while learning 1200m is her true kingdom.', progressTarget: 2 },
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
      { id: 'sco-c1', category: 'career', title: 'Tenno Sho (Autumn) Masterstroke', description: 'Claim Tokyo’s 2000m championship with serene sage-like composure.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'sco-c2', category: 'career', title: 'American JCC Precision', description: 'Outthink the 2200m winter field through spotless pacing.', targetRaceId: 'american-jcc', progressTarget: 1 },
      { id: 'sco-c3', category: 'career', title: 'Steady Wisdom on Turf', description: 'Secure 3 graded victories powered by balanced health and intellect.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sco-p1', category: 'personal', title: 'Food as Medicine Rituals', description: 'Share thoughtful herbal meals and calm tea discussions keeping everyone healthy.', progressTarget: 2 },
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
      { id: 'sch-c1', category: 'career', title: 'Tokyo Yushun (Derby) Dream', description: 'Deliver Maruzensky’s honored heritage down Fuchu’s 2400m straight!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'sch-c2', category: 'career', title: 'Asahi Hai Futurity Start', description: 'Capture juvenile mile glory launching an earnest classic journey.', targetRaceId: 'asahi-hai-futurity-stakes', progressTarget: 1 },
      { id: 'sch-c3', category: 'career', title: 'Honest Effort Streak', description: 'Earn 3 hard-working turf victories fulfilling every notebook goal.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sch-p1', category: 'personal', title: 'Training Notebooks & Cherry Blossoms', description: 'Balance diligent study with relaxing walks alongside Mejiro Ardan and Yaeno Muteki.', progressTarget: 2 },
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
      { id: 'sl-c1', category: 'career', title: 'Tenno Sho (Spring) Miracle Comeback', description: 'Rise past every setback to claim Kyoto’s 3200m crown!', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'sl-c2', category: 'career', title: 'Arima Kinen Winter Bloom', description: 'Conquer Nakayama’s 2500m grand finale with serene determination.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'sl-c3', category: 'career', title: 'Outlast the 1996 Legends', description: 'Stand toe-to-toe against Narita Brian, Mayano Top Gun, and Marvelous Sunday.', rivalCharId: 'narita-brian', progressTarget: 2 },
    ],
    personal: [
      { id: 'sl-p1', category: 'personal', title: 'Patience Through Winter', description: 'Protect fragile momentum with smart rest days until the sakura bloom.', progressTarget: 2 },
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
      { id: 'sb-c1', category: 'career', title: 'Challenge the Classic Giants', description: 'Face Narita Brian and Phalaenopsis fearlessly across classic turf routes.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'sb-c2', category: 'career', title: 'Earn Her Breakthrough Graded Win', description: 'Shock the odds down the stretch refusing to let size define her ceiling.', targetRaceId: 'kisaragi-sho', progressTarget: 1 },
      { id: 'sb-c3', category: 'career', title: 'Three Giant-Hearted Runs', description: 'Stack 3 gritty victories showing unstoppable courage every gate.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sb-p1', category: 'personal', title: 'Big Dreams, Steady Steps', description: 'Channel huge heart into sustainable energy habits alongside Haru Urara.', progressTarget: 2 },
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
      { id: 'sc-c1', category: 'career', title: 'Takarazuka Kinen Magic', description: 'Conjure a dazzling upset over Hanshin’s 2200m summer grand prix!', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'sc-c2', category: 'career', title: 'Kyoto Kinen / Autumn Stage', description: 'Prove reliable elite poise across tough yielding turf fixtures.', targetRaceId: 'kyoto-daishoten', progressTarget: 1 },
      { id: 'sc-c3', category: 'career', title: 'Stand Tall Beside Kitasan', description: 'Trade fireworks against Kitasan Black and Duramente across 2000m–2400m.', rivalCharId: 'kitasan-black', progressTarget: 2 },
    ],
    personal: [
      { id: 'sc-p1', category: 'personal', title: 'Big-Sister Poise & Magic Tricks', description: 'Guide Satono Diamond warmly while carving out calm breathing room for herself.', progressTarget: 2 },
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
      { id: 'sd-c1', category: 'career', title: 'Shatter the Jinx: Kikuka Sho', description: 'Claim Kyoto’s 3000m autumn classic granting the Satono house its first G1!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'sd-c2', category: 'career', title: 'Arima Kinen Coronation', description: 'Run down Kitasan Black in Nakayama’s unforgettable 2500m winter duel!', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'sd-c3', category: 'career', title: 'Tenno Sho (Spring) Endurance', description: 'Test diamond-hard resolve over Kyoto’s grueling 3200m test.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
    ],
    personal: [
      { id: 'sd-p1', category: 'personal', title: 'Curiosity Beyond the Estate', description: 'Enjoy playful campus discoveries while keeping her eyes fixed on G1 gold.', progressTarget: 2 },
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
      { id: 'stp-c1', category: 'career', title: 'Sharpen World-Class Speed', description: 'Win 2 domestic sprint/mile outings to earn European notice.', progressTarget: 2 },
      { id: 'stp-c2', category: 'career', title: 'NHK Mile Cup Trailblazer', description: 'Establish dazzling 1600m velocity on Tokyo’s spring stage.', targetRaceId: 'nhk-mile-cup', progressTarget: 1 },
      { id: 'stp-c3', category: 'career', title: 'Prix Maurice de Gheest', description: 'Make history down Deauville’s 1300m Normandy straight.', targetRaceId: 'prix-maurice-de-gheest', progressTarget: 1 },
    ],
    personal: [
      { id: 'stp-p1', category: 'personal', title: 'Boldness Without Borders', description: 'Approach new tracks and international crowds with sparkling confidence.', progressTarget: 2 },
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
      { id: 'ss-c1', category: 'career', title: 'Satsuki Sho Sly Escape', description: 'Outsmart the entire classic pack with a brilliant front-running getaway!', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'ss-c2', category: 'career', title: 'Kikuka Sho Record Breakaway', description: 'Lull Kyoto’s 3000m field to sleep before dropping a lethal final kick!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'ss-c3', category: 'career', title: 'Outwit the Golden Generation', description: 'Stay one clever step ahead of Special Week and King Halo.', rivalCharId: 'special-week', progressTarget: 2 },
    ],
    personal: [
      { id: 'ss-p1', category: 'personal', title: 'Fishing Rods & Quiet Schemes', description: 'Balance lazy-looking riverbank naps with razor-sharp race-day tactics.', progressTarget: 2 },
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
      { id: 'sw-c1', category: 'career', title: 'February Stakes Mischief Run', description: 'Shock Tokyo’s 1600m dirt field with wild sand speed!', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'sw-c2', category: 'career', title: 'Negishi Stakes Warm-Up', description: 'Blast down Tokyo’s 1400m dirt sprint stealing every glance.', targetRaceId: 'negishi-stakes', progressTarget: 1 },
      { id: 'sw-c3', category: 'career', title: 'Three Wild Dirt Wins', description: 'Turn prankster energy into undeniable sand championships.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sw-p1', category: 'personal', title: 'No Biting During Paddock Check', description: 'Channel mischievous energy into clean competitive fire and friendly laughs.', progressTarget: 2 },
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
      { id: 'sz-c1', category: 'career', title: 'Command the Front at Mainichi Okan', description: 'Take uncontested lead on Tokyo’s 1800m turf showing pure solitude at the front.', targetRaceId: 'mainichi-okan', progressTarget: 1 },
      { id: 'sz-c2', category: 'career', title: 'Takarazuka Kinen Horizon', description: 'Unleash breathtaking front-running grace across Hanshin’s 2200m grand prix.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'sz-c3', category: 'career', title: 'Run Unbroken Through Autumn', description: 'Finish healthy past Tenno Sho (Autumn) rewriting history together!', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
    ],
    personal: [
      { id: 'sz-p1', category: 'personal', title: 'Shared Views Past the Rail', description: 'Enjoy quiet wind-swept walks beside Special Week and her Trainer.', progressTarget: 2 },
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
      { id: 'ssy-c1', category: 'career', title: 'Claim the Tokyo Yushun (Derby)', description: 'Deliver a roaring star’s victory down Fuchu’s 2400m straight!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'ssy-c2', category: 'career', title: 'Challenge the Symboli Crest', description: 'Test her swagger against Symboli Rudolf across premier turf fixtures.', rivalCharId: 'symboli-rudolf', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'ssy-c3', category: 'career', title: 'World-Class Star Campaign', description: 'Stack 3 fierce victories proving charisma meets raw stamina.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ssy-p1', category: 'personal', title: 'Honest Ambition Beneath Swagger', description: 'Show the loyalty hiding behind her teasing Lone-Star exterior.', progressTarget: 2 },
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
      { id: 'sf-c1', category: 'career', title: 'February Stakes Umadol Debut', description: 'Lead wire-to-wire lighting up Tokyo’s 1600m dirt stage for her fans!', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'sf-c2', category: 'career', title: 'Champions Cup Concert', description: 'Hold off every sand challenger across Chukyo’s 1800m winter showcase.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'sf-c3', category: 'career', title: 'Dirt Queen’s Unbroken Streak', description: 'Collect 3 dazzling dirt wins keeping fanservice radiant at every turn.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sf-p1', category: 'personal', title: 'Live Prep & Real Rest', description: 'Balance idol choreography and fan letters with genuine leg recovery.', progressTarget: 2 },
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
      { id: 'soe-c1', category: 'career', title: 'Break Through in the Arima Kinen', description: 'Turn every haunting second-place chord into Nakayama’s grand finale crescendo!', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'soe-c2', category: 'career', title: 'Kikuka Sho Ensemble', description: 'Harmonize patience and late surge across Kyoto’s 3000m classic.', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'soe-c3', category: 'career', title: 'Score Three Winning Movements', description: 'Claim 3 turf wins turning silver virtuosity into gold.', progressTarget: 3 },
    ],
    personal: [
      { id: 'soe-p1', category: 'personal', title: 'Duet Rehearsals After Dusk', description: 'Share expressive musical enthusiasm keeping practice vibrant and inspired.', progressTarget: 2 },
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
      { id: 'spw-c1', category: 'career', title: 'Claim the Tokyo Yushun (Derby)', description: 'Fulfill her promise to both mothers down Fuchu’s 2400m classic straight!', targetRaceId: 'tokyo-yushun', progressTarget: 1, isMandatory: true },
      { id: 'spw-c2', category: 'career', title: 'Tenno Sho Double Glory', description: 'Dominate both Spring (3200m) and Autumn (2000m) championships.', targetRaceId: 'tenno-sho-autumn', targetRaceIds: ['tenno-sho-spring', 'tenno-sho-autumn'], progressTarget: 2, isMandatory: true },
      { id: 'spw-c3', category: 'career', title: 'Japan Cup #1 in Japan', description: 'Defeat the world’s finest challengers for her dream banner!', targetRaceId: 'japan-cup', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'spw-p1', category: 'personal', title: 'Letters Home & Shared Meals', description: 'Keep her big country heart warm beside Suzuka and the Golden Generation.', progressTarget: 2 },
    ],
    hidden: [
      { id: 'spw-h1', category: 'hidden', title: 'Supreme General of Japan', description: 'Rise from nervous rookie to the unmistakable #1 Umamusume in Japan.', conditionSummary: 'Win both Tokyo Yushun and Japan Cup' },
    ],
    legacy: [
      { id: 'spw-l1', category: 'legacy', title: 'Pure-Hearted Champion of 1998', description: 'Leave an inspiring beacon shining brightly for every girl from the countryside.' },
    ],
    potentialChallenges: ['Eats generously when cheering up; balance big dinners with sharp conditioning.'],
    keyRivalNames: ['Silence Suzuka', 'Grass Wonder', 'El Condor Pasa'],
  },
  'stay-gold': {
    career: [
      { id: 'sg-c1', category: 'career', title: 'Stay the Long Road', description: 'Build resilience across demanding domestic 2000m–2500m fixtures.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'sg-c2', category: 'career', title: 'Nikkei Shinshun Hai Breakthrough', description: 'Sharpen that fiery closing surge over Kyoto’s 2400m turf.', targetRaceId: 'nikkei-shinshun-hai', progressTarget: 1 },
      { id: 'sg-c3', category: 'career', title: 'Hong Kong Vase Finale', description: 'Deliver an unforgettable late surge in Sha Tin’s 2400m G1.', targetRaceId: 'hk-vase', progressTarget: 1 },
    ],
    personal: [
      { id: 'sg-p1', category: 'personal', title: 'Wanderer’s Heart', description: 'Balance restless curiosity across tracks with dependable recovery habits.', progressTarget: 2 },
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
      { id: 'sil-c1', category: 'career', title: 'Claim the Fillies’ Triple Tiara', description: 'Sweep Oka Sho, Yushun Himba, and Shuka Sho balancing grace and fierce hunger.', targetRaceId: 'shuka-sho', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'sil-c2', category: 'career', title: 'Oka Sho Opening Spark', description: 'Seize Hanshin’s 1600m classic opener right on the razor’s edge.', targetRaceId: 'oka-sho', progressTarget: 1, isMandatory: true },
      { id: 'sil-c3', category: 'career', title: 'Conquer the 2003 Classic Duel', description: 'Face Admire Groove and Neo Universe while keeping heart and mind anchored.', rivalCharId: 'admire-groove', progressTarget: 2 },
    ],
    personal: [
      { id: 'sil-p1', category: 'personal', title: 'Steady Voice in the Quiet', description: 'Keep gentle grounding habits close so instinct never overwhelms her peace.', progressTarget: 2 },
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
      { id: 'sc-ck-c1', category: 'career', title: 'Claim the Kikuka Sho Crown', description: 'Surprise everyone with serene staying power over Kyoto’s 3000m classic!', targetRaceId: 'kikuka-sho', progressTarget: 1, isMandatory: true },
      { id: 'sc-ck-c2', category: 'career', title: 'Tenno Sho Double Mastery', description: 'Conquer both Spring (3200m) and Autumn (2000m) championships gracefully.', targetRaceId: 'tenno-sho-spring', targetRaceIds: ['tenno-sho-spring', 'tenno-sho-autumn'], progressTarget: 2, isMandatory: true },
      { id: 'sc-ck-c3', category: 'career', title: 'Stand With the Heisei Big Three', description: 'Go toe-to-toe against Oguri Cap and Inari One across 2500m–3200m.', rivalCharId: 'oguri-cap', progressTarget: 2 },
    ],
    personal: [
      { id: 'sc-ck-p1', category: 'personal', title: 'Remembering to Care for Herself', description: 'Let her Trainer spoil HER gently for once instead of mothering everyone else.', progressTarget: 2 },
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
      { id: 'swt-c1', category: 'career', title: 'Shuka Sho Spellbound Finish', description: 'Cast an explosive late surge conquering Kyoto’s 2000m autumn classic!', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'swt-c2', category: 'career', title: 'Takarazuka Kinen Grand Trick', description: 'Fly past the toughest favorites on Hanshin’s 2200m summer stage!', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'swt-c3', category: 'career', title: 'Queen Elizabeth II Cup Magic', description: 'Claim Kyoto’s 2200m autumn championship sealing her three-G1 spellbook.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'swt-p1', category: 'personal', title: 'Witch Training & Good Naps', description: 'Channel playful stubbornness into consistent gate prep (no skipping drills!).', progressTarget: 2 },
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
      { id: 'sks-c1', category: 'career', title: 'Tenno Sho (Autumn) Double', description: 'Execute clinical closing dominance across Tokyo’s 2000m championship.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'sks-c2', category: 'career', title: 'Arima Kinen Colossus', description: 'Demolish Nakayama’s 2500m winter finale with record nine-length authority!', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'sks-c3', category: 'career', title: 'Mission-Driven Precision', description: 'Stack 3 commanding victories honoring strict preparation.', progressTarget: 3 },
    ],
    personal: [
      { id: 'sks-p1', category: 'personal', title: 'Quiet Bonds Beyond the Mission', description: 'Share relaxed off-duty afternoons with Zenno Rob Roy and Tanino Gimlet.', progressTarget: 2 },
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
      { id: 'sr-c1', category: 'career', title: 'Undefeated Triple Crown', description: 'Rule Satsuki Sho, Tokyo Yushun, and Kikuka Sho with absolute poise.', targetRaceId: 'tokyo-yushun', targetRaceIds: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'sr-c2', category: 'career', title: 'Japan Cup Imperial Decree', description: 'Assert Japanese sovereignty over Tokyo’s 2400m international showdown.', targetRaceId: 'japan-cup', progressTarget: 1, isMandatory: true },
      { id: 'sr-c3', category: 'career', title: 'Arima Kinen & Seven Crowns', description: 'Crown Nakayama’s 2500m grand finale fulfilling the Emperor’s legend.', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'sr-p1', category: 'personal', title: 'Deadpan Puns After Council Hours', description: 'Share relaxed off-duty smiles without carrying the whole academy alone.', progressTarget: 2 },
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
      { id: 'ts-c1', category: 'career', title: 'Command the Mile Stage', description: 'Establish dominant Mile speed across Yasuda Kinen and Mile Championship.', targetRaceId: 'yasuda-kinen', targetRaceIds: ['yasuda-kinen', 'mile-championship'], progressTarget: 2, isMandatory: true },
      { id: 'ts-c2', category: 'career', title: 'Mile Championship Glory', description: 'Blast away every challenger down Kyoto’s 1600m championship straight!', targetRaceId: 'mile-championship', progressTarget: 1, isMandatory: true },
      { id: 'ts-c3', category: 'career', title: 'Prix Jacques le Marois', description: 'Blast down Deauville’s historic 1600m straight mile in France.', targetRaceId: 'prix-jacques-le-marois', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'ts-p1', category: 'personal', title: 'Bring Sunshine to Normandy', description: 'Keep the whole camp smiling through international travel prep.', progressTarget: 2 },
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
      { id: 'tc-c1', category: 'career', title: 'Tenno Sho Spring-Autumn Sweep', description: 'Flash like Naniwa lightning across both 3200m and 2000m championships!', targetRaceId: 'tenno-sho-spring', targetRaceIds: ['tenno-sho-spring', 'tenno-sho-autumn'], progressTarget: 2, isMandatory: true },
      { id: 'tc-c2', category: 'career', title: 'Takarazuka Kinen Charge', description: 'Outkick every towering rival across Hanshin’s 2200m summer grand prix.', targetRaceId: 'takarazuka-kinen', progressTarget: 1, isMandatory: true },
      { id: 'tc-c3', category: 'career', title: 'Heisei Gray Showdown vs. Oguri', description: 'Settle the score nose-to-nose against Oguri Cap in the Tenno Sho (Autumn)!', rivalCharId: 'oguri-cap', targetRaceId: 'tenno-sho-autumn', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'tc-p1', category: 'personal', title: 'Warm Naniwa Dinners & Big Pride', description: 'Keep hunger-fueled hustle grounded with hearty affordable meals and family pride.', progressTarget: 2 },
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
      { id: 'tg-c1', category: 'career', title: 'Tokyo Yushun (Derby) Destruction', description: 'Tear straight through Fuchu’s 2400m field with divine late power!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'tg-c2', category: 'career', title: 'Clash With Symboli Kris S', description: 'Test aesthetic firepower across premier classic 2000m–2400m stages.', rivalCharId: 'symboli-kris-s', progressTarget: 2 },
      { id: 'tg-c3', category: 'career', title: 'NHK Mile Cup Spark', description: 'Display roaring closing speed even down Tokyo’s brisk 1600m straight.', targetRaceId: 'nhk-mile-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'tg-p1', category: 'personal', title: 'Leave the Paddock Fences Standing', description: 'Channel theatrical dramatic flair into clean finishes rather than kicked wooden posts.', progressTarget: 2 },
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
      { id: 'tdc-c1', category: 'career', title: 'Japan Cup Nine-Length Escape', description: 'Set a breathtaking tempo and vanish down Tokyo’s 2400m straight!', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'tdc-c2', category: 'career', title: 'Takarazuka Kinen Curtain Call', description: 'Lead Hanshin’s 2200m grand prix with fearless Broadway flair!', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
      { id: 'tdc-c3', category: 'career', title: 'Chase Romance on Every Oval', description: 'Score 3 dazzling front-running wins living out every big dream.', progressTarget: 3 },
    ],
    personal: [
      { id: 'tdc-p1', category: 'personal', title: 'Grand Dreams & Smart Tempo', description: 'Pair boundless charisma with honest energy recovery between giant voyages.', progressTarget: 2 },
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
      { id: 'th-c1', category: 'career', title: 'Wire the Kikuka Sho', description: 'Seize Kyoto/Hanshin’s 3000m classic crown with fearless front-running stamina!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'th-c2', category: 'career', title: 'Tenno Sho (Spring) Seven-Length Rule', description: 'Master Japan’s grueling 3200m marathon from start bell to finish.', targetRaceId: 'tenno-sho-spring', progressTarget: 1 },
      { id: 'th-c3', category: 'career', title: 'Takarazuka Kinen Record Dash', description: 'Complete the spring-summer grand prix double across 2200m turf.', targetRaceId: 'takarazuka-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'th-p1', category: 'personal', title: 'Unbreakable Front Pace', description: 'Refine even breathing and recovery so aggressive early splits stay sustainable.', progressTarget: 2 },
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
      { id: 'tmo-c1', category: 'career', title: 'Claim the Satsuki Sho Overturn', description: 'Steal center stage on Nakayama’s 2000m classic curtain opener!', targetRaceId: 'satsuki-sho', progressTarget: 1, isMandatory: true },
      { id: 'tmo-c2', category: 'career', title: 'Tenno Sho Spring-Autumn Reign', description: 'Perform her grand opera across both 3200m and 2000m championships!', targetRaceId: 'tenno-sho-spring', targetRaceIds: ['tenno-sho-spring', 'tenno-sho-autumn'], progressTarget: 2, isMandatory: true },
      { id: 'tmo-c3', category: 'career', title: 'Arima Kinen Century Finale', description: 'Close out Nakayama’s 2500m winter stage as the Centurial Overlord!', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'tmo-p1', category: 'personal', title: 'Bow Gracefully Behind the Curtain', description: 'Share sincere quiet moments beneath the grand speeches and operatic laughs.', progressTarget: 2 },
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
      { id: 'tt-c1', category: 'career', title: 'Satsuki Sho & Tokyo Yushun Double', description: 'Follow Symboli Rudolf’s footsteps across 2000m and 2400m with the Teio Step!', targetRaceId: 'tokyo-yushun', targetRaceIds: ['satsuki-sho', 'tokyo-yushun'], progressTarget: 2, isMandatory: true },
      { id: 'tt-c2', category: 'career', title: 'Japan Cup Bright Horizon', description: 'Prove effortless brilliance on Tokyo’s 2400m international stage.', targetRaceId: 'japan-cup', progressTarget: 1, isMandatory: true },
      { id: 'tt-c3', category: 'career', title: 'Arima Kinen Miracle Comeback', description: 'Return smiling past every setback to claim Nakayama’s 2500m winter crown!', targetRaceId: 'arima-kinen', progressTarget: 1, isMandatory: true },
    ],
    personal: [
      { id: 'tt-p1', category: 'personal', title: 'Bouncing High Without Skipping Rest', description: 'Keep playful honey-drink energy smartly balanced with careful leg checks.', progressTarget: 2 },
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
      { id: 'tj-c1', category: 'career', title: 'Tenno Sho (Autumn) Record Dash', description: 'Blast Tokyo’s 2000m record clock straight off the wall!', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'tj-c2', category: 'career', title: 'AJCC & Sapporo Momentum', description: 'Chain sharp 2000m–2200m turf victories keeping her style effortlessly cool.', targetRaceId: 'american-jcc', progressTarget: 1 },
      { id: 'tj-c3', category: 'career', title: 'Prove Hard Work Looks Chic', description: 'Log 3 graded victories showing polish and grit go together.', progressTarget: 3 },
    ],
    personal: [
      { id: 'tj-p1', category: 'personal', title: 'Nail Care & Smart Warm-Ups', description: 'Keep hooves immaculate and training steady even when Gold Ship acts chaotic.', progressTarget: 2 },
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
      { id: 'trn-c1', category: 'career', title: 'February Stakes Sand Control', description: 'Cruise straight to the wire over Tokyo’s 1600m premier dirt G1.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'trn-c2', category: 'career', title: 'Champions Cup Dominance', description: 'Own Chukyo’s 1800m winter dirt showcase with sleek composure.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'trn-c3', category: 'career', title: 'Outrun Every Information Broker', description: 'Collect 3 thrilling dirt victories staying one step ahead of the pack.', progressTarget: 3 },
    ],
    personal: [
      { id: 'trn-p1', category: 'personal', title: 'Thrills Worth Chasing Safely', description: 'Channel playful info-broker curiosity into sharp tactical edge and rest.', progressTarget: 2 },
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
      { id: 'ttz-c1', category: 'career', title: 'Kyoto Daishoten Breakthrough', description: 'Shock the Golden Era over Kyoto’s 2400m autumn stage!', targetRaceId: 'kyoto-daishoten', progressTarget: 1, isMandatory: true },
      { id: 'ttz-c2', category: 'career', title: 'Chase the Triple Crown Dream', description: 'Give 110% across classic turf fixtures without breaking her gentle body.', targetRaceId: 'tokyo-yushun', targetRaceIds: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'ttz-c3', category: 'career', title: 'Three Healthy Heartfelt Wins', description: 'Prove fierce spirit paired with careful pacing reaches the winner’s circle.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ttz-p1', category: 'personal', title: 'Pacing Heart Before Fever', description: 'Learn to rest proudly before pushing too hard on dizzy days.', progressTarget: 2 },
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
      { id: 'twt-c1', category: 'career', title: 'All Comers Full-Throttle Escape', description: 'Blast five lengths clear and never look back across Nakayama’s 2200m!', targetRaceId: 'all-comers', progressTarget: 1 },
      { id: 'twt-c2', category: 'career', title: 'Tanabata Sho Turbo Show', description: 'Unleash maximum boost from gate break to finish banner!', targetRaceId: 'tanabata-sho', progressTarget: 1 },
      { id: 'twt-c3', category: 'career', title: 'Three Unstoppable Escapes', description: 'Show the whole grandstand why Twin Turbo means zero brakes!', progressTarget: 3 },
    ],
    personal: [
      { id: 'twt-p1', category: 'personal', title: 'Pit Stops Count as Strategy', description: 'Keep her boundless Junior-Division cheer healthy with real rest stops.', progressTarget: 2 },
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
      { id: 'vx-c1', category: 'career', title: 'Victoria Mile Queen’s Double', description: 'Stand crowned atop Tokyo’s 1600m championship proving her royal claim!', targetRaceId: 'victoria-mile', progressTarget: 1, isMandatory: true },
      { id: 'vx-c2', category: 'career', title: 'Answer the Triple Tiara Shadow', description: 'Challenge Gentildonna fearlessly across the classic 2000m–2400m stages.', rivalCharId: 'gentildonna', targetRaceId: 'shuka-sho', targetRaceIds: ['oka-sho', 'yushun-himba', 'shuka-sho'], progressTarget: 3, isMandatory: true },
      { id: 'vx-c3', category: 'career', title: 'Three Regal Triumphs', description: 'Lead her sisters proudly through high-stakes turf championships.', progressTarget: 3 },
    ],
    personal: [
      { id: 'vx-p1', category: 'personal', title: 'Dignity Beyond Silver', description: 'Let herself smile beside Vivlos and Cheval Grand without hiding frustration.', progressTarget: 2 },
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
      { id: 'vp-c1', category: 'career', title: 'Arima Kinen Foundation', description: 'Claim Nakayama’s 2500m winter classic before crossing the sea.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'vp-c2', category: 'career', title: 'Satsuki Sho Opening Crown', description: 'Strike early down Nakayama’s 2000m classic stretch with serene grit.', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'vp-c3', category: 'career', title: 'Dubai World Cup Triumph', description: 'Deliver hope and glory on Meydan’s 2000m flagship dirt stage.', targetRaceId: 'dubai-world-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'vp-p1', category: 'personal', title: 'Carry Everyone’s Prayers', description: 'Channel pressure into steady, courageous stride work and warm circle bonds.', progressTarget: 2 },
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
      { id: 'vv-c1', category: 'career', title: 'Claim the Autumn Shuka Sho', description: 'Shine brightly across Kyoto’s 2000m classic filly finale.', targetRaceId: 'shuka-sho', progressTarget: 1 },
      { id: 'vv-c2', category: 'career', title: 'Dazzle in the Dubai Turf', description: 'Steal the spotlight under Meydan’s 1800m floodlights.', targetRaceId: 'dubai-turf', progressTarget: 1 },
      { id: 'vv-c3', category: 'career', title: 'Make Every Stadium Sparkle', description: 'Claim 3 glamorous graded victories proving charm meets championship grit.', progressTarget: 3 },
    ],
    personal: [
      { id: 'vv-p1', category: 'personal', title: 'Sparkle With Real Discipline', description: 'Pair playful charm with sharp conditioning ahead of overseas trips.', progressTarget: 2 },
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
      { id: 'vk-c1', category: 'career', title: 'Claim the Derby Spotlight', description: 'Deliver explosive late acceleration on Tokyo’s 2400m grand stage.', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'vk-c2', category: 'career', title: 'Settle the Score with Scarlet', description: 'Push Mile and Medium speed against her fierce rival Daiwa Scarlet.', rivalCharId: 'daiwa-scarlet', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'vk-c3', category: 'career', title: 'Japan Cup Seven-Crown Statement', description: 'Stamp an unforgettable roar down Fuchu’s 2400m championship stretch.', targetRaceId: 'japan-cup', progressTarget: 1 },
    ],
    personal: [
      { id: 'vk-p1', category: 'personal', title: 'Cool Heart Underneath Swagger', description: 'Admit when tired or worried without feeling less cool.', progressTarget: 2 },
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
      { id: 'wm-c1', category: 'career', title: 'Nikkei Sho & All Comers Grit', description: 'Prove iron endurance across Nakayama’s tough 2200m–2500m fixtures.', targetRaceId: 'all-comers', progressTarget: 1 },
      { id: 'wm-c2', category: 'career', title: 'Queen Elizabeth II Cup Battle', description: 'Chase Kyoto’s 2200m autumn championship crown with fearless nerve.', targetRaceId: 'queen-elizabeth-ii-cup', progressTarget: 1 },
      { id: 'wm-c3', category: 'career', title: 'Hong Kong Vase Conquest', description: 'Surge down Sha Tin’s 2400m straight to claim her crowning international G1!', targetRaceId: 'hk-vase', progressTarget: 1 },
    ],
    personal: [
      { id: 'wm-p1', category: 'personal', title: 'Steady Courage Across Seasons', description: 'Keep her resilient heart fresh from spring trials through December abroad.', progressTarget: 2 },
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
      { id: 'wv-c1', category: 'career', title: 'Defy the Silver Shadow at Kikuka Sho', description: 'Rise taller every race challenging Orfevre down Kyoto’s 3000m classic!', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'wv-c2', category: 'career', title: 'Nikkei Sho Comeback Fire', description: 'Claim Nakayama’s 2500m spring test with unyielding resolve.', targetRaceId: 'nikkei-sho', progressTarget: 1 },
      { id: 'wv-c3', category: 'career', title: 'Arima Kinen Seven-Down, Eight-Up', description: 'Fight straight to the wire proving her spirit never breaks!', targetRaceId: 'arima-kinen', progressTarget: 1 },
    ],
    personal: [
      { id: 'wv-p1', category: 'personal', title: 'Keep Standing Tall After Silver', description: 'Celebrate steady recovery and genuine pride in every courageous run.', progressTarget: 2 },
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
      { id: 'wt-c1', category: 'career', title: 'Cry Tears of Joy at the Derby', description: 'Fulfill her lifelong dream down Tokyo’s 2400m straight!', targetRaceId: 'tokyo-yushun', progressTarget: 1 },
      { id: 'wt-c2', category: 'career', title: 'Stand Fierce Against BNW Rivals', description: 'Trade emotional surges with Biwa Hayahide and Narita Taishin.', rivalCharId: 'biwa-hayahide', targetRaceId: 'kikuka-sho', progressTarget: 1 },
      { id: 'wt-c3', category: 'career', title: 'Three Whole-Hearted Victories', description: 'Run every single meter wearing pure honest fire on her sleeve.', progressTarget: 3 },
    ],
    personal: [
      { id: 'wt-p1', category: 'personal', title: 'Happy Tears & Cool Heads', description: 'Keep passionate excitement paired with crisp race-day energy control.', progressTarget: 2 },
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
      { id: 'wa-c1', category: 'career', title: 'Champions Cup Veteran Pride', description: 'Outlast younger sand stars down Chukyo’s tough 1800m winter lane.', targetRaceId: 'champions-cup', progressTarget: 1 },
      { id: 'wa-c2', category: 'career', title: 'February Stakes Persistence', description: 'Show steady wisdom and backbone across Tokyo’s 1600m dirt G1.', targetRaceId: 'february-stakes', progressTarget: 1 },
      { id: 'wa-c3', category: 'career', title: 'Slow & Steady Winning Arc', description: 'Collect 3 durable dirt victories proving age sharpens iron grit.', progressTarget: 3 },
    ],
    personal: [
      { id: 'wa-p1', category: 'personal', title: 'Warm Tea & Mentoring Rookies', description: 'Share calm encouragement with younger teammates while respecting her own rest.', progressTarget: 2 },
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
      { id: 'ym-c1', category: 'career', title: 'Satsuki Sho Martial Resolve', description: 'Charge straight into Nakayama’s 2000m classic battle with calm dignity!', targetRaceId: 'satsuki-sho', progressTarget: 1 },
      { id: 'ym-c2', category: 'career', title: 'Tenno Sho (Autumn) Warrior Crown', description: 'Topple the titans of 1990 across Tokyo’s 2000m championship straight.', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'ym-c3', category: 'career', title: 'Three Disciplined Duels', description: 'Win 3 graded turf fixtures with textbook martial focus.', progressTarget: 3 },
    ],
    personal: [
      { id: 'ym-p1', category: 'personal', title: 'Gentle Moments Beyond the Dojo', description: 'Share peaceful breaks honoring both quiet kindness and fierce honor.', progressTarget: 2 },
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
      { id: 'yz-c1', category: 'career', title: 'Yasuda Kinen Gale Force', description: 'Unleash the howling tempest hidden inside a calm spring breeze over 1600m!', targetRaceId: 'yasuda-kinen', progressTarget: 1 },
      { id: 'yz-c2', category: 'career', title: 'Tenno Sho (Autumn) Surprise', description: 'Defy distance doubts conquering Tokyo’s 2000m championship straight!', targetRaceId: 'tenno-sho-autumn', progressTarget: 1 },
      { id: 'yz-c3', category: 'career', title: 'Sprint-to-Middle Versatility', description: 'Capture 3 graded victories honoring calm, resolute momentum.', progressTarget: 3 },
    ],
    personal: [
      { id: 'yz-p1', category: 'personal', title: 'Listening to the Wind Quietly', description: 'Pair peaceful contemplation with explosive race-day confidence.', progressTarget: 2 },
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
      { id: 'yb-c1', category: 'career', title: 'Shine Bright at the Oka Sho', description: 'Carry her sparkling city dreams onto Hanshin’s 1600m classic stage!', targetRaceId: 'oka-sho', progressTarget: 1 },
      { id: 'yb-c2', category: 'career', title: 'Yushun Himba Country Grit', description: 'Run proudly through Tokyo’s 2400m spotlight with honest heart.', targetRaceId: 'yushun-himba', progressTarget: 1 },
      { id: 'yb-c3', category: 'career', title: 'Queen Stakes Snow Queen', description: 'Claim 3 graded victories blending city polish with country tenacity.', targetRaceId: 'queen-stakes', progressTarget: 1 },
    ],
    personal: [
      { id: 'yb-p1', category: 'personal', title: 'City Style, Homegrown Heart', description: 'Admire Gold City’s flair while remembering her own warmth is already radiant.', progressTarget: 2 },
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
      { id: 'zrr-c1', category: 'career', title: 'Autumn Crown Foundation', description: 'Claim Tokyo’s 2400m Japan Cup on the road to her historic Autumn Triple Crown.', targetRaceId: 'japan-cup', progressTarget: 1 },
      { id: 'zrr-c2', category: 'career', title: 'Arima Kinen Chronicle', description: 'Complete the autumn chapter across Nakayama’s 2500m winter test.', targetRaceId: 'arima-kinen', progressTarget: 1 },
      { id: 'zrr-c3', category: 'career', title: 'Juddmonte International Quest', description: 'Travel to York, UK and duel Europe’s best across 2063m turf.', targetRaceId: 'juddmonte-international', progressTarget: 1 },
    ],
    personal: [
      { id: 'zrr-p1', category: 'personal', title: 'Write a True Hero’s Chapter', description: 'Find quiet courage balancing classic storybooks with real-world turf battles.', progressTarget: 2 },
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

export function validateCareerObjectivesAgainstCalendar(): {
  valid: boolean;
  totalCharacters: number;
  brokenReferences: Array<{ charId: string; objectiveId: string; raceId: string }>;
} {
  const brokenReferences: Array<{ charId: string; objectiveId: string; raceId: string }> = [];
  for (const bundle of CHARACTER_OBJECTIVES_LIST) {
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
  return {
    valid: brokenReferences.length === 0,
    totalCharacters: CHARACTER_OBJECTIVES_LIST.length,
    brokenReferences,
  };
}
