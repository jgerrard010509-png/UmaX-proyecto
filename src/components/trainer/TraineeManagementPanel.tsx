import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Flag,
  HeartPulse,
  History,
  Sparkles,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  EVOLVED_SKILLS_CATALOG,
  SKILLS_CATALOG,
  canEvolveSkill,
  canLearnSkill,
} from '../../data/trainer/skillsCatalog';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import type {
  DailyActionState,
  ScenarioId,
  TraineeRecord,
  TrainingStatKey,
} from '../../types/social';
import type { RelationshipDimensionKey } from '../../data/relationships/relationshipDimensions';
import {
  MOOD_LABELS,
  NEGATIVE_SKILL_REMOVE_SP_COST,
  NORMAL_STAT_CAP,
  SCENARIO_LABELS,
  STAT_LABELS,
  calculateTrainingFailureRate,
  canTrainStatWhileInjured,
  canVisitInfirmary,
  getEffectiveFacilityLevel,
  getSummerCampStatus,
  getTraineeEffectiveStats,
  getTraineeInjuryStatus,
  getTraineeNegativeSkills,
  getTraineeStatCapBreakdown,
  getTraineeStatModifiers,
  isNegativeRaceCondition,
  isTraineeRetired,
  type MandatoryRaceDueInfo,
} from '../../utils/trainerEngine';
import { TraineeSpriteStage } from './TraineeSpriteStage';
import { ObjectivesPanel } from './ObjectivesPanel';
import { RomanticRoutePanel } from './RomanticRoutePanel';

interface TraineeManagementPanelProps {
  trainee: TraineeRecord;
  bond?: number;
  dimensions?: Partial<Record<RelationshipDimensionKey, number>>;
  dayNumber: number;
  epochDateKey?: string;
  dailyActions?: DailyActionState;
  mandatoryDueToday?: MandatoryRaceDueInfo[];
  mode: 'training' | 'infirmary';
  onTrain: (charId: string, stat: TrainingStatKey) => void;
  onRest: (charId: string) => void;
  onInfirmary: (charId: string) => void;
  onReassessInjury?: (charId: string) => void;
  onLearnSkill: (charId: string, skillId: string) => void;
  onEvolveSkill?: (charId: string, evolvedSkillId: string) => void;
  onRemoveNegativeSkill?: (charId: string, conditionId: string) => void;
  onRetireTrainee?: (charId: string, reason?: string) => void;
  onCompleteScenario?: (charId: string, scenarioId: ScenarioId) => void;
  onAdvanceRomanticScene?: (charId: string, sceneId: string, choiceId: string) => void;
  onOpenRaceHistory?: () => void;
  onGoToRaceDay?: () => void;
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
  bond = 0,
  dimensions,
  dayNumber,
  epochDateKey,
  dailyActions,
  mandatoryDueToday = [],
  mode,
  onTrain,
  onRest,
  onInfirmary,
  onReassessInjury,
  onLearnSkill,
  onEvolveSkill,
  onRemoveNegativeSkill,
  onRetireTrainee,
  onCompleteScenario,
  onAdvanceRomanticScene,
  onOpenRaceHistory,
  onGoToRaceDay,
}) => {
  const [showSkills, setShowSkills] = useState(false);
  const [skillTab, setSkillTab] = useState<'standard' | 'evolved' | 'negative'>('standard');
  const [confirmRemoveNegId, setConfirmRemoveNegId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'care' | 'objectives' | 'story'>('care');
  const [confirmRetire, setConfirmRetire] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioId>(trainee.scenarioId || 'ura-finals');

  const char = getCharacterById(trainee.charId);
  const profile = TRAINEE_PROFILE_BY_ID[trainee.charId];
  const hasConditions = trainee.activeConditions.length > 0;
  const negativeSkills = getTraineeNegativeSkills(trainee);
  const medicalConditions = trainee.activeConditions.filter((c) => !isNegativeRaceCondition(c));
  const statModifiers = getTraineeStatModifiers(trainee);
  const effectiveStats = getTraineeEffectiveStats(trainee);
  const tempEffects = trainee.tempEffects || [];
  const evolvedIds = trainee.evolvedSkillIds || [];
  const retired = isTraineeRetired(trainee);
  const injuryStatus = getTraineeInjuryStatus(trainee);
  const assessment = injuryStatus.assessment;
  const infirmaryEligibility = canVisitInfirmary(trainee);
  const blockingMandatory = mandatoryDueToday.filter((d) => d.eligibility.code !== 'injured');
  const hasMandatoryDue = blockingMandatory.length > 0;
  const hasNonDebutMandatoryForTraining = blockingMandatory.some(
    (d) => d.race.grade !== 'Debut' && !d.objectiveId.startsWith('debut-gate-')
  );

  const baseTrainingLocked = Boolean(
    retired ||
      hasNonDebutMandatoryForTraining ||
      (dailyActions &&
        (dailyActions.trainingCount >= dailyActions.maxTrainingsPerDay ||
          dailyActions.turnsUsed >= dailyActions.maxTurnsPerDay))
  );
  const infirmaryLocked = Boolean(
    !infirmaryEligibility.ok ||
      (dailyActions &&
        (dailyActions.infirmaryCount >= dailyActions.maxInfirmaryPerDay ||
          dailyActions.turnsUsed >= dailyActions.maxTurnsPerDay))
  );

  return (
    <div className="space-y-4">
      {/* Compact Chibi/Portrait Stage with Energy-Band Dialogue & Harmless Ambient Tap */}
      <TraineeSpriteStage trainee={trainee} dayNumber={dayNumber} />

      {/* Header Status Card */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[var(--x-text)]">
              {char?.name || trainee.charId}
            </h3>
            <p className="text-xs text-[var(--x-muted)] tabular-nums">
              Mood: <strong className="text-[var(--x-text)]">{MOOD_LABELS[trainee.mood]}</strong> ·
              Skill Pts: <strong className="text-[var(--x-text)]">{trainee.skillPoints} SP</strong> ·
              Record:{' '}
              <strong className="text-[var(--x-text)]">
                {trainee.totalWins}W / {trainee.totalRaces}R
              </strong>
              {trainee.overseasTrip?.active ? ` · In ${trainee.overseasTrip.country}` : ''}
            </p>
            {onOpenRaceHistory && (
              <button
                type="button"
                onClick={onOpenRaceHistory}
                className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
              >
                <History className="w-3 h-3" />
                <span>Career Race History ({trainee.raceHistory?.length || 0})</span>
              </button>
            )}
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

        {/* Academy Medical Assessment Panel (Active Race Injury) */}
        {injuryStatus.hasInjury && (
          <div
            data-testid="medical-assessment-card"
            className="rounded-xl border border-rose-500/45 bg-rose-500/10 p-3.5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-rose-700 dark:text-rose-200">
                <Stethoscope className="w-4 h-4 shrink-0" />
                <span>
                  Academy Medical Assessment — {injuryStatus.diagnosis || 'Active Injury'}
                </span>
              </div>
              <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-rose-700 dark:text-rose-200">
                {injuryStatus.severity?.replace(/-/g, ' ') || 'Medical Hold'}
              </span>
            </div>

            {assessment ? (
              <div className="space-y-1.5 text-[11.5px] text-[var(--x-text)] leading-relaxed">
                <p>
                  {assessment.explanation}
                  {assessment.raceName ? ` (Race: ${assessment.raceName})` : ''}
                </p>
                <p className="text-[var(--x-muted)]">
                  <strong className="text-[var(--x-text)]">Treatment:</strong>{' '}
                  {assessment.recommendedTreatment}
                </p>
                <p className="text-[var(--x-muted)]">
                  <strong className="text-[var(--x-text)]">Training Rule:</strong>{' '}
                  {assessment.trainingGuidance}
                </p>
                {!assessment.isCareerEnding && assessment.estimatedRecoveryDays > 0 && (
                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold tabular-nums text-[var(--x-muted)]">
                      <span>
                        Recovery Progress: {assessment.recoveryProgressDays}/{assessment.estimatedRecoveryDays}d
                      </span>
                      <span>{assessment.recoveryDaysRemaining}d remaining</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--x-bg)] border border-rose-500/30 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((assessment.recoveryProgressDays / Math.max(1, assessment.estimatedRecoveryDays)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
                {assessment.reassessmentNote && (
                  <div className="rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-800 dark:text-sky-200">
                    {assessment.reassessmentNote}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--x-text)]">
                Racing is locked while recovering ({injuryStatus.recoveryDaysRemaining}d estimated). Visit the Infirmary or take Rest Days.
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-0.5">
              {infirmaryEligibility.ok && (
                <button
                  type="button"
                  disabled={infirmaryLocked}
                  onClick={() => onInfirmary(trainee.charId)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-500 disabled:opacity-45"
                >
                  <Stethoscope className="w-3 h-3" />
                  <span>Treat at Infirmary</span>
                </button>
              )}
              {onReassessInjury && assessment && (
                <button
                  type="button"
                  onClick={() => onReassessInjury(trainee.charId)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/45 bg-[var(--x-bg)] px-3 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-200 hover:bg-rose-500/10"
                >
                  <Activity className="w-3 h-3" />
                  <span>Reassess Condition</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Conditions Banner */}
        {hasConditions && (
          <div className="space-y-2">
            {medicalConditions.length > 0 && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                  <HeartPulse className="w-4 h-4" />
                  <span>Active Medical Conditions ({medicalConditions.length})</span>
                </div>
                {medicalConditions.map((c) => (
                  <div key={`${c.id}-${c.name}`} className="text-xs text-[var(--x-text)] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>{c.name}</strong> — {c.effectSummary}
                      {c.isCareerEnding ? ' (Non-fatal retirement)' : c.blocksRacing ? ' (Racing Hold)' : ''}
                    </span>
                    {c.treatmentVisitsRequired ? (
                      <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 tabular-nums">
                        Care {c.treatmentVisitsCompleted || 0}/{c.treatmentVisitsRequired}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            {negativeSkills.length > 0 && (
              <div className="rounded-xl border border-purple-500/45 bg-purple-500/10 p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Negative Race Skills ({negativeSkills.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailTab('care');
                      setShowSkills(true);
                      setSkillTab('negative');
                    }}
                    className="rounded-lg border border-purple-500/45 bg-purple-600/15 px-2.5 py-0.5 text-[10.5px] font-bold text-purple-700 dark:text-purple-200 hover:bg-purple-600/25"
                  >
                    Manage / Remove (-50 SP)
                  </button>
                </div>
                {negativeSkills.map((c) => (
                  <div key={`${c.id}-${c.name}`} className="text-xs text-[var(--x-text)] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="text-purple-700 dark:text-purple-300">{c.name}</strong> — {c.effectSummary}
                    </span>
                    {c.affectedStat && (
                      <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300 tabular-nums">
                        -{c.statPenalty || 40} {STAT_LABELS[c.affectedStat]}
                      </span>
                    )}
                  </div>
                ))}
                <p className="text-[10.5px] text-purple-700/90 dark:text-purple-300/90">
                  Recoverable via Infirmary, Special Recreation (Shrine / Crane Big Win / Lottery), or 50 SP removal in Skills. Base stats remain intact underneath.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Career Status Banner for Retired / Completed Trainees */}
        {retired && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 space-y-1">
            <p className="font-bold">
              {trainee.careerStatus === 'retired-injury'
                ? 'Retired (Non-Fatal Medical Injury)'
                : trainee.careerStatus === 'completed-ura' || trainee.careerStatus === 'completed-scenario'
                  ? `Scenario Complete: ${SCENARIO_LABELS[trainee.scenarioId || 'ura-finals']}`
                  : 'Retired from Active Racing'}
            </p>
            <p className="text-[11px] opacity-90">
              {trainee.retirementReason ||
                'Active training and racing are concluded. Full history, DMs, objectives, and post-career story chapters remain available.'}
            </p>
          </div>
        )}

        {/* Active Shrine / Temporary Career Effects */}
        {tempEffects.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tempEffects.map((eff) => (
              <div
                key={eff.id}
                className={`rounded-xl border px-3 py-1.5 text-[11px] ${
                  eff.kind === 'buff'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                <span className="font-bold">{eff.label}</span> ({eff.daysRemaining}d left) —{' '}
                {eff.description}
              </div>
            ))}
          </div>
        )}

        {/* 5 Core Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 tabular-nums">
          {STATS.map((stat) => {
            const baseVal = trainee.stats[stat];
            const effVal = effectiveStats[stat];
            const capInfo = getTraineeStatCapBreakdown(trainee, stat);
            const statCap = capInfo.effectiveCap;
            const isOvercapped = effVal > NORMAL_STAT_CAP || baseVal > NORMAL_STAT_CAP;
            const penalty = statModifiers.penalties[stat];
            const penaltyReasons = statModifiers.reasonsByStat[stat];
            const bonus = profile?.growthBonus[stat] || 0;
            const pct = Math.min(100, Math.round((effVal / Math.max(1, statCap)) * 100));
            return (
              <div
                key={stat}
                title={
                  [
                    ...(penalty > 0 ? penaltyReasons : []),
                    ...(capInfo.overcapBonus > 0 ? [`Limit Break Cap ${statCap}: ${capInfo.sources.join(', ')}`] : [`Training Cap: ${statCap}`]),
                  ].join(' · ') || undefined
                }
                className={`rounded-xl border p-2.5 ${
                  penalty > 0
                    ? 'border-purple-500/45 bg-purple-500/10'
                    : isOvercapped
                      ? 'border-amber-500/45 bg-amber-500/10'
                      : 'border-[var(--x-border)] bg-[var(--x-bg)]/50'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--x-muted)]">
                  <span>{STAT_LABELS[stat]}</span>
                  {bonus > 0 && (
                    <span className="text-emerald-600 dark:text-emerald-400">+{bonus}%</span>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-1 mt-0.5">
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-lg font-black ${
                        penalty > 0
                          ? 'text-purple-700 dark:text-purple-300'
                          : isOvercapped
                            ? 'text-amber-600 dark:text-amber-300'
                            : 'text-[var(--x-text)]'
                      }`}
                    >
                      {effVal}
                    </span>
                    {penalty > 0 && (
                      <span className="text-[10.5px] font-bold text-purple-600 dark:text-purple-300">
                        (-{penalty})
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-[var(--x-muted)]">
                    /{statCap}
                  </span>
                </div>
                {penalty > 0 && (
                  <div className="text-[10px] text-[var(--x-muted)]">
                    Base {baseVal}
                  </div>
                )}
                {isOvercapped && penalty === 0 && (
                  <div className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                    Overcap {NORMAL_STAT_CAP}+
                  </div>
                )}
                <div className="h-1.5 rounded-full bg-[var(--x-surface)] overflow-hidden mt-1">
                  <div
                    className={`h-full ${
                      penalty > 0
                        ? 'bg-purple-500'
                        : isOvercapped
                          ? 'bg-amber-500'
                          : STAT_BAR_COLORS[stat]
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sub-view Switch: Care & Training vs Objectives vs Story Route */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--x-border)] pb-2">
        {(
          [
            ['care', mode === 'infirmary' ? 'Infirmary & Care' : 'Training & Skills'],
            ['objectives', 'Objectives'],
            ['story', 'Story Route'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setDetailTab(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              detailTab === id
                ? 'bg-[var(--x-accent)] text-white'
                : 'border border-[var(--x-border)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {detailTab === 'objectives' ? (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4">
          <ObjectivesPanel trainee={trainee} />
        </div>
      ) : detailTab === 'story' ? (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4">
          <RomanticRoutePanel
            trainee={trainee}
            bond={bond}
            dimensions={dimensions}
            onAdvanceScene={(sceneId, choiceId) =>
              onAdvanceRomanticScene?.(trainee.charId, sceneId, choiceId)
            }
          />
        </div>
      ) : mode === 'infirmary' ? (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--x-text)]">
              <Stethoscope className="w-4 h-4 text-rose-500" />
              <span>Tracen Infirmary & Recovery Care</span>
            </div>
            {dailyActions && (
              <span className="text-[11px] font-semibold text-[var(--x-muted)] tabular-nums">
                Visits today: {dailyActions.infirmaryCount}/{dailyActions.maxInfirmaryPerDay}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--x-muted)] leading-relaxed">
            The Infirmary treats active medical conditions and injuries only. Plain fatigue from normal
            practice recovers via Rest Day or an Outing — not an Infirmary visit.
          </p>
          {!infirmaryEligibility.ok && (
            <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-3 py-2 text-xs text-[var(--x-muted)]">
              {infirmaryEligibility.reason}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              disabled={infirmaryLocked}
              onClick={() => onInfirmary(trainee.charId)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Stethoscope className="w-4 h-4" />
              <span>
                {!infirmaryEligibility.ok
                  ? 'No Active Condition'
                  : dailyActions && dailyActions.infirmaryCount >= dailyActions.maxInfirmaryPerDay
                    ? 'Daily Infirmary Limit Reached'
                    : 'Treat Active Condition'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onRest(trainee.charId)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold ${
                hasMandatoryDue
                  ? 'border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  : 'border-[var(--x-border)] text-[var(--x-text)] hover:bg-[var(--x-hover)]'
              }`}
            >
              <BatteryCharging className="w-4 h-4" />
              <span>
                {hasMandatoryDue
                  ? `Rest Locked (Mandatory Race Today)`
                  : `Rest Day → Day ${dayNumber + 1}`}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          {(() => {
            const summerCamp = getSummerCampStatus(dayNumber, epochDateKey);
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--x-text)]">
                    <Activity className="w-4 h-4 text-[var(--x-accent)]" />
                    <span>Training Menu</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[var(--x-muted)]">
                    {dailyActions && (
                      <span>
                        Today: <strong className="text-[var(--x-text)]">{dailyActions.trainingCount}/{dailyActions.maxTrainingsPerDay}</strong> sessions
                      </span>
                    )}
                    <span>Streak: {trainee.consecutiveTrainings}</span>
                  </div>
                </div>

                {summerCamp.active && (
                  <div className="rounded-xl border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      {summerCamp.label}
                    </span>
                    <span className="text-[11px] opacity-90">
                      Saved normal levels are preserved and restored after August.
                    </span>
                  </div>
                )}
              </>
            );
          })()}

          {hasMandatoryDue && (
            <div className="rounded-xl border border-amber-500/45 bg-amber-500/10 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-200 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                  {hasNonDebutMandatoryForTraining
                    ? `Mandatory race today (${mandatoryDueToday[0].charName}: ${mandatoryDueToday[0].race.name}). Complete it on Race Day before training or advancing!`
                    : `Mandatory Debut today (${mandatoryDueToday[0].charName}: ${mandatoryDueToday[0].race.name}). Train & enjoy an outing first if desired, then complete the Debut before resting or advancing!`}
                </span>
              </div>
              {onGoToRaceDay && (
                <button
                  type="button"
                  onClick={onGoToRaceDay}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-500"
                >
                  <Flag className="w-3 h-3" />
                  <span>Go to Race Day</span>
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {STATS.map((stat) => {
              const statRule = canTrainStatWhileInjured(trainee, stat);
              const facInfo = getEffectiveFacilityLevel(trainee, stat, dayNumber, epochDateKey);
              const facBonusPct = Math.round((facInfo.gainMultiplier - 1) * 100);
              const failRate = calculateTrainingFailureRate(
                trainee.energy,
                trainee.activeConditions,
                stat,
                tempEffects,
                trainee.activeInjuryAssessment ?? null
              );
              const statDisabled = Boolean(
                baseTrainingLocked ||
                  !statRule.ok ||
                  (trainee.energy <= 0 && stat !== 'wit')
              );
              const bonus = profile?.growthBonus[stat] || 0;
              const baseCost =
                stat === 'wit' ? 6 : stat === 'stamina' ? -23 : stat === 'guts' ? -25 : -24;
              const effectiveEnergyCost =
                stat === 'wit' ? baseCost : baseCost - statRule.extraEnergyCost;
              return (
                <button
                  key={stat}
                  type="button"
                  disabled={statDisabled}
                  onClick={() => onTrain(trainee.charId, stat)}
                  className={`text-left rounded-xl border p-3 transition disabled:opacity-50 disabled:cursor-not-allowed ${
                    injuryStatus.hasInjury && stat === 'wit' && statRule.ok
                      ? 'border-emerald-500/50 bg-emerald-500/10 hover:border-emerald-400'
                      : !statRule.ok
                        ? 'border-rose-500/35 bg-rose-500/5'
                        : facInfo.isSummerCampBoosted
                          ? 'border-amber-500/45 bg-amber-500/5 hover:border-amber-400'
                          : 'border-[var(--x-border)] bg-[var(--x-bg)]/50 hover:border-[var(--x-accent)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold text-[var(--x-text)]">
                      Train {STAT_LABELS[stat]}
                    </span>
                    {injuryStatus.hasInjury && stat === 'wit' && statRule.ok ? (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Safe Study
                      </span>
                    ) : !statRule.ok ? (
                      <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                        Medical Hold
                      </span>
                    ) : (
                      <span
                        className={`text-[10.5px] font-bold tabular-nums ${
                          facInfo.isSummerCampBoosted
                            ? 'text-amber-600 dark:text-amber-300'
                            : 'text-sky-600 dark:text-sky-400'
                        }`}
                      >
                        {facInfo.isSummerCampBoosted
                          ? `Lv. 5 Camp (Saved Lv.${facInfo.savedLevel})`
                          : `Facility Lv. ${facInfo.effectiveLevel}`}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-[var(--x-muted)] mt-1 tabular-nums">
                    <span>
                      {facBonusPct > 0 ? `+${facBonusPct}% Facility` : 'Base Facility'}
                      {bonus > 0 ? ` · +${bonus}% Growth` : ''}
                    </span>
                    <span>
                      {facInfo.isMax
                        ? 'MAX'
                        : `Next Lv: ${facInfo.xpInLevel}/${facInfo.xpForNextLevel}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--x-muted)] mt-1 tabular-nums">
                    <span>
                      {effectiveEnergyCost >= 0 ? `+${effectiveEnergyCost}` : effectiveEnergyCost} Energy
                      {statRule.extraEnergyCost > 0 ? ` (inj +${statRule.extraEnergyCost})` : ''}
                    </span>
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
                  {statRule.warning && (
                    <div className="mt-1 text-[10px] text-amber-700 dark:text-amber-300 leading-snug">
                      {stat === 'wit' ? 'Safe while recovering' : `+${statRule.failurePenalty}% injury fail risk`}
                    </div>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onRest(trainee.charId)}
              className={`text-left rounded-xl border p-3 transition ${
                hasMandatoryDue
                  ? 'border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/15'
                  : 'border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20'
              }`}
            >
              <div
                className={`flex items-center gap-1.5 text-sm font-bold ${
                  hasMandatoryDue
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                <BatteryCharging className="w-4 h-4" />
                <span>
                  {hasMandatoryDue
                    ? 'Rest Locked (Mandatory Race Today)'
                    : `Rest Day → Day ${dayNumber + 1}`}
                </span>
              </div>
              <div className="text-[11px] text-[var(--x-muted)] mt-1">
                {hasMandatoryDue
                  ? 'Complete today’s mandatory objective race on Race Day first (click for details).'
                  : injuryStatus.hasInjury
                    ? 'Recover +30–70 Energy, advance injury healing by 1 day & reset daily turns'
                    : 'Recover +30–70 Energy (capped at 100), reset 3 daily turns & advance day'}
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
                {showSkills
                  ? 'Hide Skills'
                  : `Skills (${trainee.learnedSkillIds.length} learned · ${evolvedIds.length} evolved${negativeSkills.length > 0 ? ` · ${negativeSkills.length} negative` : ''})`}
              </span>
            </button>
            {hasConditions && (
              <button
                type="button"
                disabled={infirmaryLocked}
                onClick={() => onInfirmary(trainee.charId)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Quick Infirmary Visit</span>
              </button>
            )}
          </div>

          {showSkills && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--x-border)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--x-text)]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSkillTab('standard')}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                      skillTab === 'standard'
                        ? 'bg-[var(--x-accent)] text-white border-[var(--x-accent)]'
                        : 'border-[var(--x-border)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
                    }`}
                  >
                    Standard ({SKILLS_CATALOG.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkillTab('evolved')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                      skillTab === 'evolved'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'border-[var(--x-border)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Evolved ({EVOLVED_SKILLS_CATALOG.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkillTab('negative')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                      skillTab === 'negative'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : negativeSkills.length > 0
                          ? 'border-purple-500/50 bg-purple-500/10 text-purple-700 dark:text-purple-300'
                          : 'border-[var(--x-border)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
                    }`}
                  >
                    Negative ({negativeSkills.length})
                  </button>
                </div>
                <span className="tabular-nums">{trainee.skillPoints} SP available</span>
              </div>

              {skillTab === 'standard' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SKILLS_CATALOG.map((skill) => {
                    const learned = trainee.learnedSkillIds.includes(skill.id);
                    const check = canLearnSkill(
                      skill,
                      effectiveStats,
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
                            <span className="text-xs font-bold text-[var(--x-text)]">
                              {skill.name}
                            </span>
                            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                              {learned ? 'Learned' : `${skill.cost} SP`}
                            </span>
                          </div>
                          {skill.jpHint && (
                            <div className="text-[10px] text-[var(--x-muted)]">{skill.jpHint}</div>
                          )}
                          <p className="text-[11px] text-[var(--x-muted)] mt-0.5">
                            {skill.effectSummary}
                          </p>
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
              ) : skillTab === 'evolved' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EVOLVED_SKILLS_CATALOG.map((evo) => {
                    const already = evolvedIds.includes(evo.id);
                    const check = canEvolveSkill(evo, {
                      stats: effectiveStats,
                      skillPoints: trainee.skillPoints,
                      learnedSkillIds: trainee.learnedSkillIds,
                      evolvedSkillIds: evolvedIds,
                      totalWins: trainee.totalWins,
                    });
                    return (
                      <div
                        key={evo.id}
                        className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                          already
                            ? 'border-amber-500/50 bg-amber-500/15'
                            : 'border-[var(--x-border)] bg-[var(--x-bg)]/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--x-text)]">
                              {evo.name}
                            </span>
                            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                              {already ? 'Evolved' : `${evo.evolutionCostSp} SP`}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--x-muted)] mt-0.5">
                            {evo.effectSummary}
                          </p>
                          <p className="text-[10px] text-amber-700 dark:text-amber-300 mt-1">
                            {evo.conditionText}
                          </p>
                        </div>
                        {!already && onEvolveSkill && (
                          <button
                            type="button"
                            disabled={!check.ok}
                            onClick={() => onEvolveSkill(trainee.charId, evo.id)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                              check.ok
                                ? 'bg-amber-500 text-white hover:bg-amber-400'
                                : 'bg-[var(--x-surface)] text-[var(--x-muted)] border border-[var(--x-border)] cursor-not-allowed'
                            }`}
                          >
                            {check.ok ? 'Evolve Skill' : check.reason}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : negativeSkills.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--x-border)] p-4 text-center text-xs text-[var(--x-muted)]">
                  No negative race skills active. Negative purple skills can only appear after rough finishes (6th or lower) and are never purchasable.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {negativeSkills.map((cond) => {
                    const cost = cond.removeSpCost || NEGATIVE_SKILL_REMOVE_SP_COST;
                    const canAfford = trainee.skillPoints >= cost;
                    const remainingSp = trainee.skillPoints - cost;
                    const isConfirming = confirmRemoveNegId === cond.id;
                    return (
                      <div
                        key={cond.id}
                        className="rounded-xl border border-purple-500/45 bg-purple-500/10 p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-purple-800 dark:text-purple-200">
                              {cond.name}
                            </span>
                            <span className="rounded-full border border-purple-500/45 bg-purple-500/20 px-2 py-0.5 text-[10px] font-black text-purple-700 dark:text-purple-200 shrink-0">
                              Negative / Purple Skill
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--x-text)]">{cond.effectSummary}</p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-purple-700 dark:text-purple-300 tabular-nums">
                            {cond.affectedStat && (
                              <span>
                                Penalty: -{cond.statPenalty || 40} {STAT_LABELS[cond.affectedStat]}
                              </span>
                            )}
                            {cond.raceContextTag && <span>· From: {cond.raceContextTag}</span>}
                          </div>
                        </div>

                        {onRemoveNegativeSkill && (
                          isConfirming ? (
                            <div className="rounded-lg border border-purple-500/40 bg-[var(--x-bg)]/80 p-2 space-y-1.5 tabular-nums">
                              <div className="text-[11px] font-semibold text-[var(--x-text)]">
                                Remove {cond.name}? Cost: <strong>{cost} SP</strong> · Remaining:{' '}
                                <strong className={canAfford ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                                  {Math.max(0, remainingSp)} SP
                                </strong>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => {
                                    onRemoveNegativeSkill(trainee.charId, cond.id);
                                    setConfirmRemoveNegId(null);
                                  }}
                                  className="rounded-lg bg-purple-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-purple-500 disabled:opacity-45 disabled:cursor-not-allowed"
                                >
                                  {canAfford ? `Confirm (-${cost} SP)` : `Need ${cost} SP`}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveNegId(null)}
                                  className="rounded-lg border border-[var(--x-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--x-text)]"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => setConfirmRemoveNegId(cond.id)}
                              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition tabular-nums ${
                                canAfford
                                  ? 'bg-purple-600 text-white hover:bg-purple-500'
                                  : 'bg-[var(--x-surface)] text-[var(--x-muted)] border border-[var(--x-border)] cursor-not-allowed'
                              }`}
                            >
                              {canAfford ? `Remove (-${cost} SP)` : `Need ${cost} SP to Remove`}
                            </button>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Career Lifecycle Controls: Scenario Completion & Manual Retirement */}
      {!retired && (onRetireTrainee || onCompleteScenario) && (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {onCompleteScenario && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedScenario}
                onChange={(e) => setSelectedScenario(e.target.value as ScenarioId)}
                aria-label="Choose scenario to complete"
                className="rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-1.5 text-xs text-[var(--x-text)]"
              >
                {(Object.keys(SCENARIO_LABELS) as ScenarioId[]).map((sid) => (
                  <option key={sid} value={sid}>
                    {SCENARIO_LABELS[sid]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onCompleteScenario(trainee.charId, selectedScenario)}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
              >
                Complete Scenario
              </button>
            </div>
          )}

          {onRetireTrainee && (
            <div>
              {confirmRetire ? (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    Retire {char?.name}? History & DMs stay saved.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onRetireTrainee(trainee.charId);
                      setConfirmRetire(false);
                    }}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRetire(false)}
                    className="rounded-lg border border-[var(--x-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--x-text)]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRetire(true)}
                  className="rounded-lg border border-rose-500/35 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                >
                  Retire Trainee
                </button>
              )}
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
