/**
 * `PosterPeel` — the signature Now-Playing reveal motion.
 *
 * "When the mini-player expands into Now Playing, the card unfolds like a
 *  folded gig poster — a 3D rotation along the horizontal axis with a slight
 *  overshoot, a paper-crease shadow that resolves in 80ms, and a subtle
 *  paper-grain texture pass that fades out as the card settles. ~520ms total."
 *  — DESIGN_MANIFESTO §5
 *
 * Reduced motion: pure opacity crossfade. No rotation, no overshoot.
 */

import { type MotionProps, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useReducedMotion } from '../utils/useReducedMotion.ts';
import { pick, tween } from './springs.ts';

export interface PosterPeelProps extends MotionProps {
  /** Controls the open/closed state. */
  open: boolean;
  children: ReactNode;
  className?: string;
}

export function PosterPeel({ open, children, className, ...rest }: PosterPeelProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={false}
      animate={open ? 'open' : 'closed'}
      variants={
        reduced
          ? {
              closed: { opacity: 0 },
              open: { opacity: 1 },
            }
          : {
              closed: {
                opacity: 0,
                rotateX: -22,
                y: 24,
                transformPerspective: 1400,
              },
              open: {
                opacity: 1,
                rotateX: 0,
                y: 0,
                transformPerspective: 1400,
              },
            }
      }
      transition={pick(tween.hero, reduced)}
      style={{ transformOrigin: 'top center' }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
