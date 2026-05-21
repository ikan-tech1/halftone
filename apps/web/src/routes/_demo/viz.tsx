/**
 * _demo/viz — Full-screen visualizer demo route.
 *
 * BUILD_PLAN.md Team 3 acceptance gate:
 *   - Plays a CORS-clean in-tree test track by default (A-6 fix)
 *   - Renders full-screen visualizer at 60fps
 *   - Scene-picker UI (8 scenes)
 *   - Visually reacts to audio (not zero-data fallback)
 *   - prefers-reduced-motion defaults to scene 1 (bars) per WCAG SC 2.3.1
 *   - Idle ambient scene paints from frame 1 even before Play is pressed
 *
 * The ShaderSceneEngine consumes AudioGraph.features (shared reference;
 * never copies typed arrays per 03-visualizers.md §6).
 *
 * A-6: Default audio source is now the in-tree test-track.mp3 so Playwright
 * tests run headless without CORS errors from external CDNs. The dropdown
 * lets developers switch to the Internet Archive Grateful Dead recording.
 */

import { AudioGraph } from '@halftone/audio';
import { SCENE_IDS, SCENE_NAMES, ShaderSceneEngine } from '@halftone/visualizer';
import type { SceneId } from '@halftone/visualizer';
import { useCallback, useEffect, useRef, useState } from 'react';

// ─── Audio source options ─────────────────────────────────────────────────────

/** A-6: In-tree CORS-clean test tone. No network required; works headless. */
const IN_TREE_TRACK_URL = '/test-audio/test-track.mp3';

/** External CORS-clean source from the Internet Archive (Grateful Dead 1977). */
const ARCHIVE_TRACK_URL = 'https://archive.org/download/gd1977-05-08.shnf/gd1977-05-08d01t05.mp3';

type AudioSourceKey = 'in-tree' | 'archive' | 'custom';

const AUDIO_SOURCES: Record<AudioSourceKey, { label: string; url: string | null }> = {
  'in-tree': { label: 'Test tone (in-tree)', url: IN_TREE_TRACK_URL },
  archive: { label: 'Grateful Dead 1977 (Internet Archive)', url: ARCHIVE_TRACK_URL },
  custom: { label: 'Custom URL…', url: null },
};

const TRACK_INFO: Record<AudioSourceKey, { title: string; artistName: string; albumArt: string }> =
  {
    'in-tree': {
      title: 'Halftone Test Tone (A2 + A3 + A4)',
      artistName: 'Generated',
      albumArt: '',
    },
    archive: {
      title: 'Grateful Dead — Live 1977-05-08',
      artistName: 'Grateful Dead',
      albumArt: 'https://archive.org/services/img/gd1977-05-08.shnf',
    },
    custom: { title: 'Custom audio', artistName: 'Unknown', albumArt: '' },
  };

export default function VizDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const engineRef = useRef<ShaderSceneEngine | null>(null);
  const graphRef = useRef<AudioGraph | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentScene, setCurrentScene] = useState<SceneId>('bars');
  const [bass, setBass] = useState(0);
  const [mid, setMid] = useState(0);
  const [treb, setTreb] = useState(0);

  // A-6: Audio source selection — default to in-tree for headless compatibility.
  const [audioSource, setAudioSource] = useState<AudioSourceKey>('in-tree');
  const [customUrl, setCustomUrl] = useState('');

  // Resolve the active URL.
  const activeUrl = audioSource === 'custom' ? customUrl : (AUDIO_SOURCES[audioSource].url ?? '');
  const activeTrackInfo = TRACK_INFO[audioSource];

  // Detect prefers-reduced-motion — default to bars.
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const activeScene: SceneId = prefersReducedMotion ? 'bars' : currentScene;

  // Mount engine on canvas.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ShaderSceneEngine();
    engineRef.current = engine;

    void engine.mount(canvas).then(async () => {
      // Set album art for palette extraction if available.
      if (activeTrackInfo.albumArt) {
        await engine.setTrack(activeTrackInfo.albumArt);
      }
      engine.start();
    });

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Connect AudioGraph features to engine every animation frame.
  useEffect(() => {
    const graph = AudioGraph.get();
    graphRef.current = graph;
    const engine = engineRef.current;
    if (!engine) return;

    engine.setFeatures(graph.features);

    let rafId = 0;
    let uiUpdateFrame = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      graph.tick();

      // Update UI meters every 4 frames (~15Hz) to avoid React reconciliation jank.
      if (++uiUpdateFrame % 4 === 0) {
        setBass(graph.features.bass);
        setMid(graph.features.mid);
        setTreb(graph.features.treb);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Handle play/pause.
  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    const graph = AudioGraph.get();
    if (!audio) return;

    // Failure-mode #2: resume from user gesture.
    await graph.resume();

    if (audio.paused) {
      setIsLoading(true);
      try {
        // Failure-mode #1: AudioGraph.attach() sets crossOrigin='anonymous' BEFORE
        // we assign src — this is the critical ordering that prevents CORS taint.
        // Failure-mode #3: attach() wires source→analyser BEFORE play().
        await graph.attach(audio);
        // A-6: Use the active URL from the source dropdown.
        // For the in-tree track this is a relative path that always works headless.
        if (
          !audio.src ||
          audio.src === window.location.href ||
          audio.getAttribute('data-source') !== audioSource
        ) {
          audio.src = activeUrl;
          audio.setAttribute('data-source', audioSource);
          audio.load();
        }
        await audio.play();
        setIsPlaying(true);
        setError(null);
        // Update engine track info for palette extraction.
        if (activeTrackInfo.albumArt && engineRef.current) {
          void engineRef.current.setTrack(activeTrackInfo.albumArt);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Playback failed');
      } finally {
        setIsLoading(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [activeUrl, audioSource, activeTrackInfo.albumArt]);

  // Scene change.
  const handleSceneChange = useCallback(
    async (id: SceneId) => {
      if (prefersReducedMotion) return; // Reduced-motion: always bars.
      setCurrentScene(id);
      await engineRef.current?.setScene(id, 5700);
    },
    [prefersReducedMotion],
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        overflow: 'hidden',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      {/* Full-screen canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      {/* Hidden audio element.
          src is set imperatively by togglePlay() AFTER AudioGraph.attach() sets
          crossOrigin='anonymous', which satisfies failure-mode #1 ordering.
          Leaving src unset here prevents preload CORS errors in non-play state.

          biome-ignore lint/a11y/useMediaCaption: dev visualizer scaffold — no
          captions track exists for the raw streaming demo source. */}
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setIsPlaying(false)}
        onError={() => setError('Audio load failed — check CORS or network')}
      />

      {/* Top bar: track info */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '16px 24px',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          zIndex: 10,
        }}
      >
        <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>
          {activeTrackInfo.title}
        </span>
        {prefersReducedMotion && (
          <span
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: '#fff',
              borderRadius: 4,
              padding: '2px 8px',
              fontSize: 11,
            }}
          >
            Calm mode (reduced-motion)
          </span>
        )}
      </div>

      {/* Bottom HUD */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '24px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
          zIndex: 10,
        }}
      >
        {/* FFT meters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
          <Meter label="BASS" value={bass} color="#ff6b6b" />
          <Meter label="MID" value={mid} color="#feca57" />
          <Meter label="TREB" value={treb} color="#48dbfb" />
          {error && <span style={{ color: '#ff6b6b', fontSize: 12, marginLeft: 16 }}>{error}</span>}
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Play/Pause button */}
          <button
            type="button"
            onClick={togglePlay}
            disabled={isLoading}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            data-testid="viz-play-btn"
            style={{
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 8,
              color: '#fff',
              padding: '10px 24px',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600,
              backdropFilter: 'blur(8px)',
              minWidth: 80,
            }}
          >
            {isLoading ? '...' : isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>

          {/* A-6: Audio source dropdown */}
          <select
            aria-label="Audio source"
            data-testid="audio-source-select"
            value={audioSource}
            onChange={(e) => {
              const key = e.target.value as AudioSourceKey;
              setAudioSource(key);
              // Stop current playback when switching sources.
              if (audioRef.current && !audioRef.current.paused) {
                audioRef.current.pause();
                setIsPlaying(false);
              }
            }}
            style={{
              background: 'rgba(0,0,0,0.6)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 6,
              color: '#fff',
              padding: '6px 10px',
              cursor: 'pointer',
              fontSize: 12,
              backdropFilter: 'blur(8px)',
            }}
          >
            {(Object.keys(AUDIO_SOURCES) as AudioSourceKey[]).map((key) => (
              <option key={key} value={key}>
                {AUDIO_SOURCES[key].label}
              </option>
            ))}
          </select>

          {/* Custom URL input (shown only when custom is selected) */}
          {audioSource === 'custom' && (
            <input
              type="url"
              placeholder="https://..."
              aria-label="Custom audio URL"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              style={{
                background: 'rgba(0,0,0,0.6)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: 6,
                color: '#fff',
                padding: '6px 10px',
                fontSize: 12,
                width: 280,
              }}
            />
          )}

          {/* Scene picker */}
          {!prefersReducedMotion &&
            SCENE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => void handleSceneChange(id)}
                aria-label={`Switch to ${SCENE_NAMES[id]} scene`}
                aria-pressed={activeScene === id}
                style={{
                  background:
                    activeScene === id ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)',
                  border:
                    activeScene === id
                      ? '1px solid rgba(255,255,255,0.6)'
                      : '1px solid rgba(255,255,255,0.15)',
                  borderRadius: 6,
                  color: '#fff',
                  padding: '6px 14px',
                  cursor: 'pointer',
                  fontSize: 12,
                  backdropFilter: 'blur(8px)',
                  transition: 'all 0.15s ease',
                }}
              >
                {SCENE_NAMES[id]}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, minWidth: 32 }}>{label}</span>
      <div
        style={{
          width: 60,
          height: 4,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.min(100, value * 100).toFixed(1)}%`,
            background: color,
            borderRadius: 2,
            transition: 'width 0.05s linear',
          }}
        />
      </div>
    </div>
  );
}
