import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  Link2,
  Lock,
  Search,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import type { UserPersona } from '../types/social';
import { formatCompactCount } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';

import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../easter-eggs/CreatorRecognition';

interface PersonaSetupModalProps {
  initialPersona: UserPersona;
  savedPersonas: UserPersona[];
  canClose: boolean;
  initialStep?: 'profile' | 'starter';
  starterOnly?: boolean;
  isVerifiedCreator?: boolean;
  onSavePersona: (
    persona: UserPersona,
    starterCharId?: string,
    options?: { saveToGlobalLibrary?: boolean }
  ) => void;
  onClose: () => void;
}

const ROLE_PRESETS = [
  'Tracen Trainer',
  'Classmate',
  'Rival Trainee',
  'Track Journalist',
  'Student Council',
  'Superfan',
];

const AVATAR_SWATCHES = ['#0F1419', '#1D9BF0', '#00BA7C', '#F91880', '#D97706', '#7C3AED'];

async function resizeToDataUrl(
  file: File,
  targetW: number,
  targetH: number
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
      img.onerror = () => reject(new Error('Could not load that image.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function PersonaSetupModal({
  initialPersona,
  savedPersonas,
  canClose,
  initialStep = 'profile',
  starterOnly = false,
  isVerifiedCreator = false,
  onSavePersona,
  onClose,
}: PersonaSetupModalProps) {
  const [step, setStep] = useState<'profile' | 'starter'>(initialStep);
  const [displayName, setDisplayName] = useState(
    canClose ? initialPersona.displayName : ''
  );
  const [handle, setHandle] = useState(canClose ? initialPersona.handle : '');
  const [role, setRole] = useState(initialPersona.role || 'Tracen Trainer');
  const [bio, setBio] = useState(canClose ? initialPersona.bio : '');
  const [description, setDescription] = useState(
    canClose ? initialPersona.description || '' : ''
  );
  const [avatarUrl, setAvatarUrl] = useState(canClose ? initialPersona.avatarUrl : '');
  const [bannerUrl, setBannerUrl] = useState(canClose ? initialPersona.bannerUrl || '' : '');
  const [avatarColor, setAvatarColor] = useState(initialPersona.avatarColor || '#1D9BF0');
  const [avatarUrlDraft, setAvatarUrlDraft] = useState('');
  const [saveToGlobalLibrary, setSaveToGlobalLibrary] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Day-1 Starter Uma Picker state (first-time setup only)
  const [starterQuery, setStarterQuery] = useState('');
  const [starterSort, setStarterSort] = useState<'az' | 'popular'>('az');
  const [selectedStarterId, setSelectedStarterId] = useState<string>('admire-vega');

  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const bannerFileRef = useRef<HTMLInputElement | null>(null);

  const starterCandidates = useMemo(() => {
    const q = starterQuery.trim().toLowerCase();
    const list = UMAMUSUME_CHARACTERS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.jpName.toLowerCase().includes(q) ||
        c.dorm.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) =>
      starterSort === 'az'
        ? a.name.localeCompare(b.name)
        : b.baseFollowers - a.baseFollowers
    );
  }, [starterQuery, starterSort]);

  const selectedStarter = CHARACTER_BY_ID[selectedStarterId];

  const previewPersona: UserPersona = {
    displayName: displayName.trim() || 'You',
    handle: handle.trim().replace(/[^A-Za-z0-9_]/g, '') || 'your_handle',
    role: role.trim() || 'Tracen Trainer',
    bio: bio.trim() || 'Just joined UmaX at Tracen Academy.',
    description: description.trim() || undefined,
    avatarUrl,
    bannerUrl: bannerUrl || undefined,
    avatarColor,
    followers: initialPersona.followers || 10000,
    reputationTitle: initialPersona.reputationTitle || 'Rising Member',
  };

  const buildCleanPersona = (): UserPersona | null => {
    const cleanName = displayName.trim();
    const cleanHandle = handle.trim().replace(/^@/, '').replace(/[^A-Za-z0-9_]/g, '');
    if (!cleanName) {
      setErr('Please enter a display name.');
      return null;
    }
    const finalHandle =
      cleanHandle ||
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 18) ||
      'tracen_member';
    if (
      !isVerifiedCreator &&
      (isReservedCreatorHandle(finalHandle) ||
        normalizeIdentityToken(finalHandle) === CREATOR_CANONICAL_USERNAME)
    ) {
      setErr(
        `Are you sure? @${CREATOR_CANONICAL_HANDLE} (and close spellings) is reserved exclusively for the verified UmaX creator account. Please pick a different handle.`
      );
      return null;
    }
    return {
      ...initialPersona,
      displayName: cleanName.slice(0, 32),
      handle: finalHandle.slice(0, 20),
      role: role.trim().slice(0, 40) || 'Tracen Trainer',
      bio: bio.trim().slice(0, 200) || 'New around Tracen Academy. DMs open!',
      description: description.trim().slice(0, 800) || '',
      avatarUrl,
      bannerUrl: bannerUrl || undefined,
      avatarColor,
      followers: canClose ? initialPersona.followers || 10000 : 10000,
      reputationTitle: initialPersona.reputationTitle || role.trim() || 'Rising Member',
    };
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = buildCleanPersona();
    if (!clean) return;
    if (canClose) {
      onSavePersona(clean, undefined, { saveToGlobalLibrary });
    } else {
      setErr(null);
      setStep('starter');
    }
  };

  const handleFinishWithStarter = () => {
    const clean = starterOnly ? { ...initialPersona, followers: 10000 } : buildCleanPersona();
    if (!clean) {
      setStep('profile');
      return;
    }
    if (!selectedStarterId || !CHARACTER_BY_ID[selectedStarterId]) {
      setErr('Pick one Uma to follow you from Day 1.');
      return;
    }
    onSavePersona(clean, selectedStarterId, { saveToGlobalLibrary });
  };

  const loadSavedPersona = (p: UserPersona) => {
    setDisplayName(p.displayName);
    setHandle(p.handle);
    setRole(p.role);
    setBio(p.bio);
    setDescription(p.description || '');
    setAvatarUrl(p.avatarUrl);
    setBannerUrl(p.bannerUrl || '');
    setAvatarColor(p.avatarColor);
    setErr(null);
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-5"
      onClick={() => canClose && onClose()}
    >
      <div
        className="w-full max-w-[560px] max-h-[92vh] bg-white dark:bg-black rounded-3xl border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {!canClose && !starterOnly && step === 'starter' && (
              <button
                type="button"
                onClick={() => {
                  setStep('profile');
                  setErr(null);
                }}
                className="p-1.5 -ml-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#0F1419] dark:text-[#E7E9EA]"
                aria-label="Back to profile setup"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="text-[19px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                {starterOnly
                  ? 'Choose your Day-1 follower'
                  : canClose
                    ? 'Edit or switch persona'
                    : step === 'profile'
                      ? 'Welcome to UmaX'
                      : 'Choose your Day-1 follower'}
              </h2>
              <p className="text-[13px] text-[#536471] dark:text-[#71767B] truncate">
                {starterOnly
                  ? 'Pick 1 Uma to follow you & text you first on Day 1.'
                  : canClose
                    ? 'Update your public profile and private AI knowledge.'
                    : step === 'profile'
                      ? 'Step 1 of 2 · You start with 10K followers.'
                      : 'Step 2 of 2 · Only this Uma follows you & texts first.'}
              </p>
            </div>
          </div>
          {canClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#536471]"
              aria-label="Close setup"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {step === 'profile' ? (
          <form
            onSubmit={handleProfileSubmit}
            className="overflow-y-auto custom-scrollbar px-5 py-4 space-y-4 flex-1"
          >
            {/* Saved Personas Quick Switch */}
            {savedPersonas.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#536471] dark:text-[#71767B]">
                  Saved personas
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {savedPersonas.map((p) => {
                    const selected =
                      p.handle.toLowerCase() === handle.trim().replace(/^@/, '').toLowerCase() &&
                      handle.trim() !== '';
                    return (
                      <button
                        key={p.handle}
                        type="button"
                        onClick={() => loadSavedPersona(p)}
                        className={`shrink-0 inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-[12px] font-semibold transition-colors ${
                          selected
                            ? 'border-[#1D9BF0] bg-[#1D9BF0]/10 text-[#0F1419] dark:text-white'
                            : 'border-[#EFF3F4] dark:border-[#2F3336] text-[#536471] dark:text-[#8B98A5] hover:border-[#CFD9DE]'
                        }`}
                      >
                        <CharacterAvatar userPersona={p} size="xs" />
                        <span>{p.displayName}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#1D9BF0]" />}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setDisplayName('');
                      setHandle('');
                      setBio('');
                      setDescription('');
                      setAvatarUrl('');
                      setBannerUrl('');
                      setErr(null);
                    }}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#1D9BF0] hover:bg-[#1D9BF0]/5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    New
                  </button>
                </div>
              </div>
            )}

            {/* Live Profile Preview (Banner + Avatar) */}
            <div className="rounded-2xl overflow-hidden border border-[#EFF3F4] dark:border-[#2F3336]">
              <div
                className="h-24 relative"
                style={{
                  background: `linear-gradient(135deg, ${avatarColor} 0%, #1D9BF0 100%)`,
                }}
              >
                {bannerUrl && (
                  <img
                    src={bannerUrl}
                    alt="Banner preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                )}
                <button
                  type="button"
                  onClick={() => bannerFileRef.current?.click()}
                  className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-semibold"
                >
                  <Camera className="w-3 h-3" />
                  {bannerUrl ? 'Change banner' : 'Banner'}
                </button>
              </div>
              <div className="px-4 pb-3 bg-white dark:bg-[#0A0A0A]">
                <div className="flex items-end justify-between -mt-9">
                  <button
                    type="button"
                    onClick={() => avatarFileRef.current?.click()}
                    className="relative group rounded-full ring-4 ring-white dark:ring-[#0A0A0A]"
                    title="Upload avatar"
                  >
                    <CharacterAvatar userPersona={previewPersona} size="lg" />
                    <span className="absolute inset-0 rounded-full bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                      <Camera className="w-4 h-4" />
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 pb-1">
                    {AVATAR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setAvatarColor(hex)}
                        className={`w-5 h-5 rounded-full border-2 transition-transform ${
                          avatarColor === hex
                            ? 'border-[#1D9BF0] scale-110'
                            : 'border-transparent'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Select color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-2">
                  <div className="text-[15px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                    {previewPersona.displayName}
                  </div>
                  <div className="text-[12px] text-[#536471] dark:text-[#71767B]">
                    @{previewPersona.handle} · {previewPersona.role} ·{' '}
                    {formatCompactCount(previewPersona.followers)} followers
                  </div>
                </div>
              </div>
            </div>

            <input
              ref={avatarFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    setAvatarUrl(await resizeToDataUrl(f, 256, 256));
                    setErr(null);
                  } catch (error) {
                    setErr(error instanceof Error ? error.message : 'Upload failed.');
                  }
                }
                e.target.value = '';
              }}
            />
            <input
              ref={bannerFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    setBannerUrl(await resizeToDataUrl(f, 1200, 400));
                    setErr(null);
                  } catch (error) {
                    setErr(error instanceof Error ? error.message : 'Banner upload failed.');
                  }
                }
                e.target.value = '';
              }}
            />

            {/* Avatar Upload / URL Row */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs font-semibold text-[#0F1419] dark:text-[#E7E9EA]"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload photo
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="px-2.5 py-1.5 rounded-lg border border-[#CFD9DE] dark:border-[#2F3336] text-xs text-[#536471]"
                >
                  Use initials
                </button>
              )}
              <div className="relative flex-1 min-w-[160px]">
                <Link2 className="w-3.5 h-3.5 text-[#536471] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={avatarUrlDraft}
                  onChange={(e) => setAvatarUrlDraft(e.target.value)}
                  onBlur={() => {
                    if (avatarUrlDraft.trim()) {
                      setAvatarUrl(avatarUrlDraft.trim());
                      setAvatarUrlDraft('');
                    }
                  }}
                  placeholder="Or paste photo URL"
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                Display name
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    setErr(null);
                  }}
                  placeholder="e.g. Alex"
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                  autoFocus={!canClose}
                />
              </label>
              <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                @handle
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.replace(/^@/, ''))}
                  placeholder="e.g. alex_tracen"
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                Role at Tracen
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ROLE_PRESETS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`px-2.5 py-1 rounded-full text-[12px] font-semibold transition-colors ${
                      role === r
                        ? 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                        : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Or type a custom role..."
                className="w-full px-3 py-1.5 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
              />
            </div>

            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              Public Bio
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Short bio shown on your profile..."
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
              />
            </label>

            {/* Hidden Character-Knowledge Description */}
            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-[#E7E9EA]">
                <Lock className="w-3.5 h-3.5 text-[#1D9BF0]" />
                Description (private — AI knowledge only)
              </span>
              <span className="block text-[11px] font-normal text-[#536471] dark:text-[#71767B] mt-0.5">
                Hidden from your public profile. Umas naturally know your likes, hometown, hobbies, and vibe.
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Former track sprinter from Hokkaido who loves ramen, late-night stargazing, and dry sarcasm. Quiet around crowds but fiercely loyal to close friends..."
                className="mt-1.5 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
              />
            </label>

            {err && <p className="text-xs font-medium text-rose-500">{err}</p>}

            {/* Optional save to account-level Global Persona Library */}
            {!starterOnly && (
              <label className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToGlobalLibrary}
                  onChange={(e) => setSaveToGlobalLibrary(e.target.checked)}
                  className="mt-0.5 accent-[#1D9BF0]"
                />
                <span className="text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                  <strong className="text-[#0F1419] dark:text-white">
                    Save a copy to my Global Persona Library
                  </strong>{' '}
                  so I can reuse this identity when creating future universes (optional).
                </span>
              </label>
            )}

            <div className="pt-1 flex justify-end gap-2">
              {canClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[14px] font-semibold text-[#0F1419] dark:text-[#E7E9EA]"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold transition-colors"
              >
                {canClose ? (
                  'Save persona'
                ) : (
                  <>
                    Pick Day-1 Uma
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search & Sort Controls */}
            <div className="px-5 pt-4 pb-3 border-b border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#536471] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={starterQuery}
                    onChange={(e) => setStarterQuery(e.target.value)}
                    placeholder={`Search all ${UMAMUSUME_CHARACTERS.length} Umas...`}
                    className="w-full pl-9 pr-3 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                    autoFocus
                  />
                </div>
                <div className="inline-flex p-0.5 rounded-full bg-[#EFF3F4] dark:bg-[#16181C] shrink-0">
                  {(
                    [
                      { id: 'az', label: 'A–Z' },
                      { id: 'popular', label: 'Popular' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStarterSort(opt.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                        starterSort === opt.id
                          ? 'bg-white dark:bg-[#2F3336] text-[#0F1419] dark:text-white shadow-xs'
                          : 'text-[#536471] dark:text-[#71767B]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[12px] text-[#536471] dark:text-[#71767B]">
                Every other Uma starts as <strong className="text-[#0F1419] dark:text-[#E7E9EA]">Online Strangers</strong>. Win them over with your posts, replies, and DMs!
              </p>
            </div>

            {/* Scrollable Character Grid */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {starterCandidates.map((c) => {
                const selected = c.id === selectedStarterId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedStarterId(c.id);
                      setErr(null);
                    }}
                    className={`p-2.5 rounded-2xl border flex items-center gap-2.5 text-left transition-colors ${
                      selected
                        ? 'border-[#1D9BF0] bg-[#1D9BF0]/10'
                        : 'border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C]'
                    }`}
                  >
                    <CharacterAvatar character={c} portraitStyle="racing" size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate flex items-center gap-1">
                        <span className="truncate">{c.name}</span>
                        {c.verified && <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />}
                      </div>
                      <div className="text-[11px] text-[#536471] dark:text-[#71767B] truncate">
                        @{c.handle} · {formatCompactCount(c.baseFollowers)}
                      </div>
                    </div>
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-[#1D9BF0] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sticky Confirm Footer */}
            <div className="px-5 py-3.5 border-t border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-black flex items-center justify-between gap-3 shrink-0">
              {selectedStarter ? (
                <div className="flex items-center gap-2.5 min-w-0">
                  <CharacterAvatar character={selectedStarter} portraitStyle="racing" size="sm" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                      {selectedStarter.name}
                    </div>
                    <div className="text-[11px] text-[#1D9BF0] truncate">
                      Follows you from Day 1
                    </div>
                  </div>
                </div>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={handleFinishWithStarter}
                className="shrink-0 px-5 py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold transition-colors whitespace-nowrap"
              >
                Start UmaX
              </button>
            </div>
            {err && <p className="px-5 pb-3 text-xs font-medium text-rose-500">{err}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
