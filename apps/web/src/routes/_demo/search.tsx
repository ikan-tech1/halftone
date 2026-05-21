/**
 * Unified search smoke route.
 *
 * BUILD_PLAN.md acceptance gate #7:
 *   "Unified search returns merged results from all connected providers
 *    within 300ms p95."
 *
 * This route exercises unifiedSearch() with Archive and any connected providers.
 */

import { ArchiveProvider, SubsonicProvider, unifiedSearch } from '@halftone/catalog';
import type { UnifiedSearchResult } from '@halftone/catalog';
import { useState } from 'react';

const archiveProvider = new ArchiveProvider();
const subsonicProvider = new SubsonicProvider();

export default function SearchDemoRoute() {
  const [query, setQuery] = useState('Grateful Dead');
  const [result, setResult] = useState<UnifiedSearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function runSearch() {
    setLoading(true);
    try {
      const r = await unifiedSearch(query, [archiveProvider, subsonicProvider], {
        timeoutMs: 280,
        limit: 25,
      });
      setResult(r);
    } finally {
      setLoading(false);
    }
  }

  const gatePass = result ? result.totalMs < 300 : false;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-mono text-sm">
      <h1 className="text-xl font-bold mb-2">Unified Search — Smoke Route</h1>
      <p className="text-zinc-400 mb-6">BUILD_PLAN.md gate #7 · p95 &lt; 300ms</p>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-2"
          placeholder="Search query..."
          onKeyDown={(e) => e.key === 'Enter' && runSearch()}
        />
        <button
          type="button"
          onClick={runSearch}
          disabled={loading}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 rounded"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {result && (
        <>
          <div className="flex gap-4 mb-6">
            <div
              className={`px-4 py-3 rounded text-center ${gatePass ? 'bg-green-900' : 'bg-yellow-900'}`}
            >
              <div className="text-2xl font-bold">{result.totalMs}ms</div>
              <div className="text-xs">{gatePass ? 'GATE PASS ✓' : 'ABOVE TARGET (300ms)'}</div>
            </div>
            <div className="px-4 py-3 rounded bg-zinc-900 text-center">
              <div className="text-2xl font-bold">{result.tracks.length}</div>
              <div className="text-xs text-zinc-400">Merged Tracks</div>
            </div>
            <div className="px-4 py-3 rounded bg-zinc-900 text-center">
              <div className="text-2xl font-bold">{result.providerStats.length}</div>
              <div className="text-xs text-zinc-400">Providers Hit</div>
            </div>
          </div>

          <div className="mb-4">
            <h2 className="text-xs text-zinc-400 mb-2">Provider Stats</h2>
            {result.providerStats.map((stat) => (
              <div key={stat.providerId} className="flex gap-3 text-xs mb-1">
                <span className="text-zinc-300 w-24">{stat.providerId}</span>
                <span className="text-zinc-500">{stat.durationMs}ms</span>
                <span className="text-zinc-400">{stat.hitCount} hits</span>
                {stat.error && <span className="text-red-400">{stat.error}</span>}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {result.tracks.map((track, i) => (
              <div key={track.id} className="flex items-center gap-4 p-3 bg-zinc-900 rounded">
                <span className="text-zinc-500 w-6">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{track.title}</div>
                  <div className="text-zinc-400 text-xs truncate">{track.artist}</div>
                </div>
                <div className="flex gap-1">
                  {track.sources.map((s) => (
                    <span
                      key={s.providerId}
                      className="px-1.5 py-0.5 rounded text-xs bg-zinc-800 text-zinc-400"
                    >
                      {s.providerId}
                    </span>
                  ))}
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    track.capabilities.canVisualize
                      ? 'bg-green-900 text-green-300'
                      : 'bg-red-900 text-red-300'
                  }`}
                >
                  {track.capabilities.canVisualize ? 'VIZ' : 'META'}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
