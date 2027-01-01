import Container from './Container';
import { Reveal, RevealText } from './Reveal';
import SectionHead from './SectionHead';

export default function Prabhupada() {
  return (
    <section id="inspiration" className="scroll-mt-16 py-[60px] lg:py-24">
      <Container>
        <SectionHead title="Inspiration" />
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <Reveal from="left" className="relative mx-auto w-full max-w-[480px]">
            <img
              src="/prabhupada.webp"
              alt="A.C. Bhaktivedanta Swami Srila Prabhupada reading with a smile"
              width={584}
              height={701}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
              style={{
                maskImage: 'linear-gradient(to right,transparent 0%,#000 28%),linear-gradient(to bottom,#000 58%,transparent 96%)',
                WebkitMaskImage: 'linear-gradient(to right,transparent 0%,#000 28%),linear-gradient(to bottom,#000 58%,transparent 96%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
            />
          </Reveal>
          <div>
            <Reveal from="right">
              <p className="font-head text-[1.1rem] font-extrabold text-abhyuday-orange">His Divine Grace</p>
            </Reveal>
            <RevealText
              delay={0.1}
              text="A. C. Bhaktivedanta Swami Srila Prabhupada"
              className="mt-2 font-head text-[clamp(1.7rem,7.2vw,2.6rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-ink text-balance lg:text-[clamp(2rem,2.6vw+1rem,3.4rem)]"
            />
            <Reveal from="right" delay={0.35}>
              <p className="mt-2 font-semibold text-abhyuday-soft">Founder-Acharya, ISKCON</p>
              <div className="mt-6 space-y-4 text-[1.05rem] font-semibold leading-[1.75] text-ink">
                <p>At age of 69, with a few books and very little money, he crossed the ocean alone. In a New York park he sat under a tree and began to chant, and young people stopped to listen.</p>
                <p>He gave them no lecture to memorise, only a reason to try. Abhyudaya carries that spirit: one small, sincere step at a time.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
