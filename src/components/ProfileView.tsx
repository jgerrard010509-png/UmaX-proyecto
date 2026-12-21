import { useRef, useState } from 'react';
import { Camera, Download, Link2, RotateCcw, Save, Upload } from 'lucide-react';
import type { PortraitStyle, PostItem, UserPersona } from '../types/social';
import { formatCompactCount } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';
import type { LightboxImageData } from './ImageViewerModal';
import { PostCard } from './PostCard';

interface ProfileViewProps {
  persona: UserPersona;
  posts: PostItem[];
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
        // Center-crop to match target aspect ratio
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
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<'posts' | 'bookmarks'>('posts');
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
    });
    setEditing(false);
  };

  return (
    <div className="pb-20 lg:pb-10">
      {/* User Profile Banner (supports uploaded image or URL!) */}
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

      {/* Hidden Avatar & Banner File Pickers */}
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
              onClick={() => avatarFileRef.current?.click()}
              className="px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#536471] text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] transition-colors whitespace-nowrap"
            >
              Change photo
            </button>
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
            <p className="mt-2.5 text-[15px] text-[#0F1419] dark:text-[#E7E9EA] max-w-xl leading-snug">
              {persona.bio}
            </p>
            <div className="mt-3 flex items-center gap-5 text-[14px] text-[#536471] dark:text-[#71767B]">
              <span>
                <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                  {formatCompactCount(followingCount)}
                </strong>{' '}
                Following
              </span>
              <span>
                <strong className="tabular-nums text-[#0F1419] dark:text-[#E7E9EA]">
                  {formatCompactCount(persona.followers)}
                </strong>{' '}
                Followers
              </span>
            </div>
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
              Bio
              <textarea
                rows={2}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-sm text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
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

      {/* Tabs */}
      <div className="flex border-b border-[#EFF3F4] dark:border-[#2F3336]">
        {(['posts', 'bookmarks'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-[14px] font-bold border-b-[3px] transition-colors capitalize ${
              tab === t
                ? 'border-[#1D9BF0] text-[#0F1419] dark:text-[#E7E9EA]'
                : 'border-transparent text-[#536471] dark:text-[#71767B] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
            }`}
          >
            {t} ({t === 'posts' ? userPosts.length : bookmarkedPosts.length})
          </button>
        ))}
      </div>

      {shownPosts.length === 0 ? (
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
    </div>
  );
}
