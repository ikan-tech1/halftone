/**
 * useConcerts — single source of truth for the live concert feed on
 * /concerts (HALFTONE_SPEC.md §4.9).
 *
 * Flow:
 *   1. Try /api/concerts with the user's lat/lng (if geolocated) or a sane
 *      NYC default. The Edge endpoint already returns `degraded: true`
 *      when no Bandsintown key is set, so the UI doesn't need to know
 *      about the key directly.
 *   2. If the API returns concerts → map them onto our UI Concert shape.
 *   3. If the API is degraded → expose `degraded: true` so the route can
 *      switch to the editorial empty-state + live-recordings fallback.
 *
 * No retries on a 304/304-ish — the empty state IS the experience when
 * the source isn't wired. Pull-to-refresh / explicit retry is honoured.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { explainApiBase } from '../../utils/explain-api-base';
import type { Concert } from './types';

const PALETTE = ['#5B1A1A', '#1E3FFF', '#3B0F4A', '#E2A93B', '#FF4D2E', '#0B0A07'];

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function bandsintownFallbackUrl(artist: string): string {
  return `https://www.bandsintown.com/?artist=${encodeURIComponent(artist)}`;
}

interface ApiConcertResult {
  artistId?: string;
  artistName?: string;
  venue?: string;
  city?: string;
  date?: string;
  doorsTime?: string;
  url?: string;
  thumbUrl?: string;
  artistPhotoUrl?: string;
  affinityScore?: number;
  distanceMi?: number;
  genres?: string[];
}

interface ApiConcertsResponse {
  location?: { lat: number; lng: number; radiusMi: number };
  daysAhead?: number;
  concerts?: ApiConcertResult[];
  note?: string;
  degraded?: boolean;
}

interface State {
  loading: boolean;
  error: string | null;
  /** True when /api/concerts returns degraded: true (or 5xx). */
  degraded: boolean;
  concerts: Concert[];
  /** Server note (e.g. "Concert agent runs weekly…") for transparency. */
  note?: string;
}

interface Geo {
  lat: number;
  lng: number;
  /** True when this was the implicit NYC default rather than user geo. */
  isDefault: boolean;
}

/** Soft NYC default so the API returns something useful pre-geolocation. */
const DEFAULT_GEO: Geo = { lat: 40.7128, lng: -74.006, isDefault: true };

function mapApiToConcert(api: ApiConcertResult, idx: number): Concert | null {
  if (!api.artistName || !api.date) return null;
  const slug = slugify(api.artistName);
  return {
    id: `${slug}::${api.date}`,
    artist: api.artistName,
    artistPhotoUrl: api.artistPhotoUrl ?? api.thumbUrl,
    venue: api.venue ?? 'Unannounced venue',
    city: api.city ?? '',
    date: api.date,
    doors: api.doorsTime,
    ticketsUrl: api.url ?? bandsintownFallbackUrl(api.artistName),
    accent: PALETTE[idx % PALETTE.length] ?? '#1E3FFF',
    genres: api.genres,
    distanceMi: api.distanceMi,
    matchScore:
      typeof api.affinityScore === 'number'
        ? Math.max(0, Math.min(1, api.affinityScore))
        : undefined,
  };
}

export function useConcerts(): State & { retry: () => void } {
  const [geo, setGeo] = useState<Geo>(DEFAULT_GEO);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<State>({
    loading: true,
    error: null,
    degraded: false,
    concerts: [],
  });

  // Try geolocation once on mount. If it fails or the user denies, we
  // silently fall back to the NYC default — never blocks the render.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude, isDefault: false });
      },
      () => {
        /* keep default */
      },
      { timeout: 4000, maximumAge: 60 * 60 * 1000 },
    );
  }, []);

  useEffect(() => {
    // Reference `tick` so it's a real read dependency, not just an array filler.
    // Incrementing `tick` via retry() must re-run this fetch.
    void tick;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    (async () => {
      try {
        const base = explainApiBase();
        const url = `${base}/concerts?lat=${geo.lat}&lng=${geo.lng}&radiusMi=100&daysAhead=90`;
        const resp = await fetch(url, { signal: controller.signal });
        if (!resp.ok) {
          // Treat any 4xx/5xx as degraded so the empty-state path renders
          setState({ loading: false, error: null, degraded: true, concerts: [] });
          return;
        }
        const data = (await resp.json()) as ApiConcertsResponse;
        if (controller.signal.aborted) return;

        const mapped = (data.concerts ?? [])
          .map((c, idx) => mapApiToConcert(c, idx))
          .filter((c): c is Concert => c !== null);

        setState({
          loading: false,
          error: null,
          degraded: data.degraded === true || mapped.length === 0,
          concerts: mapped,
          note: data.note,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Concerts unavailable';
        // Network failures surface the editorial error state — but only
        // when we have NO concerts already; otherwise keep what we had.
        setState((prev) =>
          prev.concerts.length > 0
            ? { ...prev, loading: false }
            : { loading: false, error: message, degraded: true, concerts: [] },
        );
      }
    })();

    return () => controller.abort();
  }, [geo.lat, geo.lng, tick]);

  const retry = useCallback(() => setTick((t) => t + 1), []);

  return useMemo(() => ({ ...state, retry }), [state, retry]);
}
