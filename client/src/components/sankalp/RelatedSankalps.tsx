import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SANKALPS, type SankalpData } from '../../data/sankalps';
import { SankalpCard } from './SankalpCard';

export function RelatedSankalps({ current }: { current: SankalpData }) {
  const currentIndex = SANKALPS.findIndex((s) => s.id === current.id);
  const prevSankalp = currentIndex > 0 ? SANKALPS[currentIndex - 1] : null;
  const nextSankalp =
    currentIndex >= 0 && currentIndex < SANKALPS.length - 1
      ? SANKALPS[currentIndex + 1]
      : null;

  const related = current.relatedIds
    .map((id) => SANKALPS.find((s) => s.id === id))
    .filter((item): item is SankalpData => Boolean(item));

  return (
    <section className="space-y-8 pt-4">
      {/* Previous / Next Chapter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 py-4 border-y border-slate-200">
        {prevSankalp ? (
          <Link
            to={`/sankalps/${prevSankalp.slug}`}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-200 hover:border-saffron-400 transition group"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-saffron-600" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Previous Sankalp
              </div>
              <div className="text-sm font-extrabold text-navy-900">
                {prevSankalp.number}. {prevSankalp.englishTitle}
              </div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextSankalp && (
          <Link
            to={`/sankalps/${nextSankalp.slug}`}
            className="flex items-center justify-end gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-200 hover:border-saffron-400 transition group text-right"
          >
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Next Sankalp
              </div>
              <div className="text-sm font-extrabold text-navy-900">
                {nextSankalp.number}. {nextSankalp.englishTitle}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-saffron-600" />
          </Link>
        )}
      </div>

      {/* Related Sankalps Grid */}
      <div className="space-y-4">
        <h3 className="text-xl font-extrabold text-navy-900">
          Continue Exploring Related Sankalps
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {related.map((item) => (
            <SankalpCard key={item.id} sankalp={item} compact />
          ))}
        </div>
      </div>
    </section>
  );
}
