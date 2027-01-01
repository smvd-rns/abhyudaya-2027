import { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, UserCheck, UserPlus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { EntryPass, User } from '../types';
import { OtpModal } from './OtpModal';
import { RegistrationFlowForm } from './RegistrationFlowForm';
import { GoogleSignInButton, type GoogleAuthResult } from './GoogleSignInButton';

export type AuthModalMode = 'register' | 'login' | 'forgot';

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
}

export function AuthModal({
  open,
  initialMode = 'register',
  onClose,
}: AuthModalProps) {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);

  // Unified Login & Forgot Password
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [verifiedResetToken, setVerifiedResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [prefilledGoogle, setPrefilledGoogle] = useState<{
    email: string;
    fullName: string;
    verifiedEmailToken: string;
  } | null>(null);

  const handleGoogleLoginResult = (res: GoogleAuthResult) => {
    setError(null);
    if (res.alreadyRegistered && res.user) {
      setSession(res.user, res.pass || null);
      routeAfterAuth(res.user);
      return;
    }
    if (res.verifiedEmailToken && res.email) {
      setPrefilledGoogle({
        email: res.email,
        fullName: res.fullName || '',
        verifiedEmailToken: res.verifiedEmailToken,
      });
      setMode('register');
    }
  };

  // Reset OTP state
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpTargetEmail, setOtpTargetEmail] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const t = setTimeout(() => setOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [otpCooldown]);

  if (!open) return null;

  const routeAfterAuth = (user: User) => {
    onClose();
    if (user.role === 'ADMIN') {
      navigate('/admin');
    } else if (user.role === 'SEVA_VOLUNTEER') {
      navigate('/seva');
    } else {
      navigate('/dashboard');
    }
  };

  const sendResetOtp = async (targetEmail: string) => {
    setError(null);
    setOtpError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ cooldownRemaining: number; devOtp?: string }>(
        '/auth/send-otp',
        {
          method: 'POST',
          body: JSON.stringify({
            email: targetEmail.trim().toLowerCase(),
            purpose: 'RESET_PASSWORD',
          }),
        }
      );
      setOtpTargetEmail(targetEmail.trim().toLowerCase());
      setOtpCooldown(res.cooldownRemaining || 60);
      setDevOtpHint(res.devOtp || null);
      setOtpOpen(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429 && err.data.cooldownRemaining) {
        setOtpTargetEmail(targetEmail.trim().toLowerCase());
        setOtpCooldown(Number(err.data.cooldownRemaining));
        setOtpOpen(true);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to send OTP.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResetOtp = async (otp: string) => {
    setOtpError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ verifiedResetToken?: string }>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: otpTargetEmail,
          otp,
          purpose: 'RESET_PASSWORD',
        }),
      });
      setOtpOpen(false);
      setVerifiedResetToken(res.verifiedResetToken || '');
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ user: User; pass: EntryPass | null }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      setSession(res.user, res.pass);
      routeAfterAuth(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ user: User; pass: EntryPass | null }>(
        '/auth/reset-password',
        {
          method: 'POST',
          body: JSON.stringify({ verifiedResetToken, password }),
        }
      );
      setSession(res.user, res.pass);
      routeAfterAuth(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center bg-ink/75 backdrop-blur-sm p-2.5 sm:p-5 overflow-y-auto">
        <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-abhyuday-rule overflow-hidden my-4 sm:my-auto">
          <div className="bg-abhyudaya-ribbon px-4 sm:px-6 py-4 text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-extrabold text-base sm:text-lg truncate">
                {mode === 'register'
                  ? 'Abhyudaya 2027 Registration'
                  : mode === 'login'
                  ? 'Login to Your Account'
                  : 'Reset Your Password'}
              </h2>
              <p className="text-xs text-white/90">
                Sat, 6 Feb 2027 • 3 PM • CIDCO Ground, Kharghar
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/20 transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 bg-cream-100 p-1.5 m-4 sm:m-5 mb-0 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition ${
                  mode === 'register'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <UserPlus className="w-4 h-4 text-saffron-500" />
                Register Now
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                  mode === 'login'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <UserCheck className="w-4 h-4 text-royal-600" />
                Login
              </button>
            </div>
          )}

          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {mode === 'register' && (
              <RegistrationFlowForm
                role="DEVOTEE"
                onSuccess={routeAfterAuth}
                prefilledGoogle={prefilledGoogle}
              />
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <GoogleSignInButton
                  text="continue_with"
                  onResult={handleGoogleLoginResult}
                  onError={(msg) => setError(msg)}
                />
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-royal-500 focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-300 focus:border-royal-500 focus:outline-none text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-white bg-abhyudaya-navy shadow-lg hover:opacity-95 disabled:opacity-50 transition"
                >
                  {loading ? 'Signing In...' : 'Login →'}
                </button>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setVerifiedResetToken('');
                      setForgotEmail(loginEmail);
                      setPassword('');
                      setConfirmPassword('');
                      setError(null);
                    }}
                    className="font-bold text-saffron-600 hover:underline inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Forgot Password?
                  </button>
                  <span className="text-slate-400">Single Sign-In</span>
                </div>
              </form>
            )}

            {mode === 'forgot' && (
              <>
                {!verifiedResetToken ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await sendResetOtp(forgotEmail);
                    }}
                    className="space-y-4"
                  >
                    <p className="text-sm text-slate-600">
                      Enter your registered email address and we will send a 6-digit OTP to reset your password.
                    </p>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Registered Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
                      />
                    </div>

                    {error && (
                      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 rounded-xl font-bold text-white bg-abhyudaya-cta shadow-lg disabled:opacity-50 transition"
                    >
                      {loading ? 'Sending OTP...' : 'Send Reset OTP →'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="w-full text-center text-xs font-bold text-slate-500 hover:text-navy-900"
                    >
                      ← Back to Login
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs text-emerald-800 font-semibold">
                      ✓ Email verified ({otpTargetEmail}). Set your new password below.
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
                      />
                    </div>

                    {error && (
                      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 rounded-xl font-bold text-white bg-abhyudaya-cta shadow-lg disabled:opacity-50 transition"
                    >
                      {loading ? 'Updating...' : 'Save Password & Login →'}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <OtpModal
        open={otpOpen}
        email={otpTargetEmail}
        title="Verify Password Reset"
        devOtpHint={devOtpHint}
        cooldown={otpCooldown}
        loading={loading}
        error={otpError}
        onVerify={handleVerifyResetOtp}
        onResend={() => sendResetOtp(otpTargetEmail)}
        onEditEmail={() => setOtpOpen(false)}
        onClose={() => setOtpOpen(false)}
      />
    </>
  );
}
