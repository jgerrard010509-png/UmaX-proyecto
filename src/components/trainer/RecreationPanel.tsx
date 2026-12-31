import React from 'react';
import { Gift, Sparkles, Star, Ticket, Trophy } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  RECREATION_ACTIVITIES,
  RARITY_LABELS,
  getRarityBadgeClass,
  type RecreationType,
} from '../../data/trainer/recreationData';
import { CHARACTER_PLUSHIE_CATALOG } from '../../data/trainer/plushieCatalog';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import type {
  CraneGameSessionResult,
  DailyActionState,
  TraineeRecord,
  TrainerState,
} from '../../types/social';
import { MOOD_LABELS } from '../../utils/trainerEngine';
import { ChibiCharacterSprite } from './ChibiCharacterSprite';

interface RecreationPanelProps {
  trainer: TrainerState;
  trainee: TraineeRecord;
  dailyActions?: DailyActionState;
  lastCraneSession?: CraneGameSessionResult | null;
  onDismissCraneSession?: () => void;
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
  dailyActions,
  lastCraneSession,
  onDismissCraneSession,
  onRecreation,
  onShrine,
  onCraneGame,
  onLottery,
}) => {
  const char = getCharacterById(trainee.charId);
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];
  const turnsFull = Boolean(dailyActions && dailyActions.turnsUsed >= dailyActions.maxTurnsPerDay);
  const specialUsed = Boolean(
    dailyActions &&
      (dailyActions.specialRecreationDone ||
        dailyActions.shrineDone ||
        dailyActions.craneDone ||
        dailyActions.lotteryDone)
  );
  const specialUsedLabel =
    dailyActions?.specialRecreationType === 'shrine'
      ? 'Shrine used today'
      : dailyActions?.specialRecreationType === 'crane-game'
        ? 'Crane used today'
        : dailyActions?.specialRecreationType === 'lottery'
          ? 'Lottery used today'
          : '1/1 shared used';
  const shrineLocked = Boolean(specialUsed || turnsFull);
  const craneLocked = Boolean(specialUsed || turnsFull);
  const lotteryLocked = Boolean(specialUsed || turnsFull);
  const recLocked = Boolean(
    dailyActions &&
      (dailyActions.recreationCount >= dailyActions.maxRecreationsPerDay || turnsFull)
  );
  const collectionList = Object.values(trainer.inventory.plushieCollection || {});
  const uniqueCharsCollected = new Set(collectionList.map((c) => c.charId).filter(Boolean)).size;
  const totalCatalogPlushies = CHARACTER_PLUSHIE_CATALOG.length;
  const shrineTemp = (trainee.tempEffects || []).find((e) => e.source === 'shrine');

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
          <div className="text-[10px] text-[var(--x-muted)]">~3% grand raffle prize</div>
        </div>
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--x-muted)]">
            <Gift className="w-3.5 h-3.5" />
            <span>Plushies Won</span>
          </div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5 tabular-nums">
            {collectionList.length}/{totalCatalogPlushies}
          </div>
          <div className="text-[10px] text-[var(--x-muted)] tabular-nums">
            {uniqueCharsCollected}/147 chars · {trainer.inventory.plushies.length} won
          </div>
        </div>
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--x-muted)]">
            <Trophy className="w-3.5 h-3.5" />
            <span>Carrot Vouchers</span>
          </div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5">
            {trainer.inventory.carrotVouchers}
          </div>
          <div className="text-[10px] text-[var(--x-muted)]">Town raffle rewards</div>
        </div>
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3">
          <div className="text-[11px] font-bold text-[var(--x-muted)]">Current Mood</div>
          <div className="text-xl font-black text-[var(--x-text)] mt-0.5">
            {MOOD_LABELS[trainee.mood]}
          </div>
          <div className="text-[10px] text-[var(--x-muted)]">Energy {trainee.energy}/100</div>
        </div>
      </div>

      {/* 3-Round Crane Game Haul Card (BIG WIN / Small Success / Miss) */}
      {lastCraneSession && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            lastCraneSession.tier === 'big-win'
              ? 'border-amber-400/70 bg-gradient-to-br from-amber-500/15 via-pink-500/10 to-sky-500/10'
              : lastCraneSession.tier === 'small-success'
                ? 'border-sky-500/45 bg-sky-500/10'
                : 'border-[var(--x-border)] bg-[var(--x-surface)]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <ChibiCharacterSprite
                charId={trainee.charId}
                variant="stage"
                size="md"
                expression={
                  lastCraneSession.tier === 'big-win'
                    ? 'happy'
                    : lastCraneSession.tier === 'small-success'
                      ? 'talking'
                      : 'sad'
                }
              />
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-wide text-amber-600 dark:text-amber-300">
                  <Star className="w-4 h-4" />
                  <span>
                    {lastCraneSession.tier === 'big-win'
                      ? 'BIG WIN!'
                      : lastCraneSession.tier === 'small-success'
                        ? 'Crane Game Haul!'
                        : 'Empty Claw'}
                  </span>
                </div>
                <p className="text-xs italic text-[var(--x-text)] mt-1">
                  “{lastCraneSession.reactionText}”
                </p>
              </div>
            </div>
            {onDismissCraneSession && (
              <button
                type="button"
                onClick={onDismissCraneSession}
                className="text-[11px] font-bold text-[var(--x-muted)] hover:text-[var(--x-text)] shrink-0"
              >
                Close
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/70 p-2">
              <div className="text-[10px] font-bold uppercase text-[var(--x-muted)]">
                Ordinary Cuties
              </div>
              <div className="text-lg font-black text-[var(--x-text)] tabular-nums">
                {lastCraneSession.ordinaryCount}
              </div>
            </div>
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-2">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                Giant Cuties
              </div>
              <div className="text-lg font-black text-amber-700 dark:text-amber-300 tabular-nums">
                {lastCraneSession.giantCount}
              </div>
            </div>
            <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-2">
              <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300">
                Total Prizes
              </div>
              <div className="text-lg font-black text-sky-700 dark:text-sky-300 tabular-nums">
                {lastCraneSession.totalPrizes}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {lastCraneSession.rounds.map((r) => (
              <div
                key={r.round}
                className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/60 px-3 py-2 text-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--x-text)]">
                    Round {r.round} / 3 ·{' '}
                    <span className="uppercase text-[10px] text-[var(--x-accent)]">
                      {r.outcome === 'connected'
                        ? `Chain ×${r.caught.length}`
                        : r.outcome === 'giant'
                          ? 'Giant Catch!'
                          : r.outcome === 'single'
                            ? 'Caught 1'
                            : 'Miss'}
                    </span>
                  </span>
                  <span className="text-[10px] text-[var(--x-muted)]">{r.description}</span>
                </div>
                {r.caught.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {r.caught.map((p, idx) => (
                      <div
                        key={`${p.id}-${idx}`}
                        className="flex items-center gap-2 rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-1.5"
                      >
                        {p.charId && (
                          <ChibiCharacterSprite
                            charId={p.charId}
                            variant={p.size === 'giant' ? 'giant-plushie' : 'plushie'}
                            size="xs"
                            expression="happy"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[var(--x-text)] truncate">
                            {p.name}
                            {p.isOwnPlushie ? ' ★' : ''}
                          </div>
                          <div className="text-[10px] text-[var(--x-muted)]">
                            {RARITY_LABELS[p.rarity]} · {p.size === 'giant' ? 'Giant' : 'Ordinary'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Special Minigames: Shrine, Crane Game, Town Lottery */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Special Outing with {char?.name} (Shared {specialUsed ? '1/1' : '0/1'})</span>
          </div>
          {shrineTemp && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                shrineTemp.kind === 'buff'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              Active Fortune: {shrineTemp.label} ({shrineTemp.daysRemaining}d)
            </span>
          )}
        </div>
        <p className="text-[11px] text-[var(--x-muted)]">
          Shrine, Crane Game, and Town Lottery share <strong>1 Special Recreation slot per day</strong>. Picking one locks the other two until Day Reset.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            disabled={shrineLocked}
            onClick={() => onShrine(trainee.charId)}
            className="text-left rounded-xl border border-rose-500/30 bg-rose-500/5 p-3 hover:bg-rose-500/15 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-sm font-bold text-[var(--x-text)]">Shrine (Omikuji)</span>
              <span className="text-[10px] font-bold uppercase text-[var(--x-muted)]">
                {specialUsed ? specialUsedLabel : '0/1 shared'}
              </span>
            </div>
            <p className="text-[11px] text-[var(--x-muted)] mt-1">
              5 tiers: Great/Middle/Small Blessing, Misfortune & Great Misfortune with real temp
              buffs or debuffs.
            </p>
          </button>

          <button
            type="button"
            disabled={craneLocked}
            onClick={() => onCraneGame(trainee.charId)}
            className="text-left rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 hover:bg-sky-500/15 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-sm font-bold text-[var(--x-text)]">Crane Game (3 Rounds)</span>
              <span className="text-[10px] font-bold uppercase text-[var(--x-muted)]">
                {specialUsed ? specialUsedLabel : '0/1 shared'}
              </span>
            </div>
            <p className="text-[11px] text-[var(--x-muted)] mt-1">
              147-character plushies & rare Giant variants — single grabs or 2–5 chains, zero generic filler prizes!
            </p>
          </button>

          <button
            type="button"
            disabled={lotteryLocked}
            onClick={() => onLottery(trainee.charId)}
            className="text-left rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 hover:bg-amber-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-sm font-bold text-amber-800 dark:text-amber-200">
                Town Lottery Spin
              </span>
              <span className="text-[10px] font-bold uppercase text-amber-700/80 dark:text-amber-300/80">
                {specialUsed ? specialUsedLabel : '0/1 shared'}
              </span>
            </div>
            <p className="text-[11px] text-[var(--x-muted)] mt-1">
              8 rarity tiers: Hot Spring Ticket (~3%, no pity), Starlight Medallion, G1 Pass, Matcha, Wraps & more.
            </p>
          </button>
        </div>
      </div>

      {/* Daily Recreation Trips */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[var(--x-text)]">Everyday Recreation</h4>
          {dailyActions && (
            <span className="text-[11px] font-semibold text-[var(--x-muted)]">
              Remaining: {Math.max(0, dailyActions.maxRecreationsPerDay - dailyActions.recreationCount)}/
              {dailyActions.maxRecreationsPerDay} today
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {RECREATION_ACTIVITIES.map((act) => {
            const isFav = profile?.favoriteRecreation === act.id;
            return (
              <button
                key={act.id}
                type="button"
                disabled={recLocked}
                onClick={() =>
                  onRecreation(
                    trainee.charId,
                    act.id as Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>
                  )
                }
                className={`text-left rounded-xl border p-3 transition disabled:opacity-50 disabled:cursor-not-allowed ${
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

      {/* Plushie Collection Tracker */}
      {(collectionList.length > 0 || trainer.inventory.lotteryRewards.length > 0) && (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--x-muted)]">
              Plushie Collection Tracker & Raffle Keepsakes
            </h4>
            <span className="text-[11px] text-[var(--x-muted)]">
              Gift plushies inside Inventory tab
            </span>
          </div>
          {collectionList.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {collectionList.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 p-2"
                >
                  {entry.charId && (
                    <ChibiCharacterSprite
                      charId={entry.charId}
                      variant={entry.size === 'giant' ? 'giant-plushie' : 'plushie'}
                      size="sm"
                      expression="happy"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[var(--x-text)] truncate">
                      {entry.name}
                    </div>
                    <div className="text-[10.5px] text-[var(--x-muted)] tabular-nums">
                      {RARITY_LABELS[entry.rarity]} · Owned ×{entry.count}
                      {entry.giftedCount ? ` · ${entry.giftedCount} gifted` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {trainer.inventory.lotteryRewards.length > 0 && (
            <div className="flex flex-wrap gap-2 text-[11px] text-[var(--x-muted)]">
              {trainer.inventory.lotteryRewards.slice(0, 6).map((r, idx) => (
                <span
                  key={`${r.id}-${idx}`}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    r.rarity ? getRarityBadgeClass(r.rarity) : 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-muted)]'
                  }`}
                >
                  {r.rarity ? `${RARITY_LABELS[r.rarity]} · ` : ''}{r.name}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
