/**
 * Framer-motion spring + transition presets — the signature motion library.
 *
 * Use these instead of inventing per-component springs. They map 1:1 to the
 * named springs in `tokens/motion.ts` and respect `prefers-reduced-motion`
 * (callers pass the reduced flag from `useReducedMotion()`).
 */

import type { Transition } from 'framer-motion';
import { durations, easings, springs as tokenSprings } from '../tokens/motion.ts';

export const spring = {
  snappy: tokenSprings.snappy,
  gentle: tokenSprings.gentle,
  overshoot: tokenSprings.overshoot,
  poster: tokenSprings.poster,
} satisfies Record<string, Transition>;

export const tween = {
  micro: {
    type: 'tween',
    duration: durations.micro / 1000,
    ease: easings.confident,
  },
  standard: {
    type: 'tween',
    duration: durations.standard / 1000,
    ease: easings.poster,
  },
  hero: {
    type: 'tween',
    duration: durations.hero / 1000,
    ease: easings.poster,
  },
  expand: {
    type: 'tween',
    duration: durations.expand / 1000,
    ease: easings.poster,
  },
} satisfies Record<string, Transition>;

/** Pick a transition; substitutes a 0ms tween when reduced is true. */
export function pick(transition: Transition, reduced: boolean): Transition {
  return reduced ? { type: 'tween', duration: 0 } : transition;
}
