import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudSun,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import {
  getRaceGradeBadgeClass,
  getRaceGradeLabel,
  type RaceGrade,
} from '../../../data/racesLorebook';
import { STAT_LABELS } from '../../../utils/trainerEngine';
import type { RaceBroadcastPlan } from '../../../utils/raceSimulationTimeline';

interface RaceResultsBoardProps {
  plan: RaceBroadcastPlan;
  onReplay: () => void;
  onClose: () => void;
}

/**
 * Authoritative Post-Race Results Board displaying the EXACT calculated
 * `RaceDayOutcome` — identical whether watched fully or skipped immediately.
 */
export const RaceResultsBoard: React.FC<RaceResultsBoardProps> = ({
  plan,
  onReplay,
  onClose,
}) => {
  const { outcome, track, participants } = plan;
  const [showAllRunners, setShowAllRunners] = useState(false);
  const [artFailed, setArtFailed] = useState(false);

  const playerRunner = participants.find((p) => p.isPlayer) || participants[0];
  const heroArtUrl = !artFailed
    ? playerRunner.assets.fullRacingArtUrl ||
      playerRunner.assets.racingPortraitUrl ||
      playerRunner.assets.iconUrl
    : undefined;

  const isWin = outcome.status === 'won';
  const isPlaced = outcome.status === 'placed';
  const visibleRunners = showAllRunners ? participants : participants.slice(0, 8);

  return (
    <div className="space-y-4">
      {/* Hero Banner with Official Racing Outfit Artwork */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 ${
          isWin
            ? 'border-amber-400/60 bg-gradient-to-br from-amber-500/20 via-slate-900 to-slate-950'
            : isPlaced
              ? 'border-sky-400/50 bg-gradient-to-br from-sky-500/20 via-slate-900 to-slate-950'
              : 'border-white/15 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950'
        } text-white`}
      >
        {heroArtUrl ? (
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-white/40 bg-white/95 shrink-0 shadow-lg">
            <img
              src={heroArtUrl}
              alt={`${playerRunner.name} official racing outfit`}
              referrerPolicy="no-referrer"
              onError={() => setArtFailed(true)}
              className="w-full h-full object-cover object-top"
            />
          </div>
        ) : (
          <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl font-black border-2 border-white/40 shrink-0 shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${playerRunner.assets.primaryColor}, ${playerRunner.assets.secondaryColor})`,
            }}
          >
            {playerRunner.assets.monogram}
          </div>
        )}

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-white/80">
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-black border ${getRaceGradeBadgeClass(
                outcome.grade as RaceGrade
              )}`}
            >
              {outcome.gradeLabel || getRaceGradeLabel(outcome.grade as RaceGrade, track.country)}
            </span>
            <span>{track.racetrack}</span>
            <span aria-hidden="true">·</span>
            <span>{track.surface} {track.distanceLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{track.handedness === 'left' ? 'Left-handed' : 'Right-handed'}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black tracking-tight flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <Trophy className={`w-5 h-5 ${isWin ? 'text-amber-400' : isPlaced ? 'text-sky-300' : 'text-slate-400'}`} />
            <span>
              {outcome.raceName} — #{outcome.finishPosition}
              <span className="text-white/60 text-base font-bold">/{outcome.fieldSize}</span>
            </span>
          </h3>

          <p className="text-xs sm:text-sm text-white/85 italic">
            “{outcome.reactionText}”
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] text-white/75 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <CloudSun className="w-3.5 h-3.5 text-sky-300" />
              {track.weather}
            </span>
            <span aria-hidden="true">·</span>
            <span>Track: {track.trackCondition}</span>
            <span aria-hidden="true">·</span>
            <span>Pace: {track.paceTempo}</span>
            <span aria-hidden="true">·</span>
            <span>Score: {outcome.score}</span>
          </div>
        </div>
      </div>

      {/* Rewards & Condition Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-white/15 bg-slate-900/75 p-3.5 space-y-1.5 text-white/90">
          <div className="text-[11px] font-bold uppercase tracking-wide text-white/60">
            Race Rewards
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-semibold tabular-nums">
            {(['speed', 'stamina', 'power', 'guts', 'wit'] as const)
              .filter((k) => (outcome.statGain[k] || 0) > 0)
              .map((k) => (
                <span key={k} className="text-emerald-300">
                  +{outcome.statGain[k]} {STAT_LABELS[k]}
                </span>
              ))}
            <span className="text-sky-300">+{outcome.skillPointsGain} SP</span>
            <span className="text-amber-300">+{outcome.bondDelta.toFixed(1)} Bond</span>
            <span className="text-white/80">+{outcome.reputationDelta.toFixed(1)} Rep</span>
          </div>
          {outcome.purseDisplay && (
            <div className="text-[11px] text-white/65">First Prize Purse: {outcome.purseDisplay}</div>
          )}
        </div>

        <div className="rounded-xl border border-white/15 bg-slate-900/75 p-3.5 space-y-1.5 text-white/90">
          <div className="text-[11px] font-bold uppercase tracking-wide text-white/60">
            Performance Summary
          </div>
          <div className="text-[11.5px] text-white/80 space-y-0.5 tabular-nums">
            <div>
              Stamina: {outcome.staminaSufficient ? 'Held strong' : 'Faded late'} · Guts Duel:{' '}
              {outcome.gutsDuelTriggered ? 'Yes' : 'No'} · Rushed:{' '}
              {outcome.rushedPenalty ? 'Yes' : 'Clean start'}
            </div>
            <div>
              Skills Triggered:{' '}
              {outcome.triggeredSkills.length > 0
                ? outcome.triggeredSkills.join(', ')
                : 'None this race'}
            </div>
          </div>
        </div>
      </div>

      {/* Negative Race Condition Notice (if actually acquired) */}
      {outcome.negativeConditionAcquired && (
        <div className="rounded-xl border border-purple-400/50 bg-purple-950/50 px-3.5 py-2.5 text-xs text-purple-100">
          <strong>Acquired Negative Skill: {outcome.negativeConditionAcquired.name}</strong> —{' '}
          {outcome.negativeConditionAcquired.effectSummary}
        </div>
      )}

      {/* Post-Race Medical Assessment Notice (if triggered by authoritative race roll) */}
      {outcome.injurySustained && (
        <div
          data-testid="results-injury-notice"
          className="rounded-xl border border-rose-400/55 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-100 space-y-1"
        >
          <div className="font-black text-rose-200">
            Post-Race Medical Assessment: {outcome.injurySustained.diagnosis} ({outcome.injurySustained.severity.replace(/-/g, ' ')})
          </div>
          <p>{outcome.injurySustained.explanation}</p>
          <p className="text-rose-200/85">
            {outcome.injurySustained.recommendedTreatment}{' '}
            {!outcome.injurySustained.isCareerEnding &&
              `Estimated recovery: ${outcome.injurySustained.estimatedRecoveryDays} days.`}
          </p>
        </div>
      )}

      {/* Official Finishing Order Table */}
      <div className="rounded-2xl border border-white/15 bg-slate-900/75 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-white">
            Official Finish Order ({participants.length} runners)
          </span>
          {participants.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllRunners((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-sky-200 whitespace-nowrap"
            >
              {showAllRunners ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> Show Top 8
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> Show All {participants.length}
                </>
              )}
            </button>
          )}
        </div>

        <div className="divide-y divide-white/10 max-h-[260px] overflow-y-auto custom-scrollbar">
          {visibleRunners.map((r) => (
            <div
              key={r.runnerId}
              className={`px-4 py-2 flex items-center justify-between gap-3 text-xs tabular-nums ${
                r.isPlayer ? 'bg-amber-400/15 text-amber-50 font-bold' : 'text-white/85'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 text-right font-black text-white/90 shrink-0">
                  #{r.finishPosition}
                </span>
                <span
                  className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-black text-white shrink-0"
                  style={{ backgroundColor: r.assets.primaryColor }}
                >
                  {r.gateNumber}
                </span>
                {r.assets.iconUrl ? (
                  <img
                    src={r.assets.iconUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-white/40 bg-white shrink-0"
                  />
                ) : (
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white border border-white/30 shrink-0"
                    style={{ backgroundColor: r.assets.primaryColor }}
                  >
                    {r.assets.monogram}
                  </span>
                )}
                <span className="truncate">{r.name}</span>
                {r.isPlayer && (
                  <span className="text-[10px] text-amber-300 font-bold shrink-0">Trainee</span>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0 text-[11px] text-white/70">
                <span className="hidden sm:inline">{r.runningStyle}</span>
                <span className="w-12 text-right font-bold text-white/90">{r.marginLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay Race</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-5 py-2.5 text-xs font-black text-amber-950 transition whitespace-nowrap"
        >
          <X className="w-3.5 h-3.5" />
          <span>Back to Trainer Hub</span>
        </button>
      </div>
    </div>
  );
};
