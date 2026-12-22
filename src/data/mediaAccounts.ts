import type { NpcAuthor, PostItem } from '../types/social';

export interface MediaAccountDef extends NpcAuthor {
  id: string;
  isReadOnly: true;
  mediaCategory: 'sports' | 'gossip' | 'lore';
  tagline: string;
}

export const MEDIA_ACCOUNTS: MediaAccountDef[] = [
  {
    id: 'espn-turf',
    name: 'ESPN Turf',
    handle: 'ESPNTurf',
    avatarColor: '#CC0000',
    isReadOnly: true,
    mediaCategory: 'sports',
    tagline: 'Breaking G1 times, training splits, and Tracen headlines.',
  },
  {
    id: 'sky-sports-racing',
    name: 'Sky Sports Racing',
    handle: 'SkySportsRacing',
    avatarColor: '#00449E',
    isReadOnly: true,
    mediaCategory: 'sports',
    tagline: 'Live paddock analysis, overseas challengers, and race previews.',
  },
  {
    id: 'turf-pulse',
    name: 'Turf Pulse',
    handle: 'TurfPulse',
    avatarColor: '#0F766E',
    isReadOnly: true,
    mediaCategory: 'sports',
    tagline: 'Track metrics, split breakdowns, and rising trainee trackers.',
  },
  {
    id: 'tracen-tea',
    name: 'Tracen Tea',
    handle: 'TracenTea',
    avatarColor: '#BE185D',
    isReadOnly: true,
    mediaCategory: 'gossip',
    tagline: 'Unfiltered dorm rumors, cafeteria sightings, and spicy drama.',
  },
  {
    id: 'spotted-fuchu',
    name: 'Spotted at Fuchu',
    handle: 'SpottedFuchu',
    avatarColor: '#7C3AED',
    isReadOnly: true,
    mediaCategory: 'gossip',
    tagline: 'Anonymous sightings near Fuchu Station, rooftops, and late cafes.',
  },
  {
    id: 'ura-press',
    name: 'URA Official',
    handle: 'URA_Press',
    avatarColor: '#1D4ED8',
    isReadOnly: true,
    mediaCategory: 'lore',
    tagline: 'Official Twinkle Series bulletins, track conditions, and G1 entries.',
  },
  {
    id: 'tracen-academy',
    name: 'Tracen Academy',
    handle: 'TracenAcademy',
    avatarColor: '#047857',
    isReadOnly: true,
    mediaCategory: 'lore',
    tagline: 'Official notices from the Student Council and campus grounds.',
  },
];

export const MEDIA_ACCOUNT_BY_HANDLE: Record<string, MediaAccountDef> = Object.fromEntries(
  MEDIA_ACCOUNTS.map((m) => [m.handle.toLowerCase(), m])
);

export function getMediaBadgeMeta(category?: 'sports' | 'gossip' | 'lore'): {
  label: string;
  className: string;
} {
  if (category === 'sports') {
    return {
      label: 'Sports',
      className: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25',
    };
  }
  if (category === 'gossip') {
    return {
      label: 'Gossip',
      className: 'bg-pink-500/12 text-pink-600 dark:text-pink-400 border-pink-500/25',
    };
  }
  return {
    label: 'Official',
    className: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  };
}

const seedIso = (offsetMinutes: number) => new Date(Date.now() - offsetMinutes * 60_000).toISOString();

export const MEDIA_SEED_POSTS: PostItem[] = [
  {
    id: 'post-media-espn-1',
    authorId: 'npc',
    npcAuthor: MEDIA_ACCOUNTS[0], // ESPN Turf
    content:
      'BREAKING: Morning turf splits at Tracen just lit up the radar. @prez_rudolf clocked a razor-sharp final 600m under overcast skies, while @oguri_eats quietly posted an identical closing kick on the outer lane. Arima Kinen watch is officially ON.',
    createdAt: seedIso(11),
    dayPosted: 1,
    likes: 184200,
    reposts: 29400,
    views: 1120000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['ArimaKinenPrep', 'TwinkleSeries'],
    totalReplies: 1840,
    replies: [
      {
        id: 'r-med-espn-rudolf',
        authorId: 'symboli-rudolf',
        content: 'A disciplined morning run is simply the foundation of a worthy autumn. @oguri_eats, I look forward to meeting your stride at Nakayama.',
        createdAt: seedIso(10),
        likes: 64200,
        likedByUser: false,
      },
      {
        id: 'r-med-espn-oguri',
        authorId: 'oguri-cap',
        content: 'Oh, they timed that? I was just hurrying back because the cafeteria opened a fresh tray of fried rice.',
        createdAt: seedIso(9.5),
        likes: 92800,
        likedByUser: false,
      },
      {
        id: 'r-med-espn-1',
        authorId: 'tamamo-cross',
        content: 'Wait Oguri ran THAT before breakfast?! Somebody hide the buffet trays.',
        createdAt: seedIso(9),
        likes: 38200,
        likedByUser: false,
      },
      {
        id: 'r-med-espn-2',
        authorId: 'tokai-teio',
        content: 'Prez always makes morning warmups look effortless! Watch me beat that split tomorrow!',
        createdAt: seedIso(8.5),
        likes: 41900,
        likedByUser: false,
      },
      {
        id: 'r-med-espn-3',
        authorId: 'npc',
        npcAuthor: { name: 'Riku_S', handle: 'turfmetrics_jp', avatarColor: '#0369A1' },
        content: 'identical final 600m in early December is terrifying form from both of them',
        createdAt: seedIso(8),
        likes: 9340,
        likedByUser: false,
      },
      {
        id: 'r-med-espn-4',
        authorId: 'npc',
        npcAuthor: { name: 'hana', handle: 'hana_trackside', avatarColor: '#BE123C' },
        content: 'Arima Kinen Sunday cannot come fast enough omg',
        createdAt: seedIso(7),
        likes: 4120,
        likedByUser: false,
      },
      {
        id: 'r-med-espn-5',
        authorId: 'npc',
        npcAuthor: { name: 'Devon | TurfPod', handle: 'devon_g1picks', avatarColor: '#4F46E5' },
        content: 'if Oguri eats normal portions the day before she clears by 2 lengths easy',
        createdAt: seedIso(6),
        likes: 6810,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-media-tea-1',
    authorId: 'npc',
    npcAuthor: MEDIA_ACCOUNTS[3], // Tracen Tea
    content:
      'SPOTTED near the Ritto courtyard vending machines after evening curfew: two top-ranked rivals sharing one umbrella and NOT yelling at each other for a solid 10 minutes. We are NOT naming names yet... unless somebody drops a clue.',
    createdAt: seedIso(28),
    dayPosted: 1,
    likes: 94600,
    reposts: 18700,
    views: 580000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['TracenTea', 'RittoDorm'],
    totalReplies: 6,
    replies: [
      {
        id: 'r-med-tea-1',
        authorId: 'daiwa-scarlet',
        content: 'Stop looking at MY mentions!! I was ONLY there to buy warm barley tea!!',
        createdAt: seedIso(26),
        likes: 76300,
        likedByUser: false,
      },
      {
        id: 'r-med-tea-2',
        authorId: 'vodka',
        content: 'nobody even said a name scarlet you literally just snitched on yourself',
        createdAt: seedIso(25),
        likes: 112400,
        likedByUser: false,
      },
      {
        id: 'r-med-tea-3',
        authorId: 'gold-ship',
        content: 'I sell blurry umbrella photos for 500 yen or one deluxe yakisoba bread',
        createdAt: seedIso(24),
        likes: 58900,
        likedByUser: false,
      },
      {
        id: 'r-med-tea-4',
        authorId: 'npc',
        npcAuthor: { name: 'yumi', handle: 'yumi_dormtea', avatarColor: '#7C3AED' },
        content: 'VODKA RATIOING HER OWN RIVAL UNDER A GOSSIP PAGE IS PEAK TRACEN',
        createdAt: seedIso(23),
        likes: 14200,
        likedByUser: false,
      },
      {
        id: 'r-med-tea-5',
        authorId: 'npc',
        npcAuthor: { name: 'kaito', handle: 'kaito_fuchu', avatarColor: '#047857' },
        content: 'no way Tracen Tea just baited a full confession in under 2 minutes',
        createdAt: seedIso(22),
        likes: 8740,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-media-sky-1',
    authorId: 'npc',
    npcAuthor: MEDIA_ACCOUNTS[1], // Sky Sports Racing
    content:
      'Paddock Bulletin: Heavy winter air over Tokyo Racecourse means pace discipline will decide this weekend’s scrimmage. Analysts are watching @ayabe_stargaze and @gentil_ironlady closely after back-to-back closed-door sessions. Full breakdown tonight.',
    createdAt: seedIso(46),
    dayPosted: 1,
    likes: 62800,
    reposts: 9400,
    views: 390000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['SkyRacing', 'TwinkleSeries'],
    totalReplies: 685,
    replies: [
      {
        id: 'r-med-sky-gentil',
        authorId: 'gentildonna',
        content: 'Closed-door simply means fewer distractions. When the gates open, power speaks louder than paddock speculation.',
        createdAt: seedIso(45),
        likes: 34800,
        likedByUser: false,
      },
      {
        id: 'r-med-sky-ayabe',
        authorId: 'admire-vega',
        content: '...I just ran my usual evening sets. You don’t need to make a headline out of everything.',
        createdAt: seedIso(44.5),
        likes: 27400,
        likedByUser: false,
      },
      {
        id: 'r-med-sky-1',
        authorId: 'narita-top-road',
        content: 'Closed-door sessions sound so intense... I need to push even harder in morning drills!',
        createdAt: seedIso(44),
        likes: 18400,
        likedByUser: false,
      },
      {
        id: 'r-med-sky-2',
        authorId: 'npc',
        npcAuthor: { name: 'Tom | TurfTalk', handle: 'tom_ukracing', avatarColor: '#0F766E' },
        content: 'Ayabe closing from far back on firm winter turf is pure cinema every single time',
        createdAt: seedIso(43),
        likes: 7180,
        likedByUser: false,
      },
      {
        id: 'r-med-sky-3',
        authorId: 'npc',
        npcAuthor: { name: 'ren', handle: 'ren_paddock', avatarColor: '#D97706' },
        content: 'Gentildonna in a closed session probably bent the rail bars by accident',
        createdAt: seedIso(42),
        likes: 11200,
        likedByUser: false,
      },
      {
        id: 'r-med-sky-4',
        authorId: 'npc',
        npcAuthor: { name: 'maya', handle: 'maya_splits', avatarColor: '#1D4ED8' },
        content: 'cannot wait for the pace chart breakdown tonight',
        createdAt: seedIso(41),
        likes: 2890,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-media-ura-1',
    authorId: 'npc',
    npcAuthor: MEDIA_ACCOUNTS[5], // URA Official
    content:
      'OFFICIAL NOTICE: Main turf course conditions at Tracen Academy are rated FIRM ahead of the upcoming Twinkle Series qualifying trials. Evening track lights will remain open until 21:00 JST. Please log all timed runs with your assigned Trainer.',
    createdAt: seedIso(95),
    dayPosted: 1,
    likes: 43200,
    reposts: 12100,
    views: 640000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['URA_Official', 'TracenAcademy'],
    totalReplies: 4,
    replies: [
      {
        id: 'r-med-ura-1',
        authorId: 'air-groove',
        content: 'Every trainee reading this: lights out at 21:00 sharp. No exceptions for unauthorized rooftop stalls.',
        createdAt: seedIso(92),
        likes: 38400,
        likedByUser: false,
      },
      {
        id: 'r-med-ura-2',
        authorId: 'npc',
        npcAuthor: { name: 'sota', handle: 'sota_runner', avatarColor: '#0369A1' },
        content: 'Firm winter track = record splits incoming this week',
        createdAt: seedIso(90),
        likes: 3410,
        likedByUser: false,
      },
      {
        id: 'r-med-ura-3',
        authorId: 'npc',
        npcAuthor: { name: 'naomi', handle: 'naomi_tracen', avatarColor: '#7C3AED' },
        content: 'Air Groove definitely subtweeting Gold Ship under the official URA account lol',
        createdAt: seedIso(88),
        likes: 9120,
        likedByUser: false,
      },
    ],
  },
];
