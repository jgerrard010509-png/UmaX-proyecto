import { useMemo, useState } from 'react';
import { BadgeCheck, Ban, MessageSquare, Search, ShieldAlert, UserCheck, UserPlus } from 'lucide-react';
import { ALL_ERAS, UMAMUSUME_CHARACTERS } from '../data/characters';
import { getRelationshipBadgeClass } from '../data/initialWorld';
import type { CharacterRelation, EraCategory, PortraitStyle } from '../types/social';
import { formatCompactCount, getLiveFollowerCount } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

interface CharactersViewProps {
  relations: Record<string, CharacterRelation>;
  umaFollowerCounts?: Record<string, number>;
  globalPortraitStyle: PortraitStyle;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onChangeGlobalPortrait: (style: PortraitStyle) => void;
  onSelectCharacter: (charId: string) => void;
  onToggleFollow: (charId: string) => void;
  onStartDm: (charId: string) => void;
  trainerTraineeIds?: Set<string>;
}

const OUTFIT_TABS: Array<{ id: PortraitStyle; label: string }> = [
  { id: 'racing', label: 'Racing' },
  { id: 'uniform', label: 'Uniform' },
  { id: 'casual', label: 'Casual 3D' },
  { id: 'icon', label: 'Icon' },
];

export function CharactersView({
  relations,
  umaFollowerCounts,
  globalPortraitStyle,
  getPortraitStyle,
  onChangeGlobalPortrait,
  onSelectCharacter,
  onToggleFollow,
  onStartDm,
  trainerTraineeIds,
}: CharactersViewProps) {
  const [query, setQuery] = useState('');
  const [era, setEra] = useState<(typeof ALL_ERAS)[number]>('All');
  const [dormFilter, setDormFilter] = useState<'All' | 'Ritto Dorm' | 'Miho Dorm' | 'Tracen Campus'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'playable' | 'upcoming' | 'npc'>('All');
  const [relFilter, setRelFilter] = useState<'All' | 'Friends' | 'Rivals' | 'Spicy' | 'Lovers' | 'Enemies' | 'Mentor' | 'Blocked'>('All');
  const [sortBy, setSortBy] = useState<'default' | 'az' | 'bond' | 'followers'>('default');
  const [onlyFollowing, setOnlyFollowing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UMAMUSUME_CHARACTERS.filter((c) => {
      const rel = relations[c.id];
      if (onlyFollowing && !rel?.following) return false;
      if (statusFilter !== 'All' && (c.status || 'playable') !== statusFilter) return false;
      if (era !== 'All' && c.era !== (era as EraCategory)) return false;
      if (dormFilter !== 'All' && c.dorm !== dormFilter) return false;
      if (relFilter !== 'All') {
        const lbl = (rel?.statusLabel || '').toLowerCase();
        if (relFilter === 'Friends' && !/friend|bestie/.test(lbl)) return false;
        if (relFilter === 'Rivals' && !/rival/.test(lbl)) return false;
        if (relFilter === 'Spicy' && !/spicy|crush/.test(lbl)) return false;
        if (relFilter === 'Lovers' && !/lover/.test(lbl)) return false;
        if (relFilter === 'Enemies' && !/enem/.test(lbl)) return false;
        if (relFilter === 'Mentor' && !/mentor|mentee/.test(lbl)) return false;
        if (relFilter === 'Blocked' && !rel?.blockedByCharacter && !rel?.blockedByUser) return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.jpName.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q)) ||
        c.personality.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (sortBy === 'az') return a.name.localeCompare(b.name);
      if (sortBy === 'bond') {
        const ab = relations[a.id]?.affinity ?? 0;
        const bb = relations[b.id]?.affinity ?? 0;
        return bb - ab || a.name.localeCompare(b.name);
      }
      if (sortBy === 'followers') {
        return getLiveFollowerCount(b.id, umaFollowerCounts) - getLiveFollowerCount(a.id, umaFollowerCounts);
      }
      return 0;
    });
  }, [query, era, dormFilter, statusFilter, relFilter, sortBy, onlyFollowing, relations, umaFollowerCounts]);

  const followedCount = useMemo(
    () => Object.values(relations).filter((r) => r.following).length,
    [relations]
  );

  return (
    <div className="min-h-full pb-8">
      <div className="px-4 pt-3 pb-3 border-b border-[#EFF3F4] dark:border-[#2F3336] space-y-3">
        {/* Top Row: Count + Global Outfit Picker */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="text-[13px] text-[#536471] dark:text-[#71767B]">
            <span className="tabular-nums font-bold text-[#0F1419] dark:text-[#E7E9EA]">
              {filtered.length}
            </span>{' '}
            of {UMAMUSUME_CHARACTERS.length} ·{' '}
            <span className="tabular-nums">{followedCount}</span> following
          </p>

          <div className="flex items-center gap-1 p-0.5 bg-[#EFF3F4] dark:bg-[#16181C] rounded-lg">
            {OUTFIT_TABS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeGlobalPortrait(opt.id)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  globalPortraitStyle === opt.id
                    ? 'bg-white dark:bg-[#2F3336] text-[#0F1419] dark:text-[#E7E9EA] shadow-sm'
                    : 'text-[#536471] dark:text-[#71767B] hover:text-[#0F1419] dark:hover:text-[#E7E9EA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#536471] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search trainees by name, @handle, or trait"
            className="w-full pl-10 pr-4 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
          />
        </div>

        {/* Status Filters (All 175 / Playable / Upcoming / Cast) */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
          {([
            { id: 'All', label: `All ${UMAMUSUME_CHARACTERS.length}` },
            { id: 'playable', label: 'Playable' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'npc', label: 'Staff & Rivals' },
          ] as const).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`px-3 py-1 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === s.id
                  ? 'bg-[#1D9BF0] text-white'
                  : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Relationship Tag Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
          {(['All', 'Friends', 'Rivals', 'Mentor', 'Spicy', 'Lovers', 'Enemies', 'Blocked'] as const).map((rf) => (
            <button
              key={rf}
              type="button"
              onClick={() => setRelFilter(rf)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                relFilter === rf
                  ? 'border-[#0F1419] dark:border-[#EFF3F4] bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                  : 'border-[#EFF3F4] dark:border-[#2F3336] text-[#536471] dark:text-[#71767B]'
              }`}
            >
              {rf === 'All' ? 'All bonds' : rf}
            </button>
          ))}
        </div>

        {/* Era Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-0.5">
          {ALL_ERAS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEra(item)}
              className={`px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                era === item
                  ? 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                  : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-[#E7E9EA]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Dorm, Sort & Following */}
        <div className="flex items-center justify-between gap-2 text-[13px] flex-wrap">
          <div className="flex items-center gap-3.5">
            {(['All', 'Ritto Dorm', 'Miho Dorm'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDormFilter(d)}
                className={`pb-1 border-b-2 font-semibold transition-colors whitespace-nowrap ${
                  dormFilter === d
                    ? 'border-[#1D9BF0] text-[#0F1419] dark:text-[#E7E9EA]'
                    : 'border-transparent text-[#536471] dark:text-[#71767B] hover:text-[#0F1419] dark:hover:text-[#E7E9EA]'
                }`}
              >
                {d === 'All' ? 'All dorms' : d}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="inline-flex p-0.5 rounded-lg bg-[#EFF3F4] dark:bg-[#16181C]">
              {(
                [
                  { id: 'default', label: 'Default' },
                  { id: 'az', label: 'A–Z' },
                  { id: 'bond', label: 'Bond' },
                  { id: 'followers', label: 'Top' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                    sortBy === opt.id
                      ? 'bg-white dark:bg-[#2F3336] text-[#0F1419] dark:text-white shadow-xs'
                      : 'text-[#536471] dark:text-[#71767B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOnlyFollowing((v) => !v)}
              className={`text-[12px] font-semibold whitespace-nowrap ${
                onlyFollowing ? 'text-[#1D9BF0]' : 'text-[#536471] dark:text-[#71767B] hover:underline'
              }`}
            >
              {onlyFollowing ? 'Following ✓' : 'Following'}
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-sm text-[#536471] dark:text-[#71767B]">No trainees match those filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setEra('All');
              setDormFilter('All');
              setOnlyFollowing(false);
            }}
            className="mt-3 px-4 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-xs font-bold"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
          {filtered.map((c) => {
            const rel = relations[c.id];
            return (
              <div
                key={c.id}
                className="px-4 py-3 flex items-start gap-3 hover:bg-[#F7F9F9] dark:hover:bg-[#080808] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectCharacter(c.id)}
                  className="shrink-0 rounded-full mt-0.5"
                >
                  <CharacterAvatar
                    character={c}
                    portraitStyle={getPortraitStyle(c.id)}
                    size="md"
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectCharacter(c.id)}
                        className="flex items-center gap-1.5 font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA] hover:underline truncate max-w-full"
                      >
                        <span className="truncate">{c.name}</span>
                        {c.verified && (
                          <BadgeCheck className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                        )}
                        {rel?.statusLabel &&
                          rel.statusLabel !== 'Online Strangers' &&
                          rel.statusLabel !== 'Acquaintance' && (
                            <span
                              className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                                rel.statusLabel
                              )}`}
                            >
                              {rel.statusLabel}
                            </span>
                          )}
                      </button>
                      <div className="text-[13px] text-[#536471] dark:text-[#71767B] flex items-center gap-1 flex-wrap">
                        <span>@{c.handle}</span>
                        {rel?.followsUser && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EFF3F4] dark:bg-[#202327] text-[#536471] dark:text-[#8B98A5]">
                            Follows you
                          </span>
                        )}
                        {trainerTraineeIds?.has(c.id) && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Trainee
                          </span>
                        )}
                        {rel?.blockedByCharacter && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300">
                            <ShieldAlert className="w-2.5 h-2.5" />
                            Blocked you
                          </span>
                        )}
                        {rel?.blockedByUser && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-500/40 bg-slate-500/15 text-slate-700 dark:text-slate-300">
                            <Ban className="w-2.5 h-2.5" />
                            You blocked
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{c.dorm}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatCompactCount(getLiveFollowerCount(c.id, umaFollowerCounts))}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onStartDm(c.id)}
                        className="p-2 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors"
                        title={`Message ${c.name}`}
                        aria-label={`Message ${c.name}`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFollow(c.id)}
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[12px] font-bold transition-colors whitespace-nowrap ${
                          rel?.following
                            ? 'border border-[#CFD9DE] dark:border-[#536471] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]'
                            : 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] hover:opacity-90'
                        }`}
                      >
                        {rel?.following ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            Following
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            Follow
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-[13px] text-[#0F1419] dark:text-[#D6D9DB] leading-snug line-clamp-2">
                    {c.bio}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
