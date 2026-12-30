/**
 * Complete Alphabetically Ordered (A–Z) Character-Specific Training Dialogue Pools.
 *
 * Covers ALL 146 recruitable Umamusume across:
 *   - Energy ranges: 75–100 (energetic), 50–74 (normal), 25–49 (noticeable fatigue),
 *     1–24 (severe fatigue), 0 (exhausted / normal training unavailable)
 *   - Action reactions: success, failed, rest, injured, careerEnding, retired
 *   - Ambient tap lines (for harmless tap/click interaction — NEVER boosts Bond,
 *     NEVER modifies dimensions, NEVER creates DMs or Career Log entries)
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { CHARACTER_RELATIONSHIP_PROFILE_BY_ID } from '../relationships/characterRelationshipProfiles.js';
import { SPEECH_QUIRKS_BY_ID } from '../lorebooks/speechAndBondProfiles.js';
import { isRecruitableUma } from './traineeProfiles.js';

export type EnergyBand = 'energetic' | 'normal' | 'tired' | 'exhausted' | 'depleted';

export interface CharacterTrainingDialoguePool {
  charId: string;
  name: string;
  byEnergy: Record<EnergyBand, string[]>;
  ambientTap: string[];
  onSuccess: string[];
  onFailure: string[];
  onInjury: string[];
  onCareerEnding: string[];
  onRetired: string[];
}

const HANDCRAFTED_DIALOGUE: Record<string, Partial<CharacterTrainingDialoguePool>> = {
  'aston-machan': {
    byEnergy: {
      energetic: [
        'Machan is at 100%! Ready to sprint straight into everyone’s favorite memories!',
        'Camera check, lace check — let’s make today’s lap unforgettable, Trainer!',
      ],
      normal: [
        'Pace looks steady. Let’s keep logging good footage for our training diary.',
        'One clean rep at a time, right beside you.',
      ],
      tired: [
        'Mmm… Machan’s legs feel a bit fuzzy today. Maybe keep the splits lighter?',
        'Still smiling for the lens… though a tiny breather sounds really nice.',
      ],
      exhausted: [
        'Oh… my footing feels heavy. Please don’t let me disappear off the stopwatch…',
        'I really want to keep up, Trainer… I just need to sit on the bench for a minute.',
      ],
      depleted: [
        'Zero energy left… even Machan has to press pause and rest today.',
      ],
    },
    ambientTap: [
      'Remember to keep Machan in your top shelf of memories, okay?',
      'Beep! Just checking that you can still see me standing right here.',
      'Between you and me, racing feels twice as bright when you call my name.',
    ],
  },
  'daiwa-scarlet': {
    byEnergy: {
      energetic: [
        'I’m in peak condition! Point me at the hardest menu — #1 doesn’t settle for easy!',
        'Watch closely, Trainer! I’ll clear every split faster than Vodka ever could!',
      ],
      normal: [
        'Solid rhythm today. Keep those target times crisp!',
        'Good, nothing out of place. What’s our focus this session?',
      ],
      tired: [
        'Huh? Tired? I’m totally fine! …Okay, maybe just a little winded, NOT weak!',
        'Don’t drop my quota just because my breath is heavy — I can manage… probably.',
      ],
      exhausted: [
        'Tch… why are my legs wobbling? Don’t look at me like that, I just hate giving up!',
        'Fine… I won’t ruin my form by pushing blindly. Just… give me a moment, Trainer.',
      ],
      depleted: [
        'Ugh… even the #1 contender hits empty. Let’s rest so I come back unbeatable tomorrow.',
      ],
    },
    ambientTap: [
      'Quit tapping my shoulder unless you’ve got a better split time to show!',
      'Wait — did Vodka ask about my morning times?! Not that I care!',
      'If I stay sharp and you stay honest, nobody touches us at the wire.',
    ],
    onCareerEnding: [
      'No… don’t tell me that. I’m supposed to be #1! I didn’t finish beating everybody yet… Stay with me for a minute, Trainer. Please don’t walk away yet.',
    ],
  },
  'gentildonna': {
    byEnergy: {
      energetic: [
        'Absolute strength answers only to discipline. Prepare the heaviest drills.',
        'My stride is pristine today. Let us leave mediocrity behind.',
      ],
      normal: [
        'Acceptable pacing. Proceed with the next conditioning block.',
        'Order, posture, acceleration. Keep the standard immaculate.',
      ],
      tired: [
        'Do not mistake a brief heaviness for weakness. I remain entirely capable.',
        'Fatigue is merely an objection to be overruled — though I expect smart judgment from you.',
      ],
      exhausted: [
        '…My breath is sharper than I prefer. Still, do not coddle me carelessly.',
        'Very well. Even iron fractures if forged without cooling. Speak plainly, Trainer.',
      ],
      depleted: [
        'Today’s reserves are spent. Only a fool forces a sprint with zero fuel.',
      ],
    },
    ambientTap: [
      'If you have business, speak with conviction.',
      'Observe the weight room floor — that hairline crack was definitely here before I arrived.',
      'You have grown less timid around me. Good.',
    ],
    onCareerEnding: [
      '…Impossible. My body refused to yield on the track, yet the doctors insist otherwise. Do not offer me pity, Trainer. Stand beside me as an equal while I decide what throne comes next.',
    ],
  },
  'gold-ship': {
    byEnergy: {
      energetic: [
        'MAX POWER! Today we train speed, gravity defiance, and telepathic carrot slicing!',
        'Let’s sprint so hard we accidentally enter Tuesday early!',
      ],
      normal: [
        'Hmm, medium energy. Ideal for suspiciously creative laps.',
        'Got any fun drills, or should I invent one involving traffic cones?',
      ],
      tired: [
        'Oooooh boy, my knees are playing jazz music. Maybe dial back the boulder pulling?',
        'Need noodles… or nap… preferably noodles in a hammock.',
      ],
      exhausted: [
        'Trainer… tell the sun to stop being so loud… I’m running on 2% battery and pure spite…',
        'Even chaos needs maintenance! Carry me to the shade like a prized tuna!',
      ],
      depleted: [
        'FLATLINE! Golshi has become a decorative lawn ornament until tomorrow.',
      ],
    },
    ambientTap: [
      'Poke me one more time and I’m turning your clipboard into a paper yacht!',
      'Did you know horses can’t actually look up? Wait — I’m an Uma, watch this!',
      'Secret tip: winning is cooler when nobody predicts what you’ll do next.',
    ],
  },
  'manhattan-cafe': {
    byEnergy: {
      energetic: [
        'The air feels crisp today… even the shadows are keeping pace quietly. I’m ready.',
        'Had a clean morning pour-over. My mind and stride are completely clear.',
      ],
      normal: [
        'Let’s run calmly without disturbing the rhythm.',
        'Steady breathing, quiet steps… that’s all I need right now.',
      ],
      tired: [
        'Please give me… a moment to drink a cup of coffee.',
        'My stride is lagging slightly behind her shadow today… let’s pace carefully.',
      ],
      exhausted: [
        'I feel like… I’m about to be swallowed by the shadows…',
        'Everything feels heavy and distant… could we stop here and sit for a while?',
      ],
      depleted: [
        'I can’t push another step today… just warm coffee and rest, please.',
      ],
    },
    ambientTap: [
      '…Did you hear something behind the track fence, or is it just the wind?',
      'My friend likes quiet afternoons. I think… she doesn’t mind you either.',
      'Coffee tastes better after finishing a good lap together.',
    ],
    onCareerEnding: [
      '…It’s strange. I always chased the shadow ahead of me… and now the doctor says I have to step off the turf for good. Don’t leave me alone in the quiet just yet, Trainer.',
    ],
  },
  'rice-shower': {
    byEnergy: {
      energetic: [
        'Rice slept super well! I’ll run my very hardest today to make everyone proud!',
        'My legs feel light! Let’s try our best together, Big Brother… I mean, Trainer!',
      ],
      normal: [
        'Steady steps, deep breaths… Rice is ready for the next drill.',
        'If you tell me what to focus on, I’ll follow carefully!',
      ],
      tired: [
        'Huff… Rice’s ankles feel a tiny bit heavy… maybe I’ll be careful not to trip.',
        'I don’t want to slow us down… I just need a little sip of water.',
      ],
      exhausted: [
        'I-I’m dizzy… sorry, Trainer… I don’t want to mess up practice and cause trouble…',
        'My knees are shaking… please tell me it’s okay to slow down today…',
      ],
      depleted: [
        'Rice has zero energy left… let’s rest safely so I don’t get hurt.',
      ],
    },
    ambientTap: [
      'Eep! Oh, it’s just you, Trainer… thank you for checking on Rice!',
      'Do you think my blue rose looks okay today?',
      'Even when I get nervous, hearing your voice helps me stand straighter.',
    ],
    onCareerEnding: [
      'T-Trainer… am I not allowed to race anymore…? I wanted to keep bringing smiles to everyone… I’m really scared, so please stay right here with Rice today…',
    ],
  },
  'rulership': {
    byEnergy: {
      energetic: [
        'My form is unshakeable. Bring a drill worthy of our ambitions.',
        'Everything aligns cleanly today — let us command the track from the start.',
      ],
      normal: [
        'Composed and attentive. Give me the next directive.',
        'Precision matters more than noise. Ready when you are.',
      ],
      tired: [
        '…I am beginning to feel the load. We should stay sharp rather than reckless.',
        'Even strong stride mechanics require careful balance. Keep the call smart.',
      ],
      exhausted: [
        'Tch… I misjudged my stamina edge slightly. Do not smile — just call recovery cleanly.',
        'My body signals caution. I trust your judgment enough to hear it.',
      ],
      depleted: [
        'Zero reserve. Pushing now serves pride rather than victory — we rest.',
      ],
    },
    ambientTap: [
      'A quick check-in? Very well — I appreciate attentiveness.',
      'Hold your posture straight; a Trainer’s calm carries straight to the gate.',
      'I expect excellence from myself — and I am glad you never lower the bar either.',
    ],
  },
  'tokai-teio': {
    byEnergy: {
      energetic: [
        'Bouncing off the turf today! Let’s make every lap look like a victory run!',
        'Teio-sama is 100% charged and ready to fly!',
      ],
      normal: [
        'Everything feels smooth! What’s next on our winning chart?',
        'One step closer to the Emperor’s crown!',
      ],
      tired: [
        'Whew, my jump’s a tiny bit smaller right now… maybe a quick snack break?',
        'Still grinning! Just need to catch my breath for a second!',
      ],
      exhausted: [
        'Ow… legs feel like soggy noodles… okay, I promise I won’t do anything reckless.',
        'I hate stopping early, though getting hurt would be way worse…',
      ],
      depleted: [
        'Outta gas! Next stop: fluffy pillow city so I can bounce back tomorrow!',
      ],
    },
    ambientTap: [
      'Hey hey, want to see the Teio Step right now? No charge!',
      'Wait till Rudolf sees our next split times!',
    ],
  },
  'vodka': {
    byEnergy: {
      energetic: [
        'Hell yeah! Engines roaring at max! Let’s tear up the straight!',
        'Watch this acceleration — cool as hell, right?',
      ],
      normal: [
        'Solid vibe today. Hit me with the next set.',
        'Let’s keep the momentum rolling smooth.',
      ],
      tired: [
        'Hah? I ain’t wiped out! Just… pacing myself like a pro, y’know?',
        'Okay fine, maybe my lungs are burning a tiny bit. Don’t tell Scarlet!',
      ],
      exhausted: [
        'Damn… feels like my calves are made of concrete. Guess even tough runners need air…',
        'Don’t get soft on me — just call a break before I wipe out.',
      ],
      depleted: [
        'Completely empty… alright, Trainer, you win this round. Let’s crash for the day.',
      ],
    },
    ambientTap: [
      'You’re staring again — admiring how cool my form is?',
      'Hey, don’t let Scarlet steal all the spotlight at the paddock, got it?',
    ],
  },
};

export function getEnergyBand(energy: number): EnergyBand {
  if (energy <= 0) return 'depleted';
  if (energy <= 24) return 'exhausted';
  if (energy <= 49) return 'tired';
  if (energy <= 74) return 'normal';
  return 'energetic';
}

export const TRAINING_DIALOGUE_LIST: CharacterTrainingDialoguePool[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const hand = HANDCRAFTED_DIALOGUE[c.id];
    const rel = CHARACTER_RELATIONSHIP_PROFILE_BY_ID[c.id];
    const quirk = SPEECH_QUIRKS_BY_ID[c.id];
    const styleNote = `${c.runningStyle} style`;
    const firstWord = c.tags?.[0] || 'racing';

    return {
      charId: c.id,
      name: c.name,
      byEnergy: {
        energetic: hand?.byEnergy?.energetic || [
          `${c.name} feels razor-sharp today — ${styleNote} ready to surge ahead!`,
          `Full energy and clear focus. Let’s put work into ${firstWord} and our next goal!`,
        ],
        normal: hand?.byEnergy?.normal || [
          `Steady footing and calm breath. What’s our focus this session, Trainer?`,
          `${c.name} nods cleanly. Ready whenever you call the next drill.`,
        ],
        tired: hand?.byEnergy?.tired || [
          `Starting to feel the miles a little… let’s watch our form closely today.`,
          `${c.name} pauses to catch her breath. "Still with you, Trainer — just pace it wisely."`,
        ],
        exhausted: hand?.byEnergy?.exhausted || [
          `My legs are genuinely heavy right now… pushing hard could invite an injury.`,
          `"I trust your call, Trainer… a rest day might save our whole week."`,
        ],
        depleted: hand?.byEnergy?.depleted || [
          `Energy is completely spent (0%). Rest Day is needed before normal training.`,
        ],
      },
      ambientTap: hand?.ambientTap || [
        rel?.communicationStyle
          ? `${c.catchphrase || `Glad we're working together, Trainer.`}`
          : `Ready for the next step when you are, Trainer.`,
        `Checking in? Don’t forget to look after your own schedule too!`,
        `Thinking about ${firstWord} — and our next big race together.`,
      ],
      onSuccess: hand?.onSuccess || [
        `Clean execution! Feel how smooth that final stretch was?`,
        `That clicked right into place — solid progress toward our goal!`,
      ],
      onFailure: hand?.onFailure || [
        `Ah… lost balance slightly at the turn. Let’s cool down and check my footing.`,
        `Sorry, Trainer — pushed past the ideal window. Let’s recover cleanly.`,
      ],
      onInjury: hand?.onInjury || [
        `Oof… something twinged right there. Better let the Infirmary take a careful look.`,
        `I didn’t want to miss practice, though I know ignoring pain only makes it worse.`,
      ],
      onCareerEnding: hand?.onCareerEnding || [
        `The doctor said I have to step away from competitive racing for good… Thank you for never leaving my side. Let’s figure out what comes next together.`,
      ],
      onRetired: hand?.onRetired || [
        `Even off the entry sheet, I still love visiting the track with you, Trainer.`,
        `Retired doesn’t mean goodbye — our story at Tracen still goes on.`,
      ],
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const TRAINING_DIALOGUE_BY_ID: Record<string, CharacterTrainingDialoguePool> =
  Object.fromEntries(TRAINING_DIALOGUE_LIST.map((d) => [d.charId, d]));

export function pickTrainingDialogueLine(
  charId: string,
  energy: number,
  seedOffset = 0
): { band: EnergyBand; text: string } {
  const band = getEnergyBand(energy);
  const pool = TRAINING_DIALOGUE_BY_ID[charId]?.byEnergy[band] || [
    'Ready for today’s session, Trainer.',
  ];
  return {
    band,
    text: pool[Math.abs(seedOffset) % pool.length],
  };
}

export function pickAmbientTapLine(charId: string, tapCount: number): string {
  const pool = TRAINING_DIALOGUE_BY_ID[charId]?.ambientTap || [
    'Ready when you are, Trainer!',
  ];
  return pool[Math.abs(tapCount) % pool.length];
}
