import Container from './Container';
import { Reveal } from './Reveal';
import Section from './Section';

export default function About() {
  return (
    <Section id="about">
      <Container>
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <Reveal from="left" className="mx-auto w-full max-w-[420px]">
            <div className="relative">
              <img
                src="/about/iskcon-iiyc.png"
                alt="ISKCON IIYC"
                width={252}
                height={264}
                loading="lazy"
                decoding="async"
                className="absolute left-0 top-0 h-auto w-[clamp(44px,13%,64px)]"
              />
              <img
                src="/logo-clean.webp"
                alt="Abhyudaya"
                width={1511}
                height={843}
                loading="lazy"
                decoding="async"
                className="absolute right-0 top-0 h-auto w-[clamp(96px,32%,140px)]"
              />
              <img
                src="/register-banner.webp"
                alt="Three young people in profile looking ahead, with Mumbai landmarks, a walking sage and sunrise woven into their silhouettes"
                width={770}
                height={622}
                loading="lazy"
                decoding="async"
                className="mx-auto block h-auto w-[92%] pt-[8%]"
                style={{
                  WebkitMaskImage: 'linear-gradient(to bottom,#000 78%,transparent)',
                  maskImage: 'linear-gradient(to bottom,#000 78%,transparent)',
                }}
              />
            </div>
            <p className="-mt-3 text-center font-poster text-[clamp(2.6rem,9vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-ink">
              This one&rsquo;s
              <br />
              <span className="bg-gradient-to-r from-abhyuday-orange via-[#8d3f8f] to-[#2f5db3] bg-clip-text text-transparent">
                ours.
              </span>
            </p>
            <p className="mt-3 text-center font-body text-[1.35rem] font-bold text-ink/85">सिर्फ़ युवाओं के लिए</p>
            <p className="mt-6 rounded-xl bg-rust px-5 py-3.5 text-center font-poster text-[0.9rem] font-bold uppercase tracking-[0.04em] text-white sm:text-[1rem]">
              6 Feb 2027 <span aria-hidden="true" className="mx-2 opacity-70">|</span> CIDCO Ground, Kharghar
            </p>
          </Reveal>

          <div className="flex flex-col justify-center gap-8">
            <div>
              <Reveal from="right">
                <h2 className="font-head text-[clamp(2rem,3vw+0.8rem,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.025em] text-ink text-balance">
                  About Abhyudaya
                </h2>
              </Reveal>
            </div>

            <Reveal from="right" delay={0.25} className="space-y-4 text-[1.05rem] font-semibold leading-[1.75] text-ink">
              <p>
                <strong className="font-semibold text-ink">Abhyudaya is a youth festival by ISKCON Navi Mumbai and IIYC</strong>, built around one idea: young people do not need a lecture, they need one small promise worth keeping.
              </p>
              <p>
                On Saturday, 6 February 2027, from 3 PM at CIDCO Ground, Kharghar, artists, speakers and sports icons share one stage for an evening made exclusively for youth. Every guest leaves with a sankalp, one of nine simple commitments from saving water to buying local, and a 30-day challenge to keep it going with the IIYC youth community.
              </p>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
