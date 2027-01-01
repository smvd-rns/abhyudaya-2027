import { ArrowDown, ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SankalpData } from '../../data/sankalps';
import { SankalpIcon } from './SankalpIcon';

interface SankalpHeroProps {
  sankalp: SankalpData;
  onTakeSankalpClick: () => void;
  embedded?: boolean;
}

export function SankalpHero({
  sankalp,
  onTakeSankalpClick,
  embedded = false,
}: SankalpHeroProps) {
  return (
    <section
      className={`relative overflow-hidden ${
        embedded
          ? 'rounded-3xl bg-abhyuday-card border border-abhyuday-rule/60 shadow-sm'
          : 'bg-abhyuday-bg border-b border-abhyuday-rule/50'
      }`}
    >
      {/* Subtle chapter aura */}
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${sankalp.accentFrom}, transparent 70%)`,
        }}
      />

      <div
        className={`max-w-5xl mx-auto relative z-10 space-y-6 animate-fade-up ${
          embedded ? 'p-6 sm:p-10' : 'px-4 sm:px-6 py-12 sm:py-16'
        }`}
      >
        <Link
          to={embedded ? '/sankalps' : '/#nine-sankalps'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-abhyuday-soft hover:text-ink transition"
        >
          <ArrowLeft className="w-4 h-4" /> All Nine Sankalps
        </Link>

        <div className="grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sun/25 border border-sun/40 text-xs font-bold tracking-widest uppercase text-ink">
              <Sparkles className="w-3.5 h-3.5 text-abhyuday-orange" />
              Sankalp Chapter {sankalp.number} of 09
            </div>

            <div>
              <h1 className="font-head text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-tight text-ink">
                {sankalp.englishTitle}
              </h1>
              <p className="font-devanagari text-lg sm:text-xl font-bold text-rust mt-1">
                {sankalp.hindiTitle}
              </p>
            </div>

            <p className="text-base sm:text-lg text-abhyuday-soft leading-relaxed max-w-2xl font-medium">
              &ldquo;{sankalp.heroMessage}&rdquo;
            </p>

            <div className="rounded-2xl bg-abhyuday-card border border-abhyuday-rule px-4 py-3 text-xs sm:text-sm text-ink max-w-xl">
              <span className="font-extrabold text-rust uppercase tracking-wider mr-2">
                The Commitment:
              </span>
              {sankalp.commitment}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onTakeSankalpClick}
                className="px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base text-white bg-ink shadow-[0_10px_20px_-8px_rgba(21,35,79,0.5)] hover:-translate-y-0.5 hover:bg-[#0d1633] transition inline-flex items-center gap-2"
              >
                Take This Sankalp
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Chapter Visual Emblem */}
          <div className="md:col-span-4 flex justify-center">
            <div
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-[36px] flex flex-col items-center justify-center shadow-xl border border-white/40 relative"
              style={{
                background: `linear-gradient(145deg, ${sankalp.accentFrom}, ${sankalp.accentTo})`,
              }}
            >
              <span className="absolute top-3 right-4 text-3xl font-black text-white/30">
                {sankalp.number}
              </span>
              <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3">
                <SankalpIcon iconKey={sankalp.icon} className="w-10 h-10 text-white" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-white px-3 text-center">
                {sankalp.englishTitle}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
