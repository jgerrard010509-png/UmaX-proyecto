import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import { MEDIA_ACCOUNTS, type MediaAccountDef } from '../data/mediaAccounts';
import type { PostItem, ReplyItem, UmamusumeCharacter } from '../types/social';

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function scaleLikesByFollowers(baseFollowers: number | undefined, minRatio: number, maxRatio: number): number {
  const safe = Math.max(45_000, baseFollowers ?? 280_000);
  return Math.max(120, Math.round(safe * randRange(minRatio, maxRatio)));
}

function pickFriendOrPeer(author: UmamusumeCharacter, excludeIds: Set<string>): UmamusumeCharacter {
  const close = (author.closeFriends || [])
    .map((id) => CHARACTER_BY_ID[id])
    .filter((c): c is UmamusumeCharacter => Boolean(c) && !excludeIds.has(c.id));
  if (close.length > 0) {
    return close[Math.floor(Math.random() * close.length)];
  }
  const sameDorm = UMAMUSUME_CHARACTERS.filter(
    (c) => c.dorm === author.dorm && !excludeIds.has(c.id)
  );
  const pool = sameDorm.length > 0 ? sameDorm : UMAMUSUME_CHARACTERS.filter((c) => !excludeIds.has(c.id));
  return pool[Math.floor(Math.random() * pool.length)];
}

const NPC_FANS = [
  { name: 'kenji_turf', handle: 'fuchu_turf_fan', avatarColor: '#0369A1' },
  { name: 'hana', handle: 'hana_trackside', avatarColor: '#BE123C' },
  { name: 'sora_bio', handle: 'sora_notes', avatarColor: '#0F766E' },
  { name: 'yumi', handle: 'yumi_dormtea', avatarColor: '#7C3AED' },
  { name: 'kaito', handle: 'kaito_fuchu', avatarColor: '#047857' },
  { name: 'ren', handle: 'ren_paddock', avatarColor: '#D97706' },
  { name: 'maya', handle: 'maya_splits', avatarColor: '#1D4ED8' },
  { name: 'devon | TurfPod', handle: 'devon_g1picks', avatarColor: '#4F46E5' },
  { name: 'daiki', handle: 'daiki_runs', avatarColor: '#166534' },
  { name: 'mika', handle: 'mika_carrotbun', avatarColor: '#DB2777' },
  { name: 'toma', handle: 'toma_beats', avatarColor: '#B45309' },
  { name: 'naomi', handle: 'naomi_tracen', avatarColor: '#6D28D9' },
];

interface UmaPostTemplate {
  hashtag: string;
  content: (a: UmamusumeCharacter, peer: UmamusumeCharacter) => string;
  peerReply: (a: UmamusumeCharacter, peer: UmamusumeCharacter) => string;
  secondReply: (a: UmamusumeCharacter, peer: UmamusumeCharacter) => string;
  npcReply: (a: UmamusumeCharacter) => string;
}

const UMA_POST_TEMPLATES: UmaPostTemplate[] = [
  {
    hashtag: 'MorningSplits',
    content: (a) =>
      `Stepped onto the ${a.dorm === 'Miho Dorm' ? 'inner' : 'outer'} track right at sunrise and the turf actually felt crisp today. Calling it now—${a.runningStyle.toLowerCase()} pace feels dialed in.`,
    peerReply: (a, p) => `wait @${a.handle} you were out before the sprinklers even shut off?? okay I’m clocking in too`,
    secondReply: () => `Love seeing everyone locking in early this week. Save some leg power for afternoon drills!`,
    npcReply: (a) => `${a.name} hitting crisp morning splits before 8am is serious energy`,
  },
  {
    hashtag: 'TracenCafeteria',
    content: () =>
      `Important morning question: did someone clear out the honey carrot buns before second period or did the lunch crew halve the batch again??`,
    peerReply: () => `do NOT look at me, I only grabbed two (okay maybe three for after cooldown)`,
    secondReply: () => `If you sprint past the library shortcut at 11:50 they usually restock the corner tray.`,
    npcReply: () => `the cafeteria economy at Tracen survives purely on rumors and speed`,
  },
  {
    hashtag: 'DormLife',
    content: (a, p) =>
      `Whoever reorganized the ${a.dorm} lounge remote basket by "vibe" instead of size—I just want to talk. Blink twice if it was @${p.handle}.`,
    peerReply: () => `in my defense it looked way cleaner last night before everyone came back from practice`,
    secondReply: () => `Please tell me the AC remote isn't buried under someone's gym bag again.`,
    npcReply: (a) => `${a.dorm} stays undefeated as the funniest reality show on campus`,
  },
  {
    hashtag: 'TwilightTrack',
    content: (a) =>
      `Stayed late past the regular bell to work on my final turn timing. Stadium lights off a cold breeze hit completely different when the stands are empty.`,
    peerReply: (a) => `respect @${a.handle}, just don't skip dinner again or I'm dragging you to the cafe`,
    secondReply: () => `Those quiet twilight laps are always the ones that make race day click.`,
    npcReply: (a) => `main character energy from ${a.name} tonight ngl`,
  },
  {
    hashtag: 'StudyStruggle',
    content: () =>
      `Looked away from my history notebook for five minutes and suddenly I'm comparing track split charts to textbook dates. Send iced coffee immediately.`,
    peerReply: () => `bring it to the common room after dinner, we can suffer through chapter four together`,
    secondReply: () => `Why do midterms always drop right before scrimmage week??`,
    npcReply: () => `relatable queen behavior honestly`,
  },
  {
    hashtag: 'PlaylistSwap',
    content: () =>
      `Refreshed my warmup playlist this morning and accidentally cut two seconds off my jog just trying to match the beat. Drop one track you never skip.`,
    peerReply: () => `sending you the fast one from rehearsal—promise it won't make you sprint the cooldown lap`,
    secondReply: () => `Honestly anything with a heavy bassline before hitting the gate clears my head fast.`,
    npcReply: () => `need the official Tracen warmup playlist link asap`,
  },
  {
    hashtag: 'WeekendScrimmage',
    content: (a, p) =>
      `Heard the weekend trial course is staying firm all day. Looking at you @${p.handle}—no holding back on the final straight this time.`,
    peerReply: (a) => `wouldn't dream of it @${a.handle}. Just make sure you keep up past the 400m sign.`,
    secondReply: () => `Okay now I definitely need a front-row fence spot for this one.`,
    npcReply: (a) => `oh they're already talking smack before the gate sheet is even posted`,
  },
  {
    hashtag: 'BakeryRun',
    content: () =>
      `Walked past the little bakery by Fuchu Station intending to buy water. Walked out holding warm melon bread and zero regrets.`,
    peerReply: () => `WAIT did they still have the strawberry cream one in the window?!`,
    secondReply: () => `Calling it recovery carbs makes it legally free of guilt.`,
    npcReply: () => `the Fuchu bakery undefeated streak continues`,
  },
  {
    hashtag: 'WeatherCheck',
    content: () =>
      `Forecast promised clear skies until sunset and now a suspicious grey cloud is camping right over the main turf. Testing my sprint speed back inside I guess.`,
    peerReply: () => `grabbed two umbrellas from the rack just in case—meet by the side entrance`,
    secondReply: () => `Honestly a light drizzle cools down the stretches nicely as long as the lane stays safe.`,
    npcReply: () => `Tokyo weather apps just roll dice every morning`,
  },
  {
    hashtag: 'SmallWins',
    content: () =>
      `Finally fixed that annoying hitch coming out of the corner bend. Probably not flashy enough for headlines, but my calves definitely noticed the difference.`,
    peerReply: () => `noticed it from the railing earlier! Smooth as anything today.`,
    secondReply: () => `Those quiet fixes stack up huge when G1 season rolls in.`,
    npcReply: (a) => `love watching ${a.name} dial in the details like this`,
  },
  {
    hashtag: 'LateNightSnack',
    content: () =>
      `Is eating a second bowl of rice at 9:30 PM "athlete fueling" or "poor impulse control"? Asking for a very hungry friend standing right in my mirror.`,
    peerReply: () => `after today's hill intervals? 100% certified fueling, add an egg.`,
    secondReply: () => `Leave the rice cooker on warm for another ten minutes please.`,
    npcReply: () => `if you ran 12km today you legally earned three bowls`,
  },
  {
    hashtag: 'CurfewWatch',
    content: (a) =>
      `Just saw a shadow dash past the ${a.dorm} vending machines carrying three milk cartons and zero stealth. Campus life never sleeps.`,
    peerReply: () => `if nobody reports it before lights-out it technically never happened`,
    secondReply: () => `Honestly I respect the cardio commitment this close to curfew.`,
    npcReply: () => `who is running late-night dairy operations at Tracen lmao`,
  },
  {
    hashtag: 'GearTalk',
    content: () =>
      `Swapped into a fresh pair of training cleats today and suddenly gravity feels 20% friendlier. Why do I always wait until the old ones are begging for mercy?`,
    peerReply: () => `new cleats feel amazing right up until the first blister on day two—tape up!`,
    secondReply: () => `Always keep a backup pair broken in before trial month.`,
    npcReply: () => `fresh gear day hits different`,
  },
  {
    hashtag: 'SunnyCourtyard',
    content: () =>
      `Took ten quiet minutes on the courtyard bench between classes. Sun was warm, wind smelled like fresh cut turf, and for once nobody yelled about deadlines.`,
    peerReply: () => `save me a spot next break, my notes are melting my brain`,
    secondReply: () => `Best recharge spot on campus when you actually catch it empty.`,
    npcReply: (a) => `wholesome ${a.name} timeline check-in`,
  },
];

interface MediaTemplate {
  categories: Array<MediaAccountDef['mediaCategory']>;
  hashtags: string[];
  buildText: (u1: UmamusumeCharacter, u2: UmamusumeCharacter) => string;
  reply1: (u1: UmamusumeCharacter, u2: UmamusumeCharacter) => string;
  reply2: (u1: UmamusumeCharacter, u2: UmamusumeCharacter) => string;
  npcReply: (u1: UmamusumeCharacter, u2: UmamusumeCharacter) => string;
}

const MEDIA_TEMPLATES: MediaTemplate[] = [
  {
    categories: ['sports'],
    hashtags: ['TwinkleSeries', 'MorningSplits'],
    buildText: (u1, u2) =>
      `BREAKING: Early radar guns at Tracen just lit up. @${u1.handle} clocked a blistering closing split on the main turf, while @${u2.handle} matched the rhythm stride for stride on the outer lane. Scrimmage watch is ON.`,
    reply1: (_u1, u2) => `Just building rhythm step by step. Always respect a sharp morning run from @${u2.handle}.`,
    reply2: (u1) => `Didn't realize the cameras were already up—see you on the straightaway, @${u1.handle}.`,
    npcReply: (u1, u2) => `${u1.name} vs ${u2.name} on firm winter turf would feed generations`,
  },
  {
    categories: ['sports'],
    hashtags: ['TurfReport', 'PaddockWatch'],
    buildText: (u1, u2) =>
      `PADDOCK BULLETIN: Cool air and firm footing favored bold closers today. Analysts are tracking @${u1.handle} and @${u2.handle} closely after back-to-back clean gate exits and smooth final-bend acceleration.`,
    reply1: () => `Gate exits felt lighter than last week. Plenty of work left before race day.`,
    reply2: () => `Good turf brings out sharper times from everyone. Bring it on.`,
    npcReply: () => `this weekend's trial card is genuinely stacked`,
  },
  {
    categories: ['sports'],
    hashtags: ['SplitWatch', 'TracenTrack'],
    buildText: (u1, u2) =>
      `DATA DROP: Both @${u1.handle} (${u1.runningStyle}) and @${u2.handle} (${u2.runningStyle}) shaved serious fractions off their final 600m compared to last week’s log. Form charts are pointing straight up.`,
    reply1: () => `My calves definitely believe those numbers right now.`,
    reply2: () => `Still plenty of room to sharpen the final kick before Sunday.`,
    npcReply: (u1) => `${u1.name}'s progression curve this month has been unreal`,
  },
  {
    categories: ['gossip'],
    hashtags: ['TracenTea', 'DormWatch'],
    buildText: (u1, u2) =>
      `SPOTTED near the Fuchu Station cafe after evening practice: @${u1.handle} and @${u2.handle} splitting the giant seasonal parfait table while pretending not to notice the crowd. Friendly truce or pre-race mind games?`,
    reply1: (_u1, u2) => `We literally just walked in at the same time—and @${u2.handle} wouldn't stop eyeing the dessert menu!`,
    reply2: () => `No comment on the parfait. Excellent whipped cream though.`,
    npcReply: () => `Tracen Tea never misses a single cafeteria plotline`,
  },
  {
    categories: ['gossip'],
    hashtags: ['SpottedFuchu', 'CampusRumor'],
    buildText: (u1, u2) =>
      `ANONYMOUS TIP: Two voices were heard arguing over the last carton of milk tea by the courtyard vending machines—sources swear it was @${u1.handle} and @${u2.handle}. Resolution ended in rock-paper-scissors.`,
    reply1: (_u1, u2) => `For the record I WON fair and square. @${u2.handle} owes me a rematch tomorrow.`,
    reply2: () => `Best two out of three doesn't count if you stall for five seconds!`,
    npcReply: () => `high-stakes rivalry settling down to RPS is peak academy life`,
  },
  {
    categories: ['gossip'],
    hashtags: ['TracenTea', 'AfterCurfew'],
    buildText: (u1, u2) =>
      `RUMOR CHECK: Someone caught @${u1.handle} laughing hard enough in the hallway to echo across the floor while trading notes with @${u2.handle}. Dorm monitors reportedly gave them one quiet warning.`,
    reply1: () => `Okay in our defense those doodles in the margin were actually hilarious.`,
    reply2: () => `We kept it to a whisper after that! Mostly.`,
    npcReply: () => `wholesome dorm tea hits way better than drama tbh`,
  },
  {
    categories: ['lore'],
    hashtags: ['URA_Official', 'TracenAcademy'],
    buildText: (u1, u2) =>
      `OFFICIAL NOTICE: Main turf course conditions are rated FIRM ahead of this week’s Twinkle Series timed trials. Featured morning blocks include @${u1.handle} and @${u2.handle}. Track lights remain open until 21:00 JST.`,
    reply1: () => `Noted—ready for a clean trial run tomorrow morning.`,
    reply2: () => `Firm track feels great. Let's make it a crisp session!`,
    npcReply: () => `firm turf + clear skies = fast splits guaranteed`,
  },
  {
    categories: ['lore'],
    hashtags: ['TracenAcademy', 'StudentBulletin'],
    buildText: (u1, u2) =>
      `CAMPUS BULLETIN: The Academy Library and cafeteria annex will stay open an extra hour during trial prep week. Reminder to @${u1.handle}, @${u2.handle}, and all trainees: log evening cooldowns before curfew.`,
    reply1: () => `Extra cafeteria hour is the best news I've read all week.`,
    reply2: () => `Co-signing this! No skipping stretches after late laps.`,
    npcReply: () => `Student Council actually blessing us with late snack hours`,
  },
];

function buildRepliesForUmaPost(
  author: UmamusumeCharacter,
  peer: UmamusumeCharacter,
  thirdUma: UmamusumeCharacter,
  tpl: UmaPostTemplate,
  postAgeMin: number
): ReplyItem[] {
  const npc = NPC_FANS[Math.floor(Math.random() * NPC_FANS.length)];
  const ts = Date.now();
  return [
    {
      id: `r-d1-${author.id}-p-${ts}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: peer.id,
      content: tpl.peerReply(author, peer),
      createdAt: ago(Math.max(1, postAgeMin - 1.5)),
      likes: scaleLikesByFollowers(peer.baseFollowers, 0.015, 0.055),
      likedByUser: false,
    },
    {
      id: `r-d1-${author.id}-t-${ts}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: thirdUma.id,
      content: tpl.secondReply(author, peer),
      createdAt: ago(Math.max(1, postAgeMin - 3)),
      likes: scaleLikesByFollowers(thirdUma.baseFollowers, 0.012, 0.042),
      likedByUser: false,
    },
    {
      id: `r-d1-${author.id}-n-${ts}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: 'npc',
      npcAuthor: npc,
      content: tpl.npcReply(author),
      createdAt: ago(Math.max(0.5, postAgeMin - 4.2)),
      likes: Math.round(randRange(180, 3200)),
      likedByUser: false,
    },
  ];
}

export function buildRandomizedDayOnePosts(): PostItem[] {
  const allChars = shuffle(UMAMUSUME_CHARACTERS.filter((c) => c.id && c.name && c.handle));
  const usedAuthors = new Set<string>();
  const umaPosts: PostItem[] = [];
  const umaTemplates = shuffle(UMA_POST_TEMPLATES);

  // Pick 4 completely random distinct Umas from the full 175-character roster
  for (let i = 0; i < 4; i++) {
    const author = allChars.find((c) => !usedAuthors.has(c.id));
    if (!author) break;
    usedAuthors.add(author.id);

    const peer = pickFriendOrPeer(author, new Set([author.id]));
    const thirdUma = pickFriendOrPeer(peer, new Set([author.id, peer.id]));
    const tpl = umaTemplates[i % umaTemplates.length];
    const ageMin = 6 + i * 9 + Math.floor(Math.random() * 8);
    const likes = scaleLikesByFollowers(author.baseFollowers, 0.045, 0.14);
    const reposts = Math.max(40, Math.round(likes * randRange(0.08, 0.22)));
    const replies = buildRepliesForUmaPost(author, peer, thirdUma, tpl, ageMin);

    umaPosts.push({
      id: `post-d1-${author.id}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: author.id,
      content: tpl.content(author, peer),
      createdAt: ago(ageMin),
      dayPosted: 1,
      likes,
      reposts,
      views: Math.round(likes * randRange(4.2, 7.8)),
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: [tpl.hashtag],
      totalReplies: replies.length + Math.floor(Math.random() * 14) + 3,
      replies,
    });
  }

  // Pick 2 distinct random media accounts (Sports / Gossip / Official) tagging random Umas with canonical @handles
  const mediaAccounts = shuffle(MEDIA_ACCOUNTS).slice(0, 2);
  const mediaPosts: PostItem[] = mediaAccounts.map((account, idx) => {
    const matchingTemplates = MEDIA_TEMPLATES.filter((t) =>
      t.categories.includes(account.mediaCategory)
    );
    const tpl =
      matchingTemplates[Math.floor(Math.random() * matchingTemplates.length)] ||
      MEDIA_TEMPLATES[0];

    const u1 = allChars.find((c) => !usedAuthors.has(c.id)) || allChars[idx * 2];
    usedAuthors.add(u1.id);
    const u2 = pickFriendOrPeer(u1, new Set([u1.id]));
    usedAuthors.add(u2.id);

    const npc = NPC_FANS[(idx * 3 + Math.floor(Math.random() * NPC_FANS.length)) % NPC_FANS.length];
    const ageMin = 10 + idx * 18 + Math.floor(Math.random() * 10);
    const likes = Math.round(randRange(28_000, 195_000));
    const reposts = Math.round(likes * randRange(0.14, 0.28));
    const ts = Date.now();

    const replies: ReplyItem[] = [
      {
        id: `r-md1-${account.id}-${u1.id}-${ts}-${idx}`,
        authorId: u1.id,
        content: tpl.reply1(u1, u2),
        createdAt: ago(Math.max(2, ageMin - 2)),
        likes: scaleLikesByFollowers(u1.baseFollowers, 0.02, 0.06),
        likedByUser: false,
      },
      {
        id: `r-md1-${account.id}-${u2.id}-${ts}-${idx}`,
        authorId: u2.id,
        content: tpl.reply2(u1, u2),
        createdAt: ago(Math.max(1.5, ageMin - 3.5)),
        likes: scaleLikesByFollowers(u2.baseFollowers, 0.018, 0.055),
        likedByUser: false,
      },
      {
        id: `r-md1-${account.id}-npc-${ts}-${idx}`,
        authorId: 'npc',
        npcAuthor: npc,
        content: tpl.npcReply(u1, u2),
        createdAt: ago(Math.max(1, ageMin - 5)),
        likes: Math.round(randRange(1200, 12500)),
        likedByUser: false,
      },
    ];

    return {
      id: `post-media-d1-${account.id}-${ts}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: 'npc',
      npcAuthor: account,
      content: tpl.buildText(u1, u2),
      createdAt: ago(ageMin),
      dayPosted: 1,
      likes,
      reposts,
      views: Math.round(likes * randRange(4.8, 8.5)),
      likedByUser: false,
      repostedByUser: false,
      bookmarkedByUser: false,
      hashtags: tpl.hashtags,
      totalReplies: replies.length + Math.floor(Math.random() * 180) + 12,
      replies,
    };
  });

  return shuffle([...umaPosts, ...mediaPosts]).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
