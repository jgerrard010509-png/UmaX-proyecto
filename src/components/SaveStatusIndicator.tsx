import { AlertTriangle, CheckCircle2, CloudOff, HardDrive, Loader2, Save } from 'lucide-react';

export type SaveIndicatorState = 'saving' | 'saved' | 'error' | 'offline';
export type VaultIndicatorState = 'idle' | 'syncing' | 'saved' | 'error' | 'unavailable';

interface SaveStatusIndicatorProps {
  status: SaveIndicatorState;
  lastSavedAt: string | null;
  isPermanentCloud: boolean;
  errorMessage?: string | null;
  vaultStatus?: VaultIndicatorState;
  vaultLastSavedAt?: string | null;
  vaultError?: string | null;
  onSaveNow?: () => void;
  savingManual?: boolean;
  compact?: boolean;
}

export function formatSavedTimestamp(iso: string | null): string {
  if (!iso) return 'Not saved yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function SaveStatusIndicator({
  status,
  lastSavedAt,
  isPermanentCloud,
  errorMessage,
  vaultStatus = 'idle',
  vaultLastSavedAt = null,
  vaultError = null,
  onSaveNow,
  savingManual,
  compact = false,
}: SaveStatusIndicatorProps) {
  const isBusy = status === 'saving' || Boolean(savingManual);

  const label = isBusy
    ? 'Saving...'
    : status === 'offline'
      ? 'Offline — changes pending sync'
      : status === 'error'
        ? 'Server save failed'
        : lastSavedAt
          ? isPermanentCloud
            ? `Saved · ${formatSavedTimestamp(lastSavedAt)}`
            : `Local save · ${formatSavedTimestamp(lastSavedAt)}`
          : 'All changes saved';

  const toneClass = isBusy
    ? 'text-[#1D9BF0]'
    : status === 'offline'
      ? 'text-amber-600 dark:text-amber-400'
      : status === 'error'
        ? 'text-rose-600 dark:text-rose-400'
        : isPermanentCloud
          ? 'text-emerald-600 dark:text-[#22C55E]'
          : 'text-amber-600 dark:text-amber-400';

  const icon = isBusy ? (
    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
  ) : status === 'offline' ? (
    <CloudOff className="w-3.5 h-3.5 shrink-0" />
  ) : status === 'error' || !isPermanentCloud ? (
    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
  ) : (
    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
  );

  const vaultLabel =
    vaultStatus === 'syncing'
      ? 'Vault syncing...'
      : vaultStatus === 'error'
        ? 'Vault backup failed'
        : vaultStatus === 'unavailable'
          ? 'Vault unavailable'
          : vaultLastSavedAt
            ? `Browser Vault · ${formatSavedTimestamp(vaultLastSavedAt)}`
            : 'Browser Vault ready';

  const vaultToneClass =
    vaultStatus === 'error'
      ? 'text-rose-600 dark:text-rose-400'
      : vaultStatus === 'unavailable'
        ? 'text-amber-600 dark:text-amber-400'
        : vaultStatus === 'saved'
          ? 'text-emerald-600 dark:text-[#22C55E]'
          : 'text-[#536471] dark:text-[#8B98A5]';

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          title={
            errorMessage ||
            (!isPermanentCloud
              ? `Saved on temporary server disk only.${
                  vaultLastSavedAt ? ` Browser Vault backed up: ${formatSavedTimestamp(vaultLastSavedAt)}.` : ''
                } Download a backup JSON for cross-device safety.`
              : label)
          }
          className={`inline-flex items-center gap-1 text-[11px] font-semibold truncate ${toneClass}`}
        >
          {icon}
          <span className="truncate">
            {isBusy
              ? 'Saving...'
              : status === 'error'
                ? 'Save failed'
                : status === 'offline'
                  ? 'Offline'
                  : isPermanentCloud
                    ? 'Saved'
                    : 'Temp disk'}
          </span>
        </span>
        {onSaveNow && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onSaveNow}
            title="Save to server + Browser Vault and create a recovery snapshot"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[11px] font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Save className="w-3 h-3 text-[#1D9BF0]" />
            Save
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="px-3 py-2 rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#121519] space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span
          title={errorMessage || label}
          className={`inline-flex items-center gap-1.5 text-[11.5px] font-semibold min-w-0 ${toneClass}`}
        >
          {icon}
          <span className="truncate">{label}</span>
        </span>
      </div>
      <div
        title={
          vaultError ||
          'Browser Vault saves an origin-local backup in IndexedDB on this device (not cloud storage).'
        }
        className={`flex items-center gap-1.5 text-[10.5px] font-medium min-w-0 ${vaultToneClass}`}
      >
        {vaultStatus === 'syncing' ? (
          <Loader2 className="w-3 h-3 animate-spin shrink-0" />
        ) : (
          <HardDrive className="w-3 h-3 shrink-0" />
        )}
        <span className="truncate">{vaultLabel}</span>
      </div>
      {!isPermanentCloud && status !== 'error' && status !== 'offline' && (
        <p className="text-[10px] leading-snug text-[#536471] dark:text-[#8B98A5]">
          Temp server disk + local Browser Vault (not cloud).
        </p>
      )}
      {status === 'error' && errorMessage && (
        <p className="text-[10.5px] leading-snug text-rose-600 dark:text-rose-400 line-clamp-2">
          {errorMessage}
        </p>
      )}
      {vaultStatus === 'error' && vaultError && (
        <p className="text-[10.5px] leading-snug text-rose-600 dark:text-rose-400 line-clamp-2">
          {vaultError}
        </p>
      )}
      {onSaveNow && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onSaveNow}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] disabled:opacity-50 text-white text-[12px] font-bold transition-colors"
        >
          {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          {isBusy ? 'Saving...' : 'Save Now'}
        </button>
      )}
    </div>
  );
}
