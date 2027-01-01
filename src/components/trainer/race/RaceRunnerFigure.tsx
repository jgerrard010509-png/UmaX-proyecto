import React, { useEffect, useState } from 'react';
import type { SampledRunnerFrame } from '../../../utils/raceSimulationTimeline';

interface RaceRunnerFigureProps {
  runner: SampledRunnerFrame;
  /** Visual height scale in px (desktop ~82–130, mobile ~54–86) */
  baseSizePx: number;
  /** Camera angle adjusts stride orientation slightly (front faces forward) */
  facing: 'side' | 'front';
  showLabel?: boolean;
  compact?: boolean;
  reducedMotion?: boolean;
  surface: 'Turf' | 'Dirt';
}

/**
 * Recognizable Umamusume runner figure reusing official GameTora SD chibi sheets
 * (137/147 characters), official racing outfit portraits (147/147 characters —
 * used gracefully for the 10 pending chibis or image errors), official icons,
 * and bespoke silks-colored Umamusume silhouette standees for generic mob runners.
 * Never generates fake replacement chibis and never renders generic plain dots.
 */
export const RaceRunnerFigure: React.FC<RaceRunnerFigureProps> = ({
  runner,
  baseSizePx,
  facing,
  showLabel = false,
  compact = false,
  reducedMotion = false,
  surface,
}) => {
  const { assets } = runner;
  const [chibiFailed, setChibiFailed] = useState(false);
  const [racingFailed, setRacingFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  useEffect(() => {
    setChibiFailed(false);
    setRacingFailed(false);
    setIconFailed(false);
  }, [runner.charId, assets.chibiSheetUrl, assets.racingPortraitUrl, assets.iconUrl]);

  const isRunning = runner.speedNormalized > 0.15;
  const bounceY =
    !isRunning || reducedMotion
      ? 0
      : -Math.abs(Math.sin(runner.stridePhase)) * (baseSizePx * (runner.isAccelerating ? 0.13 : 0.085));
  const tiltDeg =
    !isRunning || reducedMotion
      ? 0
      : facing === 'front'
        ? Math.sin(runner.stridePhase) * 3.8
        : (runner.isAccelerating ? 9.5 : 5.5) + Math.sin(runner.stridePhase * 2) * 2.2;
  const stretchY =
    !isRunning || reducedMotion
      ? 1
      : 1 + Math.sin(runner.stridePhase * 2) * (runner.isAccelerating ? 0.045 : 0.025);
  const stretchX = 1 / stretchY;

  const hasSkillGlow = Boolean(runner.activeSkillCue);
  const isEvolvedSkill = Boolean(runner.activeSkillCue?.isEvolved);
  const glowColor = isEvolvedSkill
    ? '#F59E0B'
    : hasSkillGlow
      ? assets.primaryColor || '#38BDF8'
      : runner.isGutsDuel
        ? '#F97316'
        : runner.isRushed
          ? '#E11D48'
          : undefined;

  const dustColor =
    surface === 'Dirt' ? 'rgba(214, 179, 130, 0.72)' : 'rgba(134, 211, 132, 0.62)';
  const showDust = isRunning && !reducedMotion && Math.sin(runner.stridePhase) < -0.35;

  // Use energetic right column on SD chibi sheet during sprints, skills, overtakes, or finish
  const useEnergeticPose =
    runner.isAccelerating || hasSkillGlow || runner.isOvertaking || runner.isGutsDuel || runner.crossedFinish;

  const renderArtwork = () => {
    // 1. Official GameTora SD Chibi Sprite Sheet (137/147 named Umamusume)
    if (assets.hasOfficialChibi && assets.chibiSheetUrl && !chibiFailed) {
      const colShift = useEnergeticPose ? -50 : 0;
      return (
        <div
          className="relative w-full h-full overflow-hidden drop-shadow-[0_4px_6px_rgba(0,0,0,0.38)]"
          style={{
            filter: runner.isFading ? 'saturate(0.75) brightness(0.92)' : undefined,
          }}
        >
          <img
            src={assets.chibiSheetUrl}
            alt={`${runner.name} racing chibi`}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setChibiFailed(true)}
            className="max-w-none select-none pointer-events-none block"
            style={{
              width: '200%',
              height: `${Math.max(1, assets.chibiSheetRows) * 100}%`,
              transform: `translate3d(${colShift}%, 0%, 0)`,
              objectFit: 'contain',
            }}
          />
        </div>
      );
    }

    // 2. Official Racing Outfit Portrait Standee (graceful fallback for 10 pending chibis or errors)
    if (assets.racingPortraitUrl && !racingFailed) {
      return (
        <div
          className="relative w-[82%] h-[92%] mx-auto rounded-t-full rounded-b-xl overflow-hidden border-2 bg-white shadow-[0_5px_12px_rgba(0,0,0,0.35)]"
          style={{ borderColor: assets.primaryColor }}
        >
          <img
            src={assets.racingPortraitUrl}
            alt={`${runner.name} racing outfit`}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setRacingFailed(true)}
            className="w-full h-full object-cover object-top select-none pointer-events-none"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-3"
            style={{
              background: `linear-gradient(90deg, ${assets.primaryColor}, ${assets.secondaryColor})`,
            }}
          />
        </div>
      );
    }

    // 3. Official Character Icon Standee
    if (assets.iconUrl && !iconFailed) {
      return (
        <div
          className="relative w-[78%] h-[78%] mx-auto mt-[8%] rounded-full overflow-hidden border-2 bg-white shadow-[0_4px_10px_rgba(0,0,0,0.35)]"
          style={{ borderColor: assets.primaryColor }}
        >
          <img
            src={assets.iconUrl}
            alt={`${runner.name} icon`}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setIconFailed(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        </div>
      );
    }

    // 4. Recognizable Umamusume Silks Runner Standee for Generic Mob Runners (or full image fallback)
    const legSwing = !isRunning || reducedMotion ? 0 : Math.sin(runner.stridePhase) * 14;
    return (
      <div className="relative w-full h-full flex items-center justify-center drop-shadow-[0_3px_5px_rgba(0,0,0,0.35)]">
        <svg viewBox="0 0 64 76" className="w-[82%] h-[94%] overflow-visible" aria-hidden="true">
          {/* Flowing ponytail */}
          <path
            d={`M${facing === 'front' ? '26 22 Q18 28 16 38' : '24 19 Q10 22 6 33'}`}
            fill="none"
            stroke="#27272A"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Rear leg */}
          <line
            x1="31"
            y1="48"
            x2={27 - legSwing * 0.65}
            y2="68"
            stroke="#F4EFEA"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Front leg */}
          <line
            x1="35"
            y1="48"
            x2={39 + legSwing * 0.72}
            y2="68"
            stroke="#FFFFFF"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Racing boots */}
          <circle cx={27 - legSwing * 0.65} cy="69" r="3" fill={assets.primaryColor} />
          <circle cx={39 + legSwing * 0.72} cy="69" r="3" fill={assets.primaryColor} />
          {/* Silks jacket & skirt */}
          <path
            d="M22 30 Q32 26 42 30 L45 50 Q32 54 19 50 Z"
            fill={assets.primaryColor}
            stroke={assets.secondaryColor}
            strokeWidth="2"
          />
          {/* Sash */}
          <path d="M24 31 L42 46" stroke={assets.secondaryColor} strokeWidth="3.5" opacity="0.85" />
          {/* Head */}
          <circle cx="32" cy="20" r="10.5" fill="#FCE7DB" stroke="#27272A" strokeWidth="1.2" />
          {/* Hair cap */}
          <path
            d="M21.5 19 Q23 8 32 8 Q41 8 42.5 19 Q36 14 21.5 19 Z"
            fill="#3F3F46"
          />
          {/* Distinct Umamusume Ears */}
          <polygon points="24,11 21,1 28,9" fill="#3F3F46" stroke={assets.primaryColor} strokeWidth="1" />
          <polygon points="40,11 43,1 36,9" fill="#3F3F46" stroke={assets.primaryColor} strokeWidth="1" />
          {/* Chest bib number */}
          <rect x="26" y="34" width="12" height="9" rx="1.5" fill="#FFFFFF" opacity="0.95" />
          <text
            x="32"
            y="41"
            textAnchor="middle"
            fontSize="7"
            fontWeight="800"
            fill="#111827"
          >
            {runner.gateNumber}
          </text>
        </svg>
      </div>
    );
  };

  return (
    <div
      className="relative flex flex-col items-center select-none pointer-events-none"
      style={{
        width: `${baseSizePx}px`,
        height: `${baseSizePx * 1.08}px`,
      }}
    >
      {/* Skill / Guts Duel / Rushed Aura Ring */}
      {glowColor && (
        <div
          aria-hidden="true"
          className="absolute inset-x-[-14%] bottom-[-4%] h-[92%] rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${glowColor}66 0%, ${glowColor}22 48%, transparent 74%)`,
            filter: 'blur(3px)',
          }}
        />
      )}

      {/* Grounded oval contact shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[66%] h-[13%] rounded-full bg-black/35 blur-[2px]"
      />

      {/* Turf / Dirt kick-up puff */}
      {showDust && (
        <div
          aria-hidden="true"
          className="absolute bottom-[6%] rounded-full pointer-events-none"
          style={{
            left: facing === 'front' ? '50%' : '8%',
            transform: facing === 'front' ? 'translateX(-50%)' : undefined,
            width: `${Math.max(10, baseSizePx * 0.24)}px`,
            height: `${Math.max(6, baseSizePx * 0.14)}px`,
            backgroundColor: dustColor,
            filter: 'blur(1.5px)',
          }}
        />
      )}

      {/* Animated runner body */}
      <div
        className="relative w-full h-full will-change-transform"
        style={{
          transform: `translate3d(0, ${bounceY.toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(1)}deg) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(3)})`,
          transformOrigin: '50% 88%',
        }}
      >
        {renderArtwork()}
      </div>

      {/* Crisp bib number marker for clear visual identification in crowded packs */}
      <span
        className={`absolute -bottom-0.5 right-0.5 z-10 min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded text-[9px] font-black leading-none tabular-nums shadow-sm border ${
          runner.isPlayer
            ? 'bg-amber-400 text-amber-950 border-white'
            : 'bg-slate-900/85 text-white border-white/60'
        }`}
      >
        {runner.gateNumber}
      </span>

      {/* Optional compact label above trainee / focused / leading runners */}
      {showLabel && !compact && (
        <div
          className={`absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded text-[9.5px] font-bold leading-none shadow-sm ${
            runner.isPlayer
              ? 'bg-amber-400 text-amber-950 border border-white/80'
              : 'bg-slate-950/75 text-white border border-white/25'
          }`}
        >
          <span className="tabular-nums mr-1">{runner.liveRank}</span>
          <span>{runner.name.length > 14 ? `${runner.name.slice(0, 13)}…` : runner.name}</span>
        </div>
      )}
    </div>
  );
};
