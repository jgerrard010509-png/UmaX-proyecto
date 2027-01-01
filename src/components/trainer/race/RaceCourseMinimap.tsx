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
}

function toPolygonPoints(pts: Array<{ x: number; y: number }>): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

/**
 * Compact live stadium course minimap consuming the shared parametric oval geometry
 * used by the stage & camera system: displays real straightaways vs curved bends,
 * exact handedness (clockwise vs counter-clockwise), start gate & finish line
 * positions, and live runner coordinates.
 */
export const RaceCourseMinimap: React.FC<RaceCourseMinimapProps> = ({ plan, frame }) => {
  const { track } = plan;
  const isTurf = track.surface === 'Turf';
  const isRight = track.handedness === 'right';
  const metrics = useMemo(() => getTrackGeometryMetrics(track), [track]);

  const { innerPoly, centerPoly, outerPoly, startPt, finishPt } = useMemo(() => {
    const inner = getStadiumOutlinePoints(track, 0, 72);
    const center = getStadiumOutlinePoints(track, 0.5, 72);
    const outer = getStadiumOutlinePoints(track, 1, 72);
    const sPt = getTrackPointAndTangent(track, 0, 0.5);
    const fPt = getTrackPointAndTangent(track, 1, 0.5);
    return {
      innerPoly: toPolygonPoints(inner),
      centerPoly: toPolygonPoints(center),
      outerPoly: toPolygonPoints(outer),
      startPt: sPt,
      finishPt: fPt,
    };
  }, [track]);

  const halfW = metrics.halfStraight + metrics.turnRadius + 10;
  const halfH = metrics.turnRadius + 10;

  return (
    <div
      className="rounded-xl bg-slate-950/75 backdrop-blur-sm border border-white/15 px-2.5 py-1.5 text-white select-none"
      aria-label={`Course map: ${track.racetrack}, ${track.handedness}-handed ${track.surface}`}
    >
      <div className="flex items-center justify-between gap-2 text-[9px] font-semibold text-white/80 leading-none mb-0.5">
        <span className="truncate max-w-[82px]">{track.racetrack}</span>
        <span className="tabular-nums text-white/65">{isRight ? 'CW ↻' : 'CCW ↺'}</span>
      </div>
      <svg
        viewBox={`${-halfW} ${-halfH} ${halfW * 2} ${halfH * 2}`}
        className="w-[126px] h-[64px] sm:w-[144px] sm:h-[72px] block"
      >
        {/* Infield */}
        <polygon
          points={innerPoly}
          fill={isTurf ? 'rgba(20, 83, 45, 0.55)' : 'rgba(15, 23, 42, 0.55)'}
        />
        {/* Track surface ribbon */}
        <polygon
          points={centerPoly}
          fill="none"
          stroke={isTurf ? '#16A34A' : '#B4834D'}
          strokeWidth={metrics.trackWidth}
          strokeLinejoin="round"
        />
        {/* Inner & outer rails */}
        <polygon
          points={innerPoly}
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="0.9"
        />
        <polygon
          points={outerPoly}
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="0.9"
        />
        {/* Homestretch direction arrow indicator */}
        <path
          d={isRight ? 'M 9 32 L -9 32 M -5 29.5 L -9 32 L -5 34.5' : 'M -9 32 L 9 32 M 5 29.5 L 9 32 L 5 34.5'}
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`translate(0, ${metrics.turnRadius - 25})`}
        />
        {/* Start gate marker perpendicular to track tangent */}
        <line
          x1={startPt.x - startPt.nx * (metrics.trackWidth * 0.6)}
          y1={startPt.y - startPt.ny * (metrics.trackWidth * 0.6)}
          x2={startPt.x + startPt.nx * (metrics.trackWidth * 0.6)}
          y2={startPt.y + startPt.ny * (metrics.trackWidth * 0.6)}
          stroke="#38BDF8"
          strokeWidth="2.2"
        />
        {/* Finish line checkered marker perpendicular to homestretch */}
        <line
          x1={finishPt.x - finishPt.nx * (metrics.trackWidth * 0.65)}
          y1={finishPt.y - finishPt.ny * (metrics.trackWidth * 0.65)}
          x2={finishPt.x + finishPt.nx * (metrics.trackWidth * 0.65)}
          y2={finishPt.y + finishPt.ny * (metrics.trackWidth * 0.65)}
          stroke="#FFFFFF"
          strokeWidth="2.8"
        />
        <line
          x1={finishPt.x - finishPt.nx * (metrics.trackWidth * 0.65)}
          y1={finishPt.y - finishPt.ny * (metrics.trackWidth * 0.65)}
          x2={finishPt.x + finishPt.nx * (metrics.trackWidth * 0.65)}
          y2={finishPt.y + finishPt.ny * (metrics.trackWidth * 0.65)}
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeDasharray="2 2"
        />
        {/* Live runner markers (player rendered last on top) */}
        {[...frame.runners]
          .sort((a, b) => Number(a.isPlayer) - Number(b.isPlayer))
          .map((r) => {
            const pt = r.worldPoint || getTrackPointAndTangent(track, r.progress, r.lane);
            return (
              <circle
                key={r.runnerId}
                cx={pt.x}
                cy={pt.y}
                r={r.isPlayer ? 4.4 : 2.5}
                fill={r.isPlayer ? '#FACC15' : r.assets.primaryColor}
                stroke={r.isPlayer ? '#111827' : '#FFFFFF'}
                strokeWidth={r.isPlayer ? 1.3 : 0.7}
              />
            );
          })}
      </svg>
    </div>
  );
};

