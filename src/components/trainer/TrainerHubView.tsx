import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Backpack,
  BatteryCharging,
  Flag,
  HeartHandshake,
  Loader2,
  MessageCircle,
  ScrollText,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import type { RecreationType } from '../../data/trainer/recreationData';
import type {
  CharacterRelation,
  CraneGameSessionResult,
  DailyActionState,
  InventoryItemCategory,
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
  | 'raceday'
  | 'inventory';

interface TrainerHubViewProps {
  trainer: TrainerState;
  relations: Record<string, CharacterRelation>;
  dayNumber: number;
  dailyActions?: DailyActionState;
  epochDateKey?: string;
  initialSubTab?: TrainerSubTab;
  lastOutcome: RaceDayOutcome | null;
  lastCraneSession?: CraneGameSessionResult | null;
  onDismissCraneSession?: () => void;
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
  onGenerateAiPitch?: (charId: string, pitchStyle: PitchStyle) => Promise<string>;
  onTrain: (charId: string, stat: TrainingStatKey) => void;
  onRest: (charId: string) => void;
  onAdvanceDay?: () => void;
  onInfirmary: (charId: string) => void;
  onLearnSkill: (charId: string, skillId: string) => void;
  onEvolveSkill?: (charId: string, evolvedSkillId: string) => void;
  onRecreation: (
    charId: string,
    activityId: Exclude<RecreationType, 'shrine' | 'crane-game' | 'lottery'>
  ) => void;
  onShrine: (charId: string) => void;
  onCraneGame: (charId: string) => void;
  onLottery: (charId: string) => void;
  onUseInventoryItem?: (charId: string, itemId: string) => void;
  onTriggerCareerEvent?: (charId: string) => Promise<void> | void;
  onResolveCareerEvent?: (choiceId: string) => void;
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
  onScoutPoolRotated?: (poolIds: string[], nextRefreshCount: number) => void;
}

const SUB_TABS: Array<{
  id: TrainerSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'trainees', label: 'Trainees', icon: Users },
  { id: 'scout', label: 'Scout', icon: Award },
  { id: 'training', label: 'Training', icon: Activity },
  { id: 'infirmary', label: 'Infirmary', icon: Stethoscope },
  { id: 'recreation', label: 'Outings', icon: HeartHandshake },
  { id: 'raceday', label: 'Race Day', icon: Flag },
  { id: 'inventory', label: 'Inventory', icon: Backpack },
];

const INVENTORY_FILTERS: Array<{ id: 'all' | InventoryItemCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'consumable', label: 'Consumables' },
  { id: 'gift', label: 'Gifts' },
  { id: 'collectible', label: 'Collectibles' },
  { id: 'special', label: 'Special' },
];

export const TrainerHubView: React.FC<TrainerHubViewProps> = ({
  trainer,
  relations,
  dayNumber,
  dailyActions,
  epochDateKey,
  initialSubTab = 'trainees',
  lastOutcome,
  lastCraneSession,
  onDismissCraneSession,
  statusBanner,
  onDismissBanner,
  onOpenDm,
  onSendTazunaAnswerToDm,
  onAttemptRecruit,
  onGenerateAiPitch,
  onTrain,
  onRest,
  onAdvanceDay,
  onInfirmary,
  onLearnSkill,
  onEvolveSkill,
  onRecreation,
  onShrine,
  onCraneGame,
  onLottery,
  onUseInventoryItem,
  onTriggerCareerEvent,
  onResolveCareerEvent,
  onLockPaddockCall,
  onRunRace,
  onScoutPoolRotated,
}) => {
  const [subTab, setSubTab] = useState<TrainerSubTab>(initialSubTab);
  const [invFilter, setInvFilter] = useState<'all' | InventoryItemCategory>('all');
  const [showCareerLog, setShowCareerLog] = useState(true);
  const [checkingEvent, setCheckingEvent] = useState(false);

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
  const activeChar = activeTrainee ? getCharacterById(activeTrainee.charId) : undefined;

  const careerLog = trainer.careerLog || [];
  const latestDialogueEntry = useMemo(() => {
    if (activeTrainee) {
      const forActive = careerLog.find((l) => l.charId === activeTrainee.charId);
      if (forActive) return forActive;
    }
    return careerLog[0] || null;
  }, [careerLog, activeTrainee]);

  const inventoryItems = trainer.inventory.items || [];
  const filteredItems = useMemo(
    () =>
      inventoryItems.filter((item) =>
        invFilter === 'all' ? item.quantity > 0 : item.quantity > 0 && item.category === invFilter
      ),
    [inventoryItems, invFilter]
  );

  const activeEvent = trainer.activeCareerEvent || null;
  const activeEventChar = activeEvent ? getCharacterById(activeEvent.charId) : undefined;

  const handleCheckEvent = async () => {
    if (!activeTrainee || !onTriggerCareerEvent) return;
    setCheckingEvent(true);
    try {
      await onTriggerCareerEvent(activeTrainee.charId);
    } finally {
      setCheckingEvent(false);
    }
  };

  return (
    <div className="px-3 sm:px-4 py-4 space-y-4">
      {/* Header Summary + Daily Turns Bar */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-[var(--x-text)]">Tracen Trainer Hub</h2>
            <p className="text-xs text-[var(--x-muted)]">
              Day {dayNumber} · {traineeList.length} trainee
              {traineeList.length === 1 ? '' : 's'} · Hot Spring Tickets:{' '}
              {trainer.inventory.hotSpringTickets}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl border border-emerald-500/35 bg-[var(--x-bg)] px-3 py-1.5 text-center">
              <div className="text-[10px] font-bold uppercase text-[var(--x-muted)]">
                Trainer Rep
              </div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                {Math.round(trainer.reputation)}/100
              </div>
            </div>
            {onAdvanceDay && (
              <button
                type="button"
                onClick={onAdvanceDay}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                title="End today, recover Energy, reset daily caps, and advance calendar"
              >
                <BatteryCharging className="w-3.5 h-3.5" />
                <span>Next Day</span>
              </button>
            )}
          </div>
        </div>

        {dailyActions && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 font-semibold text-[var(--x-text)]">
              Turns {dailyActions.turnsUsed}/{dailyActions.maxTurnsPerDay}
            </span>
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 text-[var(--x-muted)]">
              Training {dailyActions.trainingCount}/{dailyActions.maxTrainingsPerDay}
            </span>
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 text-[var(--x-muted)]">
              Outings {dailyActions.recreationCount}/{dailyActions.maxRecreationsPerDay}
            </span>
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 text-[var(--x-muted)]">
              Infirmary {dailyActions.infirmaryCount}/{dailyActions.maxInfirmaryPerDay}
            </span>
            <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 py-0.5 text-[var(--x-muted)]">
              Race {dailyActions.raceDone ? '1/1' : '0/1'}
            </span>
          </div>
        )}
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

      {/* Active Dynamic / Secret / Seasonal Career Event Card */}
      {activeEvent && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            activeEvent.kind === 'valentine' || activeEvent.kind === 'birthday'
              ? 'border-pink-500/45 bg-pink-500/10'
              : activeEvent.isSecret
                ? 'border-amber-500/55 bg-amber-500/10'
                : 'border-[var(--x-accent)]/45 bg-[var(--x-accent)]/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-black text-[var(--x-text)]">{activeEvent.title}</span>
              <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-bg)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--x-muted)]">
                {activeEvent.isSecret ? 'Secret Event' : activeEvent.kind}
              </span>
            </div>
            <span className="text-[11px] text-[var(--x-muted)]">
              {activeEventChar?.name || activeEvent.charId} · Day {activeEvent.dayNumber}
            </span>
          </div>
          <p className="text-xs text-[var(--x-muted)] leading-relaxed">{activeEvent.description}</p>
          <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/75 px-3 py-2 text-xs italic text-[var(--x-text)]">
            {activeEvent.dialogue}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activeEvent.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onResolveCareerEvent?.(ch.id)}
                className="text-left rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-3 py-2.5 hover:border-[var(--x-accent)] transition"
              >
                <div className="text-xs font-bold text-[var(--x-text)]">{ch.label}</div>
                <div className="text-[10.5px] text-[var(--x-muted)] mt-0.5">{ch.hint}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Navigation Pills */}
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
              {t.id === 'inventory' && inventoryItems.some((i) => i.quantity > 0) && (
                <span className="rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-1.5 text-[10px]">
                  {inventoryItems.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Trainee Selector */}
      {activeTrainee && subTab !== 'scout' && subTab !== 'trainees' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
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
          {onTriggerCareerEvent && !activeEvent && (
            <button
              type="button"
              disabled={checkingEvent}
              onClick={() => void handleCheckEvent()}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--x-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--x-text)] hover:bg-[var(--x-hover)] disabled:opacity-50"
            >
              {checkingEvent ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3 text-amber-500" />
              )}
              <span>Check Career Event</span>
            </button>
          )}
        </div>
      )}

      {/* In-Menu Trainee Speech Bubble & Scrollable Career Log (keeps routine training out of DM spam!) */}
      {(activeTrainee || careerLog.length > 0) && subTab !== 'scout' && (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--x-text)]">
              <ScrollText className="w-3.5 h-3.5 text-emerald-500" />
              <span>In-Menu Speech & Career Log</span>
            </div>
            <button
              type="button"
              onClick={() => setShowCareerLog((v) => !v)}
              className="text-[11px] font-semibold text-[var(--x-accent)] hover:underline"
            >
              {showCareerLog ? 'Compact' : `Expand (${careerLog.length})`}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Speech Bubble Card */}
            <div className="rounded-xl border border-emerald-500/25 bg-[var(--x-bg)]/70 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {latestDialogueEntry?.speaker === 'tazuna'
                    ? 'Tazuna Hayakawa'
                    : latestDialogueEntry?.charId
                      ? getCharacterById(latestDialogueEntry.charId)?.name || latestDialogueEntry.charId
                      : activeChar?.name || 'Tracen Hub'}
                </span>
                {latestDialogueEntry && (
                  <span className="text-[10px] text-[var(--x-muted)]">
                    Day {latestDialogueEntry.dayNumber} · {latestDialogueEntry.category}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--x-text)] leading-relaxed">
                {latestDialogueEntry
                  ? latestDialogueEntry.text
                  : `Ready for today's menu${activeChar ? `, ${activeChar.name}` : ''}! Routine training, outings, and races speak here to keep your DMs uncluttered.`}
              </p>
              {latestDialogueEntry?.detail && (
                <p className="text-[10.5px] text-[var(--x-muted)]">{latestDialogueEntry.detail}</p>
              )}
            </div>

            {/* Scrollable Career Log Drawer */}
            {showCareerLog && (
              <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 p-2 max-h-40 overflow-y-auto space-y-1.5">
                {careerLog.length === 0 ? (
                  <p className="text-[11px] text-[var(--x-muted)] p-1.5">
                    No career log entries yet — train, rest, or visit an outing to begin!
                  </p>
                ) : (
                  careerLog.slice(0, 25).map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg bg-[var(--x-surface)] border border-[var(--x-border)] px-2.5 py-1.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold text-[var(--x-text)]">
                        <span className="truncate">{entry.title}</span>
                        <span className="text-[10px] text-[var(--x-muted)] shrink-0">
                          D{entry.dayNumber} · {entry.category}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[var(--x-muted)] line-clamp-2 mt-0.5">
                        {entry.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-Tab Body */}
      {subTab === 'scout' ? (
        <TazunaScoutPanel
          trainer={trainer}
          relations={relations}
          dayNumber={dayNumber}
          onAttemptRecruit={onAttemptRecruit}
          onGenerateAiPitch={onGenerateAiPitch}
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
      ) : subTab === 'inventory' ? (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--x-text)]">
              <Backpack className="w-4 h-4 text-amber-500" />
              <span>Trainer Inventory</span>
            </div>
            <span className="text-[11px] text-[var(--x-muted)]">
              Target: <strong className="text-[var(--x-text)]">{activeChar?.name || 'None'}</strong>
              {trainer.inventory.giftsGiven ? ` · ${trainer.inventory.giftsGiven} gifted` : ''}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {INVENTORY_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setInvFilter(f.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  invFilter === f.id
                    ? 'bg-[var(--x-accent)] text-white border-[var(--x-accent)]'
                    : 'border-[var(--x-border)] text-[var(--x-muted)] hover:text-[var(--x-text)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--x-border)] p-5 text-center space-y-1.5">
              <p className="text-xs font-semibold text-[var(--x-text)]">No items in this category yet</p>
              <p className="text-[11px] text-[var(--x-muted)]">
                Play the 3-round Crane Game, spin the Town Lottery, or resolve career events to earn
                consumables, plushies, and special keepsakes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredItems.map((item) => {
                const isOwnPlushie = Boolean(
                  activeTrainee && item.charId && item.charId === activeTrainee.charId
                );
                const usable =
                  Boolean(activeTrainee && onUseInventoryItem) &&
                  (item.category === 'consumable' ||
                    item.category === 'gift' ||
                    item.category === 'collectible' ||
                    item.id === 'hot-spring-ticket');
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                      isOwnPlushie
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : item.rarity === 'legendary'
                          ? 'border-amber-500/50 bg-amber-500/10'
                          : 'border-[var(--x-border)] bg-[var(--x-bg)]/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-bold text-[var(--x-text)]">
                          {item.name}
                          {isOwnPlushie && (
                            <span className="ml-1.5 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                              Own Plushie ★
                            </span>
                          )}
                        </div>
                        <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--x-text)] shrink-0">
                          ×{item.quantity}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--x-muted)]">{item.description}</p>
                      {item.effectSummary && (
                        <p className="text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                          {item.effectSummary}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!usable}
                      onClick={() =>
                        activeTrainee && onUseInventoryItem?.(activeTrainee.charId, item.id)
                      }
                      className="rounded-lg bg-[var(--x-accent)] px-3 py-1.5 text-[11px] font-bold text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {!activeTrainee
                        ? 'Recruit a Trainee First'
                        : item.category === 'consumable' || item.id === 'hot-spring-ticket'
                          ? `Use on ${activeChar?.name}`
                          : `Gift to ${activeChar?.name}${isOwnPlushie ? ' (+Bonus!)' : ''}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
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
          dayNumber={dayNumber}
          dailyActions={dailyActions}
          mode={subTab}
          onTrain={onTrain}
          onRest={onRest}
          onInfirmary={onInfirmary}
          onLearnSkill={onLearnSkill}
          onEvolveSkill={onEvolveSkill}
        />
      ) : subTab === 'recreation' ? (
        <RecreationPanel
          trainer={trainer}
          trainee={activeTrainee}
          dailyActions={dailyActions}
          lastCraneSession={lastCraneSession}
          onDismissCraneSession={onDismissCraneSession}
          onRecreation={onRecreation}
          onShrine={onShrine}
          onCraneGame={onCraneGame}
          onLottery={onLottery}
        />
      ) : (
        <RaceDayPanel
          trainer={trainer}
          trainee={activeTrainee}
          dayNumber={dayNumber}
          dailyActions={dailyActions}
          epochDateKey={epochDateKey}
          lastOutcome={lastOutcome}
          onLockPaddockCall={onLockPaddockCall}
          onRunRace={onRunRace}
        />
      )}
    </div>
  );
};
