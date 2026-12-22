export interface ChemistryPreset {
  tag: string;
  minBond: number;
}

/**
 * Bond-gated manual chemistry presets.
 * NOTE: AI-earned dynamic relationship labels (e.g. "Intimate Partners",
 * "Secret Lovers and Rivals", "Flustered Frenemies") are NEVER locked,
 * filtered, or overwritten by this table — they always display normally.
 */
export const CHEMISTRY_PRESETS: ChemistryPreset[] = [
  // Always unlocked (0%+)
  { tag: 'Online Strangers', minBond: 0 },
  { tag: 'Acquaintance', minBond: 0 },
  { tag: 'Rivals', minBond: 0 },
  { tag: 'Fierce Rivals', minBond: 0 },
  { tag: 'Enemies', minBond: 0 },
  // 15%+ bond
  { tag: 'Friends', minBond: 15 },
  { tag: 'Mentor', minBond: 15 },
  { tag: 'Mentee', minBond: 15 },
  // 35%+ bond
  { tag: 'Close Friends', minBond: 35 },
  { tag: 'Besties', minBond: 35 },
  // 50%+ bond
  { tag: 'Spicy', minBond: 50 },
  { tag: 'Crush', minBond: 50 },
  // 70%+ bond
  { tag: 'Lovers', minBond: 70 },
];

export const CUSTOM_CHEMISTRY_MIN_BOND = 70;

export function getPresetMinBond(tag: string): number {
  const found = CHEMISTRY_PRESETS.find(
    (p) => p.tag.toLowerCase() === tag.trim().toLowerCase()
  );
  return found ? found.minBond : 0;
}

export function isPresetUnlocked(tag: string, affinity: number): boolean {
  return affinity >= getPresetMinBond(tag);
}

export function isCustomChemistryUnlocked(affinity: number): boolean {
  return affinity >= CUSTOM_CHEMISTRY_MIN_BOND;
}
