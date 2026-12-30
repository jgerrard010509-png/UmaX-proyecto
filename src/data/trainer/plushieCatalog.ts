/**
 * Complete Alphabetically Ordered (A–Z) Umamusume Character Plushie Catalog.
 *
 * Replaces all generic main Crane Game prizes ("Pocket Carrot Mascot",
 * "Ribboned Mini Runner", "Tracen Horseshoe Mini", "Starry Night Cushion",
 * "Golden Cleat Plush", "Giant Carrot Cushion", "Giant Three Goddesses Plush").
 *
 * Covers ALL 146 recruitable Umamusume in UMAMUSUME_CHARACTERS with:
 *   - Ordinary Plushie (`<Name> Plushie`)
 *   - Rare Giant Plushie (`Giant <Name> Plushie`)
 *   - Multiple unique, non-repeating own-character plushie reaction lines
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { isRecruitableUma } from './traineeProfiles.js';
import type { ItemRarity } from '../../types/social.js';

export interface CharacterPlushieEntry {
  id: string;
  charId: string;
  name: string;
  size: 'ordinary' | 'giant';
  rarity: ItemRarity;
  weight: number;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
  description: string;
}

export interface OwnPlushieReactionLine {
  id: string;
  text: string;
}

const HANDCRAFTED_OWN_PLUSHIE_REACTIONS: Record<string, string[]> = {
  'aston-machan': [
    'M-Machan… as a plushie? Please keep me somewhere you will never forget to look.',
    'Oh! You actually grabbed the Machan one! That means I am officially part of your desk display now.',
    'I stitched a little smile onto my heart just seeing you pick me up. Let us keep making unforgettable memories!',
  ],
  'daiwa-scarlet': [
    'H-hey, don’t stare at it like that! Of course the number-one plushie belongs in the front row!',
    'You really went out of your way to grab mine? …F-fine, thank you. I’ll display it right beside my trophies!',
    'Wait, is that a giant Scarlet?! Okay, that is ridiculously well made. You actually have decent taste, Trainer!',
  ],
  'gentildonna': [
    'A miniature likeness of me? Hmph… acceptable craftsmanship. You may leave it in my trophy lounge.',
    'Going through a claw machine merely to claim my plushie shows amusing persistence. Very well — I appreciate the gesture.',
    'Its posture is slightly softer than mine, though charming in its own right. Thank you, Trainer.',
  ],
  'gold-ship': [
    'WHOA! Mini-Golshi acquired! Quick, build a tiny cardboard throne before she takes over the dorm!',
    'A plushie of pure chaos?! Put it next to your alarm clock so you wake up feeling mildly threatened!',
    'You actually rescued my fluffy clone from the claw prison! That buys you at least one day without dropkicks. Maybe.',
  ],
  'grass-wonder': [
    'Oh my, what a serene little likeness. Thank you warmly, Trainer — I shall treasure it beside my teacup.',
    'To think you worked so patiently at the claw machine for me… your kindness truly warms my heart.',
    'Such delicate stitching on the ribbon. I will keep it safely by my windowsill.',
  ],
  'ikuno-dictus': [
    'A plushie representation of me… statistically neat and unexpectedly endearing. Thank you, Trainer.',
    'I appreciate the precision it took to guide the claw cleanly. I will log this keepsake on my study shelf.',
    'Even its glasses are aligned symmetrically. Very thoughtful indeed.',
  ],
  'manhattan-cafe': [
    '…Oh. You caught… me? It feels quieter than I expected. I’ll keep it beside my coffee tin.',
    'The shadow behind it looks surprisingly cozy… thank you, Trainer. I don’t mind having this one close.',
    'I’m not sure what to say when a tiny version of myself stares back… but I’m genuinely glad it was you who won it.',
  ],
  'mejiro-bright': [
    'Oh my… how softly round and peaceful she looks. Thank you so dearly, Trainer — I will cherish her!',
    'Even in plushie form she looks ready for an unhurried afternoon nap. What a lovely surprise.',
    'I shall tuck her right beside my favorite cushion so we can rest gently together.',
  ],
  'rice-shower': [
    'R-Rice…? You really won a Rice plushie for Rice…? T-thank you… I’ll hug it super tight tonight!',
    'Ehehe… she’s wearing Rice’s little blue rose! Knowing you tried so hard for me makes my heart so warm…',
    'I used to think nobody would pick mine out of the machine… thank you for proving Rice wrong, Trainer!',
  ],
  'rulership': [
    'Hmph. A miniature portrait of authority? Not bad — the coat trim is reasonably faithful. I shall accept it.',
    'So you spent a round chasing my likeness rather than an easier target? Bold judgment, Trainer. I approve.',
    'I suppose even a sovereign needs a quiet mascot on the desk. Thank you — keep up that resolve.',
  ],
  'special-week': [
    'Eek! That’s really me?! Trainer, look at how cute the ribbon is! Thank you so, so much!',
    'I’m gonna show this to Suzuka and Mom right away! Having my own plushie makes me feel like a real star!',
    'Yayyy! Every time I squeeze it before a race, I’ll remember you cheered me on!',
  ],
  'tokai-teio': [
    'Hehe, nice catch, Trainer! Mini-Teio looks ready to break into the Teio Step right in your hands!',
    'Of course my plushie is the cutest prize in the whole arcade! Thanks a million — let’s keep winning!',
    'Whoa, a genuine collector’s item! Just wait till I autograph its little cape!',
  ],
  'vodka': [
    'Whoa, wait, seriously? You grabbed mine? …Don’t make it weird, I’m only keeping it ’cause the pose looks cool!',
    'Psh, it’s kinda tiny, right? Still… thanks, Trainer. I’ll stash it somewhere Scarlet can’t tease me about.',
    'Okay, I admit it — knowing you actually aimed for my plushie feels pretty awesome.',
  ],
};

function hashText(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const ORDINARY_PLUSHIE_ENTRIES: CharacterPlushieEntry[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const h = hashText(c.id);
    const rarity: ItemRarity = h % 11 === 0 ? 'super-rare' : h % 4 === 0 ? 'rare' : 'uncommon';
    return {
      id: `plushie-${c.id}`,
      charId: c.id,
      name: `${c.name} Plushie`,
      size: 'ordinary' as const,
      rarity,
      weight: rarity === 'super-rare' ? 6 : rarity === 'rare' ? 10 : 14,
      moodStep: 1,
      skillPointsDelta: rarity === 'super-rare' ? 18 : rarity === 'rare' ? 14 : 10,
      bondDelta: rarity === 'super-rare' ? 1.3 : 0.9,
      description: `Compact arcade claw-machine plushie styled after ${c.name}. Gift it to her for an extra special reaction!`,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const GIANT_PLUSHIE_ENTRIES: CharacterPlushieEntry[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const h = hashText(`giant:${c.id}`);
    const rarity: ItemRarity = h % 9 === 0 ? 'legendary' : h % 3 === 0 ? 'epic' : 'super-rare';
    return {
      id: `giant-plushie-${c.id}`,
      charId: c.id,
      name: `Giant ${c.name} Plushie`,
      size: 'giant' as const,
      rarity,
      weight: rarity === 'legendary' ? 2 : rarity === 'epic' ? 3 : 4,
      moodStep: 2,
      skillPointsDelta: rarity === 'legendary' ? 34 : rarity === 'epic' ? 28 : 22,
      bondDelta: rarity === 'legendary' ? 2.4 : 1.9,
      description: `Oversized display-grade claw machine prize modeled after ${c.name}. Rare showcase keepsake!`,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

/**
 * Strictly A–Z complete plushie catalog covering ALL 146 recruitable Umamusume
 * (ordinary + rare giant variants = 292 total collectible plushies).
 */
export const CHARACTER_PLUSHIE_CATALOG: CharacterPlushieEntry[] = [
  ...ORDINARY_PLUSHIE_ENTRIES,
  ...GIANT_PLUSHIE_ENTRIES,
].sort((a, b) => a.name.localeCompare(b.name));

export const ORDINARY_CHARACTER_PLUSHIES = ORDINARY_PLUSHIE_ENTRIES;
export const GIANT_CHARACTER_PLUSHIES = GIANT_PLUSHIE_ENTRIES;

export const PLUSHIE_BY_ID: Record<string, CharacterPlushieEntry> = Object.fromEntries(
  CHARACTER_PLUSHIE_CATALOG.map((p) => [p.id, p])
);

export const ORDINARY_PLUSHIE_BY_CHAR_ID: Record<string, CharacterPlushieEntry> = Object.fromEntries(
  ORDINARY_PLUSHIE_ENTRIES.map((p) => [p.charId, p])
);

export const GIANT_PLUSHIE_BY_CHAR_ID: Record<string, CharacterPlushieEntry> = Object.fromEntries(
  GIANT_PLUSHIE_ENTRIES.map((p) => [p.charId, p])
);

export function getOwnPlushieReactionLines(charId: string, charName: string): OwnPlushieReactionLine[] {
  const custom = HANDCRAFTED_OWN_PLUSHIE_REACTIONS[charId];
  if (custom && custom.length > 0) {
    return custom.map((text, idx) => ({ id: `${charId}-own-${idx + 1}`, text }));
  }
  const c = UMAMUSUME_CHARACTERS.find((x) => x.id === charId);
  const styleHint = c?.runningStyle ? `my ${c.runningStyle.toLowerCase()} stride` : 'my racing spirit';
  return [
    {
      id: `${charId}-own-1`,
      text: `Wait… you actually aimed for the ${charName} plushie?! Thank you, Trainer — I’ll keep it somewhere special!`,
    },
    {
      id: `${charId}-own-2`,
      text: `They really captured ${styleHint} in miniature form! Seeing you win this for me means a lot.`,
    },
    {
      id: `${charId}-own-3`,
      text: `That took real patience at the claw machine… thank you for bringing my plushie home, Trainer.`,
    },
  ];
}

/**
 * Picks a unique own-character plushie reaction that hasn't been shown yet
 * (cycles gracefully only after all unique lines have been experienced).
 */
export function pickNonRepeatingOwnPlushieReaction(
  charId: string,
  charName: string,
  seenIds: string[] = []
): OwnPlushieReactionLine {
  const lines = getOwnPlushieReactionLines(charId, charName);
  const unseen = lines.filter((l) => !seenIds.includes(l.id));
  if (unseen.length > 0) {
    return unseen[0];
  }
  // All seen — cycle by count modulo length so the oldest line returns cleanly
  return lines[seenIds.length % lines.length];
}
