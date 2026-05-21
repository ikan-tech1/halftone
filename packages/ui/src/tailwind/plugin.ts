/**
 * @halftone/ui/tailwind — Tailwind v4 plugin.
 *
 * Tailwind 4 reads tokens via the `@theme` directive instead of a JS config.
 * This export ships a CSS string consumers paste into their root stylesheet
 * (the entry CSS imported by Vite). It exposes every token from
 * `tokens/tokens.css` as a Tailwind theme variable so utilities like
 * `bg-surface`, `text-ink`, `font-display`, `duration-hero`, `ease-poster`
 * work out of the box.
 *
 * Per the acceptance gate: `data-palette="adaptive"` (or any custom value)
 * causes the chrome to re-skin from the runtime `--ht-vibrant-*` variables.
 */

/**
 * The CSS string consumers `@layer base { ... }` or `@import` after their
 * Tailwind directives. Including `tokens.css` is required for runtime
 * adaptive behavior; the theme block teaches Tailwind the utility names.
 */
export const halftoneThemeCss = String.raw`
@import "@halftone/ui/tokens/css";

@theme {
  /* House colors — utility names: bg-ink, text-paper, border-cobalt, etc. */
  --color-ink: var(--ht-ink);
  --color-paper: var(--ht-paper);
  --color-risograph-orange: var(--ht-risograph-orange);
  --color-acid-lime: var(--ht-acid-lime);
  --color-cobalt: var(--ht-cobalt);
  --color-bruise: var(--ht-bruise);
  --color-hot-coral: var(--ht-hot-coral);
  --color-ochre: var(--ht-ochre);

  /* Role tokens — utility names: bg-surface, text-accent, etc. */
  --color-surface: var(--ht-surface);
  --color-surface-sunk: var(--ht-surface-sunk);
  --color-surface-lift: var(--ht-surface-lift);
  --color-text: var(--ht-text);
  --color-text-muted: var(--ht-text-muted);
  --color-text-inverse: var(--ht-text-inverse);
  --color-accent: var(--ht-accent);
  --color-accent-text: var(--ht-accent-text);
  --color-focus: var(--ht-focus);
  --color-like: var(--ht-like);
  --color-caption: var(--ht-caption);
  --color-ai: var(--ht-ai);
  --color-rule: var(--ht-rule);
  --color-rule-strong: var(--ht-rule-strong);

  /* Typography — utility names: font-display, font-machine, font-body, font-mono */
  --font-display: var(--ht-font-display);
  --font-machine: var(--ht-font-machine);
  --font-body: var(--ht-font-body);
  --font-mono: var(--ht-font-mono);

  /* Type sizes — utility names: text-micro, text-caption, text-body, text-hero */
  --text-micro: var(--ht-size-micro);
  --text-caption: var(--ht-size-caption);
  --text-body-sm: var(--ht-size-body-sm);
  --text-body: var(--ht-size-body);
  --text-body-lg: var(--ht-size-body-lg);
  --text-section: var(--ht-size-section);
  --text-subhero: var(--ht-size-subhero);
  --text-hero: var(--ht-size-hero);
  --text-display: var(--ht-size-display);
  --text-now-playing: var(--ht-size-now-playing);
  --text-cover: var(--ht-size-cover);
  --text-monumental: var(--ht-size-monumental);

  /* Spacing — utility names: p-1, m-6, gap-12 (4/24/48px etc.) */
  --spacing-0: var(--ht-space-0);
  --spacing-1: var(--ht-space-1);
  --spacing-2: var(--ht-space-2);
  --spacing-3: var(--ht-space-3);
  --spacing-4: var(--ht-space-4);
  --spacing-6: var(--ht-space-6);
  --spacing-8: var(--ht-space-8);
  --spacing-12: var(--ht-space-12);
  --spacing-16: var(--ht-space-16);
  --spacing-24: var(--ht-space-24);
  --spacing-36: var(--ht-space-36);
  --spacing-60: var(--ht-space-60);

  /* Radii — rounded-none, rounded-card, rounded-pill */
  --radius-none: var(--ht-radius-none);
  --radius-sharp: var(--ht-radius-sharp);
  --radius-small: var(--ht-radius-small);
  --radius-card: var(--ht-radius-card);
  --radius-sheet: var(--ht-radius-sheet);
  --radius-pill: var(--ht-radius-pill);
  --radius-full: var(--ht-radius-full);

  /* Shadows — shadow-paper, shadow-sheet, shadow-popover */
  --shadow-flat: var(--ht-elev-flat);
  --shadow-paper: var(--ht-elev-paper);
  --shadow-sheet: var(--ht-elev-sheet);
  --shadow-popover: var(--ht-elev-popover);

  /* Easings — ease-poster, ease-confident */
  --ease-poster: var(--ht-ease-poster);
  --ease-confident: var(--ht-ease-confident);
  --ease-out-ht: var(--ht-ease-out);
  --ease-in-ht: var(--ht-ease-in);

  /* Durations — duration-micro, duration-standard, duration-hero */
  --animate-duration-flash: var(--ht-dur-flash);
  --animate-duration-micro: var(--ht-dur-micro);
  --animate-duration-reveal: var(--ht-dur-reveal);
  --animate-duration-standard: var(--ht-dur-standard);
  --animate-duration-expand: var(--ht-dur-expand);
  --animate-duration-hero: var(--ht-dur-hero);
}
`;

/**
 * For consumers who prefer programmatic access, the same CSS as a default
 * export. Most users do `@import "@halftone/ui/tailwind"` after their
 * `@import "tailwindcss"` line — see README.
 */
export default halftoneThemeCss;
