export default function SankalpScene({ n }: { n: string }) {
  return (
    <>
      <img
        src={`/sankalps/bg-${n}.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-top"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, transparent 30%, rgba(248, 233, 212, 0.8) 54%, #f8e9d4 68%)',
        }}
      />
    </>
  );
}
