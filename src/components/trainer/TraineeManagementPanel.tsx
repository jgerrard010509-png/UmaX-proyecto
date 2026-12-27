import React, { useState } from 'react';
import { Activity, BatteryCharging, HeartPulse, Sparkles, Stethoscope, Zap } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import { SKILLS_CATALOG, canLearnSkill } from '../../data/trainer/skillsCatalog';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import type { TraineeRecord, TrainingStatKey } from '../../types/social';
import {
  MOOD_LABELS,
  STAT_LABELS,
  calculateTrainingFailureRate,
} from '../../utils/trainerEngine';

interface TraineeManagementPanelProps {
  trainee: TraineeRecord;
  mode: 'training' | 'infirmary';
  onTrain: (charId: string, stat: TrainingStatKey) => void;
  onRest: (charId: string) => void;
  onInfirmary: (charId: string) => void;
  onLearnSkill: (charId: string, skillId: string) => void;
}

const STATS: TrainingStatKey[] = ['speed', 'stamina', 'power', 'guts', 'wit'];

const STAT_BAR_COLORS: Record<TrainingStatKey, string> = {
  speed: 'bg-sky-500',
  stamina: 'bg-rose-500',
  power: 'bg-amber-500',
  guts: 'bg-orange-500',
  wit: 'bg-emerald-500',
};

export const TraineeManagementPanel: React.FC<TraineeManagementPanelProps> = ({
  trainee,
  mode,
  onTrain,
  onRest,
  onInfirmary,
  onLearnSkill,
}) => {
  const [showSkills, setShowSkills] = useState(false);
  const char = getCharacterById(trainee.charId);
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];
  const hasConditions = trainee.activeConditions.length > 0;

  return (
    <div className="space-y-4">
      {/* Header Status Card */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[var(--x-text)]">
              {char?.name || trainee.charId}
            </h3>
            <p className="text-xs text-[var(--x-muted)]">
              Mood: <strong className="text-[var(--x-text)]">{MOOD_LABELS[trainee.mood]}</strong> ·
              Skill Pts: <strong className="text-[var(--x-text)]">{trainee.skillPoints} SP</strong> ·
              Record: <strong className="text-[var(--x-text)]">{trainee.totalWins}W / {trainee.totalRaces}R</strong>
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-[var(--x-text)]">
              Energy {trainee.energy}/{trainee.maxEnergy}
            </div>
            <div className="w-32 h-2.5 rounded-full bg-[var(--x-bg)] border border-[var(--x-border)] overflow-hidden mt-1">
              <div
                className={`h-full transition-all ${
                  trainee.energy >= 55
                    ? 'bg-emerald-500'
                    : trainee.energy >= 30
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, trainee.energy))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Active Conditions Banner */}
        {hasConditions && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
              <HeartPulse className="w-4 h-4" />
              <span>Active Conditions ({trainee.activeConditions.length})</span>
            </div>
            {trainee.activeConditions.map((c) => (
              <div key={c.id} className="text-xs text-[var(--x-text)]">
                <strong>{c.name}</strong> — {c.effectSummary}
              </div>
            ))}
          </div>
        )}

        {/* 5 Core Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STATS.map((stat) => {
            const val = trainee.stats[stat];
            const bonus = profile?.growthBonus[stat] || 0;
            const pct = Math.min(100, Math.round((val / 600) * 100));
            return (
              <div
                key={stat}
                className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 p-2.5"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--x-muted)]">
                  <span>{STAT_LABELS[stat]}</span>
                  {bonus > 0 && (
                    <span className="text-emerald-600 dark:text-emerald-400">+{bonus}%</span>
                  )}
                </div>
                <div className="text-lg font-black text-[var(--x-text)] mt-0.5">{val}</div>
                <div className="h-1.5 rounded-full bg-[var(--x-surface)] overflow-hidden mt-1">
                  <div className={`h-full ${STAT_BAR_COLORS[stat]}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mode Switch: Training vs Infirmary */}
      {mode === 'infirmary' ? (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--x-text)]">
            <Stethoscope className="w-4 h-4 text-rose-500" />
            <span>Tracen Infirmary & Recovery Care</span>
          </div>
          <p className="text-xs text-[var(--x-muted)] leading-relaxed">
            Overworking at low energy risks Practice Poor, Migraine, Night Owl, Slacker, Slow
            Metabolism, or Minor Strain. Visit the Infirmary for treatment (+22 Energy and condition
            recovery) or take a Rest Day to clear fatigue.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => onInfirmary(trainee.charId)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-500"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{hasConditions ? 'Treat Conditions in Infirmary' : 'Preventive Checkup (+22 Energy)'}</span>
            </button>
            <button
              type="button"
              onClick={() => onRest(trainee.charId)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--x-border)] px-4 py-2.5 text-xs font-bold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
            >
              <BatteryCharging className="w-4 h-4" />
              <span>Take Rest Day</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--x-text)]">
              <Activity className="w-4 h-4 text-[var(--x-accent)]" />
              <span>Training Menu</span>
            </div>
            <span className="text-[11px] text-[var(--x-muted)]">
              Streak: {trainee.consecutiveTrainings} sessions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {STATS.map((stat) => {
              const failRate = calculateTrainingFailureRate(
                trainee.energy,
                trainee.activeConditions,
                stat
              );
              const bonus = profile?.growthBonus[stat] || 0;
              return (
                <button
                  key={stat}
                  type="button"
                  onClick={() => onTrain(trainee.charId, stat)}
                  className="text-left rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 p-3 hover:border-[var(--x-accent)] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[var(--x-text)]">
                      Train {STAT_LABELS[stat]}
                    </span>
                    {bonus > 0 && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        +{bonus}%
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--x-muted)] mt-1">
                    <span>{stat === 'wit' ? '+8 Energy' : '-20 Energy'}</span>
                    <span
                      className={
                        failRate >= 35
                          ? 'font-bold text-rose-600 dark:text-rose-400'
                          : failRate >= 12
                            ? 'font-semibold text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }
                    >
                      Fail {failRate}%
                    </span>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onRest(trainee.charId)}
              className="text-left rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 hover:bg-emerald-500/20 transition"
            >
              <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                <BatteryCharging className="w-4 h-4" />
                <span>Rest Day</span>
              </div>
              <div className="text-[11px] text-[var(--x-muted)] mt-1">
                Restore Energy & reset fatigue
              </div>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowSkills((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--x-border)] px-3 py-1.5 text-xs font-semibold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {showSkills ? 'Hide Skills' : `Skills Catalog (${trainee.learnedSkillIds.length} learned)`}
              </span>
            </button>
            {hasConditions && (
              <button
                type="button"
                onClick={() => onInfirmary(trainee.charId)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Quick Infirmary Visit</span>
              </button>
            )}
          </div>

          {showSkills && (
            <div className="space-y-2 pt-2 border-t border-[var(--x-border)]">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--x-text)]">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Available Skills
                </span>
                <span>{trainee.skillPoints} SP available</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SKILLS_CATALOG.map((skill) => {
                  const learned = trainee.learnedSkillIds.includes(skill.id);
                  const check = canLearnSkill(
                    skill,
                    trainee.stats,
                    trainee.aptitudes,
                    trainee.skillPoints,
                    trainee.learnedSkillIds
                  );
                  return (
                    <div
                      key={skill.id}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                        learned
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-[var(--x-border)] bg-[var(--x-bg)]/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--x-text)]">{skill.name}</span>
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            {learned ? 'Learned' : `${skill.cost} SP`}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--x-muted)] mt-0.5">{skill.effectSummary}</p>
                      </div>
                      {!learned && (
                        <button
                          type="button"
                          disabled={!check.ok}
                          onClick={() => onLearnSkill(trainee.charId, skill.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            check.ok
                              ? 'bg-[var(--x-accent)] text-white hover:opacity-90'
                              : 'bg-[var(--x-surface)] text-[var(--x-muted)] border border-[var(--x-border)] cursor-not-allowed'
                          }`}
                        >
                          {check.ok ? 'Learn Skill' : check.reason}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent History Log */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--x-muted)]">
          Recent Training & Care Log
        </h4>
        {trainee.history.length === 0 ? (
          <p className="text-xs text-[var(--x-muted)]">No sessions recorded yet.</p>
        ) : (
          <div className="space-y-1.5">
            {trainee.history.slice(0, 8).map((h) => (
              <div
                key={h.id}
                className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/40 px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-[var(--x-text)]">
                  <span>{h.title}</span>
                  <span className="text-[10px] text-[var(--x-muted)]">Day {h.dayNumber}</span>
                </div>
                <p className="text-[11px] text-[var(--x-muted)] mt-0.5">{h.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
