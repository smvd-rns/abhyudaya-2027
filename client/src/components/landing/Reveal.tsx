import { motion, useReducedMotion } from 'motion/react';
import type { ElementType, ReactNode } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEW = { once: true, margin: '0px 0px -70px 0px' } as const;

type From = 'left' | 'right' | 'up' | 'none';
const OFFSET: Record<From, { x: number; y: number }> = {
  left: { x: -72, y: 0 },
  right: { x: 72, y: 0 },
  up: { x: 0, y: 28 },
  none: { x: 0, y: 0 },
};

export function Reveal({
  children,
  from = 'up',
  delay = 0,
  duration = 0.9,
  className,
}: {
  children: ReactNode;
  from?: From;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const o = OFFSET[from];
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, x: o.x, y: o.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={VIEW}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function RevealText({
  text,
  as = 'h2',
  className,
  delay = 0,
  step = 0.06,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  step?: number;
}) {
  const reduce = useReducedMotion();
  const Tag = as;
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={reduce ? false : 'hidden'}
          whileInView="show"
          viewport={VIEW}
          className="-my-[0.14em] mr-[0.26em] inline-block overflow-hidden py-[0.14em] align-top last:mr-0"
        >
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: '115%', rotate: 4 }, show: { y: 0, rotate: 0 } }}
            transition={{ duration: 0.85, delay: delay + i * step, ease: EASE }}
          >
            {w}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  );
}

export function DrawLine({ delay = 0, className }: { delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg aria-hidden="true" viewBox="0 0 220 18" preserveAspectRatio="none" className={className}>
      <motion.path
        d="M2 12C50 4 130 3 218 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={VIEW}
        transition={{ pathLength: { duration: 0.8, delay, ease: EASE }, opacity: { duration: 0.01, delay } }}
      />
    </svg>
  );
}
