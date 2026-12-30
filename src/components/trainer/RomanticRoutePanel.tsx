import React from 'react';
import { BookHeart, Lock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { ROMANTIC_ROUTE_BY_ID, ROMANTIC_STAGE_LABELS } from '../../data/trainer/romanticRoutes';
import { getRomanticRouteStatus } from '../../utils/trainerEngine';
import type { TraineeRecord } from '../../types/social';
import type { RelationshipDimensionKey } from '../../data/relationships/relationshipDimensions';

interface RomanticRoutePanelProps {
  trainee: TraineeRecord;
  bond: number;
  dimensions?: Partial<Record<RelationshipDimensionKey, number>>;
  onAdvanceScene: (sceneId: string, choiceId: string) => void;
}

export const RomanticRoutePanel: React.FC<RomanticRoutePanelProps> = ({
  trainee,
  bond,
  dimensions,
  onAdvanceScene,
}) => {
  const status = getRomanticRouteStatus({ trainee, bond, dimensions });
  const def = ROMANTIC_ROUTE_BY_ID[trainee.charId];

  if (!status.eligible) {
    return (
      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Protected Character — Mentorship & Friendship Route Only
        </div>
        <p className="text-xs text-[var(--x-muted)] leading-relaxed">
          {status.blockedReason ||
            'Romantic routes are strictly disabled for this Junior Division character. Bond progression remains wholesome and focused on trust, teamwork, and encouragement.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] p-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-bold text-sm text-[var(--x-text)] flex items-center gap-1.5">
            <BookHeart className="w-4 h-4 text-rose-500" />
            {status.routeTitle}
          </h4>
          <span className="text-[11px] font-semibold text-[var(--x-muted)]">
            {ROMANTIC_STAGE_LABELS[status.currentStage]}
          </span>
        </div>
        <p className="text-xs text-[var(--x-muted)]">{status.routeTheme}</p>
      </div>

      {/* Progress steps */}
      {def && (
        <div className="grid grid-cols-5 gap-1.5">
          {def.scenes.map((scene, idx) => {
            const done = status.progress.completedSceneIds.includes(scene.id);
            const isNext = status.nextScene?.id === scene.id;
            return (
              <div
                key={scene.id}
                className={`rounded-lg px-2 py-1.5 text-center text-[11px] font-semibold border ${
                  done
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : isNext
                      ? 'border-sky-500/60 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                      : 'border-[var(--x-border)] bg-[var(--x-surface)] text-[var(--x-muted)]'
                }`}
              >
                Ch. {idx + 1}
              </div>
            );
          })}
        </div>
      )}

      {/* Ending unlocked view */}
      {status.progress.endingTitle ? (
        <div className="rounded-xl border border-amber-500/45 bg-amber-500/10 p-4 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-200">
            <CheckCircle2 className="w-4 h-4" />
            Ending Unlocked: {status.progress.endingTitle}
          </div>
          <p className="text-xs text-[var(--x-muted)]">
            Route style: <span className="font-semibold capitalize">{status.progress.endingKind}</span>. All DMs, career history, and 14 relationship dimensions remain preserved.
          </p>
        </div>
      ) : status.nextScene ? (
        <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--x-muted)]">
                {status.nextScene.setting}
              </p>
              <h5 className="font-bold text-sm text-[var(--x-text)]">{status.nextScene.title}</h5>
            </div>
            {!status.canAdvanceNextScene && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                <Lock className="w-3.5 h-3.5" /> Requirements Needed
              </span>
            )}
          </div>

          <blockquote className="rounded-lg border border-[var(--x-border)] bg-[var(--x-bg)] px-3.5 py-2.5 text-sm italic text-[var(--x-text)] leading-relaxed">
            {status.nextScene.dialogue}
          </blockquote>

          {!status.canAdvanceNextScene ? (
            <ul className="space-y-1 text-xs text-amber-700 dark:text-amber-300">
              {status.lockReasons.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2">
              {status.nextScene.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onAdvanceScene(status.nextScene!.id, choice.id)}
                  className="w-full text-left rounded-lg border border-[var(--x-border)] hover:border-sky-500 bg-[var(--x-bg)] hover:bg-sky-500/5 px-3.5 py-2.5 transition-colors"
                >
                  <p className="text-xs font-bold text-[var(--x-text)]">{choice.label}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
