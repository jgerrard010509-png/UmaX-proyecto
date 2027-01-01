import React, { useMemo } from 'react';
import {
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
  /** Post-finish winner's celebratory lap mode along the grandstand homestretch */
  victoryLapMode?: boolean;
  /** 0..1 progress along the victory lap */
  victoryLapProgress?: number;
}

function getSkyPalette(weather: RaceBroadcastPlan['track']['weather'], isInternational: boolean) {
  switch (weather) {
    case 'Rainy':
      return 'linear-gradient(180deg, #334155 0%, #64748B 55%, #94A3B8 100%)';
    case 'Snowy':
      return 'linear-gradient(180deg, #64748B 0%, #CBD5E1 58%, #E2E8F0 100%)';
    case 'Cloudy':
      return 'linear-gradient(180deg, #475569 0%, #94A3B8 55%, #CBD5E1 100%)';
    case 'Sunny':
    default:
      return isInternational
        ? 'linear-gradient(180deg, #0369A1 0%, #38BDF8 58%, #BAE6FD 100%)'
        : 'linear-gradient(180deg, #0284C7 0%, #38BDF8 52%, #E0F2FE 100%)';
  }
}

function getTrackSurfacePalette(
  surface: 'Turf' | 'Dirt',
  condition: RaceBroadcastPlan['track']['trackCondition']
) {
  if (surface === 'Dirt') {
    if (condition === 'Heavy' || condition === 'Soft') {
      return { base: '#8B6239', stripe: '#7B552F', border: '#5F3F20' };
    }
    return { base: '#C89B67', stripe: '#BA8D5A', border: '#8C6239' };
  }
  if (condition === 'Heavy') {
    return { base: '#2D6A3E', stripe: '#245832', border: '#1B4326' };
  }
  if (condition === 'Soft') {
    return { base: '#348349', stripe: '#2C723F', border: '#215730' };
  }
  return { base: '#2FA64F', stripe: '#279143', border: '#1D7234' };
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * 2.5D Umamusume-style Broadcast Stage synchronized to the shared parametric stadium geometry:
 *   - True retreating head-on Front camera (track & rails rush forward, pack charges toward lens)
 *   - True curved Corner camera reflecting left/right handedness without disorienting container tilt
 *   - Strictly bounded physical Finish Line & JRA Starting Gate stalls anchored at progress 1.0 & 0.0
 *   - Multi-tier grandstand + Jumbotron + prestige-scaled animated crowd
 *   - Celebratory Victory Lap mode for post-race presentation
 */
export const RaceTrackStage: React.FC<RaceTrackStageProps> = ({
  plan,
  frame,
  isCompactViewport,
  reducedMotion,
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

  const scrollPx = victoryLapMode
    ? victoryLapProgress * 1200
    : frame.leaderProgress * track.distanceMeters * 1.45;
  const rightFacingScroll = -scrollPx;

  // Prestige scaling for stadium crowd density
  const gradeUpper = (plan.grade || '').toUpperCase();
  const isG1 = gradeUpper.includes('G1') || gradeUpper === 'GI';
  const isGraded = isG1 || gradeUpper.includes('G2') || gradeUpper.includes('G3');
  const spectatorCount = isG1 ? 64 : isGraded ? 44 : 26;

  const spectators = useMemo(() => {
    const palette = ['#F8FAFC', '#E2E8F0', '#FCA5A5', '#93C5FD', '#FDE68A', '#A7F3D0', '#FDBA74', '#F9A8D4'];
    return Array.from({ length: spectatorCount }, (_, i) => ({
      id: i,
      color: palette[(i * 7 + track.distanceMeters) % palette.length],
      heightPct: 42 + ((i * 11) % 34),
      phase: (i * 0.65) % (Math.PI * 2),
      hasPennant: isG1 ? i % 5 === 0 : isGraded ? i % 9 === 0 : false,
    }));
  }, [spectatorCount, track.distanceMeters, isG1, isGraded]);

  // Subtle corner curve metrics synced to handedness & cornerBendStrength
  const bendDir = track.handedness === 'left' ? -1 : 1; // -1 left bend, +1 right bend
  const activeBend =
    Math.abs(frame.cornerBendStrength) > 0.08
      ? frame.cornerBendStrength
      : isCornerView
        ? bendDir * track.cornerTightness * 0.85
        : 0;
  // Cap container bank strictly <= 0.7deg so the UI never feels awkwardly tilted
  const gentleBankDeg = isCornerView ? clamp(activeBend * 0.7, -0.7, 0.7) : 0;

  const focusRunner =
    frame.runners.find((x) => x.runnerId === frame.focusRunnerId) ||
    frame.runners.find((x) => x.isPlayer) ||
    frame.runners[0];
  const focusProgress = focusRunner?.progress ?? frame.leaderProgress;

  // Authoritative physical Finish Line visibility & screen coordinates
  const finishInfo = victoryLapMode
    ? { visible: false, screenXPct: 999 }
    : isFinishLineInCameraFrame(cam, frame.leaderProgress, focusProgress);

  // Physical Starting Gate (progress = 0) scrolling smoothly out behind pack on early break
  const gateSpread = isWideView ? 440 : isStretchView ? 490 : isCornerView ? 460 : 455;
  const gateAnchorX = isWideView ? 84 : isStretchView ? 78 : isCornerView ? 78 : 75;
  const trackGateXPct =
    !isGateView && !isFrontView && !isFinishView && !victoryLapMode
      ? gateAnchorX - frame.leaderProgress * gateSpread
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
      const yPct = 58 + (idx % 2) * 10 - gateExit * 8;
      const size = (isCompactViewport ? 48 : 68) + (idx % 2) * 4;
      return { xPct, yPct, size, zIndex: 20 + (idx % 2) * 4, showLabel: r.isPlayer };
    }

    if (isFrontView) {
      // Head-on broadcast camera retreating ahead of the leader:
      // runners approach down a converging lane corridor toward bottom of stage!
      const distFromCam = frame.cameraFocusProgress - r.progress;
      const depth = clamp(1 - distFromCam * 4.9, 0.06, 1.0);
      // Perspective funnel narrows toward top horizon (40%..60%) and widens at foreground (8%..92%)
      const laneSpread = 22 + depth * 64;
      const bendShift = activeBend * (1 - depth) * 12;
      const xPct = clamp(50 + (r.lane - 0.5) * laneSpread + bendShift, 6, 94);
      const yPct = 24 + Math.pow(depth, 1.15) * 63;
      const minSz = isCompactViewport ? 34 : 44;
      const maxSz = isCompactViewport ? 94 : 128;
      const size = minSz + Math.pow(depth, 1.2) * (maxSz - minSz);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(depth * 120) + (r.isPlayer ? 3 : 0),
        showLabel: r.isPlayer || r.liveRank <= 2,
      };
    }

    if (isCloseupView) {
      const deltaFromFocus = r.progress - focusProgress;
      const xPct = clamp(52 + deltaFromFocus * 580, 4, 96);
      const yPct = 47 + r.lane * 33;
      const base = isCompactViewport ? 72 : 108;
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
      const xPct = clamp(84 - deltaFromLeader * 440, 6, 92);
      const yPct = 36 + r.lane * 46;
      const size = (isCompactViewport ? 42 : 58) + r.lane * (isCompactViewport ? 16 : 24);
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
      const xPct = clamp(76 + finishLineDist * 420, 6, 95);
      const yPct = 40 + r.lane * 42;
      const size = (isCompactViewport ? 52 : 74) + r.lane * (isCompactViewport ? 20 : 28);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 5 : 0),
        showLabel: r.isPlayer || r.liveRank <= 3,
      };
    }

    if (isCornerView) {
      // Parametric arc follow along the curved track bed!
      const xPct = clamp(78 - deltaFromLeader * 460, 6, 93);
      const normX = (xPct - 50) / 50; // -1..+1 across stage
      const arcDipPct = (1 - normX * normX) * 10 * Math.abs(activeBend) * (bendDir < 0 ? 1 : -0.75);
      const yPct = clamp(38 + r.lane * 42 - arcDipPct, 24, 90);
      const size = (isCompactViewport ? 48 : 68) + r.lane * (isCompactViewport ? 24 : 36);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 4 : 0),
        showLabel: r.isPlayer || r.liveRank <= 2,
      };
    }

    // Side & Final Stretch
    const stretchSpread = isStretchView ? 490 : 455;
    const leaderScreenX = isStretchView ? 78 : 75;
    const xPct = clamp(leaderScreenX - deltaFromLeader * stretchSpread, 6, 92);
    const yPct = 39 + r.lane * 42;
    const size =
      (isCompactViewport ? (isStretchView ? 54 : 48) : isStretchView ? 76 : 66) +
      r.lane * (isCompactViewport ? 22 : 34);
    return {
      xPct,
      yPct,
      size,
      zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 4 : 0),
      showLabel: r.isPlayer || r.liveRank <= 2,
    };
  };

  const rainDrops = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const snowFlakes = useMemo(() => Array.from({ length: 22 }, (_, i) => i), []);
  const confettiItems = useMemo(() => Array.from({ length: 28 }, (_, i) => i), []);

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
  // Front camera ground stripe animation offset (rushes forward cleanly toward viewer)
  const frontBandOffsetPct = ((frame.cameraFocusProgress * track.distanceMeters * 1.1) % 36);

  return (
    <div
      className="relative w-full h-[300px] sm:h-[380px] lg:h-[440px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900 select-none"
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
            className="absolute top-5 right-14 w-24 h-24 rounded-full pointer-events-none opacity-65"
            style={{
              background: 'radial-gradient(circle, rgba(254,249,195,0.95) 0%, rgba(254,249,195,0) 70%)',
            }}
          />
        )}

        {/* Distant Horizon Hills */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[16%] h-[18%] opacity-45"
          style={{
            background: isTurf
              ? 'linear-gradient(180deg, #166534 0%, #14532D 100%)'
              : 'linear-gradient(180deg, #475569 0%, #334155 100%)',
            clipPath: 'polygon(0 75%, 18% 40%, 38% 68%, 58% 28%, 78% 62%, 100% 35%, 100% 100%, 0 100%)',
          }}
        />

        {/* Multi-Tier Grandstand + Jumbotron + Prestige-Scaled Spectators */}
        <div className="absolute inset-x-0 top-[18%] h-[22%] overflow-hidden border-b border-white/30 bg-slate-900/92">
          {/* Cantilevered Stadium Roof Truss */}
          <div className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-slate-100 via-slate-200 to-slate-400 border-b-2 border-slate-600/70 flex items-center justify-around px-6">
            {Array.from({ length: 10 }, (_, idx) => (
              <div key={idx} className="w-[2px] h-full bg-slate-500/35" />
            ))}
          </div>

          {/* Center Jumbotron Screen */}
          <div className="hidden sm:flex absolute left-1/2 -translate-x-1/2 top-[12%] z-10 px-3 py-0.5 rounded bg-slate-950/95 border border-amber-400/60 shadow items-center gap-2 text-[9px] font-black tracking-wide text-amber-200 uppercase">
            <span className="shrink-0">{plan.gradeLabel}</span>
            <span className="text-white/40 shrink-0">·</span>
            <span className="text-white truncate max-w-[220px] lg:max-w-[320px]">{plan.raceName}</span>
          </div>

          {/* Animated Spectator Tiers (density & wave scaled by race prestige) */}
          <div
            className="absolute top-[24%] bottom-[20%] flex items-end gap-[2px] px-1 will-change-transform"
            style={{
              width: isFrontView ? '108%' : '200%',
              transform: isFrontView
                ? 'translate3d(-4%, 0, 0)'
                : `translate3d(${(rightFacingScroll * 0.22) % 360}px, 0, 0)`,
            }}
          >
            {(isFrontView ? spectators : spectators.concat(spectators)).map((sp, i) => {
              const cheerLift =
                reducedMotion
                  ? 0
                  : Math.max(0, Math.sin(frame.elapsedSeconds * (isG1 || victoryLapMode ? 7.5 : 4.5) + sp.phase)) *
                    (isG1 || victoryLapMode ? 5 : 2.5);
              return (
                <div key={`${sp.id}-${i}`} className="flex-1 flex flex-col items-center justify-end h-full">
                  {sp.hasPennant && (
                    <div
                      className="w-1.5 h-2 rounded-xs mb-0.5"
                      style={{
                        backgroundColor: i % 2 === 0 ? '#FBBF24' : '#F43F5E',
                        transform: `translateY(${-cheerLift}px)`,
                      }}
                    />
                  )}
                  <div
                    className="w-[75%] max-w-[6px] rounded-t-full opacity-85"
                    style={{
                      backgroundColor: sp.color,
                      height: `${sp.heightPct}%`,
                      transform: `translateY(${-cheerLift * 0.6}px)`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Trackside Banner Board */}
          <div
            className="absolute inset-x-0 bottom-0 h-[20%] flex items-center justify-around px-6 text-[9px] font-black tracking-widest uppercase text-white/95"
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
        </div>

        {/* Inner White Track Rail (curved arc in corner cam, horizon rail in front/side) */}
        {!isFrontView && !isCornerView && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[40%] h-[2.1%] bg-gradient-to-b from-white via-slate-100 to-slate-300 border-b border-black/25 shadow-xs z-10"
          />
        )}

        {/* MAIN TRACK SURFACE */}
        <div
          className="absolute inset-x-0 top-[41%] bottom-0 overflow-hidden"
          style={{ backgroundColor: surfacePal.base }}
        >
          {/* Side / Wide / Stretch / Corner horizontal mowing stripes */}
          {!isFrontView ? (
            <div
              className="absolute inset-y-0 left-0 will-change-transform"
              style={{
                width: '300%',
                backgroundImage: `repeating-linear-gradient(90deg, ${surfacePal.base} 0px, ${surfacePal.base} 64px, ${surfacePal.stripe} 64px, ${surfacePal.stripe} 128px)`,
                transform: `translate3d(${((rightFacingScroll % 128) - 128).toFixed(1)}px, 0, 0)`,
              }}
            />
          ) : (
            /* Head-On Front Camera: rushing perspective turf/dirt bands moving toward bottom viewer */
            <div
              className="absolute inset-0 will-change-transform"
              style={{
                backgroundImage: `repeating-linear-gradient(180deg, ${surfacePal.stripe} 0px, ${surfacePal.stripe} 18px, ${surfacePal.base} 18px, ${surfacePal.base} 36px)`,
                backgroundPositionY: `${frontBandOffsetPct.toFixed(1)}px`,
              }}
            />
          )}

          {/* Curved Corner Track SVG Geometry (replaces jarring container tilt) */}
          {isCornerView && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Curved infield edge & rail reflecting handedness */}
              <path
                d={
                  bendDir < 0
                    ? 'M 0 12 Q 50 -6 100 12 L 100 0 L 0 0 Z'
                    : 'M 0 0 Q 50 14 100 0 L 100 0 L 0 0 Z'
                }
                fill={isTurf ? '#14532D' : '#334155'}
                opacity="0.7"
              />
              {/* Curved Inner Rail */}
              <path
                d={bendDir < 0 ? 'M 0 12 Q 50 -6 100 12' : 'M 0 2 Q 50 14 100 2'}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="2.4"
              />
              {/* Curved Lane Chalk Dividers */}
              {[32, 54, 76].map((yPos) => (
                <path
                  key={yPos}
                  d={
                    bendDir < 0
                      ? `M 0 ${yPos + 6} Q 50 ${yPos - 10} 100 ${yPos + 6}`
                      : `M 0 ${yPos - 6} Q 50 ${yPos + 8} 100 ${yPos - 6}`
                  }
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="0.6"
                  strokeDasharray="3 3"
                />
              ))}
            </svg>
          )}

          {/* Standard Straight Lane Chalk Guidelines */}
          {!isFrontView && !isCornerView && (
            <div className="absolute inset-0 pointer-events-none opacity-25 flex flex-col justify-evenly">
              {[0, 1, 2, 3, 4].map((l) => (
                <div key={l} className="w-full border-t border-dashed border-white/70" />
              ))}
            </div>
          )}

          {/* Head-On Front Camera Perspective Corridor Rails & Lanes */}
          {isFrontView && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Left/right outer turf shoulder shadows outside corridor */}
              <polygon
                points={`0,0 ${41 + activeBend * 6},0 4,100 0,100`}
                fill="rgba(15,23,42,0.28)"
              />
              <polygon
                points={`${59 + activeBend * 6},0 100,0 100,100 96,100`}
                fill="rgba(15,23,42,0.28)"
              />
              {/* Perspective converging inner & outer white rails */}
              <line
                x1={41 + activeBend * 6}
                y1="0"
                x2="4"
                y2="100"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <line
                x1={59 + activeBend * 6}
                y1="0"
                x2="96"
                y2="100"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              {/* Interior lane markers */}
              <line x1={45 + activeBend * 6} y1="0" x2="27" y2="100" stroke="rgba(255,255,255,0.38)" strokeWidth="0.5" strokeDasharray="3 3" />
              <line x1={50 + activeBend * 6} y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.42)" strokeWidth="0.5" strokeDasharray="3 3" />
              <line x1={55 + activeBend * 6} y1="0" x2="73" y2="100" stroke="rgba(255,255,255,0.38)" strokeWidth="0.5" strokeDasharray="3 3" />
            </svg>
          )}

          {/* Distance Furlong Marker Poles along upper rail */}
          {!isFrontView && !isGateView && !victoryLapMode && furlongMarkers.map((m) => {
            const p = m / track.distanceMeters;
            const spread = isWideView ? 440 : isStretchView ? 490 : 455;
            const anchor = isWideView ? 84 : isStretchView ? 78 : 75;
            const dx = (p - frame.leaderProgress) * spread + anchor;
            if (dx < -10 || dx > 110) return null;
            const rem = track.distanceMeters - m;
            return (
              <div
                key={m}
                className="absolute top-0 flex flex-col items-center pointer-events-none z-10"
                style={{ left: `${dx}%` }}
              >
                <div className="px-1.5 py-0.5 rounded bg-white text-slate-900 border border-slate-500 text-[9px] font-black tabular-nums shadow-xs">
                  {rem}m
                </div>
                <div className="w-[2px] h-5 bg-white/90" />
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
              {/* Mirrored Winning Goal Post (kept inside track viewport bounds) */}
              <div className="absolute top-1.5 px-2 py-0.5 rounded bg-amber-400 text-amber-950 border border-white text-[9.5px] font-black tracking-wide uppercase shadow">
                Goal
              </div>
              {frame.leaderProgress >= 0.99 && (
                <div className="absolute inset-x-[-28px] top-[36%] h-1.5 bg-gradient-to-r from-rose-500 via-white to-rose-500 opacity-75 rotate-[-8deg] blur-[0.5px]" />
              )}
            </div>
          )}

          {/* Front-Camera Perspective Finish Line (visible ONLY when leader approaches final 16%) */}
          {finishInfo.visible && isFrontView && typeof finishInfo.depth === 'number' && (
            <div
              data-testid="track-finish-line-front"
              className="absolute left-1/2 -translate-x-1/2 pointer-events-none z-10 flex items-center"
              style={{
                top: `${(24 + finishInfo.depth * 63).toFixed(1)}%`,
                width: `${(28 + finishInfo.depth * 64).toFixed(1)}%`,
                height: `${Math.round(5 + finishInfo.depth * 7)}px`,
              }}
            >
              <div className="w-2 h-8 -mt-6 bg-white border border-slate-700 rounded-t-xs shrink-0" />
              <div
                className="flex-1 h-full border-y border-white/90 opacity-95"
                style={{
                  backgroundImage: 'repeating-linear-gradient(90deg, #FFFFFF 0px, #FFFFFF 8px, #0F172A 8px, #0F172A 16px)',
                }}
              />
              <div className="w-2 h-8 -mt-6 bg-amber-400 border border-white rounded-t-xs shrink-0" />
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

          {/* Physical Starting Gate anchored at progress=0 scrolling behind breaking pack in Side/Wide */}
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
                const pos = computeScreenPlacement(runner);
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
                const size = isCompactViewport ? 84 : 112;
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

          {/* Outer Foreground Track Rail */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[10px] bg-gradient-to-b from-white via-slate-200 to-slate-400 border-t border-black/25 z-40"
          />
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
          className="absolute inset-0 pointer-events-none z-30 opacity-25"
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

