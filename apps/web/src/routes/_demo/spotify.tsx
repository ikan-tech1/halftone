/**
 * Spotify read-only smoke route.
 *
 * BUILD_PLAN.md acceptance gate #6:
 *   "Spotify read-only flow: import a public Spotify playlist into Halftone;
 *    library shows 80%+ resolved tracks across Apple+Archive providers."
 *
 * This route proves:
 *   1. Spotify OAuth read-only token (set via env or paste) works
 *   2. importPlaylist() fetches track stubs with ISRCs
 *   3. resolveSpotifyImport() cross-matches against Archive provider
 *   4. Resolution rate >= 80% on a well-known public playlist
 *
 * NO STREAMING. NO WEB PLAYBACK SDK. Read-only import only.
 */

import { SpotifyReadOnlyProvider } from '@halftone/catalog';
import { ArchiveProvider } from '@halftone/catalog';
import { resolveSpotifyImport } from '@halftone/catalog';
import type { Track } from '@halftone/catalog';
import type { ResolveImportResult } from '@halftone/catalog';
import { useState } from 'react';

const spotifyProvider = new SpotifyReadOnlyProvider();
const archiveProvider = new ArchiveProvider();

export default function SpotifyDemoRoute() {
  const [token, setToken] = useState('');
  const [playlistId, setPlaylistId] = useState('37i9dQZF1DXcBWIGoYBM5M'); // Today's Top Hits (public)
  const [importedTracks, setImportedTracks] = useState<Track[]>([]);
  const [archiveTracks, setArchiveTracks] = useState<Track[]>([]);
  const [resolveResult, setResolveResult] = useState<ResolveImportResult | null>(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  async function runImport() {
    if (!token) {
      setStatus('Paste a Spotify access token first.');
      return;
    }
    setLoading(true);
    setStatus('');
    try {
      // Configure provider
      spotifyProvider.configure({
        accessToken: token,
        expiresAt: Date.now() + 3600 * 1000,
      });

      // Step 1: Import playlist stubs
      setStatus('Importing playlist from Spotify...');
      const stubs = await spotifyProvider.importPlaylist(playlistId);
      setImportedTracks(stubs);
      setStatus(`Imported ${stubs.length} track stubs from Spotify.`);

      // Step 2: Fetch archive catalog for the same artists as cross-reference
      // (In production this queries Meilisearch + Apple + Archive in parallel)
      setStatus('Fetching Archive catalog for cross-reference...');
      const artistNames = [...new Set(stubs.map((t) => t.artist))].slice(0, 5);
      const archiveResults: Track[] = [];
      for (const artist of artistNames) {
        const results = await archiveProvider.searchItems(artist, 5);
        archiveResults.push(...results);
      }
      setArchiveTracks(archiveResults);

      // Step 3: Resolve
      setStatus('Resolving imported tracks against Archive catalog...');
      const result = resolveSpotifyImport(stubs, archiveResults);
      setResolveResult(result);
      setStatus(
        `Done. ${result.resolved.length}/${stubs.length} resolved (${(result.resolutionRate * 100).toFixed(1)}%)`,
      );
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : 'unknown'}`);
    } finally {
      setLoading(false);
    }
  }

  const resolutionPct = resolveResult ? resolveResult.resolutionRate * 100 : 0;
  const gatePass = resolutionPct >= 80;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-mono text-sm">
      <h1 className="text-xl font-bold mb-2">Spotify Read-Only — Smoke Route</h1>
      <p className="text-zinc-400 mb-1">
        BUILD_PLAN.md gate #6 · Import playlist → resolve to Apple+Archive providers
      </p>
      <div className="text-red-400 text-xs mb-6 border border-red-900 bg-red-950/30 rounded p-3">
        STREAMING IS BANNED. WEB PLAYBACK SDK IS BANNED. Read-only import only. Scopes:
        user-library-read, playlist-read-private. No streaming scopes requested.
      </div>

      {/* Token input */}
      <div className="mb-4">
        <label className="block text-zinc-400 text-xs mb-1">
          Spotify Access Token (OAuth; get via services/api /auth/spotify)
        </label>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Bearer token..."
          className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm"
        />
      </div>

      <div className="mb-4">
        <label className="block text-zinc-400 text-xs mb-1">Playlist ID</label>
        <input
          type="text"
          value={playlistId}
          onChange={(e) => setPlaylistId(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm"
        />
        <p className="text-zinc-600 text-xs mt-1">Default: "Today's Top Hits" (public)</p>
      </div>

      <button
        type="button"
        onClick={runImport}
        disabled={loading}
        className="px-4 py-2 bg-green-900 hover:bg-green-800 disabled:opacity-50 rounded mb-6"
      >
        {loading ? 'Importing...' : 'Import & Resolve'}
      </button>

      {status && <div className="mb-6 text-zinc-300 text-xs bg-zinc-900 rounded p-3">{status}</div>}

      {/* Resolution rate */}
      {resolveResult && (
        <section className="mb-8">
          <h2 className="text-base font-bold mb-3 text-zinc-300">Resolution Result</h2>
          <div className="flex gap-4 mb-4">
            <div
              className={`px-4 py-3 rounded text-center ${gatePass ? 'bg-green-900' : 'bg-red-900'}`}
            >
              <div className="text-2xl font-bold">{resolutionPct.toFixed(1)}%</div>
              <div className="text-xs">{gatePass ? 'GATE PASS ✓' : 'GATE FAIL — target: 80%'}</div>
            </div>
            <div className="px-4 py-3 rounded bg-zinc-900 text-center">
              <div className="text-2xl font-bold">{resolveResult.resolved.length}</div>
              <div className="text-xs text-zinc-400">Resolved</div>
            </div>
            <div className="px-4 py-3 rounded bg-zinc-900 text-center">
              <div className="text-2xl font-bold">{resolveResult.unresolved.length}</div>
              <div className="text-xs text-zinc-400">Unresolved</div>
            </div>
          </div>

          {/* Resolved tracks */}
          <div className="space-y-1">
            {resolveResult.resolved.slice(0, 20).map((track, i) => (
              <div key={i} className="flex items-center gap-3 p-2 bg-zinc-900 rounded text-xs">
                <span className="text-green-500">✓</span>
                <div className="flex-1">
                  <span className="font-medium">{track.title}</span>
                  <span className="text-zinc-400"> — {track.artist}</span>
                </div>
                <div className="flex gap-1">
                  {track.sources.map((s) => (
                    <span
                      key={s.providerId}
                      className={`px-1.5 py-0.5 rounded text-xs ${
                        s.providerId === 'apple'
                          ? 'bg-blue-900 text-blue-300'
                          : s.providerId === 'archive'
                            ? 'bg-green-900 text-green-300'
                            : 'bg-zinc-700 text-zinc-400'
                      }`}
                    >
                      {s.providerId}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {resolveResult.unresolved.slice(0, 5).map((track, i) => (
              <div
                key={`unresolved-${i}`}
                className="flex items-center gap-3 p-2 bg-zinc-950 rounded text-xs opacity-60"
              >
                <span className="text-red-500">✗</span>
                <div className="flex-1">
                  <span className="font-medium">{track.title}</span>
                  <span className="text-zinc-400"> — {track.artist}</span>
                </div>
                <span className="text-zinc-600">no match</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="text-zinc-600 text-xs mt-8">
        <p>Resolution improves with more providers connected (Apple + Archive + Subsonic).</p>
        <p>ISRC matching is the primary dedup key; fuzzy title+artist is the fallback.</p>
      </div>
    </div>
  );
}
