/**
 * Recreation, Shrine Omikuji (5 authentic tiers with real buffs/debuffs),
 * 3-Round Plushie Crane Game (ordinary, connected 2–5 chains, rare Giant plushies),
 * Town Lottery (Senior Year garapon odds), and Unified Trainer Inventory Item Catalog.
 */

import type { InventoryItemCategory } from '../../types/social.js';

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
      description: '+7% training fail risk, -5% training gains (2 days). Visit Infirmary or rest to play safe.',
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
  rarity: 'common' | 'rare' | 'legendary';
  weight: number;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
  charId?: string;
}

export const PLUSHIE_PRIZES: PlushiePrize[] = [
  { id: 'carrot-mini', name: 'Pocket Carrot Mascot', size: 'ordinary', rarity: 'common', weight: 28, moodStep: 1, skillPointsDelta: 8, bondDelta: 0.7 },
  { id: 'mini-uma-blue', name: 'Ribboned Mini Runner', size: 'ordinary', rarity: 'common', weight: 24, moodStep: 1, skillPointsDelta: 10, bondDelta: 0.8 },
  { id: 'academy-cap-plush', name: 'Tracen Horseshoe Mini', size: 'ordinary', rarity: 'common', weight: 20, moodStep: 1, skillPointsDelta: 10, bondDelta: 0.8 },
  { id: 'star-cushion', name: 'Starry Night Cushion', size: 'ordinary', rarity: 'rare', weight: 14, moodStep: 1, skillPointsDelta: 16, bondDelta: 1.1 },
  { id: 'golden-horseshoe', name: 'Golden Cleat Plush', size: 'ordinary', rarity: 'rare', weight: 8, moodStep: 1, skillPointsDelta: 18, bondDelta: 1.2 },
  { id: 'giant-carrot-king', name: 'Giant Carrot Cushion', size: 'giant', rarity: 'rare', weight: 4, moodStep: 2, skillPointsDelta: 26, bondDelta: 1.6 },
  { id: 'giant-goddess-plush', name: 'Giant Three Goddesses Plush', size: 'giant', rarity: 'legendary', weight: 2, moodStep: 2, skillPointsDelta: 36, bondDelta: 2.2 },
];

export interface InventoryItemDef {
  id: string;
  name: string;
  category: InventoryItemCategory;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  description: string;
  effectSummary: string;
  source: 'lottery' | 'crane-game' | 'event' | 'seasonal' | 'shrine';
  energyRestore?: number;
  moodStep?: number;
  skillPointsBonus?: number;
  bondBonus?: number;
  clearsMinorCondition?: boolean;
}

export const INVENTORY_ITEM_CATALOG: Record<string, InventoryItemDef> = {
  'hot-spring-ticket': {
    id: 'hot-spring-ticket',
    name: 'Hot Spring Ticket',
    category: 'special',
    rarity: 'legendary',
    description: 'Golden voucher for an overnight stay at Yukoma Hot Springs Inn — the rarest town raffle prize.',
    effectSummary: 'Special reward: Full Energy restore (+50), +2 Mood, clears mild fatigue & boosts Bond when redeemed with a trainee.',
    source: 'lottery',
    energyRestore: 50,
    moodStep: 2,
    skillPointsBonus: 35,
    bondBonus: 3.5,
    clearsMinorCondition: true,
  },
  'deluxe-carrot-hamburg': {
    id: 'deluxe-carrot-hamburg',
    name: 'Deluxe Carrot Hamburger Set',
    category: 'consumable',
    rarity: 'rare',
    description: 'Towering golden-seared steak platter worthy of a G1 celebration.',
    effectSummary: 'Use on trainee: +35 Energy, +1 Mood, +15 SP.',
    source: 'lottery',
    energyRestore: 35,
    moodStep: 1,
    skillPointsBonus: 15,
    bondBonus: 1.2,
  },
  'premium-carrot-basket': {
    id: 'premium-carrot-basket',
    name: 'Fresh Carrot Basket',
    category: 'consumable',
    rarity: 'uncommon',
    description: 'Farm-fresh Hokkaido carrots bursting with sweetness.',
    effectSummary: 'Use on trainee: +22 Energy, +1 Mood.',
    source: 'lottery',
    energyRestore: 22,
    moodStep: 1,
    bondBonus: 0.7,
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
  'carrot-voucher': {
    id: 'carrot-voucher',
    name: 'Carrot Voucher',
    category: 'special',
    rarity: 'uncommon',
    description: 'Exchangeable shopping-district ticket earned from high-tier raffle pulls.',
    effectSummary: 'Use on trainee: +15 SP & +10 Energy.',
    source: 'lottery',
    energyRestore: 10,
    skillPointsBonus: 15,
    bondBonus: 0.5,
  },
  'pocket-tissues': {
    id: 'pocket-tissues',
    name: 'Pocket Tissue Pack',
    category: 'collectible',
    rarity: 'common',
    description: 'Classic wooden-drum consolation prize — surprisingly handy on rainy race days.',
    effectSummary: 'Keepsake (tiny morale joke gift: +0.2 Bond).',
    source: 'lottery',
    bondBonus: 0.2,
  },
  'stamina-drink': {
    id: 'stamina-drink',
    name: 'Tracen Sports Tonic',
    category: 'consumable',
    rarity: 'uncommon',
    description: 'Electrolyte blend formulated by the academy nutritionist for heavy training blocks.',
    effectSummary: 'Use on trainee: +28 Energy.',
    source: 'event',
    energyRestore: 28,
  },
  'vitality-tea': {
    id: 'vitality-tea',
    name: 'Chamomile Recovery Tea',
    category: 'consumable',
    rarity: 'rare',
    description: 'Warm soothing herbal tea that calms jitters and eases mild fatigue.',
    effectSummary: 'Use on trainee: +15 Energy, +1 Mood, clears one mild condition.',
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
    effectSummary: 'Gift to trainee: +1 Mood, +12 SP, +1.5 Bond.',
    source: 'shrine',
    moodStep: 1,
    skillPointsBonus: 12,
    bondBonus: 1.5,
  },
  'valentine-choco': {
    id: 'valentine-choco',
    name: 'Valentine Keepsake Sweets',
    category: 'collectible',
    rarity: 'rare',
    description: 'Thoughtful handmade Valentine chocolates or sweet treats received on Feb 14.',
    effectSummary: 'Seasonal keepsake — can be enjoyed for +20 Energy & +1 Mood.',
    source: 'seasonal',
    energyRestore: 20,
    moodStep: 1,
    bondBonus: 1.0,
  },
  'birthday-bouquet': {
    id: 'birthday-bouquet',
    name: 'Birthday Greeting Bouquet',
    category: 'collectible',
    rarity: 'rare',
    description: 'A bright bouquet signed by Tracen teammates celebrating your birthday!',
    effectSummary: 'Seasonal keepsake celebrating your annual birthday milestone.',
    source: 'seasonal',
    moodStep: 1,
    bondBonus: 0.8,
  },
};

export interface LotteryPrize {
  id: string;
  tier: 'Grand Prize' | '1st Prize' | '2nd Prize' | '3rd Prize' | 'Consolation';
  name: string;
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
 * Town raffle / garapon probability table aligned with Umamusume Senior Year raffle odds.
 * Hot Spring Ticket is intentionally ~3%. Consolation tissues carry a slight -1 mood dip.
 */
export const LOTTERY_PRIZES: LotteryPrize[] = [
  {
    id: 'hot-spring-ticket',
    tier: 'Grand Prize',
    name: 'Hot Spring Ticket',
    weight: 3,
    energyDelta: 30,
    moodStep: 2,
    skillPointsDelta: 40,
    bondDelta: 3.5,
    grantsHotSpringTicket: true,
    itemId: 'hot-spring-ticket',
    description: 'Golden voucher for Yukoma Hot Springs Inn — the rarest prize in town!',
  },
  {
    id: 'deluxe-carrot-hamburg',
    tier: '1st Prize',
    name: 'Deluxe Carrot Hamburger Set',
    weight: 10,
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
    weight: 26,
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
    weight: 38,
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
    weight: 23,
    energyDelta: 0,
    moodStep: -1,
    skillPointsDelta: 2,
    bondDelta: 0.1,
    itemId: 'pocket-tissues',
    description: 'Classic wooden-drum consolation prize — a playful groan and a shared laugh.',
  },
];
