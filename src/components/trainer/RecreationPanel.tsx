import React from 'react';
import { Gift, Sparkles, Ticket, Trophy } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import { RECREATION_ACTIVITIES, type RecreationType } from '../../data/trainer/recreationData';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import type { TraineeRecord, TrainerState } from '../../types/social';
import { MOOD_LABELS } from '../../utils/trainerEngine';

interface RecreationPanelProps {
  trainer: TrainerState;
  trainee: TraineeRecord;
  onRecreation: (
    charId: string,
    activityId: Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>
  ) => void;
  onShrine: (charId: string) => void;
  onCraneGame: (charId: string) => void;
  onLottery: (charId: string) => void;
}

export const RecreationPanel: React.FC<RecreationPanelProps> = ({
  trainer,
  trainee,
  onRecreation,
  onShrine,
  onCraneGame,
  onLottery,
}) => {
  const char = getCharacterById(trainee.charId);
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];

  return (
    <div className="space-y-4">
      {/* Inventory Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
            <Ticket className="w-3.5 h-3.5" />
            <span>Hot Spring Tickets</span>
          </div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5">
            {trainer.inventory.hotSpringTickets}
          </div>
          <div className="text-[10px] text-[var(--x-muted)]">Ultra-rare Yukoma prize</div>
        </div>
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--x-muted)]">
            <Gift className="w-3.5 h-3.5" />
            <span>Plushies Won</span>
          </div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5">
            {trainer.inventory.plushies.length}
          </div>
          <div className="text-[10px] text-[var(--x-muted)]">From crane games</div>
        </div>
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--x-muted)]">
            <Trophy className="w-3.5 h-3.5" />
            <span>Carrot Vouchers</span>
          </div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5">
            {trainer.inventory.carrotVouchers}
          </div>
          <div className="text-[10px] text-[var(--x-muted)]">Town raffle bonuses</div>
        </div>
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3">
          <div className="text-[11px] font-bold text-[var(--x-muted)]">Current Mood</div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5">
            {MOOD_LABELS[trainee.mood]}
          </div>
          <div className="text-[10px] text-[var(--x-muted)]">Energy {trainee.energy}/100</div>
        </div>
      </div>

      {/* Special Minigames: Shrine, Crane Game, Town Lottery */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Classic Outings & Prizes with {char?.name}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onShrine(trainee.charId)}
            className="text-left rounded-xl border border-rose-500/30 bg-rose-500/5 p-3 hover:bg-rose-500/15 transition"
          >
            <div className="text-sm font-bold text-[var(--x-text)]">Shrine Visit (Omikuji)</div>
            <p className="text-[11px] text-[var(--x-muted)] mt-1">
              Draw a fortune — Great Blessing can even clear a mild condition!
            </p>
          </button>

          <button
            type="button"
            onClick={() => onCraneGame(trainee.charId)}
            className="text-left rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 hover:bg-sky-500/15 transition"
          >
            <div className="text-sm font-bold text-[var(--x-text)]">Crane Game</div>
            <p className="text-[11px] text-[var(--x-muted)] mt-1">
              Catch collectible plushies (common, rare, or legendary Three Goddesses)!
            </p>
          </button>

          <button
            type="button"
            onClick={() => onLottery(trainee.charId)}
            className="text-left rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 hover:bg-amber-500/20 transition"
          >
            <div className="text-sm font-bold text-amber-800 dark:text-amber-200">
              Town Lottery Spin
            </div>
            <p className="text-[11px] text-[var(--x-muted)] mt-1">
              Spin the garapon for carrots, Hamburg sets, or the rare 3% Hot Spring Ticket!
            </p>
          </button>
        </div>
      </div>

      {/* Daily Recreation Trips */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <h4 className="text-sm font-bold text-[var(--x-text)]">Everyday Recreation</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {RECREATION_ACTIVITIES.map((act) => {
            const isFav = profile?.favoriteRecreation === act.id;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() =>
                  onRecreation(
                    trainee.charId,
                    act.id as Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>
                  )
                }
                className={`text-left rounded-xl border p-3 transition ${
                  isFav
                    ? 'border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/15'
                    : 'border-[var(--x-border)] bg-[var(--x-bg)]/40 hover:bg-[var(--x-hover)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--x-text)]">{act.label}</span>
                  {isFav && (
                    <span className="rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-bold">
                      Favorite
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[var(--x-muted)]">{act.location}</div>
                <p className="text-[11px] text-[var(--x-muted)] mt-1">{act.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Plushies & Raffle Collection */}
      {(trainer.inventory.plushies.length > 0 || trainer.inventory.lotteryRewards.length > 0) && (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--x-muted)]">
            Recent Keepsakes
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {trainer.inventory.plushies.slice(0, 8).map((p, idx) => (
              <span
                key={`${p.id}-${idx}`}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  p.rarity === 'legendary'
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : p.rarity === 'rare'
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                      : 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-text)]'
                }`}
              >
                {p.name}
              </span>
            ))}
            {trainer.inventory.lotteryRewards.slice(0, 6).map((r, idx) => (
              <span
                key={`${r.id}-${idx}`}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  r.id === 'hot-spring-ticket'
                    ? 'border-amber-500 bg-amber-500/20 text-amber-800 dark:text-amber-200'
                    : 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-muted)]'
                }`}
              >
                {r.tier}: {r.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
