import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number;
  pending?: number;
  accent?: 'navy' | 'emerald' | 'saffron' | 'royal';
  icon?: ReactNode;
}

const ACCENT_VALUE: Record<NonNullable<StatCardProps['accent']>, string> = {
  navy: 'text-navy-900',
  emerald: 'text-emerald-600',
  saffron: 'text-saffron-600',
  royal: 'text-royal-600',
};

const ACCENT_ICON_BG: Record<NonNullable<StatCardProps['accent']>, string> = {
  navy: 'bg-navy-900/5 text-navy-900',
  emerald: 'bg-emerald-50 text-emerald-600',
  saffron: 'bg-orange-50 text-saffron-600',
  royal: 'bg-blue-50 text-royal-600',
};

export function StatCard({
  label,
  value,
  pending,
  accent = 'navy',
  icon,
}: StatCardProps) {
  const hasPending = typeof pending === 'number';
  const total = hasPending ? value + pending : value;
  const pct = hasPending && total > 0 ? Math.round((value / total) * 100) : null;

  return (
    <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between h-full min-w-0">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] sm:text-xs font-bold text-slate-500 leading-snug">
          {label}
        </span>
        {icon && (
          <span
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 ${ACCENT_ICON_BG[accent]}`}
          >
            {icon}
          </span>
        )}
      </div>

      <div className="mt-2.5">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className={`text-2xl sm:text-3xl font-black tracking-tight ${ACCENT_VALUE[accent]}`}>
            {value.toLocaleString()}
          </span>
          {hasPending && (
            <span className="text-[11px] font-bold text-slate-500">Completed</span>
          )}
        </div>

        {hasPending ? (
          <div className="mt-2 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  accent === 'emerald'
                    ? 'bg-emerald-500'
                    : accent === 'saffron'
                    ? 'bg-saffron-500'
                    : 'bg-royal-500'
                }`}
                style={{ width: `${pct ?? 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>{pending.toLocaleString()} Pending</span>
              {pct !== null && <span className="font-bold text-slate-600">{pct}%</span>}
            </div>
          </div>
        ) : (
          <div className="mt-2 text-[11px] font-semibold text-slate-400">
            Active registrations
          </div>
        )}
      </div>
    </div>
  );
}
