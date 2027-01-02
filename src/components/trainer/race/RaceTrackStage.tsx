import React, { useMemo } from 'react';
import {
  getCameraProjectionParams,
  isFinishLineInCameraFrame,
  type RaceBroadcastPlan,
  type SampledRaceFrame,
  type SampledRunnerFrame,
} from '../../../utils/raceSimulationTimeline';
import { RaceRunnerFigure } from './RaceRunnerFigure';

interface RaceTrackStageProps {
  plan: RaceBroadcastPlan;
  frame: SampledRaceFrame;
  isCompactViewport: boolean;
  reducedMotion: boolean;
  isFullscreen?: boolean;
  /** Post-finish winner's celebratory lap mode along the grandstand homestretch */
  victoryLapMode?: boolean;
  /** 0..1 progress along the victory lap */
  victoryLapProgress?: number;
}

function getSkyPalette(weather: RaceBroadcastPlan['track']['weather'], isInternational: boolean) {
  switch (weather) {
    case 'Rainy':
      return 'linear-gradient(180deg, #334155 0%, #64748B 52%, #94A3B8 100%)';
    case 'Snowy':
      return 'linear-gradient(180deg, #64748B 0%, #CBD5E1 56%, #E2E8F0 100%)';
    case 'Cloudy':
      return 'linear-gradient(180deg, #475569 0%, #94A3B8 54%, #CBD5E1 100%)';
    case 'Sunny':
    default:
      return isInternational
        ? 'linear-gradient(180deg, #0369A1 0%, #38BDF8 56%, #BAE6FD 100%)'
        : 'linear-gradient(180deg, #0284C7 0%, #38BDF8 52%, #E0F2FE 100%)';
  }
}

function getTrackSurfacePalette(
  surface: 'Turf' | 'Dirt',
  condition: RaceBroadcastPlan['track']['trackCondition']
) {
  if (surface === 'Dirt') {
    if (condition === 'Heavy' || condition === 'Soft') {
      return { base: '#8B6239', stripe: '#7B552F', border: '#5F3F20', hedge: '#2A4B31' };
    }
    return { base: '#C89B67', stripe: '#BA8D5A', border: '#8C6239', hedge: '#2E5935' };
  }
  if (condition === 'Heavy') {
    return { base: '#2D6A3E', stripe: '#245832', border: '#1B4326', hedge: '#1E4629' };
  }
  if (condition === 'Soft') {
    return { base: '#348349', stripe: '#2C723F', border: '#215730', hedge: '#20512D' };
  }
  return { base: '#2EA34E', stripe: '#269043', border: '#1B6E32', hedge: '#1F5630' };
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Dense multi-tier SVG stadium crowd of actual stylized spectator silhouettes
 * (rounded heads, shoulders, raised cheering arms, waving flags/scarves) — replaces flat stick bars.
 */
const StadiumCrowdTiers: React.FC<{
  count: number;
  seed: number;
  elapsedSeconds: number;
  isExcited: boolean;
  reducedMotion: boolean;
}> = ({ count, seed, elapsedSeconds, isExcited, reducedMotion }) => {
  const rows = useMemo(() => {
    const jacketColors = [
      '#F8FAFC', '#E2E8F0', '#1E3A8A', '#991B1B', '#065F46',
      '#B45309', '#6D28D9', '#BE185D', '#0F766E', '#334155',
      '#FCA5A5', '#93C5FD', '#FDE68A', '#A7F3D0',
    ];
    const hairColors = ['#1E293B', '#3F2E26', '#0F172A', '#573726', '#475569'];
    const makeRow = (rowIdx: number, rowCount: number) =>
      Array.from({ length: rowCount }, (_, i) => {
        const h = (i * 37 + rowIdx * 97 + seed * 13) >>> 0;
        const x = ((i + 0.5) / rowCount) * 100 + ((h % 10) - 5) * 0.08;
        const hasFlag = isExcited ? h % 7 === 0 : h % 14 === 0;
        const raisedArm = isExcited ? h % 3 === 0 : h % 6 === 0;
        return {
          key: `${rowIdx}-${i}`,
          x,
          jacket: jacketColors[h % jacketColors.length],
          hair: hairColors[(h >> 3) % hairColors.length],
          flagColor: h % 2 === 0 ? '#FBBF24' : h % 3 === 0 ? '#F43F5E' : '#38BDF8',
          phase: (h % 628) / 100,
          hasFlag,
          raisedArm,
        };
      });
    return [
      { yBase: 38, scale: 0.72, people: makeRow(0, count + 12) },
      { yBase: 64, scale: 0.88, people: makeRow(1, count + 8) },
      { yBase: 92, scale: 1.05, people: makeRow(2, count) },
    ];
  }, [count, seed, isExcited]);

  const speed = isExcited ? 7.2 : 4.2;

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="w-full h-full block"
      aria-hidden="true"
    >
      {/* Concrete stadium tier risers */}
      <rect x="0" y="0" width="100" height="100" fill="#0F172A" />
      <rect x="0" y="34" width="100" height="4" fill="#334155" opacity="0.8" />
      <rect x="0" y="61" width="100" height="4.5" fill="#475569" opacity="0.85" />
      <rect x="0" y="88" width="100" height="5" fill="#64748B" opacity="0.85" />

      {rows.map((row, rIdx) => (
        <g key={rIdx}>
          {row.people.map((p) => {
            const lift =
              reducedMotion
                ? 0
                : Math.max(0, Math.sin(elapsedSeconds * speed + p.phase)) * (isExcited ? 3.8 : 1.6);
            const y = row.yBase - lift * 0.65;
            const s = row.scale;
            return (
              <g key={p.key} transform={`translate(${p.x.toFixed(2)}, ${y.toFixed(2)}) scale(${s})`}>
                {/* Shoulders & Torso */}
                <path
                  d="M -1.15 6 Q -1.25 -1 0 -1 Q 1.25 -1 1.15 6 Z"
                  fill={p.jacket}
                  opacity="0.94"
                />
                {/* Head */}
                <circle cx="0" cy="-4.6" r="2.2" fill="#FDE8DC" />
                <path d="M -2.2 -4.8 Q 0 -7.6 2.2 -4.8 Q 1.2 -5.8 -1.2 -5.8 Z" fill={p.hair} />
                {/* Raised cheering arm / lightstick */}
                {p.raisedArm && (
                  <line
                    x1="1.05"
                    y1="-0.5"
                    x2="1.9"
                    y2={-8.2 - lift * 0.6}
                    stroke={p.jacket}
                    strokeWidth="0.9"
                    strokeLinecap="round"
                  />
                )}
                {/* Waving fan pennant / race towel */}
                {p.hasFlag && (
                  <g transform={`translate(1.8, ${(-8.8 - lift * 0.7).toFixed(1)})`}>
                    <rect x="0" y="-4" width="2.8" height="3.8" rx="0.4" fill={p.flagColor} opacity="0.92" />
                  </g>
                )}
              </g>
            );
          })}
          {/* Tiered glass/metal safety handrail */}
          <line x1="0" y1={row.yBase + 6} x2="100" y2={row.yBase + 6} stroke="rgba(226,232,240,0.45)" strokeWidth="0.9" />
        </g>
      ))}
    </svg>
  );
};

/**
 * Lush Japan Cup / Arima Kinen-style backstretch & turn scenery:
 * pine/cypress tree lines, trimmed dark green hedges, distant city/stadium skyline,
 * inner parallel course rail, and pockets of trackside fans cheering along the corner fence!
 */
const BackstretchTreesScenery: React.FC<{
  seed: number;
  isTurn: boolean;
  isTurf: boolean;
  elapsedSeconds: number;
  reducedMotion: boolean;
  scrollOffsetPx: number;
  hedgeColor: string;
  isInternational: boolean;
}> = ({ seed, isTurn, isTurf, elapsedSeconds, reducedMotion, scrollOffsetPx, hedgeColor, isInternational }) => {
  const trees = useMemo(() => {
    const greens = ['#14532D', '#166534', '#15803D', '#0F3D22', '#1B4332', '#2D6A4F'];
    return Array.from({ length: 42 }, (_, i) => {
      const h = (i * 53 + seed * 19) >>> 0;
      return {
        i,
        x: (i / 41) * 102 - 1,
        w: 3.4 + (h % 4) * 0.85,
        height: 36 + (h % 38),
        color: greens[h % greens.length],
        isPine: h % 3 === 0,
      };
    });
  }, [seed]);

  const cornerFans = useMemo(() => {
    if (!isTurn) return [];
    const cols = ['#F8FAFC', '#FCA5A5', '#93C5FD', '#FDE68A', '#F9A8D4', '#A7F3D0', '#1E3A8A'];
    return Array.from({ length: 34 }, (_, i) => {
      const h = (i * 29 + seed * 11) >>> 0;
      // Cluster cheering fans in realistic pockets along the bend
      const cluster = i < 12 ? 6 + i * 1.4 : i < 24 ? 42 + (i - 12) * 1.5 : 78 + (i - 24) * 1.7;
      return {
        i,
        x: cluster,
        color: cols[h % cols.length],
        phase: (h % 628) / 100,
        flag: h % 5 === 0,
      };
    });
  }, [isTurn, seed]);

  return (
    <div
      className="absolute top-0 bottom-0 left-0 will-change-transform"
      style={{
        width: '200%',
        transform: `translate3d(${((scrollOffsetPx * 0.25) % 480) - 480}px, 0, 0)`,
      }}
    >
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
        {/* Distant soft horizon skyline (Tokyo/Nakayama buildings peeking over trees) */}
        {[8, 17, 29, 44, 58, 72, 86, 108, 121, 138, 152, 169, 184].map((bx, i) => (
          <rect
            key={bx}
            x={bx}
            y={12 + (i % 3) * 10}
            width={4 + (i % 4) * 2.2}
            height={52}
            fill={isInternational ? '#475569' : '#64748B'}
            opacity="0.34"
          />
        ))}

        {/* Two repeated spans of lush Japanese cypress / pine grove */}
        {[0, 100].map((offset) => (
          <g key={offset} transform={`translate(${offset}, 0)`}>
            {trees.map((t) =>
              t.isPine ? (
                <polygon
                  key={t.i}
                  points={`${t.x},${82} ${t.x + t.w * 0.5},${82 - t.height} ${t.x + t.w},${82}`}
                  fill={t.color}
                  opacity="0.95"
                />
              ) : (
                <ellipse
                  key={t.i}
                  cx={t.x + t.w * 0.5}
                  cy={74 - t.height * 0.36}
                  rx={t.w * 0.85}
                  ry={t.height * 0.56}
                  fill={t.color}
                  opacity="0.94"
                />
              )
            )}

            {/* Trimmed JRA Dark Emerald Hedge Wall */}
            <rect x="0" y="64" width="100" height="22" fill={hedgeColor} />
            <rect x="0" y="64" width="100" height="4" fill="#2D6A4F" opacity="0.65" />

            {/* Parallel Inner Dirt / Training Course Band glimpsed behind main rail */}
            <rect x="0" y="84" width="100" height="8" fill={isTurf ? '#A88255' : '#1F7A3B'} opacity="0.72" />
            <line x1="0" y1="84" x2="100" y2="84" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />

            {/* Corner Fan Pockets watching along the fence */}
            {cornerFans.map((f) => {
              const lift = reducedMotion ? 0 : Math.max(0, Math.sin(elapsedSeconds * 5 + f.phase)) * 2.5;
              return (
                <g key={f.i} transform={`translate(${f.x.toFixed(1)}, ${(86 - lift).toFixed(1)})`}>
                  <path d="M -0.8 5 Q 0 -1 0.8 5 Z" fill={f.color} />
                  <circle cx="0" cy="-2.8" r="1.35" fill="#FDE8DC" />
                  {f.flag && <rect x="0.8" y="-6.5" width="1.8" height="2.6" fill="#FBBF24" />}
                </g>
              );
            })}
          </g>
        ))}

        {/* Trackside sponsor apron strip */}
        <rect x="0" y="92" width="200" height="8" fill={isTurf ? '#065F46' : '#78350F'} />
      </svg>
    </div>
  );
};

/**
 * 2.5D Umamusume-style Broadcast Stage synchronized strictly to the shared parametric oval geometry:
 *   - ZERO invented fake curves: curvature comes ONLY from real track geometry on EVERY camera!
 *   - When on a straight, ALL cameras (even Corner!) render straight rails & turf stripes.
 *   - When on a turn, ALL side/wide/corner/stretch/front cameras curve realistically matching the minimap!
 *   - True oncoming low-angle telephoto Front camera: runners charge FROM horizon TOWARD the camera & finish!
 *   - Real multi-tier stadium fan silhouettes on homestretch; lush pine/hedge/skyline + corner fan pockets on backstretch & turns!
 *   - JRA-style upright blue-and-white distance furlong boards (200m / 400m / 600m...) & scrolling white rail posts!
 */
export const RaceTrackStage: React.FC<RaceTrackStageProps> = ({
  plan,
  frame,
  isCompactViewport,
  reducedMotion,
  isFullscreen = false,
  victoryLapMode = false,
  victoryLapProgress = 0,
}) => {
  const { track } = plan;
  const isTurf = track.surface === 'Turf';
  const surfacePal = getTrackSurfacePalette(track.surface, track.trackCondition);
  const skyBg = getSkyPalette(track.weather, track.isInternational);

  const cam = victoryLapMode ? 'side' : frame.cameraAngle;
  const isFrontView = !victoryLapMode && cam === 'front';
  const isGateView = !victoryLapMode && cam === 'gate';
  const isWideView = !victoryLapMode && cam === 'wide';
  const isCornerView = !victoryLapMode && cam === 'corner';
  const isCloseupView = !victoryLapMode && cam === 'closeup';
  const isFinishView = !victoryLapMode && cam === 'finish';
  const isStretchView = !victoryLapMode && cam === 'stretch';

  const sceneryZone = victoryLapMode ? 'grandstand' : frame.sceneryZone;
  const showGrandstand = sceneryZone === 'grandstand' || isGateView || isFinishView;

  const scrollPx = victoryLapMode
    ? victoryLapProgress * 1200
    : frame.leaderProgress * track.distanceMeters * 1.48;
  const rightFacingScroll = -scrollPx;

  // Prestige scaling for stadium crowd density
  const gradeUpper = (plan.grade || '').toUpperCase();
  const isG1 = gradeUpper.includes('G1') || gradeUpper === 'GI';
  const isGraded = isG1 || gradeUpper.includes('G2') || gradeUpper.includes('G3');
  const crowdPerRow = isG1 ? 76 : isGraded ? 56 : 36;
  const isCrowdExcited = isG1 || victoryLapMode || frame.phase === 'final-stretch' || frame.phase === 'photo-finish';

  // STRICT PHYSICAL CURVATURE: 0 on straights, signed by track handedness on actual bends!
  const activeBend = victoryLapMode ? 0 : frame.cornerBendStrength;
  const isInRealCurve = Math.abs(activeBend) > 0.05;
  const bendDir = activeBend < 0 ? -1 : 1;
  // Gentle horizon tilt ONLY during a genuine turn (never invented on straights!)
  const gentleBankDeg = isInRealCurve ? clamp(activeBend * 0.75, -0.75, 0.75) : 0;

  const focusRunner =
    frame.runners.find((x) => x.runnerId === frame.focusRunnerId) ||
    frame.runners.find((x) => x.isPlayer) ||
    frame.runners[0];
  const focusProgress = focusRunner?.progress ?? frame.leaderProgress;

  // Authoritative physical Finish Line visibility & screen coordinates
  const finishInfo = victoryLapMode
    ? { visible: false, screenXPct: 999 }
    : isFinishLineInCameraFrame(cam, frame.leaderProgress, focusProgress);

  // Authoritative projection constants shared with isFinishLineInCameraFrame()
  const activeProj = getCameraProjectionParams(cam);

  // Physical Starting Gate (progress = 0) scrolling smoothly out behind pack on early break
  const trackGateXPct =
    !isGateView && !isFrontView && !isFinishView && !victoryLapMode
      ? activeProj.anchor - frame.leaderProgress * activeProj.spread
      : -999;
  const showSideTrackGate = trackGateXPct >= -14 && trackGateXPct <= 105;

  // Victory lap winner(s): handle dead heat for 1st cleanly!
  const victoryWinners = useMemo(() => {
    if (!victoryLapMode) return [];
    const winners = frame.runners.filter((r) => r.finalPosition === 1);
    return winners.length > 0 ? winners : [frame.runners[0]].filter(Boolean);
  }, [victoryLapMode, frame.runners]);

  const computeScreenPlacement = (r: SampledRunnerFrame) => {
    const deltaFromLeader = frame.leaderProgress - r.progress;
    const isFocused = r.runnerId === frame.focusRunnerId;

    if (isGateView) {
      const idx = r.gateNumber - 1;
      const total = Math.max(1, plan.participants.length);
      const col = idx / Math.max(1, total - 1);
      const gateExit = Math.max(0, (frame.normalizedTime - 0.045) / 0.04);
      const xPct = 8 + col * 84;
      const yPct = 56 + (idx % 2) * 10 - gateExit * 8;
      const size = (isCompactViewport ? 50 : isFullscreen ? 82 : 68) + (idx % 2) * 5;
      return { xPct, yPct, size, zIndex: 20 + (idx % 2) * 4, showLabel: r.isPlayer };
    }

    if (isFrontView) {
      // True low-angle telephoto head-on shot (inspired by real Umamusume finish-straight cam):
      // Camera sits ahead of the pack pulling backward. Leader is unmistakably closest/largest/lowest
      // in clear lower-center foreground; trailing runners fan diagonally upward & smaller behind her.
      const distBehindLeader = clamp(frame.leaderProgress - r.progress, 0, 0.22);
      const leadDepth = frame.leaderProgress >= 0.80 ? 0.96 : 0.91;
      // Subtle rank tie-breaker (only separates runners within ~0.002 of each other; never invents upsets)
      const rankBias = r.liveRank <= 1 ? 0 : Math.min(0.032, (r.liveRank - 1) * 0.004);
      const depth = clamp(
        leadDepth - Math.pow(distBehindLeader, 0.86) * 5.6 - (distBehindLeader < 0.004 ? rankBias : rankBias * 0.4),
        0.08,
        0.96
      );

      // Handedness-aware sweeping perspective corridor (leader breaks cleanly in foreground center!)
      const isRightHanded = track.handedness !== 'left';
      const corridorCenter = isRightHanded ? 53 : 47;
      const laneSpread = 16 + depth * 74;
      const curveShift = isInRealCurve ? activeBend * (1 - depth) * 20 : 0;
      let baseX = corridorCenter + (r.lane - 0.5) * laneSpread + curveShift;

      // Gently open sightline around #1 leader so #2-#5 frame her shoulders instead of blocking her
      if (r.liveRank === 1) {
        baseX = corridorCenter + (r.lane - 0.5) * 24 + curveShift * 0.15;
      } else if (distBehindLeader < 0.045) {
        const leaderLaneX = corridorCenter + curveShift * 0.15;
        const dx = baseX - leaderLaneX;
        const minClear = 12 + (1 - distBehindLeader / 0.045) * 10;
        if (Math.abs(dx) < minClear) {
          const pushSide = (r.gateNumber % 2 === 0 ? 1 : -1) * (dx === 0 ? 1 : Math.sign(dx));
          baseX = leaderLaneX + pushSide * minClear;
        }
      }

      const xPct = clamp(baseX, 8, 92);
      // Horizon sits at ~8% inside the taller 72% track surface; leader boots land cleanly at ~89%
      const yPct = 9 + Math.pow(depth, 1.32) * 80;
      const minSz = isCompactViewport ? 28 : isFullscreen ? 46 : 38;
      const maxSz = isCompactViewport ? 104 : isFullscreen ? 176 : 146;
      const size = minSz + Math.pow(depth, 1.38) * (maxSz - minSz);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(depth * 140) + (r.liveRank === 1 ? 12 : r.isPlayer ? 6 : 0),
        showLabel: r.isPlayer || r.liveRank <= 2,
      };
    }

    // Shared real curve offset across ALL non-front cameras (strictly 0 on straights!)
    const applyRealCurveOffset = (xPct: number, baseY: number) => {
      if (!isInRealCurve) return baseY;
      const normX = (xPct - 50) / 50; // -1..+1 across stage
      const arcDipPct = (1 - normX * normX) * 9.5 * Math.abs(activeBend) * (bendDir < 0 ? 1 : -0.78);
      return clamp(baseY - arcDipPct, 22, 92);
    };

    const fullScale = isFullscreen ? 1.2 : 1.0;

    if (isCloseupView) {
      const deltaFromFocus = r.progress - focusProgress;
      const xPct = clamp(activeProj.anchor + deltaFromFocus * activeProj.spread, 5, 95);
      const yPct = applyRealCurveOffset(xPct, 44 + r.lane * 40);
      const base = (isCompactViewport ? 72 : 108) * fullScale;
      const size = isFocused ? base * 1.18 : base * (0.76 + r.lane * 0.24);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(r.lane * 100) + (isFocused ? 20 : 0),
        showLabel: isFocused || r.isPlayer || r.liveRank <= 2,
      };
    }

    if (isWideView) {
      const xPct = clamp(activeProj.anchor - deltaFromLeader * activeProj.spread, 6, 92);
      const yPct = applyRealCurveOffset(xPct, 34 + r.lane * 50);
      const size = ((isCompactViewport ? 42 : 60) + r.lane * (isCompactViewport ? 16 : 26)) * fullScale;
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 4 : 0),
        showLabel: r.isPlayer || r.liveRank === 1,
      };
    }

    if (isFinishView) {
      const finishLineDist = r.progress - 1.0;
      const xPct = clamp(activeProj.anchor + finishLineDist * activeProj.spread, 6, 95);
      const yPct = 35 + r.lane * 50; // Homestretch finish is always straight!
      const size = ((isCompactViewport ? 54 : 74) + r.lane * (isCompactViewport ? 20 : 28)) * fullScale;
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 5 : 0),
        showLabel: r.isPlayer || r.liveRank <= 3,
      };
    }

    // Side, Corner, and Stretch — all use IDENTICAL real curve geometry when on a bend!
    const xPct = clamp(activeProj.anchor - deltaFromLeader * activeProj.spread, 6, 93);
    const yPct = applyRealCurveOffset(xPct, 34 + r.lane * 50);
    const size =
      ((isCompactViewport ? (isStretchView ? 52 : 46) : isStretchView ? 74 : 64) +
        r.lane * (isCompactViewport ? 20 : 32)) *
      fullScale;
    return {
      xPct,
      yPct,
      size,
      zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 4 : 0),
      showLabel: r.isPlayer || r.liveRank <= 2,
    };
  };

  // Deterministic screen-space anti-overlap separation pass so chibis stay distinct & legible
  // even in tight packs and finish-line crossings while preserving authoritative finish order.
  const resolvedPlacements = (() => {
    const map = new Map<string, ReturnType<typeof computeScreenPlacement>>();
    if (victoryLapMode) return map;

    const list = frame.runnersByDepth.map((runner) => ({
      runner,
      pos: computeScreenPlacement(runner),
    }));

    if (!isGateView && list.length > 1) {
      const sorted = [...list].sort(
        (a, b) => a.runner.liveRank - b.runner.liveRank || a.runner.gateNumber - b.runner.gateNumber
      );

      if (isFrontView) {
        // Front cam preserves Y depth strictly for rank; separate horizontally only when overlapping
        const minX = isCompactViewport ? 8.0 : 9.0;
        const minY = isCompactViewport ? 7.0 : 8.5;
        for (let iter = 0; iter < 3; iter++) {
          for (let i = 0; i < sorted.length; i++) {
            for (let j = i + 1; j < sorted.length; j++) {
              const a = sorted[i].pos;
              const b = sorted[j].pos;
              const dx = b.xPct - a.xPct;
              const dy = b.yPct - a.yPct;
              if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
                const push = (minX - Math.abs(dx)) * 0.45;
                const dir = dx === 0 ? (sorted[j].runner.gateNumber % 2 === 0 ? 1 : -1) : Math.sign(dx);
                b.xPct = clamp(b.xPct + dir * push, 7, 93);
              }
            }
          }
        }
      } else {
        // Non-front cameras separate primarily along Y (lanes) so X progress vs Finish Line stays honest!
        const minX = isCompactViewport ? 6.8 : 7.8;
        const minY = isCompactViewport ? 8.2 : 9.8;
        const minYBound = isInRealCurve ? 26 : 31;
        const maxYBound = 91;
        const keepLineSide = isFinishView && finishInfo.visible;
        const lineX = finishInfo.screenXPct;

        for (let iter = 0; iter < 4; iter++) {
          for (let i = 0; i < sorted.length; i++) {
            for (let j = i + 1; j < sorted.length; j++) {
              const ra = sorted[i].runner;
              const rb = sorted[j].runner;
              const a = sorted[i].pos;
              const b = sorted[j].pos;
              const dx = a.xPct - b.xPct;
              const dy = a.yPct - b.yPct;
              if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
                const overlapY = minY - Math.abs(dy);
                const dirY = dy === 0 ? (rb.gateNumber % 2 === 0 ? 1 : -1) : Math.sign(-dy);
                const prevAY = a.yPct;
                const prevBY = b.yPct;
                a.yPct = clamp(a.yPct - dirY * overlapY * 0.48, minYBound, maxYBound);
                b.yPct = clamp(b.yPct + dirY * overlapY * 0.52, minYBound, maxYBound);

                // If both runners hit a rail bound and still sit on top of each other, apply a tiny X nudge
                if (Math.abs(a.yPct - b.yPct) < minY * 0.55 && Math.abs(a.yPct - prevAY) + Math.abs(b.yPct - prevBY) < 0.8) {
                  const nudge = Math.min(0.85, (minX - Math.abs(dx)) * 0.2);
                  const newBX = clamp(b.xPct - nudge, 6, 93);
                  if (keepLineSide && rb.crossedFinish && newBX < lineX + 0.6) {
                    // Never push a finished runner back behind the checkered finish line
                  } else {
                    b.xPct = newBX;
                  }
                  const newAX = clamp(a.xPct + nudge * 0.5, 6, 93);
                  if (keepLineSide && !ra.crossedFinish && newAX >= lineX - 0.6) {
                    // Never push an unfinished runner visually across the finish line early
                  } else {
                    a.xPct = newAX;
                  }
                }
              }
            }
          }
        }
        // Keep depth ordering synced cleanly with final Y position
        for (const item of sorted) {
          item.pos.zIndex = Math.round(item.pos.yPct * 1.4) + (item.runner.isPlayer ? 6 : 0);
        }
      }
    }

    for (const item of list) {
      map.set(item.runner.runnerId, item.pos);
    }
    return map;
  })();

  const rainDrops = useMemo(() => Array.from({ length: 28 }, (_, i) => i), []);
  const snowFlakes = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const confettiItems = useMemo(() => Array.from({ length: 32 }, (_, i) => i), []);

  const furlongMarkers = useMemo(() => {
    const step = track.distanceMeters >= 2400 ? 400 : 200;
    const list: number[] = [];
    for (let m = step; m < track.distanceMeters; m += step) {
      list.push(m);
    }
    return list;
  }, [track.distanceMeters]);

  const activeSkill = !victoryLapMode ? frame.activeSkillCue : null;
  const focusRunnerForSkill = activeSkill
    ? frame.runners.find((r) => r.runnerId === activeSkill.runnerId)
    : null;

  const gateOpenProgress = clamp((frame.normalizedTime - 0.045) / 0.03, 0, 1);
  // Front camera ground rush & rail post animation scrolling TOWARD viewer (camera pulls backward!)
  const frontScrollCycles = frame.leaderProgress * track.distanceMeters * 0.22;
  const frontBandOffsetPct = (frame.leaderProgress * track.distanceMeters * 2.2) % 44;
  // Perspective curve shift at vanishing horizon for front camera
  const frontVanishShift = isInRealCurve ? activeBend * 18 : 0;
  const isRightHandedTrack = track.handedness !== 'left';
  // Backward-tracking Front cam optics: finish line is CLOSER to the camera than the leader
  // (bottom foreground), glides up under her feet at leaderProgress=1.0, and recedes behind her after crossing!
  const frontDeltaToFinish = 1.0 - frame.leaderProgress;
  const frontFinishLineYPct =
    frontDeltaToFinish >= 0
      ? clamp(89 + frontDeltaToFinish * 52, 89, 96.5)
      : clamp(89 + frontDeltaToFinish * 340, 72, 89);
  const frontFinishWidthPct =
    frontDeltaToFinish >= 0
      ? clamp(88 + frontDeltaToFinish * 62, 88, 99)
      : clamp(88 + frontDeltaToFinish * 300, 74, 88);
  const frontFinishScaleT = clamp((frame.leaderProgress - 0.84) / 0.16, 0, 1);

  // Height adapts smoothly for fullscreen theater mode!
  const stageHeightClass = isFullscreen
    ? 'h-[50dvh] sm:h-[58dvh] lg:h-[64dvh] min-h-[340px]'
    : 'h-[320px] sm:h-[400px] lg:h-[465px]';

  // Curved rail path helper used consistently on ALL non-front cameras when in a genuine turn
  const curvedRailYAtMid = bendDir < 0 ? -8 : 13;
  const curvedRailEdgeY = bendDir < 0 ? 11 : 1;

  return (
    <div
      className={`relative w-full ${stageHeightClass} overflow-hidden rounded-2xl border border-white/15 bg-slate-900 select-none transition-[height] duration-300`}
      style={{ background: skyBg }}
    >
      {/* Stadium World Layer */}
      <div
        className="absolute inset-[-2%] transition-transform duration-500 ease-out will-change-transform"
        style={{
          transform: `rotate(${gentleBankDeg.toFixed(2)}deg) scale(${isCloseupView ? 1.07 : 1.01})`,
        }}
      >
        {/* Sunny Sky Glow */}
        {track.weather === 'Sunny' && (
          <div
            aria-hidden="true"
            className="absolute top-4 right-16 w-28 h-28 rounded-full pointer-events-none opacity-65"
            style={{
              background: 'radial-gradient(circle, rgba(254,249,195,0.95) 0%, rgba(254,249,195,0) 70%)',
            }}
          />
        )}

        {/* Soft Distant Horizon Clouds */}
        {(track.weather === 'Sunny' || track.weather === 'Cloudy') && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[6%] h-[14%] pointer-events-none opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 90px 18px at 18% 60%, #FFFFFF 0%, transparent 70%), radial-gradient(ellipse 130px 22px at 62% 40%, #FFFFFF 0%, transparent 70%), radial-gradient(ellipse 100px 16px at 88% 72%, #FFFFFF 0%, transparent 70%)',
            }}
          />
        )}

        {/* Distant Hills / Mountain Backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[14%] h-[20%] opacity-40"
          style={{
            background: isTurf
              ? 'linear-gradient(180deg, #166534 0%, #14532D 100%)'
              : 'linear-gradient(180deg, #475569 0%, #334155 100%)',
            clipPath: 'polygon(0 75%, 14% 44%, 34% 66%, 54% 28%, 74% 58%, 90% 34%, 100% 52%, 100% 100%, 0 100%)',
          }}
        />

        {/* SCENERY ZONE: Taller soft distant backdrop on Front cam; full grandstand/trees on side views */}
        <div
          className={`absolute inset-x-0 overflow-hidden ${
            isFrontView
              ? 'top-[10%] h-[20%] bg-slate-900/55 border-b border-white/15'
              : 'top-[17%] h-[23%] bg-slate-900/90 border-b border-white/30'
          }`}
        >
          {showGrandstand ? (
            <>
              {/* Cantilevered Stadium Roof Truss */}
              <div className="absolute inset-x-0 top-0 h-[19%] bg-gradient-to-b from-slate-100 via-slate-200 to-slate-400 border-b-2 border-slate-600/70 flex items-center justify-around px-6 z-10">
                {Array.from({ length: 12 }, (_, idx) => (
                  <div key={idx} className="w-[2px] h-full bg-slate-500/35" />
                ))}
              </div>

              {/* Center Jumbotron Screen */}
              <div className="hidden sm:flex absolute left-1/2 -translate-x-1/2 top-[9%] z-20 px-3.5 py-0.5 rounded bg-slate-950/95 border border-amber-400/70 shadow-lg items-center gap-2 text-[9.5px] font-black tracking-wide text-amber-200 uppercase">
                <span className="shrink-0">{plan.gradeLabel}</span>
                <span className="text-white/40 shrink-0">·</span>
                <span className="text-white truncate max-w-[220px] lg:max-w-[360px]">{plan.raceName}</span>
              </div>

              {/* REAL Multi-Tiered Cheering Crowd Silhouettes */}
              <div
                className="absolute top-[19%] bottom-[17%] left-0 will-change-transform"
                style={{
                  width: isFrontView ? '112%' : '200%',
                  transform: isFrontView
                    ? `translate3d(${(-6 + frontVanishShift * 0.2).toFixed(1)}%, 0, 0)`
                    : `translate3d(${((rightFacingScroll * 0.22) % 480) - 480}px, 0, 0)`,
                }}
              >
                <div className="w-full h-full flex">
                  <div className={isFrontView ? 'w-full h-full' : 'w-1/2 h-full'}>
                    <StadiumCrowdTiers
                      count={crowdPerRow}
                      seed={track.distanceMeters}
                      elapsedSeconds={frame.elapsedSeconds}
                      isExcited={isCrowdExcited}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                  {!isFrontView && (
                    <div className="w-1/2 h-full">
                      <StadiumCrowdTiers
                        count={crowdPerRow}
                        seed={track.distanceMeters + 7}
                        elapsedSeconds={frame.elapsedSeconds}
                        isExcited={isCrowdExcited}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Trackside Sponsor Banner Board */}
              <div
                className="absolute inset-x-0 bottom-0 h-[17%] flex items-center justify-around px-6 text-[9px] font-black tracking-widest uppercase text-white/95 z-10 border-t border-white/25"
                style={{
                  background: isTurf
                    ? 'linear-gradient(90deg, #065F46, #047857, #065F46)'
                    : 'linear-gradient(90deg, #78350F, #92400E, #78350F)',
                }}
              >
                <span>{track.racetrack}</span>
                <span>{plan.gradeLabel}</span>
                <span>{track.distanceLabel} {track.surface}</span>
                <span className="hidden sm:inline">{plan.raceName}</span>
              </div>
            </>
          ) : (
            <BackstretchTreesScenery
              seed={track.distanceMeters}
              isTurn={sceneryZone === 'turn-trees' || sceneryZone === 'final-turn'}
              isTurf={isTurf}
              elapsedSeconds={frame.elapsedSeconds}
              reducedMotion={reducedMotion}
              scrollOffsetPx={rightFacingScroll}
              hedgeColor={surfacePal.hedge}
              isInternational={track.isInternational}
            />
          )}
        </div>

        {/* Straight Inner White Track Rail with Upright Posts (hidden only on Front or real curves) */}
        {!isFrontView && !isInRealCurve && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[39.6%] h-[2.4%] bg-gradient-to-b from-white via-slate-100 to-slate-300 border-b border-black/25 shadow-xs z-10 overflow-hidden"
          >
            <div
              className="w-[300%] h-full will-change-transform"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent 0px, transparent 42px, rgba(15,23,42,0.3) 42px, rgba(15,23,42,0.3) 45px)',
                transform: `translate3d(${((rightFacingScroll % 45) - 45).toFixed(1)}px, 0, 0)`,
              }}
            />
          </div>
        )}

        {/* MAIN TRACK SURFACE (taller 72% runway on Front cam for crisp low-angle telephoto depth!) */}
        <div
          className={`absolute inset-x-0 bottom-0 overflow-hidden ${
            isFrontView ? 'top-[28%]' : 'top-[40.5%]'
          }`}
          style={{ backgroundColor: surfacePal.base }}
        >
          {/* Side / Wide / Stretch / Corner / Finish horizontal mowing stripes */}
          {!isFrontView ? (
            <div
              className="absolute inset-y-0 left-0 will-change-transform"
              style={{
                width: '300%',
                backgroundImage: `repeating-linear-gradient(90deg, ${surfacePal.base} 0px, ${surfacePal.base} 68px, ${surfacePal.stripe} 68px, ${surfacePal.stripe} 136px)`,
                transform: `translate3d(${((rightFacingScroll % 136) - 136).toFixed(1)}px, 0, 0)`,
              }}
            />
          ) : (
            /* Head-On Front Camera: lush sunlit turf depth gradient + subtle oncoming mowing rush */
            <>
              <div
                className="absolute inset-0"
                style={{
                  background: isTurf
                    ? `linear-gradient(180deg, ${surfacePal.stripe} 0%, ${surfacePal.base} 42%, #1E6B38 100%)`
                    : `linear-gradient(180deg, ${surfacePal.stripe} 0%, ${surfacePal.base} 48%, #9A6B3F 100%)`,
                }}
              />
              <div
                className="absolute inset-0 opacity-30 will-change-transform"
                style={{
                  backgroundImage: `repeating-linear-gradient(180deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 14px, transparent 14px, transparent 44px)`,
                  backgroundPositionY: `${frontBandOffsetPct.toFixed(1)}px`,
                }}
              />
              {/* Soft atmospheric horizon haze so distant stands blend softly behind runners' ears */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[18%] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(226,232,240,0.42) 0%, rgba(226,232,240,0.08) 55%, transparent 100%)',
                }}
              />
            </>
          )}

          {/* REAL CURVED TRACK SVG GEOMETRY — shown on ALL non-front cameras whenever ACTUALLY on a turn! */}
          {!isFrontView && isInRealCurve && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Curved infield/outer shoulder wedge matching real bend direction */}
              <path
                d={
                  bendDir < 0
                    ? `M 0 ${curvedRailEdgeY} Q 50 ${curvedRailYAtMid} 100 ${curvedRailEdgeY} L 100 0 L 0 0 Z`
                    : `M 0 0 Q 50 ${curvedRailYAtMid} 100 0 L 100 0 L 0 0 Z`
                }
                fill={isTurf ? '#14532D' : '#334155'}
                opacity="0.72"
              />
              {/* Curved Inner White Rail */}
              <path
                d={`M 0 ${curvedRailEdgeY} Q 50 ${curvedRailYAtMid} 100 ${curvedRailEdgeY}`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="2.8"
              />
              {/* Subtle Curved Upright Posts */}
              <path
                d={`M 0 ${curvedRailEdgeY + 0.6} Q 50 ${curvedRailYAtMid + 0.6} 100 ${curvedRailEdgeY + 0.6}`}
                fill="none"
                stroke="rgba(15,23,42,0.4)"
                strokeWidth="1.2"
                strokeDasharray="0.8 7"
              />
              {/* Curved Lane Chalk Guidelines */}
              {[30, 52, 74].map((yPos) => (
                <path
                  key={yPos}
                  d={
                    bendDir < 0
                      ? `M 0 ${yPos + 6} Q 50 ${yPos - 10} 100 ${yPos + 6}`
                      : `M 0 ${yPos - 6} Q 50 ${yPos + 9} 100 ${yPos - 6}`
                  }
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="0.65"
                  strokeDasharray="3.5 3.5"
                />
              ))}
            </svg>
          )}

          {/* Straight Lane Chalk Guidelines (ONLY when truly on a straight!) */}
          {!isFrontView && !isInRealCurve && (
            <div className="absolute inset-0 pointer-events-none opacity-25 flex flex-col justify-evenly">
              {[0, 1, 2, 3, 4].map((l) => (
                <div key={l} className="w-full border-t border-dashed border-white/70" />
              ))}
            </div>
          )}

          {/* Low-Angle Telephoto Front Camera: sweeping inner white rail with green posts + fanning speed lanes */}
          {isFrontView && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[2]"
            >
              {(() => {
                const vxLeft = (isRightHandedTrack ? 26 : 36) + frontVanishShift;
                const vxRight = (isRightHandedTrack ? 72 : 82) + frontVanishShift;
                const innerRailIsLeft = isRightHandedTrack;
                const leftRailTopX = vxLeft;
                const leftRailBotX = -4;
                const leftRailCtrlX = leftRailTopX * 0.42 + leftRailBotX * 0.58 + frontVanishShift * 0.2;
                const rightRailTopX = vxRight;
                const rightRailBotX = 108;
                const rightRailCtrlX = rightRailTopX * 0.42 + rightRailBotX * 0.58 + frontVanishShift * 0.2;

                // Animated perspective posts along the inner rail rushing toward the camera
                const postFractions = [0, 1, 2, 3, 4, 5].map((idx) => {
                  const raw = (idx / 6 + (frontScrollCycles % 1) / 6) % 1;
                  return Math.pow(raw, 1.85); // accelerate & spread as they rush toward bottom edge!
                });
                const evalQuad = (t: number, x0: number, x1: number, x2: number) =>
                  (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2;

                return (
                  <>
                    {/* Soft darkened infield apron beyond the running rails */}
                    <polygon
                      points={`0,0 ${leftRailTopX},0 ${leftRailCtrlX},52 ${leftRailBotX},100 0,100`}
                      fill={isTurf ? 'rgba(12,56,28,0.48)' : 'rgba(40,36,30,0.45)'}
                    />
                    <polygon
                      points={`${rightRailTopX},0 100,0 100,100 ${rightRailBotX},100 ${rightRailCtrlX},52`}
                      fill={isTurf ? 'rgba(12,56,28,0.34)' : 'rgba(40,36,30,0.34)'}
                    />

                    {/* Radiating perspective lane & motion lines from vanishing horizon */}
                    {[0.25, 0.5, 0.75].map((frac) => {
                      const topX = leftRailTopX + (rightRailTopX - leftRailTopX) * frac;
                      const ctrlX = leftRailCtrlX + (rightRailCtrlX - leftRailCtrlX) * frac;
                      const botX = leftRailBotX + (rightRailBotX - leftRailBotX) * frac;
                      return (
                        <path
                          key={frac}
                          d={`M ${topX.toFixed(1)} 0 Q ${ctrlX.toFixed(1)} 52 ${botX.toFixed(1)} 100`}
                          fill="none"
                          stroke={frac === 0.5 ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.22)'}
                          strokeWidth={frac === 0.5 ? '0.65' : '0.45'}
                          strokeDasharray="3.5 4.5"
                        />
                      );
                    })}

                    {/* Outer subtle far rail */}
                    <path
                      d={`M ${(innerRailIsLeft ? rightRailTopX : leftRailTopX).toFixed(1)} 0 Q ${(innerRailIsLeft ? rightRailCtrlX : leftRailCtrlX).toFixed(1)} 52 ${(innerRailIsLeft ? rightRailBotX : leftRailBotX).toFixed(1)} 100`}
                      fill="none"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth="1.2"
                    />

                    {/* Main Inner White Running Rail (bold & sweeping like real Umamusume Front Cam) */}
                    <path
                      d={`M ${(innerRailIsLeft ? leftRailTopX : rightRailTopX).toFixed(1)} 0 Q ${(innerRailIsLeft ? leftRailCtrlX : rightRailCtrlX).toFixed(1)} 52 ${(innerRailIsLeft ? leftRailBotX : rightRailBotX).toFixed(1)} 100`}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                    />

                    {/* Rushing green upright rail posts along inner rail */}
                    {postFractions.map((pt, i) => {
                      const px = evalQuad(
                        pt,
                        innerRailIsLeft ? leftRailTopX : rightRailTopX,
                        innerRailIsLeft ? leftRailCtrlX : rightRailCtrlX,
                        innerRailIsLeft ? leftRailBotX : rightRailBotX
                      );
                      const py = pt * 100;
                      const postH = 2.5 + pt * 11;
                      const postW = 0.45 + pt * 1.1;
                      return (
                        <rect
                          key={i}
                          x={(px - postW * 0.5).toFixed(2)}
                          y={py.toFixed(2)}
                          width={postW.toFixed(2)}
                          height={postH.toFixed(2)}
                          rx="0.2"
                          fill="#15803D"
                          stroke="rgba(255,255,255,0.7)"
                          strokeWidth="0.2"
                        />
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          )}

          {/* JRA-Style Distance Furlong Marker Poles (tall blue-and-white vertical posts!) */}
          {!isFrontView && !isGateView && !victoryLapMode && furlongMarkers.map((m) => {
            const p = m / track.distanceMeters;
            const dx = (p - frame.leaderProgress) * activeProj.spread + activeProj.anchor;
            if (dx < -10 || dx > 110) return null;
            const rem = track.distanceMeters - m;
            const furlongNum = Math.round(rem / 200);
            const curveLift = isInRealCurve ? (1 - Math.pow((dx - 50) / 50, 2)) * 8 * Math.abs(activeBend) * (bendDir < 0 ? 1 : -0.5) : 0;
            return (
              <div
                key={m}
                className="absolute flex flex-col items-center pointer-events-none z-10"
                style={{ left: `${dx}%`, top: `${Math.max(0, 1 - curveLift)}%` }}
              >
                <div className="px-1.5 py-0.5 rounded-[3px] bg-white text-sky-900 border-2 border-sky-600 text-[9px] font-black tabular-nums shadow-md leading-none">
                  {rem >= 1000 ? `${rem}m` : furlongNum > 0 ? `${rem}m` : 'Goal'}
                </div>
                <div className="w-[3px] h-7 bg-gradient-to-b from-sky-600 via-white to-slate-200 shadow-xs" />
              </div>
            );
          })}

          {/* Checkered Finish Line & Winning Post (STRICTLY bounded by camera frustum) */}
          {finishInfo.visible && !isFrontView && (
            <div
              data-testid="track-finish-line"
              className="absolute top-0 bottom-0 flex flex-col items-center pointer-events-none z-20"
              style={{ left: `${finishInfo.screenXPct.toFixed(2)}%`, transform: 'translateX(-50%)' }}
            >
              <div
                className="w-5 sm:w-7 h-full opacity-95 border-x border-white/80"
                style={{
                  backgroundImage:
                    'repeating-conic-gradient(#FFFFFF 0% 25%, #0F172A 0% 50%)',
                  backgroundSize: '12px 12px',
                }}
              />
              {/* Winning Goal Post (inside viewport bounds) */}
              <div className="absolute top-1.5 px-2 py-0.5 rounded bg-amber-400 text-amber-950 border border-white text-[9.5px] font-black tracking-wide uppercase shadow">
                Goal
              </div>
              {frame.leaderProgress >= 0.99 && (
                <div className="absolute inset-x-[-28px] top-[36%] h-1.5 bg-gradient-to-r from-rose-500 via-white to-rose-500 opacity-75 rotate-[-8deg] blur-[0.5px]" />
              )}
            </div>
          )}

          {/* Front-Camera Approaching Finish Line painted on turf + scaling JRA Goal Posts & Tape */}
          {finishInfo.visible && isFrontView && typeof finishInfo.depth === 'number' && (
            <div
              data-testid="track-finish-line-front"
              className="absolute left-1/2 pointer-events-none flex items-end"
              style={{
                top: `${frontFinishLineYPct.toFixed(2)}%`,
                width: `${frontFinishWidthPct.toFixed(1)}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: frontDeltaToFinish >= 0 ? 5 : 4,
                opacity: clamp(0.55 + frontFinishScaleT * 0.45, 0.55, 1),
              }}
            >
              {/* Left Goal Post */}
              <div
                className="w-2.5 bg-gradient-to-t from-white to-slate-200 border border-slate-700 rounded-t-xs shadow-lg shrink-0"
                style={{ height: `${Math.round(38 + frontFinishScaleT * 38)}px` }}
              />
              {/* Checkered Finish Line painted across the turf */}
              <div
                className="relative flex-1 border-y-2 border-white shadow-md"
                style={{
                  height: `${Math.round(9 + frontFinishScaleT * 6)}px`,
                  backgroundImage:
                    'repeating-conic-gradient(#FFFFFF 0% 25%, #0F172A 0% 50%)',
                  backgroundSize: '12px 12px',
                }}
              >
                {frame.leaderProgress >= 0.99 && (
                  <div className="absolute -top-7 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500 via-white to-rose-500 opacity-90 shadow-sm" />
                )}
              </div>
              {/* Right Goal Post + Amber Goal Marker */}
              <div
                className="relative w-2.5 bg-gradient-to-t from-amber-400 to-amber-300 border border-white rounded-t-xs shadow-lg shrink-0"
                style={{ height: `${Math.round(38 + frontFinishScaleT * 38)}px` }}
              >
                <span className="absolute -top-5 right-0 px-1.5 py-0.5 rounded bg-amber-400 text-amber-950 border border-white text-[8.5px] font-black uppercase shadow whitespace-nowrap">
                  Goal
                </span>
              </div>
            </div>
          )}

          {/* Starting Gate Stalls during Gate View (opening doors smoothly) */}
          {isGateView && (
            <div
              data-testid="starting-gate-frame"
              className="absolute inset-x-[4%] top-[6%] bottom-[14%] flex items-stretch gap-1 pointer-events-none z-10"
            >
              <div className="absolute -top-3 inset-x-0 h-2.5 rounded-t bg-slate-200 border border-slate-500 shadow-xs" />
              {plan.participants.map((p) => (
                <div
                  key={p.runnerId}
                  className="flex-1 border-x-2 border-t-4 border-slate-200/95 bg-slate-900/50 rounded-t-md flex flex-col items-center pt-1 relative overflow-hidden"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black tabular-nums border ${
                      p.isPlayer ? 'bg-amber-400 text-amber-950 border-white' : 'bg-white text-slate-900 border-slate-400'
                    }`}
                  >
                    {p.gateNumber}
                  </span>
                  <div
                    className="absolute inset-y-[26%] left-0 w-1/2 bg-slate-300/75 border-r border-slate-700/60 origin-left transition-transform duration-300"
                    style={{
                      transform: `scaleX(${Math.max(0.05, 1 - gateOpenProgress * 0.95)})`,
                    }}
                  />
                  <div
                    className="absolute inset-y-[26%] right-0 w-1/2 bg-slate-300/75 border-l border-slate-700/60 origin-right transition-transform duration-300"
                    style={{
                      transform: `scaleX(${Math.max(0.05, 1 - gateOpenProgress * 0.95)})`,
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Physical Starting Gate anchored at progress=0 scrolling behind breaking pack */}
          {showSideTrackGate && (
            <div
              data-testid="starting-gate-track-anchor"
              className="absolute top-[4%] bottom-[12%] w-10 sm:w-14 pointer-events-none z-10 border-x-2 border-t-4 border-slate-200/95 bg-slate-800/35 rounded-t-md flex flex-col items-center"
              style={{ left: `${trackGateXPct.toFixed(2)}%`, transform: 'translateX(-50%)' }}
            >
              <div className="w-full h-2 bg-slate-300/80 border-b border-slate-600/60" />
              <span className="mt-1 px-1 rounded bg-slate-900/80 text-[7px] font-black text-white uppercase">
                Gate
              </span>
            </div>
          )}

          {/* RUNNERS LAYER — Race mode vs Victory Lap mode */}
          {!victoryLapMode ? (
            <div className="absolute inset-0">
              {frame.runnersByDepth.map((runner) => {
                const pos = resolvedPlacements.get(runner.runnerId) || computeScreenPlacement(runner);
                return (
                  <div
                    key={runner.runnerId}
                    className="absolute will-change-transform transition-[opacity] duration-150"
                    style={{
                      left: `${pos.xPct.toFixed(2)}%`,
                      top: `${pos.yPct.toFixed(2)}%`,
                      transform: 'translate3d(-50%, -88%, 0)',
                      zIndex: pos.zIndex,
                    }}
                  >
                    <RaceRunnerFigure
                      runner={runner}
                      baseSizePx={pos.size}
                      facing={isFrontView ? 'front' : 'side'}
                      showLabel={pos.showLabel}
                      compact={isCompactViewport && !runner.isPlayer && runner.liveRank > 1}
                      reducedMotion={reducedMotion}
                      surface={track.surface}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            /* Victory Lap Triumph Trot along the Roaring Homestretch */
            <div className="absolute inset-0">
              {victoryWinners.map((winner, wIdx) => {
                const lapX = 24 + victoryLapProgress * 52 - wIdx * 10;
                const lapY = 64 + wIdx * 8;
                const size = isCompactViewport ? 88 : isFullscreen ? 142 : 114;
                const lapFrame: SampledRunnerFrame = {
                  ...winner,
                  stridePhase: victoryLapProgress * 22 + wIdx,
                  speedNormalized: 0.72,
                  isAccelerating: false,
                  isOvertaking: false,
                  isRushed: false,
                  isFading: false,
                  crossedFinish: true,
                };
                return (
                  <div
                    key={winner.runnerId}
                    className="absolute will-change-transform"
                    style={{
                      left: `${clamp(lapX, 16, 84)}%`,
                      top: `${lapY}%`,
                      transform: 'translate3d(-50%, -88%, 0)',
                      zIndex: 30 + wIdx,
                    }}
                  >
                    <RaceRunnerFigure
                      runner={lapFrame}
                      baseSizePx={size}
                      facing="side"
                      showLabel
                      compact={false}
                      reducedMotion={reducedMotion}
                      surface={track.surface}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Outer Foreground Track Rail with scrolling upright posts (hidden on Front cam so you stand ON the track!) */}
          {!isFrontView && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[11px] bg-gradient-to-b from-white via-slate-200 to-slate-400 border-t border-black/25 z-40 overflow-hidden"
            >
              <div
                className="w-[300%] h-full will-change-transform"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0px, transparent 58px, rgba(15,23,42,0.28) 58px, rgba(15,23,42,0.28) 62px)',
                  transform: `translate3d(${((rightFacingScroll % 62) - 62).toFixed(1)}px, 0, 0)`,
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Victory Lap Confetti Celebration */}
      {victoryLapMode && !reducedMotion && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {confettiItems.map((i) => {
            const colors = ['#FBBF24', '#F43F5E', '#38BDF8', '#34D399', '#A78BFA'];
            return (
              <div
                key={i}
                className="absolute w-2 h-1.5 rounded-xs opacity-85"
                style={{
                  backgroundColor: colors[i % colors.length],
                  left: `${(i * 17 + victoryLapProgress * 45) % 100}%`,
                  top: `${(i * 29 + victoryLapProgress * 140) % 100}%`,
                  transform: `rotate(${(i * 45 + victoryLapProgress * 360) % 360}deg)`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Weather Effects Overlay */}
      {!victoryLapMode && track.weather === 'Rainy' && !reducedMotion && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-30 overflow-hidden opacity-45">
          {rainDrops.map((i) => (
            <div
              key={i}
              className="absolute w-[1.5px] h-7 bg-sky-100 rounded-full"
              style={{
                left: `${(i * 19 + frame.elapsedSeconds * 110) % 110 - 5}%`,
                top: `${(i * 23 + frame.elapsedSeconds * 260) % 110 - 10}%`,
                transform: 'rotate(16deg)',
              }}
            />
          ))}
        </div>
      )}
      {!victoryLapMode && track.weather === 'Snowy' && !reducedMotion && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-30 overflow-hidden opacity-65">
          {snowFlakes.map((i) => (
            <div
              key={i}
              className="absolute w-1.5 h-1.5 bg-white rounded-full"
              style={{
                left: `${(i * 29 + frame.elapsedSeconds * 35) % 105}%`,
                top: `${(i * 17 + frame.elapsedSeconds * 65) % 105}%`,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Speed Lines on Final Spurt / Skill Close-Up */}
      {!victoryLapMode && (isCloseupView || isStretchView || activeSkill) && !reducedMotion && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-30 opacity-22"
          style={{
            background:
              'repeating-linear-gradient(90deg, transparent 0px, transparent 34px, rgba(255,255,255,0.65) 34px, rgba(255,255,255,0.65) 36px)',
            transform: `translate3d(${((rightFacingScroll * 3.5) % 36).toFixed(1)}px, 0, 0)`,
          }}
        />
      )}

      {/* Official Skill Activation Cut-In Banner */}
      {activeSkill && (
        <div className="absolute top-12 sm:top-14 left-3 sm:left-5 right-3 sm:right-auto max-w-md z-50 pointer-events-none animate-post-reveal">
          <div
            className="flex items-center gap-3 rounded-xl border-2 px-3 py-2 text-white shadow-xl backdrop-blur-md"
            style={{
              borderColor: activeSkill.isEvolved ? '#FBBF24' : focusRunnerForSkill?.assets.primaryColor || '#38BDF8',
              background: activeSkill.isEvolved
                ? 'linear-gradient(120deg, rgba(180,83,9,0.92), rgba(15,23,42,0.94))'
                : 'linear-gradient(120deg, rgba(15,23,42,0.92), rgba(30,58,138,0.88))',
            }}
          >
            {(focusRunnerForSkill?.assets.fullRacingArtUrl ||
              focusRunnerForSkill?.assets.racingPortraitUrl ||
              focusRunnerForSkill?.assets.iconUrl) && (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border border-white/60 bg-white shrink-0">
                <img
                  src={
                    focusRunnerForSkill.assets.racingPortraitUrl ||
                    focusRunnerForSkill.assets.fullRacingArtUrl ||
                    focusRunnerForSkill.assets.iconUrl
                  }
                  alt={activeSkill.runnerName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 leading-none mb-0.5">
                {activeSkill.isEvolved ? 'Evolved Skill Activated' : `${activeSkill.category} Skill`}
              </div>
              <div className="text-sm sm:text-base font-black leading-tight truncate">
                {activeSkill.isEvolved ? `★ ${activeSkill.displayName}` : activeSkill.displayName}
              </div>
              <div className="text-[11px] text-white/80 truncate">
                {activeSkill.runnerName}
                {activeSkill.jpHint ? ` · ${activeSkill.jpHint}` : ''}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Non-Skill Broadcast Event Banner */}
      {!victoryLapMode && !activeSkill && frame.activeBanner && (
        <div className="absolute top-12 sm:top-14 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
          <div
            className={`px-4 py-1.5 rounded-xl border text-center shadow-lg backdrop-blur-md text-white whitespace-nowrap ${
              frame.activeBanner.kind === 'rushed'
                ? 'bg-rose-700/90 border-rose-300/70'
                : frame.activeBanner.kind === 'guts'
                  ? 'bg-orange-600/90 border-amber-300/80'
                  : frame.activeBanner.kind === 'fade'
                    ? 'bg-slate-800/90 border-slate-400/60'
                    : frame.activeBanner.kind === 'finish'
                      ? 'bg-amber-500/95 border-white text-amber-950'
                      : 'bg-slate-950/85 border-white/35'
            }`}
          >
            <div className="text-sm sm:text-base font-black tracking-tight leading-tight">
              {frame.activeBanner.title}
            </div>
            {frame.activeBanner.subtitle && (
              <div className="text-[10.5px] font-semibold opacity-90">
                {frame.activeBanner.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Photo Finish Camera Flash Shimmer */}
      {!victoryLapMode && frame.isPhotoFinish && !reducedMotion && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-white pointer-events-none z-50 transition-opacity duration-200"
          style={{
            opacity: Math.max(0, 0.25 - Math.abs(frame.normalizedTime - plan.finishLineTime) * 14),
          }}
        />
      )}
    </div>
  );
};
