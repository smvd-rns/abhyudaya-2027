import type { ReactNode } from 'react';

export default function Section({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-[84px] py-[60px] sm:py-[88px] ${className}`}>
      {children}
    </section>
  );
}
