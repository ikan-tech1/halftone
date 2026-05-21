/**
 * `HalftoneWipe` — page-transition mask animation.
 *
 * A riso-dot mask animates across the viewport in 280ms, revealing the next
 * scene. Mask color is `--ht-ai` on light, `--ht-bruise` on dark.
 *
 * Reduced motion: 120ms cross-fade.
 */

import { type Variants, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useReducedMotion } from '../utils/useReducedMotion.ts';

const dotsBackground = 'radial-gradient(circle at 50% 50%, currentColor 18%, transparent 22%)';

export interface HalftoneWipeProps {
  /** Children render after the wipe; this component is the *mask*. */
  children?: ReactNode;
  /** Toggle to trigger the wipe. */
  show: boolean;
  className?: string;
}

const variants: Variants = {
  hidden: {
    clipPath: 'inset(0 100% 0 0)',
    opacity: 0,
  },
  visible: {
    clipPath: 'inset(0 0% 0 0)',
    opacity: 1,
    transition: { duration: 0.28, ease: [0.16, 1.04, 0.32, 1.02] },
  },
};

const reducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.12 },
  },
};

export function HalftoneWipe({ show, children, className }: HalftoneWipeProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate={show ? 'visible' : 'hidden'}
      variants={reduced ? reducedVariants : variants}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        color: 'var(--ht-ai)',
        backgroundImage: reduced ? undefined : dotsBackground,
        backgroundSize: reduced ? undefined : '12px 12px',
        zIndex: 'var(--ht-z-overlay)',
      }}
    >
      {children}
    </motion.div>
  );
}
