/**
 * Umamusume-Inspired Skill Catalog (Gameplay Extension).
 *
 * Effects and categories mirror core Umamusume mechanics (GameTora):
 *   - Velocity, Acceleration, Recovery, Positioning, and Focus/Wit skills.
 *   - Requirements check running style, distance, surface, or stat thresholds.
 *   - Never contradicts canon character traits; unlocks via Skill Points earned in
 *     training, recreation, crane game hints, and races.
 */

import type { AptitudeRank, TraineeAptitudes, TraineeStats, TrainingStatKey } from '../../types/social.js';

export type SkillCategory = 'velocity' | 'acceleration' | 'recovery' | 'positioning' | 'focus';

export interface SkillDefinition {
  id: string;
  name: string;
  category: SkillCategory;
  rarity: 'common' | 'rare' | 'unique-style';
  cost: number;
  description: string;
  effectSummary: string;
  raceBonus: number;
  staminaSave?: number;
  preferredStyles?: Array<'Front' | 'Pace' | 'Late' | 'End'>;
  preferredDistances?: Array<'sprint' | 'mile' | 'medium' | 'long'>;
  preferredSurface?: 'turf' | 'dirt';
  minStat?: { stat: TrainingStatKey; value: number };
  minAptitude?: { key: keyof TraineeAptitudes; rank: AptitudeRank };
}

export const APTITUDE_ORDER: AptitudeRank[] = ['G', 'F', 'E', 'D', 'C', 'B', 'A', 'S'];

export function isAptitudeAtLeast(actual: AptitudeRank, required: AptitudeRank): boolean {
  return APTITUDE_ORDER.indexOf(actual) >= APTITUDE_ORDER.indexOf(required);
}

export const SKILLS_CATALOG: SkillDefinition[] = [
  {
    id: 'corner-adept',
    name: 'Corner Adept',
    category: 'velocity',
    rarity: 'common',
    cost: 90,
    description: 'Smoothly increases velocity on corners by tightening stride geometry.',
    effectSummary: '+Velocity on corners (all distances).',
    raceBonus: 32,
  },
  {
    id: 'professor-of-curvature',
    name: 'Professor of Curvature',
    category: 'velocity',
    rarity: 'rare',
    cost: 165,
    description: 'Mastered corner technique that preserves blistering speed around every bend.',
    effectSummary: 'Strong +Velocity on corners (all styles).',
    raceBonus: 62,
    minStat: { stat: 'speed', value: 360 },
  },
  {
    id: 'corner-recovery',
    name: 'Corner Recovery',
    category: 'recovery',
    rarity: 'common',
    cost: 95,
    description: 'Efficiently relaxes shoulders through turns to restore a small reserve of stamina.',
    effectSummary: 'Restores small HP/Stamina mid-race.',
    raceBonus: 24,
    staminaSave: 45,
  },
  {
    id: 'swinging-maestro',
    name: 'Swinging Maestro',
    category: 'recovery',
    rarity: 'rare',
    cost: 175,
    description: 'Graceful breathing rhythm through corners yielding substantial stamina recovery.',
    effectSummary: 'Restores major HP/Stamina on turns.',
    raceBonus: 48,
    staminaSave: 95,
    minStat: { stat: 'stamina', value: 340 },
  },
  {
    id: 'focus',
    name: 'Focus',
    category: 'focus',
    rarity: 'common',
    cost: 80,
    description: 'Steadies nerves in the starting gate to shorten start-gate delays.',
    effectSummary: 'Improves start timing & reduces Rushed risk.',
    raceBonus: 26,
  },
  {
    id: 'concentration',
    name: 'Concentration',
    category: 'focus',
    rarity: 'rare',
    cost: 150,
    description: 'Unshakable pre-race focus preventing clumsy breaks and early panic.',
    effectSummary: 'Elite gate break & Rushed resistance.',
    raceBonus: 54,
    minStat: { stat: 'wit', value: 340 },
  },
  {
    id: 'straightaway-adept',
    name: 'Straightaway Adept',
    category: 'velocity',
    rarity: 'common',
    cost: 90,
    description: 'Extends stride length cleanly on straightaways to build momentum.',
    effectSummary: '+Velocity on straights.',
    raceBonus: 32,
  },
  {
    id: 'slipstream',
    name: 'Slipstream',
    category: 'positioning',
    rarity: 'common',
    cost: 85,
    description: 'Drafts directly behind a rival to reduce wind resistance mid-race.',
    effectSummary: '+Velocity & slight stamina saving behind rivals.',
    raceBonus: 30,
    staminaSave: 20,
  },
  {
    id: 'homestretch-haste',
    name: 'Homestretch Haste',
    category: 'acceleration',
    rarity: 'common',
    cost: 100,
    description: 'Shifts gears decisively entering the final home stretch.',
    effectSummary: '+Velocity in final straight.',
    raceBonus: 36,
  },
  {
    id: 'front-runner-savvy',
    name: 'Front Runner Savvy',
    category: 'positioning',
    rarity: 'common',
    cost: 90,
    description: 'Controls early pace with sharp spatial awareness when holding the lead.',
    effectSummary: 'Ideal for Front runners (+Wit/control).',
    raceBonus: 38,
    preferredStyles: ['Front'],
    minAptitude: { key: 'front', rank: 'B' },
  },
  {
    id: 'pace-chaser-corners',
    name: 'Pace Chaser Corners',
    category: 'velocity',
    rarity: 'common',
    cost: 95,
    description: 'Times corner pressure neatly behind the front pack before accelerating.',
    effectSummary: 'Ideal for Pace runners (+Velocity on bends).',
    raceBonus: 40,
    preferredStyles: ['Pace'],
    minAptitude: { key: 'pace', rank: 'B' },
  },
  {
    id: 'outer-swell',
    name: 'Outer Swell',
    category: 'velocity',
    rarity: 'common',
    cost: 95,
    description: 'Sweeps wide around traffic on the final corner without losing rhythm.',
    effectSummary: 'Ideal for Late surgers (+Final corner surge).',
    raceBonus: 40,
    preferredStyles: ['Late'],
    minAptitude: { key: 'late', rank: 'B' },
  },
  {
    id: 'straightaway-spurt',
    name: 'Straightaway Spurt',
    category: 'acceleration',
    rarity: 'unique-style',
    cost: 135,
    description: 'Explosive late acceleration as soon as the final straight opens up.',
    effectSummary: 'Ideal for End closers (+Last Spurt accel).',
    raceBonus: 58,
    preferredStyles: ['End'],
    minAptitude: { key: 'end', rank: 'B' },
  },
  {
    id: 'sprint-turbo',
    name: 'Sprint Turbo',
    category: 'acceleration',
    rarity: 'rare',
    cost: 155,
    description: 'Blistering short-burst acceleration tailored for Sprint specialists.',
    effectSummary: 'Strong +Acceleration in Sprint races.',
    raceBonus: 62,
    preferredDistances: ['sprint'],
    minAptitude: { key: 'sprint', rank: 'B' },
  },
  {
    id: 'mile-maestro',
    name: 'Mile Shifting Gears',
    category: 'velocity',
    rarity: 'common',
    cost: 105,
    description: 'Maintains razor-sharp cadence across high-tempo Mile races.',
    effectSummary: '+Velocity in Mile races.',
    raceBonus: 44,
    preferredDistances: ['mile'],
    minAptitude: { key: 'mile', rank: 'B' },
  },
  {
    id: 'medium-strategist',
    name: 'Medium Straightaways',
    category: 'velocity',
    rarity: 'common',
    cost: 105,
    description: 'Balances cruise pace and surge timing cleanly across classic 2000–2400m tests.',
    effectSummary: '+Velocity in Medium races.',
    raceBonus: 44,
    preferredDistances: ['medium'],
    minAptitude: { key: 'medium', rank: 'B' },
  },
  {
    id: 'cooldown',
    name: 'Cooldown',
    category: 'recovery',
    rarity: 'rare',
    cost: 165,
    description: 'Disciplined mid-race respiration tailored for grueling Long distance classics.',
    effectSummary: 'Major HP/Stamina recovery in Long races.',
    raceBonus: 50,
    staminaSave: 110,
    preferredDistances: ['long'],
    minAptitude: { key: 'long', rank: 'B' },
  },
  {
    id: 'turf-poise',
    name: 'Turf Poise',
    category: 'positioning',
    rarity: 'common',
    cost: 90,
    description: 'Clean footwork tuned for high-traction turf courses.',
    effectSummary: '+Efficiency on Turf tracks.',
    raceBonus: 36,
    preferredSurface: 'turf',
    minAptitude: { key: 'turf', rank: 'B' },
  },
  {
    id: 'sand-stride',
    name: 'Dirt Stride',
    category: 'acceleration',
    rarity: 'common',
    cost: 90,
    description: 'Powerful drive through loose sand to eliminate wasted footing.',
    effectSummary: '+Acceleration on Dirt tracks.',
    raceBonus: 38,
    preferredSurface: 'dirt',
    minAptitude: { key: 'dirt', rank: 'B' },
  },
  {
    id: 'high-lander',
    name: 'Highlander Grit',
    category: 'acceleration',
    rarity: 'common',
    cost: 105,
    description: 'Drives upward through steep finishes like Nakayama and Hanshin with unrelenting guts.',
    effectSummary: '+Power & uphill final push.',
    raceBonus: 42,
    minStat: { stat: 'power', value: 300 },
  },
  {
    id: 'in-body-and-mind',
    name: 'In Body and Mind',
    category: 'velocity',
    rarity: 'rare',
    cost: 180,
    description: 'Unites physical conditioning and mental resolve for a surging final stretch.',
    effectSummary: 'Huge +Velocity in the Last Spurt.',
    raceBonus: 70,
    minStat: { stat: 'guts', value: 320 },
  },
];

export const SKILL_BY_ID: Record<string, SkillDefinition> = Object.fromEntries(
  SKILLS_CATALOG.map((s) => [s.id, s])
);

export function canLearnSkill(
  skill: SkillDefinition,
  stats: TraineeStats,
  aptitudes: TraineeAptitudes,
  skillPoints: number,
  alreadyLearned: string[]
): { ok: boolean; reason?: string } {
  if (alreadyLearned.includes(skill.id)) {
    return { ok: false, reason: 'Already learned.' };
  }
  if (skillPoints < skill.cost) {
    return { ok: false, reason: `Needs ${skill.cost} SP (have ${skillPoints} SP).` };
  }
  if (skill.minStat && stats[skill.minStat.stat] < skill.minStat.value) {
    return {
      ok: false,
      reason: `Requires ${skill.minStat.stat.toUpperCase()} ${skill.minStat.value}+.`,
    };
  }
  if (skill.minAptitude && !isAptitudeAtLeast(aptitudes[skill.minAptitude.key], skill.minAptitude.rank)) {
    return {
      ok: false,
      reason: `Requires ${skill.minAptitude.key.toUpperCase()} aptitude ${skill.minAptitude.rank}+.`,
    };
  }
  return { ok: true };
}
