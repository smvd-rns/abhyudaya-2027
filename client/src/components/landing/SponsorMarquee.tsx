import { useEffect, useRef } from 'react';

type Logo = { name: string; logo?: string };

const SPEED = 42;

export default function SponsorMarquee({ items }: { items: Logo[] }) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const state = useRef({ x: 0, drag: false, hover: false, startX: 0, startOff: 0, vel: 0, lastX: 0, lastT: 0 });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const s = state.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let prev = performance.now();
    const loop = () => el.scrollWidth / 2 || 1;

    const frame = (now: number) => {
      const dt = Math.min(now - prev, 50) / 1000;
      prev = now;
      if (!s.drag) {
        if (Math.abs(s.vel) > 1) {
          s.x += s.vel * dt;
          s.vel *= Math.pow(0.04, dt);
        } else if (!reduce && !s.hover) {
          s.x -= SPEED * dt;
        }
      }
      const w = loop();
      s.x = ((s.x % w) - w) % w;
      el.style.transform = `translate3d(${s.x}px,0,0)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const down = (e: React.PointerEvent) => {
    const s = state.current;
    s.drag = true;
    s.startX = e.clientX;
    s.startOff = s.x;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.vel = 0;
    box.current?.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.drag) return;
    s.x = s.startOff + (e.clientX - s.startX);
    const t = performance.now();
    const dt = (t - s.lastT) / 1000;
    if (dt > 0) s.vel = (e.clientX - s.lastX) / dt;
    s.lastX = e.clientX;
    s.lastT = t;
  };
  const up = (e: React.PointerEvent) => {
    const s = state.current;
    s.drag = false;
    if (performance.now() - s.lastT > 80) s.vel = 0;
    s.vel = Math.max(-1800, Math.min(1800, s.vel));
    if (box.current?.hasPointerCapture(e.pointerId)) box.current.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={box}
      aria-label="Sponsors"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerEnter={() => (state.current.hover = true)}
      onPointerLeave={() => (state.current.hover = false)}
      className="cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
      style={{
        WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)',
        maskImage: 'linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)',
      }}
    >
      <ul ref={track} className="flex w-max items-center gap-x-10 pr-10 sm:gap-x-20 sm:pr-20 will-change-transform">
        {[...items, ...items].map((s, i) => (
          <li
            key={`${s.name}-${i}`}
            aria-hidden={i >= items.length ? true : undefined}
            className="flex h-20 sm:h-28 shrink-0 items-center justify-center"
          >
            {s.logo ? (
              <img
                src={s.logo}
                alt={s.name}
                loading="eager"
                draggable={false}
                className="pointer-events-none h-auto max-h-16 sm:max-h-24 w-auto max-w-[130px] sm:max-w-[180px] object-contain"
              />
            ) : (
              <span className="font-old text-[1.2rem] font-extrabold text-ink">{s.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
