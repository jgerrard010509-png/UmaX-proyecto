import { UMAMUSUME_CHARACTERS } from './characters';
import { MEDIA_SEED_POSTS } from './mediaAccounts';
import {
  buildRandomizedStarterTrends,
} from './starterFeedPool';
import { buildRandomizedStarterStories } from '../utils/starterStories';
import { buildRandomizedDayOnePosts } from '../utils/starterTimeline';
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
  if (l.includes('lover') || l.includes('crush') || l.includes('smitten') || l.includes('romance')) {
    return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25';
  }
  if (l.includes('spicy') || l.includes('tension') || l.includes('flirt')) {
    return 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/25';
  }
  if (l.includes('enem') || l.includes('nemesis') || l.includes('hostile')) {
    return 'bg-red-600/15 text-red-700 dark:text-red-400 border-red-600/25';
  }
  if (l.includes('rival') || l.includes('ally') || l.includes('allies') || l.includes('strategic')) {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25';
  }
  if (l.includes('mentor') || l.includes('mentee')) {
    return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/25';
  }
  if (l.includes('bestie') || l.includes('close') || l.includes('friend') || l.includes('partner')) {
    return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
  }
  return 'bg-[#EFF3F4] dark:bg-[#1E2024] text-[#536471] dark:text-[#8B98A5] border-transparent';
}

export function getBondBarColor(affinity: number): string {
  if (affinity < 0) return '#F4212E';
  if (affinity >= 35) return '#22C55E';
  return '#FACC15';
}

export function formatBondPercent(affinity: number): string {
  const clamped = Math.max(-100, Math.min(100, Number(affinity) || 0));
  return `${clamped.toFixed(1)}%`;
}

export function formatBondDelta(delta: number): string {
  const rounded = Math.round((Number(delta) || 0) * 10) / 10;
  if (rounded > 0) return `+${rounded.toFixed(1)}%`;
  if (rounded < 0) return `${rounded.toFixed(1)}%`;
  return '0.0%';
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

// Neutral starting persona; first-visit setup modal lets the user choose their own name, handle, bio, hidden description & Day-1 Uma follower!
export const DEFAULT_PERSONA: UserPersona = {
  displayName: 'New Member',
  handle: 'tracen_member',
  role: 'Tracen Trainer',
  bio: 'Just arrived at Tracen Academy.',
  description: '',
  avatarUrl: '',
  avatarColor: '#1D9BF0',
  followers: 10000,
  lastFollowerDelta: 0,
  lastFollowerReason: '',
  humor: 50,
  lastHumorDelta: 0,
  lastHumorReason: '',
  aura: 50,
  lastAuraDelta: 0,
  lastAuraReason: '',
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
  MEDIA_SEED_POSTS[0], // ESPN Turf breaking splits
  {
    id: 'post-seed-doto',
    authorId: 'meisho-doto',
    content:
      'um... i think i accidentally mixed up my folders and now my history notes look like cooking recipes... i am so sorry...',
    createdAt: minutesAgo(6),
    dayPosted: 1,
    likes: 252700,
    reposts: 11300,
    views: 940000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['TracenLife'],
    totalReplies: 22,
    replies: [
      {
        id: 'r-seed-doto-1',
        authorId: 'tm-opera-o',
        content:
          'Fear not, Doto! Even culinary treatises become immortal epics when brushed by your earnest spirit!',
        createdAt: minutesAgo(4),
        likes: 41200,
        likedByUser: false,
      },
      {
        id: 'r-seed-doto-2',
        authorId: 'npc',
        npcAuthor: {
          name: 'Mika | Trackside',
          handle: 'mika_carrotbun',
          avatarColor: '#BE123C',
        },
        content: 'okay wait drop the accidental recipe tho i bet it actually slaps',
        createdAt: minutesAgo(2),
        likes: 8400,
        likedByUser: false,
      },
      {
        id: 'r-seed-doto-3',
        authorId: 'admire-vega',
        content: '...don’t apologize. Just label the folders before exams next week.',
        createdAt: minutesAgo(2),
        likes: 19600,
        likedByUser: false,
      },
      {
        id: 'r-seed-doto-4',
        authorId: 'npc',
        npcAuthor: {
          name: 'sora_tracen',
          handle: 'sora_notes',
          avatarColor: '#0F766E',
        },
        content: 'the teacher reading "simmer Meiji restoration for 20 minutes" is gonna lose it',
        createdAt: minutesAgo(1),
        likes: 14800,
        likedByUser: false,
      },
    ],
  },
  MEDIA_SEED_POSTS[1], // Tracen Tea gossip
  {
    id: 'post-seed-rulership',
    authorId: 'rulership',
    content:
      'Analysis of the winter turf reveals a critical instability. I have already memorized the wind drift; the outcome is essentially decided.',
    createdAt: minutesAgo(16),
    dayPosted: 1,
    likes: 8500,
    reposts: 287,
    views: 49200,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['ArimaKinenPrep'],
    totalReplies: 15,
    replies: [
      {
        id: 'r-seed-rulership-1',
        authorId: 'npc',
        npcAuthor: {
          name: 'Kenji | TurfStats',
          handle: 'fuchu_turf_fan',
          avatarColor: '#0369A1',
        },
        content: 'memorizing wind drift before morning stretch is insane aura ngl',
        createdAt: minutesAgo(12),
        likes: 1240,
        likedByUser: false,
      },
      {
        id: 'r-seed-rulership-2',
        authorId: 'air-groove',
        content: 'Confidence is fine. Just do not skip the afternoon starting-gate drill again.',
        createdAt: minutesAgo(11),
        likes: 5820,
        likedByUser: false,
      },
      {
        id: 'r-seed-rulership-3',
        authorId: 'npc',
        npcAuthor: {
          name: 'ren_paddock',
          handle: 'ren_splits',
          avatarColor: '#4F46E5',
        },
        content: 'he really said "i read the air molecules" and everyone believed him',
        createdAt: minutesAgo(10),
        likes: 2310,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-curren',
    authorId: 'curren-chan',
    content:
      "these new faux-fur boots are absolute everything. honestly stay mad if you can't pull them off",
    createdAt: minutesAgo(22),
    dayPosted: 1,
    likes: 792500,
    reposts: 38400,
    views: 2850000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['CurrenStyle'],
    totalReplies: 23,
    replies: [
      {
        id: 'r-seed-curren-1',
        authorId: 'smart-falcon',
        content: 'OMG CURREN drop the link right now!! Those would slay on stage!!',
        createdAt: minutesAgo(19),
        likes: 94100,
        likedByUser: false,
      },
      {
        id: 'r-seed-curren-2',
        authorId: 'npc',
        npcAuthor: {
          name: 'Haru Stan',
          handle: 'umadol_daily',
          avatarColor: '#7C3AED',
        },
        content: 'she really wakes up and clears every timeline without trying',
        createdAt: minutesAgo(15),
        likes: 22300,
        likedByUser: false,
      },
      {
        id: 'r-seed-curren-3',
        authorId: 'tosen-jordan',
        content: 'fr tho where’d you grab those?! need them before the weekend',
        createdAt: minutesAgo(14),
        likes: 34500,
        likedByUser: false,
      },
      {
        id: 'r-seed-curren-4',
        authorId: 'npc',
        npcAuthor: {
          name: 'mina',
          handle: 'mina_curren',
          avatarColor: '#BE185D',
        },
        content: '3.2M followers and she still posts like it’s her private finsta i love her',
        createdAt: minutesAgo(13),
        likes: 18900,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-akebono',
    authorId: 'hishi-akebono',
    content:
      'I spent the evening crafting a dozen batches of beefy chanko stew! It is wonderful to see everyone eating together.',
    createdAt: minutesAgo(31),
    dayPosted: 1,
    likes: 15000,
    reposts: 620,
    views: 74000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['RittoKitchen'],
    totalReplies: 12,
    replies: [
      {
        id: 'r-seed-akebono-1',
        authorId: 'oguri-cap',
        content: 'Are there seconds left? I am already halfway to the dorm dining hall.',
        createdAt: minutesAgo(27),
        likes: 18400,
        likedByUser: false,
      },
      {
        id: 'r-seed-akebono-2',
        authorId: 'tamamo-cross',
        content: 'Save a bowl for me too!! Akebono’s broth hits ten times harder after hills!',
        createdAt: minutesAgo(26),
        likes: 7210,
        likedByUser: false,
      },
      {
        id: 'r-seed-akebono-3',
        authorId: 'npc',
        npcAuthor: {
          name: 'daiki',
          handle: 'daiki_cafeteria',
          avatarColor: '#D97706',
        },
        content: 'whoever lets Oguri near that pot first is asking for zero leftovers',
        createdAt: minutesAgo(25),
        likes: 3840,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-1',
    authorId: 'gold-ship',
    content:
      "Public service announcement: the yakisoba stall on the roof is 100% licensed by the President of Space. First 30 people get extra pickled ginger. Bring McQueen's lunch card, not mine.",
    createdAt: minutesAgo(41),
    dayPosted: 1,
    likes: 128400,
    reposts: 21400,
    views: 680000,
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
        createdAt: minutesAgo(38),
        likes: 64100,
        likedByUser: false,
      },
      {
        id: 'r-seed-1b',
        authorId: 'orfevre',
        content: 'Do not drag our bloodline into rooftop noodle smuggling.',
        createdAt: minutesAgo(35),
        likes: 91200,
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
        createdAt: minutesAgo(33),
        likes: 11400,
        likedByUser: false,
      },
      {
        id: 'r-seed-1d',
        authorId: 'air-groove',
        content: 'I am already climbing the east stairwell. Put the griddle away.',
        createdAt: minutesAgo(32),
        likes: 48200,
        likedByUser: false,
      },
    ],
  },
  MEDIA_SEED_POSTS[2], // Sky Sports Racing paddock bulletin
  {
    id: 'post-seed-2',
    authorId: 'oguri-cap',
    content:
      'They put a new carrot parfait tower in the cafeteria today. I only wanted one bite to taste-test it for the team. Now there are three empty glasses in front of me. It was very good.',
    createdAt: minutesAgo(58),
    dayPosted: 1,
    likes: 194500,
    reposts: 19200,
    views: 810000,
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
        createdAt: minutesAgo(54),
        likes: 72400,
        likedByUser: false,
      },
      {
        id: 'r-seed-2b',
        authorId: 'special-week',
        content: 'WAIT SAVE ONE FOR ME!! I am literally sprinting from the track right now!!',
        createdAt: minutesAgo(50),
        likes: 34800,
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
        createdAt: minutesAgo(48),
        likes: 7420,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-gentildonna',
    authorId: 'gentildonna',
    content:
      'Emotions are a structural weakness. Those who let sentiment dictate their stride will never know the clarity of absolute dominance.',
    createdAt: minutesAgo(74),
    dayPosted: 1,
    likes: 312000,
    reposts: 44100,
    views: 1320000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['ArimaKinenPrep'],
    totalReplies: 52,
    replies: [
      {
        id: 'r-seed-gentil-1',
        authorId: 'orfevre',
        content: 'Heh. Big talk for someone who still flinches at sharp feedback.',
        createdAt: minutesAgo(70),
        likes: 118000,
        likedByUser: false,
      },
      {
        id: 'r-seed-gentil-2',
        authorId: 'npc',
        npcAuthor: {
          name: 'yuta_g1',
          handle: 'yuta_turf',
          avatarColor: '#047857',
        },
        content: 'the tension between these two could power the whole Tokyo floodlight grid',
        createdAt: minutesAgo(69),
        likes: 29400,
        likedByUser: false,
      },
      {
        id: 'r-seed-gentil-3',
        authorId: 'npc',
        npcAuthor: {
          name: 'ao_chan',
          handle: 'ao_tracen',
          avatarColor: '#7C3AED',
        },
        content: 'every time Gentildonna tweets something intimidating Orfevre spawns within 60 seconds',
        createdAt: minutesAgo(68),
        likes: 19200,
        likedByUser: false,
      },
    ],
  },
  {
    id: 'post-seed-3',
    authorId: 'admire-vega',
    content:
      'Finished evening strides alone after the clouds cleared. The stars are too bright tonight to sleep early anyway.',
    createdAt: minutesAgo(88),
    dayPosted: 1,
    likes: 147800,
    reposts: 16400,
    views: 590000,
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
        createdAt: minutesAgo(82),
        likes: 28600,
        likedByUser: false,
      },
      {
        id: 'r-seed-3b',
        authorId: 'tm-opera-o',
        content: 'Heh! A tragic nocturnal silhouette worthy of the Overlord’s grand stage!',
        createdAt: minutesAgo(79),
        likes: 39100,
        likedByUser: false,
      },
      {
        id: 'r-seed-3c',
        authorId: 'npc',
        npcAuthor: {
          name: 'rei_night',
          handle: 'rei_stars',
          avatarColor: '#1D4ED8',
        },
        content: 'Ayabe really has the prettiest late-night posts on this whole app',
        createdAt: minutesAgo(78),
        likes: 12400,
        likedByUser: false,
      },
    ],
  },
  MEDIA_SEED_POSTS[3], // URA Official track conditions notice
  {
    id: 'post-seed-4',
    authorId: 'symboli-rudolf',
    content:
      'Why do track coaches never play hide and seek during G1 week? Because a good trainer is always hard to find on the straightaway. ...I will see myself back into the council office.',
    createdAt: minutesAgo(105),
    dayPosted: 1,
    likes: 88900,
    reposts: 12400,
    views: 410000,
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
        createdAt: minutesAgo(100),
        likes: 112300,
        likedByUser: false,
      },
      {
        id: 'r-seed-4b',
        authorId: 'tokai-teio',
        content: 'HAHAHA PREZ GOT EM!! 10/10 no notes!!',
        createdAt: minutesAgo(96),
        likes: 43700,
        likedByUser: false,
      },
      {
        id: 'r-seed-4c',
        authorId: 'npc',
        npcAuthor: {
          name: 'kai',
          handle: 'kai_council',
          avatarColor: '#0369A1',
        },
        content: 'air groove’s ratio stays undefeated every single week',
        createdAt: minutesAgo(94),
        likes: 18500,
        likedByUser: false,
      },
    ],
  },
];

export function buildInitialRelations(starterCharId?: string): Record<string, CharacterRelation> {
  const relations: Record<string, CharacterRelation> = {};
  for (const c of UMAMUSUME_CHARACTERS) {
    const isStarter = Boolean(starterCharId && c.id === starterCharId);
    relations[c.id] = {
      affinity: isStarter ? 2.5 : 0,
      statusLabel: isStarter ? 'Acquaintance' : 'Online Strangers',
      mood: isStarter
        ? 'Curious'
        : c.id === 'air-groove'
          ? 'Exasperated'
          : c.id === 'gold-ship'
            ? 'Scheming'
            : 'Motivated',
      following: isStarter,
      followsUser: isStarter,
      memories: [],
      lastDelta: isStarter ? 2.5 : undefined,
      lastReason: isStarter ? 'Your very first follower on UmaX.' : undefined,
    };
  }
  return relations;
}

const GENERIC_TIERS = new Set([
  '',
  'online strangers',
  'strangers',
  'acquaintance',
  'friends',
  'close friends',
  'besties',
  'lovers',
]);

export function getStatusLabelForAffinity(affinity: number, existing?: string): string {
  // Preserve expressive dynamic Status-AI chemistry labels (e.g. "Secret Lovers and Rivals", "Strategic Allies with Tension")
  const norm = (existing || '').trim().toLowerCase();
  if (norm && !GENERIC_TIERS.has(norm)) {
    return existing!.trim();
  }
  if (affinity >= 85) return 'Lovers';
  if (affinity >= 65) return 'Besties';
  if (affinity >= 45) return 'Close Friends';
  if (affinity >= 18) return 'Friends';
  if (affinity >= 5) return 'Acquaintance';
  if (affinity >= -10) return 'Online Strangers';
  if (affinity >= -40) return 'Rivals';
  return 'Enemies';
}

export function createInitialWorldState(
  preset?: WorldPreset,
  starterCharId?: string
): WorldState {
  const world = preset || WORLD_TEMPLATES[0];
  return {
    world,
    persona: { ...DEFAULT_PERSONA },
    personaConfigured: false,
    starterCharId,
    savedPersonas: [],
    portraitStyle: 'racing',
    characterPortraits: {},
    posts: buildRandomizedDayOnePosts(),
    stories: buildRandomizedStarterStories(5),
    autoDmsEnabled: false,
    dms: {},
    groupChats: [],
    relations: buildInitialRelations(starterCharId),
    trends: buildRandomizedStarterTrends(),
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
    activities: [],
    activityLog: [],
    notifications: [],
    dayNumber: 1,
    simulationStartDate: '2027-01-01',
    timeOfDayHour: 9,
    postsTowardNextDay: 0,
    totalActions: 0,
    whoToFollowOrder: (() => {
      const ids = UMAMUSUME_CHARACTERS.map((c) => c.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      return ids;
    })(),
  };
}
