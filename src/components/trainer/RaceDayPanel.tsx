import React, { useMemo, useState } from 'react';
import { CalendarDays, Flag, Trophy } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import type { RaceDayOutcome, TraineeRecord } from '../../types/social';
import { getUpcomingMatchingRaces } from '../../utils/trainerEngine';

interface RaceDayPanelProps {
  trainee: TraineeRecord;
  dayNumber: number;
  epochDateKey?: string;
  lastOutcome: RaceDayOutcome | null;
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
  trainee,
  dayNumber,
  epochDateKey,
  lastOutcome,
  onRunRace,
}) => {
  const char = getCharacterById(trainee.charId);
  const [encouragement, setEncouragement] = useState<'calm' | 'hype' | 'tactical'>('calm');

  const upcomingRaces = useMemo(
    () => getUpcomingMatchingRaces(dayNumber, epochDateKey, trainee, 90),
    [dayNumber, epochDateKey, trainee]
  );

  return (
    <div className="space-y-4">
      {/* Last Race Outcome Breakdown */}
      {lastOutcome && lastOutcome.charId === trainee.charId && (
        <div
          className={`rounded-2xl border p-4 space-y-2 ${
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
          <p className="text-xs italic text-[var(--x-text)]">“{lastOutcome.reactionText}”</p>
          <div className="text-[11px] text-[var(--x-muted)] space-y-0.5">
            <div>{lastOutcome.suitabilitySummary}</div>
            <div>
              Stamina: {lastOutcome.staminaSufficient ? 'Held strong' : 'Faded late'} · Guts Duel:{' '}
              {lastOutcome.gutsDuelTriggered ? 'Triggered!' : 'No'} · Rushed:{' '}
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
        </div>
      )}

      {/* Pre-Race Encouragement Selector */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
          <Flag className="w-4 h-4 text-[var(--x-accent)]" />
          <span>Pre-Race Paddock Call for {char?.name}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {ENCOURAGEMENTS.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setEncouragement(e.id)}
              className={`text-left rounded-xl border p-2.5 transition ${
                encouragement === e.id
                  ? 'border-[var(--x-accent)] bg-[var(--x-accent)]/10'
                  : 'border-[var(--x-border)] hover:bg-[var(--x-hover)]'
              }`}
            >
              <div className="text-xs font-bold text-[var(--x-text)]">{e.label}</div>
              <div className="text-[11px] text-[var(--x-muted)]">{e.note}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Upcoming JRA Calendar Races */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
            <CalendarDays className="w-4 h-4 text-emerald-500" />
            <span>Upcoming JRA Races (Day 1 = Jan 1)</span>
          </div>
          <span className="text-[11px] text-[var(--x-muted)]">Energy {trainee.energy}/100</span>
        </div>

        <div className="space-y-2">
          {upcomingRaces.map(({ race, daysAway, suitability }) => (
            <div
              key={race.id}
              className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/40 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
                disabled={trainee.energy < 15}
                onClick={() =>
                  onRunRace({
                    charId: trainee.charId,
                    raceId: race.id,
                    encouragement,
                  })
                }
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  trainee.energy >= 15
                    ? 'bg-[var(--x-accent)] text-white hover:opacity-90'
                    : 'bg-[var(--x-surface)] text-[var(--x-muted)] border border-[var(--x-border)] cursor-not-allowed'
                }`}
              >
                {trainee.energy >= 15 ? 'Run Race Day' : 'Low Energy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
