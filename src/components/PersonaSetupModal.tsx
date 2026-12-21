import { useRef, useState } from 'react';
import { Camera, Check, Link2, Upload, UserPlus, X } from 'lucide-react';
import type { UserPersona } from '../types/social';
import { CharacterAvatar } from './CharacterAvatar';

interface PersonaSetupModalProps {
  initialPersona: UserPersona;
  savedPersonas: UserPersona[];
  canClose: boolean;
  onSavePersona: (persona: UserPersona) => void;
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
  onSavePersona,
  onClose,
}: PersonaSetupModalProps) {
  const [displayName, setDisplayName] = useState(
    canClose ? initialPersona.displayName : ''
  );
  const [handle, setHandle] = useState(canClose ? initialPersona.handle : '');
  const [role, setRole] = useState(initialPersona.role || 'Tracen Trainer');
  const [bio, setBio] = useState(canClose ? initialPersona.bio : '');
  const [avatarUrl, setAvatarUrl] = useState(canClose ? initialPersona.avatarUrl : '');
  const [bannerUrl, setBannerUrl] = useState(canClose ? initialPersona.bannerUrl || '' : '');
  const [avatarColor, setAvatarColor] = useState(initialPersona.avatarColor || '#1D9BF0');
  const [avatarUrlDraft, setAvatarUrlDraft] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const bannerFileRef = useRef<HTMLInputElement | null>(null);

  const previewPersona: UserPersona = {
    displayName: displayName.trim() || 'You',
    handle: handle.trim().replace(/[^A-Za-z0-9_]/g, '') || 'your_handle',
    role: role.trim() || 'Tracen Trainer',
    bio: bio.trim() || 'Just joined UmaX at Tracen Academy.',
    avatarUrl,
    bannerUrl: bannerUrl || undefined,
    avatarColor,
    followers: initialPersona.followers || 1240,
    reputationTitle: initialPersona.reputationTitle || 'Rising Member',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    const cleanHandle = handle.trim().replace(/^@/, '').replace(/[^A-Za-z0-9_]/g, '');
    if (!cleanName) {
      setErr('Please enter a display name.');
      return;
    }
    const finalHandle =
      cleanHandle ||
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 18) ||
      'tracen_member';
    onSavePersona({
      ...initialPersona,
      displayName: cleanName.slice(0, 32),
      handle: finalHandle.slice(0, 20),
      role: role.trim().slice(0, 40) || 'Tracen Trainer',
      bio: bio.trim().slice(0, 200) || 'New around Tracen Academy. DMs open!',
      avatarUrl,
      bannerUrl: bannerUrl || undefined,
      avatarColor,
      followers: initialPersona.followers || 1240,
      reputationTitle: initialPersona.reputationTitle || role.trim() || 'Rising Member',
    });
  };

  const loadSavedPersona = (p: UserPersona) => {
    setDisplayName(p.displayName);
    setHandle(p.handle);
    setRole(p.role);
    setBio(p.bio);
    setAvatarUrl(p.avatarUrl);
    setBannerUrl(p.bannerUrl || '');
    setAvatarColor(p.avatarColor);
    setErr(null);
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-5"
      onClick={() => canClose && onClose()}
    >
      <div
        className="w-full max-w-[540px] max-h-[92vh] bg-white dark:bg-black rounded-3xl border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
              {canClose ? 'Edit or switch persona' : 'Welcome to UmaX'}
            </h2>
            <p className="text-[13px] text-[#536471] dark:text-[#71767B]">
              {canClose
                ? 'Update who you are at Tracen Academy — no login needed.'
                : 'Set up your profile so all 175 Umamusume know who you are.'}
            </p>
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

        <form
          onSubmit={handleSubmit}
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
                  @{previewPersona.handle} · {previewPersona.role}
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
            Bio
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the trainees a bit about yourself (personality, favorites, quirks...)"
              className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F9F9] dark:bg-[#16181C] border border-[#EFF3F4] dark:border-[#2F3336] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
            />
          </label>

          {err && <p className="text-xs font-medium text-rose-500">{err}</p>}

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
              className="px-6 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold transition-colors"
            >
              {canClose ? 'Save persona' : 'Enter UmaX'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
