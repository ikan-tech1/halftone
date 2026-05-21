import type { ProviderRef } from '../model/ProviderRef.js';
/**
 * Deduplication engine for @halftone/catalog.
 *
 * Priority: ISRC > MBID > Chromaprint fingerprint > fuzzy title+artist.
 *
 * Given a list of Track stubs from multiple providers, this module merges
 * them into a single canonical Track with all sources ordered by priority.
 *
 * Used by:
 *   - The unified search router (merging results from parallel provider calls)
 *   - The Spotify import flow (resolving imported tracks to playable providers)
 *   - The local scanner (matching local files to cloud catalog entries)
 */
import type { Track } from '../model/Track.js';

// ---------------------------------------------------------------------------
// Merge logic
// ---------------------------------------------------------------------------

/**
 * Merge a list of tracks (same song from different providers) into one
 * canonical Track. The canonical id is taken from the highest-priority source.
 *
 * Rules:
 *  - Prefer tracks with an ISRC (most authoritative)
 *  - Merge all sources arrays, deduplicated by providerId
 *  - Re-derive capabilities as the union (canVisualize = true if ANY source can)
 *  - Title/artist/album from the Apple source if present, else the first source
 */
export function mergeTracks(tracks: Track[]): Track {
  if (tracks.length === 1) return tracks[0];
  if (tracks.length === 0) throw new Error('mergeTracks: empty array');

  // Canonical metadata priority: apple > subsonic > archive > cc > local > ai > podcast
  const PROVIDER_RANK: Record<string, number> = {
    apple: 0,
    subsonic: 1,
    archive: 2,
    cc: 3,
    local: 4,
    ai: 5,
    podcast: 6,
    'spotify-readonly': 99,
  };

  const sorted = [...tracks].sort((a, b) => {
    const aProvider = a.sources[0]?.providerId ?? 'podcast';
    const bProvider = b.sources[0]?.providerId ?? 'podcast';
    return (PROVIDER_RANK[aProvider] ?? 99) - (PROVIDER_RANK[bProvider] ?? 99);
  });

  const canonical = sorted[0];

  // Merge all sources, deduplicated by providerId, re-sorted by priority
  const allSources: ProviderRef[] = [];
  const seenProviders = new Set<string>();
  for (const t of sorted) {
    for (const src of t.sources) {
      if (!seenProviders.has(src.providerId)) {
        seenProviders.add(src.providerId);
        allSources.push(src);
      }
    }
  }
  allSources.sort((a, b) => a.priority - b.priority);

  // Union capabilities
  const canVisualize = allSources.some((s) => s.capabilities.canVisualize);
  const canSeparate = allSources.some((s) => s.capabilities.canSeparate);
  const canScrobble = allSources.some((s) => s.capabilities.canScrobble);
  const canSeek = allSources.some((s) => s.capabilities.canSeek);
  const isCorsClean = allSources.some((s) => s.capabilities.isCorsClean);
  const isLossless = allSources.some((s) => s.capabilities.isLossless);
  const isDrm = allSources.every((s) => s.capabilities.isDrm);
  const maxBitrateKbps = allSources.reduce<number | null>((max, s) => {
    if (s.capabilities.maxBitrateKbps === null) return max;
    return max === null
      ? s.capabilities.maxBitrateKbps
      : Math.max(max, s.capabilities.maxBitrateKbps);
  }, null);

  // Prefer ISRC from whichever source has one
  const isrc = tracks.find((t) => t.isrc)?.isrc;
  const mbid = tracks.find((t) => t.mbid)?.mbid;

  return {
    ...canonical,
    isrc,
    mbid,
    sources: allSources,
    capabilities: {
      canVisualize,
      canSeparate,
      canScrobble,
      canSeek,
      isCorsClean,
      isLossless,
      isDrm,
      maxBitrateKbps,
    },
    // Pull audioFeatures from whichever source computed them
    audioFeatures: tracks.find((t) => t.audioFeatures)?.audioFeatures,
    // Pull artwork from best source (Apple has highest quality)
    artworkUrl: sorted.find((t) => t.artworkUrl)?.artworkUrl,
  };
}

// ---------------------------------------------------------------------------
// Dedup strategies
// ---------------------------------------------------------------------------

/** Group tracks by ISRC. Returns a map of ISRC -> Track[]. */
function groupByIsrc(tracks: Track[]): Map<string, Track[]> {
  const map = new Map<string, Track[]>();
  for (const t of tracks) {
    if (t.isrc) {
      const group = map.get(t.isrc) ?? [];
      group.push(t);
      map.set(t.isrc, group);
    }
  }
  return map;
}

/** Group tracks by MBID. Returns a map of MBID -> Track[]. */
function groupByMbid(tracks: Track[]): Map<string, Track[]> {
  const map = new Map<string, Track[]>();
  for (const t of tracks) {
    if (t.mbid) {
      const group = map.get(t.mbid) ?? [];
      group.push(t);
      map.set(t.mbid, group);
    }
  }
  return map;
}

/**
 * Fuzzy title+artist grouping.
 * Normalizes to lowercase + strips punctuation for comparison.
 */
function normalizeKey(title: string, artist: string): string {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .trim();
  return `${normalize(title)}|${normalize(artist)}`;
}

/**
 * Deduplicate an array of tracks from multiple providers.
 *
 * Pass `fingerprintMap` if you have Chromaprint fingerprints for local files
 * (keyed by halftone track id -> AcoustID fingerprint hex string).
 * The fingerprint dedup is intentionally absent here — it requires an AcoustID
 * API lookup which is async and should be called separately.
 *
 * Returns a deduplicated array of merged Tracks.
 */
export function deduplicateTracks(tracks: Track[], fingerprintMap?: Map<string, string>): Track[] {
  const output: Track[] = [];
  const usedIds = new Set<string>();

  // Pass 1: ISRC dedup
  const isrcGroups = groupByIsrc(tracks);
  const isrcMerged = new Set<string>();
  for (const [isrc, group] of isrcGroups) {
    if (group.length > 1) {
      const merged = mergeTracks(group);
      output.push(merged);
      for (const t of group) {
        usedIds.add(t.id);
        isrcMerged.add(isrc);
      }
    }
  }

  // Pass 2: MBID dedup (on remaining tracks)
  const remaining1 = tracks.filter((t) => !usedIds.has(t.id));
  const mbidGroups = groupByMbid(remaining1);
  for (const [, group] of mbidGroups) {
    if (group.length > 1) {
      const merged = mergeTracks(group);
      output.push(merged);
      for (const t of group) usedIds.add(t.id);
    }
  }

  // Pass 3: Fuzzy title+artist dedup (on remaining)
  const remaining2 = tracks.filter((t) => !usedIds.has(t.id));
  const fuzzyGroups = new Map<string, Track[]>();
  for (const t of remaining2) {
    const key = normalizeKey(t.title, t.artist);
    const g = fuzzyGroups.get(key) ?? [];
    g.push(t);
    fuzzyGroups.set(key, g);
  }
  for (const [, group] of fuzzyGroups) {
    if (group.length > 1) {
      output.push(mergeTracks(group));
      for (const t of group) usedIds.add(t.id);
    } else if (group.length === 1 && !usedIds.has(group[0].id)) {
      output.push(group[0]);
      usedIds.add(group[0].id);
    }
  }

  // Remaining singletons
  for (const t of tracks) {
    if (!usedIds.has(t.id)) output.push(t);
  }

  return output;
}

/**
 * Given a Spotify import result (stubs with ISRC), resolve them against
 * tracks from other providers. Returns resolved tracks with streaming sources.
 *
 * `targetTracks`: full catalog from Apple/Archive/CC — searched by ISRC.
 * `importedTracks`: Spotify stubs with ISRC values.
 *
 * Returns: array of resolved Tracks + unresolved Spotify stubs (no ISRC match).
 */
export interface ResolveImportResult {
  resolved: Track[];
  unresolved: Track[];
  resolutionRate: number;
}

export function resolveSpotifyImport(
  importedTracks: Track[],
  targetTracks: Track[],
): ResolveImportResult {
  const isrcIndex = new Map<string, Track>();
  for (const t of targetTracks) {
    if (t.isrc) isrcIndex.set(t.isrc, t);
  }

  const fuzzyIndex = new Map<string, Track>();
  for (const t of targetTracks) {
    fuzzyIndex.set(normalizeKey(t.title, t.artist), t);
  }

  const resolved: Track[] = [];
  const unresolved: Track[] = [];

  for (const imported of importedTracks) {
    // Try ISRC first
    const byIsrc = imported.isrc ? isrcIndex.get(imported.isrc) : null;
    if (byIsrc) {
      resolved.push(mergeTracks([byIsrc, imported]));
      continue;
    }

    // Try fuzzy
    const byFuzzy = fuzzyIndex.get(normalizeKey(imported.title, imported.artist));
    if (byFuzzy) {
      resolved.push(mergeTracks([byFuzzy, imported]));
      continue;
    }

    unresolved.push(imported);
  }

  return {
    resolved,
    unresolved,
    resolutionRate: importedTracks.length > 0 ? resolved.length / importedTracks.length : 0,
  };
}
