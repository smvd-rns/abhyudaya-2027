import { AlertTriangle, Loader2, X } from 'lucide-react';
import { SecondaryButton } from './Buttons';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-navy-950/70 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-fade-up">
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  tone === 'danger'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-orange-50 text-saffron-600'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="confirm-dialog-title"
                  className="text-base font-extrabold text-navy-900"
                >
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              aria-label="Close dialog"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <SecondaryButton onClick={onCancel} disabled={loading} fullWidth>
              {cancelLabel}
            </SecondaryButton>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white inline-flex items-center justify-center gap-2 transition disabled:opacity-60 ${
                tone === 'danger'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-abhyudaya-cta hover:opacity-95'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
