/**
 * `HeroMorph` — the shared-element transition.
 *
 * Wraps two endpoints with the same `layoutId`; framer-motion morphs between
 * them when one unmounts and the other mounts. This is what the album cover
 * uses when going from grid → Now Playing: the cover image stays continuous
 * while the rest of the chrome poster-peels open.
 *
 * Reduced motion: opacity crossfade (the morph still implicitly happens
 * because the layoutId is the same DOM-level animation).
 */

import { type MotionProps, motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { useReducedMotion } from '../utils/useReducedMotion.ts';
import { pick, spring } from './springs.ts';

export interface HeroMorphProps extends Omit<MotionProps, 'layoutId'> {
  /** The shared id — must match across endpoints for the morph to happen. */
  morphId: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function HeroMorph({ morphId, children, className, style, ...rest }: HeroMorphProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      layoutId={morphId}
      className={className}
      style={style}
      transition={pick(spring.poster, reduced)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
