/**
 * Recreation, Shrine Omikuji (5 authentic tiers with real buffs/debuffs),
 * 3-Round Plushie Crane Game (ordinary, connected 2–5 chains, rare Giant plushies),
 * Town Lottery (Senior Year garapon odds), and Unified Trainer Inventory Item Catalog.
 */

import type { InventoryItemCategory, ItemRarity, TraineeStats } from '../../types/social.js';
import { CHARACTER_PLUSHIE_CATALOG } from './plushieCatalog.js';

export const RARITY_ORDER: ItemRarity[] = [
  'common',
  'uncommon',
  'rare',
  'super-rare',
  'epic',
  'legendary',
  'mythical',
  'secret',
];

export const RARITY_LABELS: Record<ItemRarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  'super-rare': 'Super Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  mythical: 'Mythical',
  secret: 'Secret',
};

export function getRarityBadgeClass(rarity: ItemRarity): string {
  switch (rarity) {
    case 'secret':
      return 'border-fuchsia-500/60 bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300';
    case 'mythical':
      return 'border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300';
    case 'legendary':
      return 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300';
    case 'epic':
      return 'border-purple-500/55 bg-purple-500/15 text-purple-700 dark:text-purple-300';
    case 'super-rare':
      return 'border-indigo-500/50 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300';
    case 'rare':
      return 'border-sky-500/45 bg-sky-500/15 text-sky-700 dark:text-sky-300';
    case 'uncommon':
      return 'border-emerald-500/45 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    default:
      return 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-muted)]';
  }
}

export type RecreationType =
  | 'shopping'
  | 'restaurant'
  | 'arcade'
  | 'sightseeing'
  | 'hangout'
  | 'shrine'
  | 'crane-game'
  | 'lottery';

export interface RecreationActivityDef {
  id: RecreationType;
  label: string;
  location: string;
  description: string;
  energyDelta: number;
  moodStep: number;
  bondDelta: number;
  skillPointsDelta: number;
}

export const RECREATION_ACTIVITIES: RecreationActivityDef[] = [
  {
    id: 'shopping',
    label: 'Shopping Trip',
    location: 'Shibuya & Fuchu Mall',
    description: 'Browse streetwear, ear-cutout caps, and replacement running socks together.',
    energyDelta: 12,
    moodStep: 1,
    bondDelta: 1.0,
    skillPointsDelta: 10,
  },
  {
    id: 'restaurant',
    label: 'Restaurant Visit',
    location: 'Fuchu Station Alley',
    description: 'Share a hearty recovery meal — from ramen bowls to giant carrot hamburgers.',
    energyDelta: 24,
    moodStep: 1,
    bondDelta: 1.1,
    skillPointsDelta: 8,
  },
  {
    id: 'arcade',
    label: 'Arcade Hangout',
    location: 'Tracen Shopping District Arcade',
    description: 'Rhythm games, photo booths, and friendly competitive high-score bragging.',
    energyDelta: 10,
    moodStep: 2,
    bondDelta: 1.1,
    skillPointsDelta: 12,
  },
  {
    id: 'sightseeing',
    label: 'Sightseeing',
    location: 'Tama River & Tokyo Overlook',
    description: 'Take a scenic afternoon stroll away from stopwatches and racing headlines.',
    energyDelta: 18,
    moodStep: 1,
    bondDelta: 1.2,
    skillPointsDelta: 10,
  },
  {
    id: 'hangout',
    label: 'Spend Time Together',
    location: 'Campus Courtyard',
    description: 'An easygoing break talking about dreams, hobbies, and everyday academy life.',
    energyDelta: 16,
    moodStep: 1,
    bondDelta: 1.3,
    skillPointsDelta: 8,
  },
];

export interface ShrineFortune {
  id: 'daikichi' | 'chukichi' | 'shokichi' | 'kyo' | 'daikyo';
  jpLabel: string;
  label: string;
  weight: number;
  energyDelta: number;
  moodStep: number;
  clearsMinorCondition: boolean;
  skillPointsDelta: number;
  bondDelta: number;
  blessingNote: string;
  tempEffect: {
    id: string;
    label: string;
    kind: 'buff' | 'debuff';
    failureRateMod: number;
    trainingGainMod: number;
    raceScoreMod: number;
    daysRemaining: number;
    description: string;
  };
}

/**
 * Authentic 5-tier Shrine Omikuji table.
 * Not every visit is beneficial — Misfortune and Great Misfortune apply real
 * temporary penalties so visiting the shrine carries genuine suspense.
 */
export const SHRINE_FORTUNES: ShrineFortune[] = [
  {
    id: 'daikichi',
    jpLabel: '大吉',
    label: 'Great Blessing',
    weight: 14,
    energyDelta: 24,
    moodStep: 2,
    clearsMinorCondition: true,
    skillPointsDelta: 28,
    bondDelta: 1.8,
    blessingNote: 'A radiant omen! Peak stride and sharp focus for the next 3 days.',
    tempEffect: {
      id: 'omikuji-daikichi',
      label: 'Great Blessing (大吉)',
      kind: 'buff',
      failureRateMod: -8,
      trainingGainMod: 0.12,
      raceScoreMod: 10,
      daysRemaining: 3,
      description: '-8% training fail risk, +12% training gains, +10 race composure (3 days).',
    },
  },
  {
    id: 'chukichi',
    jpLabel: '中吉',
    label: 'Middle Blessing',
    weight: 26,
    energyDelta: 14,
    moodStep: 1,
    clearsMinorCondition: false,
    skillPointsDelta: 16,
    bondDelta: 1.2,
    blessingNote: 'Steady fortune awaits when conditioning and rest stay balanced.',
    tempEffect: {
      id: 'omikuji-chukichi',
      label: 'Middle Blessing (中吉)',
      kind: 'buff',
      failureRateMod: -4,
      trainingGainMod: 0.06,
      raceScoreMod: 5,
      daysRemaining: 2,
      description: '-4% training fail risk, +6% training gains, +5 race composure (2 days).',
    },
  },
  {
    id: 'shokichi',
    jpLabel: '小吉',
    label: 'Small Blessing',
    weight: 30,
    energyDelta: 8,
    moodStep: 0,
    clearsMinorCondition: false,
    skillPointsDelta: 10,
    bondDelta: 0.8,
    blessingNote: 'Small joys add up — modest tailwind for tomorrow’s practice.',
    tempEffect: {
      id: 'omikuji-shokichi',
      label: 'Small Blessing (小吉)',
      kind: 'buff',
      failureRateMod: -2,
      trainingGainMod: 0.04,
      raceScoreMod: 2,
      daysRemaining: 1,
      description: '-2% training fail risk, +4% training gains (1 day).',
    },
  },
  {
    id: 'kyo',
    jpLabel: '凶',
    label: 'Misfortune',
    weight: 22,
    energyDelta: -8,
    moodStep: -1,
    clearsMinorCondition: false,
    skillPointsDelta: 0,
    bondDelta: 0.2,
    blessingNote: 'Tie the slip to the pine rack — heavy air may slow training slightly.',
    tempEffect: {
      id: 'omikuji-kyo',
      label: 'Misfortune (凶)',
      kind: 'debuff',
      failureRateMod: 7,
      trainingGainMod: -0.05,
      raceScoreMod: -4,
      daysRemaining: 2,
      description: '+7% training fail risk, -5% training gains (2 days). Rest to play safe.',
    },
  },
  {
    id: 'daikyo',
    jpLabel: '大凶',
    label: 'Great Misfortune',
    weight: 8,
    energyDelta: -14,
    moodStep: -2,
    clearsMinorCondition: false,
    skillPointsDelta: 0,
    bondDelta: 0,
    blessingNote: 'A grim omen! Watch footing closely — overworking today invites stumbles.',
    tempEffect: {
      id: 'omikuji-daikyo',
      label: 'Great Misfortune (大凶)',
      kind: 'debuff',
      failureRateMod: 14,
      trainingGainMod: -0.1,
      raceScoreMod: -8,
      daysRemaining: 2,
      description: '+14% training fail risk, -10% training gains, -8 race poise (2 days).',
    },
  },
];

export const CRANE_GAME_ROUNDS = 3;

export interface PlushiePrize {
  id: string;
  name: string;
  size: 'ordinary' | 'giant';
  rarity: ItemRarity;
  weight: number;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
  charId: string;
}

/**
 * Complete 146-character plushie catalog (ordinary + rare giant variants).
 * Zero generic mascot filler rewards remain as main Crane Game prizes.
 */
export const PLUSHIE_PRIZES: PlushiePrize[] = CHARACTER_PLUSHIE_CATALOG.map((p) => ({
  id: p.id,
  name: p.name,
  size: p.size,
  rarity: p.rarity,
  weight: p.weight,
  moodStep: p.moodStep,
  skillPointsDelta: p.skillPointsDelta,
  bondDelta: p.bondDelta,
  charId: p.charId,
}));

export interface InventoryItemDef {
  id: string;
  name: string;
  category: InventoryItemCategory;
  rarity: ItemRarity;
  description: string;
  effectSummary: string;
  source: 'lottery' | 'crane-game' | 'event' | 'seasonal' | 'shrine' | 'career';
  energyRestore?: number;
  moodStep?: number;
  skillPointsBonus?: number;
  bondBonus?: number;
  statBonus?: Partial<TraineeStats>;
  clearsMinorCondition?: boolean;
  triggersSpecialEvent?: string;
}

export const INVENTORY_ITEM_CATALOG: Record<string, InventoryItemDef> = {
  'hot-spring-ticket': {
    id: 'hot-spring-ticket',
    name: 'Hot Spring Ticket',
    category: 'experience',
    rarity: 'mythical',
    description: 'Ultra-rare golden voucher for an overnight stay at Yukoma Hot Springs Inn — the crown prize of the town raffle (~3% odds, no pity).',
    effectSummary: 'Special experience: +50 Energy, +2 Mood, +35 SP, +3.5 Bond, clears mild fatigue & unlocks a special DM memory.',
    source: 'lottery',
    energyRestore: 50,
    moodStep: 2,
    skillPointsBonus: 35,
    bondBonus: 3.5,
    clearsMinorCondition: true,
    triggersSpecialEvent: 'hot-spring-trip',
  },
  'goddess-statue-medallion': {
    id: 'goddess-statue-medallion',
    name: 'Three Goddesses Starlight Medallion',
    category: 'career',
    rarity: 'secret',
    description: 'An iridescent ceremonial medallion whispering encouragement from Tracen’s courtyard legend.',
    effectSummary: 'Secret career keepsake: +20 SP, +10 all core focus (+6 Speed/Stamina/Wit), +2.0 Bond.',
    source: 'lottery',
    statBonus: { speed: 6, stamina: 6, wit: 6 },
    skillPointsBonus: 20,
    bondBonus: 2.0,
  },
  'golden-g1-invitation': {
    id: 'golden-g1-invitation',
    name: 'VIP G1 Paddock Pass',
    category: 'experience',
    rarity: 'legendary',
    description: 'Exclusive backstage invitation granting front-row insight during classic championship trials.',
    effectSummary: 'Experience: +28 SP, +10 Wit, +1 Mood, +2.0 Bond.',
    source: 'lottery',
    statBonus: { wit: 10 },
    skillPointsBonus: 28,
    moodStep: 1,
    bondBonus: 2.0,
  },
  'champion-crown-tea': {
    id: 'champion-crown-tea',
    name: 'Emperor’s Reserve Matcha Set',
    category: 'character-item',
    rarity: 'epic',
    description: 'Refined ceremonial tea blend prized by aristocratic champions and composed strategists alike.',
    effectSummary: 'Gift/recovery: +24 Energy, +1 Mood, +16 SP, +1.8 Bond.',
    source: 'lottery',
    energyRestore: 24,
    moodStep: 1,
    skillPointsBonus: 16,
    bondBonus: 1.8,
  },
  'pro-compression-wrap': {
    id: 'pro-compression-wrap',
    name: 'Pro Turf Compression Wraps',
    category: 'training',
    rarity: 'super-rare',
    description: 'High-support athletic wraps engineered for explosive closing kicks and tendon stability.',
    effectSummary: 'Training gear: +12 Speed, +8 Power, +15 SP.',
    source: 'lottery',
    statBonus: { speed: 12, power: 8 },
    skillPointsBonus: 15,
  },
  'deluxe-carrot-hamburg': {
    id: 'deluxe-carrot-hamburg',
    name: 'Deluxe Carrot Hamburger Set',
    category: 'consumable',
    rarity: 'rare',
    description: 'Towering golden-seared steak platter worthy of a G1 celebration.',
    effectSummary: 'Use on trainee: +35 Energy, +1 Mood, +15 SP, +1.2 Bond.',
    source: 'lottery',
    energyRestore: 35,
    moodStep: 1,
    skillPointsBonus: 15,
    bondBonus: 1.2,
  },
  'vitality-tea': {
    id: 'vitality-tea',
    name: 'Chamomile Recovery Tea',
    category: 'recovery',
    rarity: 'rare',
    description: 'Warm soothing herbal tea that calms jitters and eases mild medical conditions.',
    effectSummary: 'Recovery: +15 Energy, +1 Mood, clears one mild condition.',
    source: 'event',
    energyRestore: 15,
    moodStep: 1,
    clearsMinorCondition: true,
    bondBonus: 0.8,
  },
  'ribbon-charm': {
    id: 'ribbon-charm',
    name: 'Victory Ribbon Charm',
    category: 'gift',
    rarity: 'rare',
    description: 'Woven keepsake ribbon blessed for clean starts and steady strides.',
    effectSummary: 'Gift: +1 Mood, +12 SP, +1.5 Bond.',
    source: 'shrine',
    moodStep: 1,
    skillPointsBonus: 12,
    bondBonus: 1.5,
  },
  'premium-carrot-basket': {
    id: 'premium-carrot-basket',
    name: 'Fresh Carrot Basket',
    category: 'consumable',
    rarity: 'uncommon',
    description: 'Farm-fresh Hokkaido carrots bursting with sweetness.',
    effectSummary: 'Use on trainee: +22 Energy, +1 Mood, +0.7 Bond.',
    source: 'lottery',
    energyRestore: 22,
    moodStep: 1,
    bondBonus: 0.7,
  },
  'carrot-voucher': {
    id: 'carrot-voucher',
    name: 'Carrot Voucher',
    category: 'special',
    rarity: 'uncommon',
    description: 'Exchangeable shopping-district ticket earned from high-tier raffle pulls.',
    effectSummary: 'Redeem: +15 SP & +10 Energy.',
    source: 'lottery',
    energyRestore: 10,
    skillPointsBonus: 15,
    bondBonus: 0.5,
  },
  'stamina-drink': {
    id: 'stamina-drink',
    name: 'Tracen Sports Tonic',
    category: 'training',
    rarity: 'uncommon',
    description: 'Electrolyte blend formulated by the academy nutritionist for heavy training blocks.',
    effectSummary: 'Training aid: +28 Energy.',
    source: 'event',
    energyRestore: 28,
  },
  'carrot-single': {
    id: 'carrot-single',
    name: 'Single Sweet Carrot',
    category: 'consumable',
    rarity: 'common',
    description: 'A cheerful crisp snack prize from the town raffle drum.',
    effectSummary: 'Use on trainee: +12 Energy.',
    source: 'lottery',
    energyRestore: 12,
    bondBonus: 0.3,
  },
  'pocket-tissues': {
    id: 'pocket-tissues',
    name: 'Pocket Tissue Pack',
    category: 'collectible',
    rarity: 'common',
    description: 'Classic wooden-drum consolation prize — surprisingly handy on rainy race days.',
    effectSummary: 'Keepsake joke gift: +0.2 Bond.',
    source: 'lottery',
    bondBonus: 0.2,
  },
  'valentine-choco': {
    id: 'valentine-choco',
    name: 'Valentine Keepsake Sweets',
    category: 'character-item',
    rarity: 'super-rare',
    description: 'Thoughtful handmade Valentine chocolates or sweet treats received on Feb 14.',
    effectSummary: 'Seasonal keepsake: +20 Energy, +1 Mood, +1.0 Bond.',
    source: 'seasonal',
    energyRestore: 20,
    moodStep: 1,
    bondBonus: 1.0,
  },
  'birthday-bouquet': {
    id: 'birthday-bouquet',
    name: 'Birthday Greeting Bouquet',
    category: 'collectible',
    rarity: 'super-rare',
    description: 'A bright bouquet signed by Tracen teammates celebrating your birthday!',
    effectSummary: 'Seasonal keepsake: +1 Mood, +0.8 Bond.',
    source: 'seasonal',
    moodStep: 1,
    bondBonus: 0.8,
  },
};

export interface LotteryPrize {
  id: string;
  tier: 'Mythical Grand Prize' | 'Secret Prize' | 'Legendary Prize' | 'Epic Prize' | 'Super Rare Prize' | '1st Prize' | '2nd Prize' | '3rd Prize' | 'Consolation';
  name: string;
  rarity: ItemRarity;
  weight: number;
  energyDelta: number;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
  grantsHotSpringTicket?: boolean;
  grantsCarrotVouchers?: number;
  itemId?: string;
  description: string;
}

/**
 * Expanded Town Raffle probability table across ALL 8 rarity tiers.
 * Hot Spring Ticket remains ~3% (weight 3 / 100) with ZERO pity guarantee.
 * Consolation tissues carry a classic -1 mood dip.
 */
export const LOTTERY_PRIZES: LotteryPrize[] = [
  {
    id: 'goddess-statue-medallion',
    tier: 'Secret Prize',
    name: 'Three Goddesses Starlight Medallion',
    rarity: 'secret',
    weight: 0.5,
    energyDelta: 20,
    moodStep: 2,
    skillPointsDelta: 35,
    bondDelta: 2.5,
    itemId: 'goddess-statue-medallion',
    description: 'Secret raffle relic shining with academy legend!',
  },
  {
    id: 'hot-spring-ticket',
    tier: 'Mythical Grand Prize',
    name: 'Hot Spring Ticket',
    rarity: 'mythical',
    weight: 3,
    energyDelta: 30,
    moodStep: 2,
    skillPointsDelta: 40,
    bondDelta: 3.5,
    grantsHotSpringTicket: true,
    itemId: 'hot-spring-ticket',
    description: 'Golden voucher for Yukoma Hot Springs Inn — ultra-rare (~3% odds, no pity)!',
  },
  {
    id: 'golden-g1-invitation',
    tier: 'Legendary Prize',
    name: 'VIP G1 Paddock Pass',
    rarity: 'legendary',
    weight: 2,
    energyDelta: 15,
    moodStep: 1,
    skillPointsDelta: 28,
    bondDelta: 2.0,
    itemId: 'golden-g1-invitation',
    description: 'Exclusive backstage G1 championship pass.',
  },
  {
    id: 'champion-crown-tea',
    tier: 'Epic Prize',
    name: 'Emperor’s Reserve Matcha Set',
    rarity: 'epic',
    weight: 3.5,
    energyDelta: 22,
    moodStep: 1,
    skillPointsDelta: 18,
    bondDelta: 1.8,
    itemId: 'champion-crown-tea',
    description: 'Ceremonial matcha revered across Tracen Academy.',
  },
  {
    id: 'pro-compression-wrap',
    tier: 'Super Rare Prize',
    name: 'Pro Turf Compression Wraps',
    rarity: 'super-rare',
    weight: 5,
    energyDelta: 8,
    moodStep: 1,
    skillPointsDelta: 16,
    bondDelta: 1.2,
    itemId: 'pro-compression-wrap',
    description: 'Competition-grade wraps supporting high-speed splits.',
  },
  {
    id: 'deluxe-carrot-hamburg',
    tier: '1st Prize',
    name: 'Deluxe Carrot Hamburger Set',
    rarity: 'rare',
    weight: 9,
    energyDelta: 30,
    moodStep: 2,
    skillPointsDelta: 20,
    bondDelta: 1.8,
    grantsCarrotVouchers: 2,
    itemId: 'deluxe-carrot-hamburg',
    description: 'Towering golden-seared steak meal worthy of a post-G1 celebration.',
  },
  {
    id: 'premium-carrot-basket',
    tier: '2nd Prize',
    name: 'Fresh Carrot Basket',
    rarity: 'uncommon',
    weight: 22,
    energyDelta: 20,
    moodStep: 1,
    skillPointsDelta: 12,
    bondDelta: 1.1,
    grantsCarrotVouchers: 1,
    itemId: 'premium-carrot-basket',
    description: 'Farm-fresh Hokkaido carrots bursting with sweetness.',
  },
  {
    id: 'carrot-bushel',
    tier: '3rd Prize',
    name: 'Single Sweet Carrot',
    rarity: 'common',
    weight: 33,
    energyDelta: 14,
    moodStep: 0,
    skillPointsDelta: 6,
    bondDelta: 0.6,
    itemId: 'carrot-single',
    description: 'A cheerful snack prize for the walk back to the dorm.',
  },
  {
    id: 'tissues',
    tier: 'Consolation',
    name: 'Pocket Tissue Pack',
    rarity: 'common',
    weight: 22,
    energyDelta: 0,
    moodStep: -1,
    skillPointsDelta: 2,
    bondDelta: 0.1,
    itemId: 'pocket-tissues',
    description: 'Classic wooden-drum consolation prize — a playful groan and a shared laugh.',
  },
];
