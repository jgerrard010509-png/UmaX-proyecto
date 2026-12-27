/**
 * Recreation, Shrine Fortunes, Plushie Crane Game & Lottery Data.
 *
 * Includes the iconic rare Hot Spring Ticket reward inspired by Umamusume's
 * town raffle mechanics. Clearly tagged with rarity weights so rewards feel
 * special rather than appearing constantly.
 */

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
  moodStep: number; // +1/+2 mood bump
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
    bondDelta: 1.4,
    skillPointsDelta: 10,
  },
  {
    id: 'restaurant',
    label: 'Restaurant Visit',
    location: 'Fuchu Station Alley',
    description: 'Share a hearty recovery meal — from ramen bowls to giant carrot hamburgers.',
    energyDelta: 22,
    moodStep: 1,
    bondDelta: 1.5,
    skillPointsDelta: 8,
  },
  {
    id: 'arcade',
    label: 'Arcade Hangout',
    location: 'Tracen Shopping District Arcade',
    description: 'Rhythm games, photo booths, and friendly competitive high-score bragging.',
    energyDelta: 10,
    moodStep: 2,
    bondDelta: 1.6,
    skillPointsDelta: 12,
  },
  {
    id: 'sightseeing',
    label: 'Sightseeing',
    location: 'Tama River & Tokyo Overlook',
    description: 'Take a scenic afternoon stroll away from stopwatches and racing headlines.',
    energyDelta: 18,
    moodStep: 1,
    bondDelta: 1.7,
    skillPointsDelta: 10,
  },
  {
    id: 'hangout',
    label: 'Spend Time Together',
    location: 'Campus Courtyard',
    description: 'An easygoing break talking about dreams, hobbies, and everyday academy life.',
    energyDelta: 16,
    moodStep: 1,
    bondDelta: 1.8,
    skillPointsDelta: 8,
  },
];

export interface ShrineFortune {
  id: string;
  jpLabel: string;
  label: string;
  weight: number;
  energyDelta: number;
  moodStep: number;
  clearsMinorCondition: boolean;
  skillPointsDelta: number;
  bondDelta: number;
  blessingNote: string;
}

export const SHRINE_FORTUNES: ShrineFortune[] = [
  {
    id: 'daikichi',
    jpLabel: '大吉',
    label: 'Great Blessing',
    weight: 16,
    energyDelta: 26,
    moodStep: 2,
    clearsMinorCondition: true,
    skillPointsDelta: 30,
    bondDelta: 2.2,
    blessingNote: 'A radiant omen for strong legs, clear weather, and peak stride!',
  },
  {
    id: 'chukichi',
    jpLabel: '中吉',
    label: 'Middle Blessing',
    weight: 28,
    energyDelta: 18,
    moodStep: 1,
    clearsMinorCondition: false,
    skillPointsDelta: 20,
    bondDelta: 1.5,
    blessingNote: 'Steady progress awaits if training and recovery stay balanced.',
  },
  {
    id: 'shokichi',
    jpLabel: '小吉',
    label: 'Small Blessing',
    weight: 28,
    energyDelta: 14,
    moodStep: 1,
    clearsMinorCondition: false,
    skillPointsDelta: 15,
    bondDelta: 1.2,
    blessingNote: 'Small joys stack into lasting confidence before race day.',
  },
  {
    id: 'suekichi',
    jpLabel: '末吉',
    label: 'Future Blessing',
    weight: 18,
    energyDelta: 10,
    moodStep: 0,
    clearsMinorCondition: false,
    skillPointsDelta: 18,
    bondDelta: 1.0,
    blessingNote: 'Patience now turns into momentum later in the season.',
  },
  {
    id: 'kyo',
    jpLabel: '凶',
    label: 'Mild Misfortune',
    weight: 10,
    energyDelta: 4,
    moodStep: -1,
    clearsMinorCondition: false,
    skillPointsDelta: 22,
    bondDelta: 1.4,
    blessingNote: 'Tie the slip cleanly to the pine rack — laughing it off together brings fresh luck.',
  },
];

export interface PlushiePrize {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'legendary';
  weight: number;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
}

export const PLUSHIE_PRIZES: PlushiePrize[] = [
  { id: 'carrot-mini', name: 'Pocket Carrot Mascot', rarity: 'common', weight: 32, moodStep: 1, skillPointsDelta: 10, bondDelta: 1.2 },
  { id: 'mini-uma-blue', name: 'Ribboned Mini Runner', rarity: 'common', weight: 28, moodStep: 1, skillPointsDelta: 12, bondDelta: 1.3 },
  { id: 'star-cushion', name: 'Starry Night Cushion', rarity: 'rare', weight: 20, moodStep: 2, skillPointsDelta: 22, bondDelta: 1.9 },
  { id: 'golden-horseshoe', name: 'Golden Cleat Plush', rarity: 'rare', weight: 12, moodStep: 2, skillPointsDelta: 26, bondDelta: 2.0 },
  { id: 'giant-goddess-plush', name: 'Giant Three Goddesses Plush', rarity: 'legendary', weight: 8, moodStep: 2, skillPointsDelta: 40, bondDelta: 2.8 },
];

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
  description: string;
}

/**
 * Town raffle / garapon probability table.
 * Hot Spring Ticket weight is intentionally rare (~3% per draw) so winning it
 * feels genuinely unforgettable!
 */
export const LOTTERY_PRIZES: LotteryPrize[] = [
  {
    id: 'hot-spring-ticket',
    tier: 'Grand Prize',
    name: 'Hot Spring Ticket',
    weight: 3,
    energyDelta: 30,
    moodStep: 2,
    skillPointsDelta: 45,
    bondDelta: 4.0,
    grantsHotSpringTicket: true,
    description: 'Golden voucher for an overnight stay at Yukoma Hot Springs Inn — the rarest prize in town!',
  },
  {
    id: 'deluxe-carrot-hamburg',
    tier: '1st Prize',
    name: 'Deluxe Carrot Hamburger Set',
    weight: 12,
    energyDelta: 35,
    moodStep: 2,
    skillPointsDelta: 22,
    bondDelta: 2.2,
    grantsCarrotVouchers: 2,
    description: 'Towering golden-seared steak meal worthy of a post-G1 celebration.',
  },
  {
    id: 'premium-carrot-basket',
    tier: '2nd Prize',
    name: 'Fresh Carrot Basket',
    weight: 23,
    energyDelta: 20,
    moodStep: 1,
    skillPointsDelta: 15,
    bondDelta: 1.5,
    grantsCarrotVouchers: 1,
    description: 'Farm-fresh Hokkaido carrots bursting with sweetness.',
  },
  {
    id: 'carrot-bushel',
    tier: '3rd Prize',
    name: 'Single Sweet Carrot',
    weight: 32,
    energyDelta: 12,
    moodStep: 1,
    skillPointsDelta: 8,
    bondDelta: 0.9,
    description: 'A cheerful snack prize for the walk back to the dorm.',
  },
  {
    id: 'tissues',
    tier: 'Consolation',
    name: 'Pocket Tissue Pack',
    weight: 30,
    energyDelta: 4,
    moodStep: 0,
    skillPointsDelta: 6,
    bondDelta: 0.5,
    description: 'Classic wooden-drum consolation prize — good for a shared laugh.',
  },
];
