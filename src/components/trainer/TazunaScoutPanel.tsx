import React, { useMemo, useState } from 'react';
import { Award, MessageCircle, Search, ShieldAlert, Sparkles, UserPlus } from 'lucide-react';
import { getCharacterById } from '../../data/characters';
import {
  TAZUNA_DEFAULT_RECOMMENDATIONS,
  TRAINEE_PROFILES_LIST,
  getDifficultyBadgeColor,
} from '../../data/trainer/traineeProfiles';
import type { CharacterRelation, TrainerState } from '../../types/social';
import {
  buildTazunaInquiryAnswer,
  type PitchStyle,
} from '../../utils/trainerEngine';

interface TazunaScoutPanelProps {
  trainer: TrainerState;
  relations: Record<string, CharacterRelation>;
  onAttemptRecruit: (params: {
    charId: string;
    pitchStyle: PitchStyle;
    pitchNote: string;
    tazunaIntro: boolean;
  }) => void;
  onOpenDm: (charId: string) => void;
  onSendTazunaAnswerToDm: (charId: string, answer: string) => void;
}

const PITCH_STYLES: Array<{ id: PitchStyle; label: string; hint: string }> = [
  { id: 'sincere', label: 'Sincere', hint: 'Heartfelt, warm & supportive' },
  { id: 'ambitious', label: 'Ambitious', hint: 'Bold championship standards' },
  { id: 'analytical', label: 'Analytical', hint: 'Data, pacing & schedules' },
  { id: 'gentle', label: 'Gentle', hint: 'Patient, calm & unhurried' },
  { id: 'bold', label: 'Bold', hint: 'Fearless swagger & excitement' },
];

export const TazunaScoutPanel: React.FC<TazunaScoutPanelProps> = ({
  trainer,
  relations,
  onAttemptRecruit,
  onOpenDm,
  onSendTazunaAnswerToDm,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCharId, setSelectedCharId] = useState<string>('gentildonna');
  const [pitchStyle, setPitchStyle] = useState<PitchStyle>('sincere');
  const [pitchNote, setPitchNote] = useState('');
  const [lastInquiry, setLastInquiry] = useState<{ charId: string; answer: string } | null>(null);

  const filteredProfiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TRAINEE_PROFILES_LIST;
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.difficulty.toLowerCase().includes(q) ||
        p.tazunaNote.toLowerCase().includes(q)
    );
  }, [query]);

  const selectedProfile = useMemo(
    () => TRAINEE_PROFILES_LIST.find((p) => p.charId === selectedCharId) || TRAINEE_PROFILES_LIST[0],
    [selectedCharId]
  );

  const selectedChar = selectedProfile ? getCharacterById(selectedProfile.charId) : undefined;
  const selectedBond = selectedProfile ? Number(relations[selectedProfile.charId]?.affinity || 0) : 0;
  const isAlreadyTrainee = selectedProfile ? Boolean(trainer.trainees[selectedProfile.charId]) : false;
  const prevAttempt = selectedProfile ? trainer.scoutAttempts[selectedProfile.charId] : undefined;

  const handleAskTazuna = (charId: string) => {
    const bond = Number(relations[charId]?.affinity || 0);
    const res = buildTazunaInquiryAnswer(charId, bond, trainer.reputation);
    setLastInquiry({ charId, answer: res.answer });
  };

  return (
    <div className="space-y-4">
      {/* Tazuna Welcome / Quick Guidance Card */}
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="w-4 h-4" />
              <span>Tazuna Hayakawa · Academy Secretary</span>
            </div>
            <p className="text-xs text-[var(--x-muted)] mt-1 leading-relaxed">
              Every Umamusume has her own temperament, aptitudes, and expectations. Following an Uma
              on UmaX does not automatically make her your trainee — ask me for insights, request an
              introduction, or pitch directly below!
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

        <div className="flex flex-wrap gap-2">
          {TAZUNA_DEFAULT_RECOMMENDATIONS.map((id) => {
            const c = getCharacterById(id);
            if (!c) return null;
            const signed = Boolean(trainer.trainees[id]);
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedCharId(id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                  selectedCharId === id
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : signed
                      ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                      : 'border-[var(--x-border)] text-[var(--x-text)] hover:border-emerald-500/50'
                }`}
              >
                {c.name}
                {signed ? ' ✓' : ''}
              </button>
            );
          })}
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
        <div className="rounded-2xl border border-[var(--x-border)] bg-[var(--x-surface)] p-4 space-y-4">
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
                    On Your Team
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

          <p className="text-xs text-[var(--x-text)] leading-relaxed bg-[var(--x-bg)]/60 rounded-xl p-3 border border-[var(--x-border)]">
            {selectedProfile.recruitmentExpectation}
          </p>

          {/* Compact Aptitude Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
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

          {prevAttempt && !isAlreadyTrainee && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Last attempt ({prevAttempt.lastOutcome}): {prevAttempt.lastReason || 'Needs more trust.'}
              </span>
            </div>
          )}

          {!isAlreadyTrainee && (
            <div className="space-y-3 pt-1">
              <div>
                <div className="text-xs font-semibold text-[var(--x-muted)] mb-1.5">
                  Choose Your Recruitment Approach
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
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                value={pitchNote}
                onChange={(e) => setPitchNote(e.target.value)}
                placeholder={`Write a personal pitch to ${selectedChar.name} (optional — thoughtful notes boost your odds)...`}
                className="w-full rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-3 py-2 text-sm text-[var(--x-text)] placeholder:text-[var(--x-muted)] focus:outline-none focus:border-[var(--x-accent)]"
              />

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAttemptRecruit({
                      charId: selectedProfile.charId,
                      pitchStyle,
                      pitchNote,
                      tazunaIntro: true,
                    });
                    setPitchNote('');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Award className="w-4 h-4" />
                  <span>Pitch with Tazuna Intro (+Bonus)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAttemptRecruit({
                      charId: selectedProfile.charId,
                      pitchStyle,
                      pitchNote,
                      tazunaIntro: false,
                    });
                    setPitchNote('');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] px-4 py-2.5 text-xs font-bold text-[var(--x-text)] hover:bg-[var(--x-hover)]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Direct Recruitment Pitch</span>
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
            placeholder="Search Uma Musume by name or difficulty (e.g. Gentildonna, Ikuno)..."
            className="w-full rounded-xl border border-[var(--x-border)] bg-[var(--x-bg)] pl-9 pr-3 py-2 text-sm text-[var(--x-text)] placeholder:text-[var(--x-muted)] focus:outline-none focus:border-[var(--x-accent)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {filteredProfiles.map((p) => {
            const signed = Boolean(trainer.trainees[p.charId]);
            const isActive = p.charId === selectedCharId;
            return (
              <button
                key={p.charId}
                type="button"
                onClick={() => setSelectedCharId(p.charId)}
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
                    {signed ? 'Trainee' : p.difficulty}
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
      </div>
    </div>
  );
};
