import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export function PrimaryButton({
  children,
  loading = false,
  icon,
  fullWidth = false,
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`min-h-[44px] px-4 py-2.5 rounded-xl bg-abhyudaya-cta text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-55 disabled:cursor-not-allowed ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : icon}
      <span>{children}</span>
    </button>
  );
}

export function SecondaryButton({
  children,
  loading = false,
  icon,
  fullWidth = false,
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-navy-900 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:bg-slate-50 active:scale-[0.99] transition disabled:opacity-55 disabled:cursor-not-allowed ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : icon}
      <span>{children}</span>
    </button>
  );
}
