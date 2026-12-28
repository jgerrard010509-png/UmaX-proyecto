import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Handshake,
  Heart,
  Info,
  MessageSquareHeart,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { UMAMUSUME_CHARACTERS, CHARACTER_BY_ID } from '../../data/characters';
import { getBlockingReconciliationProfile } from '../../data/relationships/blockingReconciliationProfiles';
import {
  RELATIONSHIP_DIMENSION_DEFINITIONS,
  normalizeAdvancedDimensions,
  type RelationshipDimensionKey,
} from '../../data/relationships/relationshipDimensions';
import type {
  CharacterRelation,
  ReconciliationMethod,
  ReconciliationOutcome,
} from '../../types/social';

interface RelationshipDetailsPanelProps {
  charId: string;
  charName: string;
  relation: CharacterRelation;
  onAttemptReconciliation?: (params: {
    charId: string;
    method: ReconciliationMethod;
    message?: string;
    mediatorCharId?: string;
  }) => Promise<{
    ok: boolean;
    outcome?: ReconciliationOutcome;
    responseText?: string;
    progressDelta?: number;
    nextProgress?: number;
    unblocked?: boolean;
    mediatorNotice?: string;
    error?: string;
  }>;
  onToggleUserBlock?: (charId: string, blocked: boolean) => void;
  defaultOpenReconcile?: boolean;
}

const DIMENSION_GROUPS: Array<{
  title: string;
  keys: RelationshipDimensionKey[];
  barColor: string;
}> = [
  {
    title: 'Emotional Core',
    keys: ['trust', 'comfort', 'affection', 'attachment', 'emotionalCloseness', 'devotion'],
    barColor: '#10B981',
  },
  {
    title: 'Connection & Spirit',
    keys: ['respect', 'admiration', 'intellectualConnection', 'playfulness'],
    barColor: '#1D9BF0',
  },
  {
    title: 'Longing & Tension',
    keys: ['romanticInterest', 'passion', 'longing', 'jealousy'],
    barColor: '#F43F5E',
  },
];

const RECONCILIATION_METHODS: Array<{
  id: ReconciliationMethod;
  label: string;
  shortDesc: string;
  needsText: boolean;
  needsMediator?: boolean;
}> = [
  {
    id: 'sincere_apology',
    label: 'Sincere Apology',
    shortDesc: 'Send a heartfelt private apology owning up to what happened.',
    needsText: true,
  },
  {
    id: 'public_apology',
    label: 'Public Apology',
    shortDesc: 'Take visible accountability on the Tracen timeline.',
    needsText: true,
  },
  {
    id: 'friend_mediation',
    label: 'Ask a Mutual Friend',
    shortDesc: 'Invite a close companion to speak on your behalf.',
    needsText: false,
    needsMediator: true,
  },
  {
    id: 'reconciliation_activity',
    label: 'Make-Up Plan',
    shortDesc: 'Request a calm, respectful reconciliation outing together.',
    needsText: false,
  },
  {
    id: 'consistent_improvement',
    label: 'Consistent Respect',
    shortDesc: 'Give space and demonstrate steady respectful conduct over time.',
    needsText: false,
  },
];

export function RelationshipDetailsPanel({
  charId,
  charName,
  relation,
  onAttemptReconciliation,
  onToggleUserBlock,
  defaultOpenReconcile = false,
}: RelationshipDetailsPanelProps) {
  const dims = useMemo(
    () =>
      normalizeAdvancedDimensions(
        relation.advancedDimensions as unknown as Record<string, unknown> | undefined
      ),
    [relation.advancedDimensions]
  );

  const profile = useMemo(() => getBlockingReconciliationProfile(charId), [charId]);
  const deterioration = Math.max(0, Math.min(100, Math.round((relation.deterioration ?? 0) * 10) / 10));
  const blockedByChar = Boolean(relation.blockedByCharacter);
  const blockedByUser = Boolean(relation.blockedByUser);
  const reconciliation = relation.reconciliation;
  const recProgress = Math.max(0, Math.min(100, Math.round((reconciliation?.progress ?? 0) * 10) / 10));

  const [showAllDescriptions, setShowAllDescriptions] = useState(false);
  const [showReconcileBox, setShowReconcileBox] = useState(blockedByChar || defaultOpenReconcile);
  const [method, setMethod] = useState<ReconciliationMethod>('sincere_apology');
  const [messageDraft, setMessageDraft] = useState('');
  const [selectedMediatorId, setSelectedMediatorId] = useState<string>(
    profile.preferredMediators[0] || ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    outcome?: ReconciliationOutcome;
    text: string;
    mediatorNotice?: string;
    delta?: number;
  } | null>(null);

  const sortedMediatorOptions = useMemo(() => {
    const preferredSet = new Set(profile.preferredMediators);
    const others = UMAMUSUME_CHARACTERS.filter(
      (c) => c.id !== charId && !preferredSet.has(c.id)
    ).sort((a, b) => a.name.localeCompare(b.name));
    const preferred = profile.preferredMediators
      .map((id) => CHARACTER_BY_ID[id])
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return { preferred, others };
  }, [charId, profile.preferredMediators]);

  const activeMethodDef =
    RECONCILIATION_METHODS.find((m) => m.id === method) || RECONCILIATION_METHODS[0];

  const deteriorationTone =
    blockedByChar || deterioration >= 100
      ? 'bg-rose-500'
      : deterioration >= 65
        ? 'bg-orange-500'
        : deterioration >= 30
          ? 'bg-amber-500'
          : 'bg-emerald-500';

  const deteriorationLabel = blockedByChar
    ? 'Blocked'
    : deterioration >= 65
      ? 'Strained'
      : deterioration >= 30
        ? 'Cautious'
        : 'Healthy';

  const handleSubmitReconciliation = async () => {
    if (!onAttemptReconciliation || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await onAttemptReconciliation({
        charId,
        method,
        message: messageDraft.trim() || undefined,
        mediatorCharId: method === 'friend_mediation' ? selectedMediatorId || undefined : undefined,
      });
      if (!res.ok) {
        setFeedback({ text: res.error || 'Could not process reconciliation attempt.' });
      } else {
        setFeedback({
          outcome: res.outcome,
          text: res.responseText || 'Reconciliation attempt recorded.',
          mediatorNotice: res.mediatorNotice,
          delta: res.progressDelta,
        });
        if (res.outcome !== 'refused' || res.unblocked) {
          setMessageDraft('');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3.5 text-[#0F1419] dark:text-[#E7E9EA]">
      {/* Blocking & Deterioration Status Card */}
      <div className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-[12.5px] font-bold">
            {blockedByChar ? (
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
            <span>Boundary &amp; Deterioration Meter</span>
          </div>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
              blockedByChar
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : deterioration >= 65
                  ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
                  : deterioration >= 30
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {deteriorationLabel} · {deterioration.toFixed(0)}/100
          </span>
        </div>

        <div className="h-2 rounded-full bg-[#E1E8ED] dark:bg-[#2F3336] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${deteriorationTone}`}
            style={{ width: `${Math.min(100, deterioration)}%` }}
          />
        </div>

        <p className="text-[11.5px] text-[#536471] dark:text-[#A1A9B2] leading-snug">
          {blockedByChar
            ? relation.blockedByCharacterReason ||
              `${charName} has blocked contact after repeated boundary violations.`
            : profile.reconciliationNote}
        </p>

        {/* Independent User Block Control */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFF3F4] dark:border-[#2F3336] flex-wrap">
          {blockedByChar && onAttemptReconciliation && (
            <button
              type="button"
              onClick={() => setShowReconcileBox((v) => !v)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Handshake className="w-4 h-4 shrink-0" />
              {showReconcileBox ? 'Hide Reconciliation' : 'Reconcile'}
            </button>
          )}
          {onToggleUserBlock && (
            <button
              type="button"
              onClick={() => onToggleUserBlock(charId, !blockedByUser)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                blockedByUser
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                  : 'border-[#CFD9DE] dark:border-[#3A3E42] bg-white dark:bg-[#202327] text-[#536471] dark:text-[#A1A9B2] hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <Ban className="w-4 h-4 shrink-0" />
              {blockedByUser ? 'Unblock (Your Block)' : 'Block Contact'}
            </button>
          )}
        </div>
        {blockedByUser && (
          <p className="text-[11px] text-[#536471] dark:text-[#A1A9B2]">
            You blocked {charName}. Unsolicited DMs and notifications are paused, and all chat history and relationship progress stay saved.
          </p>
        )}
      </div>

      {/* Reconciliation Panel */}
      {(blockedByChar || (reconciliation && reconciliation.history.length > 0)) &&
        showReconcileBox &&
        onAttemptReconciliation && (
          <div className="rounded-2xl border border-[#1D9BF0]/35 bg-[#1D9BF0]/5 dark:bg-[#121C24] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-[13px] font-bold">
                <MessageSquareHeart className="w-4 h-4 text-[#1D9BF0]" />
                <span>Reconciliation Progress</span>
              </div>
              <span className="text-[12px] font-extrabold tabular-nums text-[#1D9BF0]">
                {recProgress.toFixed(0)}/100
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#E1E8ED] dark:bg-[#2F3336] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1D9BF0] transition-all duration-300"
                style={{ width: `${Math.min(100, recProgress)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#536471] dark:text-[#A1A9B2] leading-snug">
              Reaching 100/100 does not guarantee acceptance — {charName} may accept, refuse, or ask for more time depending on her personality ({profile.temperament}), sincerity, and consistency.
              {reconciliation?.attempts ? ` Attempts so far: ${reconciliation.attempts}.` : ''}
            </p>

            {/* Method Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {RECONCILIATION_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`text-left px-2.5 py-2 rounded-xl border text-[11.5px] transition-colors ${
                    method === m.id
                      ? 'border-[#1D9BF0] bg-[#1D9BF0]/15 text-[#0F1419] dark:text-white'
                      : 'border-[#CFD9DE] dark:border-[#2F3336] bg-white dark:bg-[#16181C] text-[#536471] dark:text-[#A1A9B2] hover:bg-[#EFF3F4] dark:hover:bg-[#202327]'
                  }`}
                >
                  <div className="font-bold">{m.label}</div>
                  <div className="text-[10.5px] opacity-80 leading-tight mt-0.5">{m.shortDesc}</div>
                </button>
              ))}
            </div>

            {activeMethodDef.needsMediator && (
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#536471] dark:text-[#A1A9B2] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  Choose a mutual friend to help mediate (A–Z)
                </label>
                <select
                  value={selectedMediatorId}
                  onChange={(e) => setSelectedMediatorId(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CFD9DE] dark:border-[#333639] bg-white dark:bg-[#16181C] text-[16px] sm:text-[12.5px] text-[#0F1419] dark:text-[#E7E9EA]"
                >
                  {sortedMediatorOptions.preferred.length > 0 && (
                    <optgroup label="Close Companions (Strongest Help)">
                      {sortedMediatorOptions.preferred.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (@{c.handle})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="All Tracen Roster (A–Z)">
                    {sortedMediatorOptions.others.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}

            <textarea
              rows={activeMethodDef.needsText ? 3 : 2}
              value={messageDraft}
              onChange={(e) => setMessageDraft(e.target.value)}
              placeholder={
                activeMethodDef.needsText
                  ? `Write a sincere, specific ${method === 'public_apology' ? 'public apology' : 'apology'} to ${charName}...`
                  : `Optional note explaining your effort to ${charName}...`
              }
              className="w-full px-3 py-2 rounded-xl border border-[#CFD9DE] dark:border-[#333639] bg-white dark:bg-[#16181C] text-[16px] sm:text-[12.5px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] resize-none focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
            />

            <button
              type="button"
              disabled={submitting || (activeMethodDef.needsText && messageDraft.trim().length < 5)}
              onClick={handleSubmitReconciliation}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#1D9BF0] hover:bg-[#1A8CD8] disabled:opacity-50 text-white text-[13px] font-bold transition-colors"
            >
              {submitting ? 'Sending...' : `Submit ${activeMethodDef.label}`}
            </button>

            {feedback && (
              <div
                className={`rounded-xl border p-2.5 text-[12px] space-y-1 ${
                  feedback.outcome === 'accepted'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : feedback.outcome === 'refused'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold capitalize">
                  {feedback.outcome === 'accepted' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <Sparkles className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {feedback.outcome?.replace(/_/g, ' ') || 'Update'}
                    {typeof feedback.delta === 'number'
                      ? ` (${feedback.delta >= 0 ? '+' : ''}${feedback.delta.toFixed(1)} progress)`
                      : ''}
                  </span>
                </div>
                {feedback.mediatorNotice && (
                  <p className="text-[11px] opacity-90 italic">{feedback.mediatorNotice}</p>
                )}
                <p className="leading-snug">{feedback.text}</p>
              </div>
            )}

            {reconciliation && reconciliation.history.length > 0 && (
              <div className="pt-2 border-t border-[#1D9BF0]/20 space-y-1.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#536471] dark:text-[#8B98A5]">
                  Recent Reconciliation Log
                </div>
                <div className="space-y-1">
                  {reconciliation.history.slice(-3).reverse().map((h) => (
                    <div
                      key={h.id}
                      className="rounded-lg bg-white/70 dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-[#0F1419] dark:text-[#E7E9EA]">
                        {h.summary}
                      </span>
                      <span
                        className={`shrink-0 font-bold capitalize ${
                          h.outcome === 'accepted'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : h.outcome === 'refused'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {h.outcome.replace(/_/g, ' ')} ({h.progressDelta >= 0 ? '+' : ''}
                        {h.progressDelta.toFixed(0)})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      {/* 14 Independent Relationship Dimensions */}
      <div className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-[13px] font-bold">
            <Heart className="w-4 h-4 text-[#F43F5E]" />
            <span>14 Relationship Dimensions</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAllDescriptions((v) => !v)}
            className="text-[11px] font-semibold text-[#1D9BF0] inline-flex items-center gap-1 hover:underline"
          >
            <Info className="w-3.5 h-3.5" />
            {showAllDescriptions ? 'Hide guide' : 'What these mean'}
            {showAllDescriptions ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        </div>

        <div className="space-y-3">
          {DIMENSION_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#536471] dark:text-[#71767B]">
                {group.title}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {group.keys.map((key) => {
                  const def = RELATIONSHIP_DIMENSION_DEFINITIONS[key];
                  const val = Math.max(0, Math.min(100, Math.round(dims[key] * 10) / 10));
                  return (
                    <div
                      key={key}
                      className="rounded-xl bg-white dark:bg-[#202327] border border-[#EFF3F4] dark:border-[#2F3336] px-2.5 py-2 space-y-1"
                      title={def.description}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-semibold truncate">{def.label}</span>
                        <span className="text-[11px] font-bold tabular-nums text-[#536471] dark:text-[#A1A9B2]">
                          {val.toFixed(val % 1 === 0 ? 0 : 1)}/100
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E1E8ED] dark:bg-[#2F3336] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${val}%`,
                            backgroundColor: group.barColor,
                          }}
                        />
                      </div>
                      {showAllDescriptions && (
                        <p className="text-[10px] text-[#536471] dark:text-[#8B98A5] leading-tight pt-0.5">
                          {def.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
