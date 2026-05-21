/**
 * @halftone/ui — Halftone design system.
 *
 * Editorial Riso tokens, primitives, motion, layout, components.
 * Read packages/ui/README.md or the .storybook output for usage.
 *
 * v0 tokens published: 2026-05-21 (color + typography + spacing + motion).
 */

export * from './tokens/index.ts';
export * from './utils/index.ts';
export * from './primitives/index.ts';
export * from './motion/index.ts';
export * from './layout/index.ts';
export * from './brand/index.ts';
export * from './components/index.ts';
export * from './types/index.ts';

/** Surface the schema version on the package root for diagnostics. */
export { TOKEN_SCHEMA_VERSION as VERSION } from './tokens/index.ts';
