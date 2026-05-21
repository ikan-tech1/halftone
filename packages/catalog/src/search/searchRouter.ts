import { deduplicateTracks } from '../dedupe/dedup.js';
/**
 * Unified search router for @halftone/catalog.
 *
 * Calls all connected providers in parallel, then merges + deduplicates results.
 * Target: p95 < 300ms (BUILD_PLAN.md acceptance gate #7).
 *
 * Architecture:
 *  1. All providers search concurrently (Promise.allSettled — never blocks on one)
 *  2. Results merged into flat array
 *  3. Dedup pass (ISRC → MBID → fuzzy)
 *  4. Re-sort by result quality (providers with ISRC first, then by source priority)
 *
 * Teams consuming this:
 *  - Team 4: useSearch hook in apps/web
 *  - Team 5: /search API route (which may call this directly or via a parallel fanout)
 */
import type { Track } from '../model/Track.js';
import type { Provider, SearchOpts } from '../providers/Provider.js';

export interface UnifiedSearchOpts extends SearchOpts {
  /** Time budget in ms before we return whatever has arrived. Default: 280ms. */
  timeoutMs?: number;
  /** Provider ids to include. Defaults to all available providers. */
  providerFilter?: string[];
}

export interface UnifiedSearchResult {
  tracks: Track[];
  /** Per-provider timing and hit counts for debugging. */
  providerStats: Array<{
    providerId: string;
    durationMs: number;
    hitCount: number;
    error?: string;
  }>;
  /** Total wall-clock time. */
  totalMs: number;
}

/**
 * Execute a unified search across all connected providers.
 *
 * @param query - Search query string (literal OR natural language — callers handle NL expansion upstream)
 * @param providers - Array of Provider instances to fan out to
 * @param opts - Search options including timeout
 */
export async function unifiedSearch(
  query: string,
  providers: Provider[],
  opts: UnifiedSearchOpts = {},
): Promise<UnifiedSearchResult> {
  const timeoutMs = opts.timeoutMs ?? 280;
  const startTime = Date.now();

  const activeProviders = providers.filter(
    (p) => p.isAvailable() && (!opts.providerFilter || opts.providerFilter.includes(p.id)),
  );

  if (activeProviders.length === 0) {
    return {
      tracks: [],
      providerStats: [],
      totalMs: 0,
    };
  }

  // Race each provider against the global timeout
  const providerSearches = activeProviders.map(async (provider) => {
    const provStart = Date.now();
    try {
      const tracks = await Promise.race([
        provider.search(query, { limit: opts.limit ?? 25, offset: opts.offset ?? 0 }),
        new Promise<Track[]>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), timeoutMs),
        ),
      ]);
      return {
        providerId: provider.id,
        durationMs: Date.now() - provStart,
        tracks,
        hitCount: tracks.length,
        error: undefined,
      };
    } catch (err) {
      return {
        providerId: provider.id,
        durationMs: Date.now() - provStart,
        tracks: [] as Track[],
        hitCount: 0,
        error: err instanceof Error ? err.message : 'unknown error',
      };
    }
  });

  const results = await Promise.allSettled(providerSearches);

  const allTracks: Track[] = [];
  const providerStats: UnifiedSearchResult['providerStats'] = [];

  for (const result of results) {
    if (result.status === 'fulfilled') {
      allTracks.push(...result.value.tracks);
      providerStats.push({
        providerId: result.value.providerId,
        durationMs: result.value.durationMs,
        hitCount: result.value.hitCount,
        error: result.value.error,
      });
    } else {
      // This branch should rarely hit since we catch inside the searches
      providerStats.push({
        providerId: 'unknown',
        durationMs: 0,
        hitCount: 0,
        error: result.reason instanceof Error ? result.reason.message : 'unknown',
      });
    }
  }

  // Deduplicate merged results
  const deduped = deduplicateTracks(allTracks);

  // Sort: tracks with ISRC first (highest confidence), then by canVisualize, then by source count
  deduped.sort((a, b) => {
    // Prefer tracks we can play (have a real streaming source)
    const aHasStream = a.sources.some((s) => s.providerId !== 'spotify-readonly');
    const bHasStream = b.sources.some((s) => s.providerId !== 'spotify-readonly');
    if (aHasStream && !bHasStream) return -1;
    if (!aHasStream && bHasStream) return 1;
    // Prefer tracks with ISRC (most authoritative)
    if (a.isrc && !b.isrc) return -1;
    if (!a.isrc && b.isrc) return 1;
    // Prefer tracks that can visualize
    if (a.capabilities.canVisualize && !b.capabilities.canVisualize) return -1;
    if (!a.capabilities.canVisualize && b.capabilities.canVisualize) return 1;
    // More sources = more coverage = more confident
    return b.sources.length - a.sources.length;
  });

  const limit = opts.limit ?? 25;
  return {
    tracks: deduped.slice(0, limit),
    providerStats,
    totalMs: Date.now() - startTime,
  };
}
