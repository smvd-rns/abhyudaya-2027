import type { ReactNode } from 'react';

export function Card({ children, center = false, id }: { children: ReactNode; center?: boolean; id?: string }) {
  return (
    <article
      id={id}
      className={`flex flex-col gap-2 rounded-[18px] bg-abhyuday-card p-[26px] ${center ? 'min-h-[240px] items-center justify-center text-center' : 'min-h-[220px] justify-end'}`}
    >
      {children}
    </article>
  );
}

export const CardTitle = ({ children }: { children: ReactNode }) => (
  <h3 className="font-head text-[1.15rem] font-extrabold leading-[1.1] tracking-[-0.01em] text-balance">{children}</h3>
);

export const CardText = ({ children }: { children: ReactNode }) => (
  <p className="text-[0.97rem] text-abhyuday-soft">{children}</p>
);

export const cardGrid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4';
