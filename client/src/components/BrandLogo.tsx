export function BrandLogo({
  size = 'md',
  light = false,
  showText = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  showText?: boolean;
}) {
  const widthCls =
    size === 'sm' ? 'w-[88px]' : size === 'lg' ? 'w-[140px]' : 'w-[104px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/logo-clean.webp"
        alt="Abhyudaya"
        width={1511}
        height={843}
        className={`block h-auto ${widthCls}`}
      />
      {showText && (
        <div className="hidden sm:flex flex-col leading-tight">
          <span
            className={`text-[11px] font-bold tracking-wider uppercase ${
              light ? 'text-sun' : 'text-rust'
            }`}
          >
            Naye Kal Ka Yuva Sankalp
          </span>
          <span
            className={`text-[10px] font-semibold ${
              light ? 'text-white/75' : 'text-abhyuday-soft'
            }`}
          >
            ISKCON Navi Mumbai • IIYC
          </span>
        </div>
      )}
    </div>
  );
}
