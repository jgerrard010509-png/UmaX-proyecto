/**
 * Umamusume-Inspired Skill & Evolved Skill Catalog (Gameplay Extension).
 *
 * Grounded in GameTora mechanics:
 *   - Velocity, Acceleration, Recovery, Positioning, and Focus/Wit skills.
 *   - Evolved Skills upgrade qualifying learned skills once stat/win/bond thresholds are met.
 *   - Includes English names & accurate condition metadata (never invents canon lore).
 */

import type { AptitudeRank, TraineeAptitudes, TraineeStats, TrainingStatKey } from '../../types/social.js';

export type SkillCategory = 'velocity' | 'acceleration' | 'recovery' | 'positioning' | 'focus';

export interface SkillDefinition {
  id: string;
  name: string;
  jpHint?: string;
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

export interface EvolvedSkillDefinition {
  id: string;
  baseSkillId: string;
  name: string;
  description: string;
  effectSummary: string;
  raceBonus: number;
  staminaSave?: number;
  evolutionCostSp: number;
  requiredWins?: number;
  requiredStat?: { stat: TrainingStatKey; value: number };
  preferredStyles?: Array<'Front' | 'Pace' | 'Late' | 'End'>;
  preferredDistances?: Array<'sprint' | 'mile' | 'medium' | 'long'>;
  preferredCharIds?: string[]; // Optional character-flavored evolution
  conditionText: string;
}

export const APTITUDE_ORDER: AptitudeRank[] = ['G', 'F', 'E', 'D', 'C', 'B', 'A', 'S'];

export function isAptitudeAtLeast(actual: AptitudeRank, required: AptitudeRank): boolean {
  return APTITUDE_ORDER.indexOf(actual) >= APTITUDE_ORDER.indexOf(required);
}

export const SKILLS_CATALOG: SkillDefinition[] = [
  {
    id: 'corner-adept',
    name: 'Corner Adept',
    jpHint: 'コーナー巧者○',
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
    jpHint: '弧線のプロフェッサー',
    category: 'velocity',
    rarity: 'rare',
    cost: 165,
    description: 'Mastered corner technique that preserves blistering speed around every bend.',
    effectSummary: 'Strong +Velocity on corners (all styles).',
    raceBonus: 62,
    minStat: { stat: 'speed', value: 320 },
  },
  {
    id: 'corner-recovery',
    name: 'Corner Recovery',
    jpHint: 'コーナー回復○',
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
    jpHint: '円弧のマエストロ',
    category: 'recovery',
    rarity: 'rare',
    cost: 170,
    description: 'Graceful breathing rhythm through corners yielding substantial stamina recovery.',
    effectSummary: 'Restores major HP/Stamina on turns.',
    raceBonus: 48,
    staminaSave: 105,
    minStat: { stat: 'stamina', value: 300 },
  },
  {
    id: 'focus',
    name: 'Focus',
    jpHint: '集中力',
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
    jpHint: 'コンセントレーション',
    category: 'focus',
    rarity: 'rare',
    cost: 150,
    description: 'Unshakable pre-race focus preventing clumsy breaks and early panic.',
    effectSummary: 'Elite gate break & strong Rushed resistance.',
    raceBonus: 54,
    minStat: { stat: 'wit', value: 300 },
  },
  {
    id: 'straightaway-adept',
    name: 'Straightaway Adept',
    jpHint: '直線巧者',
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
    jpHint: 'スリップストリーム',
    category: 'positioning',
    rarity: 'common',
    cost: 85,
    description: 'Drafts directly behind a rival to reduce wind resistance mid-race.',
    effectSummary: '+Velocity & slight stamina saving behind rivals.',
    raceBonus: 30,
    staminaSave: 24,
  },
  {
    id: 'homestretch-haste',
    name: 'Homestretch Haste',
    jpHint: '末脚',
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
    jpHint: '逃げのコツ○',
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
    id: 'escape-artist',
    name: 'Escape Artist',
    jpHint: '脱出術',
    category: 'velocity',
    rarity: 'rare',
    cost: 160,
    description: 'Breaks away cleanly on the middle bend to keep pursuers chasing shadows.',
    effectSummary: 'Strong mid-race surge for Front runners.',
    raceBonus: 60,
    preferredStyles: ['Front'],
    minAptitude: { key: 'front', rank: 'A' },
  },
  {
    id: 'pace-chaser-corners',
    name: 'Pace Chaser Corners',
    jpHint: '先行コーナー○',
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
    id: 'speed-star',
    name: 'Speed Star',
    jpHint: 'スピードスター',
    category: 'velocity',
    rarity: 'rare',
    cost: 165,
    description: 'Surges decisively out of the final corner to seize control from the tracking pack.',
    effectSummary: 'Strong final-corner surge for Pace runners.',
    raceBonus: 62,
    preferredStyles: ['Pace'],
    minAptitude: { key: 'pace', rank: 'A' },
  },
  {
    id: 'outer-swell',
    name: 'Outer Swell',
    jpHint: '外差し準備',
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
    id: 'furious-feat',
    name: 'Furious Feat',
    jpHint: '豪脚',
    category: 'acceleration',
    rarity: 'rare',
    cost: 165,
    description: 'Ignites late acceleration when breaking out of the midfield pack.',
    effectSummary: 'High acceleration surge for Late surgers.',
    raceBonus: 64,
    preferredStyles: ['Late'],
    minAptitude: { key: 'late', rank: 'A' },
  },
  {
    id: 'straightaway-spurt',
    name: 'Straightaway Spurt',
    jpHint: '直線一気',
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
    id: 'encroaching-shadow',
    name: 'Encroaching Shadow',
    jpHint: '迫る影',
    category: 'acceleration',
    rarity: 'rare',
    cost: 175,
    description: 'Unstoppable closing kick launched seamlessly from the rear entering the stretch.',
    effectSummary: 'Elite Last Spurt accel for End closers.',
    raceBonus: 72,
    preferredStyles: ['End'],
    minAptitude: { key: 'end', rank: 'A' },
  },
  {
    id: 'sprint-turbo',
    name: 'Sprint Turbo',
    jpHint: 'スプリントターボ',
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
    jpHint: 'ギアチェンジ',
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
    jpHint: '中距離直線○',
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
    id: 'killer-tunes',
    name: 'Killer Tunes',
    jpHint: 'キラーチューン',
    category: 'velocity',
    rarity: 'rare',
    cost: 160,
    description: 'High-tempo mid-race rhythm that steals momentum on 2000–2400m classics.',
    effectSummary: 'Strong mid-race +Velocity in Medium races.',
    raceBonus: 62,
    preferredDistances: ['medium'],
    minAptitude: { key: 'medium', rank: 'A' },
  },
  {
    id: 'long-stride',
    name: 'Long Straightaways',
    jpHint: '長距離直線○',
    category: 'velocity',
    rarity: 'common',
    cost: 105,
    description: 'Conserves rhythm on lengthy backstretches while steadily pressing rivals.',
    effectSummary: '+Velocity & composure in Long races.',
    raceBonus: 46,
    staminaSave: 30,
    preferredDistances: ['long'],
    minAptitude: { key: 'long', rank: 'B' },
  },
  {
    id: 'cooldown',
    name: 'Cooldown',
    jpHint: 'クールダウン',
    category: 'recovery',
    rarity: 'rare',
    cost: 165,
    description: 'Disciplined mid-race respiration tailored for grueling Long distance classics.',
    effectSummary: 'Major HP/Stamina recovery in Long races.',
    raceBonus: 54,
    staminaSave: 120,
    preferredDistances: ['long'],
    minAptitude: { key: 'long', rank: 'B' },
  },
  {
    id: 'breath-of-fresh-air',
    name: 'Breath of Fresh Air',
    jpHint: '好転一息',
    category: 'recovery',
    rarity: 'rare',
    cost: 155,
    description: 'Resets breathing sharply along the straightway to refill stamina reserves.',
    effectSummary: 'Major HP/Stamina recovery on straightaways.',
    raceBonus: 44,
    staminaSave: 100,
    minStat: { stat: 'stamina', value: 260 },
  },
  {
    id: 'turf-poise',
    name: 'Turf Poise',
    jpHint: '良バ場○',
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
    id: 'wet-track-savvy',
    name: 'Wet Track Resilience',
    jpHint: '道悪○',
    category: 'positioning',
    rarity: 'common',
    cost: 95,
    description: 'Maintains grip and balance even when Soft or Heavy rain slows the going.',
    effectSummary: 'Mitigates Soft/Heavy track penalties.',
    raceBonus: 38,
    staminaSave: 25,
  },
  {
    id: 'sand-stride',
    name: 'Dirt Stride',
    jpHint: 'ダート直線○',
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
    jpHint: '登山家',
    category: 'acceleration',
    rarity: 'common',
    cost: 105,
    description: 'Drives upward through steep finishes like Nakayama and Hanshin with unrelenting guts.',
    effectSummary: '+Power & uphill final push.',
    raceBonus: 42,
    minStat: { stat: 'power', value: 260 },
  },
  {
    id: 'in-body-and-mind',
    name: 'In Body and Mind',
    jpHint: '全身全霊',
    category: 'velocity',
    rarity: 'rare',
    cost: 180,
    description: 'Unites physical conditioning and mental resolve for a surging final stretch.',
    effectSummary: 'Huge +Velocity in the Last Spurt.',
    raceBonus: 70,
    minStat: { stat: 'guts', value: 280 },
  },
  {
    id: 'iron-resolve',
    name: 'Iron Resolve',
    jpHint: '根幹距離○',
    category: 'positioning',
    rarity: 'common',
    cost: 90,
    description: 'Dependable pacing rhythm over classic championship distances (1600/2000/2400/3200m).',
    effectSummary: 'Consistent stamina & mid-race stability.',
    raceBonus: 34,
    staminaSave: 35,
  },
  {
    id: 'unshakable-stance',
    name: 'Unshakable Stance',
    jpHint: 'ノンストップガール',
    category: 'acceleration',
    rarity: 'rare',
    cost: 170,
    description: 'Refuses to lose stride when traffic opens up on the final bend.',
    effectSummary: 'Explosive final-corner acceleration in traffic.',
    raceBonus: 66,
    minStat: { stat: 'power', value: 300 },
  },
];

export const EVOLVED_SKILLS_CATALOG: EvolvedSkillDefinition[] = [
  {
    id: 'evo-symphony-of-curves',
    baseSkillId: 'professor-of-curvature',
    name: 'Master of Every Bend',
    description: 'Evolved Professor of Curvature — effortless speed retention around sweeping corners.',
    effectSummary: 'Evolved: +92 Velocity bonus on bends.',
    raceBonus: 92,
    evolutionCostSp: 80,
    requiredWins: 2,
    requiredStat: { stat: 'speed', value: 420 },
    conditionText: 'Requires Professor of Curvature, 2+ wins, and Speed 420+.',
  },
  {
    id: 'evo-blue-rose-respiration',
    baseSkillId: 'swinging-maestro',
    name: 'Blue Rose Tempo',
    description: 'Evolved Swinging Maestro — serene, unflinching stamina recovery suited for grueling Long turf.',
    effectSummary: 'Evolved: +72 Velocity & +160 Stamina recovery.',
    raceBonus: 72,
    staminaSave: 160,
    evolutionCostSp: 80,
    requiredWins: 1,
    requiredStat: { stat: 'stamina', value: 360 },
    preferredCharIds: ['rice-shower', 'mejiro-bright', 'mejiro-mcqueen', 'super-creek'],
    conditionText: 'Requires Swinging Maestro, 1+ win, and Stamina 360+.',
  },
  {
    id: 'evo-absolute-resolve',
    baseSkillId: 'in-body-and-mind',
    name: 'Unbroken Spirit',
    description: 'Evolved In Body and Mind — overwhelming final-stretch conviction when the finish line beckons.',
    effectSummary: 'Evolved: +105 Last Spurt Velocity bonus.',
    raceBonus: 105,
    evolutionCostSp: 90,
    requiredWins: 3,
    requiredStat: { stat: 'guts', value: 340 },
    conditionText: 'Requires In Body and Mind, 3+ wins, and Guts 340+.',
  },
  {
    id: 'evo-glacial-calm',
    baseSkillId: 'cooldown',
    name: 'Silent Stayer’s Cadence',
    description: 'Evolved Cooldown — turns 2500m–3600m marathons into a controlled symphony.',
    effectSummary: 'Evolved: +80 Score & +175 Stamina recovery in Long races.',
    raceBonus: 80,
    staminaSave: 175,
    evolutionCostSp: 80,
    requiredWins: 1,
    preferredDistances: ['long'],
    conditionText: 'Requires Cooldown and 1+ career win.',
  },
  {
    id: 'evo-zero-doubt',
    baseSkillId: 'concentration',
    name: 'Diamond Gate Focus',
    description: 'Evolved Concentration — practically eliminates start delays and early panic.',
    effectSummary: 'Evolved: +82 Race poise & elite Rushed immunity.',
    raceBonus: 82,
    evolutionCostSp: 70,
    requiredWins: 1,
    requiredStat: { stat: 'wit', value: 340 },
    conditionText: 'Requires Concentration, 1+ win, and Wit 340+.',
  },
  {
    id: 'evo-starlight-breakaway',
    baseSkillId: 'speed-star',
    name: 'Crown Breakaway',
    description: 'Evolved Speed Star — slices cleanly away from the tracking pack coming off the final turn.',
    effectSummary: 'Evolved: +95 final-corner Velocity for Pace runners.',
    raceBonus: 95,
    evolutionCostSp: 80,
    requiredWins: 2,
    preferredStyles: ['Pace'],
    conditionText: 'Requires Speed Star and 2+ wins.',
  },
  {
    id: 'evo-twilight-shadow',
    baseSkillId: 'encroaching-shadow',
    name: 'Eclipse Closing Strike',
    description: 'Evolved Encroaching Shadow — ferocious straightaway ignition from deep in the pack.',
    effectSummary: 'Evolved: +104 closing acceleration for End closers.',
    raceBonus: 104,
    evolutionCostSp: 85,
    requiredWins: 2,
    preferredStyles: ['End'],
    conditionText: 'Requires Encroaching Shadow and 2+ wins.',
  },
];

export const SKILL_BY_ID: Record<string, SkillDefinition> = Object.fromEntries(
  SKILLS_CATALOG.map((s) => [s.id, s])
);

export const EVOLVED_SKILL_BY_ID: Record<string, EvolvedSkillDefinition> = Object.fromEntries(
  EVOLVED_SKILLS_CATALOG.map((e) => [e.id, e])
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

export function canEvolveSkill(
  evo: EvolvedSkillDefinition,
  params: {
    stats: TraineeStats;
    skillPoints: number;
    learnedSkillIds: string[];
    evolvedSkillIds: string[];
    totalWins: number;
  }
): { ok: boolean; reason?: string } {
  if (params.evolvedSkillIds.includes(evo.id)) {
    return { ok: false, reason: 'Already evolved.' };
  }
  if (!params.learnedSkillIds.includes(evo.baseSkillId)) {
    const baseName = SKILL_BY_ID[evo.baseSkillId]?.name || evo.baseSkillId;
    return { ok: false, reason: `Learn ${baseName} first.` };
  }
  if (evo.requiredWins && params.totalWins < evo.requiredWins) {
    return { ok: false, reason: `Needs ${evo.requiredWins} race win${evo.requiredWins === 1 ? '' : 's'}.` };
  }
  if (evo.requiredStat && params.stats[evo.requiredStat.stat] < evo.requiredStat.value) {
    return {
      ok: false,
      reason: `Requires ${evo.requiredStat.stat.toUpperCase()} ${evo.requiredStat.value}+.`,
    };
  }
  if (params.skillPoints < evo.evolutionCostSp) {
    return { ok: false, reason: `Needs ${evo.evolutionCostSp} SP.` };
  }
  return { ok: true };
}
