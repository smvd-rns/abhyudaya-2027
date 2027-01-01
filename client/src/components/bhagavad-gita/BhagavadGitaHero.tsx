import { ArrowRight, BookOpen, Compass, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TOTAL_GITA_CHAPTERS, TOTAL_GITA_VERSES } from '../../data/bhagavadGita';

interface BhagavadGitaHeroProps {
  embedded?: boolean;
  resumeChapterNumber: number;
  hasStarted: boolean;
}

export function BhagavadGitaHero({
  embedded = false,
  resumeChapterNumber,
  hasStarted,
}: BhagavadGitaHeroProps) {
  return (
    <section
      className={`relative overflow-hidden ${
        embedded
          ? 'rounded-3xl bg-abhyuday-card border border-abhyuday-rule/60 shadow-sm'
          : 'bg-abhyuday-bg border-b border-abhyuday-rule/50'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 86% 24%, rgba(246, 168, 28, 0.22) 0%, rgba(238, 122, 31, 0.08) 38%, transparent 66%)',
        }}
      />

      <div
        className={`max-w-5xl mx-auto px-5 sm:px-8 ${
          embedded ? 'py-10 sm:py-12' : 'py-12 sm:py-16'
        } relative z-10`}
      >
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sun/25 border border-sun/40 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
            <BookOpen className="w-3.5 h-3.5 text-abhyuday-orange" />
            <span>Guided by His Divine Grace A.C. Bhaktivedanta Swami Srila Prabhupada</span>
          </div>

          <h1 className="font-head text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.08] text-ink">
            Your Journey Through the{' '}
            <span className="font-script font-normal text-[1.12em] text-abhyuday-orange">
              Bhagavad Gita
            </span>
          </h1>

          <p className="text-sm sm:text-base text-abhyuday-soft leading-relaxed max-w-2xl font-medium">
            Discover the timeless wisdom of Lord Krishna, one chapter at a time. Study all 18 chapters structured sequentially with verse ranges, key themes, and authentic Vedabase references.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-abhyuday-card border border-abhyuday-rule text-ink">
              <Layers className="w-3.5 h-3.5 text-rust" />
              {TOTAL_GITA_CHAPTERS} Chapters • 3 Parts
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 border border-abhyuday-rule text-ink">
              <Compass className="w-3.5 h-3.5 text-abhyuday-orange" />
              {TOTAL_GITA_VERSES} Verses
            </span>
          </div>

          <div className="pt-2">
            <Link
              to={`/bhagavad-gita/chapter/${resumeChapterNumber}`}
              className="min-h-[48px] px-7 py-3 rounded-full bg-ink text-white font-semibold text-sm inline-flex items-center gap-2 shadow-[0_10px_20px_-8px_rgba(21,35,79,0.5)] hover:-translate-y-0.5 hover:bg-[#0d1633] transition"
            >
              <span>
                {hasStarted
                  ? `Continue Learning • Chapter ${resumeChapterNumber}`
                  : 'Start Learning • Chapter 1'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
