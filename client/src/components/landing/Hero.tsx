import LandingButton from './Button';
import { DrawLine, Reveal, RevealText } from './Reveal';

const ico = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'size-[1.15em] shrink-0',
} as const;

function ArrowIcon() {
  return (
    <svg {...ico} className="ml-2 size-[1.1em]">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Hero({
  onRegisterClick,
  isLoggedIn,
  onDashboardClick,
}: {
  onRegisterClick: () => void;
  isLoggedIn?: boolean;
  onDashboardClick?: () => void;
}) {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-72px)] flex-col justify-center overflow-hidden bg-abhyuday-bg pb-3 pt-3 sm:block sm:min-h-0 sm:pb-2 sm:pt-6 lg:flex lg:min-h-[calc(100svh-72px)] lg:flex-col lg:justify-center lg:py-10">
      <div className="mx-auto grid w-full max-w-[1680px] grid-cols-[minmax(0,1fr)] items-center gap-8 px-4 sm:gap-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.96fr)] lg:gap-4 lg:px-[5vw]">
        <div className="min-w-0">
          <Reveal from="left" className="flex items-center gap-4 sm:gap-5">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full bg-sun/25 py-1.5 pl-2.5 pr-4 font-body text-[0.82rem] font-semibold text-ink sm:gap-2.5 sm:py-2 sm:pl-3 sm:pr-5 sm:text-[0.92rem]">
              <svg {...ico} className="size-5 text-abhyuday-orange">
                <circle cx="9" cy="8.5" r="3" />
                <path d="M3.5 19c0-3 2.4-5 5.5-5s5.5 2 5.5 5" />
                <circle cx="17" cy="9.5" r="2.4" />
                <path d="M16.5 14.2c2.6-.2 4.5 1.5 4.5 4" />
              </svg>
              Exclusively for Youth
            </p>
            <span
              aria-hidden="true"
              className="hidden h-px max-w-[190px] flex-1 bg-gradient-to-r from-abhyuday-orange/50 to-transparent sm:block"
            />
          </Reveal>

          <h1 className="mt-3.5 font-body text-[clamp(2.3rem,4.1vw,4.8rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-ink sm:mt-7">
            <span className="block">
              <RevealText as="span" delay={0.15} text="From teaser to" />
            </span>
            <span className="block">
              <RevealText as="span" delay={0.3} text="event day," />{' '}
              <span className="relative inline-block whitespace-nowrap align-baseline">
                <Reveal delay={0.7} className="inline-block">
                  <span className="font-script text-[1.14em] font-normal leading-none tracking-normal text-abhyuday-orange">
                    and after
                  </span>
                </Reveal>
                <DrawLine delay={1.6} className="absolute -bottom-[0.1em] left-[2%] h-[0.2em] w-[98%] text-abhyuday-orange" />
              </span>
            </span>
          </h1>

          <Reveal delay={0.55}>
            <p className="mt-4 font-body text-[1.275rem] font-semibold leading-snug text-ink sm:mt-9 sm:text-[1.4rem] sm:leading-[1.6]">
              <strong className="font-extrabold not-italic">Abhyudaya</strong>{' '}
              <span className="text-abhyuday-soft">&middot;</span> Naye Kal Ka Yuva Sankalp
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-3.5">
              <span className="relative">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 30 30"
                  fill="none"
                  stroke="#f28a1d"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className="hidden sm:block absolute -left-5 -top-4 size-7"
                >
                  <path d="M3 18 9 16M10 8 14 12M20 3 19 9" />
                </svg>
                {isLoggedIn && onDashboardClick ? (
                  <LandingButton onClick={onDashboardClick}>
                    Open My Dashboard
                    <ArrowIcon />
                  </LandingButton>
                ) : (
                  <LandingButton onClick={onRegisterClick}>
                    Register now
                    <ArrowIcon />
                  </LandingButton>
                )}
              </span>
              <LandingButton href="#sankalps" variant="line">
                <svg {...ico} className="mr-2 size-[1.15em]">
                  <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                  <circle cx="12" cy="12" r="2.8" />
                </svg>
                See the sankalps
              </LandingButton>
            </div>
          </Reveal>
        </div>

        <Reveal from="right" delay={0.2} className="relative mx-auto flex w-full max-w-[640px] flex-col items-center lg:max-w-none">
          <img
            src="/hero/art.webp"
            alt="Three young people in profile looking ahead, with Mumbai landmarks, a walking sage and sunrise woven into their silhouettes, birds in the sky, and the Abhyudaya logo"
            width={1422}
            height={1106}
            className="block h-auto w-full"
          />
          <p className="-mt-1 flex flex-wrap items-center justify-center gap-2.5 text-center font-body text-[clamp(0.95rem,1.1vw,1.25rem)] font-medium text-ink sm:gap-3">
            <span aria-hidden="true" className="hidden h-px w-8 bg-ink min-[380px]:block sm:w-[4.5vw]" />
            Naye Kal Ka Yuva Sankalp
            <span aria-hidden="true" className="hidden h-px w-8 bg-ink min-[380px]:block sm:w-[4.5vw]" />
          </p>
          <p className="mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-md bg-rust px-3.5 py-2 text-center text-[0.72rem] font-bold uppercase tracking-[0.05em] text-white sm:gap-2.5 sm:px-5 sm:text-[clamp(0.78rem,0.95vw,0.95rem)] sm:tracking-[0.06em]">
            <svg {...ico} className="size-4 shrink-0">
              <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
            </svg>
            <span>Saturday, 6 February 2027</span>
            <span className="hidden min-[400px]:inline">|</span>
            <span>3 PM onwards</span>
          </p>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[clamp(0.82rem,0.95vw,1rem)] font-semibold text-ink">
            <svg {...ico} className="size-4 shrink-0">
              <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
              <circle cx="12" cy="10" r="2.4" />
            </svg>
            <span>CIDCO Ground, Kharghar, Navi Mumbai</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
