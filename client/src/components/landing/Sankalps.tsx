import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Arrow from './Arrow';
import Container from './Container';
import Section from './Section';
import { Reveal } from './Reveal';
import SankalpScene from './SankalpScenes';
import SectionHead from './SectionHead';
import { sankalps } from './data';

const ITEMS = sankalps;
const N = ITEMS.length;

const SLOTS = [
  { x: 0, y: 0, s: 1, ry: 0 },
  { x: 1.03, y: -16, s: 0.92, ry: 35 },
  { x: 2.0, y: -18, s: 0.8, ry: 38 },
  { x: 2.75, y: -19, s: 0.7, ry: 40 },
];
const SPRING = { type: 'spring', stiffness: 140, damping: 22, mass: 0.9 } as const;
const FADE = { duration: 0.55, ease: 'easeOut' } as const;
const INSTANT = { duration: 0 };

function target(o: number, jumped: boolean) {
  const a = Math.min(Math.abs(o), 3);
  const side = o < 0 ? -1 : 1;
  const sl = SLOTS[a];
  return {
    animate: { x: `${side * sl.x * 100}%`, y: `${sl.y}%`, scale: sl.s, rotateY: -side * sl.ry, opacity: a <= 2 ? 1 : 0 },
    transition: jumped
      ? { x: INSTANT, y: INSTANT, scale: INSTANT, rotateY: INSTANT, opacity: FADE }
      : { x: SPRING, y: SPRING, scale: SPRING, rotateY: SPRING, opacity: FADE },
  };
}

export default function Sankalps({ onTakeSankalp }: { onTakeSankalp: () => void }) {
  const [active, setActive] = useState(0);
  const paused = useRef(false);
  const dragged = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  const prev = useRef<number[] | null>(null);
  const go = (d: number) => setActive((a) => (a + d + N) % N);
  const offset = (i: number) => {
    let o = (i - active) % N;
    if (o > N / 2) o -= N;
    if (o < -N / 2) o += N;
    return o;
  };

  useEffect(() => {
    prev.current = ITEMS.map((_, i) => offset(i));
  });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) {
      setActive(0);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (!paused.current && !document.hidden) setActive((a) => (a + 1) % N);
    }, 3800);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <Section id="sankalps">
      <Container>
        <SectionHead wide title="The nine sankalps" sub="Pick one. Keep it for 30 days." />
        <div className="-mt-6 mb-4 flex justify-center">
          <button
            type="button"
            onClick={onTakeSankalp}
            className="inline-flex min-h-[54px] cursor-pointer items-center rounded-full bg-ink px-8 font-body text-base font-semibold tracking-[0.02em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(21,35,79,0.35),0_10px_20px_-8px_rgba(21,35,79,0.55),0_22px_36px_-18px_rgba(21,35,79,0.45)] transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-[#0d1633] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Take a sankalp
          </button>
        </div>
      </Container>
      <Reveal delay={0.1} duration={1.1}>
        <div
          ref={wrap}
          className="-mb-4 overflow-hidden pb-9 [--w:clamp(225px,62vw,270px)] sm:[--w:clamp(180px,18.5vw,280px)]"
        >
          <motion.div
            role="list"
            tabIndex={0}
            aria-label="The nine sankalps, use arrow keys"
            style={{ height: 'calc(var(--w) * 1.72)' }}
            className="relative cursor-grab touch-pan-y select-none active:cursor-grabbing"
            onPanStart={() => {
              dragged.current = true;
            }}
            onPanEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 40 || Math.abs(info.velocity.x) > 400) {
                go(info.offset.x < 0 ? 1 : -1);
              }
              setTimeout(() => {
                dragged.current = false;
              }, 0);
            }}
            onHoverStart={() => {
              paused.current = true;
            }}
            onHoverEnd={() => {
              paused.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') go(1);
              if (e.key === 'ArrowLeft') go(-1);
            }}
          >
            {ITEMS.map((s, i) => {
              const o = offset(i);
              const { animate, transition } = target(o, prev.current ? Math.abs(o - prev.current[i]) > 1 : false);
              return (
                <motion.figure
                  key={s.n}
                  role="listitem"
                  initial={false}
                  animate={animate}
                  transition={transition}
                  style={{
                    zIndex: 10 - Math.abs(o),
                    transformPerspective: 1400,
                    left: 'calc(50% - var(--w) / 2)',
                    top: 'calc(var(--w) * 0.3)',
                    aspectRatio: '1 / 1.36',
                    pointerEvents: Math.abs(o) > 2 ? 'none' : 'auto',
                  }}
                  onTap={() => {
                    if (!dragged.current && o !== 0) setActive(i);
                  }}
                  className="absolute m-0 w-[var(--w)] overflow-hidden rounded-[18px] bg-abhyuday-card text-ink shadow-[0_22px_34px_-18px_rgba(21,35,79,0.45)] ring-1 ring-ink/10"
                >
                  <SankalpScene n={s.n} />
                  <div
                    className="absolute inset-[calc(var(--w)*0.04)] rounded-[calc(var(--w)*0.07)] ring-1 ring-ink/10"
                    aria-hidden="true"
                  />
                  <span className="absolute left-[calc(var(--w)*0.1)] top-[calc(var(--w)*0.09)] font-head text-[calc(var(--w)*0.1)] font-extrabold leading-none">
                    {s.n}
                  </span>
                  <span
                    style={{
                      width: 'calc(var(--w) * 0.24)',
                      height: 'calc(var(--w) * 0.24)',
                      top: 'calc(var(--w) * 0.08)',
                      right: 'calc(var(--w) * 0.09)',
                    }}
                    className="absolute grid place-items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[56%_44%_52%_48%/46%_54%_46%_54%] bg-gradient-to-br from-[#fdd25e] to-[#f9a04d] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_18px_26px_-12px_rgba(21,35,79,0.4)]"
                    />
                    <img
                      src={`/sankalps/icon-${s.n}.png`}
                      alt=""
                      width={148}
                      height={148}
                      draggable={false}
                      style={{ width: 'calc(var(--w) * 0.22)', height: 'calc(var(--w) * 0.22)' }}
                      className="pointer-events-none relative max-w-none brightness-0 invert"
                    />
                  </span>
                  <div className="absolute inset-x-[calc(var(--w)*0.1)] bottom-[calc(var(--w)*0.11)]">
                    <h3
                      style={{ fontSize: 'calc(var(--w) * 0.098)' }}
                      className="font-head font-extrabold leading-[1.1] tracking-[-0.01em]"
                    >
                      {s.en.replace(' &', '\u00a0&')}
                    </h3>
                    <p className="mt-[calc(var(--w)*0.03)] text-[calc(var(--w)*0.068+2px)] font-bold leading-tight">
                      {s.hi}
                    </p>
                    <p className="mt-[calc(var(--w)*0.05)] border-t border-ink/15 pt-[calc(var(--w)*0.04)] text-[calc(var(--w)*0.06)] leading-snug text-abhyuday-soft">
                      {s.line}
                    </p>
                  </div>
                </motion.figure>
              );
            })}
          </motion.div>
          <div className="mt-5 flex justify-center gap-3">
            {([['Previous', -1], ['Next', 1]] as const).map(([label, d]) => (
              <button
                key={label}
                type="button"
                onClick={() => go(d)}
                aria-label={label}
                className="grid size-12 cursor-pointer place-items-center rounded-full border-0 bg-abhyuday-card text-xl leading-none text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(21,35,79,0.15),0_10px_20px_-10px_rgba(21,35,79,0.4)] transition-[background-color,color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-white hover:shadow-[0_16px_26px_-10px_rgba(21,35,79,0.55)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <Arrow dir={d} className="size-6" />
              </button>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
