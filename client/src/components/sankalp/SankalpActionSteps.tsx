import { CheckCircle2 } from 'lucide-react';

interface SankalpActionStepsProps {
  title?: string;
  steps: string[];
  accentFrom: string;
  accentTo: string;
}

export function SankalpActionSteps({
  title = 'How Can You Practise This Sankalp?',
  steps,
  accentFrom,
  accentTo,
}: SankalpActionStepsProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
          Simple Daily Practice
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">{title}</h2>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {steps.map((step, index) => (
          <div
            key={step}
            className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-start gap-4 hover:shadow-md transition"
          >
            <div
              className="w-10 h-10 rounded-xl text-white font-black text-sm flex items-center justify-center shrink-0 shadow"
              style={{
                background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})`,
              }}
            >
              0{index + 1}
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm sm:text-base font-bold text-navy-900 leading-snug">
                {step}
              </p>
            </div>
            <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
          </div>
        ))}
      </div>
    </section>
  );
}
