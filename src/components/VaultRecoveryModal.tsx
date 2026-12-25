import { useState } from 'react';
import { AlertTriangle, Download, HardDrive, Loader2, RotateCcw, Server, ShieldCheck, X } from 'lucide-react';
import type { VaultServerComparison } from '../utils/browserVault';
import { formatSavedTimestamp } from './SaveStatusIndicator';

interface VaultRecoveryModalProps {
  comparison: VaultServerComparison;
  onRestoreFromVault: (snapshotId: string) => Promise<void>;
  onDownloadVaultJson: (snapshotId: string) => Promise<void>;
  onKeepServer: () => void;
}

export function VaultRecoveryModal({
  comparison,
  onRestoreFromVault,
  onDownloadVaultJson,
  onKeepServer,
}: VaultRecoveryModalProps) {
  const [busy, setBusy] = useState<'restore' | 'download' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const snapshot = comparison.latestSnapshot;
  if (!snapshot) return null;

  const isEmptyServer = comparison.status === 'server-empty-or-missing';
  const isDiverged = comparison.status === 'diverged';

  const heading = isEmptyServer
    ? 'Previous UmaX data found in this browser'
    : isDiverged
      ? 'Different saved versions detected'
      : 'Newer backup found in this browser';

  const subtitle = isEmptyServer
    ? 'Your previous UmaX data was found in this browser. Would you like to restore your account and conversations?'
    : comparison.reasonSummary;

  const vaultMsgs = snapshot.stats.dmCount + snapshot.stats.groupMessageCount;
  const serverMsgs = comparison.serverStats.dmCount + comparison.serverStats.groupMessageCount;

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
    >
      <div className="w-full max-w-[540px] max-h-[90dvh] rounded-3xl bg-white dark:bg-[#0E1013] border border-[#CFD9DE] dark:border-[#2F3336] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#1D9BF0]/12 flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5 text-[#1D9BF0]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white leading-tight">
                {heading}
              </h2>
              <p className="mt-1 text-[13px] leading-snug text-[#536471] dark:text-[#A1A9B2]">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={onKeepServer}
            aria-label="Close recovery prompt"
            className="p-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] text-[#536471] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {!comparison.sameAccountId && (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 flex items-start gap-2.5 text-[12px] text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                The server container appears to have reset and assigned a new account ID for{' '}
                <strong>@{snapshot.account.publicHandle || snapshot.account.username}</strong>.
                Restoring will safely merge your saved progress into your current account.
              </span>
            </div>
          )}

          {/* Side-by-side version comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-[#1D9BF0]/60 bg-[#1D9BF0]/[0.06] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wide text-[#1D9BF0]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Browser Vault Backup
              </div>
              <div className="text-[12.5px] font-bold text-[#0F1419] dark:text-white">
                {formatSavedTimestamp(snapshot.savedAt)}
              </div>
              <div className="text-[12px] text-[#536471] dark:text-[#A1A9B2] space-y-0.5">
                <div>{snapshot.stats.universeCount} universe(s)</div>
                <div>{vaultMsgs} total message(s)</div>
                <div>{snapshot.stats.bondCount} bond(s) · {snapshot.stats.personaCount} persona(s)</div>
                <div>{snapshot.stats.titlesCount} title(s) · {snapshot.stats.memoriesCount} memory(ies)</div>
              </div>
              {snapshot.stats.universeNames.length > 0 && (
                <div className="text-[11px] text-[#536471] dark:text-[#8B98A5] truncate pt-1">
                  {snapshot.stats.universeNames.join(', ')}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#14171A] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wide text-[#536471] dark:text-[#8B98A5]">
                <Server className="w-3.5 h-3.5" />
                Current Server
              </div>
              <div className="text-[12.5px] font-bold text-[#0F1419] dark:text-white">
                {formatSavedTimestamp(comparison.serverUpdatedAt)}
              </div>
              <div className="text-[12px] text-[#536471] dark:text-[#A1A9B2] space-y-0.5">
                <div>{comparison.serverStats.universeCount} universe(s)</div>
                <div>{serverMsgs} total message(s)</div>
                <div>{comparison.serverStats.bondCount} bond(s) · {comparison.serverStats.personaCount} persona(s)</div>
                <div>{comparison.serverStats.titlesCount} title(s) · {comparison.serverStats.memoriesCount} memory(ies)</div>
              </div>
              {comparison.serverStats.universeNames.length > 0 && (
                <div className="text-[11px] text-[#536471] dark:text-[#8B98A5] truncate pt-1">
                  {comparison.serverStats.universeNames.join(', ')}
                </div>
              )}
            </div>
          </div>

          <p className="text-[11.5px] leading-relaxed text-[#536471] dark:text-[#8B98A5]">
            Restoring merges safely (preserving any unique newer messages and creating a{' '}
            <strong>pre-restore</strong> safety snapshot first). Browser Vault is local to this browser origin (
            <span className="font-mono text-[10.5px]">{snapshot.origin}</span>) and is not cloud storage.
          </p>

          {confirming ? (
            <div className="rounded-2xl border border-[#1D9BF0]/40 bg-[#1D9BF0]/10 p-3.5 space-y-2.5">
              <p className="text-[12.5px] font-bold text-[#0F1419] dark:text-white">
                Confirm recovery from Browser Vault?
              </p>
              <p className="text-[11.5px] text-[#536471] dark:text-[#A1A9B2]">
                Your current server state will be saved as a safety backup before merging this verified local snapshot.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => setConfirming(false)}
                  className="px-3.5 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-bold text-[#0F1419] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={async () => {
                    setBusy('restore');
                    try {
                      await onRestoreFromVault(snapshot.id);
                    } finally {
                      setBusy(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] disabled:opacity-50 text-white text-[12px] font-bold"
                >
                  {busy === 'restore' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" />
                  )}
                  Yes, restore now
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => setConfirming(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] disabled:opacity-50 text-white text-[13px] font-bold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Restore Browser Vault
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={async () => {
                  setBusy('download');
                  try {
                    await onDownloadVaultJson(snapshot.id);
                  } finally {
                    setBusy(null);
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-50 text-[#0F1419] dark:text-white text-[12.5px] font-bold"
              >
                {busy === 'download' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-[#1D9BF0]" />
                )}
                Download JSON
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={onKeepServer}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] text-[#536471] dark:text-[#A1A9B2] text-[12.5px] font-semibold"
              >
                Keep Server
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
