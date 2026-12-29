import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Globe2,
  Heart,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  PortableBackupBundle,
  PortableBackupPreviewResult,
  PortableBackupSummary,
} from '../types/social';

export type BackupModalState =
  | {
      mode: 'export-complete';
      filename: string;
      exportedAt: string;
      checksumSha256: string;
      summary: PortableBackupSummary;
      accountUsername: string;
      accountHandle: string;
    }
  | {
      mode: 'import-preview';
      filename: string;
      preview: PortableBackupPreviewResult;
      bundle: PortableBackupBundle;
    }
  | {
      mode: 'import-error';
      filename: string;
      error: string;
      requiresReauth?: boolean;
    };

interface BackupSummaryModalProps {
  modalState: BackupModalState;
  importing?: boolean;
  onConfirmImport?: () => Promise<void>;
  onSignInAndRetry?: () => void;
  onClose: () => void;
}

function formatBackupTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function StatTile({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#536471] dark:text-[#71767B]">
        <Icon className="w-3.5 h-3.5" />
        <span>{label}</span>
      </div>
      <div className="mt-1 text-base font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-0.5">{sub}</div>
      )}
    </div>
  );
}

export function BackupSummaryModal({
  modalState,
  importing = false,
  onConfirmImport,
  onSignInAndRetry,
  onClose,
}: BackupSummaryModalProps) {
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={
        modalState.mode === 'export-complete'
          ? 'Export Complete Summary'
          : modalState.mode === 'import-preview'
            ? 'Import Backup Preview'
            : 'Backup Verification Failed'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget && !importing) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#000000] border border-[#CFD9DE] dark:border-[#2F3336] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-white/95 dark:bg-[#000000]/95 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            {modalState.mode === 'export-complete' ? (
              <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            ) : modalState.mode === 'import-preview' ? (
              <div className="w-9 h-9 rounded-full bg-[#1D9BF0]/15 text-[#1D9BF0] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-[16px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                {modalState.mode === 'export-complete'
                  ? 'Export Complete'
                  : modalState.mode === 'import-preview'
                    ? 'Preview Backup Before Import'
                    : 'Backup Cannot Be Imported'}
              </h2>
              <p className="text-[12px] text-[#536471] dark:text-[#71767B] truncate">
                {modalState.filename}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={onClose}
            aria-label="Close backup summary"
            className="p-2 rounded-full text-[#536471] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {modalState.mode === 'import-error' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
                {modalState.error}
              </div>
              <p className="text-[12px] text-[#536471] dark:text-[#71767B]">
                No existing universes, personas, conversations, or relationship progress were modified.
              </p>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                {modalState.requiresReauth && onSignInAndRetry && (
                  <button
                    type="button"
                    onClick={onSignInAndRetry}
                    className="px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-xs font-bold transition-colors"
                  >
                    Sign in &amp; resume import
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-xs font-bold hover:opacity-90"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {modalState.mode === 'export-complete' && (
            <>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/25 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Integrity Verified (SHA-256)</span>
                </div>
                <code className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                  {modalState.checksumSha256.slice(0, 12)}…
                </code>
              </div>

              <div className="text-[12px] text-[#536471] dark:text-[#71767B] flex flex-wrap items-center justify-between gap-2">
                <span>
                  Account:{' '}
                  <strong className="text-[#0F1419] dark:text-[#E7E9EA]">
                    {modalState.accountUsername} (@{modalState.accountHandle})
                  </strong>
                </span>
                <span>{formatBackupTimestamp(modalState.exportedAt)}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <StatTile icon={Globe2} label="Universes" value={modalState.summary.universeCount} />
                <StatTile icon={Users} label="Personas" value={modalState.summary.personaCount} />
                <StatTile
                  icon={MessageSquare}
                  label="Private DMs"
                  value={modalState.summary.dmMessageCount}
                  sub={`${modalState.summary.dmThreadCount} thread(s)`}
                />
                <StatTile
                  icon={Layers}
                  label="Group Messages"
                  value={modalState.summary.groupMessageCount}
                  sub={`${modalState.summary.groupChatCount} group(s)`}
                />
                <StatTile
                  icon={Heart}
                  label="Bonded"
                  value={modalState.summary.bondCount}
                  sub={`${modalState.summary.memoriesCount} memories`}
                />
                <StatTile
                  icon={Trophy}
                  label="Special Titles"
                  value={modalState.summary.titlesCount}
                  sub={`${modalState.summary.attachmentCount} attachment(s)`}
                />
              </div>

              {modalState.summary.universeNames.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#536471] dark:text-[#71767B] mb-2">
                    Included Universes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {modalState.summary.universeNames.map((name, idx) => (
                      <span
                        key={`${name}-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF3F4] dark:bg-[#16181C] border border-[#CFD9DE] dark:border-[#2F3336] text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA]"
                      >
                        <Globe2 className="w-3 h-3 text-[#1D9BF0]" />
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[#536471] dark:text-[#71767B]">
                Passphrases, password hashes, recovery codes, and session tokens are never included inside portable backups.
              </p>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-xs font-bold hover:opacity-90"
                >
                  <Download className="w-3.5 h-3.5" />
                  Done
                </button>
              </div>
            </>
          )}

          {modalState.mode === 'import-preview' && (
            <>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/25 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>SHA-256 Checksum Verified · Format v{modalState.preview.schemaVersion}</span>
                </div>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {formatBackupTimestamp(modalState.preview.exportedAt)}
                </span>
              </div>

              <div className="text-[12px] text-[#536471] dark:text-[#71767B]">
                Source account:{' '}
                <strong className="text-[#0F1419] dark:text-[#E7E9EA]">
                  {modalState.preview.accountUsername} (@{modalState.preview.accountPublicHandle})
                </strong>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <StatTile
                  icon={Globe2}
                  label="Universes"
                  value={modalState.preview.summary.universeCount}
                />
                <StatTile
                  icon={UserCheck}
                  label="Personas"
                  value={modalState.preview.summary.personaCount}
                  sub={`${modalState.preview.personasNew} new · ${modalState.preview.personasExisting} existing`}
                />
                <StatTile
                  icon={MessageSquare}
                  label="Private DMs"
                  value={modalState.preview.summary.dmMessageCount}
                  sub={`${modalState.preview.summary.dmThreadCount} thread(s)`}
                />
                <StatTile
                  icon={Layers}
                  label="Group Messages"
                  value={modalState.preview.summary.groupMessageCount}
                  sub={`${modalState.preview.summary.groupChatCount} group(s)`}
                />
                <StatTile
                  icon={Sparkles}
                  label="Memories / Titles"
                  value={`${modalState.preview.summary.memoriesCount} / ${modalState.preview.summary.titlesCount}`}
                />
                <StatTile
                  icon={ImageIcon}
                  label="Attachments"
                  value={modalState.preview.summary.attachmentCount}
                  sub={`${modalState.preview.attachmentsNew} new`}
                />
              </div>

              {/* Per-Universe Independent Restore Plan */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#536471] dark:text-[#71767B] mb-2">
                  Universes to Restore ({modalState.preview.universes.length})
                </div>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {modalState.preview.universes.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] px-3 py-2.5 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[13px] font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate">
                            {u.name}
                          </span>
                          {u.personaHandle && (
                            <span className="text-[11px] text-[#536471] dark:text-[#71767B]">
                              @{u.personaHandle}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#536471] dark:text-[#71767B] mt-0.5">
                          {u.dmCount} DM(s) · {u.groupMessageCount} group msg(s) · {u.bondCount} bonded · {u.titlesCount} title(s)
                        </div>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                          u.action === 'create'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[#1D9BF0]/15 text-[#1D9BF0]'
                        }`}
                      >
                        {u.action === 'create' ? 'Create New' : 'Merge'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {modalState.preview.warnings.length > 0 && (
                <div className="rounded-xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/25 px-3.5 py-2.5 space-y-1">
                  {modalState.preview.warnings.map((w, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-[12px] text-amber-800 dark:text-amber-200"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-[#536471] dark:text-[#71767B]">
                Every universe restores independently with its original name. A safety snapshot of your current data is saved automatically before importing.
              </p>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={importing}
                  onClick={onClose}
                  className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#2F3336] text-xs font-bold text-[#0F1419] dark:text-[#E7E9EA] hover:bg-[#EFF3F4] dark:hover:bg-[#16181C] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => onConfirmImport?.()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1D9BF0] text-white text-xs font-bold hover:bg-[#1A8CD8] disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {importing ? 'Importing…' : 'Confirm Import'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
