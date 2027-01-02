/**
 * Generic Race Field & Mob Runner Registry (strictly A–Z).
 *
 * Explicitly excludes scenario-specific NPCs from:
 *   - "Scenery (Act 1, Chapter 5)"
 *   - "An Inescapable Fear (Race 3, Tokyo, Turf, 2000 m)"
 *
 * Uses general career/rival runners documented on GameTora (e.g. Happy Meek,
 * Bitter Glasse, Little Cocon, plus generic academy/regional field runners)
 * paired with canon Umamusume rivals suited to the race's surface & distance.
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import {
  getRaceDistanceCategory,
  parseRaceDistanceMeters,
  type RaceEvent,
} from '../racesLorebook.js';
import { getHistoricalWinnersForRace } from '../historicalRaceRecords.js';
import { getDocumentedRivalsForCharacter } from '../relationships/characterConnections.js';
import type { RaceFieldEntry, RunningStyle, TraineeRecord } from '../../types/social.js';
import { TRAINEE_PROFILE_BY_ID, isRecruitableUma } from './traineeProfiles.js';
import { getCharacterSpriteAsset } from './characterAssets.js';

export interface MobRunnerDef {
  id: string;
  name: string;
  runningStyle: RunningStyle;
  tier: 'rival' | 'regional';
  preferredSurface: 'Turf' | 'Dirt' | 'Both';
}

function hasObtainedChibiSprite(charId: string): boolean {
  const sprite = getCharacterSpriteAsset(charId);
  return Boolean(sprite?.assetStatus === 'obtained' && sprite.chibiSheetUrl);
}

function getCharacterAptitudeForRace(
  charId: string,
  surface: RaceEvent['surface'],
  distCat: ReturnType<typeof getRaceDistanceCategory>
): { surfRank: string; distRank: string; isStrong: boolean; isAcceptable: boolean } | null {
  const prof = TRAINEE_PROFILE_BY_ID[charId];
  if (!prof) return null;
  const surfRank = surface === 'Dirt' ? prof.aptitudes.dirt : prof.aptitudes.turf;
  const distRank =
    distCat === 'Sprint'
      ? prof.aptitudes.sprint
      : distCat === 'Mile'
        ? prof.aptitudes.mile
        : distCat === 'Medium'
          ? prof.aptitudes.medium
          : prof.aptitudes.long;
  const strongSet = new Set(['S', 'A', 'B', 'C']);
  const acceptableSet = new Set(['S', 'A', 'B', 'C', 'D']);
  return {
    surfRank,
    distRank,
    isStrong: strongSet.has(surfRank) && strongSet.has(distRank),
    isAcceptable: acceptableSet.has(surfRank) && acceptableSet.has(distRank),
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Strictly alphabetized A–Z, excluding both prohibited story-specific NPC sets.
 */
export const GENERIC_MOB_RUNNERS: MobRunnerDef[] = (
  [
    { id: 'mob-aoba-lane', name: 'Aoba Lane', runningStyle: 'Pace', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-bitter-glasse', name: 'Bitter Glasse', runningStyle: 'Pace', tier: 'rival', preferredSurface: 'Turf' },
    { id: 'mob-coral-breeze', name: 'Coral Breeze', runningStyle: 'Front', tier: 'regional', preferredSurface: 'Both' },
    { id: 'mob-crimson-clover', name: 'Crimson Clover', runningStyle: 'Late', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-dusk-serenade', name: 'Dusk Serenade', runningStyle: 'End', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-field-jasmine', name: 'Field Jasmine', runningStyle: 'Pace', tier: 'regional', preferredSurface: 'Dirt' },
    { id: 'mob-happy-meek', name: 'Happy Meek', runningStyle: 'Pace', tier: 'rival', preferredSurface: 'Both' },
    { id: 'mob-harbor-stride', name: 'Harbor Stride', runningStyle: 'Front', tier: 'regional', preferredSurface: 'Dirt' },
    { id: 'mob-little-cocon', name: 'Little Cocon', runningStyle: 'Late', tier: 'rival', preferredSurface: 'Turf' },
    { id: 'mob-maple-rhythm', name: 'Maple Rhythm', runningStyle: 'Pace', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-north-aster', name: 'North Aster', runningStyle: 'Late', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-pebble-dash', name: 'Pebble Dash', runningStyle: 'Front', tier: 'regional', preferredSurface: 'Dirt' },
    { id: 'mob-sand-lantern', name: 'Sand Lantern', runningStyle: 'Late', tier: 'regional', preferredSurface: 'Dirt' },
    { id: 'mob-silver-thistle', name: 'Silver Thistle', runningStyle: 'End', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-sunny-turn', name: 'Sunny Turn', runningStyle: 'Front', tier: 'regional', preferredSurface: 'Both' },
    { id: 'mob-velvet-hoof', name: 'Velvet Hoof', runningStyle: 'End', tier: 'regional', preferredSurface: 'Turf' },
    { id: 'mob-windward-bell', name: 'Windward Bell', runningStyle: 'Pace', tier: 'regional', preferredSurface: 'Turf' },
  ] satisfies MobRunnerDef[]
).sort((a, b) => a.name.localeCompare(b.name));

/**
 * Generates a realistic 12–18 runner race field grounded in official Umamusume
 * aptitudes (surface + distance), strongly prioritizing characters who have
 * obtained official SD chibi sprites before falling back to non-chibi official
 * contenders and surface-matched mob runners.
 */
export function generateRaceField(params: {
  race: RaceEvent;
  trainee: TraineeRecord;
  fieldSize: number;
  gradeTarget: number;
  rng: () => number;
}): { entries: RaceFieldEntry[]; notableRivalName?: string } {
  const { race, trainee, fieldSize, gradeTarget, rng } = params;
  const slotsNeeded = Math.max(1, fieldSize - 1);
  const chosenIds = new Set<string>([trainee.charId]);
  const entries: RaceFieldEntry[] = [];
  const raceDistMeters = parseRaceDistanceMeters(race.distance);
  const raceDistCat = getRaceDistanceCategory(raceDistMeters);

  // 1) Pull up to 3 historical winners/rivals if they are recruitable & race-compatible
  const historical = getHistoricalWinnersForRace(race.id);
  for (const h of historical) {
    if (entries.length >= Math.min(3, slotsNeeded)) break;
    if (!h.winnerCharId || chosenIds.has(h.winnerCharId)) continue;
    const ch = UMAMUSUME_CHARACTERS.find((c) => c.id === h.winnerCharId && isRecruitableUma(c));
    if (!ch) continue;
    const apt = getCharacterAptitudeForRace(ch.id, race.surface, raceDistCat);
    if (apt && !apt.isAcceptable) continue;
    chosenIds.add(ch.id);
    entries.push({
      name: ch.name,
      charId: ch.id,
      isMob: false,
      runningStyle: ch.runningStyle,
      estimatedScore: Math.round(gradeTarget + 8 + (rng() - 0.35) * 38),
    });
  }

  // 2) Boost explicitly documented rivals compatible with this race's surface & distance
  //    (Friends, roommates, or classmates who are NOT documented rivals are NOT boosted.)
  const documentedRivalIds = getDocumentedRivalsForCharacter(trainee.charId);
  const compatibleRivals = documentedRivalIds
    .filter((id) => !chosenIds.has(id))
    .map((id) => UMAMUSUME_CHARACTERS.find((c) => c.id === id && isRecruitableUma(c)))
    .filter((c): c is NonNullable<typeof c> => {
      if (!c) return false;
      const apt = getCharacterAptitudeForRace(c.id, race.surface, raceDistCat);
      return Boolean(apt?.isAcceptable);
    });

  // Sort chibi-ready rivals first within the shuffled rival subset
  const shuffledRivals = [
    ...shuffleWithRng(
      compatibleRivals.filter((c) => hasObtainedChibiSprite(c.id)),
      rng
    ),
    ...shuffleWithRng(
      compatibleRivals.filter((c) => !hasObtainedChibiSprite(c.id)),
      rng
    ),
  ];

  const maxRivalSlots = Math.min(
    race.grade === 'G1' ? 2 : race.grade === 'G2' ? 2 : 1,
    slotsNeeded - entries.length
  );
  let rivalsAdded = 0;
  for (const rv of shuffledRivals) {
    if (rivalsAdded >= maxRivalSlots) break;
    // Noticeably higher appearance rate (~70%) without forcing every race to be identical
    if (rng() > 0.7) continue;
    chosenIds.add(rv.id);
    entries.push({
      name: rv.name,
      charId: rv.id,
      isMob: false,
      runningStyle: rv.runningStyle,
      estimatedScore: Math.round(gradeTarget + 4 + (rng() - 0.4) * 38),
    });
    rivalsAdded++;
  }

  // 3) Fill remaining slots using aptitude-matched official Umamusume in priority tiers:
  //    Tier A: Obtained chibi + strong surface & distance aptitude (S/A/B/C)
  //    Tier B: Obtained chibi + acceptable surface & distance aptitude (D)
  //    Tier C: Non-chibi official + strong surface & distance aptitude (S/A/B/C)
  //    Tier D: Non-chibi official + acceptable surface & distance aptitude (D)
  const remainingOfficial = UMAMUSUME_CHARACTERS.filter(
    (c) => isRecruitableUma(c) && !chosenIds.has(c.id)
  );
  const tierAChibiStrong = shuffleWithRng(
    remainingOfficial.filter(
      (c) =>
        hasObtainedChibiSprite(c.id) &&
        Boolean(getCharacterAptitudeForRace(c.id, race.surface, raceDistCat)?.isStrong)
    ),
    rng
  );
  const tierBChibiAcceptable = shuffleWithRng(
    remainingOfficial.filter((c) => {
      if (!hasObtainedChibiSprite(c.id)) return false;
      const apt = getCharacterAptitudeForRace(c.id, race.surface, raceDistCat);
      return Boolean(apt && !apt.isStrong && apt.isAcceptable);
    }),
    rng
  );
  const tierCFallbackStrong = shuffleWithRng(
    remainingOfficial.filter(
      (c) =>
        !hasObtainedChibiSprite(c.id) &&
        Boolean(getCharacterAptitudeForRace(c.id, race.surface, raceDistCat)?.isStrong)
    ),
    rng
  );
  const tierDFallbackAcceptable = shuffleWithRng(
    remainingOfficial.filter((c) => {
      if (hasObtainedChibiSprite(c.id)) return false;
      const apt = getCharacterAptitudeForRace(c.id, race.surface, raceDistCat);
      return Boolean(apt && !apt.isStrong && apt.isAcceptable);
    }),
    rng
  );

  // Reserve modest score spread across the field so Debut/G3/G2/G1 balance remains realistic
  const candidatePool = [
    ...tierAChibiStrong,
    ...tierBChibiAcceptable,
    ...tierCFallbackStrong,
    ...tierDFallbackAcceptable,
  ];
  let poolIdx = 0;
  while (entries.length < slotsNeeded && poolIdx < candidatePool.length) {
    const ch = candidatePool[poolIdx++];
    if (chosenIds.has(ch.id)) continue;
    chosenIds.add(ch.id);
    // Lower-tier slots act as natural midpack/underdog contenders so difficulty matches race grade
    const rankSpreadBias = entries.length < 6 ? -6 : -14;
    entries.push({
      name: ch.name,
      charId: ch.id,
      isMob: false,
      runningStyle: ch.runningStyle,
      estimatedScore: Math.round(gradeTarget + rankSpreadBias + (rng() - 0.48) * 46),
    });
  }

  // 4) Fill any leftover gates only if aptitude-matched official runners run out
  const mobPool = GENERIC_MOB_RUNNERS.filter(
    (m) => m.preferredSurface === 'Both' || m.preferredSurface === race.surface
  );
  let mobIdx = 0;
  while (entries.length < slotsNeeded) {
    const mob = mobPool[mobIdx % mobPool.length] || GENERIC_MOB_RUNNERS[mobIdx % GENERIC_MOB_RUNNERS.length];
    mobIdx++;
    const tierBoost = mob.tier === 'rival' ? 8 : -16;
    entries.push({
      name: mob.name,
      isMob: true,
      runningStyle: mob.runningStyle,
      estimatedScore: Math.round(gradeTarget + tierBoost + (rng() - 0.5) * 48),
    });
  }

  const notableRival = entries.find((e) => !e.isMob)?.name;
  return { entries, notableRivalName: notableRival };
}
