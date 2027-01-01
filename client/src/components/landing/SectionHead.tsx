import { Reveal, RevealText } from './Reveal';

export default function SectionHead({ title, sub, wide = false, old = false }: { title: string; sub?: string; wide?: boolean; old?: boolean }) {
  return (
    <div className={`mx-auto mb-12 text-center ${wide ? 'max-w-[900px]' : 'max-w-[640px]'}`}>
      <RevealText
        text={title}
        className={`${old ? 'font-old' : 'font-head'} text-[clamp(1.9rem,2.4vw+1rem,3rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-balance break-words`}
      />
      {sub && (
        <Reveal delay={0.25}>
          <p className="mt-3.5 text-[1.1rem] text-abhyuday-soft">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}
