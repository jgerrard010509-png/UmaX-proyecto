import React, { useMemo } from 'react';
import type {
  RaceBroadcastPlan,
  SampledRaceFrame,
  SampledRunnerFrame,
} from '../../../utils/raceSimulationTimeline';
import { RaceRunnerFigure } from './RaceRunnerFigure';

interface RaceTrackStageProps {
  plan: RaceBroadcastPlan;
  frame: SampledRaceFrame;
  isCompactViewport: boolean;
  reducedMotion: boolean;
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

/**
 * 2.5D Umamusume-style Broadcast Stage with 8 cinematic camera perspectives:
 *   gate, side, wide, corner, front, closeup, stretch, finish.
 * Reuses real course handedness, surface, weather, distance poles, and actual
 * triggered skill cut-ins featuring official GameTora racing artwork.
 */
export const RaceTrackStage: React.FC<RaceTrackStageProps> = ({
  plan,
  frame,
  isCompactViewport,
  reducedMotion,
}) => {
  const { track } = plan;
  const isTurf = track.surface === 'Turf';
  const surfacePal = getTrackSurfacePalette(track.surface, track.trackCondition);
  const skyBg = getSkyPalette(track.weather, track.isInternational);
  const cam = frame.cameraAngle;
  const isFrontView = cam === 'front';
  const isGateView = cam === 'gate';
  const isWideView = cam === 'wide';
  const isCornerView = cam === 'corner';
  const isCloseupView = cam === 'closeup';
  const isFinishView = cam === 'finish';
  const isStretchView = cam === 'stretch';

  const scrollPx = frame.leaderProgress * track.distanceMeters * 1.45;
  const rightFacingScroll = -scrollPx;

  // Deterministic grandstand crowd block silhouettes for authentic racing atmosphere
  const crowdBlocks = useMemo(() => {
    const blocks: Array<{ id: number; color: string; h: number }> = [];
    const palette = ['#F8FAFC', '#E2E8F0', '#FCA5A5', '#93C5FD', '#FDE68A', '#A7F3D0', '#CBD5E1', '#F9A8D4'];
    for (let i = 0; i < 48; i++) {
      blocks.push({
        id: i,
        color: palette[(i * 7 + track.distanceMeters) % palette.length],
        h: 6 + ((i * 5) % 8),
      });
    }
    return blocks;
  }, [track.distanceMeters]);

  // Screen-space projection for each runner per camera perspective!
  const computeScreenPlacement = (r: SampledRunnerFrame) => {
    const deltaFromLeader = frame.leaderProgress - r.progress; // 0 = leader, >0 = behind
    const isFocused = r.runnerId === frame.focusRunnerId;

    if (isGateView) {
      const idx = r.gateNumber - 1;
      const total = Math.max(1, plan.participants.length);
      const col = idx / Math.max(1, total - 1);
      const gateExit = Math.max(0, (frame.normalizedTime - 0.045) / 0.04);
      const xPct = 8 + col * 84;
      const yPct = 56 + (idx % 2) * 10 - gateExit * 8;
      const size = (isCompactViewport ? 48 : 68) + (idx % 2) * 4;
      return { xPct, yPct, size, zIndex: 20 + (idx % 2) * 4, showLabel: r.isPlayer };
    }

    if (isFrontView) {
      // Head-on dramatic perspective charging directly toward camera!
      const xPct = 10 + r.lane * 80;
      const depth = Math.max(0, Math.min(1, 1 - deltaFromLeader * 5.8));
      const yPct = 42 + depth * 36;
      const size = (isCompactViewport ? 40 : 54) + depth * (isCompactViewport ? 46 : 72);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(depth * 100) + (r.isPlayer ? 2 : 0),
        showLabel: r.isPlayer || r.liveRank === 1,
      };
    }

    if (isCloseupView) {
      const focusRunner =
        frame.runners.find((x) => x.runnerId === frame.focusRunnerId) ||
        frame.runners.find((x) => x.isPlayer) ||
        frame.runners[0];
      const deltaFromFocus = r.progress - focusRunner.progress;
      const xPct = Math.max(4, Math.min(96, 52 + deltaFromFocus * 580));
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
      // Panoramic pack view showing broad relative positions across all lanes
      const xPct = Math.max(6, Math.min(92, 84 - deltaFromLeader * 440));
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
      // Finish line fixed camera with runners bursting across checkered winning post at x=76%
      const finishLineDist = r.progress - 1.0; // negative before line, 0 ON line, positive gallop out
      const xPct = Math.max(6, Math.min(95, 76 + finishLineDist * 420));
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
      // Banking curved sweep reflecting actual track handedness
      const bendDir = track.handedness === 'left' ? -1 : 1;
      const curveOffset = Math.sin(r.lane * Math.PI) * 5 * bendDir;
      const xPct = Math.max(7, Math.min(92, 78 - deltaFromLeader * 460 + curveOffset));
      const yPct = 38 + r.lane * 42 + (deltaFromLeader * 18 * bendDir);
      const size = (isCompactViewport ? 48 : 68) + r.lane * (isCompactViewport ? 24 : 36);
      return {
        xPct,
        yPct,
        size,
        zIndex: Math.round(r.lane * 100) + (r.isPlayer ? 4 : 0),
        showLabel: r.isPlayer || r.liveRank <= 2,
      };
    }

    // Side & Final Stretch Heroic Broadcast Pan
    const stretchSpread = isStretchView ? 490 : 455;
    const leaderScreenX = isStretchView ? 78 : 75;
    const xPct = Math.max(6, Math.min(92, leaderScreenX - deltaFromLeader * stretchSpread));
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

  // Weather streak overlays
  const rainDrops = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const snowFlakes = useMemo(() => Array.from({ length: 22 }, (_, i) => i), []);

  // Furlong pole markers scrolling past along the inner rail
  const furlongMarkers = useMemo(() => {
    const step = track.distanceMeters >= 2400 ? 400 : 200;
    const list: number[] = [];
    for (let m = step; m < track.distanceMeters; m += step) {
      list.push(m);
    }
    return list;
  }, [track.distanceMeters]);

  const cornerTiltDeg = isCornerView
    ? (track.handedness === 'left' ? -3.2 : 3.2) * track.cornerTightness
    : 0;

  const activeSkill = frame.activeSkillCue;
  const focusRunnerForSkill = activeSkill
    ? frame.runners.find((r) => r.runnerId === activeSkill.runnerId)
    : null;

  const finishLineScreenX = (() => {
    if (isFinishView) return 76;
    if (isStretchView) {
      const remRatio = Math.max(0, 1 - frame.leaderProgress);
      return 78 + remRatio * 490;
    }
    return 150;
  })();

  const gateOpenProgress = Math.max(0, Math.min(1, (frame.normalizedTime - 0.045) / 0.03));

  return (
    <div
      className="relative w-full h-[300px] sm:h-[380px] lg:h-[440px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900 select-none"
      style={{
        background: skyBg,
      }}
    >
      {/* Stadium World Layer with smooth banking tilt on corners */}
      <div
        className="absolute inset-[-4%] transition-transform duration-500 ease-out will-change-transform"
        style={{
          transform: `rotate(${cornerTiltDeg.toFixed(2)}deg) scale(${isCloseupView ? 1.07 : 1.02})`,
        }}
      >
        {/* Sky Clouds / Sun Accent */}
        {track.weather === 'Sunny' && (
          <div
            aria-hidden="true"
            className="absolute top-6 right-14 w-24 h-24 rounded-full pointer-events-none opacity-65"
            style={{
              background: 'radial-gradient(circle, rgba(254,249,195,0.95) 0%, rgba(254,249,195,0) 70%)',
            }}
          />
        )}

        {/* Distant Horizon Hills */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[18%] h-[18%] opacity-45"
          style={{
            background: isTurf
              ? 'linear-gradient(180deg, #166534 0%, #14532D 100%)'
              : 'linear-gradient(180deg, #475569 0%, #334155 100%)',
            clipPath: 'polygon(0 75%, 18% 40%, 38% 68%, 58% 28%, 78% 62%, 100% 35%, 100% 100%, 0 100%)',
          }}
        />

        {/* Grandstand Architecture & Roaring Crowd Parallax */}
        <div className="absolute inset-x-0 top-[20%] h-[19%] overflow-hidden border-b border-white/30 bg-slate-800/90">
          {/* Stadium Roof */}
          <div className="absolute inset-x-0 top-0 h-[28%] bg-gradient-to-b from-slate-100 to-slate-300 border-b-2 border-slate-500/60" />
          {/* Grandstand Tiers Scrolling */}
          <div
            className="absolute top-[28%] bottom-0 flex items-end gap-[2px] will-change-transform"
            style={{
              width: '200%',
              transform: isFrontView
                ? 'translate3d(-25%, 0, 0)'
                : `translate3d(${(rightFacingScroll * 0.25) % 400}px, 0, 0)`,
            }}
          >
            {crowdBlocks.concat(crowdBlocks).map((b, i) => (
              <div
                key={`${b.id}-${i}`}
                className="flex-1 rounded-t-xs opacity-75"
                style={{
                  backgroundColor: b.color,
                  height: `${b.h + 45}%`,
                }}
              />
            ))}
          </div>
          {/* Trackside Banner Strip */}
          <div
            className="absolute inset-x-0 bottom-0 h-[18%] flex items-center justify-around px-6 text-[9px] font-black tracking-widest uppercase text-white/90"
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

        {/* Inner White Track Rail */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[39%] h-[2.2%] bg-gradient-to-b from-white via-slate-100 to-slate-300 border-b border-black/25 shadow-xs z-10"
        />

        {/* MAIN TRACK SURFACE (Turf Striped Grass / Sand Dirt) */}
        <div
          className="absolute inset-x-0 top-[41%] bottom-0 overflow-hidden"
          style={{
            backgroundColor: surfacePal.base,
          }}
        >
          {/* Animated mowing stripes / dirt raking bands */}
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
            <div
              className="absolute inset-0"
              style={{
                background: `repeating-linear-gradient(180deg, ${surfacePal.stripe} 0%, ${surfacePal.base} 18%, ${surfacePal.stripe} 36%)`,
              }}
            />
          )}

          {/* Subtle lane divider chalk guidelines */}
          <div className="absolute inset-0 pointer-events-none opacity-25 flex flex-col justify-evenly">
            {[0, 1, 2, 3, 4].map((l) => (
              <div key={l} className="w-full border-t border-dashed border-white/70" />
            ))}
          </div>

          {/* Front-camera perspective lane flares */}
          {isFrontView && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-35 pointer-events-none">
              <line x1="42" y1="0" x2="2" y2="100" stroke="#FFFFFF" strokeWidth="0.6" />
              <line x1="46" y1="0" x2="25" y2="100" stroke="#FFFFFF" strokeWidth="0.4" strokeDasharray="3 3" />
              <line x1="50" y1="0" x2="50" y2="100" stroke="#FFFFFF" strokeWidth="0.4" strokeDasharray="3 3" />
              <line x1="54" y1="0" x2="75" y2="100" stroke="#FFFFFF" strokeWidth="0.4" strokeDasharray="3 3" />
              <line x1="58" y1="0" x2="98" y2="100" stroke="#FFFFFF" strokeWidth="0.6" />
            </svg>
          )}

          {/* Distance Furlong Marker Poles along upper rail */}
          {!isFrontView && !isGateView && furlongMarkers.map((m) => {
            const p = m / track.distanceMeters;
            const dx = (p - frame.leaderProgress) * 455 + 75;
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

          {/* Checkered Finish Line & Winning Post */}
          {finishLineScreenX >= -8 && finishLineScreenX <= 112 && !isFrontView && !isGateView && (
            <div
              className="absolute top-0 bottom-0 flex flex-col items-center pointer-events-none z-20"
              style={{ left: `${finishLineScreenX}%`, transform: 'translateX(-50%)' }}
            >
              {/* Checkered painted strip on track */}
              <div
                className="w-5 sm:w-7 h-full opacity-95 border-x border-white/80"
                style={{
                  backgroundImage:
                    'repeating-conic-gradient(#FFFFFF 0% 25%, #0F172A 0% 50%)',
                  backgroundSize: '12px 12px',
                }}
              />
              {/* Finish Winning Post */}
              <div className="absolute -top-10 px-2 py-0.5 rounded bg-amber-400 text-amber-950 border border-white text-[9.5px] font-black tracking-wide uppercase shadow">
                Goal
              </div>
              {/* Breaking Red/White Ribbon on Finish */}
              {frame.leaderProgress >= 0.99 && (
                <div className="absolute inset-x-[-28px] top-[36%] h-1.5 bg-gradient-to-r from-rose-500 via-white to-rose-500 opacity-70 rotate-[-8deg] blur-[0.5px]" />
              )}
            </div>
          )}

          {/* Starting Gate Stalls during Launch */}
          {isGateView && (
            <div className="absolute inset-x-[4%] top-[6%] bottom-[16%] flex items-stretch gap-1 pointer-events-none z-10">
              {plan.participants.map((p) => (
                <div
                  key={p.runnerId}
                  className="flex-1 border-x-2 border-t-4 border-slate-200/90 bg-slate-900/45 rounded-t-md flex flex-col items-center pt-1 relative overflow-hidden"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black tabular-nums border ${
                      p.isPlayer ? 'bg-amber-400 text-amber-950 border-white' : 'bg-white text-slate-900 border-slate-400'
                    }`}
                  >
                    {p.gateNumber}
                  </span>
                  {/* Swinging gate bars */}
                  <div
                    className="absolute inset-x-0 bottom-0 top-[30%] bg-slate-300/65 border-t border-slate-900/40 origin-left transition-transform duration-300"
                    style={{
                      transform: `scaleX(${Math.max(0.06, 1 - gateOpenProgress * 0.94)})`,
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* RUNNERS LAYER — Strictly depth-sorted so foreground Umamusume overlap cleanly */}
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

          {/* Outer Foreground Track Rail */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[10px] bg-gradient-to-b from-white via-slate-200 to-slate-400 border-t border-black/25 z-40"
          />
        </div>
      </div>

      {/* Weather Effects Overlay (Rain / Snow) */}
      {track.weather === 'Rainy' && !reducedMotion && (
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
      {track.weather === 'Snowy' && !reducedMotion && (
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
      {(isCloseupView || isStretchView || activeSkill) && !reducedMotion && (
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

      {/* Official Skill Activation Cut-In Banner (ONLY for skills actually triggered!) */}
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

      {/* Non-Skill Broadcast Event Banner (Gates Open / Rushed / Guts Duel / Final Spurt / Finish) */}
      {!activeSkill && frame.activeBanner && (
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
      {frame.isPhotoFinish && !reducedMotion && (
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
