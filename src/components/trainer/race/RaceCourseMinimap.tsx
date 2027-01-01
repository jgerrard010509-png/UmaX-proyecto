import React from 'react';
import type { RaceBroadcastPlan, SampledRaceFrame } from '../../../utils/raceSimulationTimeline';

interface RaceCourseMinimapProps {
  plan: RaceBroadcastPlan;
  frame: SampledRaceFrame;
}

/**
 * Compact live oval course minimap visualizing real handedness (clockwise vs
 * counter-clockwise), surface (turf green vs dirt sand), start/finish line,
 * final stretch, and live numbered runner positions.
 */
export const RaceCourseMinimap: React.FC<RaceCourseMinimapProps> = ({ plan, frame }) => {
  const { track } = plan;
  const isTurf = track.surface === 'Turf';
  const isRight = track.handedness === 'right';
  const w = 136;
  const h = 76;
  const cx = w / 2;
  const cy = h / 2;
  const rx = 50;
  const ry = track.cornerTightness > 0.7 ? 24 : track.cornerTightness < 0.5 ? 19 : 22;

  // Map normalized progress [0..1] onto the oval path matching track direction
  // Finish line sits cleanly at bottom straight center (angle = PI/2)
  const pointOnOval = (progress: number, laneOffset: number) => {
    const laps = track.distanceMeters >= 2400 ? 1.5 : track.distanceMeters <= 1200 ? 0.65 : 1.0;
    const totalAngle = laps * Math.PI * 2;
    // Direction: right-handed = clockwise in screen space (+angle), left-handed = CCW (-angle)
    const dir = isRight ? 1 : -1;
    const finishAngle = Math.PI / 2;
    const startAngle = finishAngle - dir * totalAngle;
    const clampedP = Math.max(0, Math.min(1, progress));
    const angle = startAngle + dir * totalAngle * clampedP;
    const rScale = 1 + (laneOffset - 0.5) * 0.14;
    return {
      x: cx + Math.cos(angle) * rx * rScale,
      y: cy + Math.sin(angle) * ry * rScale,
    };
  };

  const finishPt = pointOnOval(1, 0.5);
  const startPt = pointOnOval(0, 0.5);

  return (
    <div
      className="rounded-xl bg-slate-950/75 backdrop-blur-sm border border-white/15 px-2.5 py-1.5 text-white select-none"
      aria-label={`Course map: ${track.racetrack}, ${track.handedness}-handed ${track.surface}`}
    >
      <div className="flex items-center justify-between gap-2 text-[9px] font-semibold text-white/80 leading-none mb-0.5">
        <span className="truncate max-w-[82px]">{track.racetrack}</span>
        <span className="tabular-nums text-white/65">{isRight ? 'CW ↻' : 'CCW ↺'}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-[120px] h-[64px] sm:w-[136px] sm:h-[72px] block">
        {/* Outer dirt/turf ribbon */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={isTurf ? '#16A34A' : '#B4834D'}
          strokeWidth="11"
        />
        {/* Inner rail highlight */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx - 5.5}
          ry={ry - 5.5}
          fill="rgba(15,23,42,0.45)"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.9"
        />
        {/* Outer rail */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx + 5.5}
          ry={ry + 5.5}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.9"
        />
        {/* Start gate marker */}
        <line
          x1={startPt.x}
          y1={startPt.y - 5}
          x2={startPt.x}
          y2={startPt.y + 5}
          stroke="#38BDF8"
          strokeWidth="2"
        />
        {/* Finish line checkered marker */}
        <line
          x1={finishPt.x}
          y1={finishPt.y - 6}
          x2={finishPt.x}
          y2={finishPt.y + 6}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <line
          x1={finishPt.x}
          y1={finishPt.y - 6}
          x2={finishPt.x}
          y2={finishPt.y + 6}
          stroke="#111827"
          strokeWidth="2.5"
          strokeDasharray="2 2"
        />
        {/* Live runner markers (player rendered last on top) */}
        {[...frame.runners]
          .sort((a, b) => Number(a.isPlayer) - Number(b.isPlayer))
          .map((r) => {
            const pt = pointOnOval(r.progress, r.lane);
            return (
              <circle
                key={r.runnerId}
                cx={pt.x}
                cy={pt.y}
                r={r.isPlayer ? 4 : 2.3}
                fill={r.isPlayer ? '#FACC15' : r.assets.primaryColor}
                stroke={r.isPlayer ? '#111827' : '#FFFFFF'}
                strokeWidth={r.isPlayer ? 1.2 : 0.6}
              />
            );
          })}
      </svg>
    </div>
  );
};
