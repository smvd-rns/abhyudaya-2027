import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface FormModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  headerVariant?: 'ribbon' | 'navy';
  maxWidthClass?: string;
  onClose: () => void;
  children: ReactNode;
}

export function FormModal({
  open,
  title,
  subtitle,
  headerVariant = 'ribbon',
  maxWidthClass = 'sm:max-w-lg',
  onClose,
  children,
}: FormModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-navy-950/70 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl overflow-hidden animate-fade-up`}
      >
        <div
          className={`px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0 ${
            headerVariant === 'navy' ? 'bg-abhyudaya-navy' : 'bg-abhyudaya-ribbon'
          }`}
        >
          <div className="min-w-0">
            <h3 className="font-extrabold text-base truncate">{title}</h3>
            {subtitle && (
              <p className="text-[11px] text-white/85 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
