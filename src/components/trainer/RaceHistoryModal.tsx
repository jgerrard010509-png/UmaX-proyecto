import React, { useMemo, useState } from 'react';
import { Award, ChevronDown, ChevronUp, Globe, Medal, Trophy, X } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  getRaceGradeBadgeClass,
  getRaceGradeLabel,
  type RaceGrade,
} from '../../data/racesLorebook';
import type { RaceHistoryRecord, TraineeRecord } from '../../types/social';
import { computeCareerRaceStats, isTraineeRetired } from '../../utils/trainerEngine';

interface RaceHistoryModalProps {
  trainee: TraineeRecord | null;
  onClose: () => void;
}

type HistoryFilter = 'all' | 'domestic' | 'international' | 'wins' | 'g1';

const FILTERS: Array<{ id: HistoryFilter; label: string }> = [
  { id: 'all', label: 'All Races' },
  { id: 'domestic', label: 'Domestic (JP)' },
  { id: 'international', label: 'International' },
  { id: 'wins', label: 'Wins' },
  { id: 'g1', label: 'G1 Only' },
];

export const RaceHistoryModal: React.FC<RaceHistoryModalProps> = ({ trainee, onClose }) => {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const stats = useMemo(
    () => (trainee ? computeCareerRaceStats(trainee) : null),
    [trainee]
  );

  const records = useMemo<RaceHistoryRecord[]>(() => {
    if (!trainee || !Array.isArray(trainee.raceHistory)) return [];
    return trainee.raceHistory.filter((r) => {
      if (filter === 'domestic') return !r.isInternational;
      if (filter === 'international') return r.isInternational;
      if (filter === 'wins') return r.finishPosition === 1;
      if (filter === 'g1') return r.grade === 'G1';
      return true;
    });
  }, [trainee, filter]);

  if (!trainee || !stats) return null;

  const char = getCharacterById(trainee.charId);
  const retired = isTraineeRetired(trainee);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${char?.name || trainee.charId} Career Race History`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-[var(--x-border)] bg-[var(--x-bg)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--x-border)] bg-[var(--x-surface)] px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
              <h2 className="text-base sm:text-lg font-black text-[var(--x-text)] truncate">
                {char?.name || trainee.charId} — Career Race History
              </h2>
              {retired && (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  Retired Archive
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--x-muted)]">
              Current base: <strong className="text-[var(--x-text)]">{trainee.currentLocationCountry || 'Japan'}</strong>
              {stats.bestGradeWon ? ` · Best win: ${stats.bestGradeWon}` : ''}
              {stats.personalRecords.countriesRaced.length > 0
                ? ` · Raced in: ${stats.personalRecords.countriesRaced.join(', ')}`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--x-border)] p-1.5 text-[var(--x-muted)] hover:text-[var(--x-text)] hover:bg-[var(--x-hover)]"
            aria-label="Close Race History"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Career Stats Summary Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 tabular-nums">
            <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase text-[var(--x-muted)]">Races</div>
              <div className="text-base font-black text-[var(--x-text)]">{stats.totalRaces}</div>
            </div>
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">Wins</div>
              <div className="text-base font-black text-amber-700 dark:text-amber-300">{stats.wins}</div>
            </div>
            <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase text-[var(--x-muted)]">2nd / 3rd</div>
              <div className="text-base font-black text-[var(--x-text)]">
                {stats.secondPlaces} / {stats.thirdPlaces}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase text-[var(--x-muted)]">Win %</div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                {stats.winRate}%
              </div>
            </div>
            <div className="rounded-xl border border-blue-500/35 bg-blue-500/10 p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase text-blue-700 dark:text-blue-300">G1 Wins</div>
              <div className="text-base font-black text-blue-700 dark:text-blue-300">{stats.g1Wins}</div>
            </div>
            <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300">Intl Wins</div>
              <div className="text-base font-black text-sky-700 dark:text-sky-300">
                {stats.internationalWins}
              </div>
            </div>
          </div>

          {/* Personal Records Strip */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2.5 py-1 text-[var(--x-text)]">
              <Medal className="w-3 h-3 text-emerald-500" />
              Podium: <strong>{stats.podiumRate}%</strong>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2.5 py-1 text-[var(--x-text)]">
              <Award className="w-3 h-3 text-amber-500" />
              Peak Score: <strong>{stats.personalRecords.highestScore || '—'}</strong>
            </span>
            {stats.personalRecords.shortestDistanceWon && (
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2.5 py-1 text-[var(--x-muted)]">
                Shortest Win: <strong className="text-[var(--x-text)]">{stats.personalRecords.shortestDistanceWon}</strong>
              </span>
            )}
            {stats.personalRecords.longestDistanceWon && (
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2.5 py-1 text-[var(--x-muted)]">
                Longest Win: <strong className="text-[var(--x-text)]">{stats.personalRecords.longestDistanceWon}</strong>
              </span>
            )}
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2.5 py-1 text-[var(--x-muted)]">
              4th+: <strong className="text-[var(--x-text)]">{stats.otherPlacements}</strong>
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                  filter === f.id
                    ? 'border-[var(--x-accent)] bg-[var(--x-accent)] text-white'
                    : 'border-[var(--x-border)] bg-[var(--x-surface)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Race Cards */}
          {records.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--x-border)] p-6 text-center space-y-1.5">
              <p className="text-sm font-bold text-[var(--x-text)]">No matching races recorded yet</p>
              <p className="text-xs text-[var(--x-muted)]">
                {filter === 'all'
                  ? 'Enter official domestic or international races on Race Day to build a permanent career record.'
                  : 'Try switching filters to view other completed races.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {records.map((rec) => {
                const isExpanded = expandedId === rec.id;
                const grade = rec.grade as RaceGrade;
                return (
                  <div
                    key={rec.id}
                    className={`rounded-xl border p-3.5 space-y-2 transition ${
                      rec.finishPosition === 1
                        ? 'border-amber-500/45 bg-amber-500/5'
                        : 'border-[var(--x-border)] bg-[var(--x-surface)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-black border ${getRaceGradeBadgeClass(grade)}`}
                          >
                            {rec.gradeLabel || getRaceGradeLabel(grade, rec.country)}
                          </span>
                          <span className="text-sm font-bold text-[var(--x-text)]">{rec.raceName}</span>
                          {rec.isInternational && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                              <Globe className="w-2.5 h-2.5" />
                              {rec.country}
                            </span>
                          )}
                          {rec.milestoneTag && (
                            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                              {rec.milestoneTag}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--x-muted)] tabular-nums">
                          {rec.year}/{String(rec.month).padStart(2, '0')}/{String(rec.day).padStart(2, '0')} (Day {rec.dayNumber}) ·{' '}
                          {rec.racetrack} ({rec.country}) · {rec.surface} {rec.distance}
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <div
                          className={`text-base font-black ${
                            rec.finishPosition === 1
                              ? 'text-amber-600 dark:text-amber-400'
                              : rec.finishPosition <= 3
                                ? 'text-sky-600 dark:text-sky-400'
                                : 'text-[var(--x-text)]'
                          }`}
                        >
                          #{rec.finishPosition}
                          <span className="text-xs font-semibold text-[var(--x-muted)]">/{rec.fieldSize}</span>
                        </div>
                        <div className="text-[10px] font-semibold text-[var(--x-muted)]">
                          Score {rec.score}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--x-muted)]">
                      <span>
                        Rewards: <strong className="text-[var(--x-text)]">+{rec.rewards.skillPointsGain} SP</strong> · +{rec.rewards.bondDelta.toFixed(1)} Bond · +{rec.rewards.reputationDelta.toFixed(1)} Rep
                      </span>
                      {rec.rewards.purseDisplay && <span>· {rec.rewards.purseDisplay}</span>}
                    </div>

                    {rec.notableRivals.length > 0 && (
                      <div className="text-[11px] text-[var(--x-muted)]">
                        Rivals: <span className="text-[var(--x-text)]">{rec.notableRivals.join(', ')}</span>
                      </div>
                    )}

                    {rec.triggeredSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {rec.triggeredSkills.map((sk) => (
                          <span
                            key={sk}
                            className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}

                    {rec.scoreBreakdown && rec.scoreBreakdown.length > 0 && (
                      <div className="pt-1 border-t border-[var(--x-border)]">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--x-accent)] hover:underline"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" /> Hide Score Breakdown
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" /> Show Score Breakdown
                            </>
                          )}
                        </button>
                        {isExpanded && (
                          <div className="mt-2 flex flex-wrap gap-1.5 tabular-nums">
                            {rec.scoreBreakdown.map((item) => (
                              <span
                                key={item.label}
                                className="rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--x-text)]"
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
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
