/**
 * @halftone/catalog model barrel.
 *
 * Import from here in all cross-team code:
 *   import type { Track, Album, Artist, Capabilities, AudioFeatures } from '@halftone/catalog/model'
 *
 * Two Track shapes coexist here intentionally:
 *   - `Track`        — the full Zod-validated persistence model (UUID id,
 *                      multi-source, audio features). Used by AudioGraph + IDB.
 *   - `UnifiedTrack` — the flat cross-source wire shape from HALFTONE_SPEC §A1.
 *                      Used by edge functions, search results, and the UI.
 *
 * See `UnifiedTrack.ts` for the spec rationale and conversion helpers.
 */
export * from './Track.js';
export * from './Album.js';
export * from './Artist.js';
export * from './ProviderRef.js';
export * from './AudioFeatures.js';
export * from './UnifiedTrack.js';
