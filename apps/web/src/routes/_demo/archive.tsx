/**
 * Internet Archive smoke route.
 *
 * BUILD_PLAN.md acceptance gate #3:
 *   "Internet Archive provider returns top results for 'Grateful Dead 1977';
 *    playback works in the browser with CORS-clean source."
 *
 * VISION.md non-negotiable #4:
 *   "A real visualizer that reacts. For tracks we control (Internet Archive),
 *    butterchurn + the Three.js dual-engine pulls FFT off our AudioGraph singleton."
 *
 * This route proves:
 *   1. ArchiveProvider.searchItems('Grateful Dead 1977') returns results
 *   2. CORS-clean stream URL is resolved
 *   3. The AudioGraph can attach to the audio element (crossOriginAnonymous: true)
 *   4. FFT bytes are non-zero (visualizer-reactivity test)
 *
 * canVisualize = true for all Archive tracks.
 */

import { ArchiveProvider } from '@halftone/catalog';
import type { Track } from '@halftone/catalog';
import { useEffect, useRef, useState } from 'react';

const provider = new ArchiveProvider();

interface FFTState {
  bass: number;
  mid: number;
  treb: number;
  beat: boolean;
}

export default function ArchiveDemoRoute() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState<Track | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fftState, setFftState] = useState<FFTState>({ bass: 0, mid: 0, treb: 0, beat: false });
  const [corsClean, setCorsClean] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const rafRef = useRef<number>(0);

  async function search() {
    setLoading(true);
    setError(null);
    try {
      const results = await provider.searchItems('Grateful Dead 1977', 8);
      setTracks(results.slice(0, 10));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }

  async function playTrack(track: Track) {
    try {
      const handle = await provider.resolveStream(track);
      if (handle.kind !== 'mediaElement') return;

      const audio = audioRef.current;
      if (!audio) return;

      // Failure-mode fix #1: set crossOrigin BEFORE src
      audio.crossOrigin = 'anonymous';
      audio.src = handle.url;
      audio.load();
      await audio.play();

      setPlaying(track);
      setCorsClean(true);
      setError(null);

      // Attach to AudioGraph for FFT
      try {
        const { AudioGraph } = await import('@halftone/audio');
        const graph = AudioGraph.get();
        await graph.attach(audio);
        await graph.resume();

        // Start FFT polling
        const tick = () => {
          graph.tick();
          const f = graph.features;
          setFftState({ bass: f.bass, mid: f.mid, treb: f.treb, beat: f.beat });
          rafRef.current = requestAnimationFrame(tick);
        };
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(tick);
      } catch (audioErr) {
        // AudioGraph not available in test env — show CORS-clean status only
        console.warn('AudioGraph not available:', audioErr);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Playback failed');
      setCorsClean(false);
    }
  }

  function stopPlayback() {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.src = '';
    }
    cancelAnimationFrame(rafRef.current);
    setPlaying(null);
    setFftState({ bass: 0, mid: 0, treb: 0, beat: false });
  }

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const barColor = (v: number) =>
    v > 0.7 ? 'bg-red-500' : v > 0.4 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-mono text-sm">
      <h1 className="text-xl font-bold mb-2">Internet Archive — Smoke Route</h1>
      <p className="text-zinc-400 mb-2">
        BUILD_PLAN.md gate #3 · VISION.md non-negotiable #4 (visualizer-reactivity test)
      </p>
      <p className="text-zinc-500 text-xs mb-6">
        Query: "Grateful Dead 1977" · CORS-clean · canVisualize = true
      </p>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        <button
          type="button"
          onClick={search}
          disabled={loading}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search "Grateful Dead 1977"'}
        </button>
        {playing && (
          <button
            type="button"
            onClick={stopPlayback}
            className="px-4 py-2 bg-red-900 hover:bg-red-800 rounded"
          >
            Stop
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-950 border border-red-800 rounded p-3 mb-6 text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Status badges */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <span
          className={`px-3 py-1 rounded text-xs font-bold ${
            corsClean ? 'bg-green-900 text-green-300' : 'bg-zinc-800 text-zinc-500'
          }`}
        >
          {corsClean ? 'CORS-CLEAN' : 'NOT PLAYING'}
        </span>
        {playing && (
          <span className="px-3 py-1 rounded text-xs font-bold bg-purple-900 text-purple-300">
            PLAYING: {playing.title.slice(0, 40)}
          </span>
        )}
      </div>

      {/* FFT Bars — the visualizer reactivity proof */}
      {playing && (
        <div className="mb-8 p-4 bg-zinc-900 rounded">
          <h2 className="text-xs text-zinc-400 mb-3">FFT Data (Real-time — proves canVisualize)</h2>
          <div className="flex gap-4 items-end h-16">
            {/* Bass */}
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 bg-zinc-800 h-14 rounded-t flex items-end overflow-hidden">
                <div
                  className={`w-full rounded-t transition-all ${barColor(fftState.bass)}`}
                  style={{ height: `${fftState.bass * 100}%` }}
                />
              </div>
              <span className="text-xs text-zinc-500">BASS</span>
            </div>
            {/* Mid */}
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 bg-zinc-800 h-14 rounded-t flex items-end overflow-hidden">
                <div
                  className={`w-full rounded-t transition-all ${barColor(fftState.mid)}`}
                  style={{ height: `${fftState.mid * 100}%` }}
                />
              </div>
              <span className="text-xs text-zinc-500">MID</span>
            </div>
            {/* Treb */}
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 bg-zinc-800 h-14 rounded-t flex items-end overflow-hidden">
                <div
                  className={`w-full rounded-t transition-all ${barColor(fftState.treb)}`}
                  style={{ height: `${fftState.treb * 100}%` }}
                />
              </div>
              <span className="text-xs text-zinc-500">TREB</span>
            </div>
            {/* Beat */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full transition-all ${
                  fftState.beat ? 'bg-white scale-110' : 'bg-zinc-700'
                }`}
              />
              <span className="text-xs text-zinc-500">BEAT</span>
            </div>
          </div>
          <p className="text-xs text-zinc-600 mt-2">
            Non-zero values confirm Web Audio AnalyserNode is receiving real PCM (CORS-clean URL +
            crossOrigin=anonymous before src assignment)
          </p>
        </div>
      )}

      {/* Track list */}
      {tracks.length > 0 && (
        <section>
          <h2 className="text-base font-bold mb-3 text-zinc-300">Results ({tracks.length})</h2>
          <div className="space-y-2">
            {tracks.map((track, i) => (
              <div key={track.id} className="flex items-center gap-4 p-3 bg-zinc-900 rounded">
                <span className="text-zinc-500 w-6">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{track.title}</div>
                  <div className="text-zinc-400 text-xs truncate">{track.artist}</div>
                  <div className="text-zinc-600 text-xs">
                    {track.sources[0]?.streamUrl ? '✓ URL resolved' : '⌛ lazy-resolved on play'}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-xs bg-green-900 text-green-300">VIZ</span>
                <button
                  type="button"
                  onClick={() => playTrack(track)}
                  disabled={playing?.id === track.id}
                  className="px-3 py-1 bg-purple-800 hover:bg-purple-700 disabled:opacity-50 rounded text-xs"
                >
                  {playing?.id === track.id ? 'Playing' : 'Play'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Hidden audio element — dev smoke route, no captions needed */}
      {/* biome-ignore lint/a11y/useMediaCaption: smoke route audio element, not user-facing */}
      <audio ref={audioRef} className="hidden" preload="none" />

      <div className="text-zinc-600 text-xs mt-8">
        <p>All archive.org downloads serve Access-Control-Allow-Origin: * headers.</p>
        <p>crossOrigin is set BEFORE src (failure-mode fix #1 from 03-visualizers.md §5).</p>
      </div>
    </div>
  );
}
