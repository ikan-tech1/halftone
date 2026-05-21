/**
 * useLiveRecordings — fallback feed for /concerts when no Bandsintown key
 * is configured (HALFTONE_SPEC.md §4.9 "Without Bandsintown key").
 *
 * Hits the existing /api/search?source=etree path (live-recording collection
 * on Internet Archive) for the user's top artists. Returns up to 3 cards
 * per artist so the screen never feels empty.
 *
 * Always aborts in-flight requests on artist-list change to avoid stale
 * results racing into state.
 */

import { useEffect, useMemo, useState } from 'react';
import { explainApiBase } from '../../utils/explain-api-base';
import type { LiveRecording } from './types';

interface UnifiedTrackHit {
  id?: string;
  source?: string;
  title?: string;
  artist?: string;
  year?: number;
  streamUrl?: string;
  artworkUrl?: string;
}

interface ArchiveSearchResponse {
  /** Merged + deduped hits (preferred field). */
  merged?: UnifiedTrackHit[];
  /** Legacy alias for `merged`. */
  results?: UnifiedTrackHit[];
}

const PALETTE = ['#5B1A1A', '#1E3FFF', '#3B0F4A', '#E2A93B', '#FF4D2E', '#0B0A07'];

function recAccent(idx: number): string {
  return PALETTE[idx % PALETTE.length] ?? '#1E3FFF';
}

function dedupeBySlug(items: LiveRecording[]): LiveRecording[] {
  const seen = new Set<string>();
  const out: LiveRecording[] = [];
  for (const item of items) {
    if (seen.has(item.iaIdentifier)) continue;
    seen.add(item.iaIdentifier);
    out.push(item);
  }
  return out;
}

interface State {
  loading: boolean;
  error: string | null;
  recordings: LiveRecording[];
}

export function useLiveRecordings(
  artists: ReadonlyArray<{ name: string }>,
  options: { perArtist?: number; enabled?: boolean } = {},
): State {
  const enabled = options.enabled ?? true;
  const perArtist = options.perArtist ?? 3;
  const [state, setState] = useState<State>({ loading: false, error: null, recordings: [] });

  // Stable join-key + memoised slice keyed on the join — re-runs the effect
  // only when the artist NAMES change, not on every parent rerender that
  // produces a new array reference.
  const artistKey = artists
    .slice(0, 5)
    .map((a) => a.name)
    .join('|');
  const artistNames = useMemo(() => artistKey.split('|').filter((s) => s.length > 0), [artistKey]);

  useEffect(() => {
    if (!enabled || artistNames.length === 0) {
      setState({ loading: false, error: null, recordings: [] });
      return;
    }

    const controller = new AbortController();
    setState({ loading: true, error: null, recordings: [] });

    (async () => {
      try {
        const base = explainApiBase();
        // Fire all per-artist requests in parallel — debounced is unnecessary
        // because the artist list only changes when the library does.
        const settled = await Promise.allSettled(
          artistNames.map(async (name, artistIdx) => {
            const url = `${base}/search?q=${encodeURIComponent(name)}&sources=archive&limit=${perArtist}`;
            const resp = await fetch(url, { signal: controller.signal });
            if (!resp.ok) return [] as LiveRecording[];
            const data = (await resp.json()) as ArchiveSearchResponse;
            const items = data.merged ?? data.results ?? [];
            return items.slice(0, perArtist).map<LiveRecording>((hit, hitIdx) => {
              // UnifiedTrack ids look like 'ia:gd77-05-08' — strip the prefix
              // for the archive.org URL.
              const rawId = hit.id ?? `${name}-${hitIdx}`;
              const iaIdent = rawId.startsWith('ia:') ? rawId.slice(3) : rawId;
              return {
                id: rawId,
                iaIdentifier: iaIdent,
                title: hit.title ?? 'Untitled live recording',
                artist: hit.artist ?? name,
                year: hit.year,
                externalUrl: iaIdent.includes(':')
                  ? `https://archive.org/search?query=${encodeURIComponent(name)}&and[]=collection:etree`
                  : `https://archive.org/details/${encodeURIComponent(iaIdent)}`,
                accent: recAccent(artistIdx * perArtist + hitIdx),
              };
            });
          }),
        );

        if (controller.signal.aborted) return;

        const flat = settled.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
        setState({ loading: false, error: null, recordings: dedupeBySlug(flat) });
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Could not load live recordings';
        setState({ loading: false, error: message, recordings: [] });
      }
    })();

    return () => controller.abort();
  }, [enabled, perArtist, artistNames]);

  return state;
}
