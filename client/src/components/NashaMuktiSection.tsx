import { ArrowRight, Compass, HeartHandshake, Link2Off, Sunrise } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

interface NashaMuktiSectionProps {
  isLoggedIn: boolean;
  onJoinMovement: () => void;
}

const NASHA_MUKTI_STAGES = [
  {
    code: '01 — RECOGNISE',
    description: "Understand what's controlling you.",
    icon: Link2Off,
  },
  {
    code: '02 — SEEK SUPPORT',
    description: 'Take the first step. You are not alone.',
    icon: HeartHandshake,
  },
  {
    code: '03 — REBUILD',
    description: 'Build healthier habits and purpose.',
    icon: Sunrise,
  },
] as const;

export function NashaMuktiSection({
  isLoggedIn,
  onJoinMovement,
}: NashaMuktiSectionProps) {
  return (
    <section
      id="nasha-mukti"
      aria-labelledby="nasha-mukti-heading"
      className="relative overflow-hidden bg-abhyuday-card border-y border-abhyuday-rule/60 text-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(246, 168, 28, 0.16) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-22 relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <p className="inline-flex items-center gap-2 rounded-full bg-sun/25 border border-sun/40 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
              ABHYUDAYA 2027 • NASHA MUKTI MOVEMENT
            </p>

            <h2
              id="nasha-mukti-heading"
              className="font-head text-2xl sm:text-4xl lg:text-[2.7rem] font-extrabold tracking-[-0.025em] leading-[1.1] text-ink"
            >
              Break free from the habits{' '}
              <span className="font-script font-normal text-[1.12em] text-abhyuday-orange">
                controlling your mind
              </span>
            </h2>

            <p className="text-base sm:text-lg font-semibold text-abhyuday-soft leading-snug">
              Your life is bigger than your addiction.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-6">
            {NASHA_MUKTI_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <div key={stage.code} className="relative flex flex-col">
                  {idx < NASHA_MUKTI_STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:flex items-center justify-center absolute -right-4 top-1/2 -translate-y-1/2 z-20 text-abhyuday-orange"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  )}

                  <div className="relative flex-1 rounded-[18px] bg-abhyuday-paper border border-abhyuday-rule pt-8 pb-6 px-5 shadow-sm text-center md:text-left">
                    <div className="w-11 h-11 rounded-full bg-ink text-sun flex items-center justify-center shadow-md absolute -top-5 left-1/2 -translate-x-1/2">
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] text-rust">
                        {stage.code}
                      </h3>
                      <p className="text-sm text-abhyuday-soft leading-relaxed font-medium">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delayMs={180}>
          <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-sm sm:max-w-none mx-auto">
            <Link
              to="/sankalps/nasha-mukti"
              className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-full font-semibold text-sm sm:text-base text-white bg-ink shadow-[0_10px_20px_-8px_rgba(21,35,79,0.5)] hover:-translate-y-0.5 hover:bg-[#0d1633] transition inline-flex items-center justify-center gap-2.5"
            >
              <Compass className="w-4 h-4 text-sun shrink-0" />
              <span>Explore the Nasha Mukti Sankalp</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={onJoinMovement}
              className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-full font-semibold text-sm sm:text-base bg-white/80 text-ink border-[1.5px] border-ink hover:bg-ink hover:text-abhyuday-bg transition inline-flex items-center justify-center gap-2.5"
            >
              <span>
                {isLoggedIn ? 'View Movement Membership' : 'Join the Movement'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
