import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { AuthUser } from '../types/social';
import {
  apiLogin,
  apiRecoverAccount,
  apiRegister,
  setAuthToken,
} from '../utils/api';
import {
  CREATOR_CANONICAL_HANDLE,
  CREATOR_CANONICAL_USERNAME,
  isReservedCreatorHandle,
  normalizeIdentityToken,
} from '../easter-eggs/CreatorRecognition';

interface AuthModalProps {
  hasLegacyLocalSave: boolean;
  initialUsername?: string;
  sessionNotice?: string | null;
  onAuthenticated: (
    user: AuthUser,
    options?: { isNewAccount?: boolean; importLegacyLocal?: boolean }
  ) => void;
}

type AuthTab = 'login' | 'register' | 'recover';

export function AuthModal({
  hasLegacyLocalSave,
  initialUsername = '',
  sessionNotice = null,
  onAuthenticated,
}: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('login');
  const [username, setUsername] = useState(initialUsername);
  const [publicHandle, setPublicHandle] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [creatorClaimCode, setCreatorClaimCode] = useState('');
  const [needsCreatorClaimCode, setNeedsCreatorClaimCode] = useState(false);
  const [importLegacy, setImportLegacy] = useState(hasLegacyLocalSave);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reserved creator handle "Are you sure?" confirmation dialog
  const [reservedDialog, setReservedDialog] = useState<{
    requestedHandle: string;
    message: string;
  } | null>(null);

  // Post-registration / post-recovery one-time recovery code card
  const [issuedRecovery, setIssuedRecovery] = useState<{
    user: AuthUser;
    code: string;
    isNewAccount: boolean;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [duplicateAccountHint, setDuplicateAccountHint] = useState(false);

  const resetFeedback = () => {
    setError(null);
    setReservedDialog(null);
    setDuplicateAccountHint(false);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be blocked inside restricted iframe
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiLogin({ username: username.trim(), password });
      setAuthToken(res.token);
      onAuthenticated(res.user, {
        isNewAccount: false,
        importLegacyLocal: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    const cleanUser = username.trim();
    const cleanHandle = publicHandle.trim().replace(/^@+/, '');

    if (cleanUser.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (cleanHandle.length < 3) {
      setError('Public handle must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Immediate UX check — server ALWAYS enforces authoritatively too!
    const tryingReservedHandle =
      isReservedCreatorHandle(cleanHandle) ||
      normalizeIdentityToken(cleanHandle) === CREATOR_CANONICAL_USERNAME;
    const claimingCreatorUsername =
      normalizeIdentityToken(cleanUser) === CREATOR_CANONICAL_USERNAME;

    if (tryingReservedHandle && !claimingCreatorUsername) {
      setReservedDialog({
        requestedHandle: cleanHandle,
        message: `The handle @${CREATOR_CANONICAL_HANDLE} (and close spelling variations) is reserved exclusively for the verified UmaX creator account.`,
      });
      return;
    }

    setLoading(true);
    try {
      const res = await apiRegister({
        username: cleanUser,
        publicHandle: cleanHandle,
        password,
        creatorClaimCode: creatorClaimCode.trim() || undefined,
      });
      setAuthToken(res.token);
      setIssuedRecovery({
        user: res.user,
        code: res.recoveryCode,
        isNewAccount: true,
      });
    } catch (err) {
      const typed = err as Error & { code?: string; requiresConfirm?: boolean };
      if (typed.code === 'CREATOR_CLAIM_REQUIRED') {
        setNeedsCreatorClaimCode(true);
        setError(
          typed.message ||
            'Enter the creator claim passcode configured on the server to claim this reserved account.'
        );
      } else if (typed.code === 'RESERVED_HANDLE' || typed.requiresConfirm) {
        setReservedDialog({
          requestedHandle: cleanHandle,
          message:
            typed.message ||
            `The handle @${CREATOR_CANONICAL_HANDLE} is reserved exclusively for the verified UmaX creator account.`,
        });
      } else {
        if (typed.code === 'DUPLICATE_ACCOUNT' || typed.code === 'USERNAME_TAKEN') {
          setDuplicateAccountHint(true);
        }
        setError(typed.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    if (!username.trim() || !recoveryCode.trim() || password.length < 8) {
      setError('Enter your username, recovery code, and a new password (8+ chars).');
      return;
    }
    if (password !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRecoverAccount({
        username: username.trim(),
        recoveryCode: recoveryCode.trim(),
        newPassword: password,
      });
      if (res.token) {
        setAuthToken(res.token);
      }
      setIssuedRecovery({
        user: res.user,
        code: res.nextRecoveryCode,
        isNewAccount: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account recovery failed.');
    } finally {
      setLoading(false);
    }
  };

  if (issuedRecovery) {
    return (
      <div className="min-h-[100dvh] bg-white dark:bg-black flex items-center justify-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] overflow-y-auto">
        <div className="w-full max-w-[440px] rounded-3xl border border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-[#0B0D10] p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-[20px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
                {issuedRecovery.isNewAccount ? 'Account Created' : 'Password Reset'}
              </h1>
              <p className="text-[13px] text-[#536471] dark:text-[#8B98A5]">
                Signed in as <span className="font-bold text-[#0F1419] dark:text-white">{issuedRecovery.user.username}</span> (@{issuedRecovery.user.publicHandle})
              </p>
            </div>
          </div>

          {issuedRecovery.user.isCreator && (
            <div className="rounded-2xl border border-[#1D9BF0]/30 bg-[#1D9BF0]/10 px-4 py-3 text-[13px] text-[#0F1419] dark:text-[#E7E9EA] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1D9BF0] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Verified creator account claimed.</span> Your reserved handle{' '}
                <span className="font-bold">@{issuedRecovery.user.publicHandle}</span> is locked exclusively to this account. Characters will still not know until you reveal it in a DM.
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[13px] font-bold text-amber-800 dark:text-amber-300">
              <KeyRound className="w-4 h-4" />
              Save Your Recovery Code
            </div>
            <p className="text-[12.5px] text-amber-900/90 dark:text-amber-200/90 leading-snug">
              Store this code somewhere safe. It is hashed on the server and is the only way to reset your password if you forget it.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2.5 rounded-xl bg-white dark:bg-black border border-amber-500/30 text-[15px] font-mono font-bold tracking-wider text-center text-[#0F1419] dark:text-white select-all">
                {issuedRecovery.code}
              </code>
              <button
                type="button"
                onClick={() => handleCopyCode(issuedRecovery.code)}
                className="px-3 py-2.5 rounded-xl bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold flex items-center gap-1.5 shrink-0"
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedCode ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onAuthenticated(issuedRecovery.user, {
                isNewAccount: issuedRecovery.isNewAccount,
                importLegacyLocal: issuedRecovery.isNewAccount && importLegacy,
              })
            }
            className="w-full py-3 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white font-bold text-[15px] transition-colors"
          >
            Enter UmaX
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-black flex items-center justify-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] overflow-y-auto">
      <div className="w-full max-w-[440px] rounded-3xl border border-[#EFF3F4] dark:border-[#2F3336] bg-white dark:bg-[#0B0D10] p-6 shadow-xl space-y-5">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#0F1419] dark:bg-[#EFF3F4] flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
              <path
                d="M9.5 21.5c0-6.4 3-11 6.5-11s6.5 4.6 6.5 11"
                fill="none"
                stroke="#1D9BF0"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx="16" cy="18.8" r="2.2" fill="#FFFFFF" className="dark:fill-[#0F1419]" />
            </svg>
          </div>
          <h1 className="font-display font-extrabold text-[24px] tracking-tight text-[#0F1419] dark:text-[#E7E9EA]">
            Welcome to UmaX
          </h1>
          <p className="text-[13.5px] text-[#536471] dark:text-[#8B98A5] max-w-[320px]">
            Zero energy limits. Independent universes, private accounts, and 176 Tracen Academy characters.
          </p>
        </div>

        {/* Auth Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-[#EFF3F4] dark:bg-[#16181C] p-1 rounded-2xl text-[13px] font-bold">
          {(
            [
              ['login', 'Sign in'],
              ['register', 'Register'],
              ['recover', 'Recover'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                resetFeedback();
              }}
              className={`py-2 rounded-xl transition-colors ${
                tab === id
                  ? 'bg-white dark:bg-[#2F3336] text-[#0F1419] dark:text-white shadow-xs'
                  : 'text-[#536471] dark:text-[#8B98A5] hover:text-[#0F1419] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {sessionNotice && (
          <div className="rounded-xl border border-[#1D9BF0]/30 bg-[#1D9BF0]/10 px-3.5 py-2.5 text-[12.5px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug">
            {sessionNotice}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-600 dark:text-rose-400 space-y-2">
            <div>{error}</div>
            {duplicateAccountHint && tab === 'register' && (
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    resetFeedback();
                  }}
                  className="px-3 py-1 rounded-full bg-[#0F1419] dark:bg-white text-white dark:text-[#0F1419] text-[12px] font-bold"
                >
                  Go to Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('recover');
                    resetFeedback();
                  }}
                  className="px-3 py-1 rounded-full border border-rose-500/40 text-[12px] font-bold"
                >
                  Recover password
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="your_username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#0F1419] hover:bg-[#272C30] dark:bg-[#EFF3F4] dark:hover:bg-[#D7DBDC] text-white dark:text-[#0F1419] font-bold text-[14.5px] flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              Sign in
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                Account Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="e.g. tracen_runner"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                Public Handle
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#536471] dark:text-[#8B98A5] font-semibold">
                  @
                </span>
                <input
                  type="text"
                  value={publicHandle}
                  onChange={(e) => setPublicHandle(e.target.value.replace(/^@+/, ''))}
                  placeholder="your_handle"
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                  Password (8+ chars)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
                />
              </div>
            </div>

            {needsCreatorClaimCode && (
              <div>
                <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                  Creator Claim Passcode
                </label>
                <input
                  type="password"
                  value={creatorClaimCode}
                  onChange={(e) => setCreatorClaimCode(e.target.value)}
                  autoComplete="off"
                  placeholder="Required to claim reserved creator account"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-amber-500/50 focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
                />
              </div>
            )}

            {hasLegacyLocalSave && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#1D9BF0]/10 border border-[#1D9BF0]/25 text-[12.5px] text-[#0F1419] dark:text-[#E7E9EA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={importLegacy}
                  onChange={(e) => setImportLegacy(e.target.checked)}
                  className="mt-0.5 accent-[#1D9BF0]"
                />
                <span>
                  Import your existing local timeline & relationships into <strong>Universe 1</strong>
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white font-bold text-[14.5px] flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              Create account
            </button>
          </form>
        )}

        {tab === 'recover' && (
          <form onSubmit={handleRecover} className="space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                Account Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="your_username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                Recovery Code
              </label>
              <input
                type="text"
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value)}
                placeholder="UMAX-XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] font-mono text-[#0F1419] dark:text-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8+ chars"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#536471] dark:text-[#8B98A5] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] border border-transparent focus:border-[#1D9BF0] text-[14px] text-[#0F1419] dark:text-white focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#0F1419] hover:bg-[#272C30] dark:bg-[#EFF3F4] dark:hover:bg-[#D7DBDC] text-white dark:text-[#0F1419] font-bold text-[14.5px] flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              Reset password
            </button>
          </form>
        )}

        <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-[#536471] dark:text-[#71767B]">
          <Lock className="w-3.5 h-3.5" />
          Passwords & recovery codes are salted and hashed server-side.
        </div>
      </div>

      {/* Reserved Creator Handle "Are you sure?" Confirmation Dialog */}
      {reservedDialog && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[400px] rounded-3xl bg-white dark:bg-[#14161A] border border-amber-500/40 p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[18px] font-extrabold text-[#0F1419] dark:text-white">
                  Are you sure?
                </h2>
                <p className="mt-1 text-[13.5px] text-[#536471] dark:text-[#A1A8B0] leading-snug">
                  You requested <strong>@{reservedDialog.requestedHandle}</strong>.{' '}
                  {reservedDialog.message}
                </p>
              </div>
            </div>
            <p className="text-[12.5px] text-[#536471] dark:text-[#8B98A5] rounded-xl bg-[#EFF3F4] dark:bg-[#1D2025] px-3.5 py-2.5">
              Changing capitalization, spelling, or display name cannot bypass this reservation. Please pick a different public handle to continue.
            </p>
            <button
              type="button"
              onClick={() => {
                setReservedDialog(null);
                setPublicHandle('');
              }}
              className="w-full py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white font-bold text-[14px] transition-colors"
            >
              Choose a different handle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
