import { CheckCircle2, Clock } from 'lucide-react';

type BadgeTone = 'success' | 'neutral' | 'info' | 'warning' | 'danger';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  info: 'bg-blue-50 text-royal-600 border-blue-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
};

export function StatusBadge({
  done,
  label,
  tone,
  doneText = 'Done',
  pendingText = 'Pending',
}: {
  done?: boolean;
  label: string;
  tone?: BadgeTone;
  doneText?: string;
  pendingText?: string;
}) {
  const resolvedTone: BadgeTone = tone ?? (done ? 'success' : 'neutral');

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${TONE_CLASSES[resolvedTone]}`}
    >
      {tone === undefined &&
        (done ? (
          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
        ) : (
          <Clock className="w-3 h-3 text-slate-400 shrink-0" />
        ))}
      <span>
        {tone === undefined ? `${label}: ${done ? doneText : pendingText}` : label}
      </span>
    </span>
  );
}
