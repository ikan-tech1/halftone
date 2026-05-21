/**
 * @halftone/catalog — unified Track model + provider abstraction.
 *
 * Published contract for Teams 3/4/5/8. Import from here:
 *
 *   import type { Track, Album, Artist, Capabilities, AudioFeatures } from '@halftone/catalog'
 *   import { AppleProvider, SubsonicProvider, ... } from '@halftone/catalog'
 *   import { unifiedSearch, deduplicateTracks } from '@halftone/catalog'
 */

// Model schemas + types (Zod + TypeScript)
export * from './model/index.js';

// Provider interface + all 8 adapter implementations
export * from './providers/index.js';

// Unified search router
export * from './search/index.js';

// Deduplication engine
export * from './dedupe/index.js';
