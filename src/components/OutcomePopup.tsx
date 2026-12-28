import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Flame, Laugh, Users, X } from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import { formatBondDelta } from '../data/initialWorld';
import type { OutcomePopupData, PortraitStyle } from '../types/social';
import { CharacterAvatar } from './CharacterAvatar';
import { formatCompactCount } from '../utils/format';

interface OutcomePopupProps {
  outcome: OutcomePopupData;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onViewAllChanges: () => void;
  onDismiss: () => void;
}

export function OutcomePopup({
  outcome,
  getPortraitStyle,
  onViewAllChanges,
  onDismiss,
}: OutcomePopupProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => onDismiss(), 8000);
    return () => window.clearTimeout(timer);
  }, [outcome.id, paused, onDismiss]);

  const fDelta = outcome.followerDelta ?? 0;
  const hDelta = outcome.humorDelta ?? 0;
  const aDelta = outcome.auraDelta ?? 0;

  // Determine overall card mood tint (Status AI green / rose / neutral)
  const netBond = outcome.changes.reduce((acc, c) => acc + c.delta, 0);
  const netScore =
    (fDelta > 0 ? 1 : fDelta < 0 ? -1 : 0) +
    (aDelta > 0 ? 1 : aDelta < 0 ? -1 : 0) +
    (hDelta > 0 ? 0.5 : hDelta < 0 ? -0.5 : 0) +
    (netBond > 0 ? 1 : netBond < 0 ? -1 : 0);

  const isNegative = netScore < 0;
  const isPositive = netScore > 0;

  const containerClass = isNegative
    ? 'bg-[#2A1015]/96 border-rose-500/40 shadow-rose-950/50'
    : isPositive
      ? 'bg-[#0C261B]/96 border-emerald-500/35 shadow-emerald-950/50'
      : 'bg-[#11151A]/96 border-[#2F3336] shadow-black/50';

  const visibleChanges = outcome.changes.slice(0, 6);

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`fixed top-[calc(0.75rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[95] w-[calc(100vw-24px)] max-w-[420px] rounded-2xl border backdrop-blur-md shadow-2xl text-white p-3.5 animate-post-reveal ${containerClass}`}
    >
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss outcome notification"
        className="absolute top-2.5 right-2.5 p-1 rounded-full text-white/55 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="space-y-2.5 pr-5">
        {/* Followers row */}
        {fDelta !== 0 && (
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-[14px] font-bold text-white">Followers</span>
              <span
                className={`text-[14px] font-extrabold tabular-nums ${
                  fDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {fDelta > 0 ? `+${formatCompactCount(fDelta)}` : formatCompactCount(fDelta)}
              </span>
            </div>
            {outcome.followerReason && (
              <p className="text-[12px] text-white/75 mt-0.5 leading-snug">
                {outcome.followerReason}
              </p>
            )}
          </div>
        )}

        {/* Aura & Humor arrow row */}
        {(aDelta !== 0 || hDelta !== 0) && (
          <div
            className={`flex items-center gap-4 flex-wrap ${
              fDelta !== 0 ? 'pt-2 border-t border-white/10' : ''
            }`}
          >
            {aDelta !== 0 && (
              <div className="inline-flex items-center gap-1.5 text-[13px] font-bold">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-white">Aura</span>
                {aDelta > 0 ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-400 tabular-nums">
                    <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                    +{Math.abs(aDelta).toFixed(1)}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-rose-400 tabular-nums">
                    <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                    -{Math.abs(aDelta).toFixed(1)}%
                  </span>
                )}
              </div>
            )}
            {hDelta !== 0 && (
              <div className="inline-flex items-center gap-1.5 text-[13px] font-bold">
                <Laugh className="w-4 h-4 text-yellow-300 shrink-0" />
                <span className="text-white">Humor</span>
                {hDelta > 0 ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-400 tabular-nums">
                    <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                    +{Math.abs(hDelta).toFixed(1)}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-rose-400 tabular-nums">
                    <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                    -{Math.abs(hDelta).toFixed(1)}%
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Short Aura/Humor flavor note if no follower reason was shown */}
        {fDelta === 0 && (outcome.auraReason || outcome.humorReason || outcome.summary) && (
          <p className="text-[12px] text-white/75 leading-snug">
            {outcome.auraReason || outcome.humorReason || outcome.summary}
          </p>
        )}

        {/* Affected Umas grid with green up / red down arrows */}
        {visibleChanges.length > 0 && (
          <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-x-3 gap-y-2">
            {visibleChanges.map((chg, idx) => {
              const c = CHARACTER_BY_ID[chg.charId];
              if (!c) return null;
              const shortName = c.name.split(' ')[0];
              const up = chg.delta > 0;
              const down = chg.delta < 0;
              return (
                <div
                  key={`${chg.charId}-${idx}`}
                  className="flex items-center gap-1.5 min-w-0"
                  title={chg.reason || `${c.name}: ${formatBondDelta(chg.delta)}`}
                >
                  <CharacterAvatar
                    character={c}
                    portraitStyle={getPortraitStyle(c.id)}
                    size="xs"
                    className="shrink-0 ring-1 ring-white/20"
                  />
                  <span className="text-[13px] font-bold text-white truncate">
                    {shortName}
                  </span>
                  {up && (
                    <ArrowUp className="w-3.5 h-3.5 text-emerald-400 shrink-0 stroke-[2.75]" />
                  )}
                  {down && (
                    <ArrowDown className="w-3.5 h-3.5 text-rose-400 shrink-0 stroke-[2.75]" />
                  )}
                  <span
                    className={`text-[11px] font-bold tabular-nums shrink-0 ${
                      up
                        ? 'text-emerald-400/90'
                        : down
                          ? 'text-rose-400/90'
                          : 'text-white/55'
                    }`}
                  >
                    {formatBondDelta(chg.delta)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Key 14-dimension shifts preview */}
        {outcome.dimensionChanges && outcome.dimensionChanges.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-white/80">
            {outcome.dimensionChanges.slice(0, 3).map((dc, idx) => (
              <span key={`${dc.charId}-${dc.dimension}-${idx}`} className="font-semibold tabular-nums">
                {dc.label}{' '}
                <span className={dc.delta >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                  {dc.delta >= 0 ? '+' : ''}
                  {Number.isInteger(dc.delta) ? dc.delta : dc.delta.toFixed(1)}
                </span>
              </span>
            ))}
            {outcome.dimensionChanges.length > 3 && (
              <span className="text-white/55">+{outcome.dimensionChanges.length - 3} more</span>
            )}
          </div>
        )}

        {/* Footer link */}
        <div className="pt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onViewAllChanges();
            }}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-300 hover:text-emerald-200 hover:underline transition-colors"
          >
            View all changes
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
