/**
 * Typography tokens — brand font-family names used across every component.
 *
 * DESIGN_MANIFESTO §4: four-face type system.
 *
 * These names must match exactly what is registered in useFonts.ts.
 * When the licensed OTF files are purchased and dropped into assets/fonts/,
 * update useFonts.ts — this file stays the same (components are decoupled
 * from the underlying font binary).
 *
 * Current substitutes (see useFonts.ts for rationale):
 *   EditorialNew*       → Playfair Display  (PP Editorial New substitute)
 *   NeueMachina*        → Space Grotesk     (PP Neue Machina substitute)
 *   Soehne* / SohneBuch → Inter             (Söhne substitute)
 *   FraktionMono        → JetBrains Mono    (PP Fraktion Mono substitute)
 */

/** Display serif — PP Editorial New → Playfair Display */
export const DISPLAY_REGULAR = 'EditorialNew';
export const DISPLAY_ITALIC = 'EditorialNewItalic';
export const DISPLAY_BOLD = 'EditorialNewBold';
export const DISPLAY_BOLD_ITALIC = 'EditorialNewBoldItalic';

/** Machine geometric — PP Neue Machina → Space Grotesk */
export const MACHINE_REGULAR = 'NeueMachina';
export const MACHINE_ULTRABOLD = 'NeueMachinaUltrabold';
export const MACHINE_LIGHT = 'NeueMachinaLight';

/** Body grotesk — Söhne → Inter */
export const BODY = 'SohneBuch';
export const BODY_SEMIBOLD = 'SoehneHalbfett';
export const BODY_WIDE_SEMIBOLD = 'SoehneBreitHalbfett';

/** Mono captions — PP Fraktion Mono → JetBrains Mono */
export const MONO = 'FraktionMono';

/**
 * Convenience map — matches the shape used in utils/tokens.ts so
 * existing code can import from either location.
 */
export const typography = {
  display: DISPLAY_ITALIC,
  displayUpright: DISPLAY_REGULAR,
  displayBold: DISPLAY_BOLD,
  displayBoldItalic: DISPLAY_BOLD_ITALIC,
  machine: MACHINE_ULTRABOLD,
  machineLight: MACHINE_REGULAR,
  body: BODY,
  bodySemibold: BODY_SEMIBOLD,
  bodyWide: BODY_WIDE_SEMIBOLD,
  mono: MONO,
} as const;

export type TypographyKey = keyof typeof typography;
