/**
 * Halftone color tokens — Editorial Riso palette.
 *
 * The eight named house colors from DESIGN_MANIFESTO.md §3, plus the
 * paper/canvas tokens and the role tokens that the rest of the system
 * consumes. Pure `#FFFFFF` and `#000000` are reserved for *photographic*
 * content (album art, video). The UI itself never uses them.
 *
 * Vibrant-adaptive chrome: the role tokens below are the *defaults*. The
 * Tailwind plugin re-binds them at runtime when a `data-palette` attribute is
 * set on the root element — see `tailwind/plugin.ts`.
 */

/** The eight named house colors. Saturated, named, never used at random. */
export const houseColors = {
  /** Press Black — body type on paper. Warmer than pure black. */
  ink: '#0B0A07',
  /** Newsprint — the canonical warm off-white canvas. */
  paper: '#F4EFE6',
  /** Risograph Orange — hero accent, play pulse, unread dot. */
  risographOrange: '#FF4D2E',
  /** Acid Lime — *brat* citation. Used sparingly: max one per screen. */
  acidLime: '#C8FF00',
  /** Cobalt — links, focus rings, now-playing seek-fill. */
  cobalt: '#1E3FFF',
  /** Bruise — late-night surfaces, vocal-isolation modal. */
  bruise: '#3B0F4A',
  /** Hot Coral — likes, hearts, lyric karaoke highlights. */
  hotCoral: '#FF5B5B',
  /** Mustard Ochre — editorial accent, captions on dark spreads. */
  ochre: '#E2A93B',
} as const;

export type HouseColorName = keyof typeof houseColors;

/** The four canvas modes — selectable by user, or auto by time-of-day. */
export const canvases = {
  /** Daytime default: warm cream, 1.5% noise grain baked into the surface. */
  newsprint: houseColors.paper,
  /** Nighttime / cinematic / visualizer. */
  pressBlack: houseColors.ink,
  /** Late-night listening, set by time-of-day awareness. */
  bruise: houseColors.bruise,
  /** Adaptive: derived from album art third-most-dominant color. */
  adaptive: 'var(--ht-paper)',
} as const;

/**
 * Role tokens. These are the *adaptive* surface that downstream code reads.
 * Defaults are the Newsprint canvas; the Tailwind plugin re-binds them when
 * `[data-canvas]` or `[data-palette]` change.
 */
export const roles = {
  /** Page background. */
  surface: houseColors.paper,
  /** Slightly recessed surface (cards, sheets on paper). */
  surfaceSunk: '#EBE5D9',
  /** Slightly lifted surface (raised cards). */
  surfaceLift: '#FFFBF3',
  /** Body type. */
  text: houseColors.ink,
  /** Muted body type (captions, helpers). */
  textMuted: '#5A574F',
  /** Inverse text (used on ink-on-paper inversions). */
  textInverse: houseColors.paper,
  /** Interactive accent. */
  accent: houseColors.risographOrange,
  /** Interactive accent text — readable on the accent surface. */
  accentText: houseColors.paper,
  /** Focus ring — Cobalt at 100%, always visible. */
  focus: houseColors.cobalt,
  /** Like / heart / lyric highlight. */
  like: houseColors.hotCoral,
  /** Editorial accent — captions, folios. */
  caption: houseColors.ochre,
  /** AI-surface accent — the one moment Acid Lime gets to shout. */
  ai: houseColors.acidLime,
  /** Hairline / border — never grey; warm desaturated ink. */
  rule: '#D7D1C3',
  /** Hairline strong (active borders). */
  ruleStrong: '#A8A294',
} as const;

/**
 * Dark-canvas overrides. The plugin emits a `[data-canvas="press-black"]`
 * selector that swaps these in. Bruise canvas uses the same shape but with
 * `--ht-paper` set to `--ht-bruise`.
 */
export const darkRoles = {
  surface: houseColors.ink,
  surfaceSunk: '#1A1813',
  surfaceLift: '#27241D',
  text: houseColors.paper,
  textMuted: '#A8A294',
  textInverse: houseColors.ink,
  accent: houseColors.risographOrange,
  accentText: houseColors.ink,
  focus: '#7AB6FF', // cobalt lifted for AA on ink
  like: houseColors.hotCoral,
  caption: houseColors.ochre,
  ai: houseColors.acidLime,
  rule: '#2D2A23',
  ruleStrong: '#5A574F',
} as const;

/** Bruise-canvas overrides — late-night listening. */
export const bruiseRoles = {
  surface: houseColors.bruise,
  surfaceSunk: '#2A0936',
  surfaceLift: '#4E1A60',
  text: '#F4EFE6',
  textMuted: '#C7A8D5',
  textInverse: houseColors.bruise,
  accent: houseColors.hotCoral,
  accentText: houseColors.paper,
  focus: '#E2A93B', // ochre pops on bruise
  like: houseColors.hotCoral,
  caption: houseColors.ochre,
  ai: houseColors.acidLime,
  rule: '#5A1F6E',
  ruleStrong: '#8E4FA1',
} as const;

export type RoleTokens = typeof roles;

/**
 * Adaptive palette shape. The Vibrant extractor (in `@halftone/visualizer`)
 * produces values matching this; the Tailwind plugin reads them at runtime.
 */
export interface AdaptivePalette {
  /** Page background — clamped LightVibrant or DarkVibrant. */
  surface: string;
  /** Primary chrome — Vibrant. */
  chrome: string;
  /** Secondary interactive — Vibrant rotated +18° hue, +10% sat. */
  accent: string;
  /** Algorithmically-chosen text color for AA on `surface`. */
  text: string;
  /** Caption / muted text. */
  textMuted: string;
}
