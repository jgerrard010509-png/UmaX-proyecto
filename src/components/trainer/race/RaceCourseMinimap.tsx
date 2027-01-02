import React, { useMemo } from 'react';
import {
  getStadiumOutlinePoints,
  getTrackGeometryMetrics,
  getTrackPointAndTangent,
  type RaceBroadcastPlan,
  type SampledRaceFrame,
} from '../../../utils/raceSimulationTimeline';

interface RaceCourseMinimapProps {
  plan: RaceBroadcastPlan;
  frame: SampledRaceFrame;
  isFullscreen?: boolean;
}

function toPoints(pts: Array<{ x: number; y: number }>): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function toPath(pts: Array<{ x: number; y: number }>, closed = false): string {
  if (!pts.length) return '';
  return (
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
    (closed ? ' Z' : '')
  );
}

/**
 * Venue-authentic JRA-inspired Live Course Minimap (Tokyo long sweeping oval with inner dirt/turf,
 * Nakayama distinctive nested inner/outer crossover silhouette, Kyoto/Hanshin/etc.),
 * progress ribbon from start -> leader, live runner markers, plus surface/distance, slope % and km/h!
 * Strictly consumes the shared parametric stadium geometry so minimap corners == stage corners.
 */
export const RaceCourseMinimap: React.FC<RaceCourseMinimapProps> = ({
  plan,
  frame,
  isFullscreen = false,
}) => {
  const { track } = plan;
  const isTurf = track.surface === 'Turf';
  const isRight = track.handedness === 'right';
  const lowerName = track.racetrack.toLowerCase();
  const isNakayama = lowerName.includes('nakayama');
  const isTokyo = lowerName.includes('tokyo');
  const isKyoto = lowerName.includes('kyoto');
  const isHanshin = lowerName.includes('hanshin');

  const metrics = useMemo(() => getTrackGeometryMetrics(track), [track]);

  const {
    innerPoly,
    centerPoly,
    outerPoly,
    nestedDirtPoly,
    nestedInnerTurfPoly,
    progressTrailPath,
    startPt,
    finishPt,
    turn1Pt,
    finalTurnPt,
  } = useMemo(() => {
    const inner = getStadiumOutlinePoints(track, 0, 84);
    const center = getStadiumOutlinePoints(track, 0.5, 84);
    const outer = getStadiumOutlinePoints(track, 1, 84);

    // Nested secondary course rings for unmistakable JRA-style visual authenticity
    const scalePoly = (pts: Array<{ x: number; y: number }>, sx: number, sy: number, ox = 0, oy = 0) =>
      pts.map((p) => ({ x: p.x * sx + ox, y: p.y * sy + oy }));

    const dirtRing = isNakayama
      ? scalePoly(inner, 0.80, 0.78, 0, 0)
      : isTokyo
        ? scalePoly(inner, 0.84, 0.76, -1.5, 0.5)
        : scalePoly(inner, 0.82, 0.78);

    const innerTurfRing = isNakayama
      ? scalePoly(inner, 0.60, 0.54, 1.5, -1.2)
      : scalePoly(inner, 0.66, 0.56, 0, 0);

    // Glowing progress trail strictly tracing the active route from start (0) -> leaderProgress
    const trailSteps = 32;
    const maxP = Math.max(0.01, Math.min(1, frame.leaderProgress));
    const trailPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= trailSteps; i++) {
      const p = (i / trailSteps) * maxP;
      const pt = getTrackPointAndTangent(track, p, 0.5);
      trailPts.push({ x: pt.x, y: pt.y });
    }

    return {
      innerPoly: toPoints(inner),
      centerPoly: toPoints(center),
      outerPoly: toPoints(outer),
      nestedDirtPoly: toPoints(dirtRing),
      nestedInnerTurfPoly: toPoints(innerTurfRing),
      progressTrailPath: toPath(trailPts, false),
      startPt: getTrackPointAndTangent(track, 0, 0.5),
      finishPt: getTrackPointAndTangent(track, 1, 0.5),
      turn1Pt: getTrackPointAndTangent(track, 0.35, 0.5),
      finalTurnPt: getTrackPointAndTangent(track, 0.75, 0.5),
    };
  }, [track, isNakayama, isTokyo, frame.leaderProgress]);

  const halfW = metrics.halfStraight + metrics.turnRadius + 14;
  const halfH = metrics.turnRadius + 14;
  const distanceFormatted = track.distanceMeters.toLocaleString('en-US');
  const slopeAbs = Math.abs(frame.slopePercent);
  const slopeArrow = frame.slopePercent > 0.2 ? '▲' : frame.slopePercent < -0.2 ? '▼' : '▬';
  const slopeColor =
    frame.slopePercent > 0.6
      ? 'text-amber-300'
      : frame.slopePercent < -0.6
        ? 'text-sky-300'
        : 'text-white/75';
  const inCorner = Math.abs(frame.cornerBendStrength) > 0.05;

  // Distinct angle perspective skew reminiscent of JRA broadcast graphics
  const tiltTransform = isNakayama
    ? 'perspective(260px) rotateX(22deg) rotateZ(-4deg)'
    : isTokyo
      ? 'perspective(280px) rotateX(20deg) rotateZ(2deg)'
      : isKyoto
        ? 'perspective(280px) rotateX(18deg) rotateZ(-2deg)'
        : 'perspective(280px) rotateX(18deg)';

  const svgSizeClass = isFullscreen
    ? 'w-[164px] h-[82px] sm:w-[216px] sm:h-[104px]'
    : 'w-[136px] h-[68px] sm:w-[178px] sm:h-[86px]';

  return (
    <div
      className="rounded-xl bg-slate-950/82 backdrop-blur-md border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-2.5 py-2 text-white select-none"
      aria-label={`Course map: ${track.racetrack}, ${track.handedness}-handed ${track.surface} ${distanceFormatted}m`}
    >
      {/* Header Row: Venue + Handedness + Turn Status */}
      <div className="flex items-center justify-between gap-2 text-[9px] sm:text-[9.5px] font-bold leading-none mb-1">
        <span className="truncate max-w-[96px] sm:max-w-[120px] text-white/95">
          {track.racetrack}
        </span>
        <span
          className={`tabular-nums px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-tight ${
            inCorner ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40' : 'text-white/65'
          }`}
        >
          {isRight ? 'CW ↻' : 'CCW ↺'}
        </span>
      </div>

      {/* Venue-Authentic 3D-Tilted JRA Broadcast Track Silhouette */}
      <div className="relative flex items-center justify-center">
        <svg
          viewBox={`${-halfW} ${-halfH} ${halfW * 2} ${halfH * 2}`}
          className={`${svgSizeClass} block drop-shadow-[0_3px_5px_rgba(0,0,0,0.65)]`}
          style={{ transform: tiltTransform }}
        >
          {/* Outer Dark Stadium Shadow Rim */}
          <polygon
            points={outerPoly}
            fill="none"
            stroke="#020617"
            strokeWidth="7"
            strokeLinejoin="round"
            opacity="0.7"
          />

          {/* Infield Grass & Nested Courses */}
          <polygon
            points={innerPoly}
            fill={isTurf ? '#14532D' : '#1E293B'}
            opacity="0.92"
          />

          {/* Tokyo/Nakayama/Kyoto/Hanshin authentic secondary nested rings */}
          <polygon
            points={nestedDirtPoly}
            fill="none"
            stroke={isTurf ? '#B4834D' : '#16A34A'}
            strokeWidth={isNakayama ? 4.4 : 3.6}
            strokeLinejoin="round"
            opacity="0.72"
          />
          <polygon
            points={nestedInnerTurfPoly}
            fill={isTurf ? '#0F3D22' : '#0F172A'}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.2"
          />

          {/* Nakayama iconic diagonal crossover/inner chute accent (like Arima Kinen reference!) */}
          {isNakayama && (
            <>
              <line
                x1={-metrics.halfStraight * 0.55}
                y1={-metrics.turnRadius * 0.42}
                x2={metrics.halfStraight * 0.65}
                y2={metrics.turnRadius * 0.46}
                stroke="#B4834D"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.72"
              />
              <line
                x1={-metrics.halfStraight * 0.55}
                y1={-metrics.turnRadius * 0.42}
                x2={metrics.halfStraight * 0.65}
                y2={metrics.turnRadius * 0.46}
                stroke="rgba(255,255,255,0.32)"
                strokeWidth="0.7"
              />
              <path
                d={`M ${-metrics.halfStraight * 0.85} ${-metrics.turnRadius * 0.15} Q 0 ${metrics.turnRadius * 0.15} ${metrics.halfStraight * 0.82} ${-metrics.turnRadius * 0.25}`}
                fill="none"
                stroke="#15803D"
                strokeWidth="3.6"
                opacity="0.65"
              />
            </>
          )}

          {/* Tokyo iconic long sweeping pocket chute extension (like Japan Cup reference!) */}
          {isTokyo && (
            <line
              x1={-metrics.halfStraight - 12}
              y1={-metrics.turnRadius * 0.55}
              x2={-metrics.halfStraight + 6}
              y2={-metrics.turnRadius * 0.96}
              stroke={isTurf ? '#16A34A' : '#B4834D'}
              strokeWidth="4.4"
              strokeLinecap="round"
              opacity="0.88"
            />
          )}

          {/* Hanshin/Kyoto outer corner spur accent */}
          {(isKyoto || isHanshin) && (
            <line
              x1={isRight ? metrics.halfStraight + 4 : -metrics.halfStraight - 4}
              y1={metrics.turnRadius * 0.92}
              x2={isRight ? metrics.halfStraight + 11 : -metrics.halfStraight - 11}
              y2={metrics.turnRadius * 0.58}
              stroke={isTurf ? '#16A34A' : '#B4834D'}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.78"
            />
          )}

          {/* Primary Active Track Surface Ribbon */}
          <polygon
            points={centerPoly}
            fill="none"
            stroke={isTurf ? '#16A34A' : '#C89B67'}
            strokeWidth={metrics.trackWidth}
            strokeLinejoin="round"
          />

          {/* Track Inner & Outer Crisp White Borders */}
          <polygon
            points={innerPoly}
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.05"
          />
          <polygon
            points={outerPoly}
            fill="none"
            stroke="rgba(255,255,255,0.78)"
            strokeWidth="1.15"
          />

          {/* Active Route Progress Ribbon (Start -> Leader) */}
          {frame.leaderProgress > 0.01 && (
            <path
              d={progressTrailPath}
              fill="none"
              stroke="#EF4444"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />
          )}

          {/* Corner Highlight Dots when pack enters Turn 1 or Final Turn */}
          {inCorner && (
            <circle
              cx={frame.trackSection === 'turn-1' ? turn1Pt.x : finalTurnPt.x}
              cy={frame.trackSection === 'turn-1' ? turn1Pt.y : finalTurnPt.y}
              r="7.5"
              fill="none"
              stroke="#FACC15"
              strokeWidth="1.5"
              opacity="0.65"
            />
          )}

          {/* Homestretch Direction Chevron */}
          <path
            d={
              isRight
                ? 'M 10 0 L -10 0 M -5.5 -2.8 L -10 0 L -5.5 2.8'
                : 'M -10 0 L 10 0 M 5.5 -2.8 L 10 0 L 5.5 2.8'
            }
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(0, ${metrics.turnRadius + 9.5})`}
          />

          {/* Start Gate Marker (Blue) */}
          <line
            x1={startPt.x - startPt.nx * (metrics.trackWidth * 0.65)}
            y1={startPt.y - startPt.ny * (metrics.trackWidth * 0.65)}
            x2={startPt.x + startPt.nx * (metrics.trackWidth * 0.65)}
            y2={startPt.y + startPt.ny * (metrics.trackWidth * 0.65)}
            stroke="#38BDF8"
            strokeWidth="2.8"
          />

          {/* Finish Line Checkered Marker */}
          <line
            x1={finishPt.x - finishPt.nx * (metrics.trackWidth * 0.7)}
            y1={finishPt.y - finishPt.ny * (metrics.trackWidth * 0.7)}
            x2={finishPt.x + finishPt.nx * (metrics.trackWidth * 0.7)}
            y2={finishPt.y + finishPt.ny * (metrics.trackWidth * 0.7)}
            stroke="#FFFFFF"
            strokeWidth="3.4"
          />
          <line
            x1={finishPt.x - finishPt.nx * (metrics.trackWidth * 0.7)}
            y1={finishPt.y - finishPt.ny * (metrics.trackWidth * 0.7)}
            x2={finishPt.x + finishPt.nx * (metrics.trackWidth * 0.7)}
            y2={finishPt.y + finishPt.ny * (metrics.trackWidth * 0.7)}
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeDasharray="2.2 2.2"
          />

          {/* Live Runner Markers (player rendered last on top with glowing halo) */}
          {[...frame.runners]
            .sort((a, b) => Number(a.isPlayer) - Number(b.isPlayer))
            .map((r) => {
              const pt = r.worldPoint || getTrackPointAndTangent(track, r.progress, r.lane);
              const isLead = r.liveRank === 1;
              return (
                <g key={r.runnerId}>
                  {r.isPlayer && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="7.4"
                      fill="#FACC15"
                      opacity="0.32"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={r.isPlayer ? 4.8 : isLead ? 3.8 : 2.6}
                    fill={r.isPlayer ? '#FACC15' : r.assets.primaryColor}
                    stroke={r.isPlayer ? '#0F172A' : '#FFFFFF'}
                    strokeWidth={r.isPlayer ? 1.5 : 0.85}
                  />
                </g>
              );
            })}
        </svg>
      </div>

      {/* Bottom JRA-Style Surface · Distance · Slope · Speed Telemetry Strip */}
      <div className="mt-1 pt-1 border-t border-white/12 flex items-center justify-between gap-2 text-[9px] sm:text-[9.5px] font-bold tabular-nums leading-none">
        <span className="inline-flex items-center gap-1">
          <span
            className={`px-1 py-0.5 rounded-[3px] text-[8px] font-black uppercase ${
              isTurf ? 'bg-emerald-500/25 text-emerald-300' : 'bg-amber-500/25 text-amber-300'
            }`}
          >
            {track.surface}
          </span>
          <span className="text-white/95">{distanceFormatted}m</span>
        </span>
        <span className={`inline-flex items-center gap-0.5 ${slopeColor}`}>
          <span className="text-[7px]">{slopeArrow}</span>
          <span>{slopeAbs.toFixed(1)}%</span>
        </span>
        <span className="text-sky-200 hidden sm:inline">
          {frame.estimatedSpeedKmh.toFixed(1)}
          <span className="text-[7.5px] text-white/60 ml-0.5">km/h</span>
        </span>
      </div>
    </div>
  );
};
