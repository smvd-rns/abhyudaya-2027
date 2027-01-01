import type { ReactNode } from 'react';

const base =
  'inline-flex items-center justify-center rounded-full border-[1.5px] font-body font-semibold tracking-[0.02em] leading-none whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:duration-75 cursor-pointer';
const variants = {
  solid:
    'border-transparent bg-ink text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(21,35,79,0.3),0_4px_8px_-4px_rgba(21,35,79,0.3)] sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(21,35,79,0.35),0_10px_20px_-8px_rgba(21,35,79,0.55),0_22px_36px_-18px_rgba(21,35,79,0.45)] hover:bg-[#0d1633] sm:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_4px_rgba(21,35,79,0.35),0_16px_28px_-8px_rgba(21,35,79,0.6),0_32px_48px_-20px_rgba(21,35,79,0.5)] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.3),0_4px_10px_-4px_rgba(21,35,79,0.5)]',
  light:
    'border-transparent bg-sun text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_1px_2px_rgba(120,70,0,0.25),0_10px_20px_-8px_rgba(246,168,28,0.7)] hover:bg-[#ffb934] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_4px_rgba(120,70,0,0.25),0_16px_28px_-8px_rgba(246,168,28,0.8)] active:shadow-[inset_0_2px_4px_rgba(120,70,0,0.25)]',
  line: 'border-ink bg-white/40 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(21,35,79,0.12)] sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(21,35,79,0.12),0_10px_20px_-12px_rgba(21,35,79,0.35)] backdrop-blur-sm hover:bg-ink hover:text-abhyuday-bg sm:hover:shadow-[0_16px_28px_-10px_rgba(21,35,79,0.5)] active:shadow-none',
};
const sizes = {
  sm: 'min-h-9 px-3.5 text-[0.8rem] sm:min-h-10 sm:px-5 sm:text-[0.88rem]',
  lg: 'min-h-11 px-4 text-[0.84rem] sm:min-h-[54px] sm:px-[30px] sm:text-base',
};

export default function LandingButton({
  href,
  onClick,
  children,
  variant = 'solid',
  size = 'lg',
}: {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}) {
  const cls = `${base} ${variants[variant]} ${sizes[size]}`;
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
      </button>
    );
  }
  return (
    <a
      href={href || '#'}
      {...(href && /^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cls}
    >
      {children}
    </a>
  );
}
