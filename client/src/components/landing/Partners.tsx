import Container from './Container';
import { Reveal } from './Reveal';

const partners = [
  { name: 'ISKCON Navi Mumbai', src: '/presentdBy/iskcon-navi-mumbai.png', w: 1178, h: 1118 },
  { name: 'IIYC', src: '/presentdBy/iskcon-iiyc.png', w: 1173, h: 1153 },
  { name: 'ISKCON 60th Anniversary', src: '/presentdBy/iskcon-60.png', w: 912, h: 989 },
];

export default function Partners() {
  return (
    <section id="presented-by" aria-label="Presented by" className="pb-2 pt-7 text-center">
      <Container>
        <Reveal>
          <p className="text-[0.9rem] text-abhyuday-soft">Presented by</p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-4 sm:gap-x-10">
            {partners.map((p) => (
              <li key={p.name} className="flex">
                <img
                  src={p.src}
                  alt={p.name}
                  width={p.w}
                  height={p.h}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-14 w-auto select-none object-contain min-[420px]:h-16 sm:h-24"
                />
              </li>
            ))}
          </ul>
          <small className="mt-[18px] block text-abhyuday-soft">
            Founder-Acharya: His Divine Grace A. C. Bhaktivedanta Swami Srila Prabhupada
          </small>
        </Reveal>
      </Container>
    </section>
  );
}
