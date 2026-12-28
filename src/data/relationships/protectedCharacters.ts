/**
 * Protected Characters Registry (Strictly A–Z).
 *
 * Identifies explicitly protected Junior Division (中等部) / grade-skipping young
 * students whose boundary protections strictly reject sexual or overt romantic
 * advances across DMs, plans, activities, and trainer interactions.
 *
 * Note: Sexual Interest was permanently removed from UmaX; this lightweight
 * registry exists solely for ongoing character boundary protection.
 */

export interface ProtectedCharacterEntry {
  charId: string;
  name: string;
  reason: string;
  source: string;
}

export const PROTECTED_CHARACTERS_LIST: ProtectedCharacterEntry[] = [
  {
    charId: 'almond-eye',
    name: 'Almond Eye',
    reason: 'Listed as an enrolled Junior Division (中等部 / 2nd-year middle school) student at Tracen Academy.',
    source: 'umamusume.wikiru.jp (中等部2年)',
  },
  {
    charId: 'biko-pegasus',
    name: 'Biko Pegasus',
    reason: 'Documented as an enrolled Junior Division (中等部) student at Tracen Academy.',
    source: 'atwiki.jp (中等部)',
  },
  {
    charId: 'haru-urara',
    name: 'Haru Urara',
    reason: 'Explicitly documented as a Junior Division (中等部) student and young student archetype.',
    source: 'umamusume.wikiru.jp (中等部) / Main story',
  },
  {
    charId: 'hishi-akebono',
    name: 'Hishi Akebono',
    reason: 'Explicitly documented as an enrolled Junior Division (中等部) student at Tracen Academy.',
    source: 'umamusume.wikiru.jp (中等部)',
  },
  {
    charId: 'mayano-top-gun',
    name: 'Mayano Top Gun',
    reason: 'Documented as an enrolled Junior Division (中等部) student at Tracen Academy.',
    source: 'kamigame.jp (中等部)',
  },
  {
    charId: 'nishino-flower',
    name: 'Nishino Flower',
    reason: 'Explicitly documented as a young prodigy who skipped grades into Junior Division (中等部).',
    source: 'umamusume.wikiru.jp (飛び級 / 中等部)',
  },
  {
    charId: 'sweep-tosho',
    name: 'Sweep Tosho',
    reason: 'Documented as an enrolled Junior Division (中等部) student at Tracen Academy.',
    source: 'umamusume.wikiru.jp (中等部)',
  },
  {
    charId: 'twin-turbo',
    name: 'Twin Turbo',
    reason: 'Documented as an enrolled Junior Division (中等部) student at Tracen Academy.',
    source: 'game8.jp (中等部)',
  },
];

export const PROTECTED_CHARACTER_IDS = new Set<string>(
  PROTECTED_CHARACTERS_LIST.map((p) => p.charId)
);

export const PROTECTED_CHARACTER_BY_ID: Record<string, ProtectedCharacterEntry> =
  Object.fromEntries(PROTECTED_CHARACTERS_LIST.map((p) => [p.charId, p]));

export function isProtectedCharacter(charId: string): boolean {
  return PROTECTED_CHARACTER_IDS.has(charId);
}
