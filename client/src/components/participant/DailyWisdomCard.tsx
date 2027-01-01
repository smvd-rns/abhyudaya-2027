import { BookOpen } from 'lucide-react';
import { HOME_GITA_WISDOM } from '../../data/sankalps';
import { SanskritVerse } from '../sankalp/SanskritVerse';

export function DailyWisdomCard() {
  return (
    <section className="rounded-3xl bg-parchment border border-amber-200/80 shadow-sm overflow-hidden">
      <div className="h-1 w-full bg-abhyudaya-ribbon" />
      <div className="p-5 sm:p-7 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-saffron-600">
            <BookOpen className="w-3.5 h-3.5" />
            Today&apos;s Wisdom
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
            {HOME_GITA_WISDOM.reference}
          </span>
        </div>

        <SanskritVerse
          sanskritText={HOME_GITA_WISDOM.sanskritText}
          transliteration={HOME_GITA_WISDOM.transliteration}
        />

        <div className="border-t border-amber-200/60 pt-4 text-center space-y-2">
          <blockquote className="font-editorial text-lg sm:text-xl font-semibold text-navy-900 leading-relaxed">
            &ldquo;{HOME_GITA_WISDOM.translation}&rdquo;
          </blockquote>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Takeaway: Train your mind through steady, purposeful daily habits—your mind becomes your greatest friend.
          </p>
        </div>
      </div>
    </section>
  );
}
