import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Flag,
  Globe,
  History,
  Lock,
  Mail,
  Plane,
  PlaneLanding,
  Play,
  Trophy,
} from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  getRaceGradeBadgeClass,
  getRaceGradeLabel,
  resolveCanonicalRaceId,
  type RaceGrade,
} from '../../data/racesLorebook';
import {
  COUNTRY_RACING_PROFILES,
  INTERNATIONAL_COUNTRIES,
} from '../../data/trainer/internationalRaces';
import type {
  DailyActionState,
  RaceDayOutcome,
  TraineeRecord,
  TrainerState,
} from '../../types/social';
import {
  STAT_LABELS,
  getMandatoryCareerRacesDueToday,
  getRacePreparationWarnings,
  getSavedPaddockCall,
  getScheduledDebutRaceForTrainee,
  getTraineeInjuryStatus,
  getUpcomingMatchingRaces,
  hasCompletedDebut,
} from '../../utils/trainerEngine';

interface RaceDayPanelProps {
  trainer?: TrainerState;
  trainee: TraineeRecord;
  dayNumber: number;
  dailyActions?: DailyActionState;
  epochDateKey?: string;
  lastOutcome: RaceDayOutcome | null;
  onOpenRaceHistory?: () => void;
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
  onCheckInvitations?: (charId: string) => void;
  onDiscussInvitation?: (charId: string, invitationId: string) => void;
  onAcceptInvitation?: (charId: string, invitationId: string) => void;
  onDeclineInvitation?: (charId: string, invitationId: string) => void;
  onExtendOverseasTrip?: (charId: string, extraDays?: number) => void;
  onReturnToJapan?: (charId: string) => void;
  onWatchReplay?: (outcome: RaceDayOutcome) => void;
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
  onOpenRaceHistory,
  onLockPaddockCall,
  onRunRace,
  onCheckInvitations,
  onDiscussInvitation,
  onAcceptInvitation,
  onDeclineInvitation,
  onExtendOverseasTrip,
  onReturnToJapan,
  onWatchReplay,
}) => {
  const char = getCharacterById(trainee.charId);
  const currentCountry = trainee.overseasTrip?.active
    ? trainee.overseasTrip.country
    : trainee.currentLocationCountry || 'Japan';

  const [regionFilter, setRegionFilter] = useState<'local' | 'japan' | 'international' | string>(
    'local'
  );
  const [selectedRaceId, setSelectedRaceId] = useState<string>('');
  const [showFullField, setShowFullField] = useState(false);

  const upcomingRaces = useMemo(() => {
    if (regionFilter === 'local') {
      return getUpcomingMatchingRaces(dayNumber, epochDateKey, trainee, 90, {
        country: currentCountry,
        trainer,
        maxResults: 24,
      });
    }
    if (regionFilter === 'japan') {
      return getUpcomingMatchingRaces(dayNumber, epochDateKey, trainee, 90, {
        country: 'Japan',
        trainer,
        maxResults: 24,
      });
    }
    if (regionFilter === 'international') {
      return getUpcomingMatchingRaces(dayNumber, epochDateKey, trainee, 180, {
        country: 'all',
        trainer,
        maxResults: 40,
      }).filter((item) => (item.race.country || 'Japan') !== 'Japan');
    }
    return getUpcomingMatchingRaces(dayNumber, epochDateKey, trainee, 240, {
      country: regionFilter,
      trainer,
      maxResults: 24,
    });
  }, [dayNumber, epochDateKey, trainee, trainer, regionFilter, currentCountry]);

  useEffect(() => {
    if (selectedRaceId && !upcomingRaces.some((u) => u.race.id === selectedRaceId)) {
      setSelectedRaceId('');
    }
  }, [selectedRaceId, upcomingRaces]);

  const activeRaceId = selectedRaceId || upcomingRaces[0]?.race.id || '';
  const activeRace = upcomingRaces.find((u) => u.race.id === activeRaceId)?.race;

  const prepWarnings = useMemo(() => {
    if (!activeRace) return [];
    return getRacePreparationWarnings(trainee, activeRace, dayNumber, epochDateKey);
  }, [activeRace, trainee, dayNumber, epochDateKey]);

  const mandatoryRaceIdsForTrainee = useMemo(() => {
    const ids = new Set<string>();
    for (const obj of trainee.objectives || []) {
      if (obj.category !== 'career' || obj.completed) continue;
      if (obj.targetRaceId) ids.add(resolveCanonicalRaceId(obj.targetRaceId));
      for (const rId of obj.targetRaceIds || []) {
        if (!obj.completedRaceIds?.includes(rId)) {
          ids.add(resolveCanonicalRaceId(rId));
        }
      }
    }
    return ids;
  }, [trainee.objectives]);

  const dueMandatoryToday = useMemo(() => {
    if (!trainer) return [];
    return getMandatoryCareerRacesDueToday(trainer, dayNumber, epochDateKey).filter(
      (d) => d.charId === trainee.charId
    );
  }, [trainer, dayNumber, epochDateKey, trainee.charId]);

  const savedCall =
    trainer && activeRaceId
      ? getSavedPaddockCall(trainer, trainee.charId, activeRaceId)
      : null;

  const [draftCall, setDraftCall] = useState<'calm' | 'hype' | 'tactical'>('calm');
  const activeEncouragement = savedCall?.choice || draftCall;

  const activeTrip = trainee.overseasTrip?.active ? trainee.overseasTrip : null;
  const debutCompleted = hasCompletedDebut(trainee);
  const injuryStatus = getTraineeInjuryStatus(trainee);
  const scheduledDebut = useMemo(
    () => (debutCompleted ? undefined : getScheduledDebutRaceForTrainee(trainee, epochDateKey)),
    [debutCompleted, trainee, epochDateKey]
  );
  const invitations = (trainee.internationalInvitations || []).filter(
    (inv) => inv.status === 'pending' || inv.status === 'discussed' || inv.status === 'accepted'
  );
  const fullOrder = lastOutcome?.fullFieldOrder || lastOutcome?.fieldPreview || [];

  return (
    <div className="space-y-4">
      {/* Top Location & Race History Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 font-bold text-sky-700 dark:text-sky-300">
            <Globe className="w-3.5 h-3.5" />
            Location: {currentCountry}
          </span>
          <span className="text-[var(--x-muted)] tabular-nums">
            Record: <strong className="text-[var(--x-text)]">{trainee.totalWins}W / {trainee.totalRaces}R</strong>
            {trainee.g1Wins ? ` · ${trainee.g1Wins} G1` : ''}
            {trainee.internationalWins ? ` · ${trainee.internationalWins} Intl` : ''}
          </span>
        </div>
        {onOpenRaceHistory && (
          <button
            type="button"
            onClick={onOpenRaceHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
          >
            <History className="w-3.5 h-3.5" />
            <span>Career Race History ({trainee.raceHistory?.length || 0})</span>
          </button>
        )}
      </div>

      {/* Medical Hold Notice (Racing Locked While Injured) */}
      {injuryStatus.blocksRacing && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-3.5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-black text-rose-700 dark:text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>
              Medical Hold — Racing Locked ({injuryStatus.diagnosis || 'Active Injury'})
            </span>
          </div>
          <p className="text-[11px] text-[var(--x-text)] leading-relaxed">
            {injuryStatus.isRetiredByInjury
              ? 'This trainee has stepped away from competitive racing due to a non-fatal medical injury. Her career records and academy interactions remain open.'
              : `${char?.name || trainee.charId} is cleared to focus on recovery (~${injuryStatus.recoveryDaysRemaining}d remaining). Visit the Infirmary or take Rest Days — scheduled mandatory races will not lock calendar progression while she heals.`}
          </p>
        </div>
      )}

      {/* Mandatory Debut Prerequisite Notice */}
      {!debutCompleted && (
        <div className="rounded-2xl border border-indigo-500/45 bg-indigo-500/10 p-3.5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-black text-indigo-800 dark:text-indigo-200">
            <Flag className="w-4 h-4 shrink-0 text-indigo-500" />
            <span>Make Debut Required Before Graded Races</span>
          </div>
          <p className="text-[11px] text-[var(--x-text)] leading-relaxed">
            {char?.name || trainee.charId} must manually enter and complete her scheduled{' '}
            <strong>{scheduledDebut?.name || 'Make Debut'}</strong>
            {scheduledDebut ? ` (${scheduledDebut.month}/${scheduledDebut.day})` : ''} before G3, G2, or G1 races unlock. Racing does not consume your 3 daily activity turns.
          </p>
        </div>
      )}

      {/* Mandatory Career Race Today Notice */}
      {dueMandatoryToday.length > 0 && (
        <div className="rounded-2xl border border-amber-500/50 bg-amber-500/10 p-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-black text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
            <span>
              Mandatory Career Race Scheduled Today for {char?.name || trainee.charId}
            </span>
          </div>
          {dueMandatoryToday.map((item) => {
            const raceCountry = item.race.country || 'Japan';
            const wrongCountry = Boolean(item.blockedReason && raceCountry !== currentCountry);
            const matchingInvite = wrongCountry
              ? invitations.find(
                  (inv) =>
                    inv.country === raceCountry &&
                    inv.targetRaceIds.includes(item.race.id) &&
                    inv.status !== 'accepted'
                )
              : undefined;
            return (
              <div key={item.race.id} className="text-[11px] text-[var(--x-text)] leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  <strong>{item.race.name}</strong> ({getRaceGradeLabel(item.race.grade, item.race.country)} ·{' '}
                  {raceCountry}) — Objective: {item.objectiveTitle}.
                  {item.blockedReason ? (
                    <span className="ml-1 font-semibold text-rose-600 dark:text-rose-400">
                      Blocked: {item.blockedReason}
                    </span>
                  ) : (
                    <span className="ml-1 font-semibold text-emerald-700 dark:text-emerald-300">
                      Ready to enter below.
                    </span>
                  )}
                </span>
                {wrongCountry && matchingInvite && onAcceptInvitation && (
                  <button
                    type="button"
                    disabled={Boolean(activeTrip && activeTrip.country !== raceCountry)}
                    onClick={() => onAcceptInvitation(trainee.charId, matchingInvite.id)}
                    className="rounded-lg bg-sky-600 px-2.5 py-0.5 text-[10.5px] font-bold text-white hover:bg-sky-500 disabled:opacity-45"
                  >
                    Accept & Travel to {raceCountry}
                  </button>
                )}
                {wrongCountry && !matchingInvite && onCheckInvitations && (
                  <button
                    type="button"
                    onClick={() => onCheckInvitations(trainee.charId)}
                    className="rounded-lg border border-sky-500/45 bg-sky-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25"
                  >
                    Request {raceCountry} Invite
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Active Overseas Trip Banner */}
      {activeTrip && (
        <div className="rounded-2xl border border-sky-500/45 bg-sky-500/10 p-4 space-y-2.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-sm font-black text-[var(--x-text)]">
                <Plane className="w-4 h-4 text-sky-500" />
                <span>Overseas Campaign: {activeTrip.country}</span>
                <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300 tabular-nums">
                  {activeTrip.seasonLabel}
                </span>
              </div>
              <p className="text-[11px] text-[var(--x-muted)] tabular-nums">
                Acclimation: <strong className="text-[var(--x-text)]">{activeTrip.acclimationLevel}%</strong>
                {activeTrip.acclimationLevel < 70
                  ? ' (jet lag penalty applies until rested/acclimated)'
                  : activeTrip.acclimationLevel >= 90
                    ? ' (peak overseas bonus active!)'
                    : ' (settling in well)'}{' '}
                · Return scheduled Day {activeTrip.returnDay} ({Math.max(0, activeTrip.returnDay - dayNumber)}d remaining)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {onExtendOverseasTrip && (
                <button
                  type="button"
                  onClick={() => onExtendOverseasTrip(trainee.charId, 30)}
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-500/45 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25"
                >
                  <span>+30d Extend Stay</span>
                </button>
              )}
              {onReturnToJapan && (
                <button
                  type="button"
                  onClick={() => onReturnToJapan(trainee.charId)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-3 py-1.5 text-xs font-bold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
                >
                  <PlaneLanding className="w-3.5 h-3.5" />
                  <span>Return to Japan</span>
                </button>
              )}
            </div>
          </div>
          {activeTrip.culturalNotes?.length > 0 && (
            <p className="text-[11px] text-[var(--x-text)]/90 leading-relaxed">
              {activeTrip.culturalNotes.join(' · ')}
            </p>
          )}
        </div>
      )}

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
            <div className="flex flex-wrap items-center gap-2 text-sm font-black text-[var(--x-text)]">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-black border ${getRaceGradeBadgeClass(
                  lastOutcome.grade as RaceGrade
                )}`}
              >
                {lastOutcome.gradeLabel || getRaceGradeLabel(lastOutcome.grade as RaceGrade, lastOutcome.country)}
              </span>
              <span>
                {lastOutcome.raceName} — #{lastOutcome.finishPosition}/{lastOutcome.fieldSize}
              </span>
              {lastOutcome.isInternational && (
                <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                  {lastOutcome.country}
                </span>
              )}
              {lastOutcome.milestoneTag && (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  {lastOutcome.milestoneTag}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {onWatchReplay && (
                <button
                  type="button"
                  onClick={() => onWatchReplay(lastOutcome)}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-500/50 bg-amber-400/20 hover:bg-amber-400/30 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-200 transition whitespace-nowrap"
                >
                  <Play className="w-3 h-3" />
                  <span>Watch Replay</span>
                </button>
              )}
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--x-text)]">
                {lastOutcome.status}
              </span>
            </div>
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
              {lastOutcome.racetrack && (
                <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)]/70 px-2.5 py-0.5 text-[var(--x-text)] font-semibold">
                  {lastOutcome.racetrack} · {lastOutcome.surface} {lastOutcome.distance}
                </span>
              )}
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
              {lastOutcome.purseDisplay ? ` · ${lastOutcome.purseDisplay}` : ''}
            </div>
          </div>

          {lastOutcome.negativeConditionAcquired && (
            <div className="rounded-xl border border-purple-500/45 bg-purple-500/10 px-3 py-2 text-xs text-purple-800 dark:text-purple-200 space-y-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                <span>
                  Acquired Negative Skill: {lastOutcome.negativeConditionAcquired.name}
                </span>
                {lastOutcome.negativeConditionAcquired.affectedStat && (
                  <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-black tabular-nums">
                    -{lastOutcome.negativeConditionAcquired.statPenalty || 40}{' '}
                    {STAT_LABELS[lastOutcome.negativeConditionAcquired.affectedStat]}
                  </span>
                )}
              </div>
              <p className="text-[11px] opacity-90">
                {lastOutcome.negativeConditionAcquired.effectSummary} Recover via Infirmary, Special Recreation (Shrine / Crane Big Win / Lottery), or 50 SP removal in Skills.
              </p>
            </div>
          )}

          {lastOutcome.injurySustained && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 px-3 py-2 text-xs text-rose-800 dark:text-rose-200 space-y-0.5">
              <div className="font-bold">
                Post-Race Medical Assessment: {lastOutcome.injurySustained.diagnosis} ({lastOutcome.injurySustained.severity.replace(/-/g, ' ')})
              </div>
              <p className="text-[11px] opacity-95">{lastOutcome.injurySustained.explanation}</p>
              <p className="text-[11px] opacity-85">{lastOutcome.injurySustained.recommendedTreatment}</p>
            </div>
          )}

          {lastOutcome.scoreBreakdown && lastOutcome.scoreBreakdown.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1 tabular-nums">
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

          {fullOrder.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-[var(--x-border)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--x-muted)]">
                  {showFullField
                    ? `Full Finishing Order (${fullOrder.length} runners)`
                    : 'Top 8 Finishing Order (Uma Rivals & Field Runners)'}
                </span>
                {fullOrder.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowFullField((v) => !v)}
                    className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--x-accent)] hover:underline"
                  >
                    {showFullField ? (
                      <>
                        <ChevronUp className="w-3 h-3" /> Top 8
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3 h-3" /> Show all {fullOrder.length}
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 tabular-nums">
                {(showFullField ? fullOrder : fullOrder.slice(0, 8)).map((entry, idx) => {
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

      {/* International Invitations Panel */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
            <Mail className="w-4 h-4 text-sky-500" />
            <span>International Invitations</span>
          </div>
          {onCheckInvitations && (
            <button
              type="button"
              onClick={() => onCheckInvitations(trainee.charId)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Check Overseas Invites</span>
            </button>
          )}
        </div>

        {invitations.length === 0 ? (
          <p className="text-xs text-[var(--x-muted)]">
            No active overseas invitations right now. Win domestic fixtures or build Trainer Reputation,
            then check for invitations from France, UK, Ireland, USA, Hong Kong, UAE, Saudi Arabia, Australia, Germany, New Zealand, or South Africa.
          </p>
        ) : (
          <div className="space-y-2.5">
            {invitations.map((inv) => {
              const profile = COUNTRY_RACING_PROFILES[inv.country];
              return (
                <div
                  key={inv.id}
                  className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                        {inv.country}
                      </span>
                      <span className="text-xs font-bold text-[var(--x-text)]">{inv.title}</span>
                      {inv.isMandatoryForObjective && (
                        <span className="rounded-full border border-amber-500/50 bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-300">
                          Mandatory Objective
                        </span>
                      )}
                      <span className="rounded-full border border-[var(--x-border)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--x-muted)]">
                        {inv.invitationType.replace(/-/g, ' ')}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-[var(--x-muted)]">
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--x-muted)] leading-relaxed">
                    {inv.description}
                  </p>
                  <div className="text-[10.5px] text-[var(--x-muted)] tabular-nums">
                    Stay: {inv.seasonLengthDays}d · Travel fatigue:{' '}
                    <strong className="text-rose-600 dark:text-rose-400">
                      -{activeTrip && activeTrip.country === inv.country ? 0 : profile?.travelFatigue ?? 18} Energy
                    </strong>{' '}
                    · Acclimation: ~{inv.travelDurationDays}d · {inv.prestigeReason}
                  </div>
                  {inv.discussionNote && (
                    <div className="text-[11px] text-sky-700 dark:text-sky-300 bg-sky-500/10 rounded-lg px-2.5 py-1.5">
                      {inv.discussionNote}
                    </div>
                  )}
                  {inv.reactionLine && (
                    <p className="text-[11px] italic text-[var(--x-text)]">“{inv.reactionLine}”</p>
                  )}
                  {inv.status !== 'accepted' && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {onDiscussInvitation && (
                        <button
                          type="button"
                          onClick={() => onDiscussInvitation(trainee.charId, inv.id)}
                          className="rounded-lg border border-[var(--x-border)] bg-[var(--x-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
                        >
                          Discuss with {char?.name || 'Trainee'}
                        </button>
                      )}
                      {onAcceptInvitation && (
                        <button
                          type="button"
                          disabled={Boolean(activeTrip && activeTrip.country !== inv.country)}
                          onClick={() => onAcceptInvitation(trainee.charId, inv.id)}
                          className="rounded-lg bg-sky-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-sky-500 disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          {activeTrip && activeTrip.country === inv.country
                            ? `Add Campaign in ${inv.country}`
                            : `Accept & Travel to ${inv.country}`}
                        </button>
                      )}
                      {onDeclineInvitation && (
                        <button
                          type="button"
                          onClick={() => onDeclineInvitation(trainee.charId, inv.id)}
                          className="rounded-lg border border-rose-500/35 px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                        >
                          Decline
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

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

        {activeRace && prepWarnings.length > 0 && (
          <div className="rounded-xl border border-amber-500/45 bg-amber-500/10 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Pre-Race Preparation Warnings ({activeRace.name})</span>
            </div>
            <div className="space-y-1">
              {prepWarnings.map((w) => (
                <div key={w.id} className="text-[11px] text-[var(--x-text)]">
                  <strong
                    className={
                      w.id.startsWith('warn-neg-')
                        ? 'text-purple-700 dark:text-purple-300'
                        : 'text-amber-800 dark:text-amber-200'
                    }
                  >
                    {w.title}:
                  </strong>{' '}
                  <span className="text-[var(--x-muted)]">{w.detail}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Upcoming Calendar Races with Strict Date Eligibility */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
            <CalendarDays className="w-4 h-4 text-emerald-500" />
            <span>Race Calendar</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[var(--x-muted)] tabular-nums">
            <span>{dailyActions?.raceDone ? 'Race done today' : '1 race/day'}</span>
            <span>· Energy {trainee.energy}/100</span>
            {dailyActions && (
              <span>· Activity turns {dailyActions.turnsUsed}/{dailyActions.maxTurnsPerDay} (races don’t use turns)</span>
            )}
          </div>
        </div>

        {/* Region Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'local', label: `Current (${currentCountry})` },
            { id: 'japan', label: 'Japan (JRA)' },
            { id: 'international', label: 'All International' },
            ...INTERNATIONAL_COUNTRIES.map((c) => ({ id: c, label: c })),
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRegionFilter(f.id)}
              className={`rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition ${
                regionFilter === f.id
                  ? 'border-[var(--x-accent)] bg-[var(--x-accent)] text-white'
                  : 'border-[var(--x-border)] bg-[var(--x-bg)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-[var(--x-muted)]">
          Strict calendar rules active: only races scheduled for <strong>Today!</strong> in your current country can be entered. Future, past, overseas, and already-completed fixtures stay locked.
        </p>

        <div className="space-y-2">
          {upcomingRaces.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--x-border)] p-4 text-center text-xs text-[var(--x-muted)]">
              No scheduled fixtures within this window for the selected region.
            </div>
          ) : (
            upcomingRaces.map(({ race, daysAway, suitability, eligibility }) => {
              const isSelected = race.id === activeRaceId;
              const raceCall = trainer
                ? getSavedPaddockCall(trainer, trainee.charId, race.id)
                : null;
              const canEnter = Boolean(eligibility?.canEnter);
              const buttonLabel = eligibility?.canEnter
                ? 'Enter Race'
                : eligibility?.label || 'Locked';
              const grade = race.grade as RaceGrade;
              const isMandatoryGoalRace = mandatoryRaceIdsForTrainee.has(race.id);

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
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-black border ${getRaceGradeBadgeClass(
                          grade
                        )}`}
                      >
                        {getRaceGradeLabel(grade, race.country)}
                      </span>
                      <span className="text-sm font-bold text-[var(--x-text)]">{race.name}</span>
                      {isMandatoryGoalRace && (
                        <span className="rounded-full border border-amber-500/45 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                          Mandatory Goal
                        </span>
                      )}
                      {(race.country || 'Japan') !== 'Japan' && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                          <Globe className="w-2.5 h-2.5" />
                          {race.country}
                        </span>
                      )}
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
                      {daysAway === 0 && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                          TODAY
                        </span>
                      )}
                      {raceCall?.locked && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          <Lock className="w-2.5 h-2.5" />
                          {raceCall.choice}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--x-muted)] tabular-nums">
                      {race.month}/{race.day} ({daysAway === 0 ? 'Today!' : `in ${daysAway}d`}) ·{' '}
                      {race.racetrack} · {race.surface} {race.distance}
                      {race.purseDisplay ? ` · ${race.purseDisplay}` : ''}
                    </div>
                    {suitability && (
                      <div className="text-[11px] text-[var(--x-muted)]">{suitability.summary}</div>
                    )}
                    {!canEnter && eligibility?.reason && (
                      <div className="text-[10.5px] text-amber-700 dark:text-amber-300">
                        {eligibility.reason}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!canEnter}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!canEnter) return;
                      onRunRace({
                        charId: trainee.charId,
                        raceId: race.id,
                        encouragement: raceCall?.choice || draftCall,
                      });
                    }}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition tabular-nums ${
                      canEnter
                        ? 'bg-[var(--x-accent)] text-white hover:opacity-90'
                        : 'bg-[var(--x-surface)] text-[var(--x-muted)] border border-[var(--x-border)] cursor-not-allowed'
                    }`}
                  >
                    {buttonLabel}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
