/**
 * Provider adapters barrel.
 *
 * Two flavours of provider live here:
 *   1. Classic browser providers implementing the `Provider` interface from
 *      Provider.ts — they emit full Zod `Track`s with multi-source / capability
 *      objects. Used by the in-browser `unifiedSearch()` router.
 *   2. Unified-shape mappers (suffix `Unified.ts` / `YouTubeProvider.ts` /
 *      `JamendoProvider.ts`'s `searchJamendoTracks`) that emit
 *      `UnifiedTrack[]`. Used by the federated /api/search Edge Function
 *      and any cross-source UI surface.
 */
export * from './Provider.js';
export * from './AppleProvider.js';
export * from './SubsonicProvider.js';
export * from './ArchiveProvider.js';
export * from './CcProvider.js';
export * from './LocalProvider.js';
export * from './PodcastProvider.js';
export * from './AiProvider.js';
export * from './SpotifyReadOnlyProvider.js';
export * from './JamendoProvider.js';
export * from './YouTubeProvider.js';
export * from './ArchiveUnified.js';
