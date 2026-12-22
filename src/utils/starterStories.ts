import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import type { StoryComment, StoryItem, UmamusumeCharacter } from '../types/social';

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const GRADIENT_THEMES: Array<[string, string]> = [
  ['#1D4ED8', '#0F172A'],
  ['#BE185D', '#1F1024'],
  ['#0EA5E9', '#0C1A2B'],
  ['#7C3AED', '#130D24'],
  ['#059669', '#081C18'],
  ['#D97706', '#1C1409'],
  ['#DC2626', '#1E0C10'],
  ['#475569', '#0F172A'],
  ['#EC4899', '#241122'],
  ['#0F766E', '#0B1B1D'],
];

interface StoryTemplate {
  headline: (c: UmamusumeCharacter) => string;
  caption: (c: UmamusumeCharacter) => string;
  thought: (c: UmamusumeCharacter) => string;
  reply: (c: UmamusumeCharacter, friend: UmamusumeCharacter) => string;
  npc: (c: UmamusumeCharacter) => string;
}

const TEXT_STORY_TEMPLATES: StoryTemplate[] = [
  {
    headline: (c) => `morning air hits different at ${c.dorm || 'tracen'}`,
    caption: (c) => `Woke up early for warmups and somehow the courtyard is still dead quiet. ${c.dorm || 'Campus'} mornings really clear the head.`,
    thought: (c) => `Gonna pace myself cleanly today—no rushing the first bend during ${c.era || 'campus'} drills.`,
    reply: (_c, f) => `wait you're actually awake before 7am?? respect @${_c.handle}`,
    npc: () => 'tracen morning aesthetic unmatched fr',
  },
  {
    headline: () => 'who stole the last drink from the vending machine',
    caption: () => 'Walked all the way down two flights of stairs for warm barley tea and it flashed SOLD OUT right in my face.',
    thought: () => 'Next time I am buying two cans after practice before the dorm gremlins clean it out.',
    reply: () => 'definitely not me (do not check my desk drawer)',
    npc: () => 'the real Tracen rivalry is over the 3rd floor vending machine',
  },
  {
    headline: () => 'post-cooldown craving just won',
    caption: () => 'Told myself I was going straight back to the dorm after stretching... ended up staring at the bakery window anyway.',
    thought: () => 'One small treat definitely counts as recovery fuel. Probably.',
    reply: () => 'save me a slice or bring one back to the dorm!!',
    npc: () => 'earned it tbh those track intervals look brutal',
  },
  {
    headline: () => 'late study notes vs my eyelids',
    caption: () => 'Three highlighters deep and my handwriting has officially turned into abstract art. Send snacks or motivation.',
    thought: () => 'Just finish the last two pages so tomorrow stays stress-free.',
    reply: () => 'same honestly, wanna trade notes before first period?',
    npc: () => 'no way even top trainees get wrecked by midterms',
  },
  {
    headline: (c) => `${c.dorm || 'dorm'} lounge chaos update`,
    caption: () => 'Someone started an unplanned karaoke debate in the common room and now half the floor refuses to go back to sleep.',
    thought: () => 'I should probably tell them to turn it down... right after this song finishes.',
    reply: () => 'come down here instead of subtweeting us lol',
    npc: () => 'wish I could hear what song started this',
  },
  {
    headline: () => 'sunset track lights never get old',
    caption: () => 'Caught the last stretch of golden hour by the outer rail. Good reminder of why I love running here.',
    thought: () => 'My stride felt lighter today than last week. Gotta remember that rhythm.',
    reply: () => 'pretty shot! saving this energy for tomorrow’s session',
    npc: () => 'main character lighting right there',
  },
  {
    headline: () => 'trying a new playlist for sprints',
    caption: () => 'Swapped out my usual warmup songs and shaved a bit off my rhythm feels. Drop recommendations below!',
    thought: () => 'If the tempo matches the final corner kick, drills fly by way faster.',
    reply: () => 'send the link!! I need something faster than lo-fi',
    npc: () => 'drop the Spotify link pls',
  },
  {
    headline: () => 'weather report lied to me again',
    caption: () => 'App promised clear skies all afternoon and now I am debating whether to sprint back to the dorm through the breeze.',
    thought: () => 'At least I remembered a light jacket this time.',
    reply: () => 'run faster and you’ll beat the clouds easy',
    npc: () => 'classic Tokyo forecast moment',
  },
  {
    headline: () => 'small win for today',
    caption: () => 'Finally nailed that tricky turn timing without drifting wide. Quietly celebrating before tomorrow raises the bar again.',
    thought: () => 'Little improvements stack up faster than people think.',
    reply: () => 'saw that lap earlier—seriously clean form!',
    npc: () => 'love seeing the grind pay off',
  },
  {
    headline: () => 'someone left a mystery snack on my desk',
    caption: () => 'No sticky note, no name, just a neatly wrapped biscuit waiting after homeroom. Who is the campus ninja?',
    thought: () => 'Checking if my roommate is smiling suspiciously the second I walk back.',
    reply: () => 'eat it before it gets stolen lol you know how this dorm is',
    npc: () => 'secret admirer arc at Tracen??',
  },
];

const NPC_COMMENTERS = [
  { name: 'hana', handle: 'hana_trackside', avatarColor: '#6D28D9' },
  { name: 'sora', handle: 'sora_notes', avatarColor: '#0F766E' },
  { name: 'kaito', handle: 'kaito_fuchu', avatarColor: '#047857' },
  { name: 'yumi', handle: 'yumi_dormtea', avatarColor: '#BE185D' },
  { name: 'ren', handle: 'ren_paddock', avatarColor: '#D97706' },
  { name: 'maya', handle: 'maya_splits', avatarColor: '#1D4ED8' },
  { name: 'daiki', handle: 'daiki_turf', avatarColor: '#0369A1' },
];

/**
 * Generates 4–5 fresh randomized Day-1 starter Stories from different Umas across
 * the full 175-character roster on every new timeline or Reset Timeline!
 * Mixes gradient text stories and image-eligible stories.
 */
export function buildRandomizedStarterStories(count = 5): StoryItem[] {
  const safeCount = Math.max(4, Math.min(6, count));
  const pool = shuffle(UMAMUSUME_CHARACTERS.filter((c) => c.id && c.name));
  const picked = pool.slice(0, safeCount);
  const templates = shuffle(TEXT_STORY_TEMPLATES);
  const gradients = shuffle(GRADIENT_THEMES);

  return picked.map((author, idx) => {
    const tpl = templates[idx % templates.length];
    const [gradientFrom, gradientTo] = gradients[idx % gradients.length];
    const minutesAgo = 14 + idx * 11 + Math.floor(Math.random() * 8);

    // Prefer a real close friend for the first comment when available
    const friendCandidate =
      (author.closeFriends || [])
        .map((fid) => CHARACTER_BY_ID[fid])
        .find((c): c is UmamusumeCharacter => Boolean(c) && c.id !== author.id) ||
      pool[(safeCount + idx) % pool.length];

    const npc = NPC_COMMENTERS[(idx + Math.floor(Math.random() * NPC_COMMENTERS.length)) % NPC_COMMENTERS.length];

    const starPower = Math.pow(Math.max(40_000, friendCandidate?.baseFollowers ?? 250_000) / 1_000_000, 0.72);
    const friendLikes = Math.max(120, Math.round(starPower * 2_200 * (0.85 + Math.random() * 0.35)));
    const npcLikes = Math.max(12, Math.min(180, Math.round(22 + Math.random() * 110)));

    const comments: StoryComment[] = [];
    if (friendCandidate) {
      comments.push({
        id: `sc-seed-${idx}-f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        authorId: friendCandidate.id,
        content: tpl.reply(author, friendCandidate),
        createdAt: ago(Math.max(2, minutesAgo - 4)),
        likes: friendLikes,
        likedByUser: false,
      });
    }
    comments.push({
      id: `sc-seed-${idx}-n-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: 'npc',
      npcAuthor: npc,
      content: tpl.npc(author),
      createdAt: ago(Math.max(1, minutesAgo - 7)),
      likes: npcLikes,
      likedByUser: false,
    });

    // Mix image-ready stories (~65%) and pure gradient text stories (~35%)
    const wantsImage = idx < 3 || Math.random() < 0.45;

    return {
      id: `story-seed-${author.id}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      authorId: author.id,
      headline: tpl.headline(author),
      caption: tpl.caption(author),
      thoughtText: tpl.thought(author),
      gradientFrom,
      gradientTo,
      createdAt: ago(minutesAgo),
      dayPosted: 1,
      seenByUser: false,
      likedByUser: false,
      totalComments: comments.length + Math.floor(Math.random() * 5) + 1,
      comments,
      // Flag gradient-only stories cleanly by leaving imageUrl undefined when !wantsImage
      // (App.tsx checks needsImage lookup via story metadata below)
      ...(wantsImage ? {} : { imageCredit: '__TEXT_ONLY__' }),
    };
  });
}
