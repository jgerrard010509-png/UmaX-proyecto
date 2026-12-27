import { useRef, useState } from 'react';
import {
  PERSONA_ROLE_DEFINITIONS,
  getPersonaRoleDefinition,
  isTracenTrainerRole,
} from '../data/personaRoles';
import {
  Camera,
  Check,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import type { GlobalPersonaTemplate, UserPersona } from '../types/social';
import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../easter-eggs/CreatorRecognition';
import { DEFAULT_BLUE_VERIFICATION_THRESHOLD } from '../utils/verification';
import { CharacterAvatar } from './CharacterAvatar';
import { PersonaVerifiedBadge } from './VerifiedBadge';

interface PersonaLibraryModalProps {
  personas: GlobalPersonaTemplate[];
  isVerifiedCreator: boolean;
  onCreatePersona: (payload: {
    label: string;
    displayName: string;
    handle: string;
    role: string;
    bio: string;
    description: string;
    avatarUrl: string;
    bannerUrl?: string;
    avatarColor: string;
  }) => Promise<GlobalPersonaTemplate | null>;
  onUpdatePersona: (
    id: string,
    patch: {
      label: string;
      displayName: string;
      handle: string;
      role: string;
      bio: string;
      description: string;
      avatarUrl: string;
      bannerUrl?: string;
      avatarColor: string;
    }
  ) => Promise<GlobalPersonaTemplate | null>;
  onDeletePersona: (id: string) => Promise<void>;
  onApplyToCurrentUniverse?: (persona: GlobalPersonaTemplate) => void;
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

function toPreviewUserPersona(p: {
  displayName: string;
  handle: string;
  role: string;
  bio: string;
  description: string;
  avatarUrl: string;
  bannerUrl?: string;
  avatarColor: string;
  verification?: import('../types/social').PersonaVerificationState;
}): UserPersona {
  return {
    displayName: p.displayName || 'Persona',
    handle: p.handle || 'handle',
    role: p.role || 'Tracen Trainer',
    bio: p.bio || '',
    description: p.description || '',
    avatarUrl: p.avatarUrl || '',
    bannerUrl: p.bannerUrl || undefined,
    avatarColor: p.avatarColor || '#1D9BF0',
    followers:
      p.verification?.status === 'approved'
        ? p.verification.followerThresholdAtRequest ?? DEFAULT_BLUE_VERIFICATION_THRESHOLD
        : 10000,
    reputationTitle: p.role || 'Rising Member',
    verification: p.verification,
  };
}

export function PersonaLibraryModal({
  personas,
  isVerifiedCreator,
  onCreatePersona,
  onUpdatePersona,
  onDeletePersona,
  onApplyToCurrentUniverse,
  onClose,
}: PersonaLibraryModalProps) {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [role, setRole] = useState('Tracen Trainer');
  const [bio, setBio] = useState('');
  const [description, setDescription] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [avatarColor, setAvatarColor] = useState('#1D9BF0');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<GlobalPersonaTemplate | null>(null);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setLabel('');
    setDisplayName('');
    setHandle('');
    setRole('Tracen Trainer');
    setBio('');
    setDescription('');
    setAvatarUrl('');
    setBannerUrl('');
    setAvatarColor('#1D9BF0');
    setErrorMsg(null);
    setMode('form');
  };

  const openEditForm = (p: GlobalPersonaTemplate) => {
    setEditingId(p.id);
    setLabel(p.label || p.displayName);
    setDisplayName(p.displayName);
    setHandle(p.handle);
    setRole(p.role);
    setBio(p.bio);
    setDescription(p.description || '');
    setAvatarUrl(p.avatarUrl || '');
    setBannerUrl(p.bannerUrl || '');
    setAvatarColor(p.avatarColor || '#1D9BF0');
    setErrorMsg(null);
    setMode('form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    const cleanHandle = handle.trim().replace(/^@+/, '').replace(/[^A-Za-z0-9_]/g, '');
    if (!cleanName) {
      setErrorMsg('Please enter a display name.');
      return;
    }
    const finalHandle =
      cleanHandle ||
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 20) ||
      'tracen_member';

    if (
      !isVerifiedCreator &&
      (isReservedCreatorHandle(finalHandle) ||
        normalizeIdentityToken(finalHandle) === CREATOR_CANONICAL_USERNAME)
    ) {
      setErrorMsg(
        `Are you sure? @${CREATOR_CANONICAL_HANDLE} (and close lookalike spellings) is reserved exclusively for the verified UmaX creator account.`
      );
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    const payload = {
      label: label.trim() || cleanName,
      displayName: cleanName.slice(0, 32),
      handle: finalHandle.slice(0, 24),
      role: role.trim().slice(0, 40) || 'Tracen Trainer',
      bio: bio.trim().slice(0, 200),
      description: description.trim().slice(0, 800),
      avatarUrl,
      bannerUrl: bannerUrl || undefined,
      avatarColor,
    };

    try {
      const saved = editingId
        ? await onUpdatePersona(editingId, payload)
        : await onCreatePersona(payload);
      if (saved) {
        setMode('list');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save persona.');
    } finally {
      setSaving(false);
    }
  };

  const preview = toPreviewUserPersona({
    displayName,
    handle,
    role,
    bio,
    description,
    avatarUrl,
    bannerUrl,
    avatarColor,
  });

  return (
    <div
      className="fixed inset-0 z-[76] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global Persona Library"
    >
      <div
        className="w-full max-w-[580px] max-h-[88dvh] rounded-3xl bg-white dark:bg-[#0E1013] border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserRound className="w-5 h-5 text-[#1D9BF0] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white leading-tight truncate">
                {mode === 'form'
                  ? editingId
                    ? 'Edit Saved Persona'
                    : 'New Saved Persona'
                  : 'Global Persona Library'}
              </h2>
              <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] truncate">
                {mode === 'form'
                  ? 'Edits update this template only. Existing universe snapshots stay untouched.'
                  : 'Account-level templates you can reuse across independent universes.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] text-[#536471]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'list' ? (
          <>
            <div className="px-5 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3 shrink-0">
              <span className="text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5]">
                {personas.length} saved {personas.length === 1 ? 'persona' : 'personas'}
              </span>
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Persona
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
              {personas.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CFD9DE] dark:border-[#2F3336] p-8 text-center space-y-2">
                  <p className="text-[14px] font-bold text-[#0F1419] dark:text-white">
                    No saved personas yet
                  </p>
                  <p className="text-[12.5px] text-[#536471] dark:text-[#8B98A5]">
                    Save your favorite identities here to reuse them instantly when creating new universes.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold"
                  >
                    <Plus className="w-4 h-4" />
                    Create your first persona
                  </button>
                </div>
              ) : (
                personas.map((p) => {
                  const previewUser = toPreviewUserPersona(p);
                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] p-3.5 hover:bg-[#F7F9F9] dark:hover:bg-[#15181C] transition-colors space-y-2.5"
                    >
                      <div className="flex items-start gap-3">
                        <CharacterAvatar userPersona={previewUser} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[15px] font-extrabold text-[#0F1419] dark:text-white truncate">
                              {p.displayName}
                            </span>
                            <PersonaVerifiedBadge
                              persona={previewUser}
                              isAccountCreator={isVerifiedCreator}
                              size="sm"
                            />
                            {p.label && p.label !== p.displayName && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#1D9BF0]/10 text-[#1D9BF0]">
                                {p.label}
                              </span>
                            )}
                          </div>
                          <div className="text-[12px] text-[#536471] dark:text-[#8B98A5] truncate">
                            @{p.handle} · {p.role}
                          </div>
                          {p.bio && (
                            <p className="mt-1 text-[12.5px] text-[#0F1419]/85 dark:text-[#E7E9EA]/85 line-clamp-2">
                              {p.bio}
                            </p>
                          )}
                          {p.description && (
                            <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#536471] dark:text-[#71767B]">
                              <Lock className="w-3 h-3 text-[#1D9BF0]" />
                              Private description saved (hidden from characters)
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-[#EFF3F4] dark:border-[#2F3336]">
                        {onApplyToCurrentUniverse ? (
                          <button
                            type="button"
                            onClick={() => onApplyToCurrentUniverse(p)}
                            className="px-3 py-1 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold hover:opacity-90"
                          >
                            Apply copy to active universe
                          </button>
                        ) : (
                          <span />
                        )}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditForm(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#22252A]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 space-y-4"
          >
            {/* Preview card */}
            <div className="rounded-2xl overflow-hidden border border-[#EFF3F4] dark:border-[#2F3336]">
              <div
                className="h-20 relative"
                style={{ background: `linear-gradient(135deg, ${avatarColor} 0%, #1D9BF0 100%)` }}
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
                  onClick={() => bannerInputRef.current?.click()}
                  className="absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-semibold cursor-pointer"
                >
                  <Camera className="w-3 h-3" />
                  {bannerUrl ? 'Change banner' : 'Banner'}
                </button>
              </div>
              <div className="px-4 pb-3 bg-white dark:bg-[#0A0A0A]">
                <div className="relative z-10 flex items-end justify-between -mt-8 pointer-events-none">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="relative group rounded-full ring-4 ring-white dark:ring-[#0A0A0A] pointer-events-auto cursor-pointer"
                  >
                    <CharacterAvatar userPersona={preview} size="lg" />
                    <span className="absolute inset-0 rounded-full bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                      <Camera className="w-4 h-4" />
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 pb-1 pointer-events-auto">
                    {AVATAR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setAvatarColor(hex)}
                        className={`w-5 h-5 rounded-full border-2 ${
                          avatarColor === hex ? 'border-[#1D9BF0] scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-2">
                  <div className="text-[14px] font-extrabold text-[#0F1419] dark:text-white flex items-center gap-1">
                    <span>{preview.displayName}</span>
                    <PersonaVerifiedBadge
                      persona={preview}
                      isAccountCreator={isVerifiedCreator}
                      size="sm"
                    />
                  </div>
                  <div className="text-[12px] text-[#536471] dark:text-[#71767B]">
                    @{preview.handle} · {preview.role}
                  </div>
                </div>
              </div>
            </div>

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    setAvatarUrl(await resizeToDataUrl(f, 256, 256));
                  } catch (err) {
                    setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
                  }
                }
                e.target.value = '';
              }}
            />
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    setBannerUrl(await resizeToDataUrl(f, 1200, 400));
                  } catch (err) {
                    setErrorMsg(err instanceof Error ? err.message : 'Banner upload failed.');
                  }
                }
                e.target.value = '';
              }}
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF3F4] dark:bg-[#202327] text-xs font-semibold text-[#0F1419] dark:text-[#E7E9EA]"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload avatar
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="px-2.5 py-1.5 rounded-lg border border-[#CFD9DE] dark:border-[#2F3336] text-xs text-[#536471]"
                >
                  Clear avatar
                </button>
              )}
            </div>

            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              Template label (internal name)
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={40}
                placeholder="e.g. Serious Trainer, Chaos Journalist..."
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13.5px] text-[#0F1419] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                Display name
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={32}
                  required
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13.5px] text-[#0F1419] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
                @handle
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.replace(/^@+/, ''))}
                  maxLength={24}
                  required
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13.5px] text-[#0F1419] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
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
                        : 'bg-[#EFF3F4] dark:bg-[#16181C] text-[#536471] dark:text-[#8B98A5]'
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
                maxLength={40}
                className="w-full px-3 py-1.5 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13px] text-[#0F1419] dark:text-white"
              />
            </div>

            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              Public Bio
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={200}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13.5px] text-[#0F1419] dark:text-white resize-none"
              />
            </label>

            <label className="block text-xs font-semibold text-[#536471] dark:text-[#8B98A5]">
              <span className="inline-flex items-center gap-1.5 text-[#0F1419] dark:text-white">
                <Lock className="w-3.5 h-3.5 text-[#1D9BF0]" />
                Private Description (hidden from characters)
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={800}
                placeholder="Never auto-revealed to characters. Learned naturally through chats and bonds."
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[13px] text-[#0F1419] dark:text-white resize-none"
              />
            </label>

            {errorMsg && <p className="text-xs font-medium text-rose-500">{errorMsg}</p>}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-white"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] disabled:opacity-60 text-white text-[13px] font-bold"
              >
                <Check className="w-4 h-4" />
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Save to library'}
              </button>
            </div>
          </form>
        )}
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[88] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#14161A] border border-[#EFF3F4] dark:border-[#2F3336] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white">
              Delete "{confirmDelete.label || confirmDelete.displayName}"?
            </h3>
            <p className="text-[13px] text-[#536471] dark:text-[#8B98A5] leading-snug">
              This removes the saved template from your Global Persona Library only. Any existing universes using a snapshot of this persona will stay completely safe and unchanged.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = confirmDelete.id;
                  setConfirmDelete(null);
                  await onDeletePersona(id);
                }}
                className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-bold"
              >
                Delete template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
