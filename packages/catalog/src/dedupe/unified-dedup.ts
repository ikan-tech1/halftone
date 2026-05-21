/**
 * unified-dedup — dedupe + ranking for cross-source UnifiedTrack arrays.
 *
 * Per HALFTONE_SPEC §A1 dedupe rules:
 *   "Same ISRC or same (normalized_title, normalized_artist) → keep the
 *    highest-quality source. Priority: local > apple > archive > jamendo >
 *    spotify-readonly > youtube > radio."
 *
 * "Normalized" = lowercase + trim + strip common suffixes like
 * "(Remastered)", "(Live)", "(2009 - Remaster)". See `normalizeTitle` in
 * model/UnifiedTrack.ts for the full pattern list.
 *
 * This file works exclusively on `UnifiedTrack` and is the dedupe used by
 * the federated `/api/search` edge function and any client surface that
 * shows mixed-source results.  The richer multi-source merge in
 * `dedup.ts` (which builds a single Track with multiple ProviderRefs)
 * is unrelated and still used by the catalog persistence layer.
 */

import { TRACK_SOURCE_PRIORITY, type UnifiedTrack, fuzzyTrackKey } from '../model/UnifiedTrack.js';

// ---------------------------------------------------------------------------
// Ranking
// ---------------------------------------------------------------------------

/**
 * Pick the canonical track from a group of dupes. Returns the lowest-numbered
 * (highest-priority) source per `TRACK_SOURCE_PRIORITY`. Ties broken by:
 *   1. tracks with `artworkUrl` win
 *   2. tracks with `durationMs > 0` win
 *   3. tracks with `isrc` win
 *   4. otherwise first-seen wins (stable)
 */
function pickCanonical(group: UnifiedTrack[]): UnifiedTrack {
  if (group.length === 1) return group[0];
  return [...group].sort((a, b) => {
    const ap = TRACK_SOURCE_PRIORITY[a.source] ?? 99;
    const bp = TRACK_SOURCE_PRIORITY[b.source] ?? 99;
    if (ap !== bp) return ap - bp;

    // Same source priority: prefer the one with artwork
    const aArt = a.artworkUrl ? 1 : 0;
    const bArt = b.artworkUrl ? 1 : 0;
    if (aArt !== bArt) return bArt - aArt;

    // Then duration > 0
    const aDur = a.durationMs > 0 ? 1 : 0;
    const bDur = b.durationMs > 0 ? 1 : 0;
    if (aDur !== bDur) return bDur - aDur;

    // Then ISRC
    const aIsrc = a.isrc ? 1 : 0;
    const bIsrc = b.isrc ? 1 : 0;
    return bIsrc - aIsrc;
  })[0];
}

// ---------------------------------------------------------------------------
// Public dedupe
// ---------------------------------------------------------------------------

/**
 * Deduplicate a list of UnifiedTracks coming from multiple sources.
 *
 * Pass 1: group by ISRC when present, collapse each group to its canonical track
 * Pass 2: group remaining tracks by (normalized title, normalized artist)
 *
 * Stable order: the first occurrence of each canonical track in the input
 * decides relative ordering in the output. Within a group, the canonical
 * pick is per `pickCanonical` (source priority + tie-breakers).
 */
export function dedupeUnifiedTracks(tracks: UnifiedTrack[]): UnifiedTrack[] {
  // Map: dedupe key -> Track[] (preserving insertion order)
  const groups = new Map<string, UnifiedTrack[]>();
  const keyForIndex: string[] = [];

  for (const t of tracks) {
    const key = t.isrc ? `isrc:${t.isrc}` : `fuzzy:${fuzzyTrackKey(t)}`;
    const existing = groups.get(key);
    if (existing) {
      existing.push(t);
    } else {
      groups.set(key, [t]);
      keyForIndex.push(key);
    }
  }

  const out: UnifiedTrack[] = [];
  for (const key of keyForIndex) {
    const group = groups.get(key);
    if (!group) continue; // defensive — never hit
    out.push(pickCanonical(group));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ranking — used after dedupe to produce the `merged` array
// ---------------------------------------------------------------------------

/**
 * Sort deduped tracks for the federated `merged` result list.
 *
 * Ranking signal blend:
 *   1. Tracks the user can play (have streamUrl OR videoId) win.
 *   2. Within playable: source priority (local > apple > archive > jamendo > ...)
 *   3. Then tracks with non-zero duration (filters out stub-only IA hits)
 *   4. Then tracks with artwork
 *   5. Stable by input order
 */
export function rankUnifiedTracks(tracks: UnifiedTrack[]): UnifiedTrack[] {
  return [...tracks]
    .map((track, idx) => ({ track, idx }))
    .sort((a, b) => {
      const aPlay = a.track.streamUrl || a.track.videoId ? 1 : 0;
      const bPlay = b.track.streamUrl || b.track.videoId ? 1 : 0;
      if (aPlay !== bPlay) return bPlay - aPlay;

      const aPri = TRACK_SOURCE_PRIORITY[a.track.source] ?? 99;
      const bPri = TRACK_SOURCE_PRIORITY[b.track.source] ?? 99;
      if (aPri !== bPri) return aPri - bPri;

      const aDur = a.track.durationMs > 0 ? 1 : 0;
      const bDur = b.track.durationMs > 0 ? 1 : 0;
      if (aDur !== bDur) return bDur - aDur;

      const aArt = a.track.artworkUrl ? 1 : 0;
      const bArt = b.track.artworkUrl ? 1 : 0;
      if (aArt !== bArt) return bArt - aArt;

      return a.idx - b.idx;
    })
    .map(({ track }) => track);
}
