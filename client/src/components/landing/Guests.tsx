import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Arrow from './Arrow';
import Container from './Container';
import { Reveal } from './Reveal';
import Section from './Section';
import SectionHead from './SectionHead';
import { guests, type Guest } from './data';

const N = guests.length;
const initials = (g: Guest) =>
  g.name
    .split(' ')
    .filter((w) => !/^(HH|HG)$/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

const ORDER: Record<number, string> = {
  '-3': 'lg:order-[-3]',
  '-2': 'lg:order-[-2]',
  '-1': 'lg:order-[-1]',
  1: 'lg:order-1',
  2: 'lg:order-2',
  3: 'lg:order-3',
};

const TITLE: Record<string, string> = { HH: 'His Holiness', HG: 'His Grace' };

function Face({ g, size, className = '' }: { g: Guest; size: number; className?: string }) {
  return g.img ? (
    <img
      src={g.img.src}
      alt=""
      width={g.img.w}
      height={g.img.h}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover object-top ${className}`}
    />
  ) : (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      className={`grid place-items-center rounded-full bg-ink/10 font-body font-bold text-ink/45 ${className}`}
    >
      {initials(g)}
    </span>
  );
}

export default function Guests() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const paused = useRef(false);
  const at = (i: number) => guests[((i % N) + N) % N];
  const g = at(active);
  const go = (d: number) => setActive((a) => (a + d + N) % N);
  const dur = reduce ? 0 : 0.45;

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      if (!paused.current && !document.hidden) {
        setActive((a) => (a + 1) % N);
      }
    }, 4000);
    return () => clearInterval(id);
  }, [reduce]);

  const around = [-3, -2, -1, 1, 2, 3].map((d) => ({
    d,
    g: at(active + d),
    i: (((active + d) % N) + N) % N,
  }));
  const credits = guests.filter((x) => x.img?.credit);

  return (
    <Section id="guests" className="overflow-hidden">
      <Container>
        <SectionHead old title="Dignitaries" sub="The people joining Abhyudaya on 6 February 2027." />
        <Reveal>
          <div
            className="relative"
            aria-roledescription="carousel"
            aria-label="Guests"
            onMouseEnter={() => { paused.current = true; }}
            onMouseLeave={() => { paused.current = false; }}
            onFocus={() => { paused.current = true; }}
            onBlur={() => { paused.current = false; }}
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={g.slug + '-word'}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: dur * 0.7 }}
                style={{
                  fontSize: g.name.length > 22 ? 'clamp(1.9rem, 5.2vw, 4.6rem)' : 'clamp(2.4rem, 7.2vw, 6.4rem)',
                  top: '9%',
                }}
                className="pointer-events-none absolute inset-x-0 mx-auto max-w-[min(94%,76rem)] select-none text-balance text-center font-body font-extrabold uppercase leading-[1.02] tracking-[-0.02em] text-ink/[0.07]"
              >
                {g.name}
              </motion.p>
            </AnimatePresence>

            <div className="relative z-10 flex items-end justify-center" style={{ height: 'clamp(300px, 44vw, 470px)' }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={g.slug}
                  initial={{ opacity: 0, y: reduce ? 0 : 18, scale: reduce ? 1 : 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                  transition={{ duration: dur, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full items-end justify-center"
                  style={{
                    maskImage: 'linear-gradient(to bottom, #000 62%, transparent 98%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, #000 62%, transparent 98%)',
                  }}
                >
                  {g.img ? (
                    <img
                      src={g.img.src}
                      alt={`${g.honorific} ${g.name}`}
                      width={g.img.w}
                      height={g.img.h}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{
                        maskImage: 'linear-gradient(to right, transparent 0%, #000 16%, #000 84%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 16%, #000 84%, transparent 100%)',
                      }}
                      className="h-full w-auto max-w-[92vw] object-contain object-bottom"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="mb-10 grid aspect-square h-[78%] place-items-center rounded-full bg-ink/[0.07] font-body text-[clamp(3rem,9vw,6rem)] font-extrabold text-ink/25"
                    >
                      {initials(g)}
                    </span>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative z-20 -mt-16 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-6 sm:-mt-24 sm:gap-x-5 lg:flex-nowrap lg:gap-x-8">
              <div className="order-first w-full max-w-[440px] rounded-2xl bg-white p-4 shadow-[0_2px_4px_rgba(21,35,79,0.06),0_18px_40px_-12px_rgba(21,35,79,0.28)] lg:order-none lg:w-[440px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={g.slug + '-card'}
                    initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: dur * 0.7 }}
                    className="flex items-center gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-[0.85rem] font-semibold text-rust">{TITLE[g.honorific] ?? g.honorific}</p>
                      <h3 className="font-body text-[1.05rem] font-extrabold leading-tight text-ink">{g.name}</h3>
                      <p className="mt-1 text-[0.85rem] text-abhyuday-soft">Guest at Abhyudaya 2027</p>
                      {g.bio && <p className="mt-2.5 line-clamp-4 text-[0.85rem] leading-relaxed text-ink/80">{g.bio}</p>}
                    </div>
                  </motion.div>
                </AnimatePresence>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-[0.85rem] font-semibold text-abhyuday-soft" aria-live="polite">
                    {active + 1} of {N}
                  </p>
                  <div className="flex gap-2">
                    {([['Previous guest', -1], ['Next guest', 1]] as const).map(([label, d]) => (
                      <button
                        key={label}
                        type="button"
                        aria-label={label}
                        onClick={() => go(d)}
                        className="grid size-10 cursor-pointer place-items-center rounded-full bg-ink text-lg leading-none text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_16px_-8px_rgba(21,35,79,0.6)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-[#0d1633] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        <Arrow dir={d} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative order-2 h-[124px] w-full sm:hidden" role="group" aria-label="Choose a guest">
                {guests.map((o, i) => {
                  const half = Math.floor(N / 2);
                  const off = ((((i - active + half) % N) + N) % N) - half;
                  const near = Math.abs(off) <= 1;
                  const x = Math.max(-2, Math.min(2, off)) * 96;
                  return (
                    <motion.button
                      key={o.slug}
                      type="button"
                      tabIndex={off === 0 || !near ? -1 : 0}
                      aria-hidden={!near}
                      aria-current={off === 0}
                      aria-label={`Show ${o.honorific} ${o.name}`}
                      onClick={() => setActive(i)}
                      initial={false}
                      animate={{ x, scale: off === 0 ? 1 : 0.57, opacity: near ? 1 : 0 }}
                      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 230, damping: 28, mass: 0.9 }}
                      style={{
                        left: '50%',
                        marginLeft: -56,
                        top: 6,
                        zIndex: off === 0 ? 2 : 1,
                        pointerEvents: near && off !== 0 ? 'auto' : 'none',
                      }}
                      className="absolute size-28 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                    >
                      <span className="block overflow-hidden rounded-full ring-[3px] ring-white shadow-[0_14px_28px_-10px_rgba(21,35,79,0.5)]">
                        <Face g={o} size={112} className="grayscale" />
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {around.map(({ d, g: o, i }) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show ${o.honorific} ${o.name}`}
                  className={`group hidden cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:block ${ORDER[d]}`}
                >
                  <span className="block overflow-hidden rounded-full ring-2 ring-white shadow-[0_10px_22px_-10px_rgba(21,35,79,0.45)] transition-transform duration-300 group-hover:-translate-y-1">
                    <Face
                      g={o}
                      size={Math.abs(d) === 1 ? 84 : Math.abs(d) === 2 ? 68 : 54}
                      className="grayscale transition-[filter] duration-300 group-hover:grayscale-0"
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Reveal>
        {credits.length > 0 && (
          <p className="mt-10 text-center text-[0.78rem] leading-relaxed text-abhyuday-soft/80">
            Photos: {credits.map((x) => `${x.name.replace(/ Maharaj$/, '')}, ${x.img!.credit}`).join('; ')}.
          </p>
        )}
      </Container>
    </Section>
  );
}
