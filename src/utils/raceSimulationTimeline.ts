/**
 * Deterministic Umamusume-Style Race Simulation Timeline Compiler.
 *
 * CRITICAL GUARANTEE:
 *   This module is strictly a visual presentation layer over the authoritative
 *   `RaceDayOutcome` produced by `simulateRaceDay` in `trainerEngine.ts`.
 *   It NEVER re-rolls outcomes, NEVER modifies placements, NEVER invents skills,
 *   and NEVER injects historical incidents (such as Gold Ship 2015 or Orfevre 2012).
 *
 *   Skipping at any moment produces the exact same winner, order, margins,
 *   triggered skills, and rewards as watching the full simulation to completion.
 */

import { getCharacterById } from '../data/characters.js';
import { GAMETORA_META } from '../data/gametoraMeta.js';
import {
  getRaceDistanceCategory,
  parseRaceDistanceMeters,
} from '../data/racesLorebook.js';
import { getCharacterSpriteAsset } from '../data/trainer/characterAssets.js';
import {
  EVOLVED_SKILLS_CATALOG,
  SKILLS_CATALOG,
  type SkillCategory,
} from '../data/trainer/skillsCatalog.js';
import type {
  RaceConditions,
  RaceDayOutcome,
  RaceFieldEntry,
  RunningStyle,
} from '../types/social.js';
import { getRacetrackHandedness } from './trainerEngine.js';

export type RaceCameraAngle =
  | 'gate'
  | 'side'
  | 'wide'
  | 'corner'
  | 'front'
  | 'closeup'
  | 'stretch'
  | 'finish';

export type RacePhase =
  | 'starting-gate'
  | 'early'
  | 'middle'
  | 'corner'
  | 'late-corner'
  | 'final-stretch'
  | 'photo-finish'
  | 'finished';

export interface RaceRunnerAssets {
  primaryColor: string;
  secondaryColor: string;
  chibiSheetUrl?: string;
  chibiSheetRows: number;
  racingPortraitUrl?: string;
  fullRacingArtUrl?: string;
  iconUrl?: string;
  monogram: string;
  hasOfficialChibi: boolean;
  isChibiPending: boolean;
  visualTier: 'official-chibi' | 'official-racing-portrait' | 'official-icon' | 'mob-silks' | 'emblem-fallback';
}

export interface RaceParticipantPlan {
  runnerId: string;
  gateNumber: number; // 1..fieldSize
  name: string;
  charId?: string;
  isPlayer: boolean;
  isMob: boolean;
  runningStyle: RunningStyle;
  estimatedScore: number;
  finishPosition: number; // Exact rank from engine outcome (handles ties cleanly)
  rankIndex: number; // 0-based order matching fullFieldOrder
  isTied: boolean;
  finalMarginProgress: number; // Small visual offset behind leader at finish (0 for 1st)
  marginLabel: string; // e.g. "Winner", "Neck", "1/2 L", "2 L", "DH"
  baseLane: number; // 0 (inner rail) .. 1 (outer rail)
  strideFreqHz: number;
  stridePhase: number;
  assets: RaceRunnerAssets;
  // Deterministic trajectory parameters derived strictly from seed + runningStyle + engine flags
  seed: number;
  earlyOffset: number;
  midOffset: number;
  lateKick: number;
  waveAmp: number;
  waveFreq: number;
  targetFinishT: number; // Exact normalized time runner crosses finish line (1.0 = winner at 0.94)
}

export interface ScheduledSkillCue {
  id: string;
  rawName: string;
  displayName: string;
  jpHint?: string;
  isEvolved: boolean;
  rarity: 'common' | 'rare' | 'unique-style' | 'evolved';
  category: SkillCategory;
  effectSummary: string;
  startTime: number; // normalized 0..1
  endTime: number; // normalized 0..1
  runnerId: string;
  runnerName: string;
}

export interface ScheduledCameraCut {
  angle: RaceCameraAngle;
  label: string;
  startTime: number;
  endTime: number;
  focusRunnerId?: string;
  reason?: string;
}

export type RaceTrackSection = 'homestretch' | 'turn-1' | 'backstretch' | 'final-turn';

export interface TrackWorldPoint {
  x: number; // Normalized stadium X (center = 0)
  y: number; // Normalized stadium Y (center = 0, bottom homestretch = +Y)
  tx: number; // Unit forward tangent X
  ty: number; // Unit forward tangent Y
  nx: number; // Unit outward radial normal X (inner rail -> outer rail)
  ny: number; // Unit outward radial normal Y
  tangentAngleDeg: number;
  curvature: number; // 0 on straights, signed by handedness on turns
  section: RaceTrackSection;
  loopFraction: number; // 0..1 around closed circuit where 0 is Finish Line on homestretch
}

export interface TrackGeometryMetrics {
  halfStraight: number; // Half length of straightaways in normalized stadium units
  turnRadius: number; // Centerline turn radius in normalized stadium units
  trackWidth: number; // Width from inner rail (lane 0) to outer rail (lane 1)
  totalPerimeter: number;
  totalLaps: number; // Total circuit fraction covered from progress=0..1 (finish always lands at loopFraction=0)
  handedness: 'left' | 'right';
}

export interface RaceTrackProfile {
  racetrack: string;
  country: string;
  surface: 'Turf' | 'Dirt';
  handedness: 'left' | 'right';
  distanceMeters: number;
  distanceLabel: string;
  distanceCategory: 'Sprint' | 'Mile' | 'Medium' | 'Long';
  turnsCount: number; // Visual representation: 1 turn (short), 2 turns (mile/medium), 4 turns (long)
  straightRatio: number; // Fraction of race on final stretch
  weather: RaceConditions['weather'];
  trackCondition: RaceConditions['trackCondition'];
  paceTempo: RaceConditions['paceTempo'];
  /**
   * Relative visual oval geometry metrics (shared by stage, cameras, and minimap)
   */
  cornerTightness: number; // 0.35 (sweeping Tokyo) .. 0.85 (tight Nakayama/Hanshin inner)
  isInternational: boolean;
}

export interface RaceBroadcastPlan {
  raceId: string;
  raceName: string;
  grade: string;
  gradeLabel: string;
  outcome: RaceDayOutcome;
  durationSeconds: number; // x1 playback target duration based on distance category
  finishLineTime: number; // Normalized time where winner crosses the finish line (~0.925)
  track: RaceTrackProfile;
  participants: RaceParticipantPlan[];
  playerRunnerId: string;
  winnerRunnerId: string;
  isCloseFinish: boolean;
  hasDeadHeatForWin: boolean;
  skillCues: ScheduledSkillCue[];
  cameraCuts: ScheduledCameraCut[];
  rushedCueWindow?: { startTime: number; endTime: number };
  gutsDuelWindow?: { startTime: number; endTime: number };
  staminaFadeStartTime?: number;
  commentaryBeats: Array<{ startTime: number; endTime: number; text: string; tone: 'neutral' | 'exciting' | 'warning' }>;
}

export interface SampledRunnerFrame {
  runnerId: string;
  gateNumber: number;
  name: string;
  charId?: string;
  isPlayer: boolean;
  isMob: boolean;
  runningStyle: RunningStyle;
  progress: number; // 0 (start gate) .. 1 (finish line) .. ~1.06 (gallop-out)
  lane: number; // 0 (inner rail) .. 1 (outer rail)
  liveRank: number; // 1..fieldSize live race order
  stridePhase: number; // radians for bounce/leg motion
  speedNormalized: number; // ~0.8..1.35 for lean/motion blur/dust intensity
  isAccelerating: boolean;
  isOvertaking: boolean;
  activeSkillCue?: ScheduledSkillCue;
  isRushed: boolean;
  isGutsDuel: boolean;
  isFading: boolean;
  crossedFinish: boolean;
  finalPosition: number;
  marginLabel: string;
  assets: RaceRunnerAssets;
  worldPoint: TrackWorldPoint;
}

export type RaceSceneryZone = 'grandstand' | 'turn-trees' | 'backstretch-trees' | 'final-turn';

export interface SampledRaceFrame {
  normalizedTime: number; // 0..1
  elapsedSeconds: number;
  durationSeconds: number;
  distanceCoveredMeters: number;
  distanceRemainingMeters: number;
  phase: RacePhase;
  phaseLabel: string;
  cameraAngle: RaceCameraAngle;
  cameraLabel: string;
  cameraProgress: number; // 0..1 within current cut for smooth easing
  focusRunnerId: string;
  activeSkillCue: ScheduledSkillCue | null;
  activeBanner: { title: string; subtitle?: string; kind: 'start' | 'skill' | 'rushed' | 'guts' | 'fade' | 'spurt' | 'finish' } | null;
  commentaryText: string;
  leaderProgress: number;
  cameraFocusProgress: number; // Physical track focus progress of the active camera
  trackSection: RaceTrackSection;
  sectionLabel: string;
  sceneryZone: RaceSceneryZone;
  slopePercent: number; // Positive = uphill, negative = downhill (venue-authentic JRA profile)
  estimatedSpeedKmh: number; // Live pace speed readout (e.g. 58.2 - 65.4 km/h)
  cornerBendStrength: number; // Strictly real parametric curvature: 0 on straights, signed on turns!
  runners: SampledRunnerFrame[]; // Sorted by liveRank ascending
  runnersByDepth: SampledRunnerFrame[]; // Sorted by lane ascending (back-to-front visual stacking)
  isFinished: boolean;
  isPhotoFinish: boolean;
}

const MOB_SILKS_PALETTES: Array<[string, string]> = [
  ['#2563EB', '#DBEAFE'],
  ['#059669', '#D1FAE5'],
  ['#D97706', '#FEF3C7'],
  ['#7C3AED', '#EDE9FE'],
  ['#DC2626', '#FEE2E2'],
  ['#0891B2', '#CFFAFE'],
  ['#475569', '#E2E8F0'],
  ['#BE185D', '#FCE7F3'],
  ['#65A30D', '#ECFCCB'],
  ['#0D9488', '#CCFBF1'],
  ['#B45309', '#FFEDD5'],
  ['#4F46E5', '#E0E7FF'],
];

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Target presentation duration at normal x1 speed based on race distance:
 *   - Sprint (1000–1400m): 48s–70s
 *   - Mile   (1500–1800m): 75s–90s
 *   - Medium (1900–2400m): 95s–125s
 *   - Long   (2500–3600m): 130s–200s
 */
export function computeRaceDurationSeconds(distanceMeters: number): number {
  const d = clamp(Number.isFinite(distanceMeters) ? distanceMeters : 1600, 1000, 3600);
  if (d <= 1400) {
    return Math.round(lerp(48, 70, (d - 1000) / 400));
  }
  if (d <= 1800) {
    const t = d <= 1500 ? 0 : (d - 1500) / 300;
    return Math.round(lerp(75, 90, t));
  }
  if (d <= 2400) {
    const t = d <= 1900 ? 0 : (d - 1900) / 500;
    return Math.round(lerp(95, 125, t));
  }
  const t = d <= 2500 ? 0 : (d - 2500) / 1100;
  return Math.round(lerp(130, 200, t));
}

export function formatRaceClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatWinningMarginLabel(
  scoreGapFromPrev: number,
  rankIndex: number,
  isTiedWithPrev: boolean
): string {
  if (rankIndex === 0) return '1st';
  if (isTiedWithPrev) return 'DH';
  if (scoreGapFromPrev <= 1) return 'Nose';
  if (scoreGapFromPrev <= 2) return 'Head';
  if (scoreGapFromPrev <= 4) return 'Neck';
  if (scoreGapFromPrev <= 7) return '1/2 L';
  if (scoreGapFromPrev <= 11) return '3/4 L';
  if (scoreGapFromPrev <= 16) return '1 L';
  if (scoreGapFromPrev <= 22) return '1½ L';
  if (scoreGapFromPrev <= 30) return '2 L';
  if (scoreGapFromPrev <= 40) return '3 L';
  if (scoreGapFromPrev <= 52) return '4 L';
  if (scoreGapFromPrev <= 68) return '5 L';
  return '6+ L';
}

export function resolveRunnerAssets(
  entry: RaceFieldEntry,
  fallbackSeed: number
): RaceRunnerAssets {
  if (!entry.isMob && entry.charId) {
    const char = getCharacterById(entry.charId);
    const meta = GAMETORA_META[entry.charId];
    const sprite = getCharacterSpriteAsset(entry.charId);
    const primaryColor = meta?.colorMain || sprite?.accentColor || char?.primaryColor || '#2563EB';
    const secondaryColor = meta?.colorSub || sprite?.secondaryColor || char?.secondaryColor || '#DBEAFE';
    const hasOfficialChibi = Boolean(sprite?.assetStatus === 'obtained' && sprite.chibiSheetUrl);
    const isChibiPending = Boolean(sprite?.assetStatus === 'pending');
    const racingPortraitUrl = meta?.racingUrl;
    const fullRacingArtUrl = meta?.fullRacingArtUrl;
    const iconUrl = meta?.iconUrl || sprite?.iconUrl;

    const visualTier: RaceRunnerAssets['visualTier'] = hasOfficialChibi
      ? 'official-chibi'
      : racingPortraitUrl
        ? 'official-racing-portrait'
        : iconUrl
          ? 'official-icon'
          : 'emblem-fallback';

    return {
      primaryColor,
      secondaryColor,
      chibiSheetUrl: hasOfficialChibi ? sprite?.chibiSheetUrl : undefined,
      chibiSheetRows: Math.max(1, sprite?.chibiSheetRows || 1),
      racingPortraitUrl,
      fullRacingArtUrl,
      iconUrl,
      monogram:
        sprite?.monogram ||
        entry.name
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      hasOfficialChibi,
      isChibiPending,
      visualTier,
    };
  }

  const pal = MOB_SILKS_PALETTES[fallbackSeed % MOB_SILKS_PALETTES.length];
  return {
    primaryColor: pal[0],
    secondaryColor: pal[1],
    chibiSheetRows: 1,
    monogram: entry.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    hasOfficialChibi: false,
    isChibiPending: false,
    visualTier: 'mob-silks',
  };
}

function getCornerTightnessForTrack(racetrack: string): number {
  const lower = racetrack.toLowerCase();
  if (lower.includes('tokyo') || lower.includes('niigata') || lower.includes('longchamp') || lower.includes('ascot') || lower.includes('meydan')) {
    return 0.4;
  }
  if (lower.includes('nakayama') || lower.includes('kokura') || lower.includes('sapporo') || lower.includes('hakodate') || lower.includes('fukushima')) {
    return 0.8;
  }
  return 0.6;
}

export function getTotalLapsForDistance(distanceMeters: number): number {
  if (distanceMeters <= 1200) return 0.66;
  if (distanceMeters <= 1400) return 0.78;
  if (distanceMeters <= 1800) return 0.90;
  if (distanceMeters <= 2400) return 1.06;
  return 1.48;
}

/**
 * Shared parametric stadium oval geometry consumed consistently by the 2.5D stage,
 * broadcast cameras, and live course minimap.
 *
 * Coordinate convention (normalized units centered at (0,0)):
 *   - Bottom homestretch sits at y = +turnRadius; Finish Line is strictly at x = 0, y = +turnRadius (loopFraction = 0).
 *   - Left-handed (CCW): moves +x along homestretch -> Turn 1 (right arc) -> Backstretch (-x) -> Final Turn (left arc) -> Finish.
 *   - Right-handed (CW): mirrors X so runners move -x along homestretch -> Turn 1 (left arc) -> Backstretch (+x) -> Final Turn (right arc) -> Finish.
 */
export function getTrackGeometryMetrics(track: Pick<RaceTrackProfile, 'distanceMeters' | 'cornerTightness' | 'handedness'>): TrackGeometryMetrics {
  const turnRadius = clamp(25 - track.cornerTightness * 4.5, 20, 26);
  const halfStraight = clamp(34 + (1 - track.cornerTightness) * 14, 34, 46);
  const trackWidth = 10.5;
  const totalPerimeter = 4 * halfStraight + 2 * Math.PI * turnRadius;
  const totalLaps = getTotalLapsForDistance(track.distanceMeters);
  return {
    halfStraight,
    turnRadius,
    trackWidth,
    totalPerimeter,
    totalLaps,
    handedness: track.handedness,
  };
}

export function getTrackPointAndTangent(
  track: Pick<RaceTrackProfile, 'distanceMeters' | 'cornerTightness' | 'handedness'>,
  progress: number,
  lane = 0.5
): TrackWorldPoint {
  const m = getTrackGeometryMetrics(track);
  const { halfStraight, turnRadius, trackWidth, totalPerimeter, totalLaps } = m;
  const rawLoop = (progress - 1.0) * totalLaps;
  const loopFraction = ((rawLoop % 1) + 1) % 1;
  const s = loopFraction * totalPerimeter;

  const seg1End = halfStraight; // 2nd half of homestretch
  const arcLen = Math.PI * turnRadius;
  const seg2End = seg1End + arcLen; // turn-1 (right semicircle in CCW)
  const seg3End = seg2End + 2 * halfStraight; // backstretch
  const seg4End = seg3End + arcLen; // final-turn (left semicircle in CCW)

  let cx = 0;
  let cy = turnRadius;
  let tx = 1;
  let ty = 0;
  let nx = 0;
  let ny = 1;
  let curvature = 0;
  let section: RaceTrackSection = 'homestretch';

  if (s < seg1End) {
    cx = s;
    cy = turnRadius;
    tx = 1;
    ty = 0;
    nx = 0;
    ny = 1;
    curvature = 0;
    section = 'homestretch';
  } else if (s < seg2End) {
    const u = (s - seg1End) / arcLen;
    const phi = Math.PI * 0.5 - u * Math.PI;
    cx = halfStraight + turnRadius * Math.cos(phi);
    cy = turnRadius * Math.sin(phi);
    tx = Math.sin(phi);
    ty = -Math.cos(phi);
    nx = Math.cos(phi);
    ny = Math.sin(phi);
    curvature = -track.cornerTightness;
    section = 'turn-1';
  } else if (s < seg3End) {
    const u = s - seg2End;
    cx = halfStraight - u;
    cy = -turnRadius;
    tx = -1;
    ty = 0;
    nx = 0;
    ny = -1;
    curvature = 0;
    section = 'backstretch';
  } else if (s < seg4End) {
    const u = (s - seg3End) / arcLen;
    const phi = -Math.PI * 0.5 - u * Math.PI;
    cx = -halfStraight + turnRadius * Math.cos(phi);
    cy = turnRadius * Math.sin(phi);
    tx = Math.sin(phi);
    ty = -Math.cos(phi);
    nx = Math.cos(phi);
    ny = Math.sin(phi);
    curvature = -track.cornerTightness;
    section = 'final-turn';
  } else {
    const u = s - seg4End;
    cx = -halfStraight + u;
    cy = turnRadius;
    tx = 1;
    ty = 0;
    nx = 0;
    ny = 1;
    curvature = 0;
    section = 'homestretch';
  }

  // Mirror X for clockwise (right-handed) racetracks
  if (track.handedness === 'right') {
    cx = -cx;
    tx = -tx;
    nx = -nx;
    curvature = -curvature;
  }

  const lateralOffset = (clamp(lane, -0.25, 1.25) - 0.5) * trackWidth;
  const x = cx + nx * lateralOffset;
  const y = cy + ny * lateralOffset;
  const tangentAngleDeg = (Math.atan2(ty, tx) * 180) / Math.PI;

  return {
    x,
    y,
    tx,
    ty,
    nx,
    ny,
    tangentAngleDeg,
    curvature,
    section,
    loopFraction,
  };
}

/**
 * Generates closed stadium polygon points for a constant lane (0 = inner rail, 0.5 = centerline, 1 = outer rail).
 */
export function getStadiumOutlinePoints(
  track: Pick<RaceTrackProfile, 'distanceMeters' | 'cornerTightness' | 'handedness'>,
  lane = 0.5,
  steps = 72
): Array<{ x: number; y: number }> {
  const m = getTrackGeometryMetrics(track);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < steps; i++) {
    const loopFrac = i / steps;
    // Invert progress formula so loopFrac maps evenly across [0, 1)
    const pseudoProgress = 1.0 + loopFrac / Math.max(0.1, m.totalLaps);
    const pt = getTrackPointAndTangent(track, pseudoProgress, lane);
    pts.push({ x: pt.x, y: pt.y });
  }
  return pts;
}

export function computeCameraFocusProgress(
  cameraAngle: RaceCameraAngle,
  leaderProgress: number,
  focusRunnerProgress: number
): number {
  switch (cameraAngle) {
    case 'gate':
      return 0;
    case 'finish':
      return 1;
    case 'closeup':
      return clamp(focusRunnerProgress, 0, 1.06);
    case 'front':
      // Retreating broadcast vehicle positioned just ahead of the leader
      return clamp(leaderProgress + 0.055, 0.05, 1.06);
    case 'wide':
      return clamp(leaderProgress - 0.045, 0, 1.02);
    case 'corner':
    case 'stretch':
    case 'side':
    default:
      return clamp(leaderProgress - 0.015, 0, 1.04);
  }
}

export function getCameraProjectionParams(cameraAngle: RaceCameraAngle): {
  anchor: number;
  spread: number;
} {
  switch (cameraAngle) {
    case 'closeup':
      return { anchor: 52, spread: 720 };
    case 'wide':
      return { anchor: 84, spread: 580 };
    case 'corner':
      return { anchor: 80, spread: 640 };
    case 'stretch':
      return { anchor: 82, spread: 680 };
    case 'finish':
      return { anchor: 76, spread: 600 };
    case 'side':
    default:
      return { anchor: 79, spread: 640 };
  }
}

/**
 * Determines whether the fixed physical Finish Line (progress = 1.0) lies inside
 * the active camera's visible frustum, and returns its projected screen X% (or depth for front cam).
 */
export function isFinishLineInCameraFrame(
  cameraAngle: RaceCameraAngle,
  leaderProgress: number,
  focusRunnerProgress = leaderProgress
): { visible: boolean; screenXPct: number; depth?: number } {
  if (cameraAngle === 'gate') {
    return { visible: false, screenXPct: 999 };
  }
  if (cameraAngle === 'finish') {
    return { visible: true, screenXPct: getCameraProjectionParams('finish').anchor };
  }
  if (cameraAngle === 'front') {
    const delta = 1.0 - leaderProgress;
    // Visible only once the leader approaches within the final 16% of the race and hasn't galloped far past
    const visible = leaderProgress >= 0.84 && leaderProgress <= 1.035;
    const depth = clamp(1 - (delta + 0.035) * 4.8, 0, 1);
    return { visible, screenXPct: 50, depth };
  }
  const { anchor, spread } = getCameraProjectionParams(cameraAngle);
  if (cameraAngle === 'closeup') {
    const screenXPct = anchor + (1.0 - focusRunnerProgress) * spread;
    return { visible: screenXPct >= -8 && screenXPct <= 108, screenXPct };
  }
  const screenXPct = anchor + (1.0 - leaderProgress) * spread;
  return { visible: screenXPct >= -8 && screenXPct <= 108, screenXPct };
}

function resolveSkillMetadata(rawName: string): {
  displayName: string;
  jpHint?: string;
  isEvolved: boolean;
  rarity: ScheduledSkillCue['rarity'];
  category: SkillCategory;
  effectSummary: string;
} {
  const trimmed = rawName.trim();
  const isEvolved = trimmed.startsWith('★') || trimmed.startsWith('☆');
  const cleanName = trimmed.replace(/^[★☆]\s*/, '').trim();

  if (isEvolved) {
    const evo = EVOLVED_SKILLS_CATALOG.find(
      (e) => e.name.toLowerCase() === cleanName.toLowerCase()
    );
    const base = evo ? SKILLS_CATALOG.find((s) => s.id === evo.baseSkillId) : undefined;
    return {
      displayName: cleanName,
      jpHint: base?.jpHint,
      isEvolved: true,
      rarity: 'evolved',
      category: base?.category || 'acceleration',
      effectSummary: evo?.effectSummary || 'Signature evolved racing surge!',
    };
  }

  const skill = SKILLS_CATALOG.find(
    (s) => s.name.toLowerCase() === cleanName.toLowerCase()
  );
  return {
    displayName: cleanName,
    jpHint: skill?.jpHint,
    isEvolved: false,
    rarity: skill?.rarity || 'common',
    category: skill?.category || 'velocity',
    effectSummary: skill?.effectSummary || 'Boosts racing performance.',
  };
}

function getStyleProfile(style: RunningStyle): {
  earlyOffset: number;
  midOffset: number;
  lateKick: number;
  preferredLaneMin: number;
  preferredLaneMax: number;
} {
  switch (style) {
    case 'Front':
      return { earlyOffset: 0.068, midOffset: 0.052, lateKick: 0.012, preferredLaneMin: 0.05, preferredLaneMax: 0.36 };
    case 'Pace':
      return { earlyOffset: 0.03, midOffset: 0.025, lateKick: 0.028, preferredLaneMin: 0.16, preferredLaneMax: 0.56 };
    case 'Late':
      return { earlyOffset: -0.032, midOffset: -0.02, lateKick: 0.072, preferredLaneMin: 0.36, preferredLaneMax: 0.8 };
    case 'End':
    default:
      return { earlyOffset: -0.066, midOffset: -0.048, lateKick: 0.105, preferredLaneMin: 0.52, preferredLaneMax: 0.95 };
  }
}

/**
 * Compiles the full authoritative `RaceBroadcastPlan` directly from `RaceDayOutcome`.
 * Guaranteed deterministic for any given `outcome`.
 */
export function buildRaceBroadcastPlan(outcome: RaceDayOutcome): RaceBroadcastPlan {
  const distanceMeters = outcome.distanceMeters || parseRaceDistanceMeters(outcome.distance || '1600m');
  const distanceCategory = outcome.distanceCategory || getRaceDistanceCategory(distanceMeters);
  const durationSeconds = computeRaceDurationSeconds(distanceMeters);
  const racetrack = outcome.racetrack || 'Tokyo Racecourse';
  const handedness = getRacetrackHandedness(racetrack);
  const finishLineTime = 0.885;

  const track: RaceTrackProfile = {
    racetrack,
    country: outcome.country || 'Japan',
    surface: outcome.surface || 'Turf',
    handedness,
    distanceMeters,
    distanceLabel: outcome.distance || `${distanceMeters}m`,
    distanceCategory,
    turnsCount: distanceMeters >= 2400 ? 4 : distanceMeters <= 1200 ? 1 : 2,
    straightRatio: distanceCategory === 'Sprint' ? 0.32 : distanceCategory === 'Long' ? 0.22 : 0.27,
    weather: outcome.conditions?.weather || 'Sunny',
    trackCondition: outcome.conditions?.trackCondition || 'Firm',
    paceTempo: outcome.conditions?.paceTempo || 'Standard',
    cornerTightness: getCornerTightnessForTrack(racetrack),
    isInternational: Boolean(outcome.isInternational || (outcome.country && outcome.country !== 'Japan')),
  };

  // Use authoritative fullFieldOrder from simulateRaceDay (fallback to fieldPreview)
  const rawOrder: RaceFieldEntry[] =
    outcome.fullFieldOrder && outcome.fullFieldOrder.length > 0
      ? [...outcome.fullFieldOrder]
      : outcome.fieldPreview && outcome.fieldPreview.length > 0
        ? [...outcome.fieldPreview]
        : [
            {
              name: getCharacterById(outcome.charId)?.name || outcome.charId,
              charId: outcome.charId,
              isMob: false,
              runningStyle: getCharacterById(outcome.charId)?.runningStyle || 'Pace',
              estimatedScore: outcome.score,
              finishPosition: outcome.finishPosition || 1,
            },
          ];

  // Ensure player trainee is present & order strictly respects authoritative finishPosition / array order
  const ordered = [...rawOrder].sort((a, b) => {
    const posA = typeof a.finishPosition === 'number' ? a.finishPosition : 999;
    const posB = typeof b.finishPosition === 'number' ? b.finishPosition : 999;
    if (posA !== posB) return posA - posB;
    return (b.estimatedScore || 0) - (a.estimatedScore || 0);
  });

  // Deterministic gate assignment (post draw 1..fieldSize shuffled cleanly by hash)
  const raceSeed = hashString(`${outcome.raceId}:${outcome.simDateKey || ''}:${outcome.charId}:${outcome.score}`);
  const gateIndices = ordered.map((_, idx) => ({
    idx,
    key: hashString(`${raceSeed}:gate:${idx}:${ordered[idx].name}`),
  }));
  gateIndices.sort((a, b) => a.key - b.key);
  const gateByOrderIdx = new Map<number, number>();
  gateIndices.forEach((g, rank) => {
    gateByOrderIdx.set(g.idx, rank + 1);
  });

  // Stratified lane slot assignment blended with running style preference so runners fan
  // naturally across the full turf width instead of bunching in the center lanes.
  const laneSlotOrder = ordered
    .map((entry, idx) => {
      const styleProf = getStyleProfile(entry.runningStyle);
      const rSeed = hashString(`${raceSeed}:${entry.charId || entry.name}:${idx}`);
      const styleMid = (styleProf.preferredLaneMin + styleProf.preferredLaneMax) * 0.5;
      const gateFrac = ((gateByOrderIdx.get(idx) || idx + 1) - 1) / Math.max(1, ordered.length - 1);
      const laneSortKey = styleMid * 0.62 + gateFrac * 0.28 + seededUnit(rSeed + 17) * 0.1;
      return { idx, laneSortKey };
    })
    .sort((a, b) => a.laneSortKey - b.laneSortKey);
  const stratifiedLaneByIdx = new Map<number, number>();
  laneSlotOrder.forEach((item, slot) => {
    stratifiedLaneByIdx.set(item.idx, lerp(0.06, 0.94, slot / Math.max(1, ordered.length - 1)));
  });

  // Compute exact finish positions preserving ties (identical estimatedScore -> same tie rank)
  const topScore = ordered[0]?.estimatedScore ?? 100;
  let runningMarginGap = 0;
  const participants: RaceParticipantPlan[] = ordered.map((entry, idx) => {
    const isPlayer = Boolean(!entry.isMob && entry.charId === outcome.charId);
    const runnerSeed = hashString(`${raceSeed}:${entry.charId || entry.name}:${idx}`);
    const gateNumber = gateByOrderIdx.get(idx) || idx + 1;
    const prev = idx > 0 ? ordered[idx - 1] : null;
    const isTiedWithPrev = Boolean(prev && prev.estimatedScore === entry.estimatedScore && !isPlayer && entry.finishPosition === prev.finishPosition);
    const exactPosition =
      isPlayer && typeof outcome.finishPosition === 'number'
        ? outcome.finishPosition
        : typeof entry.finishPosition === 'number'
          ? entry.finishPosition
          : idx + 1;
    const scoreGapFromPrev = prev ? Math.max(0, prev.estimatedScore - entry.estimatedScore) : 0;
    const isDeadHeat = Boolean(prev && prev.estimatedScore === entry.estimatedScore && exactPosition === (prev.finishPosition ?? idx));

    // Visual spacing at finish line (wide enough for crisp individual chibis, yet unmistakably ordered!)
    const scoreDiffFromLeader = Math.max(0, topScore - entry.estimatedScore);
    if (idx === 0) {
      runningMarginGap = 0;
    } else if (isDeadHeat) {
      // keep exact same gap as tied runner!
    } else {
      const step = Math.max(0.0065, Math.min(0.025, 0.006 + scoreGapFromPrev * 0.0012));
      runningMarginGap += step;
    }
    const finalMarginProgress = isDeadHeat
      ? runningMarginGap
      : clamp(Math.max(runningMarginGap, idx === 0 ? 0 : scoreDiffFromLeader * 0.0015), 0, 0.165);

    const styleProf = getStyleProfile(entry.runningStyle);
    const baseLane = clamp(
      (stratifiedLaneByIdx.get(idx) ?? 0.5) + (seededUnit(runnerSeed + 17) - 0.5) * 0.04,
      0.05,
      0.95
    );

    return {
      runnerId: isPlayer ? `player:${entry.charId}` : `${entry.charId || 'mob'}:${idx}`,
      gateNumber,
      name: entry.name,
      charId: entry.charId,
      isPlayer,
      isMob: entry.isMob,
      runningStyle: entry.runningStyle,
      estimatedScore: entry.estimatedScore,
      finishPosition: exactPosition,
      rankIndex: idx,
      isTied: isDeadHeat || isTiedWithPrev,
      finalMarginProgress,
      marginLabel: formatWinningMarginLabel(scoreGapFromPrev, idx, isDeadHeat),
      baseLane,
      strideFreqHz: 2.35 + seededUnit(runnerSeed + 31) * 0.35 + (entry.runningStyle === 'Front' ? 0.12 : 0),
      stridePhase: seededUnit(runnerSeed + 47) * Math.PI * 2,
      assets: resolveRunnerAssets(entry, runnerSeed),
      seed: runnerSeed,
      earlyOffset: styleProf.earlyOffset + (seededUnit(runnerSeed + 7) - 0.5) * 0.024,
      midOffset: styleProf.midOffset + (seededUnit(runnerSeed + 11) - 0.5) * 0.028,
      lateKick: styleProf.lateKick + (seededUnit(runnerSeed + 19) - 0.5) * 0.02,
      waveAmp: 0.005 + seededUnit(runnerSeed + 23) * 0.006,
      waveFreq: 2.0 + seededUnit(runnerSeed + 29) * 2.5,
      targetFinishT: computeExactTargetFinishTime(finishLineTime, finalMarginProgress),
    };
  });

  const playerRunner = participants.find((p) => p.isPlayer) || participants[0];
  const winnerRunner = participants[0];
  const secondRunner = participants[1];
  const hasDeadHeatForWin = Boolean(
    secondRunner && secondRunner.estimatedScore === winnerRunner.estimatedScore && secondRunner.finishPosition === 1
  );
  const isCloseFinish = Boolean(
    secondRunner && (winnerRunner.estimatedScore - secondRunner.estimatedScore <= 5 || hasDeadHeatForWin)
  );

  // Schedule ONLY skills that actually activated inside simulateRaceDay!
  const rawSkills = outcome.triggeredSkills || [];
  const skillBuckets: Record<SkillCategory, Array<{ raw: string; meta: ReturnType<typeof resolveSkillMetadata> }>> = {
    focus: [],
    recovery: [],
    positioning: [],
    velocity: [],
    acceleration: [],
  };
  for (const raw of rawSkills) {
    const meta = resolveSkillMetadata(raw);
    skillBuckets[meta.category].push({ raw, meta });
  }

  const slotWindows: Record<SkillCategory, Array<[number, number]>> = {
    focus: [[0.08, 0.14], [0.15, 0.21]],
    recovery: [[0.32, 0.385], [0.42, 0.485], [0.51, 0.57]],
    positioning: [[0.25, 0.315], [0.47, 0.535], [0.58, 0.64]],
    velocity: [[0.38, 0.445], [0.53, 0.595], [0.64, 0.705], [0.73, 0.79]],
    acceleration: [[0.67, 0.735], [0.75, 0.815], [0.82, 0.885]],
  };

  const skillCues: ScheduledSkillCue[] = [];
  const usedTimes: Array<[number, number]> = [];
  const pushCue = (
    raw: string,
    meta: ReturnType<typeof resolveSkillMetadata>,
    preferredWindows: Array<[number, number]>,
    index: number
  ) => {
    let start = 0.4 + index * 0.07;
    let end = start + 0.062;
    const candidate = preferredWindows.find(
      ([ws, we]) => !usedTimes.some(([us, ue]) => ws < ue + 0.008 && we > us - 0.008)
    );
    if (candidate) {
      [start, end] = candidate;
    } else {
      // Fall back to spacing evenly between 0.16 and 0.88 without overlapping
      let cursor = 0.17;
      while (cursor + 0.055 <= 0.88) {
        if (!usedTimes.some(([us, ue]) => cursor < ue + 0.006 && cursor + 0.052 > us - 0.006)) {
          start = cursor;
          end = cursor + 0.052;
          break;
        }
        cursor += 0.025;
      }
    }
    usedTimes.push([start, end]);
    skillCues.push({
      id: `skill-${index}-${hashString(raw)}`,
      rawName: raw,
      displayName: meta.displayName,
      jpHint: meta.jpHint,
      isEvolved: meta.isEvolved,
      rarity: meta.rarity,
      category: meta.category,
      effectSummary: meta.effectSummary,
      startTime: start,
      endTime: end,
      runnerId: playerRunner.runnerId,
      runnerName: playerRunner.name,
    });
  };

  let skillIdx = 0;
  for (const cat of ['focus', 'positioning', 'recovery', 'velocity', 'acceleration'] as SkillCategory[]) {
    for (const item of skillBuckets[cat]) {
      pushCue(item.raw, item.meta, slotWindows[cat], skillIdx++);
    }
  }
  skillCues.sort((a, b) => a.startTime - b.startTime);

  // Actual engine condition cues (strictly matching RaceDayOutcome flags)
  const rushedCueWindow = outcome.rushedPenalty
    ? { startTime: 0.14, endTime: 0.24 }
    : undefined;
  const gutsDuelWindow = outcome.gutsDuelTriggered
    ? { startTime: 0.77, endTime: 0.87 }
    : undefined;
  const staminaFadeStartTime = !outcome.staminaSufficient ? 0.74 : undefined;

  // Build cinematic, natural camera cuts (avoiding twitchy random cuts!)
  const baseCuts: ScheduledCameraCut[] = [
    { angle: 'gate', label: 'Starting Gate', startTime: 0.0, endTime: 0.075, focusRunnerId: playerRunner.runnerId },
    { angle: 'side', label: 'Side Broadcast', startTime: 0.075, endTime: 0.22, focusRunnerId: playerRunner.runnerId },
    { angle: 'wide', label: 'Wide Field View', startTime: 0.22, endTime: 0.34, focusRunnerId: winnerRunner.runnerId },
    { angle: 'corner', label: handedness === 'left' ? 'Left Turn Sweep' : 'Right Turn Sweep', startTime: 0.34, endTime: 0.54, focusRunnerId: playerRunner.runnerId },
    { angle: 'front', label: 'Head-On Charge', startTime: 0.54, endTime: 0.67, focusRunnerId: playerRunner.runnerId },
    { angle: 'stretch', label: 'Final Stretch', startTime: 0.67, endTime: 0.86, focusRunnerId: playerRunner.runnerId },
    { angle: 'finish', label: 'Finish Line', startTime: 0.86, endTime: 1.0, focusRunnerId: winnerRunner.runnerId },
  ];

  // Splice up to 3 smooth close-up moments for real skill activations / guts duel
  const highlightMoments: Array<{ start: number; end: number; reason: string; runnerId: string }> = [];
  const topSkill = skillCues.find((s) => s.isEvolved || s.rarity === 'rare') || skillCues[0];
  if (topSkill && topSkill.startTime >= 0.16 && topSkill.endTime <= 0.86) {
    highlightMoments.push({
      start: topSkill.startTime,
      end: Math.min(0.87, topSkill.endTime + 0.015),
      reason: `Skill: ${topSkill.displayName}`,
      runnerId: playerRunner.runnerId,
    });
  }
  const lateSkill = skillCues.find(
    (s) => s !== topSkill && s.startTime >= 0.58 && s.endTime <= 0.87
  );
  if (lateSkill) {
    highlightMoments.push({
      start: lateSkill.startTime,
      end: Math.min(0.875, lateSkill.endTime + 0.01),
      reason: `Skill: ${lateSkill.displayName}`,
      runnerId: playerRunner.runnerId,
    });
  }
  if (gutsDuelWindow && !highlightMoments.some((m) => gutsDuelWindow.startTime < m.end && gutsDuelWindow.endTime > m.start)) {
    highlightMoments.push({
      start: gutsDuelWindow.startTime,
      end: gutsDuelWindow.endTime,
      reason: 'Guts Duel',
      runnerId: playerRunner.runnerId,
    });
  }

  let cameraCuts: ScheduledCameraCut[] = [...baseCuts];
  for (const hm of highlightMoments.sort((a, b) => a.start - b.start)) {
    const next: ScheduledCameraCut[] = [];
    let inserted = false;
    for (const cut of cameraCuts) {
      if (hm.end <= cut.startTime || hm.start >= cut.endTime) {
        next.push(cut);
        continue;
      }
      if (cut.startTime < hm.start) {
        next.push({ ...cut, endTime: hm.start });
      }
      if (!inserted) {
        next.push({
          angle: 'closeup',
          label: 'Close-Up Action',
          startTime: hm.start,
          endTime: hm.end,
          focusRunnerId: hm.runnerId,
          reason: hm.reason,
        });
        inserted = true;
      }
      if (cut.endTime > hm.end) {
        next.push({ ...cut, startTime: hm.end });
      }
    }
    cameraCuts = next;
  }
  cameraCuts.sort((a, b) => a.startTime - b.startTime);
  for (let i = 1; i < cameraCuts.length; i++) {
    if (cameraCuts[i].startTime !== cameraCuts[i - 1].endTime) {
      cameraCuts[i] = { ...cameraCuts[i], startTime: cameraCuts[i - 1].endTime };
    }
  }

  // Natural broadcast commentary beats grounded strictly in the race state
  const commentaryBeats: RaceBroadcastPlan['commentaryBeats'] = [
    {
      startTime: 0.0,
      endTime: 0.075,
      text: `Runners load into the starting gate at ${track.racetrack} for the ${outcome.raceName} (${track.surface} ${track.distanceLabel})!`,
      tone: 'neutral',
    },
    {
      startTime: 0.075,
      endTime: 0.22,
      text: `They're off! Clean break across the ${participants.length}-runner field on ${track.trackCondition.toLowerCase()} ${track.surface.toLowerCase()}!`,
      tone: 'exciting',
    },
    {
      startTime: 0.22,
      endTime: 0.34,
      text: `${track.paceTempo} early tempo as runners settle into their preferred lanes along the backstretch.`,
      tone: 'neutral',
    },
    {
      startTime: 0.34,
      endTime: 0.54,
      text: `Into the ${handedness === 'left' ? 'left-handed' : 'right-handed'} bend — the pack tightens jockeying for position!`,
      tone: 'neutral',
    },
    {
      startTime: 0.54,
      endTime: 0.67,
      text: `Rounding into the homestretch approach — closers begin sweeping wide to unleash their kick!`,
      tone: 'exciting',
    },
    {
      startTime: 0.67,
      endTime: 0.855,
      text: `Final stretch at ${track.racetrack}! Every runner drives hard toward the finish post!`,
      tone: 'exciting',
    },
    {
      startTime: 0.855,
      endTime: finishLineTime,
      text: hasDeadHeatForWin
        ? `Neck and neck charging for the wire in the ${outcome.raceName}!`
        : `${winnerRunner.name} drives hard for the finish line in the ${outcome.raceName}!`,
      tone: 'exciting',
    },
    {
      startTime: finishLineTime,
      endTime: 1.0,
      text: hasDeadHeatForWin
        ? `PHOTO FINISH! Dead heat at the line in the ${outcome.raceName}!`
        : `${winnerRunner.name} crosses the line first to claim the ${outcome.raceName}!`,
      tone: 'exciting',
    },
  ];

  return {
    raceId: outcome.raceId,
    raceName: outcome.raceName,
    grade: outcome.grade,
    gradeLabel: outcome.gradeLabel || outcome.grade,
    outcome,
    durationSeconds,
    finishLineTime,
    track,
    participants,
    playerRunnerId: playerRunner.runnerId,
    winnerRunnerId: winnerRunner.runnerId,
    isCloseFinish,
    hasDeadHeatForWin,
    skillCues,
    cameraCuts,
    rushedCueWindow,
    gutsDuelWindow,
    staminaFadeStartTime,
    commentaryBeats,
  };
}

const POST_FINISH_GALLOP_DISTANCE = 0.195;

function evaluatePostFinishGallopOffset(postT: number): number {
  const safePost = clamp(postT, 0, 1);
  return (safePost * 0.62 + Math.sin(safePost * Math.PI * 0.5) * 0.38) * POST_FINISH_GALLOP_DISTANCE;
}

function computeExactTargetFinishTime(finishLineTime: number, finalMarginProgress: number): number {
  if (finalMarginProgress <= 0) return finishLineTime;
  const finishWindow = Math.max(0.001, 1 - finishLineTime);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) * 0.5;
    if (evaluatePostFinishGallopOffset(mid) >= finalMarginProgress) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return clamp(finishLineTime + hi * finishWindow, finishLineTime, 0.998);
}

function computeRunnerProgressAtTime(
  plan: RaceBroadcastPlan,
  runner: RaceParticipantPlan,
  t: number
): number {
  const safeT = clamp(t, 0, 1);
  if (safeT <= 0.048) {
    // Inside starting gate stalls before launch
    return 0;
  }

  // Remap race running clock: 0.048 -> 0, finishLineTime -> 1.0
  const runT = clamp((safeT - 0.048) / (plan.finishLineTime - 0.048), 0, 1);
  const finishProgress = 1.0 - runner.finalMarginProgress;

  // After winner hits finishLineTime, every runner maintains exact placement spacing and smoothly
  // gallops across the finish line (progress >= 1.0) BEFORE t = 1.0.
  if (safeT >= plan.finishLineTime) {
    const postT = (safeT - plan.finishLineTime) / Math.max(0.001, 1 - plan.finishLineTime);
    return finishProgress + evaluatePostFinishGallopOffset(postT);
  }

  // Gentle break acceleration out of gate (fast start curve)
  const baseCurve = runT < 0.08
    ? Math.pow(runT / 0.08, 1.45) * 0.07
    : 0.07 + ((runT - 0.08) / 0.92) * 0.93;

  // Envelope that is strictly 0 at gate and strictly 0 at finish line (guarantees exact final positions!)
  const envelope = Math.sin(runT * Math.PI);
  const earlyFactor = envelope * Math.pow(1 - runT, 1.1);
  const midFactor = envelope * Math.sin(clamp((runT - 0.1) / 0.8, 0, 1) * Math.PI);
  const wave = Math.sin(runT * Math.PI * runner.waveFreq + runner.seed) * runner.waveAmp * envelope;

  // Style-based early / mid pack formation + authentic late kick!
  const styleShift =
    runner.earlyOffset * earlyFactor +
    runner.midOffset * midFactor * 0.55 -
    runner.lateKick * Math.sin(clamp((runT - 0.25) / 0.65, 0, 1) * Math.PI) * (1 - runT) * 0.35;

  // Player-specific engine state cues (strictly matching real engine results!)
  let conditionShift = 0;
  if (runner.isPlayer) {
    if (plan.rushedCueWindow && safeT >= plan.rushedCueWindow.startTime - 0.03) {
      const rEnv = smoothstep(0.06, 0.18, safeT) * (1 - smoothstep(0.28, 0.62, safeT));
      conditionShift += 0.024 * rEnv;
    }
    if (plan.staminaFadeStartTime && safeT >= plan.staminaFadeStartTime - 0.1) {
      const fadeEnv = smoothstep(plan.staminaFadeStartTime - 0.06, plan.finishLineTime, safeT);
      conditionShift -= 0.018 * fadeEnv * (1 - smoothstep(0.95, 1.0, runT));
    }
    if (plan.gutsDuelWindow && safeT >= plan.gutsDuelWindow.startTime - 0.04) {
      const gEnv = Math.sin(
        clamp((safeT - (plan.gutsDuelWindow.startTime - 0.04)) / 0.16, 0, 1) * Math.PI
      );
      conditionShift += 0.016 * gEnv;
    }
  }

  // Slight skill surge visual feedback on activated skill cues
  let skillBoost = 0;
  for (const cue of plan.skillCues) {
    if (cue.runnerId !== runner.runnerId) continue;
    if (safeT >= cue.startTime && safeT <= cue.endTime + 0.05) {
      const cueDur = cue.endTime + 0.05 - cue.startTime;
      const local = clamp((safeT - cue.startTime) / Math.max(0.001, cueDur), 0, 1);
      skillBoost += Math.sin(local * Math.PI) * (cue.isEvolved ? 0.018 : 0.011);
    }
  }

  // Smooth convergence toward exact finalMarginProgress as runner approaches final 18% of race
  const lockBlend = smoothstep(0.74, 0.985, runT);
  const rawProgress = baseCurve + styleShift + wave + conditionShift + skillBoost;
  const targetFinishCurve = baseCurve * finishProgress;
  const blended = lerp(rawProgress, targetFinishCurve, lockBlend);

  return clamp(blended, 0, 0.9995);
}

function getPhaseInfo(t: number, finishLineTime: number): { phase: RacePhase; label: string } {
  if (t < 0.065) return { phase: 'starting-gate', label: 'Starting Gate' };
  if (t < 0.22) return { phase: 'early', label: 'Opening Phase' };
  if (t < 0.36) return { phase: 'middle', label: 'Mid-Race' };
  if (t < 0.56) return { phase: 'corner', label: 'Turn / Corner' };
  if (t < 0.67) return { phase: 'late-corner', label: 'Final Corner' };
  if (t < finishLineTime - 0.035) return { phase: 'final-stretch', label: 'Final Stretch' };
  if (t < finishLineTime) return { phase: 'photo-finish', label: 'Finish Line' };
  return { phase: 'finished', label: 'Finished' };
}

/**
 * Samples the complete visual scene at normalized playback time `t` in [0, 1].
 */
export function sampleRaceFrame(
  plan: RaceBroadcastPlan,
  normalizedTime: number,
  cameraOverride?: RaceCameraAngle | 'auto'
): SampledRaceFrame {
  const t = clamp(normalizedTime, 0, 1);
  const elapsedSeconds = t * plan.durationSeconds;
  const { phase, label: phaseLabel } = getPhaseInfo(t, plan.finishLineTime);

  const activeCut =
    plan.cameraCuts.find((c) => t >= c.startTime && t < c.endTime) ||
    plan.cameraCuts[plan.cameraCuts.length - 1];
  const cameraAngle: RaceCameraAngle =
    cameraOverride && cameraOverride !== 'auto' ? cameraOverride : activeCut.angle;
  const cameraLabel =
    cameraOverride && cameraOverride !== 'auto'
      ? `${cameraOverride[0].toUpperCase() + cameraOverride.slice(1)} Cam`
      : activeCut.label;
  const cameraProgress = clamp(
    (t - activeCut.startTime) / Math.max(0.001, activeCut.endTime - activeCut.startTime),
    0,
    1
  );

  const activeSkillCue =
    plan.skillCues.find((c) => t >= c.startTime && t <= c.endTime) || null;

  const dtLook = 0.01;
  const sampledRaw = plan.participants.map((p) => {
    const progress = computeRunnerProgressAtTime(plan, p, t);
    const prevProgress = computeRunnerProgressAtTime(plan, p, Math.max(0, t - dtLook));
    const speedNormalized =
      t <= 0.048
        ? 0
        : clamp(((progress - prevProgress) / dtLook) * 0.92, 0.55, 1.45);
    // Strictly celebrate ONLY after physically crossing the checkered finish line (progress >= 1.0)
    const crossedFinish = progress >= 1.0 - 1e-6;

    // Subtle lateral weaving when overtaking on final bend / stretch
    const laneSwing =
      phase === 'late-corner' || phase === 'final-stretch'
        ? (p.runningStyle === 'End' || p.runningStyle === 'Late' ? 0.14 : 0.05) *
          Math.sin(t * Math.PI * 2 + p.seed)
        : 0.025 * Math.sin(t * Math.PI * 3 + p.seed);
    const lane = clamp(p.baseLane + laneSwing, 0.04, 0.96);

    const skillForRunner = activeSkillCue?.runnerId === p.runnerId ? activeSkillCue : undefined;
    const isRushed = Boolean(
      p.isPlayer &&
        plan.rushedCueWindow &&
        t >= plan.rushedCueWindow.startTime &&
        t <= plan.rushedCueWindow.endTime
    );
    const isGutsDuel = Boolean(
      p.isPlayer &&
        plan.gutsDuelWindow &&
        t >= plan.gutsDuelWindow.startTime &&
        t <= plan.gutsDuelWindow.endTime
    );
    const isFading = Boolean(
      p.isPlayer &&
        plan.staminaFadeStartTime &&
        t >= plan.staminaFadeStartTime &&
        t < plan.finishLineTime
    );

    const isAccelerating =
      phase === 'final-stretch' ||
      Boolean(skillForRunner) ||
      isGutsDuel ||
      speedNormalized > 1.07;

    return {
      plan: p,
      progress,
      prevProgress,
      lane,
      speedNormalized,
      crossedFinish,
      skillForRunner,
      isRushed,
      isGutsDuel,
      isFading,
      isAccelerating,
    };
  });

  // Sort for live rankings (lock exact authoritative order cleanly once entering finish!)
  const sortedByRaceOrder = [...sampledRaw].sort((a, b) => {
    if (t >= plan.finishLineTime - 0.008) {
      return a.plan.rankIndex - b.plan.rankIndex;
    }
    if (Math.abs(b.progress - a.progress) > 0.0005) return b.progress - a.progress;
    return a.plan.rankIndex - b.plan.rankIndex;
  });

  const liveRankById = new Map<string, number>();
  sortedByRaceOrder.forEach((item, idx) => {
    liveRankById.set(
      item.plan.runnerId,
      t >= plan.finishLineTime - 0.008 ? item.plan.finishPosition : idx + 1
    );
  });

  // Detect real overtake momentum comparing current live rank vs 0.04 ago
  const prevRawRanks = [...plan.participants]
    .map((p) => ({
      id: p.runnerId,
      progress: computeRunnerProgressAtTime(plan, p, Math.max(0, t - 0.04)),
    }))
    .sort((a, b) => b.progress - a.progress);
  const prevRankById = new Map<string, number>();
  prevRawRanks.forEach((r, idx) => prevRankById.set(r.id, idx + 1));

  const runners: SampledRunnerFrame[] = sortedByRaceOrder.map((item) => {
    const liveRank = liveRankById.get(item.plan.runnerId) || item.plan.rankIndex + 1;
    const prevRank = prevRankById.get(item.plan.runnerId) || liveRank;
    const isOvertaking = t > 0.14 && t < plan.finishLineTime && liveRank < prevRank;
    const stridePhase =
      t <= 0.048
        ? item.plan.stridePhase
        : item.plan.stridePhase + elapsedSeconds * item.plan.strideFreqHz * Math.PI * 2 * (0.7 + item.speedNormalized * 0.3);

    const worldPoint = getTrackPointAndTangent(plan.track, item.progress, item.lane);

    return {
      runnerId: item.plan.runnerId,
      gateNumber: item.plan.gateNumber,
      name: item.plan.name,
      charId: item.plan.charId,
      isPlayer: item.plan.isPlayer,
      isMob: item.plan.isMob,
      runningStyle: item.plan.runningStyle,
      progress: item.progress,
      lane: item.lane,
      liveRank,
      stridePhase,
      speedNormalized: item.speedNormalized,
      isAccelerating: item.isAccelerating,
      isOvertaking,
      activeSkillCue: item.skillForRunner,
      isRushed: item.isRushed,
      isGutsDuel: item.isGutsDuel,
      isFading: item.isFading,
      crossedFinish: item.crossedFinish,
      finalPosition: item.plan.finishPosition,
      marginLabel: item.plan.marginLabel,
      assets: item.plan.assets,
      worldPoint,
    };
  });

  const runnersByDepth = [...runners].sort((a, b) => a.lane - b.lane);
  const leaderProgress = clamp(runners[0]?.progress ?? 0, 0, 1.07);
  const focusRunnerId = activeCut.focusRunnerId || plan.playerRunnerId;
  const focusRunnerProgress =
    runners.find((r) => r.runnerId === focusRunnerId)?.progress ?? leaderProgress;
  const cameraFocusProgress = computeCameraFocusProgress(
    cameraAngle,
    leaderProgress,
    focusRunnerProgress
  );
  const packWorld = getTrackPointAndTangent(
    plan.track,
    cameraAngle === 'gate' ? 0 : cameraAngle === 'finish' ? 1 : leaderProgress,
    0.5
  );
  const trackSection: RaceTrackSection = packWorld.section;
  // STRICT physical accuracy: curvature is 0 on straights even if user forces 'Corner' camera,
  // and matches the pack's real location on the minimap across ALL camera switches!
  const cornerBendStrength = packWorld.curvature;

  const isLeftHanded = plan.track.handedness === 'left';
  const sectionLabel =
    trackSection === 'homestretch'
      ? 'Homestretch'
      : trackSection === 'backstretch'
        ? 'Backstretch'
        : trackSection === 'turn-1'
          ? isLeftHanded
            ? 'Turn 1–2 · Left Bend'
            : 'Turn 1–2 · Right Bend'
          : isLeftHanded
            ? 'Final Turn · Left Bend'
            : 'Final Turn · Right Bend';

  const sceneryZone: RaceSceneryZone =
    trackSection === 'homestretch'
      ? 'grandstand'
      : trackSection === 'backstretch'
        ? 'backstretch-trees'
        : trackSection === 'turn-1'
          ? 'turn-trees'
          : 'final-turn';

  // Venue-authentic live slope estimate (e.g. Nakayama's steep finish hill, Tokyo's Keyaki climb, Kyoto's Yodo hill)
  const lowerTrack = plan.track.racetrack.toLowerCase();
  let slopePercent = 0;
  if (lowerTrack.includes('nakayama')) {
    slopePercent =
      trackSection === 'homestretch'
        ? packWorld.loopFraction >= 0.86 || packWorld.loopFraction <= 0.04
          ? 2.2
          : -1.4
        : trackSection === 'turn-1'
          ? -1.2
          : trackSection === 'backstretch'
            ? -0.6
            : -0.9;
  } else if (lowerTrack.includes('tokyo')) {
    slopePercent =
      trackSection === 'homestretch'
        ? packWorld.loopFraction >= 0.82 && packWorld.loopFraction <= 0.96
          ? 1.9
          : 0.2
        : trackSection === 'backstretch'
          ? 0.8
          : trackSection === 'turn-1'
            ? -0.7
            : -0.4;
  } else if (lowerTrack.includes('kyoto')) {
    slopePercent = trackSection === 'backstretch' ? 1.8 : trackSection === 'final-turn' ? -1.6 : 0.1;
  } else if (lowerTrack.includes('hanshin')) {
    slopePercent = trackSection === 'homestretch' ? 1.8 : trackSection === 'backstretch' ? -0.5 : 0.2;
  } else {
    slopePercent = trackSection === 'homestretch' ? 0.6 : trackSection === 'final-turn' ? -0.4 : 0;
  }

  // Smooth live estimated speed in km/h grounded in surface, tempo, and leader speedNormalized
  const baseSpeed =
    plan.track.surface === 'Dirt'
      ? 55.8
      : plan.track.paceTempo === 'High'
        ? 61.6
        : plan.track.paceTempo === 'Slow'
          ? 57.4
          : 59.8;
  const leaderSpeedNorm = runners[0]?.speedNormalized ?? 1;
  const estimatedSpeedKmh =
    t <= 0.045
      ? 0
      : Number(
          clamp(
            baseSpeed + (leaderSpeedNorm - 0.92) * 14 - slopePercent * 0.45 + (phase === 'final-stretch' ? 2.4 : 0),
            34.0,
            67.8
          ).toFixed(1)
        );

  const distanceCoveredMeters = Math.min(
    plan.track.distanceMeters,
    Math.round(clamp(leaderProgress, 0, 1) * plan.track.distanceMeters)
  );
  const distanceRemainingMeters = Math.max(0, plan.track.distanceMeters - distanceCoveredMeters);

  // Active broadcast overlay banner
  let activeBanner: SampledRaceFrame['activeBanner'] = null;
  const leaderCrossedFinish = t >= plan.finishLineTime && leaderProgress >= 1.0 - 1e-4;
  if (t >= 0.045 && t <= 0.09) {
    activeBanner = { title: 'Gates Open!', subtitle: `${plan.raceName} · ${plan.track.distanceLabel}`, kind: 'start' };
  } else if (activeSkillCue) {
    activeBanner = {
      title: activeSkillCue.isEvolved ? `★ ${activeSkillCue.displayName}` : activeSkillCue.displayName,
      subtitle: `${activeSkillCue.runnerName}${activeSkillCue.jpHint ? ` · ${activeSkillCue.jpHint}` : ''}`,
      kind: 'skill',
    };
  } else if (plan.rushedCueWindow && t >= plan.rushedCueWindow.startTime && t <= plan.rushedCueWindow.endTime) {
    activeBanner = { title: 'Rushed!', subtitle: 'Burning early stamina', kind: 'rushed' };
  } else if (plan.gutsDuelWindow && t >= plan.gutsDuelWindow.startTime && t <= plan.gutsDuelWindow.endTime) {
    activeBanner = { title: 'Guts Duel!', subtitle: 'Refusing to yield down the stretch', kind: 'guts' };
  } else if (plan.staminaFadeStartTime && t >= plan.staminaFadeStartTime && t < plan.staminaFadeStartTime + 0.065) {
    activeBanner = { title: 'Losing Pace', subtitle: 'Low late stamina', kind: 'fade' };
  } else if (t >= 0.67 && t <= 0.725) {
    activeBanner = { title: 'Final Spurt', subtitle: `${Math.max(100, Math.round(plan.track.distanceMeters * plan.track.straightRatio))}m to go`, kind: 'spurt' };
  } else if (leaderCrossedFinish) {
    activeBanner = {
      title: plan.hasDeadHeatForWin ? 'Photo Finish · Dead Heat' : 'Finish!',
      subtitle: `${plan.participants[0].name} wins`,
      kind: 'finish',
    };
  }

  let commentary =
    plan.commentaryBeats.find((b) => t >= b.startTime && t < b.endTime) ||
    plan.commentaryBeats[plan.commentaryBeats.length - 1];
  if (!leaderCrossedFinish && commentary && commentary.startTime >= plan.finishLineTime) {
    // Never declare a winner before the leader physically crosses the finish line
    commentary =
      plan.commentaryBeats[plan.commentaryBeats.length - 2] || commentary;
  }

  const isPhotoFinish = Boolean(
    plan.isCloseFinish && t >= plan.finishLineTime - 0.04 && t <= plan.finishLineTime + 0.03
  );

  return {
    normalizedTime: t,
    elapsedSeconds,
    durationSeconds: plan.durationSeconds,
    distanceCoveredMeters,
    distanceRemainingMeters,
    phase,
    phaseLabel,
    cameraAngle,
    cameraLabel,
    cameraProgress,
    focusRunnerId,
    activeSkillCue,
    activeBanner,
    commentaryText: commentary?.text || '',
    leaderProgress,
    cameraFocusProgress,
    trackSection,
    sectionLabel,
    sceneryZone,
    slopePercent,
    estimatedSpeedKmh,
    runners,
    runnersByDepth,
    isFinished: t >= 1,
    isPhotoFinish,
    cornerBendStrength,
  };
}
