import React from 'react';
import { CheckCircle2, Lock, Target, Trophy, Heart, Sparkles } from 'lucide-react';
import { resolveCanonicalRaceId } from '../../data/racesLorebook';
import { CHARACTER_OBJECTIVES_BY_ID } from '../../data/trainer/characterObjectives';
import { getAnyRaceById } from '../../data/trainer/internationalRaces';
import type { TraineeObjective, TraineeRecord } from '../../types/social';

interface ObjectivesPanelProps {
  trainee: TraineeRecord;
}

const SECTION_META: Array<{
  key: TraineeObjective['category'];
  label: string;
  icon: React.ReactNode;
}> = [
  { key: 'career', label: 'Career Goals', icon: <Trophy className="w-4 h-4 text-amber-500" /> },
  { key: 'personal', label: 'Personal Goals', icon: <Heart className="w-4 h-4 text-rose-500" /> },
  { key: 'hidden', label: 'Hidden Goals', icon: <Sparkles className="w-4 h-4 text-violet-500" /> },
  { key: 'legacy', label: 'Legacy Goals', icon: <Target className="w-4 h-4 text-sky-500" /> },
];

export const ObjectivesPanel: React.FC<ObjectivesPanelProps> = ({ trainee }) => {
  const bundle = CHARACTER_OBJECTIVES_BY_ID[trainee.charId];
  const objectives = trainee.objectives || [];

  return (
    <div className="space-y-4">
      {bundle && (bundle.keyRivalNames.length > 0 || bundle.potentialChallenges.length > 0) && (
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <p className="font-bold text-[var(--x-text)] mb-1">Key Rivalries</p>
            <p className="text-[var(--x-muted)]">
              {bundle.keyRivalNames.length > 0 ? bundle.keyRivalNames.join(', ') : 'None recorded yet'}
            </p>
          </div>
          <div>
            <p className="font-bold text-[var(--x-text)] mb-1">Coaching Focus</p>
            <p className="text-[var(--x-muted)]">
              {bundle.potentialChallenges[0] || 'Maintain steady conditioning and rest balance.'}
            </p>
          </div>
        </div>
      )}

      {SECTION_META.map((sec) => {
        const list = objectives.filter((o) => o.category === sec.key);
        if (list.length === 0) return null;
        return (
          <div key={sec.key} className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--x-muted)] flex items-center gap-1.5">
              {sec.icon} {sec.label}
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {list.map((obj) => {
                const isHiddenLocked = obj.category === 'hidden' && !obj.revealed && !obj.completed;
                const target = obj.progressTarget || 0;
                const current = Math.min(target, obj.progressCurrent || 0);
                const pct = target > 0 ? Math.round((current / target) * 100) : obj.completed ? 100 : 0;

                return (
                  <div
                    key={obj.id}
                    className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                      obj.completed
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-[var(--x-border)] bg-[var(--x-surface)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {obj.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : isHiddenLocked ? (
                          <Lock className="w-3.5 h-3.5 text-[var(--x-muted)] shrink-0" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                        )}
                        <span className="font-bold text-[var(--x-text)]">
                          {isHiddenLocked ? 'Hidden Milestone' : obj.title}
                        </span>
                        {!obj.completed && !isHiddenLocked && obj.isMandatory && (
                          <span className="rounded-full border border-amber-500/45 bg-amber-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-700 dark:text-amber-300">
                            Mandatory
                          </span>
                        )}
                      </div>
                      {obj.completed ? (
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                          Cleared{obj.completedDay ? ` · D${obj.completedDay}` : ''}
                        </span>
                      ) : target > 0 ? (
                        <span className="text-[11px] font-semibold text-[var(--x-muted)] tabular-nums shrink-0">
                          {current}/{target}
                        </span>
                      ) : null}
                    </div>

                    <p className="text-[var(--x-muted)] leading-relaxed">
                      {isHiddenLocked
                        ? obj.conditionSummary || 'Reveals through steady bond and career milestones.'
                        : obj.description}
                    </p>

                    {!isHiddenLocked && obj.historicalNote && (
                      <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 px-2.5 py-1.5 text-[10.5px] text-[var(--x-muted)] leading-relaxed">
                        <span className="font-bold text-amber-700 dark:text-amber-300">Historical Context: </span>
                        {obj.historicalNote}
                      </div>
                    )}

                    {!isHiddenLocked &&
                      (obj.targetRaceIds?.length || obj.targetRaceId) && (() => {
                        const raceIds = obj.targetRaceIds?.length
                          ? obj.targetRaceIds.map(resolveCanonicalRaceId)
                          : obj.targetRaceId
                            ? [resolveCanonicalRaceId(obj.targetRaceId)]
                            : [];
                        const doneSet = new Set(
                          (obj.completedRaceIds || []).map(resolveCanonicalRaceId)
                        );
                        return (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {raceIds.map((rId) => {
                              const race = getAnyRaceById(rId);
                              const isDone = obj.completed || doneSet.has(rId);
                              return (
                                <span
                                  key={rId}
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                    isDone
                                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                      : 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-muted)]'
                                  }`}
                                >
                                  {isDone ? '✓' : '○'} {race?.name || rId}
                                </span>
                              );
                            })}
                          </div>
                        );
                      })()}

                    {target > 0 && !isHiddenLocked && (
                      <div className="h-1.5 rounded-full bg-[var(--x-bg)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            obj.completed ? 'bg-emerald-500' : 'bg-sky-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}

                    {obj.completed && obj.rewardSummary && (
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 pt-0.5 tabular-nums">
                        Reward: {obj.rewardSummary}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
