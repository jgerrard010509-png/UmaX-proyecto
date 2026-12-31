import React from 'react';
import { X, Gift, Sparkles } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import { getRarityBadgeClass, RARITY_LABELS } from '../../data/trainer/recreationData';
import type { TrainerInventoryItem } from '../../types/social';
import { ChibiCharacterSprite } from './ChibiCharacterSprite';

interface ItemConfirmModalProps {
  item: TrainerInventoryItem | null;
  targetCharId: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ItemConfirmModal: React.FC<ItemConfirmModalProps> = ({
  item,
  targetCharId,
  onCancel,
  onConfirm,
}) => {
  if (!item) return null;
  const targetChar = getCharacterById(targetCharId);
  const isPlushieGift = item.source === 'crane-game' || item.category === 'plushie';
  const isMatching = Boolean(item.charId && item.charId === targetCharId);

  const previewLines: string[] = [];
  if (item.energyRestore) previewLines.push(`+${item.energyRestore} Energy`);
  const moodTotal = (item.moodStep || 0) + (isPlushieGift ? (isMatching ? 2 : 1) : 0);
  if (moodTotal > 0) previewLines.push(`+${moodTotal} Mood`);
  const spTotal = (item.skillPointsBonus || 0) + (isPlushieGift ? (isMatching ? 20 : 8) : 0);
  if (spTotal > 0) previewLines.push(`+${spTotal} Skill Points`);
  const bondTotal = (item.bondBonus || 0) + (isPlushieGift ? (isMatching ? 2.4 : 1.0) : 0);
  if (bondTotal > 0) previewLines.push(`+${bondTotal.toFixed(1)} Bond`);
  if (item.statBonus) {
    for (const [k, v] of Object.entries(item.statBonus)) {
      if (v) previewLines.push(`+${v} ${k.toUpperCase()}`);
    }
  }
  if (item.clearsMinorCondition) previewLines.push('Clears 1 mild medical condition');
  if (item.triggersSpecialEvent) previewLines.push('Unlocks special memory DM event');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--x-border)]">
          <div className="flex items-center gap-3 min-w-0">
            {item.charId && (
              <ChibiCharacterSprite
                charId={item.charId}
                variant={item.id.startsWith('giant-plushie-') ? 'giant-plushie' : 'plushie'}
                size="sm"
                expression="happy"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${getRarityBadgeClass(item.rarity)}`}
                >
                  {RARITY_LABELS[item.rarity] || item.rarity}
                </span>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--x-muted)]">
                  {item.category.replace(/-/g, ' ')}
                </span>
              </div>
              <h3 id="item-confirm-title" className="text-base font-bold text-[var(--x-text)] truncate">
                {item.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation"
            className="p-1.5 rounded-full hover:bg-[var(--x-bg)] text-[var(--x-muted)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[var(--x-muted)] leading-relaxed">{item.description}</p>

          <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--x-text)] flex items-center gap-1.5">
                {isPlushieGift ? <Gift className="w-3.5 h-3.5 text-amber-500" /> : <Sparkles className="w-3.5 h-3.5 text-sky-500" />}
                Effect Preview on {targetChar?.name || targetCharId}
              </span>
              <span className="text-[var(--x-muted)] tabular-nums">Qty: {item.quantity}</span>
            </div>
            {isMatching && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Character Match Bonus — triggers a unique non-repeating plushie reaction!
              </p>
            )}
            <ul className="space-y-1 text-xs text-[var(--x-text)]">
              {previewLines.length > 0 ? (
                previewLines.map((line) => (
                  <li key={line} className="font-medium">
                    • {line}
                  </li>
                ))
              ) : (
                <li className="text-[var(--x-muted)]">{item.effectSummary || 'Keepsake gift'}</li>
              )}
            </ul>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-[var(--x-border)] text-sm font-semibold text-[var(--x-text)] hover:bg-[var(--x-bg)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
            >
              {isPlushieGift || item.category === 'gift' ? 'Confirm Gift' : 'Confirm Use'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
