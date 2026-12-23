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

import { getRaceById } from '../data/racesLorebook';
import type { RaceParticipationRecord, RaceParticipationStatus } from '../types/social';

export type { RaceParticipationRecord, RaceParticipationStatus };

/**
 * Formats a concise memory note ONLY when an actual recorded race participation
 * outcome exists for a character in the current universe.
 */
export function buildRaceOutcomeMemory(record: RaceParticipationRecord, simDateLabel?: string): string {
  const race = getRaceById(record.raceId);
  const raceName = race?.name || record.raceId;
  const purse = race?.purseYen && race.purseYen.startsWith('¥') ? ` (1st prize ${race.purseYen})` : '';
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
    const race = getRaceById(raceId);
    const label = race ? `${race.name} (${race.grade})` : raceId;
    const participants = list.map((r) => {
      const name = charNameLookup(r.charId);
      const pos = r.finishPosition ? `#${r.finishPosition}` : r.status;
      const prize = r.status === 'won' && race?.purseYen?.startsWith('¥') ? ` [earned ${race.purseYen}]` : '';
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
