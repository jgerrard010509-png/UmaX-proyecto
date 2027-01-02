import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  Backpack,
  BatteryCharging,
  Flag,
  Globe,
  HeartHandshake,
  History,
  Loader2,
  MessageCircle,
  ScrollText,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import { getRaceGradeLabel } from '../../data/racesLorebook';
import { TRAINEE_PROFILE_BY_ID } from '../../data/trainer/traineeProfiles';
import {
  RARITY_LABELS,
  getRarityBadgeClass,
  type RecreationType,
} from '../../data/trainer/recreationData';
import type {
  CharacterRelation,
  CraneGameSessionResult,
  DailyActionState,
  InventoryItemCategory,
  RaceDayOutcome,
  ScenarioId,
  TrainerInventoryItem,
  TrainerState,
  TrainingStatKey,
} from '../../types/social';
import type { RelationshipDimensionKey } from '../../data/relationships/relationshipDimensions';
import {
  MOOD_LABELS,
  getMandatoryCareerRacesDueToday,
  getTraineeEffectiveStats,
  isNegativeRaceCondition,
  isSummerCampActive,
  isTraineeRetired,
  type PitchStyle,
} from '../../utils/trainerEngine';
import { TazunaScoutPanel } from './TazunaScoutPanel';
import { TraineeManagementPanel } from './TraineeManagementPanel';
import { RecreationPanel } from './RecreationPanel';
import { RaceDayPanel } from './RaceDayPanel';
import { CareerLogPanel } from './CareerLogPanel';
import { ItemConfirmModal } from './ItemConfirmModal';
import { RaceHistoryModal } from './RaceHistoryModal';
import { RaceBroadcastModal } from './RaceBroadcastModal';
import { ChibiCharacterSprite } from './ChibiCharacterSprite';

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
  pendingBroadcastOutcome?: RaceDayOutcome | null;
  onRevealRaceResults?: (outcome: RaceDayOutcome) => void;
  onDismissPendingBroadcast?: () => void;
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
    pitchOwnerCharId?: string | null;
    tazunaIntro: boolean;
  }) => void;
  onGenerateAiPitch?: (charId: string, pitchStyle: PitchStyle) => Promise<{ pitch: string; charId?: string } | string>;
  onTrain: (charId: string, stat: TrainingStatKey) => void;
  onRest: (charId: string) => void;
  onAdvanceDay?: () => void;
  onInfirmary: (charId: string) => void;
  onReassessInjury?: (charId: string) => void;
  onLearnSkill: (charId: string, skillId: string) => void;
  onEvolveSkill?: (charId: string, evolvedSkillId: string) => void;
  onRemoveNegativeSkill?: (charId: string, conditionId: string) => void;
  onRetireTrainee?: (charId: string, reason?: string) => void;
  onCompleteScenario?: (charId: string, scenarioId: ScenarioId) => void;
  onAdvanceRomanticScene?: (charId: string, sceneId: string, choiceId: string) => void;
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
  onCheckInvitations?: (charId: string) => void;
  onDiscussInvitation?: (charId: string, invitationId: string) => void;
  onAcceptInvitation?: (charId: string, invitationId: string) => void;
  onDeclineInvitation?: (charId: string, invitationId: string) => void;
  onExtendOverseasTrip?: (charId: string, extraDays?: number) => void;
  onReturnToJapan?: (charId: string) => void;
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
  { id: 'plushie', label: 'Plushies' },
  { id: 'consumable', label: 'Consumables' },
  { id: 'training', label: 'Training' },
  { id: 'recovery', label: 'Recovery' },
  { id: 'gift', label: 'Gifts' },
  { id: 'character-item', label: 'Character' },
  { id: 'experience', label: 'Experiences' },
  { id: 'career', label: 'Career' },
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
  pendingBroadcastOutcome = null,
  onRevealRaceResults,
  onDismissPendingBroadcast,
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
  onReassessInjury,
  onLearnSkill,
  onEvolveSkill,
  onRemoveNegativeSkill,
  onRetireTrainee,
  onCompleteScenario,
  onAdvanceRomanticScene,
  onRecreation,
  onShrine,
  onCraneGame,
  onLottery,
  onUseInventoryItem,
  onTriggerCareerEvent,
  onResolveCareerEvent,
  onLockPaddockCall,
  onRunRace,
  onCheckInvitations,
  onDiscussInvitation,
  onAcceptInvitation,
  onDeclineInvitation,
  onExtendOverseasTrip,
  onReturnToJapan,
  onScoutPoolRotated,
}) => {
  const [subTab, setSubTab] = useState<TrainerSubTab>(initialSubTab);
  const [invFilter, setInvFilter] = useState<'all' | InventoryItemCategory>('all');
  const [showMobileLog, setShowMobileLog] = useState(false);
  const [pendingConfirmItem, setPendingConfirmItem] = useState<TrainerInventoryItem | null>(null);
  const [historyModalCharId, setHistoryModalCharId] = useState<string | null>(null);
  const [broadcastOutcome, setBroadcastOutcome] = useState<RaceDayOutcome | null>(null);
  const [checkingEvent, setCheckingEvent] = useState(false);

  const initialOutcomeKey = lastOutcome ? `${lastOutcome.raceId}:${lastOutcome.recordedAt}` : null;
  const lastSeenOutcomeKeyRef = useRef<string | null>(initialOutcomeKey);
  const lastSeenPendingKeyRef = useRef<string | null>(
    pendingBroadcastOutcome ? `${pendingBroadcastOutcome.raceId}:${pendingBroadcastOutcome.recordedAt}` : null
  );

  useEffect(() => {
    if (!pendingBroadcastOutcome) {
      lastSeenPendingKeyRef.current = null;
      return;
    }
    const key = `${pendingBroadcastOutcome.raceId}:${pendingBroadcastOutcome.recordedAt}`;
    if (lastSeenPendingKeyRef.current !== key) {
      lastSeenPendingKeyRef.current = key;
      lastSeenOutcomeKeyRef.current = key;
      setBroadcastOutcome(pendingBroadcastOutcome);
    }
  }, [pendingBroadcastOutcome]);

  useEffect(() => {
    if (!lastOutcome) return;
    const key = `${lastOutcome.raceId}:${lastOutcome.recordedAt}`;
    if (lastSeenOutcomeKeyRef.current !== key) {
      lastSeenOutcomeKeyRef.current = key;
      setBroadcastOutcome(lastOutcome);
    }
  }, [lastOutcome]);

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
  const rosterCharIds = useMemo(() => traineeList.map((t) => t.charId), [traineeList]);
  const activeRelation = activeTrainee ? relations[activeTrainee.charId] : undefined;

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
  const mandatoryDueToday = useMemo(
    () => getMandatoryCareerRacesDueToday(trainer, dayNumber, epochDateKey),
    [trainer, dayNumber, epochDateKey]
  );
  const blockingMandatoryToday = useMemo(
    () => mandatoryDueToday.filter((d) => d.eligibility.code !== 'injured'),
    [mandatoryDueToday]
  );
  const allMandatoryInjuredHold =
    mandatoryDueToday.length > 0 && blockingMandatoryToday.length === 0;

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
    <div className="w-full px-3 sm:px-5 py-4">
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full space-y-4">
      {/* Header Summary + Daily Turns Bar */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-[var(--x-text)]">Tracen Trainer Hub</h2>
            <p className="text-xs text-[var(--x-muted)]">
              Day {dayNumber} · {traineeList.length} trainee
              {traineeList.length === 1 ? '' : 's'} · Hot Spring Tickets:{' '}
              {trainer.inventory.hotSpringTickets}
              {isSummerCampActive(dayNumber, epochDateKey) ? (
                <span className="ml-2 inline-flex items-center rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  Summer Camp · All Facilities Lv. 5
                </span>
              ) : null}
            </p>
          </div>
            <div className="flex flex-wrap items-center gap-2">
            {activeTrainee && (
              <button
                type="button"
                onClick={() => setHistoryModalCharId(activeTrainee.charId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                title="View complete career race history (before or after retirement)"
              >
                <History className="w-3.5 h-3.5" />
                <span>Race History</span>
              </button>
            )}
            <div className="rounded-xl border border-emerald-500/35 bg-[var(--x-bg)] px-3 py-1.5 text-center tabular-nums">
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white ${
                  blockingMandatoryToday.length > 0
                    ? 'bg-amber-600 hover:bg-amber-500'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
                title={
                  blockingMandatoryToday.length > 0
                    ? `Blocked: Mandatory career race scheduled today (${blockingMandatoryToday[0].charName}: ${blockingMandatoryToday[0].race.name})`
                    : allMandatoryInjuredHold
                      ? 'Medical Hold: advance day safely to continue recovery'
                      : 'End today, recover Energy, reset daily caps, and advance calendar'
                }
              >
                <BatteryCharging className="w-3.5 h-3.5" />
                <span>
                  {blockingMandatoryToday.length > 0
                    ? 'Next Day (Race Due!)'
                    : allMandatoryInjuredHold
                      ? 'Next Day (Medical Rest)'
                      : 'Next Day'}
                </span>
              </button>
            )}
          </div>
        </div>

        {dailyActions && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums">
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
              Special {dailyActions.specialRecreationDone || dailyActions.shrineDone || dailyActions.craneDone || dailyActions.lotteryDone ? '1/1' : '0/1'}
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

      {/* Mandatory Career Race Day Lock Banner */}
      {mandatoryDueToday.length > 0 && (
        <div className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs ${
          allMandatoryInjuredHold
            ? 'border-rose-500/45 bg-rose-500/10'
            : 'border-amber-500/50 bg-amber-500/10'
        }`}>
          <div className="flex items-start gap-2 min-w-0">
            <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${allMandatoryInjuredHold ? 'text-rose-500' : 'text-amber-500'}`} />
            <div className="space-y-0.5">
              <div className={`font-black ${allMandatoryInjuredHold ? 'text-rose-800 dark:text-rose-200' : 'text-amber-800 dark:text-amber-200'}`}>
                {allMandatoryInjuredHold
                  ? 'Mandatory Career Race Deferred (Medical Hold)'
                  : 'Mandatory Career Race Day — Day Advance Locked'}
              </div>
              <div className="text-[11px] text-[var(--x-text)]">
                <strong>{mandatoryDueToday[0].charName}</strong> had{' '}
                <strong>{mandatoryDueToday[0].race.name}</strong> (
                {getRaceGradeLabel(mandatoryDueToday[0].race.grade, mandatoryDueToday[0].race.country)} ·{' '}
                {mandatoryDueToday[0].race.country || 'Japan'})
                {allMandatoryInjuredHold
                  ? ' scheduled today, but racing is locked for recovery — Next Day / Infirmary / Wit remain available.'
                  : mandatoryDueToday[0].blockedReason
                    ? ` — Blocker: ${mandatoryDueToday[0].blockedReason}`
                    : ' today before resting, training, or advancing the calendar.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedTraineeId(mandatoryDueToday[0].charId);
              setSubTab('raceday');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white shrink-0 ${
              allMandatoryInjuredHold
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-amber-600 hover:bg-amber-500'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Go to Race Day</span>
          </button>
        </div>
      )}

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

      {/* Mobile Expandable Career Log Toggle */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileLog((v) => !v)}
          className="w-full rounded-xl border border-[var(--x-border)] bg-[var(--x-surface)] px-3.5 py-2 flex items-center justify-between text-xs font-bold text-[var(--x-text)]"
        >
          <span className="inline-flex items-center gap-1.5">
            <ScrollText className="w-4 h-4 text-sky-500" /> Career Log ({careerLog.length})
          </span>
          <span className="text-[var(--x-muted)]">{showMobileLog ? 'Hide' : 'Show'}</span>
        </button>
        {showMobileLog && (
          <div className="mt-2">
            <CareerLogPanel entries={careerLog} rosterCharIds={rosterCharIds} compact />
          </div>
        )}
      </div>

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
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <ChibiCharacterSprite
                        charId={tr.charId}
                        variant="stage"
                        size="sm"
                        expression={
                          isTraineeRetired(tr) || tr.activeConditions.length > 0
                            ? 'sad'
                            : tr.mood === 'Great'
                              ? 'happy'
                              : tr.energy <= 24
                                ? 'tired'
                                : 'idle'
                        }
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-[var(--x-text)] truncate">
                            {c?.name || tr.charId}
                          </span>
                          {tr.overseasTrip?.active && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                              <Globe className="w-2.5 h-2.5" />
                              {tr.overseasTrip.country}
                            </span>
                          )}
                          {isTraineeRetired(tr) && (
                            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                              {tr.careerStatus === 'retired-injury' ? 'Med Retired' : 'Retired'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--x-muted)] tabular-nums">
                          Mood: {MOOD_LABELS[tr.mood]} · Energy: {tr.energy}/100 · {tr.totalWins}W/
                          {tr.totalRaces}R
                          {tr.g1Wins ? ` · ${tr.g1Wins} G1` : ''}
                          {tr.internationalWins ? ` · ${tr.internationalWins} Intl` : ''}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDm(tr.charId)}
                      className="rounded-full border border-[var(--x-border)] p-1.5 text-[var(--x-muted)] hover:text-[var(--x-text)] shrink-0"
                      title={`DM ${c?.name}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-1 text-center text-[11px] tabular-nums">
                    {(() => {
                      const effective = getTraineeEffectiveStats(tr);
                      return (['speed', 'stamina', 'power', 'guts', 'wit'] as const).map((k) => {
                        const baseVal = tr.stats[k];
                        const effVal = effective[k];
                        const penalized = effVal < baseVal;
                        return (
                          <div
                            key={k}
                            title={penalized ? `Base ${baseVal} (${effVal - baseVal} penalty)` : undefined}
                            className={`rounded-lg border py-1 ${
                              penalized
                                ? 'bg-purple-500/10 border-purple-500/40'
                                : 'bg-[var(--x-bg)]/60 border-[var(--x-border)]'
                            }`}
                          >
                            <div className="text-[9px] uppercase font-bold text-[var(--x-muted)]">
                              {k.slice(0, 3)}
                            </div>
                            <div
                              className={`font-black ${
                                penalized ? 'text-purple-700 dark:text-purple-300' : 'text-[var(--x-text)]'
                              }`}
                            >
                              {effVal}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {tr.activeConditions.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tr.activeConditions.map((cond) => {
                        const neg = isNegativeRaceCondition(cond);
                        return (
                          <span
                            key={`${cond.id}-${cond.name}`}
                            className={`rounded-md border px-1.5 py-0.5 text-[10.5px] font-bold ${
                              neg
                                ? 'border-purple-500/45 bg-purple-500/10 text-purple-700 dark:text-purple-300'
                                : 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {neg ? `${cond.name} (-${cond.statPenalty || 40})` : `Care: ${cond.name}`}
                          </span>
                        );
                      })}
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
                    <button
                      type="button"
                      onClick={() => setHistoryModalCharId(tr.charId)}
                      className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                    >
                      History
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
                const usable = Boolean(activeTrainee && onUseInventoryItem);
                return (
                  <div
                    key={`${item.id}-${item.charId || 'std'}`}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                      isOwnPlushie
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-[var(--x-border)] bg-[var(--x-bg)]/40'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {item.charId && (
                            <ChibiCharacterSprite
                              charId={item.charId}
                              variant={item.id.startsWith('giant-plushie-') ? 'giant-plushie' : 'plushie'}
                              size="sm"
                              expression="happy"
                            />
                          )}
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${getRarityBadgeClass(item.rarity)}`}>
                                {RARITY_LABELS[item.rarity] || item.rarity}
                              </span>
                              {isOwnPlushie && (
                                <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                  Own Plushie ★
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-bold text-[var(--x-text)]">{item.name}</div>
                          </div>
                        </div>
                        <span className="rounded-full border border-[var(--x-border)] bg-[var(--x-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--x-text)] shrink-0 tabular-nums">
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
                      onClick={() => activeTrainee && setPendingConfirmItem(item)}
                      className="rounded-lg bg-[var(--x-accent)] px-3 py-1.5 text-[11px] font-bold text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {!activeTrainee
                        ? 'Recruit a Trainee First'
                        : item.category === 'plushie' || item.category === 'gift'
                          ? `Gift to ${activeChar?.name}${isOwnPlushie ? ' (+Bonus!)' : ''}`
                          : `Use on ${activeChar?.name}`}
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
          bond={Number(activeRelation?.affinity || 0)}
          dimensions={activeRelation?.advancedDimensions as Partial<Record<RelationshipDimensionKey, number>> | undefined}
          dayNumber={dayNumber}
          epochDateKey={epochDateKey}
          dailyActions={dailyActions}
          mandatoryDueToday={blockingMandatoryToday}
          mode={subTab}
          onTrain={onTrain}
          onRest={onRest}
          onInfirmary={onInfirmary}
          onReassessInjury={onReassessInjury}
          onLearnSkill={onLearnSkill}
          onEvolveSkill={onEvolveSkill}
          onRemoveNegativeSkill={onRemoveNegativeSkill}
          onRetireTrainee={onRetireTrainee}
          onCompleteScenario={onCompleteScenario}
          onAdvanceRomanticScene={onAdvanceRomanticScene}
          onOpenRaceHistory={() => setHistoryModalCharId(activeTrainee.charId)}
          onGoToRaceDay={() => setSubTab('raceday')}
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
          onOpenRaceHistory={() => setHistoryModalCharId(activeTrainee.charId)}
          onLockPaddockCall={onLockPaddockCall}
          onRunRace={onRunRace}
          onCheckInvitations={onCheckInvitations}
          onDiscussInvitation={onDiscussInvitation}
          onAcceptInvitation={onAcceptInvitation}
          onDeclineInvitation={onDeclineInvitation}
          onExtendOverseasTrip={onExtendOverseasTrip}
          onReturnToJapan={onReturnToJapan}
          onWatchReplay={(outcome) => setBroadcastOutcome(outcome)}
        />
      )}
        </div>

        {/* Right-side sticky Career Log sidebar on desktop */}
        <div className="hidden lg:block lg:w-80 xl:w-96 shrink-0">
          <CareerLogPanel entries={careerLog} rosterCharIds={rosterCharIds} />
        </div>
      </div>

      {/* Confirmation modal previewing item effects before using/gifting */}
      {activeTrainee && (
        <ItemConfirmModal
          item={pendingConfirmItem}
          targetCharId={activeTrainee.charId}
          onCancel={() => setPendingConfirmItem(null)}
          onConfirm={() => {
            if (pendingConfirmItem && activeTrainee) {
              onUseInventoryItem?.(activeTrainee.charId, pendingConfirmItem.id);
            }
            setPendingConfirmItem(null);
          }}
        />
      )}

      {/* Career Race History Modal (accessible BEFORE & AFTER retirement) */}
      <RaceHistoryModal
        trainee={historyModalCharId ? trainer.trainees[historyModalCharId] || null : null}
        onClose={() => setHistoryModalCharId(null)}
      />

      {/* Cinematic Umamusume Race Broadcast Modal */}
      <RaceBroadcastModal
        outcome={broadcastOutcome}
        onRevealResults={onRevealRaceResults}
        onClose={() => {
          setBroadcastOutcome(null);
          onDismissPendingBroadcast?.();
        }}
      />
    </div>
  );
};
