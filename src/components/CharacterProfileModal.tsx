import { useState } from 'react';
import {
  BadgeCheck,
  CalendarHeart,
  ExternalLink,
  HeartHandshake,
  MessageSquare,
  Plus,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import { GAMETORA_META } from '../data/gametoraMeta';
import { OFFICIAL_THREE_SIZES } from '../data/threeSizes';
import {
  formatBondDelta,
  formatBondPercent,
  getBondBarColor,
  getRelationshipBadgeClass,
  RELATIONSHIP_TAGS,
} from '../data/initialWorld';
import type {
  CharacterRelation,
  PortraitStyle,
  PostItem,
  UmamusumeCharacter,
} from '../types/social';
import {
  computeRealisticFollowingCount,
  formatBirthday,
  formatCompactCount,
  formatRelativeTime,
  getCharacterFollowingList,
} from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterProfileModalProps {
  character: UmamusumeCharacter;
  relation: CharacterRelation;
  posts: PostItem[];
  currentPortraitStyle: PortraitStyle;
  onChangeCharacterPortrait: (charId: string, style: PortraitStyle) => void;
  onChangeRelationshipLabel: (charId: string, label: string) => void;
  onClose: () => void;
  onToggleFollow: (charId: string) => void;
  onStartDm: (charId: string) => void;
  onPlanActivity: (charId: string) => void;
  onSelectCharacter: (charId: string) => void;
  onGeneratePostAbout: (char: UmamusumeCharacter) => void;
}

const PORTRAIT_OPTIONS: Array<{ id: PortraitStyle; label: string }> = [
  { id: 'racing', label: 'Racing' },
  { id: 'uniform', label: 'Uniform' },
  { id: 'casual', label: 'Casual (3D)' },
  { id: 'icon', label: 'Icon' },
];

export function CharacterProfileModal({
  character,
  relation,
  posts,
  currentPortraitStyle,
  onChangeCharacterPortrait,
  onChangeRelationshipLabel,
  onClose,
  onToggleFollow,
  onStartDm,
  onPlanActivity,
  onSelectCharacter,
  onGeneratePostAbout,
}: CharacterProfileModalProps) {
  const [showFollowingList, setShowFollowingList] = useState(false);
  const [editingChemistry, setEditingChemistry] = useState(false);
  const [customChemistry, setCustomChemistry] = useState('');
  const charPosts = posts.filter((p) => p.authorId === character.id);
  const meta = GAMETORA_META[character.id];
  const lore = meta?.lore;
  const bondBarWidth = Math.max(2, Math.min(100, Math.abs(relation.affinity)));
  const barColor = getBondBarColor(relation.affinity);
  const bannerArt = meta?.supportArtUrls?.[0];
  const primaryCol = meta?.colorMain || character.primaryColor || '#1D9BF0';
  const secondaryCol = meta?.colorSub || '#64748B';
  const followingCount = computeRealisticFollowingCount(character);
  const followingList = getCharacterFollowingList(character);
  const prettyBirthday = formatBirthday(meta?.birthday);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[700px] max-h-[92vh] bg-white dark:bg-[#000000] sm:rounded-2xl rounded-t-3xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden flex flex-col shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Close Button (always visible) */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors"
          aria-label="Close profile"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Single scroll container so Banner & overlapping Avatar never clip! */}
        <div className="overflow-y-auto custom-scrollbar flex-1">
          {/* Header Banner (official support art banner or subtle dual-tone theme) */}
          <div
            className="relative h-48 sm:h-56 w-full overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${primaryCol}40 0%, ${secondaryCol}30 100%)`,
            }}
          >
            {bannerArt && (
              <>
                <img
                  src={bannerArt}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
              </>
            )}
            {meta?.galleryUrl && (
              <a
                href={meta.galleryUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-2.5 right-3 z-10 inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-black/55 hover:bg-black/75 px-2.5 py-1 rounded-full backdrop-blur-xs transition-colors"
              >
                GameTora
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="px-5 pb-6">
            {/* Avatar cleanly overlaps ON TOP of the banner with z-20 */}
            <div className="relative z-20 flex items-end justify-between -mt-12 gap-3 flex-wrap">
              <div className="rounded-full ring-4 ring-white dark:ring-black bg-white dark:bg-black shadow-md">
                <CharacterAvatar
                  character={character}
                  portraitStyle={currentPortraitStyle}
                  size="xl"
                />
              </div>
              <div className="flex items-center gap-2 pt-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => onPlanActivity(character.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
                >
                  <CalendarHeart className="w-3.5 h-3.5 text-[#1D9BF0]" />
                  Plan
                </button>
                <button
                  type="button"
                  onClick={() => onStartDm(character.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  DM
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFollow(character.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-bold transition-colors whitespace-nowrap ${
                    relation.following
                      ? 'border border-[#CFD9DE] dark:border-[#536471] text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]'
                      : 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] hover:opacity-90'
                  }`}
                >
                  {relation.following ? (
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

            <div className="mt-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                  {character.name}
                </h2>
                {character.verified && <BadgeCheck className="w-5 h-5 text-[#1D9BF0]" />}
                {character.status === 'upcoming' && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-400">
                    Upcoming
                  </span>
                )}
                {character.status === 'npc' && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-600 dark:text-slate-300">
                    Tracen Cast
                  </span>
                )}
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                    relation.statusLabel
                  )}`}
                >
                  {relation.statusLabel}
                </span>
              </div>
              <div className="text-[14px] text-[#536471] dark:text-[#71767B] flex items-center gap-1.5 flex-wrap">
                <span>@{character.handle}</span>
                {relation.followsUser && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EFF3F4] dark:bg-[#202327] text-[#536471] dark:text-[#8B98A5]">
                    Follows you
                  </span>
                )}
                <span aria-hidden="true">·</span>
                <span>{character.jpName}</span>
              </div>
              <p className="mt-2.5 text-[15px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug">
                {lore?.tagline || character.bio}
              </p>
              <div className="mt-2.5 flex items-center gap-2.5 flex-wrap text-[13px] text-[#536471] dark:text-[#71767B]">
                <span>{lore?.dorm || character.dorm}</span>
                {lore?.class && <span>· {lore.class}</span>}
                {meta?.height && <span>· {meta.height} cm</span>}
                {OFFICIAL_THREE_SIZES[character.id] && (
                  <span className="tabular-nums">· {OFFICIAL_THREE_SIZES[character.id]}</span>
                )}
                {prettyBirthday && <span>· Birthday {prettyBirthday}</span>}
                {meta?.rlRecord && <span>· Record {meta.rlRecord}</span>}
              </div>

              {/* Realistic Following / Followers Row */}
              <div className="mt-3 flex items-center gap-5 text-[14px] text-[#536471] dark:text-[#71767B]">
                <button
                  type="button"
                  onClick={() => setShowFollowingList((v) => !v)}
                  className="hover:underline text-left"
                >
                  <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                    {formatCompactCount(followingCount)}
                  </strong>{' '}
                  Following
                </button>
                <span>
                  <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                    {formatCompactCount(character.baseFollowers + (relation.following ? 1 : 0))}
                  </strong>{' '}
                  Followers
                </span>
              </div>

              {/* Expandable Following List */}
              {showFollowingList && (
                <div className="mt-3 p-3 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                      Followed by {character.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowFollowingList(false)}
                      className="text-[11px] font-semibold text-[#1D9BF0] hover:underline"
                    >
                      Hide
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                    {followingList.map((fc) => (
                      <button
                        key={fc.id}
                        type="button"
                        onClick={() => {
                          setShowFollowingList(false);
                          onSelectCharacter(fc.id);
                        }}
                        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white dark:hover:bg-[#202327] text-left transition-colors"
                      >
                        <CharacterAvatar
                          character={fc}
                          portraitStyle={currentPortraitStyle}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate flex items-center gap-1">
                            <span className="truncate">{fc.name}</span>
                            {fc.verified && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#536471] dark:text-[#71767B] truncate">
                            @{fc.handle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Per-character GameTora Portrait Switcher */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
              <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] mb-2">
                Profile photo outfit
              </div>
              <div className="grid grid-cols-4 gap-2">
                {PORTRAIT_OPTIONS.map((opt) => {
                  const active = currentPortraitStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeCharacterPortrait(character.id, opt.id)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors ${
                        active
                          ? 'border-[#1D9BF0] bg-[#1D9BF0]/10'
                          : 'border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
                      }`}
                    >
                      <CharacterAvatar
                        character={character}
                        portraitStyle={opt.id}
                        size="md"
                      />
                      <span className="text-[11px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] whitespace-nowrap">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Status AI–style "Your Relationship" Card */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                  Your Relationship
                </h3>
                <span className="text-[12px] text-[#536471] dark:text-[#8B98A5]">
                  Mood: {relation.mood}
                </span>
              </div>

              <div className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`text-[13px] font-bold px-2.5 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                      relation.statusLabel
                    )}`}
                  >
                    {relation.statusLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    {typeof relation.lastDelta === 'number' && relation.lastDelta !== 0 && (
                      <span
                        className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                          relation.lastDelta > 0
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {formatBondDelta(relation.lastDelta)}
                      </span>
                    )}
                    <span className="text-[14px] font-extrabold tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                      {formatBondPercent(relation.affinity)}
                    </span>
                  </div>
                </div>

                {/* Yellow (<35%), Green (>=35%), Red (<0%) Bond Bar */}
                <div className="h-2.5 rounded-full bg-[#E1E8ED] dark:bg-[#2F3336] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${relation.affinity === 0 ? 0 : bondBarWidth}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>

                {relation.lastReason && (
                  <p className="text-[12px] text-[#536471] dark:text-[#A1A9B2] leading-snug">
                    {relation.lastReason}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setEditingChemistry((v) => !v)}
                  className="w-full mt-1 py-2 rounded-xl bg-white dark:bg-[#24272B] hover:bg-[#EFF3F4] dark:hover:bg-[#2F3336] border border-[#EFF3F4] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <HeartHandshake className="w-4 h-4 text-[#1D9BF0]" />
                  {editingChemistry ? 'Done' : 'Change chemistry'}
                </button>

                {editingChemistry && (
                  <div className="pt-2 space-y-2.5 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {RELATIONSHIP_TAGS.map((tag) => {
                        const selected =
                          relation.statusLabel.toLowerCase() === tag.toLowerCase();
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onChangeRelationshipLabel(character.id, tag)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                              selected
                                ? getRelationshipBadgeClass(tag) + ' ring-1 ring-current'
                                : 'border-[#CFD9DE] dark:border-[#333639] bg-white dark:bg-black text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-[#E7E9EA]'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const clean = customChemistry.trim();
                        if (!clean) return;
                        onChangeRelationshipLabel(character.id, clean.slice(0, 42));
                        setCustomChemistry('');
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={customChemistry}
                        onChange={(e) => setCustomChemistry(e.target.value)}
                        placeholder="Custom chemistry (e.g. Secret Lovers and Rivals)"
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white dark:bg-black border border-[#CFD9DE] dark:border-[#333639] text-[12px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
                      />
                      <button
                        type="submit"
                        disabled={!customChemistry.trim()}
                        className="px-3 py-1.5 rounded-xl bg-[#1D9BF0] text-white text-[12px] font-bold disabled:opacity-40"
                      >
                        Set
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {relation.memories.length > 0 && (
                <ul className="pt-1 space-y-1 text-[12px] text-[#536471] dark:text-[#8B98A5] list-disc pl-4">
                  {relation.memories.slice(-5).map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Official GameTora Lorebook Details */}
            {lore && (
              <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-2 text-[13px]">
                <div className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">Profile lore</div>
                {lore.selfIntro && (
                  <p className="italic text-[#536471] dark:text-[#8B98A5] leading-relaxed">
                    “{lore.selfIntro}”
                  </p>
                )}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
                  {lore.strong && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Good at</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.strong}</dd>
                    </div>
                  )}
                  {lore.weak && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Weak at</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.weak}</dd>
                    </div>
                  )}
                  {lore.ears && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Ears</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.ears}</dd>
                    </div>
                  )}
                  {lore.tail && (
                    <div>
                      <dt className="font-semibold text-[#0F1419] dark:text-[#E7E9EA]">Tail</dt>
                      <dd className="text-[#536471] dark:text-[#8B98A5]">{lore.tail}</dd>
                    </div>
                  )}
                </dl>
                {lore.secrets.length > 0 && (
                  <div className="pt-1">
                    <div className="text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA] mb-1">
                      Trivia
                    </div>
                    <ul className="space-y-1 text-[12px] text-[#536471] dark:text-[#8B98A5] list-disc pl-4">
                      {lore.secrets.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Official Gallery Art (Uniform, Racing, 3D Idle Casual) */}
            {(meta?.fullUniformArtUrl || meta?.fullRacingArtUrl || meta?.casualFullUrl) && (
              <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] mb-2">
                  Gallery
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {meta.fullUniformArtUrl && (
                    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-2 text-center">
                      <img
                        src={meta.fullUniformArtUrl}
                        alt={`${character.name} uniform`}
                        referrerPolicy="no-referrer"
                        className="h-36 mx-auto object-contain"
                      />
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-1">
                        Uniform
                      </div>
                    </div>
                  )}
                  {meta.fullRacingArtUrl && (
                    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-2 text-center">
                      <img
                        src={meta.fullRacingArtUrl}
                        alt={`${character.name} racing outfit`}
                        referrerPolicy="no-referrer"
                        className="h-36 mx-auto object-contain"
                      />
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-1">
                        Racing
                      </div>
                    </div>
                  )}
                  {meta.casualFullUrl && (
                    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-2 text-center">
                      <img
                        src={meta.casualFullUrl}
                        alt={`${character.name} casual clothes`}
                        referrerPolicy="no-referrer"
                        className="h-36 mx-auto object-contain"
                      />
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-1">
                        Casual (3D)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Close Circle */}
            {character.closeFriends.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                <p className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] mb-2">
                  Friends & rivals
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {character.closeFriends.map((fid) => {
                    const fc = CHARACTER_BY_ID[fid];
                    if (!fc) return null;
                    return (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => onSelectCharacter(fid)}
                        className="inline-flex items-center gap-1.5 pr-3 pl-1 py-1 rounded-full bg-[#F7F9F9] dark:bg-[#16181C] hover:bg-[#EFF3F4] dark:hover:bg-[#202327] text-[12px] font-medium text-[#0F1419] dark:text-[#E7E9EA] transition-colors"
                      >
                        <CharacterAvatar
                          character={fc}
                          portraitStyle={currentPortraitStyle}
                          size="xs"
                        />
                        <span>{fc.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Action */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#536471] dark:text-[#71767B]">
                Have {character.name} post right now
              </span>
              <button
                type="button"
                onClick={() => {
                  onGeneratePostAbout(character);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold hover:opacity-90 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                New post from her
              </button>
            </div>

            {/* Recent Posts */}
            <div className="mt-4 pt-4 border-t border-[#EFF3F4] dark:border-[#2F3336]">
              <p className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] mb-2">
                Posts on feed ({charPosts.length})
              </p>
              {charPosts.length === 0 ? (
                <p className="text-[13px] text-[#536471] dark:text-[#71767B]">
                  No posts yet. Click “New post from her” or mention @{character.handle}!
                </p>
              ) : (
                <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
                  {charPosts.map((p) => (
                    <div key={p.id} className="py-2.5 first:pt-0">
                      <div className="text-[12px] text-[#536471] dark:text-[#71767B] tabular-nums">
                        {formatRelativeTime(p.createdAt)} · {formatCompactCount(p.likes)} likes
                      </div>
                      <p className="mt-0.5 text-[14px] text-[#0F1419] dark:text-[#E7E9EA]">
                        {p.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
