import React, { useEffect, useState } from 'react';
import { getCharacterById } from '../../data/characters';
import {
  getCharacterSpriteAsset,
  type SpriteExpression,
} from '../../data/trainer/characterAssets';
import {
  getEnergyBand,
  pickAmbientTapLine,
  pickTrainingDialogueLine,
  type EnergyBand,
} from '../../data/trainer/trainingDialogue';
import { isTraineeRetired } from '../../utils/trainerEngine';
import type { TraineeRecord } from '../../types/social';
import { Sparkles, MessageCircle, HeartPulse } from 'lucide-react';

interface TraineeSpriteStageProps {
  trainee: TraineeRecord;
  expressionOverride?: SpriteExpression | null;
  transientLine?: string | null;
  dayNumber: number;
}

const BAND_LABEL: Record<EnergyBand, string> = {
  energetic: 'Peak Energy',
  normal: 'Steady',
  tired: 'Noticeable Fatigue',
  exhausted: 'Severe Fatigue',
  depleted: 'Exhausted (0%)',
};

const EXPRESSION_BADGE: Record<SpriteExpression, string> = {
  idle: 'Ready',
  talking: 'Speaking',
  happy: 'Delighted',
  tired: 'Fatigued',
  serious: 'Focused',
  sad: 'Downcast',
};

export const TraineeSpriteStage: React.FC<TraineeSpriteStageProps> = ({
  trainee,
  expressionOverride,
  transientLine,
  dayNumber,
}) => {
  const char = getCharacterById(trainee.charId);
  const asset = getCharacterSpriteAsset(trainee.charId);
  const [imgFailed, setImgFailed] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [ambientLine, setAmbientLine] = useState<string | null>(null);
  const [isTalking, setIsTalking] = useState(false);
  const [tapBounce, setTapBounce] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setAmbientLine(null);
    setTapCount(0);
  }, [trainee.charId]);

  useEffect(() => {
    if (!transientLine && !ambientLine) return;
    setIsTalking(true);
    const t = window.setTimeout(() => setIsTalking(false), 1800);
    return () => window.clearTimeout(t);
  }, [transientLine, ambientLine, tapCount]);

  const retired = isTraineeRetired(trainee);
  const hasBlockingInjury = trainee.activeConditions.some((c) => c.blocksTraining || c.blocksRacing);
  const energyBand = getEnergyBand(trainee.energy);
  const defaultDialogue = retired
    ? {
        band: energyBand,
        text:
          trainee.careerStatus === 'retired-injury'
            ? trainee.careerEndInjurySummary || 'Resting safely off the competitive entry sheet.'
            : 'Enjoying life beyond the racing calendar — still right beside you at Tracen!',
      }
    : pickTrainingDialogueLine(trainee.charId, trainee.energy, dayNumber + trainee.totalTrainings);

  const activeLine = transientLine || ambientLine || defaultDialogue.text;

  const derivedExpression: SpriteExpression = (() => {
    if (expressionOverride) return expressionOverride;
    if (isTalking) return 'talking';
    if (trainee.careerStatus === 'retired-injury' || hasBlockingInjury) return 'sad';
    if (trainee.energy <= 24 || trainee.mood === 'Awful' || trainee.mood === 'Bad') return 'tired';
    if (trainee.mood === 'Great') return 'happy';
    if (trainee.energy >= 75) return 'serious';
    return 'idle';
  })();

  const handleAmbientTap = () => {
    // Strictly harmless ambient reaction: NEVER alters Bond, DMs, dimensions, or Career Log.
    const nextCount = tapCount + 1;
    setTapCount(nextCount);
    setAmbientLine(pickAmbientTapLine(trainee.charId, nextCount));
    setTapBounce(true);
    window.setTimeout(() => setTapBounce(false), 320);
  };

  const accent = asset?.accentColor || char?.primaryColor || '#0f766e';
  const portraitSrc = !imgFailed ? asset?.fallbackPortraitUrl : undefined;

  const expressionAnimation =
    derivedExpression === 'happy'
      ? 'animate-bounce'
      : derivedExpression === 'tired'
        ? 'opacity-90'
        : '';

  return (
    <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
      <button
        type="button"
        onClick={handleAmbientTap}
        aria-label={`Tap ${char?.name || trainee.charId} for ambient line`}
        className={`relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 flex items-center justify-center overflow-hidden transition-transform duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500 ${
          tapBounce ? 'scale-95' : 'hover:scale-[1.03]'
        }`}
        style={{
          borderColor: accent,
          background: `radial-gradient(circle at 50% 25%, ${accent}26, transparent 72%)`,
        }}
      >
        {/* Subtle stylized ear silhouette accents framing the SD/chibi badge */}
        <span
          aria-hidden="true"
          className="absolute top-0.5 left-4 w-3.5 h-5 rounded-t-full -rotate-12 opacity-80"
          style={{ backgroundColor: accent }}
        />
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-4 w-3.5 h-5 rounded-t-full rotate-12 opacity-80"
          style={{ backgroundColor: accent }}
        />

        {portraitSrc ? (
          <img
            src={portraitSrc}
            alt={char?.name || trainee.charId}
            onError={() => setImgFailed(true)}
            className={`relative z-10 w-[4.75rem] h-[4.75rem] sm:w-[5.5rem] sm:h-[5.5rem] rounded-2xl object-cover shadow-sm transition-all ${
              derivedExpression === 'sad' ? 'saturate-75' : ''
            } ${derivedExpression === 'tired' ? 'brightness-95' : ''}`}
          />
        ) : (
          <div
            className={`relative z-10 w-[4.75rem] h-[4.75rem] sm:w-[5.5rem] sm:h-[5.5rem] rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-sm ${expressionAnimation}`}
            style={{ backgroundColor: accent }}
          >
            {asset?.monogram || (char?.name || 'UM').slice(0, 2).toUpperCase()}
          </div>
        )}

        {/* Lightweight mouth/expression indicator dot during talking */}
        {derivedExpression === 'talking' && (
          <span
            aria-hidden="true"
            className="absolute bottom-2 right-2 z-20 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 animate-pulse"
          />
        )}
      </button>

      <div className="flex-1 min-w-0 w-full">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <h4 className="font-bold text-sm text-[var(--x-text)] truncate">
              {char?.name || trainee.charId}
            </h4>
            <span className="text-[11px] font-medium text-[var(--x-muted)] whitespace-nowrap">
              {retired ? 'Post-Career' : BAND_LABEL[energyBand]}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--x-muted)]">
            {hasBlockingInjury && (
              <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                <HeartPulse className="w-3.5 h-3.5" /> Medical Hold
              </span>
            )}
            <span className="tabular-nums">{EXPRESSION_BADGE[derivedExpression]}</span>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] px-3 py-2.5 text-sm leading-relaxed text-[var(--x-text)]">
          <p>{activeLine}</p>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--x-muted)]">
          <button
            type="button"
            onClick={handleAmbientTap}
            className="inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Tap for ambient chat
          </button>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Sparkles className="w-3 h-3" /> Ambient only · does not change Bond or DMs
          </span>
        </div>
      </div>
    </div>
  );
};
