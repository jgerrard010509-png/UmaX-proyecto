import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  UserPlus,
  Wand2,
} from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  TRAINEE_PROFILES_LIST,
  getDifficultyBadgeColor,
  selectRotatingScoutPool,
  type RecruitmentDifficulty,
} from '../../data/trainer/traineeProfiles';
import { getScoutObjectivesPreview } from '../../data/trainer/characterObjectives';
import type { CharacterRelation, TrainerState } from '../../types/social';
import {
  buildTazunaInquiryAnswer,
  isTraineeRetired,
  previewRecruitmentChance,
  validatePitchCharacterMatch,
  type PitchStyle,
} from '../../utils/trainerEngine';

interface TazunaScoutPanelProps {
  trainer: TrainerState;
  relations: Record<string, CharacterRelation>;
  dayNumber: number;
  onAttemptRecruit: (params: {
    charId: string;
    pitchStyle: PitchStyle;
    pitchNote: string;
    pitchOwnerCharId?: string | null;
    tazunaIntro: boolean;
  }) => void;
  onGenerateAiPitch?: (charId: string, pitchStyle: PitchStyle) => Promise<{ pitch: string; charId?: string } | string>;
  onOpenDm: (charId: string) => void;
  onSendTazunaAnswerToDm: (charId: string, answer: string) => void;
  onScoutPoolRotated?: (poolIds: string[], nextRefreshCount: number) => void;
}

const PITCH_STYLES: Array<{ id: PitchStyle; label: string; hint: string }> = [
  { id: 'sincere', label: 'Sincere', hint: 'Heartfelt, warm & supportive' },
  { id: 'ambitious', label: 'Ambitious', hint: 'Bold championship standards' },
  { id: 'analytical', label: 'Analytical', hint: 'Data, pacing & schedules' },
  { id: 'gentle', label: 'Gentle', hint: 'Patient, calm & unhurried' },
  { id: 'bold', label: 'Bold', hint: 'Fearless swagger & excitement' },
];

const DIFFICULTY_FILTERS: Array<{ id: 'all' | RecruitmentDifficulty; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'approachable', label: 'Approachable' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'selective', label: 'Selective' },
  { id: 'demanding', label: 'Demanding' },
  { id: 'exceptional', label: 'Exceptional' },
];

export const TazunaScoutPanel: React.FC<TazunaScoutPanelProps> = ({
  trainer,
  relations,
  dayNumber,
  onAttemptRecruit,
  onGenerateAiPitch,
  onOpenDm,
  onSendTazunaAnswerToDm,
  onScoutPoolRotated,
}) => {
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | RecruitmentDifficulty>('all');
  const [scoutPoolIds, setScoutPoolIds] = useState<string[]>([]);
  const [localRefreshCount, setLocalRefreshCount] = useState<number>(trainer.scoutRefreshCount || 0);
  const [selectedCharId, setSelectedCharId] = useState<string>('');
  const [pitchStyle, setPitchStyle] = useState<PitchStyle>('sincere');
  const [pitchNote, setPitchNote] = useState('');
  const [pitchOwnerCharId, setPitchOwnerCharId] = useState<string | null>(null);
  const [generatingPitch, setGeneratingPitch] = useState(false);
  const [pitchError, setPitchError] = useState<string | null>(null);
  const [lastInquiry, setLastInquiry] = useState<{ charId: string; answer: string } | null>(null);
  const didRotateOnMountRef = useRef(false);
  const scoutingCardRef = useRef<HTMLDivElement | null>(null);

  const rotateScoutList = (previousIds: string[], currentRefresh: number) => {
    const result = selectRotatingScoutPool({
      recruitedIds: Object.keys(trainer.trainees),
      reputation: trainer.reputation,
      previousPoolIds: previousIds,
      refreshCount: currentRefresh,
      size: 6,
    });
    setScoutPoolIds(result.poolIds);
    setLocalRefreshCount(result.nextRefreshCount);
    setSelectedCharId((prev) =>
      prev && !trainer.trainees[prev] ? prev : result.poolIds[0] || TRAINEE_PROFILES_LIST[0]?.charId || ''
    );
    onScoutPoolRotated?.(result.poolIds, result.nextRefreshCount);
  };

  useEffect(() => {
    if (didRotateOnMountRef.current) return;
    didRotateOnMountRef.current = true;
    rotateScoutList(trainer.lastScoutPoolIds || [], trainer.scoutRefreshCount || 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectCharacter = (charId: string, scrollIntoView = false) => {
    setSelectedCharId(charId);
    setPitchError(null);
    const prof = TRAINEE_PROFILES_LIST.find((p) => p.charId === charId);
    if (prof) {
      setPitchStyle(prof.preferredPitchStyle);
    }
    if (scrollIntoView) {
      requestAnimationFrame(() => {
        scoutingCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const scoutPoolProfiles = useMemo(
    () =>
      scoutPoolIds
        .map((id) => TRAINEE_PROFILES_LIST.find((p) => p.charId === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p && !trainer.trainees[p.charId])),
    [scoutPoolIds, trainer.trainees]
  );

  const filteredProfiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRAINEE_PROFILES_LIST.filter((p) => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.difficulty.toLowerCase().includes(q);
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [query, difficultyFilter]);

  const selectedProfile = useMemo(
    () => TRAINEE_PROFILES_LIST.find((p) => p.charId === selectedCharId) || TRAINEE_PROFILES_LIST[0],
    [selectedCharId]
  );

  const selectedChar = selectedProfile ? getCharacterById(selectedProfile.charId) : undefined;
  const selectedObjectives = selectedProfile ? getScoutObjectivesPreview(selectedProfile.charId) : undefined;
  const selectedBond = selectedProfile ? Number(relations[selectedProfile.charId]?.affinity || 0) : 0;
  const existingRecord = selectedProfile ? trainer.trainees[selectedProfile.charId] : undefined;
  const isAlreadyTrainee = Boolean(existingRecord);
  const isSelectedRetired = isTraineeRetired(existingRecord);
  const prevAttempt = selectedProfile ? trainer.scoutAttempts[selectedProfile.charId] : undefined;

  const pitchMatch = useMemo(
    () =>
      selectedProfile
        ? validatePitchCharacterMatch({
            selectedCharId: selectedProfile.charId,
            pitchOwnerCharId,
            pitchNote,
          })
        : { ok: true, mismatch: false },
    [selectedProfile, pitchOwnerCharId, pitchNote]
  );

  const directPreview = useMemo(() => {
    if (!selectedChar) return null;
    return previewRecruitmentChance({
      char: selectedChar,
      bond: selectedBond,
      reputation: trainer.reputation,
      pitchStyle,
      pitchNote,
      pitchOwnerCharId,
      tazunaIntro: false,
      existingTraineeIds: Object.keys(trainer.trainees),
      alreadyRecruited: isAlreadyTrainee,
      previousAttempts: prevAttempt?.attempts || 0,
      lastAttemptDay: prevAttempt?.lastDay,
      currentDay: dayNumber,
    });
  }, [
    selectedChar,
    selectedBond,
    trainer.reputation,
    pitchStyle,
    pitchNote,
    trainer.trainees,
    isAlreadyTrainee,
    prevAttempt,
    dayNumber,
  ]);

  const introPreview = useMemo(() => {
    if (!selectedChar) return null;
    return previewRecruitmentChance({
      char: selectedChar,
      bond: selectedBond,
      reputation: trainer.reputation,
      pitchStyle,
      pitchNote,
      tazunaIntro: true,
      existingTraineeIds: Object.keys(trainer.trainees),
      alreadyRecruited: isAlreadyTrainee,
      previousAttempts: prevAttempt?.attempts || 0,
      lastAttemptDay: prevAttempt?.lastDay,
      currentDay: dayNumber,
    });
  }, [
    selectedChar,
    selectedBond,
    trainer.reputation,
    pitchStyle,
    pitchNote,
    trainer.trainees,
    isAlreadyTrainee,
    prevAttempt,
    dayNumber,
  ]);

  const isOnCooldown = Boolean(
    !isAlreadyTrainee &&
      prevAttempt &&
      (prevAttempt.attempts || 0) >= 1 &&
      dayNumber < (prevAttempt.lastDay || 0) + 1
  );

  const handleAskTazuna = (charId: string) => {
    const bond = Number(relations[charId]?.affinity || 0);
    const res = buildTazunaInquiryAnswer(charId, bond, trainer.reputation);
    setLastInquiry({ charId, answer: res.answer });
  };

  const handleGeneratePitchClick = async () => {
    if (!selectedProfile || !onGenerateAiPitch) return;
    setGeneratingPitch(true);
    setPitchError(null);
    try {
      const res = await onGenerateAiPitch(selectedProfile.charId, pitchStyle);
      const draft = typeof res === 'string' ? res : res.pitch;
      const ownerId = typeof res === 'string' ? selectedProfile.charId : res.charId || selectedProfile.charId;
      if (draft) {
        setPitchNote(draft);
        setPitchOwnerCharId(ownerId);
      }
    } catch (err) {
      setPitchError(err instanceof Error ? err.message : 'Could not draft pitch right now.');
    } finally {
      setGeneratingPitch(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Tazuna Welcome / Quick Guidance Card */}
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Tazuna Hayakawa · Academy Secretary</span>
            </div>
            <p className="text-xs text-[var(--x-muted)] mt-1 leading-relaxed">
              Every Umamusume has her own temperament, aptitudes, and standards. Following an Uma on
              UmaX does not sign her — ask me for insights, draft a thoughtful pitch, or request a
              modest introduction (+6% odds).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDm('tazuna-hayakawa')}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>DM Tazuna</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-700/90 dark:text-emerald-300/90">
            Featured Rotation · Day {dayNumber} · Rep {Math.round(trainer.reputation)}
          </span>
          <button
            type="button"
            onClick={() => rotateScoutList(scoutPoolIds, localRefreshCount)}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-[var(--x-bg)] px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh Scout List</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {scoutPoolProfiles.map((p) => {
            const c = getCharacterById(p.charId);
            if (!c) return null;
            return (
              <button
                key={p.charId}
                type="button"
                onClick={() => handleSelectCharacter(p.charId, true)}
                className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                  selectedCharId === p.charId
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'border-[var(--x-border)] text-[var(--x-text)] hover:border-emerald-500/50'
                }`}
              >
                {c.name}
                <span className="ml-1 opacity-75 text-[10px] uppercase">{p.difficulty}</span>
              </button>
            );
          })}
          {scoutPoolProfiles.length === 0 && (
            <span className="text-xs text-[var(--x-muted)]">
              Tap Refresh Scout List to pull fresh unrecruited prospects.
            </span>
          )}
        </div>
      </div>

      {/* Tazuna's Live Answer */}
      {lastInquiry && (
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              Tazuna’s Scouting Note
            </span>
            <button
              type="button"
              onClick={() => onSendTazunaAnswerToDm(lastInquiry.charId, lastInquiry.answer)}
              className="text-xs font-semibold text-[var(--x-accent)] hover:underline"
            >
              Save to Tazuna DM
            </button>
          </div>
          <p className="text-sm text-[var(--x-text)] leading-relaxed">{lastInquiry.answer}</p>
        </div>
      )}

      {/* Selected Umamusume Scouting Card */}
      {selectedProfile && selectedChar && (
        <div
          ref={scoutingCardRef}
          className="scroll-mt-20 rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[var(--x-text)]">{selectedChar.name}</h3>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase ${getDifficultyBadgeColor(
                    selectedProfile.difficulty
                  )}`}
                >
                  {selectedProfile.difficulty}
                </span>
                {isAlreadyTrainee && (
                  <span className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold">
                    {isSelectedRetired ? 'Retired / Post-Career' : 'On Your Team'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--x-muted)] mt-1">
                {selectedChar.runningStyle} · {selectedChar.dorm} · Current Bond{' '}
                <strong className="text-[var(--x-text)]">{selectedBond.toFixed(1)}</strong> (Needs ~
                {selectedProfile.minBondRequired}) · Trainer Rep{' '}
                <strong className="text-[var(--x-text)]">{Math.round(trainer.reputation)}</strong>{' '}
                (Needs ~{selectedProfile.minReputationRequired})
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleAskTazuna(selectedProfile.charId)}
              className="rounded-xl border border-[var(--x-border)] px-3 py-1.5 text-xs font-semibold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
            >
              Ask Tazuna About Her
            </button>
          </div>

          <div className="space-y-2 rounded-xl bg-[var(--x-bg)]/60 p-3 border border-[var(--x-border)] text-xs leading-relaxed">
            <p className="text-[var(--x-text)]">{selectedProfile.recruitmentExpectation}</p>
            <p className="text-[var(--x-muted)]">
              <strong className="text-[var(--x-text)]">Tier rationale:</strong>{' '}
              {selectedProfile.tierRationale}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2">
                <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  What helps earn her trust
                </div>
                <p className="text-[var(--x-text)] mt-0.5">{selectedProfile.acceptTriggers}</p>
              </div>
              <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-2">
                <div className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                  What pushes her away
                </div>
                <p className="text-[var(--x-text)] mt-0.5">{selectedProfile.refusalTriggers}</p>
              </div>
            </div>
            <p className="text-[var(--x-muted)]">
              <strong className="text-[var(--x-text)]">Show her:</strong>{' '}
              {selectedProfile.trainerShouldDemonstrate}
            </p>
          </div>

          {/* Compact Aptitude Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
            {(
              [
                ['Turf', selectedProfile.aptitudes.turf],
                ['Dirt', selectedProfile.aptitudes.dirt],
                ['Sprint', selectedProfile.aptitudes.sprint],
                ['Mile', selectedProfile.aptitudes.mile],
                ['Med', selectedProfile.aptitudes.medium],
                ['Long', selectedProfile.aptitudes.long],
              ] as const
            ).map(([label, rank]) => (
              <div
                key={label}
                className="rounded-xl border border-[var(--x-border)] py-1.5 px-2 bg-[var(--x-bg)]/40"
              >
                <div className="text-[10px] font-semibold uppercase text-[var(--x-muted)]">
                  {label}
                </div>
                <div
                  className={`text-sm font-black ${
                    rank === 'A' || rank === 'S'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : rank === 'B' || rank === 'C'
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-[var(--x-muted)]'
                  }`}
                >
                  {rank}
                </div>
              </div>
            ))}
          </div>

          {/* Recruitment Preview: Career/Personal Goals, Rivalries & Challenges */}
          {selectedObjectives && (
            <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <p className="font-bold text-[var(--x-text)]">
                  Career Goals ({selectedObjectives.career.length})
                </p>
                <ul className="space-y-1 text-[11px] text-[var(--x-muted)]">
                  {selectedObjectives.career.map((o) => (
                    <li key={o.id} className="space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <span>• {o.title}</span>
                        {o.isMandatory && (
                          <span className="shrink-0 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                            Mandatory
                          </span>
                        )}
                      </div>
                      {o.historicalNote && (
                        <p className="text-[10px] text-amber-700/90 dark:text-amber-300/90 pl-2.5 leading-snug">
                          {o.historicalNote}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="font-bold text-[var(--x-text)] mb-1">
                    Personal Goals ({selectedObjectives.personal.length})
                  </p>
                  <ul className="space-y-1.5 text-[11px]">
                    {selectedObjectives.personal.map((goal) => (
                      <li
                        key={goal.id}
                        className="rounded-lg border border-[var(--x-border)] bg-[var(--x-surface)]/70 px-2.5 py-1.5 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--x-text)]">{goal.title}</span>
                          {typeof goal.progressTarget === 'number' && goal.progressTarget > 0 && (
                            <span className="shrink-0 text-[10px] font-semibold text-[var(--x-muted)] tabular-nums">
                              0/{goal.progressTarget}
                            </span>
                          )}
                        </div>
                        <p className="text-[10.5px] text-[var(--x-muted)] leading-snug">
                          {goal.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
                {selectedObjectives.keyRivalNames.length > 0 && (
                  <p className="text-[11px] text-[var(--x-muted)] pt-0.5">
                    <strong className="text-[var(--x-text)]">Rivals:</strong>{' '}
                    {selectedObjectives.keyRivalNames.join(', ')}
                  </p>
                )}
              </div>
            </div>
          )}

          {prevAttempt && !isAlreadyTrainee && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Attempts: <strong>{prevAttempt.attempts}</strong> · Last ({prevAttempt.lastOutcome},
                Day {prevAttempt.lastDay}): {prevAttempt.lastReason || 'Needs more trust.'}
                {isOnCooldown && ` · Cooldown until Day ${(prevAttempt.lastDay || 0) + 1}.`}
              </span>
            </div>
          )}

          {!isAlreadyTrainee && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-[var(--x-muted)]">
                  Choose Your Recruitment Approach
                </div>
                {directPreview && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                      pitchNote.trim().length === 0
                        ? 'border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                        : pitchNote.trim().length < 20
                          ? 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {directPreview.pitchQualityLabel}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PITCH_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setPitchStyle(style.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      pitchStyle === style.id
                        ? 'bg-[var(--x-accent)] text-white border-[var(--x-accent)]'
                        : 'border-[var(--x-border)] text-[var(--x-text)] hover:bg-[var(--x-hover)]'
                    }`}
                    title={style.hint}
                  >
                    {style.label}
                    {selectedProfile.preferredPitchStyle === style.id ? ' ★' : ''}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--x-muted)]">
                    Personal Pitch ({pitchNote.trim().length} chars)
                  </span>
                  {onGenerateAiPitch && (
                    <button
                      type="button"
                      disabled={generatingPitch}
                      onClick={() => void handleGeneratePitchClick()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--x-accent)]/40 bg-[var(--x-accent)]/10 px-3 py-1 text-[11px] font-bold text-[var(--x-accent)] hover:bg-[var(--x-accent)]/20 disabled:opacity-50"
                    >
                      {generatingPitch ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Wand2 className="w-3 h-3" />
                      )}
                      <span>{generatingPitch ? 'Drafting...' : 'Generate AI Pitch'}</span>
                    </button>
                  )}
                </div>

                {pitchMatch.mismatch && (
                  <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{pitchMatch.reason}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPitchNote('');
                          setPitchOwnerCharId(null);
                        }}
                        className="rounded-lg border border-amber-500/40 bg-[var(--x-bg)] px-2 py-1 text-[11px] font-bold hover:bg-amber-500/10"
                      >
                        Clear Pitch
                      </button>
                      {onGenerateAiPitch && (
                        <button
                          type="button"
                          disabled={generatingPitch}
                          onClick={() => void handleGeneratePitchClick()}
                          className="rounded-lg bg-amber-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-amber-500 disabled:opacity-50"
                        >
                          Regenerate for {selectedChar.name}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <textarea
                  rows={3}
                  value={pitchNote}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPitchNote(next);
                    if (!next.trim()) {
                      setPitchOwnerCharId(null);
                    } else if (!pitchOwnerCharId && selectedProfile) {
                      setPitchOwnerCharId(selectedProfile.charId);
                    }
                  }}
                  placeholder={`Write a personal pitch tailored to ${selectedChar.name}, or tap Generate AI Pitch.`}
                  className="w-full rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-3 py-2 text-sm text-[var(--x-text)] placeholder:text-[var(--x-muted)] focus:outline-none focus:border-[var(--x-accent)]"
                />
                {pitchError && (
                  <div className="text-[11px] text-rose-600 dark:text-rose-400">{pitchError}</div>
                )}
              </div>

              {/* Estimated Odds Readout */}
              {directPreview && introPreview && (
                <div className="rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)]/50 px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2">
                  {directPreview.blockedReason ? (
                    <span className="text-amber-700 dark:text-amber-300 font-semibold">
                      {directPreview.blockedReason}
                    </span>
                  ) : (
                    <>
                      <span className="text-[var(--x-muted)]">
                        Est. Direct Odds:{' '}
                        <strong className="text-[var(--x-text)]">
                          {directPreview.chancePercent}%
                        </strong>
                      </span>
                      <span className="text-[var(--x-muted)]">
                        Est. w/ Tazuna Intro:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {introPreview.chancePercent}%
                        </strong>
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={isOnCooldown || pitchMatch.mismatch}
                  onClick={() => {
                    onAttemptRecruit({
                      charId: selectedProfile.charId,
                      pitchStyle,
                      pitchNote,
                      pitchOwnerCharId,
                      tazunaIntro: true,
                    });
                    setPitchNote('');
                    setPitchOwnerCharId(null);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Award className="w-4 h-4" />
                  <span>
                    {pitchMatch.mismatch
                      ? 'Fix Pitch Mismatch First'
                      : isOnCooldown
                        ? 'Cooldown Active'
                        : 'Pitch with Tazuna Intro (+6%)'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isOnCooldown || pitchMatch.mismatch}
                  onClick={() => {
                    onAttemptRecruit({
                      charId: selectedProfile.charId,
                      pitchStyle,
                      pitchNote,
                      pitchOwnerCharId,
                      tazunaIntro: false,
                    });
                    setPitchNote('');
                    setPitchOwnerCharId(null);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-4 py-2.5 text-xs font-bold text-[var(--x-text)] hover:bg-[var(--x-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{pitchMatch.mismatch ? 'Pitch Mismatch' : isOnCooldown ? 'Try Next Day' : 'Direct Recruitment Pitch'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Searchable A–Z Recruitable Uma Registry (NPCs strictly excluded!) */}
      <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[var(--x-text)]">
            Eligible Umamusume (A–Z · {filteredProfiles.length})
          </h4>
          <span className="text-[11px] text-[var(--x-muted)]">Staff & NPCs excluded</span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[var(--x-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Umamusume by name (e.g. Gentildonna, Rice Shower, Ikuno)..."
            aria-label="Search Umamusume by name"
            className="w-full rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] pl-9 pr-3 py-2 text-sm text-[var(--x-text)] placeholder:text-[var(--x-muted)] focus:outline-none focus:border-[var(--x-accent)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by recruitment difficulty">
          {DIFFICULTY_FILTERS.map((f) => {
            const active = difficultyFilter === f.id;
            const count =
              f.id === 'all'
                ? TRAINEE_PROFILES_LIST.length
                : TRAINEE_PROFILES_LIST.filter((p) => p.difficulty === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setDifficultyFilter(f.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[var(--x-accent)] text-white border-[var(--x-accent)]'
                    : 'border-[var(--x-border)] text-[var(--x-muted)] hover:text-[var(--x-text)] hover:bg-[var(--x-hover)]'
                }`}
              >
                {f.label} <span className="opacity-75">{count}</span>
              </button>
            );
          })}
        </div>

        {filteredProfiles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--x-border)] p-4 text-center space-y-2">
            <p className="text-xs text-[var(--x-muted)]">
              No Umamusume match your current search and difficulty filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDifficultyFilter('all');
              }}
              className="rounded-full border border-[var(--x-border)] px-3 py-1 text-xs font-semibold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filteredProfiles.map((p) => {
              const signed = Boolean(trainer.trainees[p.charId]);
              const isActive = p.charId === selectedCharId;
              return (
                <button
                  key={p.charId}
                  type="button"
                  onClick={() => handleSelectCharacter(p.charId, true)}
                  className={`text-left rounded-xl border p-2.5 transition ${
                    isActive
                      ? 'border-[var(--x-accent)] bg-[var(--x-accent)]/10'
                      : 'border-[var(--x-border)] hover:bg-[var(--x-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--x-text)] truncate">{p.name}</span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${getDifficultyBadgeColor(
                        p.difficulty
                      )}`}
                    >
                      {signed
                        ? isTraineeRetired(trainer.trainees[p.charId])
                          ? 'Retired'
                          : 'Trainee'
                        : p.difficulty}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--x-muted)] mt-0.5 truncate">
                    Bond {Number(relations[p.charId]?.affinity || 0).toFixed(0)}/{p.minBondRequired} ·
                    Rep {Math.round(trainer.reputation)}/{p.minReputationRequired}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
