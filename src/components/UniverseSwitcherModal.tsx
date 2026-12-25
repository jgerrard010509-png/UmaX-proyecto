import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  Globe,
  HardDrive,
  History,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import type { GlobalPersonaTemplate, UniverseSummary, UserPersona } from '../types/social';
import type { AccountBackupSummary, StorageStatusPayload } from '../utils/api';
import type { BrowserVaultSnapshot } from '../utils/browserVault';
import { CharacterAvatar } from './CharacterAvatar';
import { formatSavedTimestamp, type SaveIndicatorState, type VaultIndicatorState } from './SaveStatusIndicator';

interface UniverseSwitcherModalProps {
  universes: UniverseSummary[];
  activeUniverseId: string | null;
  globalPersonas: GlobalPersonaTemplate[];
  storageStatus?: StorageStatusPayload | null;
  saveStatus?: SaveIndicatorState;
  lastSavedAt?: string | null;
  backupHistory?: AccountBackupSummary[];
  backupHistoryLoading?: boolean;
  vaultStatus?: VaultIndicatorState;
  vaultLastSavedAt?: string | null;
  vaultError?: string | null;
  vaultSnapshots?: BrowserVaultSnapshot[];
  onRefreshBackupHistory?: () => Promise<void>;
  onSaveNow?: () => Promise<void>;
  onBackupVaultNow?: () => Promise<void>;
  onRestoreSnapshot?: (backupId: string) => Promise<void>;
  onRestoreVaultSnapshot?: (snapshotId: string) => Promise<void>;
  onDownloadVaultSnapshot?: (snapshotId: string) => Promise<void>;
  onSwitchUniverse: (id: string) => void;
  onCreateUniverse: (name: string, personaTemplateId?: string) => void;
  onRenameUniverse: (id: string, name: string) => void;
  onResetUniverse: (id: string) => void;
  onDeleteUniverse: (id: string) => void;
  onExportBackup: () => Promise<void>;
  onRestoreBackup: (file: File) => Promise<void>;
  onOpenPersonaLibrary: () => void;
  onClose: () => void;
}

function toPreviewPersona(p: GlobalPersonaTemplate): UserPersona {
  return {
    displayName: p.displayName,
    handle: p.handle,
    role: p.role,
    bio: p.bio,
    description: p.description,
    avatarUrl: p.avatarUrl,
    bannerUrl: p.bannerUrl,
    avatarColor: p.avatarColor,
    followers: 10000,
    reputationTitle: p.role,
  };
}

export function UniverseSwitcherModal({
  universes,
  activeUniverseId,
  globalPersonas,
  storageStatus,
  saveStatus = 'saved',
  lastSavedAt = null,
  backupHistory = [],
  backupHistoryLoading = false,
  vaultStatus = 'idle',
  vaultLastSavedAt = null,
  vaultError = null,
  vaultSnapshots = [],
  onRefreshBackupHistory,
  onSaveNow,
  onBackupVaultNow,
  onRestoreSnapshot,
  onRestoreVaultSnapshot,
  onDownloadVaultSnapshot,
  onSwitchUniverse,
  onCreateUniverse,
  onRenameUniverse,
  onResetUniverse,
  onDeleteUniverse,
  onExportBackup,
  onRestoreBackup,
  onOpenPersonaLibrary,
  onClose,
}: UniverseSwitcherModalProps) {
  const [step, setStep] = useState<'list' | 'select-persona' | 'backups'>('list');
  const [newName, setNewName] = useState('');
  const [pendingUniverseName, setPendingUniverseName] = useState('');
  const [selectedPersonaId, setSelectedPersonaId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [backupBusy, setBackupBusy] = useState<'export' | 'restore' | 'save' | 'vault-save' | 'snapshot-restore' | 'vault-restore' | null>(null);
  const [confirmSnapshot, setConfirmSnapshot] = useState<AccountBackupSummary | null>(null);
  const [confirmVaultSnapshot, setConfirmVaultSnapshot] = useState<BrowserVaultSnapshot | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'reset';
    universe: UniverseSummary;
  } | null>(null);

  useEffect(() => {
    if (step === 'backups' && onRefreshBackupHistory) {
      void onRefreshBackupHistory();
    }
  }, [step, onRefreshBackupHistory]);

  const handleStartCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newName.trim() || `Universe ${universes.length + 1}`;
    setPendingUniverseName(label);
    setSelectedPersonaId(globalPersonas[0]?.id ?? null);
    setStep('select-persona');
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Manage Universes"
    >
      <div
        className="w-full max-w-[540px] max-h-[86dvh] rounded-3xl bg-white dark:bg-[#0E1013] border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {step !== 'list' && (
              <button
                type="button"
                onClick={() => setStep('list')}
                className="p-1.5 -ml-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] text-[#0F1419] dark:text-white"
                aria-label="Back to universes"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            {step === 'backups' ? (
              <History className="w-5 h-5 text-[#1D9BF0] shrink-0" />
            ) : (
              <Globe className="w-5 h-5 text-[#1D9BF0] shrink-0" />
            )}
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white leading-tight truncate">
                {step === 'select-persona'
                  ? `Persona for "${pendingUniverseName}"`
                  : step === 'backups'
                    ? 'Save History & Backups'
                    : 'Universes'}
              </h2>
              <p className="text-[12px] text-[#536471] dark:text-[#8B98A5] truncate">
                {step === 'select-persona'
                  ? 'Reuse an existing saved persona snapshot or create a brand-new identity.'
                  : step === 'backups'
                    ? 'Restore earlier snapshots or download a portable backup file.'
                    : 'Each universe has completely independent timelines, DMs, bonds & memories.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {step === 'list' && (
              <button
                type="button"
                onClick={onOpenPersonaLibrary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#2F3336] text-[12px] font-bold text-[#0F1419] dark:text-white hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024]"
              >
                <UserRound className="w-3.5 h-3.5 text-[#1D9BF0]" />
                Personas ({globalPersonas.length})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] text-[#536471]"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {step === 'list' ? (
          <>
            {/* Create new universe */}
            <form
              onSubmit={handleStartCreate}
              className="px-5 py-3.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={48}
                placeholder={`New universe name (e.g. Universe ${universes.length + 1})`}
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] text-[13.5px] text-[#0F1419] dark:text-white placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
              />
              <button
                type="submit"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create
              </button>
            </form>

            {/* Universe list */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
              {universes.map((u) => {
                const isActive = u.id === activeUniverseId;
                const starter = u.starterCharId ? CHARACTER_BY_ID[u.starterCharId] : undefined;
                const isEditing = editingId === u.id;

                return (
                  <div
                    key={u.id}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      isActive
                        ? 'border-[#1D9BF0] bg-[#1D9BF0]/[0.06]'
                        : 'border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#15181C]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (editingName.trim()) {
                                onRenameUniverse(u.id, editingName.trim());
                              }
                              setEditingId(null);
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              maxLength={48}
                              autoFocus
                              className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-white dark:bg-black border border-[#1D9BF0] text-[14px] font-bold text-[#0F1419] dark:text-white focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="p-1.5 rounded-lg bg-[#1D9BF0] text-white"
                              aria-label="Save name"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[15px] font-extrabold text-[#0F1419] dark:text-white truncate">
                              {u.name}
                            </span>
                            {isActive && (
                              <span className="text-[11px] font-bold text-[#1D9BF0]">
                                Active
                              </span>
                            )}
                          </div>
                        )}
                        <div className="mt-1 text-[12px] text-[#536471] dark:text-[#8B98A5] flex items-center gap-2 flex-wrap">
                          <span>Day {u.dayNumber}</span>
                          <span>·</span>
                          <span>{u.postCount} posts</span>
                          <span>·</span>
                          <span>{u.dmThreadCount} DMs</span>
                          <span>·</span>
                          <span>{u.bondCount} bonds</span>
                          {starter && (
                            <>
                              <span>·</span>
                              <span>Starter: {starter.name}</span>
                            </>
                          )}
                        </div>
                        {u.personaDisplayName && (
                          <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-[#536471] dark:text-[#8B98A5]">
                            <UserRound className="w-3 h-3 text-[#1D9BF0]" />
                            <span>
                              {u.personaDisplayName}{' '}
                              {u.personaHandle ? `(@${u.personaHandle})` : ''}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                      {!isActive ? (
                        <button
                          type="button"
                          onClick={() => onSwitchUniverse(u.id)}
                          className="px-3.5 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold hover:opacity-90 transition-opacity"
                        >
                          Switch here
                        </button>
                      ) : (
                        <span className="text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5]">
                          Currently open
                        </span>
                      )}

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(u.id);
                            setEditingName(u.name);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#22252A]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: 'reset', universe: u })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset
                        </button>
                        {universes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ type: 'delete', universe: u })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Save Now, Honest Storage Status & Backup Controls */}
            <div className="px-5 py-3.5 border-t border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#121519] space-y-2.5">
              {!storageStatus?.isPermanentCloud && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 leading-snug">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>
                    <strong>Temporary local server storage:</strong> Hosting containers can reset overnight and wipe local files. Download a backup JSON before closing until permanent cloud storage is connected.
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-extrabold text-[#0F1419] dark:text-white">
                    Saves & Backups
                  </div>
                  <p className="text-[11px] text-[#536471] dark:text-[#8B98A5] leading-snug">
                    {saveStatus === 'saving'
                      ? 'Saving to server...'
                      : saveStatus === 'offline'
                        ? 'Offline — changes pending sync.'
                        : saveStatus === 'error'
                          ? 'Last server save failed. Please retry.'
                          : lastSavedAt
                            ? `Server: ${formatSavedTimestamp(lastSavedAt)}`
                            : 'Auto-save active (safety snapshot every 5 min on changes).'}
                    {vaultLastSavedAt && vaultStatus !== 'error' && (
                      <> · Vault: {formatSavedTimestamp(vaultLastSavedAt)}</>
                    )}
                    {vaultStatus === 'error' && (
                      <span className="text-rose-600 dark:text-rose-400"> · Vault backup failed</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  {onSaveNow && (
                    <button
                      type="button"
                      disabled={backupBusy !== null || saveStatus === 'saving'}
                      onClick={async () => {
                        setBackupBusy('save');
                        try {
                          await onSaveNow();
                        } finally {
                          setBackupBusy(null);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[12px] font-bold disabled:opacity-50"
                    >
                      {backupBusy === 'save' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      Save Now
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStep('backups')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#0F1419] dark:text-white text-[12px] font-bold hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024]"
                  >
                    <History className="w-3.5 h-3.5 text-[#1D9BF0]" />
                    History
                  </button>
                  <button
                    type="button"
                    disabled={backupBusy !== null}
                    onClick={async () => {
                      setBackupBusy('export');
                      try {
                        await onExportBackup();
                      } finally {
                        setBackupBusy(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold hover:opacity-90 disabled:opacity-50"
                  >
                    {backupBusy === 'export' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Download (.json)
                  </button>
                  <button
                    type="button"
                    disabled={backupBusy !== null}
                    onClick={() => restoreInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#0F1419] dark:text-white text-[12px] font-bold hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] disabled:opacity-50"
                  >
                    {backupBusy === 'restore' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Import
                  </button>
                  <input
                    ref={restoreInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setBackupBusy('restore');
                      try {
                        await onRestoreBackup(file);
                      } finally {
                        setBackupBusy(null);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </>
        ) : step === 'backups' ? (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[12.5px] text-[#536471] dark:text-[#8B98A5]">
                {backupHistory.length} snapshot(s) available on this server. A safety backup is always created before restoring.
              </div>
              {onRefreshBackupHistory && (
                <button
                  type="button"
                  onClick={() => void onRefreshBackupHistory()}
                  disabled={backupHistoryLoading}
                  className="text-[12px] font-semibold text-[#1D9BF0] hover:underline shrink-0"
                >
                  Refresh
                </button>
              )}
            </div>
            {backupHistoryLoading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-[13px] text-[#536471]">
                <Loader2 className="w-4 h-4 animate-spin text-[#1D9BF0]" />
                Loading backup versions...
              </div>
            ) : backupHistory.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CFD9DE] dark:border-[#2F3336] p-6 text-center text-[13px] text-[#536471] dark:text-[#8B98A5]">
                No backup snapshots found yet. Click <strong>Save Now</strong> on the previous screen to create your first recovery point.
              </div>
            ) : (
              <div className="space-y-2">
                {backupHistory.map((snap) => (
                  <div
                    key={snap.id}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                      snap.isLatest
                        ? 'border-[#1D9BF0]/60 bg-[#1D9BF0]/[0.05]'
                        : 'border-[#EFF3F4] dark:border-[#2F3336]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13.5px] font-bold text-[#0F1419] dark:text-white">
                          {formatSavedTimestamp(snap.createdAt)}
                        </span>
                        {snap.isLatest && (
                          <span className="text-[10.5px] font-bold text-[#1D9BF0]">
                            Most recent
                          </span>
                        )}
                        <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#536471] dark:text-[#8B98A5]">
                          {snap.reason.replace(/-/g, ' ')}
                        </span>
                      </div>
                      <div className="text-[12px] text-[#536471] dark:text-[#8B98A5] truncate">
                        {snap.universeCount} universe(s) · {snap.dmCount} DM(s) · {snap.personaCount} persona(s) · {Math.max(1, Math.round(snap.sizeBytes / 1024))} KB
                      </div>
                      {snap.universeNames.length > 0 && (
                        <div className="text-[11px] text-[#536471] dark:text-[#8B98A5] truncate">
                          {snap.universeNames.join(', ')}
                        </div>
                      )}
                    </div>
                    {onRestoreSnapshot && (
                      <button
                        type="button"
                        disabled={backupBusy !== null}
                        onClick={() => setConfirmSnapshot(snap)}
                        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-bold text-[#0F1419] dark:text-white hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#1D9BF0]" />
                        Restore
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {/* Browser Vault (IndexedDB) Section */}
            <div className="pt-3 mt-3 border-t border-[#EFF3F4] dark:border-[#2F3336] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#0F1419] dark:text-white">
                    <HardDrive className="w-4 h-4 text-[#1D9BF0]" />
                    Browser Vault (IndexedDB · Local Device)
                  </div>
                  <p className="text-[11px] text-[#536471] dark:text-[#8B98A5] leading-snug mt-0.5">
                    Saved inside this browser origin only — survives Cloud Run container resets, but does not sync across devices or between Preview and Published websites. Clearing browser data deletes it.
                  </p>
                </div>
                {onBackupVaultNow && (
                  <button
                    type="button"
                    disabled={backupBusy !== null || vaultStatus === 'syncing'}
                    onClick={async () => {
                      setBackupBusy('vault-save');
                      try {
                        await onBackupVaultNow();
                      } finally {
                        setBackupBusy(null);
                      }
                    }}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[11.5px] font-bold disabled:opacity-50"
                  >
                    {backupBusy === 'vault-save' || vaultStatus === 'syncing' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <HardDrive className="w-3 h-3" />
                    )}
                    Backup Now
                  </button>
                )}
              </div>
              {vaultError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11.5px] text-rose-700 dark:text-rose-300">
                  {vaultError}
                </div>
              )}
              {vaultSnapshots.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CFD9DE] dark:border-[#2F3336] p-4 text-center text-[12px] text-[#536471] dark:text-[#8B98A5]">
                  No verified Browser Vault snapshots yet on this browser origin.
                </div>
              ) : (
                <div className="space-y-2">
                  {vaultSnapshots.map((vSnap, idx) => (
                    <div
                      key={vSnap.id}
                      className={`rounded-2xl border p-3 flex items-center justify-between gap-2.5 ${
                        idx === 0
                          ? 'border-emerald-500/40 bg-emerald-500/[0.05]'
                          : 'border-[#EFF3F4] dark:border-[#2F3336]'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[12.5px] font-bold text-[#0F1419] dark:text-white">
                            {formatSavedTimestamp(vSnap.savedAt)}
                          </span>
                          {idx === 0 && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-[#22C55E]">
                              Latest verified
                            </span>
                          )}
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-[#536471] dark:text-[#8B98A5]">
                            {vSnap.reason.replace(/-/g, ' ')}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-[#536471] dark:text-[#8B98A5] truncate">
                          {vSnap.stats.universeCount} universe(s) · {vSnap.stats.dmCount + vSnap.stats.groupMessageCount} msg(s) · {vSnap.stats.personaCount} persona(s) · {Math.max(1, Math.round(vSnap.sizeBytes / 1024))} KB
                        </div>
                        {vSnap.stats.universeNames.length > 0 && (
                          <div className="text-[10.5px] text-[#536471] dark:text-[#8B98A5] truncate">
                            {vSnap.stats.universeNames.join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {onDownloadVaultSnapshot && (
                          <button
                            type="button"
                            disabled={backupBusy !== null}
                            onClick={() => void onDownloadVaultSnapshot(vSnap.id)}
                            title="Download this Browser Vault snapshot as JSON"
                            className="p-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[#536471] dark:text-[#A1A9B2] hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024]"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onRestoreVaultSnapshot && (
                          <button
                            type="button"
                            disabled={backupBusy !== null}
                            onClick={() => setConfirmVaultSnapshot(vSnap)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[11.5px] font-bold text-[#0F1419] dark:text-white hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] disabled:opacity-50"
                          >
                            <RotateCcw className="w-3 h-3 text-[#1D9BF0]" />
                            Restore
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
            {/* Option A: Existing Persona */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-extrabold uppercase tracking-wide text-[#0F1419] dark:text-white">
                  Option A · Use an Existing Persona
                </h3>
                <button
                  type="button"
                  onClick={onOpenPersonaLibrary}
                  className="text-[12px] font-semibold text-[#1D9BF0] hover:underline"
                >
                  Manage library
                </button>
              </div>

              {globalPersonas.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CFD9DE] dark:border-[#2F3336] p-4 text-[12.5px] text-[#536471] dark:text-[#8B98A5]">
                  No saved personas in your Global Library yet. Create a new persona below and optionally save it for future universes!
                </div>
              ) : (
                <div className="space-y-2">
                  {globalPersonas.map((p) => {
                    const selected = p.id === selectedPersonaId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPersonaId(p.id)}
                        className={`w-full text-left rounded-2xl border p-3 flex items-start gap-3 transition-colors ${
                          selected
                            ? 'border-[#1D9BF0] bg-[#1D9BF0]/10'
                            : 'border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#15181C]'
                        }`}
                      >
                        <CharacterAvatar userPersona={toPreviewPersona(p)} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[14px] font-extrabold text-[#0F1419] dark:text-white truncate">
                              {p.displayName}
                            </span>
                            {p.label && p.label !== p.displayName && (
                              <span className="text-[10.5px] font-bold text-[#1D9BF0]">
                                {p.label}
                              </span>
                            )}
                          </div>
                          <div className="text-[12px] text-[#536471] dark:text-[#8B98A5] truncate">
                            @{p.handle} · {p.role}
                          </div>
                          {p.bio && (
                            <p className="mt-1 text-[12px] text-[#0F1419]/80 dark:text-[#E7E9EA]/80 line-clamp-2">
                              {p.bio}
                            </p>
                          )}
                        </div>
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-[#1D9BF0] text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={!selectedPersonaId}
                    onClick={() => {
                      if (!selectedPersonaId) return;
                      setNewName('');
                      onCreateUniverse(pendingUniverseName, selectedPersonaId);
                    }}
                    className="w-full py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] disabled:opacity-50 text-white text-[13.5px] font-bold transition-colors"
                  >
                    Use selected persona & continue
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-[#EFF3F4] dark:border-[#2F3336] pt-4 space-y-2.5">
              <h3 className="text-[13px] font-extrabold uppercase tracking-wide text-[#0F1419] dark:text-white">
                Option B · Create a New Persona
              </h3>
              <button
                type="button"
                onClick={() => {
                  setNewName('');
                  onCreateUniverse(pendingUniverseName, undefined);
                }}
                className="w-full py-2.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] hover:bg-[#F7F9F9] dark:hover:bg-[#16181C] text-[#0F1419] dark:text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <UserPlus className="w-4 h-4 text-[#1D9BF0]" />
                Create brand-new persona for this universe
              </button>
              <p className="text-[11.5px] text-[#536471] dark:text-[#71767B] text-center">
                Copies are fully independent—editing a global template later will never modify existing universes.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* In-app confirm modal for Reset / Delete */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-[85] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#14161A] border border-[#EFF3F4] dark:border-[#2F3336] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white">
              {confirmAction.type === 'delete'
                ? `Delete "${confirmAction.universe.name}"?`
                : `Reset "${confirmAction.universe.name}"?`}
            </h3>
            <p className="text-[13px] text-[#536471] dark:text-[#8B98A5] leading-snug">
              {confirmAction.type === 'delete'
                ? 'This will permanently delete this universe’s timeline, DMs, bonds, and memories. Your other universes will not be affected.'
                : 'This will reset only this universe back to a fresh randomized Day 1. Your other universes will stay untouched.'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction.type === 'delete') {
                    onDeleteUniverse(confirmAction.universe.id);
                  } else {
                    onResetUniverse(confirmAction.universe.id);
                  }
                  setConfirmAction(null);
                }}
                className={`px-4 py-2 rounded-full text-white text-[13px] font-bold ${
                  confirmAction.type === 'delete'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {confirmAction.type === 'delete' ? 'Delete universe' : 'Reset universe'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* In-app confirm modal for Backup Snapshot Restore */}
      {confirmSnapshot && onRestoreSnapshot && (
        <div
          className="fixed inset-0 z-[85] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirmSnapshot(null)}
        >
          <div
            className="w-full max-w-[400px] rounded-3xl bg-white dark:bg-[#14161A] border border-[#EFF3F4] dark:border-[#2F3336] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white">
              Restore this backup?
            </h3>
            <p className="text-[13px] text-[#536471] dark:text-[#8B98A5] leading-snug">
              This will restore your universes and personas from{' '}
              <strong>{formatSavedTimestamp(confirmSnapshot.createdAt)}</strong> (
              {confirmSnapshot.universeCount} universe(s), {confirmSnapshot.dmCount} DM(s)). A safety snapshot of your current progress will be saved automatically first.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmSnapshot(null)}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={backupBusy !== null}
                onClick={async () => {
                  const snapId = confirmSnapshot.id;
                  setBackupBusy('snapshot-restore');
                  try {
                    await onRestoreSnapshot(snapId);
                    setConfirmSnapshot(null);
                    setStep('list');
                  } finally {
                    setBackupBusy(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold disabled:opacity-50"
              >
                {backupBusy === 'snapshot-restore' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Restore snapshot
              </button>
            </div>
          </div>
        </div>
      )}
      {/* In-app confirm modal for Browser Vault Snapshot Restore */}
      {confirmVaultSnapshot && onRestoreVaultSnapshot && (
        <div
          className="fixed inset-0 z-[85] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirmVaultSnapshot(null)}
        >
          <div
            className="w-full max-w-[420px] rounded-3xl bg-white dark:bg-[#14161A] border border-[#EFF3F4] dark:border-[#2F3336] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white">
              Restore from Browser Vault?
            </h3>
            <p className="text-[13px] text-[#536471] dark:text-[#8B98A5] leading-snug">
              This will safely merge your verified local backup from{' '}
              <strong>{formatSavedTimestamp(confirmVaultSnapshot.savedAt)}</strong> (
              {confirmVaultSnapshot.stats.universeCount} universe(s),{' '}
              {confirmVaultSnapshot.stats.dmCount + confirmVaultSnapshot.stats.groupMessageCount}{' '}
              message(s), {confirmVaultSnapshot.stats.personaCount} persona(s)). A server{' '}
              <strong>pre-restore</strong> safety snapshot is created first.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmVaultSnapshot(null)}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={backupBusy !== null}
                onClick={async () => {
                  const snapId = confirmVaultSnapshot.id;
                  setBackupBusy('vault-restore');
                  try {
                    await onRestoreVaultSnapshot(snapId);
                    setConfirmVaultSnapshot(null);
                    setStep('list');
                  } finally {
                    setBackupBusy(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold disabled:opacity-50"
              >
                {backupBusy === 'vault-restore' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Restore Browser Vault
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

