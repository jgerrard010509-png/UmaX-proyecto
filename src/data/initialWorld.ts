import { UMAMUSUME_CHARACTERS } from './characters';
import type {
  ActivityVibe,
  CharacterRelation,
  PostItem,
  RelationshipTag,
  TrendItem,
  UserPersona,
  WorldEventItem,
  WorldPreset,
  WorldState,
} from '../types/social';

export const RELATIONSHIP_TAGS: RelationshipTag[] = [
  'Strangers',
  'Acquaintance',
  'Friends',
  'Close Friends',
  'Besties',
  'Rivals',
  'Fierce Rivals',
  'Enemies',
  'Mentor',
  'Mentee',
  'Spicy',
  'Crush',
  'Lovers',
];

export function getRelationshipBadgeClass(label: string): string {
  const l = label.toLowerCase();
  if (l.includes('lover') || l.includes('crush')) {
    return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25';
  }
  if (l.includes('spicy')) {
    return 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/25';
  }
  if (l.includes('enem')) {
    return 'bg-red-600/15 text-red-700 dark:text-red-400 border-red-600/25';
  }
  if (l.includes('rival')) {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25';
  }
  if (l.includes('mentor') || l.includes('mentee')) {
    return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/25';
  }
  if (l.includes('bestie') || l.includes('close') || l.includes('friend')) {
    return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
  }
  return 'bg-[#EFF3F4] dark:bg-[#1E2024] text-[#536471] dark:text-[#8B98A5] border-transparent';
}

export const ACTIVITY_PRESETS: Array<{
  title: string;
  location: string;
  vibe: ActivityVibe;
}> = [
  { title: 'Late-night ramen run', location: 'Fuchu Station Alley', vibe: 'chill' },
  { title: 'Twilight turf sprint', location: 'Tracen Main Track', vibe: 'training' },
  { title: 'Rooftop stargazing', location: 'Ritto Dorm Roof', vibe: 'deep' },
  { title: 'Parfait & arcade hangout', location: 'Downtown Shopping District', vibe: 'fun' },
  { title: '1-on-1 match race wager', location: 'Practice Oval Lane 4', vibe: 'rivalry' },
  { title: 'Quiet café after rain', location: 'Harajuku Side Street', vibe: 'spicy' },
];

export const PRESET_EVENTS: Array<{
  title: string;
  description: string;
  tone: WorldEventItem['tone'];
  suggestedCast?: string[];
}> = [
  {
    title: 'Arima Kinen Eve',
    description:
      'Floodlights burn bright as the academy buzzes for tomorrow’s G1 showdown. Rivals cross paths near the paddock gates.',
    tone: 'hype',
    suggestedCast: ['almond-eye', 'symboli-rudolf', 'tokai-teio', 'orfevre'],
  },
  {
    title: 'Cafeteria Carrot Feast',
    description:
      'Head chef unveils a limited giant honey carrot parfait tower. Chaos immediately erupts at the dessert line.',
    tone: 'slice',
    suggestedCast: ['oguri-cap', 'special-week', 'tamamo-cross'],
  },
  {
    title: 'Rainy Day Dorm Lockdown',
    description:
      'A sudden downpour closes the turf track early. Trainees and rivals are stuck together inside with way too much free time.',
    tone: 'spicy',
    suggestedCast: ['admire-vega', 'mejiro-mcqueen', 'gold-ship'],
  },
  {
    title: "Gold Ship's Unauthorized Broadcast",
    description:
      'Gold Ship hijacked the Tracen PA system to promote a mystery rooftop yakisoba tournament. Student Council is on edge.',
    tone: 'chaos',
    suggestedCast: ['gold-ship', 'mejiro-mcqueen', 'air-groove'],
  },
  {
    title: 'Surprise Overseas Challenger',
    description:
      'Rumors spread fast that a visiting international champion wants a private sunset scrimmage on the main track.',
    tone: 'drama',
    suggestedCast: ['montjeu', 'forever-young', 'symboli-rudolf'],
  },
  {
    title: 'Agnes Tachyon Lab Incident',
    description:
      'A glowing tonic spilled in Lab Room 302. Half the track team swears their ears feel electric.',
    tone: 'chaos',
    suggestedCast: ['agnes-tachyon', 'manhattan-cafe', 'admire-vega'],
  },
];

export const WORLD_TEMPLATES: WorldPreset[] = [
  {
    id: 'main-tracen',
    name: 'Tracen Academy Main',
    premise:
      'Everyday chaos, G1 rivalries, dorm shenanigans, and slice-of-life across all 175 Umamusume characters from GameTora (including upcoming trainees and Tracen staff).',
    tone: 'Lively, funny, authentic anime slice-of-life, tension, and racing rivalry',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'arima-week',
    name: 'Arima Kinen Race Week',
    premise:
      'Peak tournament hype! Press conferences, trash talk, emotional training logs, and nonstop fan buzz ahead of Sunday.',
    tone: 'High-stakes sports drama with emotional behind-the-scenes moments',
    activeEvent: 'Arima Kinen Eve',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dorm-chaos-au',
    name: 'Late-Night Dorm Chaos AU',
    premise:
      'It is 1 AM during a rainy weekend lockdown at Miho & Ritto Dorms. Zero sleep, spicy late-night DMs, and unhinged midnight posting.',
    tone: 'Chaotic, relatable, late-night Twitter comedy with high tension',
    activeEvent: 'Rainy Day Dorm Lockdown',
    createdAt: new Date().toISOString(),
  },
];

// Neutral starting persona; first-visit setup modal lets the user choose their own name, handle, bio & avatar!
export const DEFAULT_PERSONA: UserPersona = {
  displayName: 'New Member',
  handle: 'tracen_member',
  role: 'Tracen Trainer',
  bio: 'Just arrived at Tracen Academy.',
  avatarUrl: '',
  avatarColor: '#1D9BF0',
  followers: 1240,
  reputationTitle: 'Rising Member',
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const INITIAL_TRENDS: TrendItem[] = [
  {
    id: 't1',
    tag: '#CarrotParfaitCrisis',
    category: 'Cafeteria',
    postCount: 14200,
    summary: 'Oguri Cap and Special Week reportedly formed an alliance at the dessert counter.',
  },
  {
    id: 't2',
    tag: '#GoldShipDidItAgain',
    category: 'Campus Chaos',
    postCount: 28900,
    summary: 'Unauthorized rooftop yakisoba stall spotted from the Student Council window.',
  },
  {
    id: 't3',
    tag: '#ArimaKinenPrep',
    category: 'Racing',
    postCount: 51300,
    summary: 'Twilight turf times are heating up across Miho and Ritto training tracks.',
  },
  {
    id: 't4',
    tag: '#RudolfPunAlert',
    category: 'Trending',
    postCount: 9840,
    summary: 'Air Groove confirmed mood dropped two full tiers after morning assembly.',
  },
  {
    id: 't5',
    tag: '#NineCrowns',
    category: 'Spotlight',
    postCount: 33400,
    summary: 'Almond Eye posted ahead of the weekend scrimmage.',
  },
];

// Feed post media is strictly separated from GameTora profile avatars (verified general-audience fan illustrations with source credit).
const OGURI_POST_IMG = {
  url: 'https://safebooru.org/samples/1122/sample_4170abde4e233e65782c6da0f4eb65fd7077db3c.jpg',
  credit: 'Fan art via Safebooru (#7437177)',
  sourceUrl: 'https://safebooru.org/index.php?page=post&s=view&id=7437177',
};
const VEGA_POST_IMG = {
  url: 'https://safebooru.org/images/96/ab3d717ed945d31b13711f216044a1ba5d4cca4c.jpg',
  credit: 'Fan art via Safebooru (#7406019)',
  sourceUrl: 'https://safebooru.org/index.php?page=post&s=view&id=7406019',
};

export const INITIAL_POSTS: PostItem[] = [
  {
    id: 'post-seed-1',
    authorId: 'gold-ship',
    content:
      "Public service announcement: the yakisoba stall on the roof is 100% licensed by the President of Space. First 30 people get extra pickled ginger. Bring McQueen's lunch card, not mine.",
    createdAt: minutesAgo(9),
    likes: 4820,
    reposts: 1290,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['GoldShipDidItAgain'],
    totalReplies: 84,
    replies: [
      {
        id: 'r-seed-1a',
        authorId: 'mejiro-mcqueen',
        content:
          'Return my lunch card this instant, Gold Ship. And cease fabricating aerospace permits.',
        createdAt: minutesAgo(7),
        likes: 2110,
        likedByUser: false,
      },
      {
        id: 'r-seed-1b',
        authorId: 'orfevre',
        content: 'Do not drag our bloodline into rooftop noodle smuggling.',
        createdAt: minutesAgo(5),
        likes: 3420,
        likedByUser: false,
      },
      {
        id: 'r-seed-1c',
        authorId: 'npc',
        npcAuthor: {
          name: 'Kenji | Trackside',
          handle: 'fuchu_turf_fan',
          avatarColor: '#0369A1',
        },
        content: 'bro why is the student council president of space running a yakisoba stand again',
        createdAt: minutesAgo(2),
        likes: 642,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-2',
    authorId: 'oguri-cap',
    content:
      'They put a new carrot parfait tower in the cafeteria today. I only wanted one bite to taste-test it for the team. Now there are three empty glasses in front of me. It was very good.',
    createdAt: minutesAgo(24),
    likes: 6150,
    reposts: 1620,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    imageUrl: OGURI_POST_IMG.url,
    imageCredit: OGURI_POST_IMG.credit,
    imageSourceUrl: OGURI_POST_IMG.sourceUrl,
    eventTitle: 'Cafeteria Carrot Feast',
    hashtags: ['CarrotParfaitCrisis'],
    totalReplies: 68,
    replies: [
      {
        id: 'r-seed-2a',
        authorId: 'tamamo-cross',
        content: 'OGURI!! THAT WAS SUPPOSED TO FEED THE WHOLE THIRD-YEAR TABLE!!',
        createdAt: minutesAgo(21),
        likes: 2940,
        likedByUser: false,
      },
      {
        id: 'r-seed-2b',
        authorId: 'special-week',
        content: 'WAIT SAVE ONE FOR ME!! I am literally sprinting from the track right now!!',
        createdAt: minutesAgo(18),
        likes: 1580,
        likedByUser: false,
      },
      {
        id: 'r-seed-2c',
        authorId: 'npc',
        npcAuthor: {
          name: 'mika',
          handle: 'mika_carrotbun',
          avatarColor: '#BE123C',
        },
        content: 'cafeteria staff definitely sweating right now seeing this quote tweet',
        createdAt: minutesAgo(14),
        likes: 418,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-3',
    authorId: 'admire-vega',
    content:
      'Finished evening strides alone after the clouds cleared. The stars are too bright tonight to sleep early anyway.',
    createdAt: minutesAgo(42),
    likes: 7840,
    reposts: 1920,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    imageUrl: VEGA_POST_IMG.url,
    imageCredit: VEGA_POST_IMG.credit,
    imageSourceUrl: VEGA_POST_IMG.sourceUrl,
    hashtags: ['ArimaKinenPrep'],
    totalReplies: 42,
    replies: [
      {
        id: 'r-seed-3a',
        authorId: 'narita-top-road',
        content: 'Ayabe-san! Don’t forget to grab something warm to eat before bed!',
        createdAt: minutesAgo(39),
        likes: 1640,
        likedByUser: false,
      },
      {
        id: 'r-seed-3b',
        authorId: 'tm-opera-o',
        content: 'Heh! A tragic nocturnal silhouette worthy of the Overlord’s grand stage!',
        createdAt: minutesAgo(35),
        likes: 2310,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-4',
    authorId: 'symboli-rudolf',
    content:
      'Why do track coaches never play hide and seek during G1 week? Because a good trainer is always hard to find on the straightaway. ...I will see myself back into the council office.',
    createdAt: minutesAgo(68),
    likes: 3890,
    reposts: 940,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['RudolfPunAlert'],
    totalReplies: 51,
    replies: [
      {
        id: 'r-seed-4a',
        authorId: 'air-groove',
        content: 'President. We have six budget forms waiting. Please step away from your phone.',
        createdAt: minutesAgo(64),
        likes: 4310,
        likedByUser: false,
      },
      {
        id: 'r-seed-4b',
        authorId: 'tokai-teio',
        content: 'HAHAHA PREZ GOT EM!! 10/10 no notes!!',
        createdAt: minutesAgo(60),
        likes: 1720,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-5',
    authorId: 'vodka',
    content:
      'For the record, I did NOT trip over my own shoelace during morning sprints. That was a tactical low-center-of-gravity maneuver. Delete the video, Scarlet.',
    createdAt: minutesAgo(95),
    likes: 5390,
    reposts: 1480,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['ArimaKinenPrep'],
    totalReplies: 39,
    replies: [
      {
        id: 'r-seed-5a',
        authorId: 'daiwa-scarlet',
        content:
          'I literally have it saved in 4K AND sent it to Tachyon. Maybe tie your laces next time, cool-guy!',
        createdAt: minutesAgo(91),
        likes: 3820,
        likedByUser: false,
      },
    ],
  },
];

export function buildInitialRelations(): Record<string, CharacterRelation> {
  const starterFollowing = new Set([
    'special-week',
    'silence-suzuka',
    'tokai-teio',
    'oguri-cap',
    'gold-ship',
    'mejiro-mcqueen',
    'admire-vega',
    'vodka',
    'daiwa-scarlet',
    'symboli-rudolf',
    'air-groove',
    'rice-shower',
    'agnes-tachyon',
    'kitasan-black',
    'satono-diamond',
    'orfevre',
    'gentildonna',
    'almond-eye',
    'admire-groove',
    'lucky-lilac',
    'believe',
    'rulership',
    'forever-young',
  ]);

  const seedLabels: Record<string, { label: string; affinity: number }> = {
    'tokai-teio': { label: 'Friends', affinity: 38 },
    'admire-vega': { label: 'Mentor', affinity: 28 },
    'daiwa-scarlet': { label: 'Rivals', affinity: 22 },
    'gold-ship': { label: 'Friends', affinity: 25 },
    'rice-shower': { label: 'Close Friends', affinity: 46 },
    'orfevre': { label: 'Rivals', affinity: 10 },
  };

  const relations: Record<string, CharacterRelation> = {};
  for (const c of UMAMUSUME_CHARACTERS) {
    const isStarter = starterFollowing.has(c.id);
    const seed = seedLabels[c.id];
    relations[c.id] = {
      affinity: seed?.affinity ?? (isStarter ? 15 : 0),
      statusLabel: seed?.label ?? (isStarter ? 'Friends' : 'Acquaintance'),
      mood: c.id === 'air-groove' ? 'Exasperated' : c.id === 'gold-ship' ? 'Scheming' : 'Motivated',
      following: isStarter,
      memories: [],
    };
  }
  return relations;
}

export function getStatusLabelForAffinity(affinity: number, existing?: string): string {
  // Preserve expressive dynamic Status-AI labels if already earned or chosen
  const keepTags = ['Rivals', 'Fierce Rivals', 'Enemies', 'Mentor', 'Mentee', 'Spicy', 'Crush', 'Lovers', 'Besties'];
  if (existing && keepTags.includes(existing)) {
    return existing;
  }
  if (affinity >= 85) return 'Lovers';
  if (affinity >= 65) return 'Besties';
  if (affinity >= 45) return 'Close Friends';
  if (affinity >= 18) return 'Friends';
  if (affinity >= -10) return 'Acquaintance';
  if (affinity >= -40) return 'Rivals';
  return 'Enemies';
}

export function createInitialWorldState(preset?: WorldPreset): WorldState {
  const world = preset || WORLD_TEMPLATES[0];
  return {
    world,
    persona: { ...DEFAULT_PERSONA },
    personaConfigured: false,
    savedPersonas: [],
    portraitStyle: 'racing',
    characterPortraits: {},
    posts: INITIAL_POSTS,
    dms: {
      'tokai-teio': [
        {
          id: 'dm-seed-1',
          senderId: 'tokai-teio',
          text: "Yo Trainer! You see Prez's pun on UmaX today? Let's crush afternoon sprints—and maybe grab honey drinks after!",
          createdAt: minutesAgo(32),
          mood: 'Excited',
          suggestedActivity: {
            title: 'Honey drinks & afternoon sprints',
            location: 'Tracen Main Track',
            vibe: 'training',
          },
        },
      ],
      'rice-shower': [
        {
          id: 'dm-seed-2',
          senderId: 'rice-shower',
          text: 'Um… hello! I saw everyone posting about the cafeteria today. Hope your day is going okay so far!',
          createdAt: minutesAgo(55),
          mood: 'Shy',
        },
      ],
    },
    relations: buildInitialRelations(),
    trends: INITIAL_TRENDS,
    events: [
      {
        id: 'ev-seed-1',
        title: 'Cafeteria Carrot Feast',
        description:
          'A limited-time honey carrot parfait tower just debuted at Tracen Academy cafeteria.',
        createdAt: minutesAgo(30),
        tone: 'slice',
        castIds: ['oguri-cap', 'special-week', 'tamamo-cross'],
        active: false,
      },
    ],
    activities: [
      {
        id: 'act-seed-1',
        charId: 'admire-vega',
        title: 'Late-night stargazing walk',
        location: 'Ritto Dorm Roof',
        vibe: 'deep',
        status: 'planned',
        turns: [],
        createdAt: minutesAgo(15),
      },
    ],
    notifications: [
      {
        id: 'n-seed-1',
        type: 'follow',
        actorId: 'tokai-teio',
        text: 'started following you on UmaX',
        createdAt: minutesAgo(45),
        read: false,
      },
      {
        id: 'n-seed-2',
        type: 'like',
        actorId: 'rice-shower',
        text: 'sent you a direct message with a plan',
        createdAt: minutesAgo(55),
        read: false,
      },
      {
        id: 'n-seed-3',
        type: 'event',
        actorId: 'oguri-cap',
        text: 'triggered trending topic #CarrotParfaitCrisis',
        createdAt: minutesAgo(24),
        postId: 'post-seed-2',
        read: true,
      },
    ],
    dayNumber: 1,
    timeOfDayHour: 9,
    postsTowardNextDay: 0,
    totalActions: 0,
  };
}
