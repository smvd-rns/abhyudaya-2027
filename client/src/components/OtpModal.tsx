import { useEffect, useState } from 'react';
import { Mail, Pencil, RefreshCw, X } from 'lucide-react';

interface OtpModalProps {
  open: boolean;
  email: string;
  title: string;
  devOtpHint?: string | null;
  cooldown: number;
  loading: boolean;
  error: string | null;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  onEditEmail: () => void;
  onClose: () => void;
}

export function OtpModal({
  open,
  email,
  title,
  devOtpHint,
  cooldown,
  loading,
  error,
  onVerify,
  onResend,
  onEditEmail,
  onClose,
}: OtpModalProps) {
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (open) setOtp('');
  }, [open, email]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length !== 6 || loading) return;
    await onVerify(otp.trim());
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-abhyudaya-ribbon px-5 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5" />
            <h3 className="font-bold text-base">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/20 transition"
            aria-label="Close OTP dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-sm text-slate-600">
            {devOtpHint
              ? 'Use the 6-digit verification code below for '
              : 'We sent a 6-digit verification code to '}
            <span className="font-bold text-navy-900 break-all">{email}</span>.
            <button
              type="button"
              onClick={onEditEmail}
              className="ml-2 inline-flex items-center gap-1 text-saffron-600 hover:text-saffron-500 font-semibold text-xs underline"
            >
              <Pencil className="w-3 h-3" /> Change email
            </button>
          </div>

          {devOtpHint && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
              <span>
                <strong>Verification OTP:</strong>
              </span>
              <span className="font-mono font-extrabold tracking-widest text-base select-all">
                {devOtpHint}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Enter 6-Digit OTP
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="• • • • • •"
              className="w-full text-center text-2xl font-extrabold tracking-[0.5em] py-3 px-4 rounded-xl border-2 border-slate-200 focus:border-saffron-500 focus:outline-none text-navy-900"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={otp.length !== 6 || loading}
            className="w-full py-3.5 rounded-xl font-bold text-white bg-abhyudaya-cta shadow-lg shadow-orange-500/25 hover:opacity-95 disabled:opacity-50 transition"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>
              {devOtpHint
                ? 'Copy the code above to verify.'
                : 'Didn\u2019t receive it? Check spam folder.'}
            </span>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={onResend}
              className="inline-flex items-center gap-1 font-bold text-royal-600 disabled:text-slate-400"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
