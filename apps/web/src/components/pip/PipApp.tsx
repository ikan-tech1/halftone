/**
 * Picture-in-Picture visualizer window root component.
 *
 * The window is transparent and borderless (decorations:false in tauri.conf.json).
 * A thin drag-handle strip at the top lets users reposition it on any display.
 * Controls appear on hover: close, resize hints, scene picker (Phase 2).
 *
 * Audio data is received from the main window via Tauri events at ~60fps.
 * Until @halftone/visualizer ships (Team 3), we use the Canvas2D visualizer
 * driven by the forwarded frequency data.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { PipControls } from './PipControls';
import { PipVisualizer } from './PipVisualizer';

// ---------------------------------------------------------------------------
// Forwarded audio / player state from the main window
// ---------------------------------------------------------------------------

export interface PipPlayerState {
  title: string;
  artist: string;
  artworkUrl: string;
  isPlaying: boolean;
  visualizerMode: string;
  color: string;
}

export interface PipAudioFeatures {
  fft: number[];
  waveform: number[];
  bass: number;
  mid: number;
  treb: number;
  loudness: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PipApp() {
  const [playerState, setPlayerState] = useState<PipPlayerState>({
    title: '',
    artist: '',
    artworkUrl: '',
    isPlaying: false,
    visualizerMode: 'circular',
    color: '#FF4D2E',
  });
  const [controlsVisible, setControlsVisible] = useState(false);
  const audioFeaturesRef = useRef<PipAudioFeatures>({
    fft: [],
    waveform: [],
    bass: 0,
    mid: 0,
    treb: 0,
    loudness: 0,
  });
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Subscribe to Tauri events forwarded from the main window.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isTauri =
      (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ ||
      (window as unknown as Record<string, unknown>).__TAURI__;
    if (!isTauri) return;

    let unsubState: (() => void) | null = null;
    let unsubAudio: (() => void) | null = null;

    (async () => {
      try {
        const { listen } = await import('@tauri-apps/api/event');

        unsubState = await listen<PipPlayerState>('pip-player-state', (event) => {
          setPlayerState(event.payload);
        });

        unsubAudio = await listen<PipAudioFeatures>('pip-audio-features', (event) => {
          // Mutate in place — avoids React re-renders at 60fps.
          Object.assign(audioFeaturesRef.current, event.payload);
        });
      } catch (err) {
        console.warn('[PipApp] Could not subscribe to Tauri events:', err);
      }
    })();

    return () => {
      unsubState?.();
      unsubAudio?.();
    };
  }, []);

  const handleMouseMove = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setControlsVisible(false), 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <div
      className="relative w-full h-screen overflow-hidden select-none"
      style={{ background: 'transparent' }}
      onMouseMove={handleMouseMove}
    >
      {/* Full-bleed visualizer canvas */}
      <PipVisualizer playerState={playerState} audioFeaturesRef={audioFeaturesRef} />

      {/* Drag handle — covers the top 32px, lets the user drag the borderless window */}
      <div
        className="absolute top-0 left-0 right-0 h-8 z-10"
        style={
          {
            // Tauri's data-tauri-drag-region attribute enables window dragging
            // when the user clicks and drags this region.
            WebkitAppRegion: 'drag',
          } as React.CSSProperties & { WebkitAppRegion: string }
        }
        data-tauri-drag-region=""
      />

      {/* Hover controls */}
      <PipControls visible={controlsVisible} playerState={playerState} />
    </div>
  );
}
