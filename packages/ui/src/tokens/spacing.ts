/**
 * Halftone spacing tokens.
 *
 * Per DESIGN_MANIFESTO.md §9: 4px base. Steps: 4, 8, 12, 16, 24, 32, 48, 64,
 * 96, 144, 240. Break only at the hero.
 */

export const spacing = {
  /** 0px — boundary marker. */
  0: '0',
  /** 4px — hairline. */
  1: '4px',
  /** 8px — base rhythm. */
  2: '8px',
  /** 12px — paragraph space. */
  3: '12px',
  /** 16px — gutter unit. */
  4: '16px',
  /** 24px — base gutter (matches grid). */
  6: '24px',
  /** 32px — section padding. */
  8: '32px',
  /** 48px — large section spacing. */
  12: '48px',
  /** 64px — hero padding. */
  16: '64px',
  /** 96px — full bleed margin. */
  24: '96px',
  /** 144px — editorial breathing. */
  36: '144px',
  /** 240px — broken-grid hero gap. */
  60: '240px',
} as const;

export type SpacingToken = keyof typeof spacing;

/**
 * Border radii. We are *not* a 16px-everything design — most surfaces are
 * sharp (paper edges are sharp). Radii exist for the rare moments where
 * softness reads as warmth (the heart, the play pulse).
 */
export const radii = {
  /** 0 — paper edge. Default everywhere. */
  none: '0',
  /** 2px — barely-there softening. */
  sharp: '2px',
  /** 4px — input fields, small buttons. */
  small: '4px',
  /** 8px — cards. */
  card: '8px',
  /** 12px — sheets, modals. */
  sheet: '12px',
  /** 999px — pills (DJ pill, ai pulse). */
  pill: '999px',
  /** 50% — circular (play button, avatars). */
  full: '50%',
} as const;

/**
 * Elevation — flat shadows, paper-on-paper. NO glow, NO neumorphic depth.
 * Per DESIGN_MANIFESTO.md §9.10: shadows are 8px offset, 4% opacity, hard.
 */
export const elevations = {
  /** No shadow — default for almost everything. */
  flat: 'none',
  /** Paper card — 8px offset, hard. */
  paper: '0 8px 0 -2px rgba(11, 10, 7, 0.04), 0 2px 0 -1px rgba(11, 10, 7, 0.06)',
  /** Sheet — slightly lifted modal. */
  sheet: '0 16px 0 -4px rgba(11, 10, 7, 0.05), 0 4px 0 -1px rgba(11, 10, 7, 0.08)',
  /** Popover — momentary lift. */
  popover: '0 12px 0 -3px rgba(11, 10, 7, 0.06), 0 3px 0 -1px rgba(11, 10, 7, 0.10)',
} as const;

/**
 * Z-index — a small, named stack. No magic 9999s.
 */
export const zIndex = {
  base: 0,
  raised: 10,
  sticky: 100,
  miniPlayer: 200,
  sidebar: 300,
  overlay: 800,
  modal: 900,
  toast: 1000,
  tooltip: 1100,
  commandPalette: 1200,
} as const;

/**
 * Breakpoints — mobile-first, container queries preferred for components.
 */
export const breakpoints = {
  /** 0-640 — mobile (4-col grid). */
  sm: '640px',
  /** 640-1024 — tablet (8-col grid). */
  md: '1024px',
  /** 1024-1440 — desktop (12-col grid). */
  lg: '1440px',
  /** 1440+ — full bleed allowed. */
  xl: '1920px',
} as const;

/**
 * Grid — 12-col desktop, 8-col tablet, 4-col mobile. 24px gutters.
 * Max content 1280-1440px; allowed to break to full-bleed for *one*
 * element per screen.
 */
export const grid = {
  columns: { sm: 4, md: 8, lg: 12 },
  gutter: spacing[6], // 24px
  margin: { sm: spacing[4], md: spacing[8], lg: spacing[12] }, // 16/32/48
  maxContent: '1440px',
} as const;
