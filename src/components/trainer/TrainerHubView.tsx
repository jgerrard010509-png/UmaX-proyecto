import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Flag,
  HeartHandshake,
  MessageCircle,
  Stethoscope,
  Users,
} from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import type { RecreationType } from '../../data/trainer/recreationData';
import type {
  CharacterRelation,
  RaceDayOutcome,
  TrainerState,
  TrainingStatKey,
} from '../../types/social';
import { MOOD_LABELS, type PitchStyle } from '../../utils/trainerEngine';
import { TazunaScoutPanel } from './TazunaScoutPanel';
import { TraineeManagementPanel } from './TraineeManagementPanel';
import { RecreationPanel } from './RecreationPanel';
import { RaceDayPanel } from './RaceDayPanel';

export type TrainerSubTab =
  | 'trainees'
  | 'scout'
  | 'training'
  | 'infirmary'
  | 'recreation'
  | 'raceday';

interface TrainerHubViewProps {
  trainer: TrainerState;
  relations: Record<string, CharacterRelation>;
  dayNumber: number;
  epochDateKey?: string;
  initialSubTab?: TrainerSubTab;
  lastOutcome: RaceDayOutcome | null;
  statusBanner: string | null;
  onDismissBanner: () => void;
  onOpenDm: (charId: string) => void;
  onSendTazunaAnswerToDm: (charId: string, answer: string) => void;
  onAttemptRecruit: (params: {
    charId: string;
    pitchStyle: PitchStyle;
    pitchNote: string;
    tazunaIntro: boolean;
  }) => void;
  onTrain: (charId: string, stat: TrainingStatKey) => void;
  onRest: (charId: string) => void;
  onInfirmary: (charId: string) => void;
  onLearnSkill: (charId: string, skillId: string) => void;
  onRecreation: (
    charId: string,
    activityId: Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>
  ) => void;
  onShrine: (charId: string) => void;
  onCraneGame: (charId: string) => void;
  onLottery: (charId: string) => void;
  onRunRace: (params: {
    charId: string;
    raceId: string;
    encouragement: 'calm' | 'hype' | 'tactical';
  }) => void;
  onScoutPoolRotated?: (poolIds: string[], nextRefreshCount: number) => void;
}

const SUB_TABS: Array<{ id: TrainerSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'trainees', label: 'Trainees', icon: Users },
  { id: 'scout', label: 'Scout', icon: Award },
  { id: 'training', label: 'Training', icon: Activity },
  { id: 'infirmary', label: 'Infirmary', icon: Stethoscope },
  { id: 'recreation', label: 'Outings', icon: HeartHandshake },
  { id: 'raceday', label: 'Race Day', icon: Flag },
];

export const TrainerHubView: React.FC<TrainerHubViewProps> = ({
  trainer,
  relations,
  dayNumber,
  epochDateKey,
  initialSubTab = 'trainees',
  lastOutcome,
  statusBanner,
  onDismissBanner,
  onOpenDm,
  onSendTazunaAnswerToDm,
  onAttemptRecruit,
  onTrain,
  onRest,
  onInfirmary,
  onLearnSkill,
  onRecreation,
  onShrine,
  onCraneGame,
  onLottery,
  onRunRace,
  onScoutPoolRotated,
}) => {
  const [subTab, setSubTab] = useState<TrainerSubTab>(initialSubTab);

  const traineeList = useMemo(
    () =>
      Object.values(trainer.trainees).sort((a, b) => {
        const na = getCharacterById(a.charId)?.name || a.charId;
        const nb = getCharacterById(b.charId)?.name || b.charId;
        return na.localeCompare(nb);
      }),
    [trainer.trainees]
  );

  const [selectedTraineeId, setSelectedTraineeId] = useState<string>('');
  const activeTrainee =
    (selectedTraineeId && trainer.trainees[selectedTraineeId]) || traineeList[0] || null;

  return (
    <div className="px-3 sm:px-4 py-4 space-y-4">
      {/* Header Summary */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-[var(--x-text)]">Tracen Trainer Hub</h2>
          <p className="text-xs text-[var(--x-muted)]">
            Independent from Following · {traineeList.length} signed trainee
            {traineeList.length === 1 ? '' : 's'} · Hot Spring Tickets:{' '}
            {trainer.inventory.hotSpringTickets}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/35 bg-[var(--x-bg)] px-3 py-1.5 text-center">
          <div className="text-[10px] font-bold uppercase text-[var(--x-muted)]">Trainer Rep</div>
          <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
            {Math.round(trainer.reputation)}/100
          </div>
        </div>
      </div>

      {/* Transient Feedback Banner */}
      {statusBanner && (
        <div className="rounded-xl border border-[var(--x-accent)]/40 bg-[var(--x-accent)]/10 px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs text-[var(--x-text)]">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={onDismissBanner}
            className="font-bold text-[var(--x-muted)] hover:text-[var(--x-text)] shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sub-Navigation Pills — wraps gracefully without causing horizontal overflow */}
      <div className="flex flex-wrap gap-1.5">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-[var(--x-accent)] text-white border-[var(--x-accent)]'
                  : 'border-[var(--x-border)] bg-[var(--x-surface)] text-[var(--x-text)] hover:bg-[var(--x-hover)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Trainee Selector (when managing trainees in training/infirmary/outings/raceday) */}
      {activeTrainee && subTab !== 'scout' && subTab !== 'trainees' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-[var(--x-muted)] mr-1">Active Trainee:</span>
          {traineeList.map((tr) => {
            const c = getCharacterById(tr.charId);
            const selected = tr.charId === activeTrainee.charId;
            return (
              <button
                key={tr.charId}
                type="button"
                onClick={() => setSelectedTraineeId(tr.charId)}
                className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                  selected
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'border-[var(--x-border)] text-[var(--x-text)] hover:border-emerald-500/50'
                }`}
              >
                {c?.name || tr.charId}
                {tr.activeConditions.length > 0 ? ' !' : ''}
              </button>
            );
          })}
        </div>
      )}

      {/* Sub-Tab Body */}
      {subTab === 'scout' ? (
        <TazunaScoutPanel
          trainer={trainer}
          relations={relations}
          onAttemptRecruit={onAttemptRecruit}
          onOpenDm={onOpenDm}
          onSendTazunaAnswerToDm={onSendTazunaAnswerToDm}
          onScoutPoolRotated={onScoutPoolRotated}
        />
      ) : subTab === 'trainees' ? (
        traineeList.length === 0 ? (
          <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-6 text-center space-y-3">
            <h3 className="text-base font-bold text-[var(--x-text)]">No Trainees Signed Yet</h3>
            <p className="text-xs text-[var(--x-muted)] max-w-md mx-auto leading-relaxed">
              Your dedicated Training Roster only holds Umamusume who officially agreed to join
              your team (never staff/NPCs, and separate from Following). Talk with Tazuna or head
              to Scout to recruit your first partner!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setSubTab('scout')}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Open Tazuna & Scout
              </button>
              <button
                type="button"
                onClick={() => onOpenDm('tazuna-hayakawa')}
                className="rounded-xl border border-[var(--x-border)] px-4 py-2 text-xs font-bold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
              >
                DM Tazuna
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {traineeList.map((tr) => {
              const c = getCharacterById(tr.charId);
              const prof = TRAINEE_PROFILE_BY_ID[tr.charId];
              return (
                <div
                  key={tr.charId}
                  className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-[var(--x-text)]">
                        {c?.name || tr.charId}
                      </div>
                      <div className="text-[11px] text-[var(--x-muted)]">
                        Mood: {MOOD_LABELS[tr.mood]} · Energy: {tr.energy}/100 · {tr.totalWins}W/
                        {tr.totalRaces}R
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDm(tr.charId)}
                      className="rounded-full border border-[var(--x-border)] p-1.5 text-[var(--x-muted)] hover:text-[var(--x-text)]"
                      title={`DM ${c?.name}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-1 text-center text-[11px]">
                    {(['speed', 'stamina', 'power', 'guts', 'wit'] as const).map((k) => (
                      <div
                        key={k}
                        className="rounded-lg bg-[var(--x-bg)]/60 border border-[var(--x-border)] py-1"
                      >
                        <div className="text-[9px] uppercase font-bold text-[var(--x-muted)]">
                          {k.slice(0, 3)}
                        </div>
                        <div className="font-black text-[var(--x-text)]">{tr.stats[k]}</div>
                      </div>
                    ))}
                  </div>

                  {tr.activeConditions.length > 0 && (
                    <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                      Needs care: {tr.activeConditions.map((cond) => cond.name).join(', ')}
                    </div>
                  )}

                  {prof && (
                    <div className="text-[10px] text-[var(--x-muted)]">
                      Turf {tr.aptitudes.turf} · Dirt {tr.aptitudes.dirt} · Mile {tr.aptitudes.mile}{' '}
                      · Med {tr.aptitudes.medium} · Long {tr.aptitudes.long}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTraineeId(tr.charId);
                        setSubTab('training');
                      }}
                      className="rounded-lg bg-[var(--x-accent)] px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      Train
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTraineeId(tr.charId);
                        setSubTab('recreation');
                      }}
                      className="rounded-lg border border-[var(--x-border)] px-2.5 py-1 text-[11px] font-bold text-[var(--x-text)]"
                    >
                      Outings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTraineeId(tr.charId);
                        setSubTab('raceday');
                      }}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
                    >
                      Race Day
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : !activeTrainee ? (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-6 text-center space-y-2">
          <p className="text-sm font-bold text-[var(--x-text)]">Recruit a trainee first!</p>
          <button
            type="button"
            onClick={() => setSubTab('scout')}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
          >
            Go to Scout
          </button>
        </div>
      ) : subTab === 'training' || subTab === 'infirmary' ? (
        <TraineeManagementPanel
          trainee={activeTrainee}
          mode={subTab}
          onTrain={onTrain}
          onRest={onRest}
          onInfirmary={onInfirmary}
          onLearnSkill={onLearnSkill}
        />
      ) : subTab === 'recreation' ? (
        <RecreationPanel
          trainer={trainer}
          trainee={activeTrainee}
          onRecreation={onRecreation}
          onShrine={onShrine}
          onCraneGame={onCraneGame}
          onLottery={onLottery}
        />
      ) : (
        <RaceDayPanel
          trainee={activeTrainee}
          dayNumber={dayNumber}
          epochDateKey={epochDateKey}
          lastOutcome={lastOutcome}
          onRunRace={onRunRace}
        />
      )}
    </div>
  );
};
