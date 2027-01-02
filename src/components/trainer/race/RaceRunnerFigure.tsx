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
      : -Math.abs(Math.sin(runner.stridePhase)) *
        (baseSizePx * (facing === 'front' ? (runner.isAccelerating ? 0.11 : 0.075) : runner.isAccelerating ? 0.13 : 0.085));
  const tiltDeg =
    !isRunning || reducedMotion
      ? 0
      : facing === 'front'
        ? Math.sin(runner.stridePhase) * (runner.isAccelerating ? 4.8 : 3.2)
        : (runner.isAccelerating ? 9.5 : 5.5) + Math.sin(runner.stridePhase * 2) * 2.2;
  const stretchY =
    !isRunning || reducedMotion
      ? 1
      : 1 + Math.sin(runner.stridePhase * 2) * (runner.isAccelerating ? 0.05 : 0.026);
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

  // Keep the focused left column throughout the entire race (including skills, overtakes,
  // acceleration, and guts duels). Show the happy celebrating right column ONLY after crossing the finish line.
  const useCelebrationPose = Boolean(runner.crossedFinish);

  const renderArtwork = () => {
    // 1. Official GameTora SD Chibi Sprite Sheet (137/147 named Umamusume)
    if (assets.hasOfficialChibi && assets.chibiSheetUrl && !chibiFailed) {
      const colShift = useCelebrationPose ? -50 : 0;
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

    // 4. Bespoke Umamusume Silks Runner for Generic Mob Runners (4 hairstyles, sculpted ears, tail, front vs side stride)
    const mobHash = runner.name
      .split('')
      .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, runner.gateNumber * 17);
    const hairStyle = (['ponytail', 'twintails', 'bob', 'sidetail'] as const)[mobHash % 4];
    const hairPalette = [
      { main: '#3F2E26', shade: '#2A1D17' },
      { main: '#1E293B', shade: '#0F172A' },
      { main: '#6D3D24', shade: '#4A2816' },
      { main: '#475569', shade: '#334155' },
    ][Math.floor(mobHash / 4) % 4];
    const stride = !isRunning || reducedMotion ? 0 : Math.sin(runner.stridePhase);
    const tailWag = !isRunning || reducedMotion ? 2 : Math.sin(runner.stridePhase * 1.5) * 6;
    const legSwing = stride * 14;

    if (facing === 'front') {
      const leftKneeLift = Math.max(-3, stride * 6);
      const rightKneeLift = Math.max(-3, -stride * 6);
      return (
        <div
          data-testid={`mob-runner-front-${runner.gateNumber}`}
          className="relative w-full h-full flex items-center justify-center drop-shadow-[0_3px_6px_rgba(0,0,0,0.4)]"
        >
          <svg viewBox="0 0 64 78" className="w-[86%] h-[96%] overflow-visible" aria-hidden="true">
            {/* Back hair / tails visible peeking behind shoulders */}
            {hairStyle === 'twintails' && (
              <>
                <path d="M20 20 Q12 28 14 40 Q18 35 21 25 Z" fill={hairPalette.shade} />
                <path d="M44 20 Q52 28 50 40 Q46 35 43 25 Z" fill={hairPalette.shade} />
              </>
            )}
            {hairStyle === 'ponytail' && (
              <path d="M28 11 Q32 4 36 11 Q42 18 40 30 Q32 24 24 30 Z" fill={hairPalette.shade} />
            )}
            {hairStyle === 'sidetail' && (
              <path d="M41 18 Q51 24 48 39 Q43 34 40 24 Z" fill={hairPalette.shade} />
            )}
            {hairStyle === 'bob' && (
              <path d="M19 18 Q18 31 23 33 L41 33 Q46 31 45 18 Z" fill={hairPalette.shade} />
            )}

            {/* Tail peeking behind skirt */}
            <path
              d={`M32 47 Q${34 + tailWag * 0.7} 56 ${37 + tailWag} 62`}
              fill="none"
              stroke={hairPalette.shade}
              strokeWidth="4.2"
              strokeLinecap="round"
            />

            {/* Alternating forward-charging knees/legs */}
            <line
              x1="27"
              y1="49"
              x2="25"
              y2={69 - leftKneeLift}
              stroke="#FFF7F2"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="37"
              y1="49"
              x2="39"
              y2={69 - rightKneeLift}
              stroke="#FFF7F2"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Racing boots */}
            <ellipse cx="25" cy={70 - leftKneeLift} rx="3.4" ry="2.6" fill={assets.primaryColor} />
            <ellipse cx="39" cy={70 - rightKneeLift} rx="3.4" ry="2.6" fill={assets.primaryColor} />

            {/* Pleated Racing Skirt */}
            <path
              d="M22 41 L42 41 L46 53 Q32 56 18 53 Z"
              fill={assets.primaryColor}
              stroke={assets.secondaryColor}
              strokeWidth="1.4"
            />
            {/* Fitted Silks Bodice + Collar */}
            <path
              d="M23 29 Q32 27 41 29 L42 42 L22 42 Z"
              fill={assets.primaryColor}
              stroke="#FFFFFF"
              strokeWidth="1.3"
            />
            {/* Diagonal Sash & White Collar */}
            <path d="M25 29 L39 41" stroke={assets.secondaryColor} strokeWidth="3.2" opacity="0.9" />
            <polygon points="27,29 32,33 37,29" fill="#FFFFFF" />

            {/* Pumping Front Arms */}
            <line x1="22" y1="31" x2="17" y2={40 - stride * 3} stroke="#FCE7DB" strokeWidth="3.4" strokeLinecap="round" />
            <line x1="42" y1="31" x2="47" y2={40 + stride * 3} stroke="#FCE7DB" strokeWidth="3.4" strokeLinecap="round" />

            {/* Face & Expressive Eyes */}
            <circle cx="32" cy="19.5" r="10.2" fill="#FDE8DC" stroke={hairPalette.shade} strokeWidth="1" />
            <circle cx="28" cy="20.5" r="1.4" fill="#1E293B" />
            <circle cx="36" cy="20.5" r="1.4" fill="#1E293B" />
            <path d="M30 24.5 Q32 26 34 24.5" fill="none" stroke="#D97757" strokeWidth="1" strokeLinecap="round" />

            {/* Sculpted Umamusume Ears with Inner Pink & Silk Ribbon */}
            <path d="M23 13 L19 1.5 L28 10 Z" fill={hairPalette.main} stroke={hairPalette.shade} strokeWidth="0.9" />
            <path d="M23.5 11.5 L21 4.2 L26.5 10 Z" fill="#F9A8D4" opacity="0.85" />
            <path d="M41 13 L45 1.5 L36 10 Z" fill={hairPalette.main} stroke={hairPalette.shade} strokeWidth="0.9" />
            <path d="M40.5 11.5 L43 4.2 L37.5 10 Z" fill="#F9A8D4" opacity="0.85" />
            <circle cx="40.5" cy="11.5" r="2.2" fill={assets.primaryColor} stroke="#FFFFFF" strokeWidth="0.7" />

            {/* Front Bangs */}
            <path
              d="M21.5 18 Q23 8.5 32 8.5 Q41 8.5 42.5 18 Q38 14.5 35 17.5 Q32 13.5 29 17.5 Q25 14.5 21.5 18 Z"
              fill={hairPalette.main}
            />

            {/* Crisp Front Chest Bib */}
            <rect x="25.5" y="32.5" width="13" height="9" rx="1.6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.6" />
            <text x="32" y="39.5" textAnchor="middle" fontSize="6.8" fontWeight="900" fill="#0F172A">
              {runner.gateNumber}
            </text>
          </svg>
        </div>
      );
    }

    return (
      <div
        data-testid={`mob-runner-side-${runner.gateNumber}`}
        className="relative w-full h-full flex items-center justify-center drop-shadow-[0_3px_6px_rgba(0,0,0,0.38)]"
      >
        <svg viewBox="0 0 64 78" className="w-[84%] h-[95%] overflow-visible" aria-hidden="true">
          {/* Flowing Umamusume Tail */}
          <path
            d={`M21 44 Q11 ${45 + tailWag * 0.5} 7 ${54 + tailWag}`}
            fill="none"
            stroke={hairPalette.shade}
            strokeWidth="4.8"
            strokeLinecap="round"
          />

          {/* Style-specific Back Hair */}
          {hairStyle === 'ponytail' && (
            <path
              d={`M24 16 Q11 16 6 ${26 + tailWag * 0.4} Q14 28 23 22 Z`}
              fill={hairPalette.shade}
            />
          )}
          {hairStyle === 'twintails' && (
            <>
              <path d={`M23 17 Q12 21 9 ${33 + tailWag * 0.35} Q16 32 24 22 Z`} fill={hairPalette.shade} />
              <path d={`M27 18 Q18 24 15 ${35 - tailWag * 0.25} Q21 34 28 23 Z`} fill={hairPalette.main} />
            </>
          )}
          {hairStyle === 'bob' && (
            <path d="M21 15 Q17 27 23 30 L34 28 L32 14 Z" fill={hairPalette.shade} />
          )}
          {hairStyle === 'sidetail' && (
            <path d={`M25 18 Q14 25 12 ${36 + tailWag * 0.3} Q19 33 27 24 Z`} fill={hairPalette.shade} />
          )}

          {/* Rear Leg + Sock + Racing Boot */}
          <line
            x1="31"
            y1="48"
            x2={26 - legSwing * 0.72}
            y2="68"
            stroke="#F5EDE6"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <ellipse cx={26 - legSwing * 0.72} cy="69.5" rx="3.8" ry="2.6" fill={assets.primaryColor} />

          {/* Front Leg + Sock + Racing Boot */}
          <line
            x1="35"
            y1="48"
            x2={40 + legSwing * 0.76}
            y2="68"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <ellipse cx={40 + legSwing * 0.76} cy="69.5" rx="3.8" ry="2.6" fill={assets.primaryColor} />

          {/* Pleated Racing Skirt */}
          <path
            d="M22 41 L43 41 L46 52 Q32 55 19 52 Z"
            fill={assets.primaryColor}
            stroke={assets.secondaryColor}
            strokeWidth="1.5"
          />
          {/* Fitted Silks Uniform Jacket */}
          <path
            d="M23 29 Q33 26 42 29 L43 42 L22 42 Z"
            fill={assets.primaryColor}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <path d="M24 30 L42 41" stroke={assets.secondaryColor} strokeWidth="3.2" opacity="0.9" />

          {/* Forward/Back Striding Arm */}
          <line
            x1="33"
            y1="32"
            x2={33 - stride * 7}
            y2="41"
            stroke="#FCE7DB"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Profile Head + Eye */}
          <circle cx="33" cy="19.5" r="10.2" fill="#FDE8DC" stroke={hairPalette.shade} strokeWidth="1" />
          <circle cx="37.5" cy="20" r="1.4" fill="#1E293B" />

          {/* Hair Crown & Forward Bangs */}
          <path
            d="M22 18 Q24 8.5 34 8.5 Q42.5 9 43.5 18.5 Q37 14 22 18 Z"
            fill={hairPalette.main}
          />

          {/* Sculpted Umamusume Ears + Inner Ear Pink + Silk Pin */}
          <path d="M26 12 L22.5 1 L31 9.5 Z" fill={hairPalette.main} stroke={hairPalette.shade} strokeWidth="0.9" />
          <path d="M26.2 10.5 L24 3.5 L29.5 9.5 Z" fill="#F9A8D4" opacity="0.85" />
          <path d="M36 11 L40 0.5 L39.5 10.5 Z" fill={hairPalette.main} stroke={hairPalette.shade} strokeWidth="0.9" />
          <circle cx="38.5" cy="11" r="2.1" fill={assets.primaryColor} stroke="#FFFFFF" strokeWidth="0.7" />

          {/* Crisp Side Bib Number */}
          <rect x="26" y="33" width="12.5" height="8.5" rx="1.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.6" />
          <text
            x="32.2"
            y="39.8"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="900"
            fill="#0F172A"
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
