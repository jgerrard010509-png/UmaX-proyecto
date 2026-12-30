import React, { useMemo, useState } from 'react';
import { CalendarDays, CloudSun, Flag, Lock, Trophy } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import type {
  DailyActionState,
  RaceDayOutcome,
  TraineeRecord,
  TrainerState,
} from '../../types/social';
import {
  getSavedPaddockCall,
  getUpcomingMatchingRaces,
  isTraineeRetired,
} from '../../utils/trainerEngine';

interface RaceDayPanelProps {
  trainer?: TrainerState;
  trainee: TraineeRecord;
  dayNumber: number;
  dailyActions?: DailyActionState;
  epochDateKey?: string;
  lastOutcome: RaceDayOutcome | null;
  onLockPaddockCall?: (
    charId: string,
    raceId: string,
    choice: 'calm' | 'hype' | 'tactical'
  ) => void;
  onRunRace: (params: {
    charId: string;
    raceId: string;
    encouragement: 'calm' | 'hype' | 'tactical';
  }) => void;
}

const ENCOURAGEMENTS: Array<{
  id: 'calm' | 'hype' | 'tactical';
  label: string;
  note: string;
}> = [
  { id: 'calm', label: 'Keep Calm', note: 'Lowers early Rushed risk' },
  { id: 'hype', label: 'Fire Her Up', note: 'Boosts Guts duels & drive' },
  { id: 'tactical', label: 'Tactical Brief', note: 'Improves skill timing' },
];

export const RaceDayPanel: React.FC<RaceDayPanelProps> = ({
  trainer,
  trainee,
  dayNumber,
  dailyActions,
  epochDateKey,
  lastOutcome,
  onLockPaddockCall,
  onRunRace,
}) => {
  const char = getCharacterById(trainee.charId);
  const upcomingRaces = useMemo(
    () => getUpcomingMatchingRaces(dayNumber, epochDateKey, trainee, 90),
    [dayNumber, epochDateKey, trainee]
  );

  const [selectedRaceId, setSelectedRaceId] = useState<string>('');
  const activeRaceId = selectedRaceId || upcomingRaces[0]?.race.id || '';
  const activeRace = upcomingRaces.find((u) => u.race.id === activeRaceId)?.race;

  const savedCall =
    trainer && activeRaceId
      ? getSavedPaddockCall(trainer, trainee.charId, activeRaceId)
      : null;

  const [draftCall, setDraftCall] = useState<'calm' | 'hype' | 'tactical'>('calm');
  const activeEncouragement = savedCall?.choice || draftCall;
  const isRetired = isTraineeRetired(trainee);
  const isMedicalHold = trainee.activeConditions.some((c) => c.blocksRacing);
  const raceDoneToday = Boolean(dailyActions?.raceDone);
  const dayFull = Boolean(dailyActions && dailyActions.turnsUsed >= dailyActions.maxTurnsPerDay);
  const lowEnergy = trainee.energy < 15;
  const raceLocked = isRetired || isMedicalHold || raceDoneToday || dayFull || lowEnergy;
  const raceButtonLabel = isRetired
    ? 'Retired'
    : isMedicalHold
      ? 'Medical Hold'
      : raceDoneToday
        ? 'Race Done Today'
        : dayFull
          ? 'Day Full — Rest to Advance'
          : lowEnergy
            ? 'Low Energy (< 15)'
            : 'Run Race Day';

  return (
    <div className="space-y-4">
      {/* Last Race Outcome Breakdown */}
      {lastOutcome && lastOutcome.charId === trainee.charId && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            lastOutcome.status === 'won'
              ? 'border-amber-500/50 bg-amber-500/10'
              : lastOutcome.status === 'placed'
                ? 'border-sky-500/40 bg-sky-500/10'
                : 'border-[var(--x-border)] bg-[var(--x-surface)]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-[var(--x-text)]">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>
                {lastOutcome.raceName} ({lastOutcome.grade}) — #{lastOutcome.finishPosition}/
                {lastOutcome.fieldSize}
              </span>
            </div>
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--x-text)]">
              {lastOutcome.status}
            </span>
          </div>

          {lastOutcome.conditions && (
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--x-border)] bg-[var(--x-bg)]/70 px-2.5 py-0.5 text-[var(--x-text)] font-semibold">
                <CloudSun className="w-3 h-3 text-sky-500" />
                {lastOutcome.conditions.weather}
              </span>
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)]/70 px-2.5 py-0.5 text-[var(--x-text)] font-semibold">
                Track: {lastOutcome.conditions.trackCondition}
              </span>
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)]/70 px-2.5 py-0.5 text-[var(--x-text)] font-semibold">
                Pace: {lastOutcome.conditions.paceTempo}
              </span>
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)]/70 px-2.5 py-0.5 text-[var(--x-muted)] font-semibold">
                Call: {lastOutcome.encouragementChoice}
              </span>
            </div>
          )}

          <p className="text-xs italic text-[var(--x-text)]">“{lastOutcome.reactionText}”</p>
          {lastOutcome.rivalNote && (
            <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300">
              {lastOutcome.rivalNote}
            </p>
          )}

          <div className="text-[11px] text-[var(--x-muted)] space-y-0.5">
            <div>{lastOutcome.suitabilitySummary}</div>
            <div>
              Stamina: {lastOutcome.staminaSufficient ? 'Held strong' : 'Faded late'}
              {typeof lastOutcome.effectiveStamina === 'number' &&
              typeof lastOutcome.staminaRequired === 'number'
                ? ` (${Math.round(lastOutcome.effectiveStamina)} / ${Math.round(lastOutcome.staminaRequired)} req)`
                : ''}{' '}
              · Guts Duel: {lastOutcome.gutsDuelTriggered ? 'Triggered!' : 'No'} · Rushed:{' '}
              {lastOutcome.rushedPenalty ? 'Yes (lost stamina)' : 'Clean pace'}
            </div>
            <div>
              Triggered Skills:{' '}
              {lastOutcome.triggeredSkills.length > 0
                ? lastOutcome.triggeredSkills.join(', ')
                : 'None this race'}
            </div>
            <div>
              Rewards: +{lastOutcome.skillPointsGain} SP · +{lastOutcome.bondDelta.toFixed(1)} Bond
              · +{lastOutcome.reputationDelta.toFixed(1)} Trainer Rep
            </div>
          </div>

          {lastOutcome.scoreBreakdown && lastOutcome.scoreBreakdown.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {lastOutcome.scoreBreakdown.map((item) => (
                <span
                  key={item.label}
                  className="rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)]/60 px-2 py-0.5 text-[10px] font-semibold text-[var(--x-text)]"
                >
                  {item.label}:{' '}
                  <span
                    className={
                      item.value >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {item.value >= 0 ? `+${item.value}` : item.value}
                  </span>
                </span>
              ))}
            </div>
          )}

          {lastOutcome.fieldPreview && lastOutcome.fieldPreview.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-[var(--x-border)]">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--x-muted)]">
                Top 8 Finishing Order (Uma Rivals & Field Runners)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {lastOutcome.fieldPreview.slice(0, 8).map((entry, idx) => {
                  const isPlayer = entry.charId === lastOutcome.charId;
                  return (
                    <div
                      key={`${entry.name}-${idx}`}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] flex items-center justify-between gap-2 ${
                        isPlayer
                          ? 'border-amber-500/50 bg-amber-500/15 font-bold text-[var(--x-text)]'
                          : 'border-[var(--x-border)] bg-[var(--x-bg)]/50 text-[var(--x-muted)]'
                      }`}
                    >
                      <span className="truncate">
                        #{entry.finishPosition || idx + 1} {entry.name}
                      </span>
                      <span className="text-[10px] shrink-0">
                        {entry.runningStyle} · {entry.isMob ? 'Field' : isPlayer ? 'Trainee' : 'Rival'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* One-Time Locked Pre-Race Paddock Call */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
            <Flag className="w-4 h-4 text-[var(--x-accent)]" />
            <span>
              Pre-Race Paddock Call for {char?.name}
              {activeRace ? ` · ${activeRace.name}` : ''}
            </span>
          </div>
          {savedCall?.locked && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              <Lock className="w-3 h-3" />
              Locked for this race
            </span>
          )}
        </div>

        <p className="text-[11px] text-[var(--x-muted)]">
          {savedCall?.locked
            ? 'Your paddock instruction is locked in once for this fixture and cannot be stacked or swapped.'
            : 'Choose carefully — once locked in for this race, your paddock call cannot be changed.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {ENCOURAGEMENTS.map((e) => {
            const active = activeEncouragement === e.id;
            return (
              <button
                key={e.id}
                type="button"
                disabled={Boolean(savedCall?.locked)}
                onClick={() => setDraftCall(e.id)}
                className={`text-left rounded-xl border p-2.5 transition disabled:cursor-not-allowed ${
                  active
                    ? 'border-[var(--x-accent)] bg-[var(--x-accent)]/10'
                    : 'border-[var(--x-border)] hover:bg-[var(--x-hover)] disabled:opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-[var(--x-text)]">{e.label}</div>
                <div className="text-[11px] text-[var(--x-muted)]">{e.note}</div>
              </button>
            );
          })}
        </div>

        {!savedCall?.locked && onLockPaddockCall && activeRaceId && (
          <button
            type="button"
            onClick={() => onLockPaddockCall(trainee.charId, activeRaceId, draftCall)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--x-accent)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Paddock Call ({ENCOURAGEMENTS.find((e) => e.id === draftCall)?.label})</span>
          </button>
        )}
      </div>

      {/* Upcoming JRA Calendar Races */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
            <CalendarDays className="w-4 h-4 text-emerald-500" />
            <span>Upcoming JRA Races</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[var(--x-muted)]">
            <span>{dailyActions?.raceDone ? 'Race done today' : '1 race/day'}</span>
            <span>· Energy {trainee.energy}/100</span>
          </div>
        </div>

        <div className="space-y-2">
          {upcomingRaces.map(({ race, daysAway, suitability }) => {
            const isSelected = race.id === activeRaceId;
            const raceCall = trainer
              ? getSavedPaddockCall(trainer, trainee.charId, race.id)
              : null;
            return (
              <div
                key={race.id}
                onClick={() => setSelectedRaceId(race.id)}
                className={`cursor-pointer rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  isSelected
                    ? 'border-[var(--x-accent)] bg-[var(--x-accent)]/5'
                    : 'border-[var(--x-border)] bg-[var(--x-bg)]/40 hover:border-[var(--x-accent)]/40'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[var(--x-accent)]/15 text-[var(--x-accent)] px-1.5 py-0.5 text-[10px] font-black">
                      {race.grade}
                    </span>
                    <span className="text-sm font-bold text-[var(--x-text)]">{race.name}</span>
                    {suitability && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          suitability.overallLabel === 'Ideal Match'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : suitability.overallLabel === 'Strong Fit'
                              ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {suitability.overallLabel}
                      </span>
                    )}
                    {raceCall?.locked && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        <Lock className="w-2.5 h-2.5" />
                        {raceCall.choice}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--x-muted)]">
                    {race.month}/{race.day} ({daysAway === 0 ? 'Today!' : `in ${daysAway}d`}) ·{' '}
                    {race.racetrack} · {race.surface} {race.distance}
                  </div>
                  {suitability && (
                    <div className="text-[11px] text-[var(--x-muted)]">{suitability.summary}</div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={raceLocked}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRunRace({
                      charId: trainee.charId,
                      raceId: race.id,
                      encouragement: raceCall?.choice || draftCall,
                    });
                  }}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    !raceLocked
                      ? 'bg-[var(--x-accent)] text-white hover:opacity-90'
                      : 'bg-[var(--x-surface)] text-[var(--x-muted)] border border-[var(--x-border)] cursor-not-allowed'
                  }`}
                >
                  {raceButtonLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
