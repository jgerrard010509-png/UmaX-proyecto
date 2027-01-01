import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  MessageSquareHeart,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { VictoryCeremonyPlan } from '../../../utils/victoryCeremony';

interface VictoryCeremonyViewProps {
  ceremony: VictoryCeremonyPlan;
  onReplay: () => void;
  onContinueToResults: () => void;
}

const PODIUM_BADGE_STYLES: Record<1 | 2 | 3, string> = {
  1: 'border-amber-400/70 bg-gradient-to-b from-amber-400/25 to-amber-950/40 text-amber-200',
  2: 'border-slate-300/60 bg-gradient-to-b from-slate-300/20 to-slate-900/50 text-slate-100',
  3: 'border-orange-400/55 bg-gradient-to-b from-orange-400/20 to-orange-950/40 text-orange-200',
};

/**
 * Presentation-only Winner's Circle & Trophy Ceremony view rendered between
 * the Victory Lap and Official Results Board. Never mutates state or rewards.
 */
export const VictoryCeremonyView: React.FC<VictoryCeremonyViewProps> = ({
  ceremony,
  onReplay,
  onContinueToResults,
}) => {
  const [failedArtKeys, setFailedArtKeys] = useState<Record<string, boolean>>({});
  const heroWinner = ceremony.winners[0];
  const heroKey = `hero-${heroWinner.runnerId}`;
  const heroArtUrl = !failedArtKeys[heroKey]
    ? heroWinner.assets.fullRacingArtUrl ||
      heroWinner.assets.racingPortraitUrl ||
      heroWinner.assets.iconUrl
    : undefined;

  return (
    <div data-testid="victory-ceremony-view" className="space-y-4">
      {/* Ceremony Context Header & Spotlight */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 text-white ${
          ceremony.isPlayerVictory
            ? 'border-amber-400/65 bg-gradient-to-br from-amber-500/25 via-slate-900 to-indigo-950'
            : ceremony.isPlayerPodium
              ? 'border-sky-400/55 bg-gradient-to-br from-sky-500/20 via-slate-900 to-slate-950'
              : 'border-white/20 bg-gradient-to-br from-slate-800/80 via-slate-900 to-slate-950'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Official Artwork / Crest */}
          {heroArtUrl ? (
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-amber-300/70 bg-white/95 shrink-0 shadow-xl">
              <img
                src={heroArtUrl}
                alt={`${heroWinner.name} Winner's Circle`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedArtKeys((prev) => ({ ...prev, [heroKey]: true }))
                }
                className="w-full h-full object-cover object-top"
              />
            </div>
          ) : (
            <div
              className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl font-black border-2 border-amber-300/70 shrink-0 shadow-xl"
              style={{
                background: `linear-gradient(135deg, ${heroWinner.assets.primaryColor}, ${heroWinner.assets.secondaryColor})`,
              }}
            >
              {heroWinner.assets.monogram}
            </div>
          )}

          <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-400/20 px-2.5 py-0.5 text-amber-200">
                <Crown className="w-3.5 h-3.5" />
                <span>{ceremony.contextTitle}</span>
              </span>
              {ceremony.isDeadHeat && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-500/20 px-2.5 py-0.5 text-emerald-200">
                  <Sparkles className="w-3 h-3" />
                  <span>Dead Heat Shared Victory</span>
                </span>
              )}
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-white/85">
                {ceremony.trophyLabel}
              </span>
            </div>

            <h3 className="text-lg sm:text-2xl font-black tracking-tight flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
              <span>{ceremony.winnerSpeechTitle}</span>
            </h3>

            <p className="text-xs sm:text-sm text-amber-50/95 italic leading-relaxed">
              “{ceremony.winnerSpeech}”
            </p>

            <div className="text-[11px] text-white/70 flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
              <span>{ceremony.contextSubtitle}</span>
              {ceremony.purseDisplay && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-200 font-semibold">
                    Purse: {ceremony.purseDisplay}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Trainee Check-In Remark when an opponent took 1st */}
        {ceremony.playerRemarkTitle && ceremony.playerRemark && (
          <div className="mt-3 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-xs space-y-0.5">
            <div className="font-bold text-sky-200">{ceremony.playerRemarkTitle}</div>
            <p className="italic text-white/85">“{ceremony.playerRemark}”</p>
          </div>
        )}
      </div>

      {/* Winner's Circle Top-3 Podium */}
      <div className="rounded-2xl border border-white/15 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
            <Award className="w-4 h-4" />
            <span>Winner’s Circle Podium</span>
          </div>
          <span className="text-[11px] text-white/65">{ceremony.crowdChant}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {ceremony.podium.map((entry) => {
            const p = entry.runner;
            const iconKey = `pod-${p.runnerId}`;
            const thumb = !failedArtKeys[iconKey]
              ? p.assets.iconUrl || p.assets.racingPortraitUrl
              : undefined;
            return (
              <div
                key={`podium-${p.runnerId}`}
                className={`rounded-xl border p-3 flex items-center gap-3 ${PODIUM_BADGE_STYLES[entry.place]} ${
                  p.isPlayer ? 'ring-2 ring-amber-300/70' : ''
                }`}
              >
                <div className="text-center shrink-0 w-9">
                  <div className="text-lg font-black leading-none">#{entry.place}</div>
                  {entry.isTied && (
                    <div className="text-[9px] font-bold uppercase text-emerald-300 mt-0.5">
                      Dead Heat
                    </div>
                  )}
                </div>

                {thumb ? (
                  <img
                    src={thumb}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedArtKeys((prev) => ({ ...prev, [iconKey]: true }))
                    }
                    className="w-10 h-10 rounded-full object-cover border border-white/60 bg-white shrink-0"
                  />
                ) : (
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white border border-white/50 shrink-0"
                    style={{ backgroundColor: p.assets.primaryColor }}
                  >
                    {p.assets.monogram}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="text-xs font-black text-white truncate">
                    {p.name}
                  </div>
                  <div className="text-[10.5px] text-white/75">
                    {entry.roleLabel} · {p.marginLabel}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trackside Friends, Roommates & Rivals Reactions */}
      {ceremony.reactions.length > 0 && (
        <div className="rounded-2xl border border-white/15 bg-slate-900/75 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-sky-300">
            <MessageSquareHeart className="w-4 h-4" />
            <span>Paddock & Trackside Reactions</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {ceremony.reactions.map((rx, idx) => {
              const rxKey = `rx-${rx.charId || rx.name}-${idx}`;
              const rxThumb = !failedArtKeys[rxKey]
                ? rx.iconUrl || rx.racingPortraitUrl
                : undefined;
              return (
                <div
                  key={rxKey}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-start gap-2.5"
                >
                  {rxThumb ? (
                    <img
                      src={rxThumb}
                      alt={rx.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedArtKeys((prev) => ({ ...prev, [rxKey]: true }))
                      }
                      className="w-9 h-9 rounded-full object-cover border border-white/40 bg-white shrink-0"
                    />
                  ) : (
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-white border border-white/30 shrink-0"
                      style={{ backgroundColor: rx.primaryColor }}
                    >
                      {rx.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{rx.name}</span>
                      <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[9.5px] font-bold text-white/75">
                        {rx.relationLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/80 italic leading-snug">
                      “{rx.quote}”
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay Broadcast</span>
        </button>
        <button
          type="button"
          onClick={onContinueToResults}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-5 py-2.5 text-xs font-black text-amber-950 transition whitespace-nowrap"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Continue to Official Results</span>
        </button>
      </div>
    </div>
  );
};
