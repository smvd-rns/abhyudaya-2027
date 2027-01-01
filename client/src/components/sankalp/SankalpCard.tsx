import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SankalpData } from '../../data/sankalps';
import { SankalpIcon } from './SankalpIcon';

interface SankalpCardProps {
  sankalp: SankalpData;
  compact?: boolean;
}

export function SankalpCard({ sankalp, compact = false }: SankalpCardProps) {
  return (
    <Link
      to={`/sankalps/${sankalp.slug}`}
      className="group flex flex-col justify-between rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-[0.99] transition-all duration-300 overflow-hidden"
    >
      <div>
        {/* Distinct Chapter Top Accent */}
        <div
          className="h-2 w-full"
          style={{
            background: `linear-gradient(90deg, ${sankalp.accentFrom}, ${sankalp.accentTo})`,
          }}
        />

        <div className={compact ? 'p-5' : 'p-6'}>
          <div className="flex items-start justify-between gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-2xl text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform"
              style={{
                background: `linear-gradient(135deg, ${sankalp.accentFrom}, ${sankalp.accentTo})`,
              }}
            >
              <SankalpIcon iconKey={sankalp.icon} className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-slate-200 group-hover:text-slate-300 transition-colors">
              {sankalp.number}
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-navy-900 group-hover:text-saffron-600 transition-colors leading-snug">
            {sankalp.englishTitle}
          </h3>
          <p className="font-devanagari text-xs font-semibold text-slate-500 mt-0.5">
            {sankalp.hindiTitle}
          </p>

          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            {sankalp.shortDescription}
          </p>
        </div>
      </div>

      <div
        className={`${
          compact ? 'px-5 pb-4' : 'px-6 pb-5'
        } pt-3 border-t border-slate-100 flex items-center justify-between gap-2`}
      >
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${sankalp.pillBg} ${sankalp.pillText}`}
        >
          <BookOpen className="w-3 h-3" />
          {sankalp.gitaVerse.reference.replace(' As It Is', '')}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-navy-900 group-hover:text-saffron-600 group-hover:translate-x-0.5 transition-all">
          Explore Sankalp
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
}
