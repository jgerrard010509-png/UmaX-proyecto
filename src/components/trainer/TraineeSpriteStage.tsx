import React, { useEffect, useState } from 'react';
import { getCharacterById } from '../../data/characters';
import {
  getCharacterSpriteAsset,
  type ChibiMotionArchetype,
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
import { ChibiCharacterSprite } from './ChibiCharacterSprite';
import { Sparkles, MessageCircle, HeartPulse, Layers } from 'lucide-react';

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
  neutral: 'Neutral',
  talking: 'Speaking',
  happy: 'Happy',
  surprised: 'Surprised',
  tired: 'Tired',
  serious: 'Focused',
  sad: 'Downcast',
};

const ARCHETYPE_LABEL: Record<ChibiMotionArchetype, string> = {
  'serene-sway': 'Serene Sway',
  'energetic-hop': 'Energetic Hop',
  'regal-poise': 'Regal Poise',
  'shy-flutter': 'Gentle Flutter',
  'chaotic-bob': 'Lively Bounce',
  'sleepy-nod': 'Unhurried Nod',
  'fierce-focus': 'Focused Stance',
  'graceful-glide': 'Graceful Glide',
};

const EXPRESSION_MODES: Array<{ id: 'auto' | SpriteExpression; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'happy', label: 'Happy' },
  { id: 'neutral', label: 'Neutral' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'tired', label: 'Tired' },
  { id: 'sad', label: 'Sad' },
];

export const TraineeSpriteStage: React.FC<TraineeSpriteStageProps> = ({
  trainee,
  expressionOverride,
  transientLine,
  dayNumber,
}) => {
  const char = getCharacterById(trainee.charId);
  const asset = getCharacterSpriteAsset(trainee.charId);
  const [tapCount, setTapCount] = useState(0);
  const [ambientLine, setAmbientLine] = useState<string | null>(null);
  const [isTalking, setIsTalking] = useState(false);
  const [tapBounce, setTapBounce] = useState(false);
  const [previewExpression, setPreviewExpression] = useState<'auto' | SpriteExpression>('auto');
  const [outfitRow, setOutfitRow] = useState(0);

  useEffect(() => {
    setAmbientLine(null);
    setTapCount(0);
    setPreviewExpression('auto');
    setOutfitRow(0);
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
    if (previewExpression !== 'auto') return previewExpression;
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
    window.setTimeout(() => setTapBounce(false), 260);
  };

  const sheetRows = asset?.chibiSheetRows || 1;
  const archetypeLabel = ARCHETYPE_LABEL[asset?.motionArchetype || 'serene-sway'];

  return (
    <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
      <div className="flex flex-col items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleAmbientTap}
          aria-label={`Tap ${char?.name || trainee.charId} chibi sprite for ambient reaction`}
          className={`relative rounded-2xl transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
            tapBounce ? 'scale-95' : 'hover:scale-[1.03]'
          }`}
        >
          <ChibiCharacterSprite
            charId={trainee.charId}
            expression={derivedExpression}
            variant="stage"
            size="xl"
            outfitRow={outfitRow}
          />
        </button>

        {sheetRows > 1 && (
          <button
            type="button"
            onClick={() => setOutfitRow((r) => (r + 1) % sheetRows)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--x-muted)] hover:text-[var(--x-text)] whitespace-nowrap"
          >
            <Layers className="w-3 h-3" />
            <span>Outfit {outfitRow + 1}/{sheetRows}</span>
          </button>
        )}
      </div>

      <div className="flex-1 min-w-0 w-full space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-xs text-[var(--x-muted)]">
            <h4 className="font-bold text-sm text-[var(--x-text)] truncate">
              {char?.name || trainee.charId}
            </h4>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {retired ? 'Post-Career' : BAND_LABEL[energyBand]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{archetypeLabel}</span>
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

        {/* Interactive expression selector + ambient chat trigger */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 bg-[var(--x-bg)] border border-[var(--x-border)] rounded-lg p-0.5">
            {EXPRESSION_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPreviewExpression(m.id)}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  previewExpression === m.id
                    ? 'bg-[var(--x-accent)] text-white'
                    : 'text-[var(--x-muted)] hover:text-[var(--x-text)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--x-muted)]">
            <button
              type="button"
              onClick={handleAmbientTap}
              className="inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Tap for ambient chat
            </button>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Sparkles className="w-3 h-3" /> Ambient only · no Bond or DM change
            </span>
          </div>
        </div>

        {asset?.earTraitSummary && (
          <p className="text-[11px] text-[var(--x-muted)] leading-snug">
            Ears: {asset.earTraitSummary}
            {asset.tailTraitSummary ? ` · Tail: ${asset.tailTraitSummary}` : ''}
          </p>
        )}
      </div>
    </div>
  );
};
