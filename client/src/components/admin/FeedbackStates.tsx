import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { SecondaryButton } from './Buttons';

export function LoadingState({ label = 'Loading data...' }: { label?: string }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-3 shadow-sm">
      <Loader2 className="w-7 h-7 text-saffron-500 animate-spin mx-auto" />
      <p className="text-xs sm:text-sm font-bold text-slate-500">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-3 shadow-sm">
      <div className="w-12 h-12 rounded-2xl bg-cream-100 text-slate-400 flex items-center justify-center mx-auto">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <div className="space-y-1 max-w-sm mx-auto">
        <h3 className="text-sm sm:text-base font-extrabold text-navy-900">{title}</h3>
        {description && <p className="text-xs text-slate-500">{description}</p>}
      </div>
      {action && <div className="pt-1 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-red-50 border border-red-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs sm:text-sm font-extrabold text-red-900">
            Could not load data
          </h3>
          <p className="text-xs text-red-700 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <SecondaryButton
          onClick={onRetry}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
          className="shrink-0"
        >
          Retry
        </SecondaryButton>
      )}
    </div>
  );
}
