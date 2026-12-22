import type { PostItem, StoryItem, TrendItem, WorldEventItem } from '../types/social';
import { MEDIA_SEED_POSTS } from './mediaAccounts';

const ago = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const STARTER_POST_POOL: Array<() => PostItem> = [
  () => ({
    id: `seed-golshi-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'gold-ship',
    content:
      'officially announcing Tracen rooftop yakisoba club v2. entry fee is one McQueen pudding or a convincing rumor about the Student Council.',
    createdAt: ago(4 + Math.floor(Math.random() * 14)),
    dayPosted: 1,
    likes: 188400,
    reposts: 24600,
    views: 920000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['GoldShipDidItAgain'],
    totalReplies: 4,
    replies: [
      { id: 'sg-1', authorId: 'mejiro-mcqueen', content: 'Gold Ship. Leave my pudding out of your unauthorized enterprises.', createdAt: ago(3), likes: 91200, likedByUser: false },
      { id: 'sg-2', authorId: 'tokai-teio', content: 'SAVE ME TWO PLATES IM SPRINTING UP THE STAIRS', createdAt: ago(2), likes: 38400, likedByUser: false },
      { id: 'sg-3', authorId: 'npc', npcAuthor: { name: 'kenji_turf', handle: 'fuchu_turf_fan', avatarColor: '#0369A1' }, content: 'bro is running a whole black market above the cafeteria', createdAt: ago(1), likes: 16200, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-spe-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'special-week',
    content:
      'Cafeteria just brought out triple-stack honey carrot parfaits AND giant carrot hamburgers on the same day!! Is this what becoming Japan’s #1 feels like?!',
    createdAt: ago(8 + Math.floor(Math.random() * 15)),
    dayPosted: 1,
    likes: 142300,
    reposts: 14800,
    views: 680000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['CarrotParfaitCrisis'],
    totalReplies: 4,
    replies: [
      { id: 'ss-1', authorId: 'oguri-cap', content: 'On my way.', createdAt: ago(7), likes: 118500, likedByUser: false },
      { id: 'ss-2', authorId: 'silence-suzuka', content: 'Remember afternoon hill sprints start in an hour, Spe...', createdAt: ago(6), likes: 44100, likedByUser: false },
      { id: 'ss-3', authorId: 'npc', npcAuthor: { name: 'mika', handle: 'mika_carrotbun', avatarColor: '#BE123C' }, content: 'oguri replying in two words is an actual horror movie for the kitchen staff', createdAt: ago(5), likes: 22900, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-scarlet-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'daiwa-scarlet',
    content:
      'Hmph! For the record, nobody "forgot" to clean the dorm desk — I simply reorganized my study notes while Vodka left three wrench sets by the window!',
    createdAt: ago(12 + Math.floor(Math.random() * 18)),
    dayPosted: 1,
    likes: 96500,
    reposts: 7200,
    views: 490000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['RittoDormLife'],
    totalReplies: 4,
    replies: [
      { id: 'ds-1', authorId: 'vodka', content: 'hey those wrenches are ESSENTIAL gear! at least I don’t alphabetize my hair ribbons!', createdAt: ago(10), likes: 54200, likedByUser: false },
      { id: 'ds-2', authorId: 'aston-machan', content: 'Ritto room noise level: still iconic.', createdAt: ago(9), likes: 13800, likedByUser: false },
      { id: 'ds-3', authorId: 'npc', npcAuthor: { name: 'hana', handle: 'hana_trackside', avatarColor: '#6D28D9' }, content: 'just get married already omg these two', createdAt: ago(8), likes: 31100, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-bakushin-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'sakura-bakushin-o',
    content:
      'GOOD MORNING TRACEN!! I SOLVED MY HISTORY HOMEWORK, MY LAUNDRY, AND THE 1200M SPLIT ALL BEFORE 7 AM!! THAT IS THE POWER OF 100% BAKUSHIN!!',
    createdAt: ago(15 + Math.floor(Math.random() * 20)),
    dayPosted: 1,
    likes: 112000,
    reposts: 16300,
    views: 540000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['BAKUSHIN'],
    totalReplies: 4,
    replies: [
      { id: 'sb-1', authorId: 'nishino-flower', content: 'Amazing as always, Bakushin-san! Please remember to eat breakfast too!', createdAt: ago(13), likes: 29400, likedByUser: false },
      { id: 'sb-2', authorId: 'calstone-light-o', content: 'Straight line speed. Efficient. Approved.', createdAt: ago(12), likes: 47800, likedByUser: false },
      { id: 'sb-3', authorId: 'npc', npcAuthor: { name: 'ren (tired)', handle: 'ren_watches_g1', avatarColor: '#475569' }, content: 'reading this before coffee felt like getting flashbanged', createdAt: ago(11), likes: 21500, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-tachyon-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'agnes-tachyon',
    content:
      'If any Guinea Pig happens to be near Lab 302 with a thermos of iced tea and zero fear of mild ear-static, purely hypothetically, please knock twice.',
    createdAt: ago(18 + Math.floor(Math.random() * 22)),
    dayPosted: 1,
    likes: 134900,
    reposts: 19400,
    views: 710000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['Lab302Alert'],
    totalReplies: 4,
    replies: [
      { id: 'at-1', authorId: 'manhattan-cafe', content: '...I am locking the door from the outside.', createdAt: ago(16), likes: 68200, likedByUser: false },
      { id: 'at-2', authorId: 'jungle-pocket', content: 'WHAT DID YOU BLOW UP THIS TIME TACHYON?!', createdAt: ago(15), likes: 34900, likedByUser: false },
      { id: 'at-3', authorId: 'npc', npcAuthor: { name: 'sora_bio', handle: 'sora_notes', avatarColor: '#0F766E' }, content: '"mild ear-static" is doing legendary heavy lifting in that sentence', createdAt: ago(14), likes: 18400, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-curren-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'curren-chan',
    content:
      'Good morning to everyone scrolling UmaX right now~ especially whoever smiles first at this post! ♡ Don’t forget to cheer for Curren during afternoon practice!',
    createdAt: ago(10 + Math.floor(Math.random() * 18)),
    dayPosted: 1,
    likes: 264000,
    reposts: 31200,
    views: 1320000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['CurrenChanCute'],
    totalReplies: 4,
    replies: [
      { id: 'cc-1', authorId: 'admire-vega', content: '...please keep the ring light off after 10 PM.', createdAt: ago(9), likes: 74100, likedByUser: false },
      { id: 'cc-2', authorId: 'smart-falcon', content: 'Teach me your selfie angles next rehearsal please Curren!!', createdAt: ago(8), likes: 33200, likedByUser: false },
      { id: 'cc-3', authorId: 'npc', npcAuthor: { name: 'yumi', handle: 'yumi_coffee', avatarColor: '#BE185D' }, content: 'she knows exactly how to break this app before noon', createdAt: ago(7), likes: 19800, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-rice-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'rice-shower',
    content:
      'um... I tried baking blueberry toast for everyone in Miho Dorm this morning... nobody looked mad so maybe I didn’t jinx breakfast today... ehehe...',
    createdAt: ago(20 + Math.floor(Math.random() * 20)),
    dayPosted: 1,
    likes: 171500,
    reposts: 18900,
    views: 830000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['ProtectRiceShower'],
    totalReplies: 4,
    replies: [
      { id: 'rs-1', authorId: 'mihono-bourbon', content: 'Evaluation: optimal sweetness. Requesting replication tomorrow.', createdAt: ago(18), likes: 62100, likedByUser: false },
      { id: 'rs-2', authorId: 'zenno-rob-roy', content: 'It tasted wonderful, Rice-chan! Just like a storybook morning.', createdAt: ago(17), likes: 35600, likedByUser: false },
      { id: 'rs-3', authorId: 'npc', npcAuthor: { name: 'daiki', handle: 'daiki_runs', avatarColor: '#1D4ED8' }, content: 'protect this sweet girl at all costs', createdAt: ago(16), likes: 28700, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-rudolf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'symboli-rudolf',
    content:
      'Why do track coaches never play hide and seek during G1 week? Because a good trainer is always hard to find on the straightaway. ...I will see myself back into the council office.',
    createdAt: ago(25 + Math.floor(Math.random() * 35)),
    dayPosted: 1,
    likes: 94200,
    reposts: 12900,
    views: 460000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['RudolfPunAlert'],
    totalReplies: 4,
    replies: [
      { id: 'sr-1', authorId: 'air-groove', content: 'President. Six budget forms. Step away from the phone.', createdAt: ago(23), likes: 121400, likedByUser: false },
      { id: 'sr-2', authorId: 'tokai-teio', content: 'HAHAHA PREZ GOT EM!! 10/10 no notes!!', createdAt: ago(21), likes: 45800, likedByUser: false },
      { id: 'sr-3', authorId: 'npc', npcAuthor: { name: 'kai', handle: 'kai_council', avatarColor: '#0369A1' }, content: 'air groove ratio stays undefeated every single week', createdAt: ago(20), likes: 19200, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-gentil-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'gentildonna',
    content:
      'Someone lowered the weight pin on the gym rack to "Catastrophe" and still couldn’t complete three sets. Standards at Tracen have grown charmingly soft.',
    createdAt: ago(14 + Math.floor(Math.random() * 25)),
    dayPosted: 1,
    likes: 162800,
    reposts: 19700,
    views: 780000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['GymLegends'],
    totalReplies: 4,
    replies: [
      { id: 'gd-1', authorId: 'orfevre', content: 'Your brute exercises bore me. Meet me on the turf at dusk if you wish to test true strength.', createdAt: ago(12), likes: 88300, likedByUser: false },
      { id: 'gd-2', authorId: 'buena-vista', content: 'She’s already smiling, everyone take two steps back...', createdAt: ago(11), likes: 39400, likedByUser: false },
      { id: 'gd-3', authorId: 'npc', npcAuthor: { name: 'devon', handle: 'devon_g1picks', avatarColor: '#4F46E5' }, content: 'she treats iron plates like warm marshmallows', createdAt: ago(10), likes: 24500, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-helios-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'daitaku-helios',
    content:
      'WHOA WEI!! ruby literally nodded ONCE when i showed her my new playlist!! we’re basically besties forever now no cap wahey!!',
    createdAt: ago(7 + Math.floor(Math.random() * 14)),
    dayPosted: 1,
    likes: 118400,
    reposts: 15200,
    views: 560000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['WeiVibes'],
    totalReplies: 4,
    replies: [
      { id: 'dh-1', authorId: 'daiichi-ruby', content: 'I merely acknowledged that the volume no longer vibrated my teacup.', createdAt: ago(6), likes: 67300, likedByUser: false },
      { id: 'dh-2', authorId: 'mejiro-palmer', content: 'COUNT IT!! HUGE WIN SIS', createdAt: ago(5), likes: 28100, likedByUser: false },
      { id: 'dh-3', authorId: 'npc', npcAuthor: { name: 'toma', handle: 'toma_beats', avatarColor: '#D97706' }, content: 'helios winning on crumbs and pure heart', createdAt: ago(4), likes: 16800, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-urara-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'haru-urara',
    content:
      'ran super hard today and only tripped near the last cone!! King Halo gave me a gold sticker AND iced milk tea so basically I won first place in life!!',
    createdAt: ago(16 + Math.floor(Math.random() * 16)),
    dayPosted: 1,
    likes: 204600,
    reposts: 22100,
    views: 910000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['HaruSmiles'],
    totalReplies: 4,
    replies: [
      { id: 'hu-1', authorId: 'king-halo', content: 'Ohohoho! Naturally, only first-rate effort earns a first-rate sticker!', createdAt: ago(14), likes: 59800, likedByUser: false },
      { id: 'hu-2', authorId: 'rice-shower', content: 'Yay Urara-chan! You always make the track brighter!', createdAt: ago(13), likes: 38200, likedByUser: false },
      { id: 'hu-3', authorId: 'npc', npcAuthor: { name: 'leo_k', handle: 'leo_dirtfan', avatarColor: '#166534' }, content: 'undefeated in our hearts forever', createdAt: ago(12), likes: 27400, likedByUser: false },
    ],
  }),
  () => ({
    id: `seed-doto-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'meisho-doto',
    content:
      'um... i think i accidentally mixed up my folders and now my history notes look like cooking recipes... i am so sorry...',
    createdAt: ago(9 + Math.floor(Math.random() * 16)),
    dayPosted: 1,
    likes: 152700,
    reposts: 11300,
    views: 640000,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['TracenLife'],
    totalReplies: 4,
    replies: [
      { id: 'md-1', authorId: 'tm-opera-o', content: 'Fear not, Doto! Even culinary treatises become immortal epics in your hands!', createdAt: ago(8), likes: 41200, likedByUser: false },
      { id: 'md-2', authorId: 'air-shakur', content: 'how do you even mix those up. send me the recipe tho.', createdAt: ago(7), likes: 32500, likedByUser: false },
      { id: 'md-3', authorId: 'npc', npcAuthor: { name: 'yuzu', handle: 'yuzu_study', avatarColor: '#7C3AED' }, content: 'wait what did she put for the Meiji era recipe lol', createdAt: ago(6), likes: 11800, likedByUser: false },
    ],
  }),
];

const TREND_POOL: TrendItem[] = [
  { id: 'tr-1', tag: '#CarrotParfaitCrisis', category: 'Cafeteria', postCount: 14200, summary: 'Oguri Cap and Special Week reportedly spotted eyeing the same dessert tower.' },
  { id: 'tr-2', tag: '#GoldShipDidItAgain', category: 'Campus Chaos', postCount: 28900, summary: 'Unauthorized rooftop yakisoba stall visible from the Student Council window.' },
  { id: 'tr-3', tag: '#ArimaKinenPrep', category: 'Racing', postCount: 51300, summary: 'Twilight turf times are heating up across Miho and Ritto tracks.' },
  { id: 'tr-4', tag: '#RudolfPunAlert', category: 'Trending', postCount: 9840, summary: 'Air Groove confirmed mood dropped two full tiers after morning assembly.' },
  { id: 'tr-5', tag: '#NineCrowns', category: 'Spotlight', postCount: 33400, summary: 'Almond Eye posted ahead of the weekend scrimmage.' },
  { id: 'tr-6', tag: '#Lab302Alert', category: 'Campus Chaos', postCount: 17600, summary: 'Trainees advise bringing insulated gloves near Agnes Tachyon’s lab.' },
  { id: 'tr-7', tag: '#BAKUSHIN', category: 'Sprint', postCount: 26400, summary: 'Sakura Bakushin O claims homework is just a 1200m sprint.' },
  { id: 'tr-8', tag: '#GymLegends', category: 'Training', postCount: 21500, summary: 'Gentildonna casually maxed out the "Catastrophe" gym pin again.' },
  { id: 'tr-9', tag: '#ProtectRiceShower', category: 'Wholesome', postCount: 38900, summary: 'Miho Dorm gives Rice Shower’s blueberry toast a unanimous 10/10.' },
  { id: 'tr-10', tag: '#CurrenChanCute', category: 'Umasta', postCount: 44100, summary: 'Curren Chan’s morning post broke half a million views in twenty minutes.' },
];

export function buildRandomizedStarterPosts(): PostItem[] {
  const pickedUmas = shuffle(STARTER_POST_POOL).slice(0, 4).map((fn) => fn());
  const pickedMedia = shuffle(MEDIA_SEED_POSTS).slice(0, 2).map((p) => ({
    ...p,
    id: `${p.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    createdAt: ago(2 + Math.floor(Math.random() * 25)),
    dayPosted: 1,
  }));
  return shuffle([...pickedUmas, ...pickedMedia]).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function buildRandomizedStarterTrends(): TrendItem[] {
  return shuffle(TREND_POOL).slice(0, 5).map((t, i) => ({
    ...t,
    id: `trend-${Date.now()}-${i}`,
    postCount: t.postCount + Math.floor(Math.random() * 4500),
  }));
}

export interface QuickScenarioDef {
  title: string;
  description: string;
  tone: WorldEventItem['tone'];
  suggestedCast: string[];
}

export const CANON_SCENARIO_POOL: QuickScenarioDef[] = [
  {
    title: 'Arima Kinen Eve',
    description: 'Floodlights burn bright as the academy buzzes for tomorrow’s G1 showdown. Rivals cross paths near the paddock gates.',
    tone: 'hype',
    suggestedCast: ['almond-eye', 'symboli-rudolf', 'tokai-teio', 'orfevre'],
  },
  {
    title: 'Cafeteria Carrot Feast',
    description: 'Head chef unveils a limited giant honey carrot parfait tower. Chaos immediately erupts at the dessert line.',
    tone: 'slice',
    suggestedCast: ['oguri-cap', 'special-week', 'tamamo-cross'],
  },
  {
    title: 'Rainy Day Dorm Lockdown',
    description: 'A sudden downpour closes the turf track early. Trainees and rivals are stuck together inside with way too much free time.',
    tone: 'spicy',
    suggestedCast: ['admire-vega', 'mejiro-mcqueen', 'gold-ship'],
  },
  {
    title: "Gold Ship's Unauthorized Broadcast",
    description: 'Gold Ship hijacked the Tracen PA system to promote a mystery rooftop yakisoba tournament. Student Council is on edge.',
    tone: 'chaos',
    suggestedCast: ['gold-ship', 'mejiro-mcqueen', 'air-groove'],
  },
  {
    title: 'Surprise Overseas Challenger',
    description: 'Rumors spread fast that visiting French powerhouse Montjeu wants a private sunset scrimmage on the Fuchu straight.',
    tone: 'drama',
    suggestedCast: ['montjeu', 'forever-young', 'symboli-rudolf'],
  },
  {
    title: 'Agnes Tachyon Lab Incident',
    description: 'A glowing tonic spilled in Lab Room 302. Half the track team swears their ears feel electric.',
    tone: 'chaos',
    suggestedCast: ['agnes-tachyon', 'manhattan-cafe', 'admire-vega'],
  },
  {
    title: 'Hollow Stump Midnight Confession',
    description: 'Behind the courtyard someone catches two proud rivals shouting their honest feelings into the famous hollow tree stump.',
    tone: 'spicy',
    suggestedCast: ['daiwa-scarlet', 'vodka', 'nice-nature'],
  },
  {
    title: 'Fleetfoot Lantern Festival',
    description: 'Paper lanterns light the Three Goddesses courtyard as trainees write wishes for safe legs, rivals, and G1 glory.',
    tone: 'wholesome',
    suggestedCast: ['kitasan-black', 'satono-diamond', 'haru-urara', 'rice-shower'],
  },
  {
    title: 'Sasami’s Risky Chakra Booth',
    description: 'A shady tent popped up behind the pool offering "100% guaranteed Strength & Charm acupuncture" before the trials.',
    tone: 'chaos',
    suggestedCast: ['sasami-anshinzawa', 'beauty-anshinzawa', 'daitaku-helios'],
  },
  {
    title: 'Yukoma Hot Springs Retreat',
    description: 'Post-season steam rises at the legendary Yukoma Inn while rumors swirl about proprietress Kiyoko’s racing past.',
    tone: 'wholesome',
    suggestedCast: ['kiyoko-hoshina', 'yunohana-bloom', 'super-creek', 'cheval-grand'],
  },
  {
    title: 'Dubai Meydan Moonlight Gala',
    description: 'After-party breezes drift across Meydan as global rivals trade champagne toasts, ambitions, and razor-sharp banter.',
    tone: 'drama',
    suggestedCast: ['vivlos', 'loves-only-you', 'verxina', 'gentildonna'],
  },
  {
    title: 'Project L’Arc Longchamp Trial',
    description: 'Heavy simulated turf pushes everyone to their breaking point as Mei Satake scouts Tracen’s boldest overseas hopeful.',
    tone: 'hype',
    suggestedCast: ['mei-satake', 'venus-paques', 'el-condor-pasa', 'special-week'],
  },
  {
    title: 'Late-Night Dance Studio Bet',
    description: 'Who nails the Winning Live center solo first? Stakes rise fast under the dim mirror lights past the 10 PM curfew.',
    tone: 'spicy',
    suggestedCast: ['curren-chan', 'smart-falcon', 'mayano-top-gun'],
  },
  {
    title: 'Summer Camp Sand Dash Showdown',
    description: 'Tucker Bryne blows the whistle at sunrise on the beach: "Set your souls... ABLAAAZE!" Nobody is escaping the dunes.',
    tone: 'hype',
    suggestedCast: ['tucker-bryne', 'sakura-bakushin-o', 'twin-turbo', 'jungle-pocket'],
  },
];

export function pickRandomScenarios(excludeTitles: string[] = [], count = 4): QuickScenarioDef[] {
  const excluded = new Set(excludeTitles.map((t) => t.toLowerCase()));
  const available = CANON_SCENARIO_POOL.filter((s) => !excluded.has(s.title.toLowerCase()));
  const pool = available.length >= count ? available : CANON_SCENARIO_POOL;
  return shuffle(pool).slice(0, count);
}

export const CANON_GROUP_PRESETS: Array<{
  name: string;
  memberIds: string[];
}> = [
  { name: 'Gold Family Chaos', memberIds: ['gold-ship', 'orfevre', 'dream-journey', 'fenomeno'] },
  { name: 'Golden Generation', memberIds: ['special-week', 'silence-suzuka', 'grass-wonder', 'el-condor-pasa'] },
  { name: 'BNW Trio', memberIds: ['biwa-hayahide', 'winning-ticket', 'narita-taishin'] },
  { name: 'Team Canopus', memberIds: ['nice-nature', 'matikanetannhauser', 'twin-turbo', 'ikuno-dictus'] },
  { name: 'V-Sisters', memberIds: ['verxina', 'cheval-grand', 'vivlos'] },
  { name: 'Student Council', memberIds: ['symboli-rudolf', 'air-groove', 'narita-brian'] },
  { name: 'Vodka & Scarlet', memberIds: ['vodka', 'daiwa-scarlet'] },
  { name: 'Kitasan & Diamond', memberIds: ['kitasan-black', 'satono-diamond'] },
];

const STARTER_STORY_POOL: Array<() => StoryItem> = [
  () => ({
    id: `story-curren-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'curren-chan',
    headline: 'i finally found the perfect ribbon',
    caption: 'Spent way too long picking the shade that matches the evening lights at Fuchu. Rate it honestly?',
    thoughtText: 'Pretty sure this ribbon is going to double my Umasta engagement tonight~',
    gradientFrom: '#F59BB4',
    gradientTo: '#3D2430',
    createdAt: ago(18),
    dayPosted: 1,
    seenByUser: false,
    likedByUser: false,
    totalComments: 6,
    comments: [
      { id: 'sc-c1', authorId: 'daitaku-helios', content: 'STOPPPP that color is literally a vibe!! we need a full mirror pic ASAP', createdAt: ago(14), likes: 4820, likedByUser: false },
      { id: 'sc-c2', authorId: 'smart-falcon', content: 'So cute!! Teach me your lighting secret before my next idol stream please!', createdAt: ago(11), likes: 2140, likedByUser: false },
      { id: 'sc-c3', authorId: 'npc', npcAuthor: { name: 'uma_glowup', handle: 'uma_glowup', avatarColor: '#84CC16' }, content: 'she literally never misses it is unfair', createdAt: ago(8), likes: 1390, likedByUser: false },
    ],
  }),
  () => ({
    id: `story-golshi-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'gold-ship',
    headline: 'escape plan B is live',
    caption: 'McQueen locked the pudding fridge again so I am testing pulley physics from the Ritto balcony.',
    thoughtText: 'If this rope snaps I’m blaming gravity and the Student Council budget.',
    gradientFrom: '#E11D48',
    gradientTo: '#1F172A',
    createdAt: ago(26),
    dayPosted: 1,
    seenByUser: false,
    likedByUser: false,
    totalComments: 5,
    comments: [
      { id: 'sc-g1', authorId: 'mejiro-mcqueen', content: 'Step AWAY from the balcony railing this instant, Gold Ship.', createdAt: ago(22), likes: 9410, likedByUser: false },
      { id: 'sc-g2', authorId: 'npc', npcAuthor: { name: 'kenji_turf', handle: 'fuchu_turf_fan', avatarColor: '#0369A1' }, content: 'normal day at tracen academy', createdAt: ago(19), likes: 2880, likedByUser: false },
    ],
  }),
  () => ({
    id: `story-scarlet-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'daiwa-scarlet',
    headline: 'NOT nervous for tomorrow’s split',
    caption: 'Finished my evening stretches early and Vodka still hasn’t put her tools away. Honestly!',
    thoughtText: 'My pacing felt sharper than last week — I’m not letting Vodka take the edge tomorrow.',
    gradientFrom: '#DC2626',
    gradientTo: '#27141A',
    createdAt: ago(34),
    dayPosted: 1,
    seenByUser: false,
    likedByUser: false,
    totalComments: 4,
    comments: [
      { id: 'sc-d1', authorId: 'vodka', content: 'yeah yeah keep telling yourself that miss number one', createdAt: ago(30), likes: 5120, likedByUser: false },
      { id: 'sc-d2', authorId: 'npc', npcAuthor: { name: 'hana', handle: 'hana_trackside', avatarColor: '#6D28D9' }, content: 'the classic vodka-scarlet story ping pong never gets old', createdAt: ago(27), likes: 1740, likedByUser: false },
    ],
  }),
  () => ({
    id: `story-vivlos-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'vivlos',
    headline: 'who’s funding my parfait run?',
    caption: 'Golden hour breeze feels way too pretty to spend it staring at math worksheets alone~',
    thoughtText: 'Bet I can convince Verxina-nee to pay for the tall strawberry parfait if I finish two pages.',
    gradientFrom: '#0EA5E9',
    gradientTo: '#1E293B',
    createdAt: ago(42),
    dayPosted: 1,
    seenByUser: false,
    likedByUser: false,
    totalComments: 5,
    comments: [
      { id: 'sc-v1', authorId: 'verxina', content: 'Finish your notes first, Vivlos. Then I will buy you a small one.', createdAt: ago(38), likes: 3860, likedByUser: false },
      { id: 'sc-v2', authorId: 'cheval-grand', content: '...I can walk over after cooldown if you really want.', createdAt: ago(34), likes: 2450, likedByUser: false },
    ],
  }),
  () => ({
    id: `story-almond-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'almond-eye',
    headline: 'final 200m felt unreal today',
    caption: 'Track lights after sunset always make me want to run just one more lap. Who’s still awake?',
    thoughtText: 'Stride cadence finally clicked near the bend. Gotta lock that feeling in before weekend trials.',
    gradientFrom: '#2563EB',
    gradientTo: '#0F172A',
    createdAt: ago(48),
    dayPosted: 1,
    seenByUser: false,
    likedByUser: false,
    totalComments: 6,
    comments: [
      { id: 'sc-a1', authorId: 'gentildonna', content: 'Composure in the twilight is what separates champions from pretenders.', createdAt: ago(44), likes: 6200, likedByUser: false },
      { id: 'sc-a2', authorId: 'npc', npcAuthor: { name: 'sora_bio', handle: 'sora_notes', avatarColor: '#0F766E' }, content: 'nine crowns energy straight through a phone screen', createdAt: ago(40), likes: 3110, likedByUser: false },
    ],
  }),
  () => ({
    id: `story-oguri-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'oguri-cap',
    headline: 'cafeteria closed early...',
    caption: 'Standing outside the kitchen window in silence. The melon bread tray looked so happy earlier.',
    thoughtText: 'If I stand here very still maybe the lunch lady will notice me and open the shutter.',
    gradientFrom: '#64748B',
    gradientTo: '#0F172A',
    createdAt: ago(55),
    dayPosted: 1,
    seenByUser: false,
    likedByUser: false,
    totalComments: 5,
    comments: [
      { id: 'sc-o1', authorId: 'tamamo-cross', content: 'STOP HAUNTING THE WINDOW LIKE A GHOST YA BIG IDIOT', createdAt: ago(50), likes: 8930, likedByUser: false },
      { id: 'sc-o2', authorId: 'special-week', content: 'I have an extra emergency onigiri if you want it!', createdAt: ago(47), likes: 4410, likedByUser: false },
    ],
  }),
];

export function buildStarterStories(count = 4): StoryItem[] {
  return shuffle(STARTER_STORY_POOL).slice(0, count).map((fn) => fn());
}

