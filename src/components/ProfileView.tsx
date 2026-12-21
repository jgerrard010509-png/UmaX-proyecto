import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  BookOpen,
  Camera,
  Download,
  Flame,
  Laugh,
  Link2,
  Lock,
  RotateCcw,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import {
  formatBondDelta,
  formatBondPercent,
  getBondBarColor,
  getRelationshipBadgeClass,
} from '../data/initialWorld';
import type {
  ActivityLogItem,
  CharacterRelation,
  PortraitStyle,
  PostItem,
  UserPersona,
} from '../types/social';
import { formatCompactCount, formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';
import type { LightboxImageData } from './ImageViewerModal';
import { PostCard } from './PostCard';

interface ProfileViewProps {
  persona: UserPersona;
  posts: PostItem[];
  relations: Record<string, CharacterRelation>;
  activityLog: ActivityLogItem[];
  followingCount: number;
  dayNumber: number;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onUpdatePersona: (next: UserPersona) => void;
  onOpenPersonaSetup?: () => void;
  onExportSave: () => void;
  onImportSave: (file: File) => void;
  onResetWorld: () => void;
  onLikePost: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onLikeReply: (postId: string, replyId: string) => void;
  onSelectCharacter: (charId: string) => void;
  onSelectTag: (tag: string) => void;
  onSubmitReply: (postId: string, content: string) => Promise<void>;
  onExpandReplies?: (postId: string) => Promise<void>;
  onStartQuote: (post: PostItem) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  onOpenPost?: (postId: string) => void;
  replyingPostId: string | null;
  expandingPostId?: string | null;
  externalShowActivityLog?: boolean;
  onCloseExternalActivityLog?: () => void;
}

const AVATAR_SWATCHES = ['#0F1419', '#1D9BF0', '#00BA7C', '#F91880', '#D97706', '#7C3AED'];

async function resizeImageToDataUrl(
  file: File,
  targetW = 256,
  targetH = 256
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const targetRatio = targetW / targetH;
        const srcRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function ProfileView({
  persona,
  posts,
  relations,
  activityLog,
  followingCount,
  dayNumber,
  getPortraitStyle,
  onUpdatePersona,
  onOpenPersonaSetup,
  onExportSave,
  onImportSave,
  onResetWorld,
  onLikePost,
  onRepost,
  onBookmark,
  onLikeReply,
  onSelectCharacter,
  onSelectTag,
  onSubmitReply,
  onExpandReplies,
  onStartQuote,
  onOpenImage,
  onOpenPost,
  replyingPostId,
  expandingPostId,
  externalShowActivityLog,
  onCloseExternalActivityLog,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<'overview' | 'posts' | 'bookmarks'>('overview');
  const [relSort, setRelSort] = useState<'bond' | 'az'>('bond');
  const [showActivityLog, setShowActivityLog] = useState(false);
  const isActivityLogOpen = showActivityLog || Boolean(externalShowActivityLog);
  const closeActivityLog = () => {
    setShowActivityLog(false);
    onCloseExternalActivityLog?.();
  };
  const [logFilter, setLogFilter] = useState<'all' | 'post' | 'dm' | 'plan' | 'event'>('all');
  const [form, setForm] = useState<UserPersona>(persona);
  const [avatarUrlDraft, setAvatarUrlDraft] = useState('');
  const [bannerUrlDraft, setBannerUrlDraft] = useState('');
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const bannerFileRef = useRef<HTMLInputElement | null>(null);

  const userPosts = posts.filter((p) => p.authorId === 'user');
  const bookmarkedPosts = posts.filter((p) => p.bookmarkedByUser);
  const shownPosts = tab === 'posts' ? userPosts : bookmarkedPosts;
  const activeBanner = (editing ? form.bannerUrl : persona.bannerUrl) || '';

  const activeRelationships = useMemo(() => {
    const entries = Object.entries(relations)
      .filter(([id, rel]) => {
        if (!CHARACTER_BY_ID[id]) return false;
        return (
          rel.affinity !== 0 ||
          Boolean(rel.followsUser) ||
          Boolean(rel.following) ||
          Boolean(rel.lastInteractedAt)
        );
      })
      .map(([id, rel]) => ({
        char: CHARACTER_BY_ID[id],
        rel,
      }));
    return entries.sort((a, b) =>
      relSort === 'az'
        ? a.char.name.localeCompare(b.char.name)
        : Math.abs(b.rel.affinity) - Math.abs(a.rel.affinity) ||
          b.rel.affinity - a.rel.affinity ||
          a.char.name.localeCompare(b.char.name)
    );
  }, [relations, relSort]);

  const filteredLog = useMemo(() => {
    if (logFilter === 'all') return activityLog;
    if (logFilter === 'post') return activityLog.filter((i) => i.kind === 'post' || i.kind === 'reply');
    return activityLog.filter((i) => i.kind === logFilter);
  }, [activityLog, logFilter]);

  const handleAvatarFile = async (file: File) => {
    setUploadErr(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256, 256);
      const next = { ...(editing ? form : persona), avatarUrl: dataUrl };
      setForm(next);
      onUpdatePersona(next);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Failed to upload image.');
    }
  };

  const handleBannerFile = async (file: File) => {
    setUploadErr(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 1200, 400);
      const next = { ...(editing ? form : persona), bannerUrl: dataUrl };
      setForm(next);
      onUpdatePersona(next);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Failed to upload banner.');
    }
  };

  const handleApplyAvatarUrl = () => {
    const trimmed = avatarUrlDraft.trim();
    if (!trimmed) return;
    const next = { ...(editing ? form : persona), avatarUrl: trimmed };
    setForm(next);
    onUpdatePersona(next);
    setAvatarUrlDraft('');
  };

  const handleApplyBannerUrl = () => {
    const trimmed = bannerUrlDraft.trim();
    if (!trimmed) return;
    const next = { ...(editing ? form : persona), bannerUrl: trimmed };
    setForm(next);
    onUpdatePersona(next);
    setBannerUrlDraft('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePersona({
      ...form,
      displayName: form.displayName.trim() || persona.displayName,
      handle: form.handle.trim().replace(/[^A-Za-z0-9_]/g, '') || persona.handle,
      description: (form.description || '').trim().slice(0, 800),
    });
    setEditing(false);
  };

  const followerDelta = persona.lastFollowerDelta ?? 0;

  return (
    <div className="pb-20 lg:pb-10">
      {/* Banner */}
      <div
        className="h-40 sm:h-48 overflow-hidden relative border-b border-[#EFF3F4] dark:border-[#2F3336] group"
        style={{
          background: `linear-gradient(135deg, ${persona.avatarColor || '#0F1419'} 0%, #1D9BF0 100%)`,
        }}
      >
        {activeBanner && (
          <img
            src={activeBanner}
            alt="Profile banner"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        )}
        <button
          type="button"
          onClick={() => bannerFileRef.current?.click()}
          className="absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white text-[12px] font-semibold backdrop-blur-xs transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
          {activeBanner ? 'Change banner' : 'Add banner'}
        </button>
      </div>

      <input
        ref={avatarFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleAvatarFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={bannerFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleBannerFile(f);
          e.target.value = '';
        }}
      />

      {/* Profile Header */}
      <div className="px-4 pb-4 border-b border-[#EFF3F4] dark:border-[#2F3336]">
        <div className="flex items-end justify-between -mt-11 gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => avatarFileRef.current?.click()}
            className="relative group rounded-full ring-4 ring-white dark:ring-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0]"
            title="Change profile photo"
            aria-label="Change profile photo"
          >
            <CharacterAvatar userPersona={editing ? form : persona} size="xl" />
            <span className="absolute inset-0 rounded-full bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
              <Camera className="w-5 h-5" />
            </span>
          </button>

          <div className="flex items-center gap-2 pt-3 flex-wrap">
            <button
              type="button"
              onClick={() => setShowActivityLog(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#1D9BF0]" />
              Activity Log
            </button>
            {onOpenPersonaSetup && (
              <button
                type="button"
                onClick={onOpenPersonaSetup}
                className="px-3.5 py-1.5 rounded-full bg-[#1D9BF0]/10 border border-[#1D9BF0]/30 text-[13px] font-bold text-[#1D9BF0] hover:bg-[#1D9BF0]/20 transition-colors whitespace-nowrap"
              >
                Switch persona
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setForm(persona);
                setEditing((v) => !v);
              }}
              className="px-4 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors"
            >
              {editing ? 'Cancel' : 'Edit profile'}
            </button>
          </div>
        </div>

        {uploadErr && (
          <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{uploadErr}</p>
        )}

        {!editing ? (
          <div className="mt-3">
            <h2 className="text-xl font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
              {persona.displayName}
            </h2>
            <div className="text-[14px] text-[#536471] dark:text-[#71767B] flex items-center gap-1.5 flex-wrap">
              <span>@{persona.handle}</span>
              <span aria-hidden="true">·</span>
              <span>{persona.role}</span>
              <span aria-hidden="true">·</span>
              <span>Day {dayNumber}</span>
            </div>
            {/* Public Bio ONLY — private description is NEVER rendered here! */}
            <p className="mt-2.5 text-[15px] text-[#0F1419] dark:text-[#E7E9EA] max-w-xl leading-snug">
              {persona.bio}
            </p>
            <div className="mt-3 flex items-center gap-5 text-[14px] text-[#536471] dark:text-[#71767B] flex-wrap">
              <span>
                <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                  {formatCompactCount(followingCount)}
                </strong>{' '}
                Following
              </span>
              <span className="inline-flex items-center gap-1.5">
                <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                  {formatCompactCount(persona.followers)}
                </strong>{' '}
                Followers
                {followerDelta !== 0 && (
                  <span
                    className={`text-[12px] font-bold tabular-nums px-1.5 py-0.5 rounded-full ${
                      followerDelta > 0
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {followerDelta > 0 ? `+${formatCompactCount(followerDelta)}` : formatCompactCount(followerDelta)}
                  </span>
                )}
              </span>
            </div>
            {followerDelta !== 0 && persona.lastFollowerReason && (
              <p className="mt-1.5 text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                {persona.lastFollowerReason}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-4 space-y-3 max-w-lg">
            {/* Avatar URL / Reset quick bar */}
            <div className="space-y-2 pb-3 border-b border-[#EFF3F4] dark:border-[#2F3336]">
              <div className="text-xs font-semibold text-[#0F1419] dark:text-[#E7E9EA]">
                Profile picture
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => avatarFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:opacity-90"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload image
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, avatarUrl: '' })}
                  className="px-3 py-1.5 rounded-lg border border-[#CFD9DE] dark:border-[#2F3336] text-xs font-medium text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]"
                >
                  Use initials
                </button>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Link2 className="w-3.5 h-3.5 text-[#536471] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={avatarUrlDraft}
                    onChange={(e) => setAvatarUrlDraft(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyAvatarUrl}
                  disabled={!avatarUrlDraft.trim()}
                  className="px-3 py-1.5 rounded-lg bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-xs font-bold disabled:opacity-40"
                >
                  Set
                </button>
              </div>
            </div>

            {/* Banner URL / Upload / Reset */}
            <div className="space-y-2 pb-3 border-b border-[#EFF3F4] dark:border-[#2F3336]">
              <div className="text-xs font-semibold text-[#0F1419] dark:text-[#E7E9EA]">
                Profile banner
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => bannerFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs font-semibold text-[#0F1419] dark:text-[#E7E9EA] hover:opacity-90"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload banner
                </button>
                {form.bannerUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, bannerUrl: '' })}
                    className="px-3 py-1.5 rounded-lg border border-[#CFD9DE] dark:border-[#2F3336] text-xs font-medium text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]"
                  >
                    Remove banner
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Link2 className="w-3.5 h-3.5 text-[#536471] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={bannerUrlDraft}
                    onChange={(e) => setBannerUrlDraft(e.target.value)}
                    placeholder="Or paste a banner image URL..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyBannerUrl}
                  disabled={!bannerUrlDraft.trim()}
                  className="px-3 py-1.5 rounded-lg bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-xs font-bold disabled:opacity-40"
                >
                  Set
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                Name
                <input
                  type="text"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-sm text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                Handle
                <input
                  type="text"
                  value={form.handle}
                  onChange={(e) => setForm({ ...form, handle: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-sm text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
              </label>
            </div>
            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              Role
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-sm text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
              />
            </label>
            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              Public Bio
              <textarea
                rows={2}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-sm text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
              />
            </label>
            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-[#E7E9EA]">
                <Lock className="w-3.5 h-3.5 text-[#1D9BF0]" />
                Description (private — AI context only)
              </span>
              <span className="block text-[11px] font-normal text-[#536471] dark:text-[#71767B] mt-0.5">
                Never shown on your public profile. Umas use this to naturally know your tastes, background, and personality.
              </span>
              <textarea
                rows={3}
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Likes, origin, hobbies, quirks..."
                className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-sm text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
              />
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#536471] dark:text-[#8B98A5]">Initials color:</span>
              {AVATAR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setForm({ ...form, avatarColor: hex })}
                  className={`w-5 h-5 rounded-full border-2 ${
                    form.avatarColor === hex
                      ? 'border-[#1D9BF0] scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Color ${hex}`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-xs font-bold hover:opacity-90"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          </form>
        )}

        {/* Save tools */}
        <div className="mt-4 pt-3 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onExportSave}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFD9DE] dark:border-[#2F3336] text-xs font-medium text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]"
          >
            <Download className="w-3.5 h-3.5" />
            Export save
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFD9DE] dark:border-[#2F3336] text-xs font-medium text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C]"
          >
            <Upload className="w-3.5 h-3.5" />
            Import save
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportSave(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={onResetWorld}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset timeline
          </button>
        </div>
      </div>

      {/* Status AI Profile Tabs: Overview | Posts | Bookmarks */}
      <div className="flex border-b border-[#EFF3F4] dark:border-[#2F3336]">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'posts', label: `Posts (${userPosts.length})` },
            { id: 'bookmarks', label: `Bookmarks (${bookmarkedPosts.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 py-3 text-[14px] font-bold border-b-[3px] transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'border-[#1D9BF0] text-[#0F1419] dark:text-[#E7E9EA]'
                : 'border-transparent text-[#536471] dark:text-[#71767B] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' ? (
        <div className="px-4 py-4 space-y-4">
          {/* Status AI Social Media Presence: Humor & Aura */}
          {(() => {
            const humor = Math.max(0, Math.min(100, persona.humor ?? 50));
            const aura = Math.max(0, Math.min(100, persona.aura ?? 50));
            const hDelta = persona.lastHumorDelta ?? 0;
            const aDelta = persona.lastAuraDelta ?? 0;
            const barColorFor = (val: number) =>
              val >= 65 ? '#22C55E' : val >= 35 ? '#FACC15' : '#F4212E';
            return (
              <div className="space-y-2.5">
                <h3 className="text-[16px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                  Social Media Presence
                </h3>
                <div className="p-4 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#14161A] space-y-4">
                  {/* Humor */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                        <Laugh className="w-4 h-4 text-yellow-500" />
                        Humor
                      </span>
                      <div className="flex items-center gap-2">
                        {hDelta !== 0 && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[11px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-full ${
                              hDelta > 0
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {hDelta > 0 ? (
                              <ArrowUp className="w-3 h-3 stroke-[2.5]" />
                            ) : (
                              <ArrowDown className="w-3 h-3 stroke-[2.5]" />
                            )}
                            {Math.abs(hDelta).toFixed(1)}%
                          </span>
                        )}
                        <span className="text-[13px] font-extrabold tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                          {humor.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[#E1E8ED] dark:bg-[#2A2E33] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(2, humor)}%`, backgroundColor: barColorFor(humor) }}
                      />
                    </div>
                    {persona.lastHumorReason && (
                      <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                        {persona.lastHumorReason}
                      </p>
                    )}
                  </div>

                  {/* Aura */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                        <Flame className="w-4 h-4 text-amber-500" />
                        Aura
                      </span>
                      <div className="flex items-center gap-2">
                        {aDelta !== 0 && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[11px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-full ${
                              aDelta > 0
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {aDelta > 0 ? (
                              <ArrowUp className="w-3 h-3 stroke-[2.5]" />
                            ) : (
                              <ArrowDown className="w-3 h-3 stroke-[2.5]" />
                            )}
                            {Math.abs(aDelta).toFixed(1)}%
                          </span>
                        )}
                        <span className="text-[13px] font-extrabold tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                          {aura.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[#E1E8ED] dark:bg-[#2A2E33] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(2, aura)}%`, backgroundColor: barColorFor(aura) }}
                      />
                    </div>
                    {persona.lastAuraReason && (
                      <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                        {persona.lastAuraReason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[16px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
              Relationships ({activeRelationships.length})
            </h3>
            <div className="inline-flex p-0.5 rounded-lg bg-[#EFF3F4] dark:bg-[#16181C]">
              {(
                [
                  { id: 'bond', label: 'Bond' },
                  { id: 'az', label: 'A–Z' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRelSort(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    relSort === opt.id
                      ? 'bg-white dark:bg-[#2F3336] text-[#0F1419] dark:text-white shadow-xs'
                      : 'text-[#536471] dark:text-[#71767B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {activeRelationships.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-[#CFD9DE] dark:border-[#2F3336] text-center text-[13px] text-[#536471] dark:text-[#71767B]">
              Post, reply, or message Umas to start building relationships.
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeRelationships.map(({ char, rel }) => {
                const barWidth = Math.max(2, Math.min(100, Math.abs(rel.affinity)));
                const barColor = getBondBarColor(rel.affinity);
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => onSelectCharacter(char.id)}
                    className="w-full text-left p-3.5 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#14161A] hover:border-[#1D9BF0]/50 transition-colors space-y-2"
                  >
                    <div className="flex items-start gap-3">
                      <CharacterAvatar
                        character={char}
                        portraitStyle={getPortraitStyle(char.id)}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA] truncate">
                              {char.name}
                            </span>
                            {char.verified && (
                              <BadgeCheck className="w-4 h-4 text-[#1D9BF0] shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {typeof rel.lastDelta === 'number' && rel.lastDelta !== 0 && (
                              <span
                                className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-full ${
                                  rel.lastDelta > 0
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                                }`}
                              >
                                {formatBondDelta(rel.lastDelta)}
                              </span>
                            )}
                            <span className="text-[13px] font-extrabold tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                              {formatBondPercent(rel.affinity)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                          <span className="text-[12px] text-[#536471] dark:text-[#71767B]">
                            @{char.handle}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRelationshipBadgeClass(
                              rel.statusLabel
                            )}`}
                          >
                            {rel.statusLabel}
                          </span>
                          {rel.followsUser && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EFF3F4] dark:bg-[#202327] text-[#536471] dark:text-[#8B98A5]">
                              Follows you
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Yellow (<35%), Green (>=35%), Red (<0%) Bond Progress Bar */}
                    <div className="h-2 rounded-full bg-[#E1E8ED] dark:bg-[#2A2E33] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${rel.affinity === 0 ? 0 : barWidth}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>

                    {rel.lastReason && (
                      <p className="text-[12px] text-[#536471] dark:text-[#9CA3AF] leading-snug">
                        {rel.lastReason}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : shownPosts.length === 0 ? (
        <div className="px-6 py-14 text-center text-sm text-[#536471] dark:text-[#71767B]">
          {tab === 'posts' ? 'You have not posted yet.' : 'No bookmarked posts yet.'}
        </div>
      ) : (
        shownPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            userPersona={persona}
            getPortraitStyle={getPortraitStyle}
            onLikePost={onLikePost}
            onRepost={onRepost}
            onBookmark={onBookmark}
            onLikeReply={onLikeReply}
            onSelectCharacter={onSelectCharacter}
            onSelectTag={onSelectTag}
            onSubmitReply={onSubmitReply}
            onExpandReplies={onExpandReplies}
            onStartQuote={onStartQuote}
            onOpenImage={onOpenImage}
            onOpenPost={onOpenPost}
            isReplying={replyingPostId === post.id}
            isExpandingReplies={expandingPostId === post.id}
          />
        ))
      )}

      {/* Status AI Activity Log Modal */}
      {isActivityLogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
          onClick={closeActivityLog}
        >
          <div
            className="w-full sm:max-w-[600px] max-h-[88vh] bg-white dark:bg-[#0B0D10] sm:rounded-3xl rounded-t-3xl border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[18px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                  Activity Log
                </h3>
                <p className="text-[12px] text-[#536471] dark:text-[#71767B]">
                  Follower swings, Aura & Humor shifts, and relationship changes.
                </p>
              </div>
              <button
                type="button"
                onClick={closeActivityLog}
                className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#536471]"
                aria-label="Close activity log"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Pills */}
            <div className="px-5 py-2.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'post', label: 'Posts' },
                  { id: 'dm', label: 'DMs' },
                  { id: 'plan', label: 'Plans' },
                  { id: 'event', label: 'Events' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLogFilter(f.id)}
                  className={`px-3 py-1 rounded-full text-[12px] font-bold transition-colors whitespace-nowrap ${
                    logFilter === f.id
                      ? 'bg-[#1D9BF0] text-white'
                      : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
              {filteredLog.length === 0 ? (
                <div className="py-12 text-center text-[13px] text-[#536471] dark:text-[#71767B]">
                  No activity logged yet. Post, text, or hang out with an Uma to see outcomes here.
                </div>
              ) : (
                filteredLog.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#14161A] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#1D9BF0]/12 text-[#1D9BF0]">
                            {item.kind}
                          </span>
                          <span className="text-[14px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                            {item.title}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-0.5">
                          Day {item.dayNumber} · {formatRelativeTime(item.createdAt)}
                        </div>
                      </div>
                      {typeof item.followerDelta === 'number' && item.followerDelta !== 0 && (
                        <span
                          className={`shrink-0 text-[12px] font-extrabold tabular-nums px-2 py-0.5 rounded-full ${
                            item.followerDelta > 0
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {item.followerDelta > 0
                            ? `+${formatCompactCount(item.followerDelta)}`
                            : formatCompactCount(item.followerDelta)}{' '}
                          followers
                        </span>
                      )}
                    </div>

                    {item.summary && (
                      <p className="text-[13px] text-[#0F1419] dark:text-[#D9DEE3] leading-snug">
                        {item.summary}
                      </p>
                    )}

                    {item.followerReason && (
                      <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] italic">
                        {item.followerReason}
                      </p>
                    )}

                    {((item.humorDelta ?? 0) !== 0 || (item.auraDelta ?? 0) !== 0) && (
                      <div className="flex items-center gap-2 flex-wrap">
                        {(item.auraDelta ?? 0) !== 0 && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                              (item.auraDelta ?? 0) > 0
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            }`}
                            title={item.auraReason}
                          >
                            Aura {(item.auraDelta ?? 0) > 0 ? '↑' : '↓'} {Math.abs(item.auraDelta ?? 0).toFixed(1)}%
                          </span>
                        )}
                        {(item.humorDelta ?? 0) !== 0 && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                              (item.humorDelta ?? 0) > 0
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            }`}
                            title={item.humorReason}
                          >
                            Humor {(item.humorDelta ?? 0) > 0 ? '↑' : '↓'} {Math.abs(item.humorDelta ?? 0).toFixed(1)}%
                          </span>
                        )}
                      </div>
                    )}

                    {item.changes.length > 0 && (
                      <div className="pt-2 border-t border-[#EFF3F4] dark:border-[#2A2E33] space-y-2">
                        {item.changes.map((chg, idx) => {
                          const c = CHARACTER_BY_ID[chg.charId];
                          if (!c) return null;
                          return (
                            <button
                              key={`${chg.charId}-${idx}`}
                              type="button"
                              onClick={() => {
                                closeActivityLog();
                                onSelectCharacter(c.id);
                              }}
                              className="w-full flex items-start gap-2.5 text-left hover:opacity-90"
                            >
                              <CharacterAvatar
                                character={c}
                                portraitStyle={getPortraitStyle(c.id)}
                                size="xs"
                                className="mt-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[12px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                                    {c.name}{' '}
                                    <span className="font-normal text-[#536471] dark:text-[#71767B]">
                                      @{c.handle}
                                    </span>
                                  </span>
                                  <span
                                    className={`shrink-0 text-[12px] font-extrabold tabular-nums ${
                                      chg.delta > 0
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : chg.delta < 0
                                          ? 'text-rose-600 dark:text-rose-400'
                                          : 'text-[#536471]'
                                    }`}
                                  >
                                    {formatBondDelta(chg.delta)}
                                  </span>
                                </div>
                                {chg.reason && (
                                  <p className="text-[11px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                                    {chg.reason}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
