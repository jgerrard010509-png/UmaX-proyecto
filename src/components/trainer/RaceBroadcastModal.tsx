import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  FastForward,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { RaceDayOutcome } from '../../types/social';
import {
  buildRaceBroadcastPlan,
  formatRaceClock,
  sampleRaceFrame,
  type RaceCameraAngle,
} from '../../utils/raceSimulationTimeline';
import {
  playFinishBellCue,
  playGatesOpenCue,
  playSkillActivationCue,
} from './race/RaceAudio';
import { RaceCourseMinimap } from './race/RaceCourseMinimap';
import { RaceResultsBoard } from './race/RaceResultsBoard';
import { RaceTrackStage } from './race/RaceTrackStage';
import { VictoryCeremonyView } from './race/VictoryCeremonyView';
import { buildVictoryCeremonyPlan } from '../../utils/victoryCeremony';

interface RaceBroadcastModalProps {
  outcome: RaceDayOutcome | null;
  onClose: () => void;
  onRevealResults?: (outcome: RaceDayOutcome) => void;
}

const CAMERA_OPTIONS: Array<{ id: RaceCameraAngle | 'auto'; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'side', label: 'Side' },
  { id: 'front', label: 'Front' },
  { id: 'corner', label: 'Corner' },
  { id: 'wide', label: 'Wide' },
  { id: 'finish', label: 'Finish' },
];

const SPEED_OPTIONS: Array<1 | 2 | 4> = [1, 2, 4];

type BroadcastStage = 'race' | 'victory-lap' | 'ceremony' | 'results';

/**
 * Full-screen responsive Umamusume Race Broadcast Modal.
 * Sequence: live race -> victory lap -> ceremony -> authoritative results.
 * Never re-rolls placements or alters rewards; Skip Race jumps straight to results.
 */
export const RaceBroadcastModal: React.FC<RaceBroadcastModalProps> = ({
  outcome,
  onClose,
  onRevealResults,
}) => {
  const plan = useMemo(() => (outcome ? buildRaceBroadcastPlan(outcome) : null), [outcome]);
  const ceremonyPlan = useMemo(
    () => (plan ? buildVictoryCeremonyPlan(plan) : null),
    [plan]
  );

  const [normalizedTime, setNormalizedTime] = useState(0);
  const [victoryLapProgress, setVictoryLapProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [cameraMode, setCameraMode] = useState<RaceCameraAngle | 'auto'>('auto');
  const [stage, setStage] = useState<BroadcastStage>('race');
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lastTickRef = useRef<number | null>(null);
  const firedCuesRef = useRef<Set<string>>(new Set());
  const revealedKeysRef = useRef<Set<string>>(new Set());

  const revealResultsOnce = (target: RaceDayOutcome | null) => {
    if (!target || !onRevealResults) return;
    const key = `${target.charId}:${target.raceId}:${target.recordedAt}`;
    if (revealedKeysRef.current.has(key)) return;
    revealedKeysRef.current.add(key);
    onRevealResults(target);
  };

  // Reset cleanly whenever a new race outcome opens
  useEffect(() => {
    if (!outcome) return;
    setNormalizedTime(0);
    setVictoryLapProgress(0);
    setIsPlaying(true);
    setStage('race');
    setCameraMode('auto');
    lastTickRef.current = null;
    firedCuesRef.current = new Set();
  }, [outcome]);

  // Reveal authoritative results ONLY once the live race finishes or user skips out of race stage
  useEffect(() => {
    if (!outcome) return;
    if (stage !== 'race') {
      revealResultsOnce(outcome);
    }
  }, [outcome, stage]);

  // Responsive viewport & prefers-reduced-motion checks
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateSize = () => setIsCompactViewport(window.innerWidth < 640);
    updateSize();
    window.addEventListener('resize', updateSize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    return () => {
      window.removeEventListener('resize', updateSize);
      mq.removeEventListener?.('change', onMq);
    };
  }, []);

  // Main requestAnimationFrame loop for live race playback
  useEffect(() => {
    if (!plan || !isPlaying || stage !== 'race') {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const dtSec = Math.min(0.1, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      setNormalizedTime((prev) => {
        const next = Math.min(1, prev + (dtSec * speed) / plan.durationSeconds);

        if (!muted) {
          if (prev < 0.048 && next >= 0.048 && !firedCuesRef.current.has('gates')) {
            firedCuesRef.current.add('gates');
            playGatesOpenCue();
          }
          for (const cue of plan.skillCues) {
            if (prev < cue.startTime && next >= cue.startTime && !firedCuesRef.current.has(cue.id)) {
              firedCuesRef.current.add(cue.id);
              playSkillActivationCue(cue.isEvolved);
            }
          }
          if (prev < plan.finishLineTime && next >= plan.finishLineTime && !firedCuesRef.current.has('finish')) {
            firedCuesRef.current.add('finish');
            playFinishBellCue(plan.outcome.status === 'won');
          }
        }

        if (next >= 1) {
          setIsPlaying(false);
          setVictoryLapProgress(0);
          setTimeout(() => setStage('victory-lap'), reducedMotion ? 150 : 600);
        }
        return next;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [plan, isPlaying, speed, stage, muted, reducedMotion]);

  // Victory Lap parade timer before opening the Victory Ceremony
  useEffect(() => {
    if (!plan || stage !== 'victory-lap') return;
    if (reducedMotion) {
      setVictoryLapProgress(0.65);
      const t = setTimeout(() => setStage('ceremony'), 1200);
      return () => clearTimeout(t);
    }

    let rafId = 0;
    let startMs: number | null = null;
    const durationMs = 4200;
    const tick = (now: number) => {
      if (startMs === null) startMs = now;
      const p = Math.min(1, (now - startMs) / durationMs);
      setVictoryLapProgress(p);
      if (p >= 1) {
        setStage('ceremony');
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [plan, stage, reducedMotion]);

  // Keyboard shortcuts: Space (Play/Pause), S (Skip to Results), Escape (Skip or Close)
  useEffect(() => {
    if (!plan) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (stage === 'results') onClose();
        else {
          setNormalizedTime(1);
          setIsPlaying(false);
          setStage('results');
        }
      } else if (e.key === ' ' && stage === 'race') {
        e.preventDefault();
        setIsPlaying((v) => !v);
      } else if ((e.key === 's' || e.key === 'S') && stage !== 'results') {
        setNormalizedTime(1);
        setIsPlaying(false);
        setStage('results');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [plan, stage, onClose]);

  if (!outcome || !plan || !ceremonyPlan) return null;

  const frame = sampleRaceFrame(
    plan,
    stage === 'victory-lap' ? 1 : normalizedTime,
    stage === 'victory-lap' ? 'finish' : cameraMode
  );
  const playerFrame = frame.runners.find((r) => r.isPlayer) || frame.runners[0];

  const handleSkipRace = () => {
    setNormalizedTime(1);
    setIsPlaying(false);
    setStage('results');
    revealResultsOnce(outcome);
  };

  const handleCloseModal = () => {
    revealResultsOnce(outcome);
    onClose();
  };

  const handleReplay = () => {
    firedCuesRef.current = new Set();
    lastTickRef.current = null;
    setNormalizedTime(0);
    setVictoryLapProgress(0);
    setStage('race');
    setIsPlaying(true);
    setCameraMode('auto');
  };

  // Spread pack positions for JRA-inspired horizontal live runner strip (Leader on left -> Trailer on right)
  const packMinProgress = frame.runners.reduce((m, r) => Math.min(m, r.progress), frame.leaderProgress);
  const packSpan = Math.max(0.06, frame.leaderProgress - packMinProgress);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${plan.raceName} Race Broadcast`}
      className={`fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-sm flex items-center justify-center ${
        isFullscreen ? 'p-0' : 'p-1.5 sm:p-3 overflow-y-auto'
      }`}
    >
      <div
        className={`w-full bg-[#090F1B] text-white shadow-2xl overflow-hidden flex flex-col ${
          isFullscreen
            ? 'h-[100dvh] max-h-[100dvh] rounded-none border-0'
            : 'max-w-[1380px] rounded-2xl border border-white/15 max-h-[97dvh]'
        }`}
      >
        {/* Top Broadcast Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-white/10 bg-slate-950/75 shrink-0">
          <div className="min-w-0 flex items-center gap-2 text-xs sm:text-sm">
            <span className="font-black text-amber-300 shrink-0">{plan.gradeLabel}</span>
            <span className="font-black truncate max-w-[200px] sm:max-w-[340px]">
              {plan.raceName}
            </span>
            <span className="hidden md:inline text-white/60 text-xs whitespace-nowrap">
              {plan.track.racetrack} · {plan.track.surface} {plan.track.distanceLabel} ·{' '}
              {plan.track.weather}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Broadcast'}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 text-white/85 transition"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            {stage !== 'results' && (
              <button
                type="button"
                onClick={handleSkipRace}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 px-3.5 py-2 text-xs font-black transition whitespace-nowrap min-h-[38px]"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Skip Race</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseModal}
              aria-label="Close race broadcast"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 text-white/85 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-5 space-y-3">
          {stage === 'results' ? (
            <RaceResultsBoard
              plan={plan}
              onReplay={handleReplay}
              onClose={handleCloseModal}
            />
          ) : stage === 'ceremony' ? (
            <VictoryCeremonyView
              ceremony={ceremonyPlan}
              onReplay={handleReplay}
              onContinueToResults={() => setStage('results')}
            />
          ) : stage === 'victory-lap' ? (
            <div data-testid="victory-lap-stage" className="space-y-3">
              <div className="relative">
                <RaceTrackStage
                  plan={plan}
                  frame={frame}
                  isCompactViewport={isCompactViewport}
                  reducedMotion={reducedMotion}
                  isFullscreen={isFullscreen}
                  victoryLapMode
                  victoryLapProgress={victoryLapProgress}
                />

                <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-40 rounded-xl bg-amber-950/85 backdrop-blur-sm border border-amber-400/60 px-3 py-1.5 text-white pointer-events-none">
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    Victory Lap · Winner’s Salute
                  </div>
                  <div className="text-xs sm:text-sm font-black">
                    {ceremonyPlan.winners.map((w) => w.name).join(' & ')}
                    {ceremonyPlan.isDeadHeat ? ' (Dead Heat)' : ''}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-amber-100 font-semibold">
                  {ceremonyPlan.crowdChant}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStage('ceremony')}
                    className="rounded-xl bg-amber-400 hover:bg-amber-300 px-3.5 py-1.5 text-xs font-black text-amber-950 transition"
                  >
                    Enter Winner’s Circle
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipRace}
                    className="rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white transition"
                  >
                    Skip to Results
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Live Stage + Overlay Telemetry */}
              <div className="relative">
                <RaceTrackStage
                  plan={plan}
                  frame={frame}
                  isCompactViewport={isCompactViewport}
                  reducedMotion={reducedMotion}
                  isFullscreen={isFullscreen}
                />

                {/* Top-Left Distance Remaining, Clock & True Track Section */}
                <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-40 rounded-xl bg-slate-950/78 backdrop-blur-md border border-white/15 px-2.5 py-1.5 text-white pointer-events-none shadow-lg">
                  <div className="flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-semibold text-white/75 leading-none mb-0.5">
                    <span>{frame.cameraLabel}</span>
                    <span className="text-white/35">·</span>
                    <span
                      className={
                        Math.abs(frame.cornerBendStrength) > 0.05
                          ? 'text-amber-300 font-bold'
                          : 'text-emerald-300 font-semibold'
                      }
                    >
                      {frame.sectionLabel}
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-black tabular-nums leading-tight">
                    {frame.distanceRemainingMeters}m left
                    <span className="ml-2 text-xs font-semibold text-white/70">
                      {formatRaceClock(frame.elapsedSeconds)} / {formatRaceClock(frame.durationSeconds)}
                    </span>
                  </div>
                </div>

                {/* Top-Right JRA-Style Live Course Minimap */}
                <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-40 pointer-events-none">
                  <RaceCourseMinimap plan={plan} frame={frame} isFullscreen={isFullscreen} />
                </div>

                {/* Bottom-Left Trainee Live Position Chip (compact edge badge, never covering center lane) */}
                {playerFrame && (
                  <div className="absolute bottom-2.5 left-2.5 sm:left-3 z-40 rounded-xl bg-slate-950/80 backdrop-blur-md border border-amber-400/60 px-2.5 py-1 text-[11px] sm:text-xs pointer-events-none tabular-nums shadow-lg">
                    <span className="text-amber-300 font-black mr-1.5">
                      #{playerFrame.liveRank}/{plan.participants.length}
                    </span>
                    <span className="font-bold text-white">{playerFrame.name}</span>
                    {playerFrame.isOvertaking && (
                      <span className="ml-1.5 text-[10px] font-bold text-emerald-300">Moving up</span>
                    )}
                  </div>
                )}
              </div>

              {/* JRA-Style Live Pack Spread Strip (docked cleanly below stage so foreground runners & finish line stay unobstructed) */}
              <div
                data-testid="live-pack-strip"
                className="flex items-center gap-2 rounded-xl bg-slate-950/70 border border-white/10 px-3 py-1.5 w-full"
              >
                <span className="text-[9px] font-black uppercase tracking-wider text-amber-300 shrink-0">
                  ◀ Lead
                </span>
                <div className="relative flex-1 h-5 flex items-center">
                  <div className="w-full h-[1.5px] bg-white/25 rounded-full" />
                  {[...frame.runners]
                    .sort((a, b) => Number(a.isPlayer) - Number(b.isPlayer))
                    .map((r) => {
                      const rel = Math.max(0, Math.min(1, (frame.leaderProgress - r.progress) / packSpan));
                      return (
                        <span
                          key={r.runnerId}
                          className={`absolute -translate-x-1/2 rounded-full flex items-center justify-center font-black tabular-nums leading-none shadow ${
                            r.isPlayer
                              ? 'w-5 h-5 text-[9.5px] bg-amber-400 text-amber-950 border-2 border-white z-20 ring-2 ring-amber-400/50'
                              : 'w-4 h-4 text-[8.5px] text-white border border-white/80 z-10'
                          }`}
                          style={{
                            left: `${(rel * 100).toFixed(1)}%`,
                            backgroundColor: r.isPlayer ? undefined : r.assets.primaryColor,
                          }}
                        >
                          {r.gateNumber}
                        </span>
                      );
                    })}
                </div>
                <span className="text-[9px] font-bold uppercase text-white/50 shrink-0">
                  Back
                </span>
              </div>

              {/* Commentary Line */}
              <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs sm:text-sm text-white/90 font-medium">
                {frame.commentaryText}
              </div>

              {/* Live Top 4 Leaderboard Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 tabular-nums">
                {frame.runners.slice(0, 4).map((r) => (
                  <div
                    key={r.runnerId}
                    className={`rounded-xl border px-2.5 py-1.5 flex items-center gap-2 text-xs ${
                      r.isPlayer
                        ? 'border-amber-400/60 bg-amber-400/15 text-amber-50 font-bold'
                        : 'border-white/10 bg-white/5 text-white/85'
                    }`}
                  >
                    <span className="font-black text-white/90 w-5 shrink-0">#{r.liveRank}</span>
                    <span
                      className="w-4 h-4 rounded flex items-center justify-center text-[9px] font-black text-white shrink-0"
                      style={{ backgroundColor: r.assets.primaryColor }}
                    >
                      {r.gateNumber}
                    </span>
                    <span className="truncate">{r.name}</span>
                  </div>
                ))}
              </div>

              {/* Playback Progress Bar */}
              <div className="space-y-1">
                <input
                  type="range"
                  aria-label="Race timeline progress"
                  min={0}
                  max={1000}
                  value={Math.round(normalizedTime * 1000)}
                  onChange={(e) => {
                    const nextT = Number(e.target.value) / 1000;
                    lastTickRef.current = null;
                    setNormalizedTime(nextT);
                  }}
                  className="w-full accent-amber-400 cursor-pointer h-2"
                />
                <div className="flex items-center justify-between text-[10.5px] text-white/60 tabular-nums">
                  <span>Start Gate</span>
                  <span>
                    {plan.track.distanceCategory} ({plan.track.distanceLabel}) · Target x1 duration {formatRaceClock(plan.durationSeconds)}
                  </span>
                  <span>Finish Line</span>
                </div>
              </div>

              {/* Bottom Controls Row (Play/Pause, Speed, Camera Selector, Mute, Skip) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-bold text-white transition min-h-[40px]"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  {/* Speed Segmented Control */}
                  <div className="inline-flex items-center rounded-xl bg-white/5 border border-white/10 p-0.5">
                    <FastForward className="w-3.5 h-3.5 text-white/60 ml-2 mr-1 hidden sm:inline" />
                    {SPEED_OPTIONS.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSpeed(sp)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition tabular-nums min-h-[34px] ${
                          speed === sp
                            ? 'bg-amber-400 text-amber-950'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        x{sp}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Unmute race audio' : 'Mute race audio'}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                {/* Camera Angle Selector */}
                <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white/5 border border-white/10 p-1">
                  <Camera className="w-3.5 h-3.5 text-white/60 ml-1 mr-0.5 hidden sm:inline" />
                  {CAMERA_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCameraMode(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap min-h-[32px] ${
                        cameraMode === opt.id
                          ? 'bg-sky-500 text-white'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
