import { useMemo, useRef, useState } from 'react';
import {
  PERSONA_ROLE_DEFINITIONS,
  getPersonaRoleDefinition,
  isTracenTrainerRole,
} from '../data/personaRoles';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  Link2,
  Lock,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../data/characters';
import type { GlobalPersonaTemplate, UserPersona } from '../types/social';
import { formatCompactCount } from '../utils/format';
import {
  canDeleteSavedPersona,
  deduplicateSavedPersonasList,
  findMatchingGlobalPersonaTemplate,
  isProtectedCreatorPersona,
  normalizePersonaHandleKey,
} from '../utils/personaManagement';
import { resetVerificationIfHandleChanged } from '../utils/verification';
import { CharacterAvatar } from './CharacterAvatar';
import { PersonaVerifiedBadge } from './VerifiedBadge';

import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../easter-eggs/CreatorRecognition';

interface PersonaSetupModalProps {
  initialPersona: UserPersona;
  savedPersonas: UserPersona[];
  globalPersonas?: GlobalPersonaTemplate[];
  canClose: boolean;
  initialStep?: 'profile' | 'starter';
  starterOnly?: boolean;
  isVerifiedCreator?: boolean;
  onSavePersona: (
    persona: UserPersona,
    starterCharId?: string,
    options?: { saveToGlobalLibrary?: boolean }
  ) => void;
  onDeleteSavedPersona?: (
    targetPersona: UserPersona,
    options?: { alsoDeleteGlobalTemplateId?: string }
  ) => Promise<void> | void;
  onClose: () => void;
}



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
  globalPersonas = [],
  canClose,
  initialStep = 'profile',
  starterOnly = false,
  isVerifiedCreator = false,
  onSavePersona,
  onDeleteSavedPersona,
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

  // Saved persona deletion confirmation dialog state
  const [deleteTarget, setDeleteTarget] = useState<UserPersona | null>(null);
  const [alsoDeleteGlobalCopy, setAlsoDeleteGlobalCopy] = useState(false);
  const [deletingPersona, setDeletingPersona] = useState(false);

  // Day-1 Starter Uma Picker state (first-time setup only)
  const [starterQuery, setStarterQuery] = useState('');
  const [starterSort, setStarterSort] = useState<'az' | 'popular'>('az');
  const [selectedStarterId, setSelectedStarterId] = useState<string>('admire-vega');

  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const bannerFileRef = useRef<HTMLInputElement | null>(null);

  const uniqueSavedPersonas = useMemo(
    () => deduplicateSavedPersonasList(savedPersonas),
    [savedPersonas]
  );

  const deleteCheckForTarget = useMemo(() => {
    if (!deleteTarget) return null;
    return canDeleteSavedPersona({
      savedPersonas: uniqueSavedPersonas,
      activePersona: initialPersona,
      targetPersona: deleteTarget,
      isAccountCreator: isVerifiedCreator,
    });
  }, [deleteTarget, uniqueSavedPersonas, initialPersona, isVerifiedCreator]);

  const matchingGlobalForDelete = useMemo(() => {
    if (!deleteTarget) return undefined;
    return findMatchingGlobalPersonaTemplate(deleteTarget, globalPersonas, isVerifiedCreator);
  }, [deleteTarget, globalPersonas, isVerifiedCreator]);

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

  const loadedSavedMatch = useMemo(() => {
    const key = normalizePersonaHandleKey(handle);
    if (!key) return undefined;
    return uniqueSavedPersonas.find((p) => normalizePersonaHandleKey(p.handle) === key);
  }, [handle, uniqueSavedPersonas]);

  const previewPersona: UserPersona = {
    displayName: displayName.trim() || 'You',
    handle: handle.trim().replace(/[^A-Za-z0-9_]/g, '') || 'your_handle',
    role: role.trim() || 'Tracen Trainer',
    bio: bio.trim() || 'Just joined UmaX at Tracen Academy.',
    description: description.trim() || undefined,
    avatarUrl,
    bannerUrl: bannerUrl || undefined,
    avatarColor,
    followers: loadedSavedMatch?.followers ?? initialPersona.followers ?? 10000,
    reputationTitle:
      loadedSavedMatch?.reputationTitle || initialPersona.reputationTitle || 'Rising Member',
    verification: loadedSavedMatch?.verification,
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
    const baseSource = loadedSavedMatch || initialPersona;
    const rawBuilt: UserPersona = {
      ...baseSource,
      displayName: cleanName.slice(0, 32),
      handle: finalHandle.slice(0, 20),
      role: role.trim().slice(0, 40) || 'Tracen Trainer',
      bio: bio.trim().slice(0, 200) || 'New around Tracen Academy. DMs open!',
      description: description.trim().slice(0, 800) || '',
      avatarUrl,
      bannerUrl: bannerUrl || undefined,
      avatarColor,
      followers: canClose ? baseSource.followers || 10000 : 10000,
      reputationTitle: baseSource.reputationTitle || role.trim() || 'Rising Member',
    };
    return resetVerificationIfHandleChanged(rawBuilt, baseSource.handle).persona;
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

  const openDeleteConfirmation = (p: UserPersona) => {
    setDeleteTarget(p);
    setAlsoDeleteGlobalCopy(false);
    setErr(null);
  };

  const handleConfirmDeleteSavedPersona = async () => {
    if (!deleteTarget || !onDeleteSavedPersona || deletingPersona) return;
    const check = canDeleteSavedPersona({
      savedPersonas: uniqueSavedPersonas,
      activePersona: initialPersona,
      targetPersona: deleteTarget,
      isAccountCreator: isVerifiedCreator,
    });
    if (!check.allowed) {
      setErr(check.reason || 'This persona cannot be deleted.');
      setDeleteTarget(null);
      return;
    }
    setDeletingPersona(true);
    try {
      const deletedKey = normalizePersonaHandleKey(deleteTarget.handle);
      await onDeleteSavedPersona(deleteTarget, {
        alsoDeleteGlobalTemplateId:
          alsoDeleteGlobalCopy && matchingGlobalForDelete
            ? matchingGlobalForDelete.id
            : undefined,
      });
      // If editor currently shows the deleted persona, load the fallback persona cleanly
      if (normalizePersonaHandleKey(handle) === deletedKey && check.fallbackPersona) {
        loadSavedPersona(check.fallbackPersona);
      }
      setDeleteTarget(null);
    } finally {
      setDeletingPersona(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-5"
      onClick={() => canClose && onClose()}
    >
      <div
        className="w-full max-w-[560px] max-h-[92dvh] bg-white dark:bg-black rounded-3xl border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl overflow-hidden flex flex-col"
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
            {/* Saved Personas Quick Switch & Deletion */}
            {uniqueSavedPersonas.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#536471] dark:text-[#71767B]">
                    Saved personas ({uniqueSavedPersonas.length})
                  </span>
                  {isVerifiedCreator && (
                    <span className="text-[10.5px] text-amber-600 dark:text-amber-400 font-semibold">
                      @{CREATOR_CANONICAL_HANDLE} protected
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {uniqueSavedPersonas.map((p, idx) => {
                    const pKey = normalizePersonaHandleKey(p.handle);
                    const selected =
                      pKey === normalizePersonaHandleKey(handle) && handle.trim() !== '';
                    const isProtected = isProtectedCreatorPersona(p, isVerifiedCreator);
                    const deleteCheck = canDeleteSavedPersona({
                      savedPersonas: uniqueSavedPersonas,
                      activePersona: initialPersona,
                      targetPersona: p,
                      isAccountCreator: isVerifiedCreator,
                    });
                    return (
                      <div
                        key={`${pKey}-${idx}`}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full border transition-colors ${
                          selected
                            ? 'border-[#1D9BF0] bg-[#1D9BF0]/10 text-[#0F1419] dark:text-white'
                            : 'border-[#EFF3F4] dark:border-[#2F3336] text-[#536471] dark:text-[#8B98A5] hover:border-[#CFD9DE]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => loadSavedPersona(p)}
                          className="inline-flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 text-[12px] font-semibold"
                        >
                          <CharacterAvatar userPersona={p} size="xs" />
                          <span className="max-w-[110px] truncate">{p.displayName}</span>
                          <PersonaVerifiedBadge
                            persona={p}
                            isAccountCreator={isVerifiedCreator}
                            size="xs"
                          />
                          {selected && <Check className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />}
                        </button>
                        {onDeleteSavedPersona && canClose && (
                          isProtected ? (
                            <span
                              className="pr-2 text-amber-500/80 dark:text-amber-400/80"
                              title={`Official creator identity (@${CREATOR_CANONICAL_HANDLE}) is protected`}
                            >
                              <Lock className="w-3 h-3" />
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!deleteCheck.allowed) {
                                  setErr(deleteCheck.reason || 'Cannot delete this persona.');
                                  return;
                                }
                                openDeleteConfirmation(p);
                              }}
                              title={
                                deleteCheck.allowed
                                  ? `Delete saved persona @${p.handle}`
                                  : deleteCheck.reason
                              }
                              aria-label={`Delete persona ${p.displayName}`}
                              className={`pr-2 py-1 rounded-r-full transition-colors ${
                                deleteCheck.allowed
                                  ? 'text-[#536471] hover:text-rose-500 dark:text-[#8B98A5] dark:hover:text-rose-400'
                                  : 'text-[#536471]/40 cursor-not-allowed'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                      </div>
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
                  <div className="text-[15px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] flex items-center gap-1">
                    <span>{previewPersona.displayName}</span>
                    <PersonaVerifiedBadge
                      persona={previewPersona}
                      isAccountCreator={isVerifiedCreator}
                      size="sm"
                    />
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
                {PERSONA_ROLE_DEFINITIONS.map((roleDef) => (
                  <button
                    key={roleDef.id}
                    type="button"
                    onClick={() => setRole(roleDef.label)}
                    className={`px-2.5 py-1 rounded-full text-[12px] font-semibold transition-colors ${
                      role.trim().toLowerCase() === roleDef.label.toLowerCase()
                        ? roleDef.enablesTrainerSystem
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419]'
                        : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-white'
                    }`}
                  >
                    {roleDef.label}
                  </button>
                ))}
              </div>
              {(() => {
                const selectedDef = getPersonaRoleDefinition(role);
                const trainerActive = isTracenTrainerRole(role);
                if (!selectedDef && !role.trim()) return null;
                return (
                  <div
                    className={`mt-1.5 px-3 py-2 rounded-xl border text-[11.5px] leading-relaxed ${
                      trainerActive
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                        : 'border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5]'
                    }`}
                  >
                    {trainerActive && (
                      <div className="font-bold text-emerald-700 dark:text-emerald-300 mb-0.5">
                        Tracen Trainer Mode Enabled
                      </div>
                    )}
                    <span>
                      {selectedDef?.description ||
                        'Custom social role. Umamusume training mechanics remain disabled unless you select "Tracen Trainer".'}
                    </span>
                  </div>
                );
              })()}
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

      {/* Explicit Confirmation Dialog for Deleting a Saved Persona */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4"
          onClick={() => !deletingPersona && setDeleteTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete saved persona"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] p-5 space-y-3.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[16px] font-extrabold text-[#0F1419] dark:text-white">
                  Delete saved persona?
                </h3>
                <p className="mt-1 text-[13px] text-[#536471] dark:text-[#8B98A5]">
                  You are about to remove{' '}
                  <strong className="text-[#0F1419] dark:text-white">
                    {deleteTarget.displayName}
                  </strong>{' '}
                  (<span className="font-mono">@{deleteTarget.handle}</span>) from this
                  universe&apos;s saved personas.
                </p>
              </div>
            </div>

            {deleteCheckForTarget?.isActive && deleteCheckForTarget.fallbackPersona && (
              <div className="px-3 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[12px] text-amber-800 dark:text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>
                  This persona is currently active. Deleting it will automatically switch you
                  to{' '}
                  <strong>
                    {deleteCheckForTarget.fallbackPersona.displayName} (@
                    {deleteCheckForTarget.fallbackPersona.handle})
                  </strong>{' '}
                  so your account stays active.
                </span>
              </div>
            )}

            <div className="px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#0A0C0E] border border-[#EFF3F4] dark:border-[#2F3336] text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug">
              Your creator account, universes, DMs, Bond levels, memories, and Special Titles
              will <strong className="text-[#0F1419] dark:text-white">not</strong> be affected.
            </div>

            {matchingGlobalForDelete && (
              <label className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-[#F7F9F9] dark:bg-[#1D2126] border border-[#EFF3F4] dark:border-[#2F3336] cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoDeleteGlobalCopy}
                  onChange={(e) => setAlsoDeleteGlobalCopy(e.target.checked)}
                  className="mt-0.5 accent-rose-500"
                />
                <span className="text-[12px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                  <strong className="text-[#0F1419] dark:text-white">
                    Also delete from Global Persona Library
                  </strong>{' '}
                  (optional — leave unchecked to keep the reusable library template &ldquo;
                  {matchingGlobalForDelete.label || matchingGlobalForDelete.displayName}&rdquo;).
                </span>
              </label>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deletingPersona}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-semibold text-[#0F1419] dark:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingPersona}
                onClick={() => void handleConfirmDeleteSavedPersona()}
                className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-bold disabled:opacity-50"
              >
                {deletingPersona ? 'Deleting…' : 'Delete Persona'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
