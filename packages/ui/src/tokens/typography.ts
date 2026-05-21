/**
 * Halftone typography tokens — three faces, each does specific work.
 *
 * Per DESIGN_MANIFESTO.md §4:
 * - Display: PP Editorial New (literary serif, the cover-of-the-magazine face)
 * - Display alternate: PP Neue Machina (techno geometric, exclusively AI/machine surfaces)
 * - Body: Söhne (the considered grotesk; 13-22px)
 * - Mono: PP Fraktion Mono (captions, timestamps, BPM, signal path — *truth*)
 *
 * Loaded via the `@font-face` block in `styles/fonts.css`. Until brand licenses
 * arrive, the system substitutes near-shape fallbacks so type still works.
 *
 * Body font alternate: Atkinson Hyperlegible (dyslexia-friendly), opt-in
 * via `<html data-font="hyperlegible">`. See `tokens.css`.
 */

export const fontFamilies = {
  /** PP Editorial New — track titles, lyrics, editorial heroes.
   *  Cascade: licensed → SIL-OFL Playfair Display (loaded via @import in
   *  fonts.css) → system. The Google Font name MUST appear here because
   *  `@font-face local()` only matches OS-installed fonts, never @import-
   *  loaded ones. (qa/visual-wave3 §"Why the font cascade fails"). */
  display:
    '"PP Editorial New", "Editorial New", "Playfair Display", "Tiempos Headline", Georgia, serif',
  /** PP Neue Machina — exclusively AI / machine / audio-tech surfaces. */
  machine:
    '"PP Neue Machina", "Neue Machina", "Space Grotesk", "JetBrains Mono", "IBM Plex Sans", sans-serif',
  /** Söhne — body. Reads beautifully at 13-22px. */
  body: '"Söhne", "Soehne", "Inter", "Helvetica Neue", system-ui, sans-serif',
  /** PP Fraktion Mono — captions, timestamps, the editorial caption voice. */
  mono: '"PP Fraktion Mono", "Fraktion Mono", "JetBrains Mono", ui-monospace, monospace',
  /** Atkinson Hyperlegible — dyslexia-friendly body alternate (opt-in). */
  hyperlegible:
    '"Atkinson Hyperlegible", "Söhne", "Inter", "Helvetica Neue", system-ui, sans-serif',
} as const;

export type FontFamilyName = keyof typeof fontFamilies;

/**
 * Type scale. Each step is *named* by its role, not by t-shirt size. The hero
 * steps deliberately go up to 240px (album-cover scale) — that's the point.
 */
export const fontSizes = {
  /** Mono captions (BPM, timestamps, folios). */
  micro: '11px',
  /** Smaller mono / footnote. */
  caption: '13px',
  /** Body small. */
  bodySmall: '14px',
  /** Body — Söhne Buch baseline. */
  body: '17px',
  /** Body large — long-form reading. */
  bodyLarge: '20px',
  /** Section / shelf heading. */
  section: '24px',
  /** Sub-hero (track-row title flourish). */
  subhero: '32px',
  /** Hero — album landing. */
  hero: '64px',
  /** Editorial display — Home today's hero. */
  display: '96px',
  /** Now Playing hero. */
  nowPlaying: '140px',
  /** Full-bleed cover crop. */
  cover: '180px',
  /** Onboarding statement. */
  monumental: '240px',
} as const;

/** Tracking (letter-spacing) at the hero scales is *tight*, not loose. */
export const letterSpacings = {
  /** Tight display — hero, cover. */
  tight: '-0.02em',
  /** Tighter — monumental. */
  tighter: '-0.025em',
  /** Normal body. */
  normal: '0',
  /** Looser — captions in mono, set with breath. */
  loose: '0.04em',
  /** Caps — small-cap labels (rare). */
  caps: '0.08em',
} as const;

export const lineHeights = {
  /** Hero — pulled in tight. */
  hero: '0.95',
  /** Display — covers, headers. */
  display: '1.02',
  /** Section heading. */
  heading: '1.12',
  /** Body. */
  body: '1.45',
  /** Reading prose — articles, lyric Q&A. */
  prose: '1.55',
  /** Mono. */
  mono: '1.35',
} as const;

export const fontWeights = {
  light: 300,
  regular: 400,
  book: 450,
  medium: 500,
  semibold: 600,
  bold: 700,
  ultrabold: 850,
} as const;

/**
 * Named type styles — what consumers actually use. Mapping a style to a
 * usage means we don't sprinkle font choices across screens.
 */
export const typeStyles = {
  /** Editorial display hero (Home today). */
  editorialDisplay: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.display,
    fontWeight: fontWeights.regular,
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.display,
    fontStyle: 'italic',
  },
  /** Now Playing hero (cropped, breathing). */
  nowPlayingHero: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.nowPlaying,
    fontWeight: fontWeights.regular,
    letterSpacing: letterSpacings.tighter,
    lineHeight: lineHeights.hero,
    fontStyle: 'italic',
  },
  /** AI/machine surface hero (DJ panel, visualizer header). */
  machineHero: {
    fontFamily: fontFamilies.machine,
    fontSize: fontSizes.hero,
    fontWeight: fontWeights.ultrabold,
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.display,
    textTransform: 'uppercase' as const,
  },
  /** Section heading (shelves, lists). */
  section: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.section,
    fontWeight: fontWeights.semibold,
    letterSpacing: letterSpacings.normal,
    lineHeight: lineHeights.heading,
  },
  /** Track-title flourish — Editorial first letter on track rows. */
  trackTitleFlourish: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.subhero,
    fontWeight: fontWeights.regular,
    letterSpacing: letterSpacings.tight,
    fontStyle: 'italic',
  },
  /** Track title — Söhne 17px next to the flourish. */
  trackTitle: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.medium,
    letterSpacing: letterSpacings.normal,
    lineHeight: lineHeights.body,
  },
  /** Body. */
  body: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.book,
    letterSpacing: letterSpacings.normal,
    lineHeight: lineHeights.body,
  },
  /** Mono caption — the editorial *truth* voice. */
  caption: {
    fontFamily: fontFamilies.mono,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.regular,
    letterSpacing: letterSpacings.loose,
    lineHeight: lineHeights.mono,
  },
  /** Mono micro — folios, BPM tags. */
  micro: {
    fontFamily: fontFamilies.mono,
    fontSize: fontSizes.micro,
    fontWeight: fontWeights.regular,
    letterSpacing: letterSpacings.caps,
    lineHeight: lineHeights.mono,
    textTransform: 'uppercase' as const,
  },
  /** Lyric line — large Editorial italic, line-height 1.15. */
  lyric: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.subhero,
    fontWeight: fontWeights.regular,
    letterSpacing: letterSpacings.normal,
    lineHeight: '1.15',
    fontStyle: 'italic',
  },
} as const;

export type TypeStyleName = keyof typeof typeStyles;
