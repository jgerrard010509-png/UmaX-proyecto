/**
 * Complete Alphabetically Ordered (A–Z) Individual Career, Personal, Hidden & Legacy Objectives.
 *
 * Covers ALL 146 recruitable Umamusume with 4 distinct objective categories:
 *   1. Career Goals   (major championships, Triple Crown/Tiara, rivalries, distances)
 *   2. Personal Goals (friendship, confidence, hobbies, personal growth)
 *   3. Hidden Goals   (revealed via milestones, secrets, bond progression)
 *   4. Legacy Goals   (what the trainee wishes to leave behind & post-career ambitions)
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { CHARACTER_RELATIONSHIP_PROFILE_BY_ID } from '../relationships/characterRelationshipProfiles.js';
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
}

const HANDCRAFTED_OBJECTIVES: Record<
  string,
  Pick<CharacterObjectivesBundle, 'career' | 'personal' | 'hidden' | 'legacy' | 'potentialChallenges' | 'keyRivalNames'>
> = {
  'aston-machan': {
    career: [
      { id: 'am-c1', category: 'career', title: 'Claim Sprint G1 Glory', description: 'Prove her blistering early speed on Japan’s premier sprint stage (Sprinters Stakes).', progressTarget: 1 },
      { id: 'am-c2', category: 'career', title: 'Outrun the 2007 Spotlight', description: 'Win 3 graded fixtures against her storied Mile/Sprint generation.', progressTarget: 3 },
    ],
    personal: [
      { id: 'am-p1', category: 'personal', title: 'Scrapbook of Firsts', description: 'Build lasting everyday outings and memories she can always look back on.', progressTarget: 2 },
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
  'daiwa-scarlet': {
    career: [
      { id: 'ds-c1', category: 'career', title: 'Pursue the Triple Tiara', description: 'Target the Oka Sho, Yushun Himba (Oaks), and Shuka Sho as the unmistakable #1.', progressTarget: 3 },
      { id: 'ds-c2', category: 'career', title: 'Establish Herself as #1', description: 'Stay atop her fiercely competitive rivalry with Vodka through decisive wins.', rivalCharId: 'vodka', progressTarget: 2 },
    ],
    personal: [
      { id: 'ds-p1', category: 'personal', title: 'Balance Pride & Cooperation', description: 'Learn to trust her Trainer with honest fatigue reports instead of hiding strain.' },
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
  'gentildonna': {
    career: [
      { id: 'gd-c1', category: 'career', title: 'Command the Triple Tiara', description: 'Dominate the filly classics with unyielding poise and strength.', progressTarget: 3 },
      { id: 'gd-c2', category: 'career', title: 'Conquer the Japan Cup', description: 'Assert absolute supremacy across 2400m Medium Turf.', progressTarget: 1 },
    ],
    personal: [
      { id: 'gd-p1', category: 'personal', title: 'Grace Beyond Power', description: 'Discover moments of genuine ease where she does not need armor.' },
    ],
    hidden: [
      { id: 'gd-h1', category: 'hidden', title: 'Equal Beside the Throne', description: 'Earn her unguarded respect through fearless coaching and unwavering consistency.', conditionSummary: 'Reach high Respect & Trust dimensions' },
    ],
    legacy: [
      { id: 'gd-l1', category: 'legacy', title: 'Undisputed Empress of Strength', description: 'Leave a standard of excellence whispered across generations.' },
    ],
    potentialChallenges: ['Refuses mediocrity; demanding recruitment and high training intensity.'],
    keyRivalNames: ['Orfevre', 'Gold Ship'],
  },
  'gold-ship': {
    career: [
      { id: 'gs-c1', category: 'career', title: 'Stayer’s Grand Stage', description: 'Unleash her iconic late surge in Kikuka Sho and Tenno Sho (Spring).', progressTarget: 2 },
      { id: 'gs-c2', category: 'career', title: 'Arima Kinen Showstopper', description: 'Deliver an unforgettable winter finale on her own unpredictable terms.', progressTarget: 1 },
    ],
    personal: [
      { id: 'gs-p1', category: 'personal', title: 'Keep Practice Unpredictably Fun', description: 'Try varied recreation outings so boredom never derails her focus.' },
    ],
    hidden: [
      { id: 'gs-h1', category: 'hidden', title: 'Plan 564 Unlocked', description: 'Keep her motivated through unconventional victory streaks.', conditionSummary: 'Complete 3 outings and win 2 races' },
    ],
    legacy: [
      { id: 'gs-l1', category: 'legacy', title: 'Legend Nobody Can Duplicate', description: 'Inspire runners to win freely without surrendering who they are.' },
    ],
    potentialChallenges: ['Mood swings and chaotic detours require calm patience and humor.'],
    keyRivalNames: ['Gentildonna', 'Mejiro McQueen'],
  },
  'manhattan-cafe': {
    career: [
      { id: 'mc-c1', category: 'career', title: 'Chase the Long-Distance Shadow', description: 'Build stamina mastery toward the Kikuka Sho and Tenno Sho (Spring).', progressTarget: 2 },
      { id: 'mc-c2', category: 'career', title: 'Arima Kinen Midnight Surge', description: 'Catch the elusive shadow ahead under winter twilight.', progressTarget: 1 },
    ],
    personal: [
      { id: 'mc-p1', category: 'personal', title: 'Quiet Coffee Rituals', description: 'Share calm rest days and quiet breaks that keep her grounded.' },
    ],
    hidden: [
      { id: 'mc-h1', category: 'hidden', title: 'Walking Ahead of Her Friend', description: 'Reach a breakthrough where her own footsteps lead the way.', conditionSummary: 'Build high Stamina & Emotional Closeness' },
    ],
    legacy: [
      { id: 'mc-l1', category: 'legacy', title: 'A Brew Worth Remembering', description: 'Leave behind a quiet grace and resilience alongside her lifelong dream.' },
    ],
    potentialChallenges: ['Sensitive to severe fatigue; watch low-energy lines closely.'],
    keyRivalNames: ['Agnes Tachyon', 'Jungle Pocket'],
  },
  'mihono-bourbon': {
    career: [
      { id: 'mb-c1', category: 'career', title: 'Pursue the Classic Triple Crown', description: 'Target Satsuki Sho, Tokyo Yushun (Derby), and Kikuka Sho with relentless precision.', progressTarget: 3 },
      { id: 'mb-c2', category: 'career', title: 'Prepare for the Kikuka Sho', description: 'Develop Stamina and pacing discipline to conquer 3000m Long Turf.', progressTarget: 1 },
    ],
    personal: [
      { id: 'mb-p1', category: 'personal', title: 'Identity Beyond Directives', description: 'Explore hobbies, laughter, and personal wishes outside strict training schedules.' },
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
  'rice-shower': {
    career: [
      { id: 'rs-c1', category: 'career', title: 'Prove Herself on Stayer Turf', description: 'Build Stamina and Guts toward the Kikuka Sho and Tenno Sho (Spring).', progressTarget: 2 },
      { id: 'rs-c2', category: 'career', title: 'Run for Everyone’s Cheers', description: 'Earn decisive wins that turn whispers into thunderous applause.', progressTarget: 3 },
    ],
    personal: [
      { id: 'rs-p1', category: 'personal', title: 'Quiet Self-Confidence', description: 'Overcome self-doubt through gentle encouragement and reliable pacing.' },
    ],
    hidden: [
      { id: 'rs-h1', category: 'hidden', title: 'Blue Rose Heroine', description: 'Collect victories while keeping morale steady and feeling cherished.', conditionSummary: 'Reach high Comfort & win 3 races' },
    ],
    legacy: [
      { id: 'rs-l1', category: 'legacy', title: 'A Heel Who Became a Hero', description: 'Leave a gentle legacy that proves perseverance changes hearts.' },
    ],
    potentialChallenges: ['Needs gentle reassurance when morale dips after tough races.'],
    keyRivalNames: ['Mihono Bourbon', 'Mejiro McQueen'],
  },
  'rulership': {
    career: [
      { id: 'rl-c1', category: 'career', title: 'Command the Medium Crown', description: 'Excel across premier 2000m–2400m Medium Turf fixtures.', progressTarget: 2 },
      { id: 'rl-c2', category: 'career', title: 'International Poise', description: 'Forge a polished winning record worthy of a commanding lineage.', progressTarget: 3 },
    ],
    personal: [
      { id: 'rl-p1', category: 'personal', title: 'Composure & Vulnerability', description: 'Share candid strategic conversations without hiding doubts behind pride.' },
    ],
    hidden: [
      { id: 'rl-h1', category: 'hidden', title: 'True Sovereignty', description: 'Unlock an unbroken trust bond rooted in mutual clarity and respect.', conditionSummary: 'Reach strong Respect & Intellectual Connection' },
    ],
    legacy: [
      { id: 'rl-l1', category: 'legacy', title: 'Standard of Refined Authority', description: 'Leave a calm, towering example for the next generation.' },
    ],
    potentialChallenges: ['Demands crisp tactical planning and dislikes sloppy preparation.'],
    keyRivalNames: ['Orfevre', 'Gentildonna'],
  },
  'vodka': {
    career: [
      { id: 'vk-c1', category: 'career', title: 'Claim the Derby Spotlight', description: 'Deliver explosive late acceleration on Tokyo’s 2400m grand stage.', progressTarget: 1 },
      { id: 'vk-c2', category: 'career', title: 'Settle the Score with Scarlet', description: 'Push Mile and Medium speed against her fierce rival Daiwa Scarlet.', rivalCharId: 'daiwa-scarlet', progressTarget: 2 },
    ],
    personal: [
      { id: 'vk-p1', category: 'personal', title: 'Cool Heart Underneath Swagger', description: 'Admit when tired or worried without feeling less cool.' },
    ],
    hidden: [
      { id: 'vk-h1', category: 'hidden', title: 'Legend in the Making', description: 'Chain explosive victories fueled by Power and sheer determination.', conditionSummary: 'Win 3 races with high Power' },
    ],
    legacy: [
      { id: 'vk-l1', category: 'legacy', title: 'The Coolest Runner Ever', description: 'Leave a fearless roar echoing down the final straight.' },
    ],
    potentialChallenges: ['Acts tougher than she feels when energy dips below 40%.'],
    keyRivalNames: ['Daiwa Scarlet'],
  },
};

export const CHARACTER_OBJECTIVES_LIST: CharacterObjectivesBundle[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const hand = HANDCRAFTED_OBJECTIVES[c.id];
    const rel = CHARACTER_RELATIONSHIP_PROFILE_BY_ID[c.id];
    const rivals = hand?.keyRivalNames ||
      (c.closeFriends || [])
        .slice(0, 2)
        .map((id) => UMAMUSUME_CHARACTERS.find((x) => x.id === id)?.name)
        .filter((n): n is string => Boolean(n));

    const career = hand?.career || [
      {
        id: `${c.id}-c1`,
        category: 'career' as const,
        title: `Master ${c.runningStyle} Form`,
        description: `Win your first official Twinkle Series fixture showcasing ${c.name}’s signature ${c.runningStyle} stride.`,
        progressTarget: 1,
      },
      {
        id: `${c.id}-c2`,
        category: 'career' as const,
        title: 'Graded Race Breakthrough',
        description: `Log 3 career victories and establish ${c.name} as a respected contender on the JRA calendar.`,
        progressTarget: 3,
      },
    ];

    const personal = hand?.personal || [
      {
        id: `${c.id}-p1`,
        category: 'personal' as const,
        title: `Understand ${c.name} Beyond the Track`,
        description: rel?.socialPreferences
          ? `${rel.socialPreferences}`
          : `Share meaningful outings and steady support outside daily split times.`,
        progressTarget: 2,
      },
    ];

    const hidden = hand?.hidden || [
      {
        id: `${c.id}-h1`,
        category: 'hidden' as const,
        title: 'Quiet Milestone Together',
        description: `Unlock a hidden bond moment through steady care, healthy training, and consistent trust.`,
        conditionSummary: 'Complete 6+ trainings with zero active injuries or win her own plushie',
      },
    ];

    const legacy = hand?.legacy || [
      {
        id: `${c.id}-l1`,
        category: 'legacy' as const,
        title: `${c.name}’s Lasting Mark`,
        description: `Finish her competitive arc proud of every race, friendship, and lesson left at Tracen Academy.`,
      },
    ];

    const potentialChallenges = hand?.potentialChallenges || [
      rel?.dislikedInteractions
        ? `Stay attentive to pacing and avoid rushing her rhythm.`
        : `Balance training ambition with consistent rest and morale care.`,
    ];

    return {
      charId: c.id,
      name: c.name,
      career,
      personal,
      hidden,
      legacy,
      potentialChallenges,
      keyRivalNames: rivals,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const CHARACTER_OBJECTIVES_BY_ID: Record<string, CharacterObjectivesBundle> =
  Object.fromEntries(CHARACTER_OBJECTIVES_LIST.map((b) => [b.charId, b]));

export function buildInitialObjectivesForTrainee(charId: string): TraineeObjective[] {
  const bundle = CHARACTER_OBJECTIVES_BY_ID[charId];
  if (!bundle) return [];
  return [
    ...bundle.career.map((o) => ({ ...o, revealed: true, completed: false, progressCurrent: 0 })),
    ...bundle.personal.map((o) => ({ ...o, revealed: true, completed: false, progressCurrent: 0 })),
    ...bundle.hidden.map((o) => ({ ...o, revealed: false, completed: false, progressCurrent: 0 })),
    ...bundle.legacy.map((o) => ({ ...o, revealed: true, completed: false, progressCurrent: 0 })),
  ];
}
