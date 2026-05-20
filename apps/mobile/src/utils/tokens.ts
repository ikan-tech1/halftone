/**
 * Design tokens for mobile — mirrors @halftone/ui tokens but in RN units.
 * DESIGN_MANIFESTO §3: the canonical color system.
 * Typography maps to loaded custom fonts (see useFonts hook).
 */

// Core palette — DESIGN_MANIFESTO §3
export const colors = {
  // Paper canvas
  newsprint: '#F4EFE6',
  pressBlack: '#0B0A07',

  // House colors
  risographOrange: '#FF4D2E',
  acidLime: '#C8FF00',
  cobalt: '#1E3FFF',
  bruise: '#3B0F4A',
  hotCoral: '#FF5B5B',
  mustardOchre: '#E2A93B',
} as const;

// Spacing rhythm — DESIGN_MANIFESTO §9: "4px base"
export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 32,
  8: 48,
  9: 64,
  10: 96,
  11: 144,
  12: 240,
} as const;

// Typography — maps to loaded font families
// PP Editorial New = 'EditorialNew', 'EditorialNewItalic'
// PP Neue Machina = 'NeueMachina', 'NeueMachinaUltrabold'
// Söhne = 'SohneBuch', 'SoehneHalbfett', 'SoehneBreitHalbfett'
// PP Fraktion Mono = 'FraktionMono'
export const typography = {
  display: 'EditorialNewItalic',
  displayUpright: 'EditorialNew',
  machine: 'NeueMachinaUltrabold',
  machineLight: 'NeueMachina',
  body: 'SohneBuch',
  bodySemibold: 'SoehneHalbfett',
  bodyWide: 'SoehneBreitHalbfett',
  mono: 'FraktionMono',
} as const;

// Motion — DESIGN_MANIFESTO §5
export const easing = {
  // --ease-poster: cubic-bezier(0.16, 1.04, 0.32, 1.02)
  poster: [0.16, 1.04, 0.32, 1.02] as [number, number, number, number],
  // --ease-confident: cubic-bezier(0.2, 0.8, 0.2, 1)
  confident: [0.2, 0.8, 0.2, 1] as [number, number, number, number],
} as const;

export const duration = {
  micro: 120,
  standard: 280,
  hero: 520,
} as const;

// Border radii — restrained, editorial
export const radius = {
  sm: 3,
  md: 4,
  lg: 6,
  full: 9999,
} as const;
