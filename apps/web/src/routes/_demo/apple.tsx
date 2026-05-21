/**
 * Apple MusicKit JS smoke route.
 *
 * BUILD_PLAN.md acceptance gate #1:
 *   "Apple MusicKit JS wraps cleanly: sign in, list library, play a track,
 *    get audio features. Verified by a apps/web/src/routes/_demo/apple.tsx smoke route."
 *
 * This is a developer smoke screen — not a production UI.
 * Rendered at /dev/apple (configured via the app router if used, or
 * by direct navigation in dev mode).
 *
 * NOTE: Requires VITE_APPLE_DEVELOPER_TOKEN to be set.
 * The developer token is an ES256 JWT signed server-side (services/api).
 * For local dev, generate one using:
 *   pnpm run gen-apple-token  (scripts/gen-apple-token.ts)
 */

import type { Track } from '@halftone/catalog';
import { type MKInstance, musicKitClient } from '@halftone/data';
import type { JSX } from 'react';
import { useEffect, useState } from 'react';

interface DemoState {
  status: 'idle' | 'booting' | 'booted' | 'authorizing' | 'authorized' | 'error';
  error?: string;
  instance?: MKInstance;
  librarySongs: Record<string, unknown>[];
  searchResults: Track[];
  audioFeatures?: Record<string, unknown>;
  currentTrack?: { title: string; artist: string };
  isPlaying: boolean;
}

// ---------------------------------------------------------------------------
// Helpers to adapt MusicKit song attributes to our Track model
// ---------------------------------------------------------------------------

function mkSongToTrack(song: unknown): Track | null {
  if (!song || typeof song !== 'object') return null;
  const s = song as Record<string, unknown>;
  const attrs = (s.attributes ?? {}) as Record<string, unknown>;
  const artworkObj = attrs.artwork as Record<string, unknown> | undefined;
  const artworkUrl = artworkObj?.url
    ? String(artworkObj.url).replace('{w}', '1024').replace('{h}', '1024')
    : undefined;
  return {
    id: crypto.randomUUID(),
    title: String(attrs.name ?? 'Unknown'),
    artist: String(attrs.artistName ?? 'Unknown'),
    album: String(attrs.albumName ?? ''),
    durationMs: typeof attrs.durationInMillis === 'number' ? attrs.durationInMillis : 0,
    artworkUrl,
    isrc: typeof attrs.isrc === 'string' ? attrs.isrc : undefined,
    sources: [
      {
        providerId: 'apple',
        externalId: String(s.id ?? ''),
        streamUrl: null,
        capabilities: {
          canVisualize: false,
          isDrm: true,
          canScrobble: true,
          canSeek: true,
          isCorsClean: false,
          isLossless: true,
          canSeparate: false,
          maxBitrateKbps: null,
        },
        priority: 0,
      },
    ],
    capabilities: {
      canVisualize: false,
      isDrm: true,
      canScrobble: true,
      canSeek: true,
      isCorsClean: false,
      isLossless: true,
      canSeparate: false,
      maxBitrateKbps: null,
    },
  };
}

export default function AppleDemoRoute(): JSX.Element {
  const [state, setState] = useState<DemoState>({
    status: 'idle',
    librarySongs: [],
    searchResults: [],
    isPlaying: false,
  });

  const developerToken = import.meta.env.VITE_APPLE_DEVELOPER_TOKEN as string | undefined;

  async function boot() {
    if (!developerToken) {
      setState((s) => ({
        ...s,
        status: 'error',
        error: 'VITE_APPLE_DEVELOPER_TOKEN not set. Generate one via scripts/gen-apple-token.ts',
      }));
      return;
    }
    setState((s) => ({ ...s, status: 'booting' }));
    try {
      const instance = await musicKitClient.boot({ developerToken, appName: 'Halftone Dev' });
      setState((s) => ({ ...s, status: 'booted', instance }));
    } catch (err) {
      setState((s) => ({
        ...s,
        status: 'error',
        error: err instanceof Error ? err.message : 'Unknown error',
      }));
    }
  }

  async function signIn() {
    setState((s) => ({ ...s, status: 'authorizing' }));
    try {
      await musicKitClient.signIn();
      setState((s) => ({ ...s, status: 'authorized' }));
    } catch (err) {
      setState((s) => ({
        ...s,
        status: 'error',
        error: err instanceof Error ? err.message : 'Auth failed',
      }));
    }
  }

  async function loadLibrary() {
    try {
      const songs = await musicKitClient.getLibrarySongs(10);
      setState((s) => ({ ...s, librarySongs: songs as Record<string, unknown>[] }));
    } catch (err) {
      console.error('Library load failed:', err);
    }
  }

  async function searchCatalog(query: string) {
    try {
      const songs = await musicKitClient.search(query, 'songs', 5);
      const tracks = songs.map(mkSongToTrack).filter(Boolean) as Track[];
      setState((s) => ({ ...s, searchResults: tracks }));
    } catch (err) {
      console.error('Search failed:', err);
    }
  }

  async function playTrack(catalogId: string, title: string, artist: string) {
    const mk = musicKitClient.getInstance();
    if (!mk) return;
    try {
      await mk.setQueue({ song: catalogId });
      await mk.play();
      setState((s) => ({ ...s, isPlaying: true, currentTrack: { title, artist } }));
    } catch (err) {
      console.error('Play failed:', err);
    }
  }

  async function getAudioFeatures(catalogId: string) {
    try {
      const features = await musicKitClient.getSongAudioFeatures(catalogId);
      setState((s) => ({ ...s, audioFeatures: features as Record<string, unknown> }));
    } catch (err) {
      console.error('Audio features failed:', err);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-mono text-sm">
      <h1 className="text-xl font-bold mb-2">Apple MusicKit JS — Smoke Route</h1>
      <p className="text-zinc-400 mb-6">
        BUILD_PLAN.md gate #1: sign in → list library → play → audio features
      </p>

      {/* Status badge */}
      <div className="mb-6 flex gap-3 flex-wrap">
        <span
          className={`px-3 py-1 rounded text-xs font-bold ${
            state.status === 'authorized'
              ? 'bg-green-900 text-green-300'
              : state.status === 'error'
                ? 'bg-red-900 text-red-300'
                : 'bg-zinc-800 text-zinc-400'
          }`}
        >
          {state.status.toUpperCase()}
        </span>
        {state.isPlaying && state.currentTrack && (
          <span className="px-3 py-1 rounded text-xs font-bold bg-purple-900 text-purple-300">
            PLAYING: {state.currentTrack.title} — {state.currentTrack.artist}
          </span>
        )}
      </div>

      {/* Error display */}
      {state.error && (
        <div className="bg-red-950 border border-red-800 rounded p-4 mb-6 text-red-300">
          <strong>Error:</strong> {state.error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 flex-wrap mb-8">
        {state.status === 'idle' && (
          <button
            type="button"
            onClick={() => {
              void boot();
            }}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded"
          >
            1. Boot MusicKit JS
          </button>
        )}
        {state.status === 'booted' && (
          <button
            type="button"
            onClick={() => {
              void signIn();
            }}
            className="px-4 py-2 bg-blue-800 hover:bg-blue-700 rounded"
          >
            2. Sign In with Apple
          </button>
        )}
        {state.status === 'authorized' && (
          <>
            <button
              type="button"
              onClick={() => {
                void loadLibrary();
              }}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded"
            >
              3. List Library (10 songs)
            </button>
            <button
              type="button"
              onClick={() => {
                void searchCatalog('Grateful Dead');
              }}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded"
            >
              4. Search &ldquo;Grateful Dead&rdquo;
            </button>
          </>
        )}
      </div>

      {/* Library Songs */}
      {state.librarySongs.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold mb-3 text-zinc-300">
            Library Songs ({state.librarySongs.length})
          </h2>
          <div className="space-y-2">
            {state.librarySongs.slice(0, 10).map((song, i) => {
              const attrs = (song.attributes ?? {}) as Record<string, unknown>;
              const id = String(song.id ?? '');
              const title = String(attrs.name ?? 'Unknown');
              const artist = String(attrs.artistName ?? 'Unknown');
              return (
                <div key={i} className="flex items-center gap-4 p-3 bg-zinc-900 rounded">
                  <span className="text-zinc-500 w-6">{i + 1}</span>
                  <div className="flex-1">
                    <div className="font-medium">{title}</div>
                    <div className="text-zinc-400 text-xs">{artist}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void playTrack(id, title, artist);
                    }}
                    className="px-3 py-1 bg-purple-800 hover:bg-purple-700 rounded text-xs"
                  >
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void getAudioFeatures(id);
                    }}
                    className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-xs"
                  >
                    Features
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search Results */}
      {state.searchResults.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold mb-3 text-zinc-300">Search Results</h2>
          <div className="space-y-2">
            {state.searchResults.map((track, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-zinc-900 rounded">
                <span className="text-zinc-500 w-6">{i + 1}</span>
                <div className="flex-1">
                  <div className="font-medium">{track.title}</div>
                  <div className="text-zinc-400 text-xs">{track.artist}</div>
                  {track.isrc && <div className="text-zinc-600 text-xs">ISRC: {track.isrc}</div>}
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    track.capabilities.canVisualize
                      ? 'bg-green-900 text-green-300'
                      : 'bg-red-900 text-red-300'
                  }`}
                >
                  {track.capabilities.canVisualize ? 'VIZ' : 'DRM'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void playTrack(track.sources[0].externalId, track.title, track.artist);
                  }}
                  className="px-3 py-1 bg-purple-800 hover:bg-purple-700 rounded text-xs"
                >
                  Play
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Audio Features */}
      {state.audioFeatures && (
        <section className="mb-8">
          <h2 className="text-base font-bold mb-3 text-zinc-300">Audio Features</h2>
          <pre className="bg-zinc-900 p-4 rounded text-xs overflow-auto text-green-300">
            {JSON.stringify(state.audioFeatures, null, 2)}
          </pre>
        </section>
      )}

      <div className="text-zinc-600 text-xs mt-8">
        <p>Capabilities legend:</p>
        <p>VIZ = canVisualize (real FFT) | DRM = canVisualize=false (metadata mode)</p>
        <p>Apple tracks are always DRM — visualizer uses Spotify audio-analysis simulation.</p>
      </div>
    </div>
  );
}
