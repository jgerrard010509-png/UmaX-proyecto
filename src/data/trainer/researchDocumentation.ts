/**
 * Research Documentation & Programmatic Complete A–Z Character Coverage Audit.
 *
 * Clearly distinguishes verified official/database mechanics from community
 * observations and flags unverified gaps rather than inventing canon facts.
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { GAMETORA_META } from '../gametoraMeta.js';
import { SPEECH_QUIRKS_BY_ID } from '../lorebooks/speechAndBondProfiles.js';
import { CHARACTER_RELATIONSHIP_PROFILE_BY_ID } from '../relationships/characterRelationshipProfiles.js';
import { BLOCKING_RECONCILIATION_PROFILE_BY_ID } from '../relationships/blockingReconciliationProfiles.js';
import { PROTECTED_CHARACTER_IDS } from '../relationships/protectedCharacters.js';
import { TRAINEE_PROFILE_BY_ID, isRecruitableUma } from './traineeProfiles.js';
import { CHARACTER_OBJECTIVES_BY_ID } from './characterObjectives.js';
import { CHARACTER_SPRITE_ASSET_BY_ID } from './characterAssets.js';
import { TRAINING_DIALOGUE_BY_ID } from './trainingDialogue.js';
import { ROMANTIC_ROUTE_BY_ID } from './romanticRoutes.js';
import { ORDINARY_PLUSHIE_BY_CHAR_ID, GIANT_PLUSHIE_BY_CHAR_ID } from './plushieCatalog.js';

export interface ResearchSourceNote {
  area: string;
  sources: string[];
  verifiedFacts: string[];
  unverifiedOrPending: string[];
}

export const RESEARCH_DOCUMENTATION: ResearchSourceNote[] = [
  {
    area: 'Career Mode, Daily Actions & Completion',
    sources: [
      'https://game8.co/games/Umamusume-Pretty-Derby/archives/537251',
      'https://umamusu.wiki/Game:Career_Mode',
    ],
    verifiedFacts: [
      'Training consumes energy and scales failure rate below 50% energy; Wit slightly restores energy.',
      'URA Finals serves as the default classic scenario climax; other scenarios (Unity Cup, Make a New Track, Grand Live, Grand Masters) carry distinct endings.',
      'Negative conditions require Infirmary recovery while normal fatigue is eased through Rest.',
    ],
    unverifiedOrPending: [
      'Exact UmaX daily turn economy (2 trainings, 1 everyday outing, 1 shared special outing) is a balanced adaptation rather than a 1:1 copy of Career turns.',
    ],
  },
  {
    area: 'Crane Game, Plushies, Shrine & Town Lottery',
    sources: [
      'https://game8.co/games/Umamusume-Pretty-Derby/archives/536388',
      'https://game8.co/games/Umamusume-Pretty-Derby/archives/537914',
    ],
    verifiedFacts: [
      'Crane Game runs 3 rounds allowing 0 catches, 1 plushie, connected 2–5 chains, and rare Giant plushies.',
      'Shrine Omikuji spans 5 authentic tiers (Great/Middle/Small Blessing, Misfortune, Great Misfortune).',
      'Town Lottery Hot Spring Ticket is an ultra-rare grand prize (~3%) with no pity guarantee; tissue consolation dips mood.',
    ],
    unverifiedOrPending: [
      'Exact JP arcade spawn weighting for individual seasonal alternate outfits varies across events.',
    ],
  },
  {
    area: 'Characters, Objectives, Skills, Mobs & Valentine Events',
    sources: [
      'https://gametora.com/umamusume/characters',
      'https://gametora.com/umamusume/secret-events',
      'https://gametora.com/umamusume/training-event-helper',
      'https://gametora.com/umamusume/mobs',
      'https://gametora.com/umamusume/rl-races',
      'https://gametora.com/umamusume/skills',
      'https://gametora.com/umamusume/nicknames',
      'https://gametora.com/umamusume/valentine-gift',
    ],
    verifiedFacts: [
      'Master roster holds 175 characters (146 recruitable Umamusume, 29 staff/NPCs), sorted strictly A–Z.',
      'Prohibited story-only NPCs from Scenery (Act 1, Chapter 5) and An Inescapable Fear remain excluded from generic mob runners.',
      'Protected Junior Division characters (8 total) remain strictly platonic across Valentine, DMs, and Romantic Route layers.',
    ],
    unverifiedOrPending: [
      'Individual JP fan-translated nuances for newest characters beyond verified overrides use lore-derived synthesis labeled transparently.',
    ],
  },
  {
    area: 'Visual Chibi/Plushie Presentation',
    sources: [
      'GameTora Official In-Game SD Chibi Sheets (media.gametora.com/umamusume/characters/chibi/sheet/)',
      'User-supplied Manhattan Cafe, Rulership, and Rice Shower Crane Game plushie style references (meme overlays excluded)',
    ],
    verifiedFacts: [
      '136/146 recruitable Umamusume bind verified official 2-column SD chibi sprite sheets with canonical hair, ears, tail, accessories, and outfits.',
      '6/146 upcoming trainees without official GameTora SD sheets use bespoke custom-generated 2-head-tall SD chibi illustrations.',
      'Personality-tailored compositor animations and expression states (idle, neutral, talking, happy, surprised, tired, serious, sad) run cleanly on desktop and mobile.',
    ],
    unverifiedOrPending: [
      '4/146 upcoming trainees (Casino Drive, Logotype, Marche Lorraine, Sakura Chitose O) remain explicitly flagged as pending chibi assets and cleanly display official character crest icons until their SD chibi assets are added.',
    ],
  },
];

export interface CharacterCoverageAuditReport {
  totalMasterCharacters: number;
  totalRecruitableExpected: number;
  totalStaffExcluded: number;
  duplicateMasterIds: string[];
  masterSortedAZ: boolean;
  registries: Record<
    string,
    {
      found: number;
      expected: number;
      missing: string[];
      extra: string[];
    }
  >;
  protectedCount: number;
  protectedBlockedFromRomance: boolean;
  allRecruitableFullyIntegrated: boolean;
}

export function runCharacterCoverageAudit(): CharacterCoverageAuditReport {
  const allIds = UMAMUSUME_CHARACTERS.map((c) => c.id);
  const recruitableIds = UMAMUSUME_CHARACTERS.filter(isRecruitableUma).map((c) => c.id);
  const allNames = UMAMUSUME_CHARACTERS.map((c) => c.name);
  const duplicateMasterIds = allIds.filter((id, i) => allIds.indexOf(id) !== i);
  const masterSortedAZ = allNames.every((n, i) => i === 0 || allNames[i - 1].localeCompare(n) <= 0);

  const check = (obj: Record<string, unknown>, against: string[]) => {
    const keys = Object.keys(obj);
    const missing = against.filter((id) => !keys.includes(id));
    const extra = keys.filter((k) => !allIds.includes(k));
    return { found: keys.length, expected: against.length, missing, extra };
  };

  const registries = {
    gametoraMeta: check(GAMETORA_META, allIds),
    speechQuirks: check(SPEECH_QUIRKS_BY_ID, allIds),
    relationshipProfiles: check(CHARACTER_RELATIONSHIP_PROFILE_BY_ID, recruitableIds),
    blockingProfiles: check(BLOCKING_RECONCILIATION_PROFILE_BY_ID, recruitableIds),
    traineeProfiles: check(TRAINEE_PROFILE_BY_ID, recruitableIds),
    characterObjectives: check(CHARACTER_OBJECTIVES_BY_ID, recruitableIds),
    characterAssets: check(CHARACTER_SPRITE_ASSET_BY_ID, recruitableIds),
    trainingDialogue: check(TRAINING_DIALOGUE_BY_ID, recruitableIds),
    romanticRoutes: check(ROMANTIC_ROUTE_BY_ID, recruitableIds),
    ordinaryPlushies: check(ORDINARY_PLUSHIE_BY_CHAR_ID, recruitableIds),
    giantPlushies: check(GIANT_PLUSHIE_BY_CHAR_ID, recruitableIds),
  };

  const protectedBlockedFromRomance = Array.from(PROTECTED_CHARACTER_IDS).every(
    (id) => ROMANTIC_ROUTE_BY_ID[id]?.eligible === false
  );

  const allRecruitableFullyIntegrated =
    duplicateMasterIds.length === 0 &&
    masterSortedAZ &&
    protectedBlockedFromRomance &&
    Object.values(registries).every((r) => r.missing.length === 0 && r.extra.length === 0);

  return {
    totalMasterCharacters: UMAMUSUME_CHARACTERS.length,
    totalRecruitableExpected: recruitableIds.length,
    totalStaffExcluded: UMAMUSUME_CHARACTERS.length - recruitableIds.length,
    duplicateMasterIds,
    masterSortedAZ,
    registries,
    protectedCount: PROTECTED_CHARACTER_IDS.size,
    protectedBlockedFromRomance,
    allRecruitableFullyIntegrated,
  };
}
