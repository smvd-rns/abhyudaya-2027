import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface MobileDataCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  meta?: ReactNode;
  statuses?: ReactNode;
  actions?: ReactNode;
  expandableContent?: ReactNode;
  expandLabel?: string;
  children?: ReactNode;
  highlight?: boolean;
}

export function MobileDataCard({
  title,
  subtitle,
  badge,
  meta,
  statuses,
  actions,
  expandableContent,
  expandLabel = 'More details',
  children,
  highlight = false,
}: MobileDataCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-2xl bg-white p-4 border shadow-sm space-y-3 ${
        highlight ? 'border-amber-300/90 ring-1 ring-amber-200/70' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 space-y-0.5">
          <div className="font-extrabold text-sm text-navy-900 break-words">{title}</div>
          {subtitle && <div className="text-xs font-bold text-saffron-600">{subtitle}</div>}
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      {meta && <div className="text-xs text-slate-600 space-y-1">{meta}</div>}

      {statuses && <div className="flex flex-wrap gap-1.5">{statuses}</div>}

      {children}

      {expandableContent && (
        <div className="pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-[11px] font-bold text-royal-600 inline-flex items-center gap-1 py-1"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Hide details
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> {expandLabel}
              </>
            )}
          </button>
          {expanded && (
            <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
              {expandableContent}
            </div>
          )}
        </div>
      )}

      {actions && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
