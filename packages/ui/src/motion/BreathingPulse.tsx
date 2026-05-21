/**
 * `BreathingPulse` — the audio-reactive subtle pulse layer.
 *
 * Wraps a child and applies a `letter-spacing` / `width` / `scale` pulse
 * driven by a BPM prop. Per the manifesto §5: barely visible, deeply felt.
 * When `bpm === 0` (paused) the pulse *holds* — stillness is a signal.
 *
 * Reduced motion: no pulse, ever.
 */

import { motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { useReducedMotion } from '../utils/useReducedMotion.ts';

export type BreathingShape = 'tracking' | 'width' | 'scale';

export interface BreathingPulseProps {
  /** Track BPM. 0 = paused (no pulse). Typical: 60-180. */
  bpm: number;
  /** Which property to pulse. */
  shape?: BreathingShape;
  /** Pulse intensity, 0-1. Default 0.4 → ±0.4% / ±2% / ±0.6% on tracking/width/scale. */
  intensity?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function BreathingPulse({
  bpm,
  shape = 'tracking',
  intensity = 0.4,
  children,
  className,
  style,
}: BreathingPulseProps) {
  const reduced = useReducedMotion();
  const cycle = bpm > 0 ? 60 / bpm : 0;
  const animate = bpm > 0 && !reduced;

  const amount = Math.max(0, Math.min(1, intensity));

  if (shape === 'tracking') {
    const span = 0.01 * amount; // em
    return (
      <motion.span
        className={className}
        animate={animate ? { letterSpacing: [`${-span}em`, `${span}em`, `${-span}em`] } : {}}
        transition={
          animate ? { duration: cycle, ease: 'easeInOut', repeat: Number.POSITIVE_INFINITY } : {}
        }
        style={{ display: 'inline-block', ...style }}
      >
        {children}
      </motion.span>
    );
  }

  if (shape === 'width') {
    const span = 0.02 * amount; // 2%
    return (
      <motion.div
        className={className}
        animate={animate ? { scaleX: [1, 1 + span, 1] } : {}}
        transition={
          animate ? { duration: cycle, ease: 'easeInOut', repeat: Number.POSITIVE_INFINITY } : {}
        }
        style={{ transformOrigin: 'left center', ...style }}
      >
        {children}
      </motion.div>
    );
  }

  const span = 0.006 * amount; // 0.6%
  return (
    <motion.div
      className={className}
      animate={animate ? { scale: [1, 1 + span, 1] } : {}}
      transition={
        animate ? { duration: cycle, ease: 'easeInOut', repeat: Number.POSITIVE_INFINITY } : {}
      }
      style={style}
    >
      {children}
    </motion.div>
  );
}
