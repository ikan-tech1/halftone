/**
 * useAIPlaylist — AI-3 hook
 *
 * Generates title + cover proposals for a playlist once the user has added
 * 5+ tracks. Each call is cached by content hash on the API side; this hook
 * adds session-level memo on top so multiple components watching the same
 * track list don't re-fetch.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiFetchError, apiFetch } from './api-base';
import { explainApiBase } from './explain-api-base';

export interface PlaylistTrackHint {
  id?: string;
  title: string;
  artist: string;
  artworkUrl?: string;
  vibrant?: string;
  mood?: string;
  era?: string;
  genre?: string;
  energy?: number;
}

export interface PlaylistTitleProposal {
  title: string;
  tagline: string;
}

interface ImageCover {
  kind: 'image';
  url: string;
  prompt: string;
}

interface ProceduralCover {
  kind: 'procedural';
  palette: readonly [string, string, string];
  halftone: 'tight' | 'medium' | 'loose';
  composition: 'stack' | 'crescent' | 'split' | 'orb';
}

export type CoverProposal = ImageCover | ProceduralCover;

export interface AIPlaylistProposals {
  titles: PlaylistTitleProposal[];
  covers: CoverProposal[];
}

const MIN_TRACKS = 5;

function trackListKey(tracks: PlaylistTrackHint[]): string {
  return tracks
    .map((t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}`)
    .sort()
    .join('|');
}

const memCache = new Map<string, AIPlaylistProposals>();

export function useAIPlaylist(tracks: PlaylistTrackHint[]): {
  proposals: AIPlaylistProposals | null;
  loading: boolean;
  error: string | null;
  regenerate: () => void;
  /** Whether the playlist has enough tracks for AI proposals */
  ready: boolean;
} {
  const ready = tracks.length >= MIN_TRACKS;
  const key = trackListKey(tracks);

  const [proposals, setProposals] = useState<AIPlaylistProposals | null>(() =>
    ready ? (memCache.get(key) ?? null) : null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reqIdRef = useRef(0);

  const fetchProposals = useCallback(
    async (forceRefresh = false) => {
      if (!ready) {
        setProposals(null);
        return;
      }
      if (!forceRefresh) {
        const hit = memCache.get(key);
        if (hit) {
          setProposals(hit);
          return;
        }
      }
      const myReqId = ++reqIdRef.current;
      setLoading(true);
      setError(null);

      const base = explainApiBase();
      const placeholderTitle = tracks[0]?.title ?? 'Untitled mix';

      try {
        // Title + cover requested in parallel — they have independent KV keys
        const [titleResult, coverResult] = await Promise.allSettled([
          apiFetch<{ proposals: PlaylistTitleProposal[] }>(`${base}/playlist/title`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tracks }),
          }),
          apiFetch<{ proposals: CoverProposal[] }>(`${base}/playlist/cover`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: placeholderTitle, tracks }),
          }),
        ]);

        if (myReqId !== reqIdRef.current) return;

        const titles =
          titleResult.status === 'fulfilled' ? (titleResult.value.proposals ?? []) : [];
        const covers =
          coverResult.status === 'fulfilled' ? (coverResult.value.proposals ?? []) : [];

        if (titles.length === 0 && covers.length === 0) {
          const firstError = titleResult.status === 'rejected' ? titleResult.reason : null;
          const isDegraded =
            firstError instanceof ApiFetchError &&
            (firstError.degraded || firstError.code === 'TIMEOUT');
          throw isDegraded
            ? new ApiFetchError('AI is warming up', 503, 'DEGRADED', true)
            : new Error('No proposals returned');
        }

        const next: AIPlaylistProposals = { titles, covers };
        memCache.set(key, next);
        setProposals(next);
      } catch (err) {
        if (myReqId !== reqIdRef.current) return;
        const isDegraded = err instanceof ApiFetchError && err.degraded;
        setError(
          isDegraded
            ? 'AI is warming up — titles and covers will appear in a moment'
            : err instanceof Error
              ? err.message
              : 'Could not load proposals',
        );
        // Soft fallback so the picker always has something to show
        if (!proposals) {
          setProposals({
            titles: [
              { title: 'Late-night kitchen wandering', tagline: 'for the 2am stretch' },
              { title: 'A quiet preview', tagline: 'mostly slow, mostly soft' },
              { title: placeholderTitle, tagline: 'because of where it starts' },
            ],
            covers: [
              {
                kind: 'procedural',
                palette: ['#E2A93B', '#1E3FFF', '#0B0A07'] as const,
                halftone: 'medium',
                composition: 'crescent',
              },
              {
                kind: 'procedural',
                palette: ['#FF4D2E', '#3B0F4A', '#F4EFE6'] as const,
                halftone: 'tight',
                composition: 'split',
              },
              {
                kind: 'procedural',
                palette: ['#5B1A1A', '#C8FF00', '#0B0A07'] as const,
                halftone: 'loose',
                composition: 'orb',
              },
            ],
          });
        }
      } finally {
        if (myReqId === reqIdRef.current) setLoading(false);
      }
    },
    // proposals intentionally omitted: included only for the offline fallback,
    // and we don't want this callback to re-fire on every proposals change.
    [ready, key, tracks],
  );

  useEffect(() => {
    if (!ready) return;
    void fetchProposals(false);
  }, [ready, fetchProposals]);

  return {
    proposals,
    loading,
    error,
    ready,
    regenerate: () => void fetchProposals(true),
  };
}
