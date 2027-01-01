import { Reveal } from './Reveal';
import SectionHead from './SectionHead';
import Section from './Section';
import { events } from './data';

const LOOK = [
  { tint: '#1b3a8a', pos: '50% 62%' },
  { tint: '#4a2284', pos: '55% 40%' },
  { tint: '#6a2470', pos: '50% 50%' },
  { tint: '#8f1f2c', pos: '58% 40%' },
  { tint: '#a4521a', pos: '40% 40%' },
  { tint: '#8a5a14', pos: '48% 50%' },
  { tint: '#7a3f1a', pos: '55% 55%' },
  { tint: '#9c2a1a', pos: '50% 45%' },
];

export default function Events() {
  return (
    <Section id="events" className="scroll-mt-16">
      <div className="mx-auto w-full max-w-[1680px] px-5 sm:px-8 lg:px-[5vw]">
        <SectionHead wide title="Events" sub="What is waiting for you on 6 February 2027." />
        <ul className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 min-[520px]:gap-5 lg:grid-cols-4 lg:gap-6">
          {events.map((e, i) => {
            const { tint, pos } = LOOK[i % LOOK.length];
            return (
              <li key={e.title}>
                <Reveal delay={(i % 4) * 0.07} className="h-full">
                  <article
                    style={{
                      backgroundColor: tint,
                      boxShadow: `0 2px 4px rgba(21,35,79,0.08), 0 26px 36px -22px ${tint}`,
                    }}
                    className="group relative isolate aspect-[4/5] overflow-hidden rounded-[20px] transition-transform duration-500 ease-out hover:-translate-y-1.5 min-[520px]:aspect-[3/2.3] min-[520px]:rounded-[28px]"
                  >
                    <img
                      src={e.img}
                      alt={e.title}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: pos }}
                      className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%]"
                      style={{
                        background: `linear-gradient(to top, ${tint}f2 18%, ${tint}8c 58%, transparent 100%)`,
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 pb-4 min-[520px]:p-5 min-[520px]:pb-6">
                      <h3 className="font-body text-[1.105rem] font-extrabold leading-tight text-white text-balance [text-shadow:0_1px_8px_rgba(0,0,0,0.35)] min-[520px]:text-[1.3rem]">
                        {e.title}
                      </h3>
                      <p className="mt-1 text-[0.7rem] font-medium text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.35)] min-[520px]:text-[0.82rem]">
                        {'note' in e && e.note ? e.note : e.tag} <span aria-hidden="true">&bull;</span> 6 Feb 2027
                      </p>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
