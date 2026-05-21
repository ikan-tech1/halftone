/**
 * Halftone motion tokens — durations, easings, spring presets.
 *
 * Per DESIGN_MANIFESTO.md §5:
 * - Signature easing: `--ease-poster: cubic-bezier(0.16, 1.04, 0.32, 1.02)`
 *   (slight overshoot-and-settle, reads as paper being pinned to a wall).
 * - Micro easing: `--ease-confident: cubic-bezier(0.2, 0.8, 0.2, 1)`
 *   (quick out, settled in, no bounce).
 * - Default durations: 120ms / 280ms / 520ms (micro / standard / hero).
 *
 * All animations honor `prefers-reduced-motion` via the `usePosterMotion`
 * hook in `motion/`.
 */

export const easings = {
  /** Signature — paper-pinned overshoot, the move that defines the app. */
  poster: 'cubic-bezier(0.16, 1.04, 0.32, 1.02)',
  /** Micro-interactions — confident, no bounce. */
  confident: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  /** Standard ease-out for transient elements. */
  out: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
  /** Standard ease-in for dismissal. */
  in: 'cubic-bezier(0.4, 0.0, 1, 1)',
  /** Linear — only for ambient drift. */
  linear: 'linear',
} as const;

export type EasingName = keyof typeof easings;

export const durations = {
  /** 0ms — instant (reduced-motion fallback for hero). */
  instant: 0,
  /** 80ms — paper-crease shadow on poster peel. */
  flash: 80,
  /** 120ms — micro: hover, button press, toggle. */
  micro: 120,
  /** 220ms — long-press reveal (brass-rubbing menu). */
  reveal: 220,
  /** 280ms — standard: panel, sheet, halftone-wipe. */
  standard: 280,
  /** 380ms — Home → editorial article grow. */
  expand: 380,
  /** 520ms — hero: Now Playing peel, scene change. */
  hero: 520,
  /** 6000ms — generative-field hue drift on key change. */
  ambient: 6000,
} as const;

export type DurationName = keyof typeof durations;

/**
 * Framer-motion spring presets — the API we expose to consumers.
 * Use these instead of inventing new springs per-component.
 */
export const springs = {
  /** Snappy — micro-interactions, toggle, button down. */
  snappy: { type: 'spring' as const, stiffness: 500, damping: 35, mass: 0.8 },
  /** Gentle — panel slides, sheet open. */
  gentle: { type: 'spring' as const, stiffness: 220, damping: 28, mass: 1 },
  /** Overshoot — heart stamp, play pulse. */
  overshoot: { type: 'spring' as const, stiffness: 320, damping: 18, mass: 1 },
  /** Poster — the signature: morph, peel, hero. */
  poster: { type: 'spring' as const, stiffness: 240, damping: 22, mass: 1.1 },
} as const;

export type SpringName = keyof typeof springs;

/**
 * Stagger timings for list animations (StaggerList).
 */
export const staggers = {
  /** 24ms — search results fly-in. */
  tight: 0.024,
  /** 50ms — track list. */
  standard: 0.05,
  /** 90ms — editorial shelves. */
  editorial: 0.09,
} as const;
