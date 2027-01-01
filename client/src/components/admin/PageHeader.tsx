import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string | number;
  backLabel?: string;
  onBack?: () => void;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  badge,
  backLabel,
  onBack,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-royal-600 hover:text-royal-500 mb-1 min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            {backLabel || 'Back'}
          </button>
        )}
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 tracking-tight">
            {title}
          </h1>
          {badge !== undefined && (
            <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-white text-xs font-extrabold">
              {typeof badge === 'number' ? badge.toLocaleString() : badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}
