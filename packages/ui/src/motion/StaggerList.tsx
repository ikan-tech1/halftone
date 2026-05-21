/**
 * `StaggerList` — children animate in with a staggered delay.
 *
 * Used for search results, track lists, editorial shelves. Three named
 * timings (tight / standard / editorial) map to `staggers` in tokens.
 * Reduced motion: opacity-only crossfade, no translate.
 */

import { type Variants, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { staggers } from '../tokens/motion.ts';
import { useReducedMotion } from '../utils/useReducedMotion.ts';
import { spring } from './springs.ts';

export interface StaggerListProps {
  children: ReactNode;
  /** Stagger timing — `tight` for search, `standard` for tracks, `editorial` for shelves. */
  timing?: keyof typeof staggers;
  /** Initial Y offset before settling — 0 for opacity-only. */
  fromY?: number;
  className?: string;
  /** Render as `<ul>` (default) or any other valid element. */
  as?: 'div' | 'ul' | 'ol' | 'section';
}

export function StaggerList({
  children,
  timing = 'standard',
  fromY = 16,
  className,
  as = 'ul',
}: StaggerListProps) {
  const reduced = useReducedMotion();
  const stagger = reduced ? 0 : staggers[timing];
  const offset = reduced ? 0 : fromY;

  const container: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: 0.02 },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: offset },
    visible: { opacity: 1, y: 0, transition: spring.gentle },
  };

  // We render the container as a motion element of the requested tag.
  const Container = motion[as];

  return (
    <Container className={className} variants={container} initial="hidden" animate="visible">
      {Array.isArray(children) ? (
        children.map((child, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: stagger list children are stable here
          <motion.li key={i} variants={item} style={{ listStyle: 'none' }}>
            {child}
          </motion.li>
        ))
      ) : (
        <motion.li variants={item} style={{ listStyle: 'none' }}>
          {children}
        </motion.li>
      )}
    </Container>
  );
}
