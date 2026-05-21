/**
 * @halftone/ui/tokens — design tokens.
 *
 * v0 PUBLISHED: 2026-05-21 — color, typography, spacing, motion, radius,
 * elevation, z-index, breakpoints, grid. Downstream teams (4, 7, 8) can build
 * screens against this without rework risk.
 */

export * from './color.ts';
export * from './typography.ts';
export * from './spacing.ts';
export * from './motion.ts';

/** Token schema version. Bump when a token *changes shape* (rename, remove). */
export const TOKEN_SCHEMA_VERSION = '0.1.0' as const;
