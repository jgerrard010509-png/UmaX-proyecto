/**
 * Race Participation & Official Results Helper Layer (Universe-Isolated).
 *
 * Architectural boundary:
 *   UmaX does NOT include a full physics/RNG race simulation engine.
 *   Instead, this module provides clean, honest participation tracking and
 *   verified-result context so that:
 *     - Only explicitly recorded participants receive participant-specific reactions.
 *     - Winners and prize money strictly match recorded results (never invented).
 *     - Race memories stay isolated inside each universe's `worldState.raceRecords`
 *       and each character's own `relation.memories`.
 */

import { getRaceGradeLabel } from '../data/racesLorebook.js';
import { getAnyRaceById } from '../data/trainer/internationalRaces.js';
import type { RaceParticipationRecord, RaceParticipationStatus } from '../types/social.js';

export type { RaceParticipationRecord, RaceParticipationStatus };

/**
 * Formats a concise memory note ONLY when an actual recorded race participation
 * outcome exists for a character in the current universe.
 */
export function buildRaceOutcomeMemory(record: RaceParticipationRecord, simDateLabel?: string): string {
  const race = getAnyRaceById(record.raceId);
  const raceName = race?.name || record.raceId;
  const purseStr = race?.purseDisplay || (race?.purseYen?.startsWith('¥') ? race.purseYen : '');
  const purse = purseStr ? ` (1st prize ${purseStr})` : '';
  const datePart = simDateLabel ? ` on ${simDateLabel}` : '';

  switch (record.status) {
    case 'won':
      return `Won ${raceName}${purse}${datePart}.`;
    case 'placed':
      return `Placed ${record.finishPosition ? `#${record.finishPosition} ` : ''}in ${raceName}${datePart}.`;
    case 'lost':
      return `Fell short in ${raceName}${record.finishPosition ? ` (#${record.finishPosition})` : ''}${datePart}.`;
    case 'finished':
      return `Finished ${raceName}${record.finishPosition ? ` (#${record.finishPosition})` : ''}${datePart}.`;
    case 'participating':
      return `Competing in ${raceName}${datePart}.`;
    case 'scheduled':
    default:
      return `Entered for ${raceName}${datePart}.`;
  }
}

/**
 * Summarizes recorded universe race results strictly for prompt injection,
 * ensuring AI never fabricates winners or attributes results to non-participants.
 */
export function summarizeRecordedRaceResults(
  records: Record<string, RaceParticipationRecord[]> | undefined,
  charNameLookup: (charId: string) => string
): string {
  if (!records) return '';
  const entries: string[] = [];

  for (const [raceId, list] of Object.entries(records)) {
    if (!Array.isArray(list) || list.length === 0) continue;
    const race = getAnyRaceById(raceId);
    const gradeLabel = race ? getRaceGradeLabel(race.grade, race.country) : '';
    const label = race ? `${race.name} (${gradeLabel})` : raceId;
    const participants = list.map((r) => {
      const name = charNameLookup(r.charId);
      const pos = r.finishPosition ? `#${r.finishPosition}` : r.status;
      const purseStr = race?.purseDisplay || (race?.purseYen?.startsWith('¥') ? race.purseYen : '');
      const prize = r.status === 'won' && purseStr ? ` [earned ${purseStr}]` : '';
      return `${name}: ${pos}${prize}`;
    });
    entries.push(`${label} — ${participants.join(', ')}`);
  }

  return entries.slice(0, 4).join(' | ');
}

/**
 * Filters a character's personal participation status for a specific race
 * (returns null if she is NOT registered in that race).
 */
export function getCharacterRaceStatus(
  records: Record<string, RaceParticipationRecord[]> | undefined,
  raceId: string,
  charId: string
): RaceParticipationRecord | null {
  const list = records?.[raceId];
  if (!Array.isArray(list)) return null;
  return list.find((r) => r.charId === charId) || null;
}

/**
 * Returns only characters officially participating in a given race in this universe.
 */
export function getRaceParticipants(
  records: Record<string, RaceParticipationRecord[]> | undefined,
  raceId: string
): RaceParticipationRecord[] {
  const list = records?.[raceId];
  if (!Array.isArray(list)) return [];
  return list.filter((r) => r.status !== 'scheduled' || Boolean(r.charId));
}

/**
 * Returns IDs of races that have at least one confirmed finished/won/placed/lost
 * result recorded inside the current UmaX universe.
 */
export function getConfirmedRaceIds(
  records: Record<string, RaceParticipationRecord[]> | undefined
): string[] {
  if (!records) return [];
  const ids: string[] = [];
  for (const [raceId, list] of Object.entries(records)) {
    if (!Array.isArray(list)) continue;
    if (
      list.some(
        (r) =>
          r.status === 'won' ||
          r.status === 'placed' ||
          r.status === 'lost' ||
          r.status === 'finished'
      )
    ) {
      ids.push(raceId);
    }
  }
  return ids;
}

/**
 * Builds a structured prompt summary for post-race recap waves, strictly grounded
 * in confirmed simulation outcomes (never overwriting real-world historical winners).
 */
export function buildPostRaceReactionPromptContext(
  raceId: string,
  records: Record<string, RaceParticipationRecord[]> | undefined,
  charNameLookup: (charId: string) => string
): string | null {
  const race = getAnyRaceById(raceId);
  const participants = getRaceParticipants(records, raceId);
  if (!race || participants.length === 0) return null;

  const hasConfirmed = participants.some(
    (r) =>
      r.status === 'won' ||
      r.status === 'placed' ||
      r.status === 'lost' ||
      r.status === 'finished'
  );
  if (!hasConfirmed) return null;

  const winner = participants.find((r) => r.status === 'won');
  const others = participants.filter((r) => r !== winner);
  const purse = race.purseDisplay || (race.purseYen?.startsWith('¥') ? race.purseYen : 'standard URA purse');
  const gradeLabel = getRaceGradeLabel(race.grade, race.country);

  const lines = [
    `[CONFIRMED UMAX SIMULATION RACE RESULT — SEPARATE FROM REAL-WORLD HISTORY]`,
    `Race: ${race.name} (${gradeLabel}) · ${race.country || 'Japan'} · ${race.racetrack} ${race.surface} ${race.distance} · First-place purse: ${purse}`,
    winner
      ? `Confirmed winner: ${charNameLookup(winner.charId)}${winner.finishPosition ? ` (#${winner.finishPosition})` : ''}`
      : `Confirmed winner: Not recorded (do NOT invent one!)`,
    others.length > 0
      ? `Other recorded competitors: ${others
          .map((o) => `${charNameLookup(o.charId)} (${o.status}${o.finishPosition ? ` #${o.finishPosition}` : ''})`)
          .join(', ')}`
      : `Other recorded competitors: None explicitly logged.`,
    `Reaction guidance: Winner celebrates authentically in her own voice/personality (never fixed templates), defeated rivals respond naturally (grit, pride, rematch vows, reflection), teammates/friends & fans react, and a sports journalist covers the recap and prize purse. Do NOT overwrite real-world historical records.`,
  ];

  return lines.join('\n');
}
