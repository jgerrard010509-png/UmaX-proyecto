/**
 * Dynamic Career Events, Secret/Conditional Events, Valentine's Day & Player Birthday Events.
 *
 * Strictly preserves:
 *   - Personality-appropriate character dialogue (never robotic templates)
 *   - Protected Junior Division boundaries (strictly wholesome/non-romantic on Valentine's Day!)
 *   - Secret events inspired by GameTora conditional milestones
 */

import { getCharacterById, UMAMUSUME_CHARACTERS } from '../characters.js';
import { isProtectedCharacter } from '../relationships/protectedCharacters.js';
import { CHARACTER_OBJECTIVES_BY_ID } from './characterObjectives.js';
import { isRecruitableUma } from './traineeProfiles.js';
import type {
  DynamicCareerEvent,
  DynamicCareerEventChoice,
  TraineeRecord,
  TrainerState,
} from '../../types/social.js';

function makeEventId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface EventTemplate {
  id: string;
  kind: DynamicCareerEvent['kind'];
  charIds?: string[];
  isSecret?: boolean;
  condition?: (trainer: TrainerState, trainee: TraineeRecord) => boolean;
  build: (charName: string, rivalName: string, dayNumber: number) => Omit<DynamicCareerEvent, 'id' | 'charId' | 'dayNumber' | 'createdAt'>;
}

const CAREER_EVENT_TEMPLATES: EventTemplate[] = [
  {
    id: 'extra-lap-teammate',
    kind: 'teammate',
    build: (name, rival) => ({
      templateId: 'extra-lap-teammate',
      kind: 'teammate',
      title: 'After-Hours Pace Work',
      description: `${rival} notices ${name} staying late on the dirt bank and offers to run side-by-side splits.`,
      dialogue: `"Hey Trainer, ${rival} challenged me to a 400m finish drill! Should we join in or keep to our cool-down?"`,
      choices: [
        {
          id: 'join-splits',
          label: 'Run the sharp 400m splits',
          hint: '+Speed, +Power, -12 Energy, +16 SP',
          statDelta: { speed: 12, power: 8 },
          energyDelta: -12,
          skillPointsDelta: 16,
          bondDelta: 1.0,
          interactionType: 'training_guidance',
          outcomeText: `They traded blistering surges down the lamp-lit stretch — a sharp stride breakthrough!`,
        },
        {
          id: 'pace-study',
          label: 'Watch tape & trade pacing notes',
          hint: '+Wit, +12 SP, +8 Energy',
          statDelta: { wit: 10 },
          energyDelta: 8,
          skillPointsDelta: 12,
          bondDelta: 0.9,
          interactionType: 'casual_chat',
          outcomeText: `Both runners left smiling with sharper pacing notes and lighter legs.`,
        },
      ],
    }),
  },
  {
    id: 'rival-staredown',
    kind: 'rival',
    build: (name, rival) => ({
      templateId: 'rival-staredown',
      kind: 'rival',
      title: 'Unexpected Tunnel Crossing',
      description: `${rival} stops near the paddock walkway and sizes up ${name} before the next graded fixture.`,
      dialogue: `"${rival} just told me she won't yield the rail next time. I'm fired up — what's our call?"`,
      choices: [
        {
          id: 'accept-challenge',
          label: 'Accept the rivalry head-on',
          hint: '+Guts, +Mood, +18 SP, +Rep',
          statDelta: { guts: 12 },
          moodStep: 1,
          skillPointsDelta: 18,
          reputationDelta: 1.0,
          bondDelta: 1.0,
          interactionType: 'training_guidance',
          outcomeText: `${name}'s eyes sharpened with quiet resolve — the paddock chatter noticed immediately.`,
        },
        {
          id: 'stay-composed',
          label: 'Keep composure & study her style',
          hint: '+Wit, +Stamina, +14 SP',
          statDelta: { wit: 8, stamina: 6 },
          skillPointsDelta: 14,
          bondDelta: 0.8,
          interactionType: 'training_guidance',
          outcomeText: `Staying cool kept nerves steady while filing away valuable notes on ${rival}'s closing kick.`,
        },
      ],
    }),
  },
  {
    id: 'quiet-slump-check',
    kind: 'struggle',
    condition: (_t, tr) => tr.mood === 'Bad' || tr.mood === 'Awful' || tr.energy < 45,
    build: (name) => ({
      templateId: 'quiet-slump-check',
      kind: 'struggle',
      title: 'A Heavy Stride in the Breeze',
      description: `${name} looks unusually quiet after tying her racing flats, pausing longer than usual on the bench.`,
      dialogue: `"Sorry, Trainer… my legs feel a step behind my own expectations today."`,
      choices: [
        {
          id: 'warm-walk',
          label: 'Take a slow walk & listen without pushing',
          hint: '+22 Energy, +1 Mood, clears mild condition, +1.5 Bond',
          energyDelta: 22,
          moodStep: 1,
          clearsMinorCondition: true,
          bondDelta: 1.5,
          interactionType: 'race_defeat_support',
          outcomeText: `The pressure lifted off ${name}'s shoulders. She nodded softly and smiled — ready to reset cleanly.`,
        },
        {
          id: 'tea-break',
          label: 'Share warm chamomile tea by the courtyard',
          hint: '+15 Energy, +1 Recovery Tea item, +1.2 Bond',
          energyDelta: 15,
          grantsItemId: 'vitality-tea',
          bondDelta: 1.2,
          interactionType: 'shared_recreation',
          outcomeText: `A quiet mug of tea warmed both hands and tucked a fresh spare pouch into your Trainer bag.`,
        },
      ],
    }),
  },
  {
    id: 'cafe-break-find',
    kind: 'recreation',
    build: (name) => ({
      templateId: 'cafe-break-find',
      kind: 'recreation',
      title: 'Secret Menu at the Cafeteria',
      description: `The Tracen head chef unveiled an unannounced carrot-curry recovery plate just before closing.`,
      dialogue: `"Look at that portion! Trainer, should we grab the last two plates or split the herbal tonic set?"`,
      choices: [
        {
          id: 'curry-plate',
          label: 'Split the hearty recovery platter',
          hint: '+28 Energy, +1 Mood, +6 Power',
          energyDelta: 28,
          moodStep: 1,
          statDelta: { power: 6 },
          bondDelta: 1.0,
          interactionType: 'shared_recreation',
          outcomeText: `${name} cleared the bowl beaming — pure Tracen recovery fuel!`,
        },
        {
          id: 'tonic-pack',
          label: 'Pack Sports Tonic for busy race weeks',
          hint: '+14 Energy, +1 Tracen Sports Tonic item',
          energyDelta: 14,
          grantsItemId: 'stamina-drink',
          bondDelta: 0.8,
          interactionType: 'shared_recreation',
          outcomeText: `Smart prep! Stored a chilled Tracen Sports Tonic in your Inventory.`,
        },
      ],
    }),
  },
  {
    id: 'fans-cheering-letter',
    kind: 'celebration',
    condition: (_t, tr) => tr.totalWins >= 1,
    build: (name) => ({
      templateId: 'fans-cheering-letter',
      kind: 'celebration',
      title: 'Fan Letters at the Mailroom',
      description: `A small bundle of handwritten letters arrived addressed to ${name} after her recent outing.`,
      dialogue: `"People were actually watching our stride… I want to answer every single one neatly!"`,
      choices: [
        {
          id: 'write-together',
          label: 'Help draft warm thank-you notes',
          hint: '+Mood, +20 SP, +2.0 Rep, +1.3 Bond',
          moodStep: 1,
          skillPointsDelta: 20,
          reputationDelta: 2.0,
          bondDelta: 1.3,
          interactionType: 'casual_chat',
          outcomeText: `Writing side by side turned a quiet afternoon into a genuine career milestone.`,
        },
        {
          id: 'ribbon-gift',
          label: 'Pick up a keepsake charm for next race',
          hint: '+1 Victory Ribbon Charm item, +12 SP',
          grantsItemId: 'ribbon-charm',
          skillPointsDelta: 12,
          bondDelta: 1.0,
          interactionType: 'gift_or_prize',
          outcomeText: `Added a Victory Ribbon Charm to your Trainer Inventory for her next big gate!`,
        },
      ],
    }),
  },
  // --- SECRET / CONDITIONAL EVENTS (inspired by GameTora secret events) ---
  {
    id: 'secret-iron-consistency',
    kind: 'secret',
    isSecret: true,
    condition: (_t, tr) => tr.totalTrainings >= 6 && tr.activeConditions.length === 0,
    build: (name) => ({
      templateId: 'secret-iron-consistency',
      kind: 'secret',
      isSecret: true,
      title: 'Secret Event: Unblemished Routine',
      description: `Veterans along the turf fence stop to admire ${name}'s spotless injury-free training block.`,
      dialogue: `"Trainer, did you hear? The senior coaches called our conditioning textbook work!"`,
      choices: [
        {
          id: 'claim-edge',
          label: 'Lock in the breakthrough rhythm',
          hint: 'Secret reward: +14 all core gains (SPD/STA/GTS), +35 SP, +3 Rep',
          statDelta: { speed: 14, stamina: 14, guts: 12 },
          skillPointsDelta: 35,
          reputationDelta: 3.0,
          moodStep: 1,
          bondDelta: 1.8,
          interactionType: 'training_guidance',
          outcomeText: `A rare hidden milestone unlocked — ${name}'s durability shines across the campus!`,
        },
      ],
    }),
  },
  {
    id: 'secret-undefeated-spark',
    kind: 'secret',
    isSecret: true,
    condition: (_t, tr) => tr.totalWins >= 3 && tr.totalWins === tr.totalRaces,
    build: (name) => ({
      templateId: 'secret-undefeated-spark',
      kind: 'secret',
      isSecret: true,
      title: 'Secret Event: Undefeated Momentum',
      description: `Reporters whisper in the press room as ${name} keeps a flawless winning streak intact.`,
      dialogue: `"Everyone's watching our next gate now. I'm glad it's us walking out there together!"`,
      choices: [
        {
          id: 'press-legend',
          label: 'Embrace the undefeated banner',
          hint: 'Secret reward: +15 Speed, +15 Wit, +45 SP, +4.5 Rep',
          statDelta: { speed: 15, wit: 15 },
          skillPointsDelta: 45,
          reputationDelta: 4.5,
          moodStep: 1,
          bondDelta: 2.2,
          interactionType: 'race_victory',
          outcomeText: `An extraordinary hidden honor — Tracen buzzes with talk of a breakout prodigy!`,
        },
      ],
    }),
  },
  {
    id: 'secret-plushie-fanclub',
    kind: 'secret',
    isSecret: true,
    condition: (trainer) => (trainer.inventory.plushies?.length || 0) >= 5,
    build: (name) => ({
      templateId: 'secret-plushie-fanclub',
      kind: 'secret',
      isSecret: true,
      title: 'Secret Event: Dorm Plushie Parade',
      description: `Your arcade claw-machine hauls have lined an entire window sill with adorable mascots.`,
      dialogue: `"Ehehe… my roommates thought we opened a souvenir shop! Everyone came by cheering for us."`,
      choices: [
        {
          id: 'display-pride',
          label: 'Organize the lucky shelf together',
          hint: 'Secret reward: +25 Energy, +2 Mood, +30 SP, +1 Victory Ribbon Charm',
          energyDelta: 25,
          moodStep: 2,
          skillPointsDelta: 30,
          grantsItemId: 'ribbon-charm',
          bondDelta: 2.0,
          interactionType: 'gift_or_prize',
          outcomeText: `Good vibes filled the entire dorm hallway — plus a lucky charm tucked in your bag!`,
        },
      ],
    }),
  },
  // --- CHARACTER-EXCLUSIVE HISTORICAL INCIDENT EVENTS ---
  {
    id: 'gold-ship-gate-incident',
    kind: 'struggle',
    charIds: ['gold-ship'],
    build: () => ({
      templateId: 'gold-ship-gate-incident',
      kind: 'struggle',
      title: 'Gate Jitters Before the Big Crowd',
      description: `Inspired by her infamous 2015 Takarazuka Kinen gate incident, Gold Ship eyes the starting stall sideways and bounces on her heels while the packed stand roars.`,
      dialogue: `"Tch, this metal box feels cramped today, Trainer! Watch — should I play it cool inside the stall or launch a crazy catch-up blitz from dead last?!"`,
      choices: [
        {
          id: 'steady-gate-focus',
          label: 'Run calm gate-stall breathing drills',
          hint: '+10 Wit, +6 Guts, +16 SP, +1.2 Bond',
          statDelta: { wit: 10, guts: 6 },
          skillPointsDelta: 16,
          bondDelta: 1.2,
          interactionType: 'training_guidance',
          outcomeText: `Steady rhythm kept all four hooves planted in the gate — even Gold Ship cracked a proud grin afterward!`,
        },
        {
          id: 'chaotic-recovery-charge',
          label: 'Drill explosive catch-up acceleration',
          hint: '+10 Power, +6 Speed, -8 Energy, +18 SP, +1.0 Bond',
          statDelta: { power: 10, speed: 6 },
          energyDelta: -8,
          skillPointsDelta: 18,
          bondDelta: 1.0,
          interactionType: 'training_guidance',
          outcomeText: `Even if a start ever goes sideways, Gold Ship proved she has the closing surge to tear past half the field!`,
        },
      ],
    }),
  },
  {
    id: 'orfevre-daishoten-rally',
    kind: 'rival',
    charIds: ['orfevre'],
    build: () => ({
      templateId: 'orfevre-daishoten-rally',
      kind: 'rival',
      title: 'Taming the Turn Around Hanshin’s Bend',
      description: `Inspired by the unforgettable 2012 Hanshin Daishoten, Orfevre’s fierce energy threatens to pull wide off the bend unless channeled cleanly.`,
      dialogue: `"Hmph… if the track bends beneath my stride, I decide where to run. Still—how do you command this turn, Trainer?"`,
      choices: [
        {
          id: 'rein-inner-discipline',
          label: 'Lock in balanced corner control along the rail',
          hint: '+12 Wit, +6 Stamina, +16 SP, +1.1 Bond',
          statDelta: { wit: 12, stamina: 6 },
          skillPointsDelta: 16,
          bondDelta: 1.1,
          interactionType: 'training_guidance',
          outcomeText: `Orfevre snapped cleanly through the bend with sovereign precision — terrifying power under velvet control.`,
        },
        {
          id: 'monstrous-late-charge',
          label: 'Unleash her ferocious recovery burst down the stretch',
          hint: '+10 Power, +8 Guts, -10 Energy, +18 SP, +1.2 Bond',
          statDelta: { power: 10, guts: 8 },
          energyDelta: -10,
          skillPointsDelta: 18,
          bondDelta: 1.2,
          interactionType: 'training_guidance',
          outcomeText: `Even after drifting wide in simulation, Orfevre’s staggering late rally left trackside observers breathless!`,
        },
      ],
    }),
  },
];

export function pickDynamicCareerEvent(params: {
  trainer: TrainerState;
  trainee: TraineeRecord;
  dayNumber: number;
  rng?: () => number;
  nowIso?: string;
}): DynamicCareerEvent | null {
  const { trainer, trainee, dayNumber } = params;
  const rng = params.rng || Math.random;
  const nowIso = params.nowIso || new Date().toISOString();
  const char = getCharacterById(trainee.charId);
  const charName = char?.name || trainee.charId;

  // Anti-farming: at most 1 random Check Career Event per day unless an event is already active
  if (trainer.lastCareerEventCheckDay === dayNumber) {
    return null;
  }

  // Canonical rival & teammate cameo selection — ZERO hardcoded 8-character fallback pool!
  // Priority: (1) keyRivalNames from explicit objectives, (2) closeFriends, (3) compatible recruitable peers
  const recentCameos = new Set(trainer.lastEventAppearedCharIds || []);
  const recruitablePeers = UMAMUSUME_CHARACTERS.filter(
    (c) => isRecruitableUma(c) && c.id !== trainee.charId
  );
  const objectiveRivalNames = CHARACTER_OBJECTIVES_BY_ID[trainee.charId]?.keyRivalNames || [];
  const canonicalRivalIds = objectiveRivalNames
    .map((rivalName) => {
      const lower = rivalName.toLowerCase();
      return recruitablePeers.find(
        (c) => c.name.toLowerCase() === lower || c.id.toLowerCase() === lower.replace(/\s+/g, '-')
      )?.id;
    })
    .filter((id): id is string => typeof id === 'string' && !recentCameos.has(id));

  const friendIds = (char?.closeFriends || []).filter(
    (id) => id !== trainee.charId && !recentCameos.has(id) && getCharacterById(id)
  );
  const stylePeerIds = recruitablePeers
    .filter(
      (c) =>
        !recentCameos.has(c.id) &&
        (c.runningStyle === char?.runningStyle || (c.tags || []).some((t) => (char?.tags || []).includes(t)))
    )
    .map((c) => c.id);
  const anyPeerIds = recruitablePeers.filter((c) => !recentCameos.has(c.id)).map((c) => c.id);

  const orderedCandidates = [...canonicalRivalIds, ...friendIds];
  const rivalId =
    orderedCandidates[0] ||
    (stylePeerIds.length > 0 ? stylePeerIds[Math.floor(rng() * stylePeerIds.length)] : undefined) ||
    (anyPeerIds.length > 0 ? anyPeerIds[Math.floor(rng() * anyPeerIds.length)] : undefined) ||
    recruitablePeers[0]?.id ||
    'happy-meek';
  const rivalName = (rivalId && getCharacterById(rivalId)?.name) || 'Happy Meek';

  const completed = new Set(trainer.completedEventIds || []);
  const cooldowns = trainer.eventCooldowns || {};
  const isAvailable = (templateId: string, isSecret?: boolean) => {
    if (isSecret && completed.has(templateId)) return false;
    const key = `${trainee.charId}:${templateId}`;
    if (completed.has(key)) return false;
    if ((cooldowns[key] || 0) > dayNumber) return false;
    return true;
  };

  // Check secret events first (never repeated once earned)
  const matchesCharacter = (t: EventTemplate) => !t.charIds || t.charIds.includes(trainee.charId);
  const readySecrets = CAREER_EVENT_TEMPLATES.filter(
    (t) =>
      matchesCharacter(t) &&
      t.isSecret &&
      isAvailable(t.id, true) &&
      (!t.condition || t.condition(trainer, trainee))
  );
  if (readySecrets.length > 0 && rng() < 0.7) {
    const picked = readySecrets[0];
    return {
      id: makeEventId('ev-sec'),
      charId: trainee.charId,
      careerId: trainee.careerId || `career-${trainee.charId}-${trainee.recruitedDay}`,
      scenarioId: trainee.scenarioId || 'ura-finals',
      status: 'active',
      rewardClaimed: false,
      dayNumber,
      createdAt: nowIso,
      ...picked.build(charName, rivalName, dayNumber),
    };
  }

  // Pick eligible non-secret event respecting per-character cooldowns
  const pool = CAREER_EVENT_TEMPLATES.filter(
    (t) =>
      matchesCharacter(t) &&
      !t.isSecret &&
      isAvailable(t.id, false) &&
      (!t.condition || t.condition(trainer, trainee))
  );
  if (pool.length === 0) return null;
  const charSpecificPool = pool.filter((t) => Array.isArray(t.charIds) && t.charIds.includes(trainee.charId));
  const picked =
    charSpecificPool.length > 0 && rng() < 0.45
      ? charSpecificPool[Math.floor(rng() * charSpecificPool.length)]
      : pool[Math.floor(rng() * pool.length)];
  return {
    id: makeEventId('ev-dyn'),
    charId: trainee.charId,
    careerId: trainee.careerId || `career-${trainee.charId}-${trainee.recruitedDay}`,
    scenarioId: trainee.scenarioId || 'ura-finals',
    status: 'active',
    rewardClaimed: false,
    cooldownUntilDay: dayNumber + 3,
    dayNumber,
    createdAt: nowIso,
    ...picked.build(charName, rivalName, dayNumber),
  };
}

/**
 * Character-aware Valentine's Day event (Feb 14).
 * Strictly wholesome/non-romantic for protected Junior Division characters!
 */
export function buildValentineEvent(params: {
  charId: string;
  dayNumber: number;
  affinity: number;
  nowIso?: string;
}): DynamicCareerEvent {
  const { charId, dayNumber, affinity } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  const char = getCharacterById(charId);
  const name = char?.name || charId;
  const protectedChar = isProtectedCharacter(charId);

  const isWarm = !protectedChar && affinity >= 35;

  const dialogue = protectedChar
    ? `"Happy Valentine's Day, Trainer! I made friendship chocolates for the whole team — thank you for cheering so hard at practice every day!"`
    : isWarm
      ? `"Here… don't make a big deal out of it, okay? I wanted you to have the best box this February 14th — thank you for always staying in my corner."`
      : `"Happy Valentine's Day, Trainer! I picked up thank-you chocolates for everyone keeping our training schedule on track."`;

  const choices: DynamicCareerEventChoice[] = [
    {
      id: 'valentine-accept',
      label: protectedChar ? 'Thank her warmly & share with the team' : 'Accept thoughtfully & express gratitude',
      hint: '+1 Valentine Keepsake Sweets, +20 Energy, +1 Mood, +20 SP',
      grantsItemId: 'valentine-choco',
      energyDelta: 20,
      moodStep: 1,
      skillPointsDelta: 20,
      bondDelta: protectedChar ? 1.4 : isWarm ? 2.4 : 1.6,
      interactionType: 'gift_or_prize',
      outcomeText: protectedChar
        ? `${name} grinned brightly, happy to share the festive sweets with her Trainer and teammates!`
        : `${name} smiled warmly, relieved you loved the Valentine keepsake.`,
    },
  ];

  return {
    id: makeEventId('ev-val'),
    templateId: `valentine-${charId}`,
    charId,
    kind: 'valentine',
    title: `Valentine's Day with ${name}`,
    description: protectedChar
      ? `A wholesome team gratitude exchange at Tracen Academy.`
      : `A personal February 14th gift moment at Tracen Academy.`,
    dialogue,
    dayNumber,
    choices,
    createdAt: nowIso,
  };
}

/**
 * Timezone-aware one-time-per-year Player Birthday event.
 */
export function buildPlayerBirthdayEvent(params: {
  charId: string;
  trainerName: string;
  dayNumber: number;
  nowIso?: string;
}): DynamicCareerEvent {
  const { charId, trainerName, dayNumber } = params;
  const nowIso = params.nowIso || new Date().toISOString();
  const char = getCharacterById(charId);
  const name = char?.name || charId;

  return {
    id: makeEventId('ev-bday'),
    templateId: `birthday-${new Date().getFullYear()}`,
    charId,
    kind: 'birthday',
    title: `Happy Birthday, ${trainerName}!`,
    description: `${name} and your Tracen circle surprised you with a birthday greeting card and bouquet after training!`,
    dialogue: `"Surprise!! Happy Birthday, ${trainerName}! You're always looking out for us — today, let us celebrate YOU for a change!"`,
    dayNumber,
    choices: [
      {
        id: 'birthday-celebrate',
        label: 'Thank everyone & celebrate together',
        hint: '+1 Birthday Greeting Bouquet, +25 Energy, +2 Mood, +30 SP, +2.0 Bond',
        grantsItemId: 'birthday-bouquet',
        energyDelta: 25,
        moodStep: 2,
        skillPointsDelta: 30,
        bondDelta: 2.0,
        reputationDelta: 1.5,
        interactionType: 'gift_or_prize',
        outcomeText: `Laughter echoed through the courtyard — a birthday bouquet saved forever in your Inventory!`,
      },
    ],
    createdAt: nowIso,
  };
}
