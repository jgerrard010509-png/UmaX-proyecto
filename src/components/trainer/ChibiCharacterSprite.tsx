import React, { useEffect, useState } from 'react';
import { Crown, MessageSquareMore, Sparkles } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  getCharacterSpriteAsset,
  type ChibiMotionArchetype,
  type SpriteExpression,
} from '../../data/trainer/characterAssets';

export interface ChibiCharacterSpriteProps {
  charId: string;
  expression?: SpriteExpression;
  variant?: 'stage' | 'plushie' | 'giant-plushie' | 'avatar';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  outfitRow?: number;
  className?: string;
  showStatusCue?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ChibiCharacterSpriteProps['size']>, string> = {
  xs: 'w-10 h-10',
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32 sm:w-36 sm:h-36',
};

const MOTION_CLASS: Record<ChibiMotionArchetype, string> = {
  'serene-sway': 'chibi-motion-serene-sway',
  'energetic-hop': 'chibi-motion-energetic-hop',
  'regal-poise': 'chibi-motion-regal-poise',
  'shy-flutter': 'chibi-motion-shy-flutter',
  'chaotic-bob': 'chibi-motion-chaotic-bob',
  'sleepy-nod': 'chibi-motion-sleepy-nod',
  'fierce-focus': 'chibi-motion-fierce-focus',
  'graceful-glide': 'chibi-motion-graceful-glide',
};

function getExpressionClass(expression: SpriteExpression): string {
  switch (expression) {
    case 'talking':
      return 'chibi-expr-talking';
    case 'happy':
      return 'chibi-expr-happy';
    case 'surprised':
      return 'chibi-expr-surprised';
    case 'tired':
      return 'chibi-expr-tired';
    case 'sad':
      return 'chibi-expr-sad';
    default:
      return '';
  }
}

function usesHappyPoseColumn(expression: SpriteExpression): boolean {
  return expression === 'happy' || expression === 'talking' || expression === 'surprised';
}

export const ChibiCharacterSprite: React.FC<ChibiCharacterSpriteProps> = ({
  charId,
  expression = 'idle',
  variant = 'stage',
  size = 'lg',
  outfitRow = 0,
  className = '',
  showStatusCue = true,
}) => {
  const char = getCharacterById(charId);
  const asset = getCharacterSpriteAsset(charId);
  const [primaryImgError, setPrimaryImgError] = useState(false);
  const [fallbackImgError, setFallbackImgError] = useState(false);

  useEffect(() => {
    setPrimaryImgError(false);
    setFallbackImgError(false);
  }, [charId, asset?.chibiSheetUrl, asset?.customChibiUrl]);

  const accent = asset?.accentColor || char?.primaryColor || '#334155';
  const secondary = asset?.secondaryColor || char?.secondaryColor || '#94a3b8';
  const displayName = char?.name || asset?.name || charId;
  const monogram = asset?.monogram || displayName.slice(0, 2).toUpperCase();

  const isPlushie = variant === 'plushie' || variant === 'giant-plushie';
  const isGiant = variant === 'giant-plushie';
  const isCompact = size === 'xs' || size === 'sm';

  const safeRows = Math.max(1, asset?.chibiSheetRows || 1);
  const clampedRow = Math.min(Math.max(0, outfitRow), safeRows - 1);
  const rightCol = usesHappyPoseColumn(expression);

  const motionClass = isCompact ? '' : MOTION_CLASS[asset?.motionArchetype || 'serene-sway'];
  const exprClass = getExpressionClass(expression);

  const frameClass = isPlushie
    ? isGiant
      ? 'rounded-2xl border-2 border-amber-400/75 bg-gradient-to-b from-amber-50 via-white to-rose-50 dark:from-amber-100/95 dark:via-slate-50 dark:to-rose-100/95 shadow-sm'
      : 'rounded-2xl border border-dashed bg-gradient-to-b from-slate-50 via-white to-slate-100 dark:from-slate-100/95 dark:via-white/95 dark:to-slate-200/90 shadow-xs'
    : 'rounded-2xl border bg-gradient-to-b from-slate-50 via-white to-slate-100/95 dark:from-zinc-100/95 dark:via-slate-50 dark:to-zinc-200/90 shadow-sm';

  const renderVisual = () => {
    if (asset?.assetStatus === 'obtained' && asset.chibiSheetUrl && !primaryImgError) {
      const colShiftPct = rightCol ? -50 : 0;
      const rowShiftPct = -(clampedRow / safeRows) * 100;
      const zoomScale = isPlushie ? 1.12 : 1.04;
      const originY = isPlushie ? '24%' : '52%';

      return (
        <div
          className={`w-full h-full overflow-hidden flex items-center justify-center ${motionClass}`}
          style={{ ['--chibi-tempo' as string]: `${asset.motionTempoMs}ms` }}
        >
          <div
            className={`relative w-full h-full overflow-hidden ${exprClass} ${
              !isCompact ? 'chibi-blink-layer' : ''
            }`}
            style={{
              transform: `scale(${zoomScale})`,
              transformOrigin: `50% ${originY}`,
            }}
          >
            <img
              src={asset.chibiSheetUrl}
              alt={`${displayName} chibi sprite`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setPrimaryImgError(true)}
              className="max-w-none select-none pointer-events-none block"
              style={{
                width: '200%',
                height: `${safeRows * 100}%`,
                transform: `translate3d(${colShiftPct}%, ${rowShiftPct}%, 0)`,
                objectFit: 'contain',
              }}
            />
          </div>
        </div>
      );
    }

    if (asset?.assetStatus === 'created' && asset.customChibiUrl && !primaryImgError) {
      const scale = isPlushie ? 1.14 : 1.03;
      const flip = usesHappyPoseColumn(expression) ? 'scaleX(-1)' : '';
      return (
        <div
          className={`w-full h-full overflow-hidden flex items-center justify-center ${motionClass}`}
          style={{ ['--chibi-tempo' as string]: `${asset.motionTempoMs}ms` }}
        >
          <div className={`w-full h-full flex items-center justify-center ${exprClass}`}>
            <img
              src={asset.customChibiUrl}
              alt={`${displayName} custom chibi illustration`}
              loading="lazy"
              onError={() => setPrimaryImgError(true)}
              className="w-[92%] h-[92%] object-contain mix-blend-multiply select-none pointer-events-none"
              style={{
                transform: `${flip} scale(${scale})`,
              }}
            />
          </div>
        </div>
      );
    }

    // Honest pending-chibi state (or network load fallback): show official crest icon cleanly
    const crestSrc = !fallbackImgError ? asset?.iconUrl || asset?.fallbackPortraitUrl : undefined;
    if (crestSrc) {
      return (
        <div className={`w-full h-full flex flex-col items-center justify-center p-1.5 ${exprClass}`}>
          <div
            className="w-[74%] h-[74%] rounded-full overflow-hidden border-2 shadow-xs bg-white"
            style={{ borderColor: accent }}
          >
            <img
              src={crestSrc}
              alt={`${displayName} crest icon`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setFallbackImgError(true)}
              className="w-full h-full object-cover"
            />
          </div>
          {!isCompact && asset?.assetStatus === 'pending' && (
            <span className="mt-0.5 text-[9px] font-semibold text-slate-600 tracking-tight leading-none">
              Chibi pending
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        className={`w-full h-full flex items-center justify-center text-white font-black ${
          isCompact ? 'text-xs' : 'text-xl'
        }`}
        style={{ background: `linear-gradient(135deg, ${accent}, ${secondary})` }}
      >
        {monogram}
      </div>
    );
  };

  return (
    <div
      className={`relative shrink-0 overflow-hidden select-none ${SIZE_CLASSES[size]} ${frameClass} ${className}`}
      style={{
        borderColor: isGiant ? undefined : `${accent}88`,
      }}
      title={
        asset?.assetStatus === 'pending'
          ? `${displayName} · Chibi asset pending (showing official character crest)`
          : displayName
      }
    >
      {/* Subtle ground shadow pedestal for grounded 2D presence */}
      {!isCompact && !isPlushie && (
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[56%] h-2 rounded-full opacity-25 pointer-events-none"
          style={{ backgroundColor: accent }}
        />
      )}

      {renderVisual()}

      {/* Giant plushie crown badge */}
      {isGiant && (
        <span
          aria-label="Giant Plushie"
          className="absolute top-1 right-1 z-20 inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-400 text-amber-950 shadow-xs"
        >
          <Crown className="w-2.5 h-2.5" />
        </span>
      )}

      {/* Subtle expression cues (non-intrusive micro accents; never generic status dots) */}
      {showStatusCue && !isCompact && expression === 'surprised' && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-2 z-20 text-xs font-black text-amber-600 drop-shadow-xs"
        >
          !
        </span>
      )}
      {showStatusCue && !isCompact && expression === 'happy' && !isGiant && (
        <Sparkles
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 z-20 w-3.5 h-3.5 text-amber-500"
        />
      )}
      {showStatusCue && !isCompact && expression === 'talking' && (
        <MessageSquareMore
          aria-hidden="true"
          className="absolute bottom-1.5 right-1.5 z-20 w-3.5 h-3.5 text-sky-600"
        />
      )}
      {showStatusCue && !isCompact && expression === 'tired' && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-2 z-20 text-[10px] font-bold text-slate-500"
        >
          zZ
        </span>
      )}
    </div>
  );
};
