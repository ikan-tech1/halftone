/**
 * YouTubeEmbed — hidden iframe player for YouTube playback.
 *
 * Mounts a visually-hidden YouTube IFrame Player, registers a bridge in
 * playerStore so the store can call play/pause/seek/volume, and reports
 * state changes (PLAYING, PAUSED, ENDED, BUFFERING) back to the store.
 *
 * Audio is routed through YouTube's own infrastructure — we do NOT attach
 * any Web Audio nodes (DRM restriction). The visualizer falls back to
 * simulated idle-ambient motion when a YT track is active.
 *
 * The iframe is rendered into a portal outside the main layout tree so it
 * never shifts the UI. It stays mounted for the lifetime of the app
 * (singleton pattern) and is simply re-used whenever a new YT track plays.
 */

import { AudioGraph } from '@halftone/audio';
import { useEffect, useRef } from 'react';
import {
  type YouTubePlayerBridge,
  getYTBridge,
  registerYTBridge,
  usePlayerStore,
} from '../../stores/playerStore';

// ── YouTube IFrame API types ──────────────────────────────────────────────────

interface YTPlayer {
  loadVideoById(videoId: string, startSeconds?: number): void;
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number, allowSeekAhead?: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  setVolume(volume: number): void; // 0–100
  destroy(): void;
}

interface YTPlayerEvent {
  data: number;
  target: YTPlayer;
}

interface YTNamespace {
  Player: new (
    elementIdOrEl: string | HTMLElement,
    options: {
      width: string | number;
      height: string | number;
      videoId?: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: YTPlayerEvent) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: {
    UNSTARTED: -1;
    ENDED: 0;
    PLAYING: 1;
    PAUSED: 2;
    BUFFERING: 3;
    CUED: 5;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// ── IFrame API script loader (idempotent) ─────────────────────────────────────

let _apiLoadPromise: Promise<void> | null = null;

function loadYTApi(): Promise<void> {
  if (_apiLoadPromise) return _apiLoadPromise;
  _apiLoadPromise = new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  });
  return _apiLoadPromise;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function YouTubeEmbed() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const pendingVideoId = useRef<string | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Helper: build the bridge object for a given YTPlayer instance.
    function buildBridge(player: YTPlayer): YouTubePlayerBridge {
      return {
        playVideo(videoId: string) {
          try {
            player.loadVideoById(videoId, 0);
          } catch {
            // ignore — player may not be ready
          }
        },
        pauseVideo() {
          try {
            player.pauseVideo();
          } catch {
            // ignore
          }
        },
        stopVideo() {
          try {
            player.stopVideo();
          } catch {
            // ignore
          }
        },
        seekTo(seconds: number) {
          try {
            player.seekTo(seconds, true);
          } catch {
            // ignore
          }
        },
        getCurrentTime() {
          try {
            return player.getCurrentTime();
          } catch {
            return 0;
          }
        },
        getDuration() {
          try {
            return player.getDuration();
          } catch {
            return 0;
          }
        },
        setVolume(fraction: number) {
          try {
            // YT takes 0–100
            player.setVolume(Math.round(Math.max(0, Math.min(1, fraction)) * 100));
          } catch {
            // ignore
          }
        },
      };
    }

    // Create the container div that the YT player will render into.
    const container = document.createElement('div');
    container.id = 'ht-yt-player-root';
    container.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
    document.body.appendChild(container);
    containerRef.current = container;

    const innerDiv = document.createElement('div');
    innerDiv.id = 'ht-yt-player';
    container.appendChild(innerDiv);

    loadYTApi().then(() => {
      if (!window.YT?.Player) return;

      const player = new window.YT.Player('ht-yt-player', {
        width: 1,
        height: 1,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            playerRef.current = e.target;
            const bridge = buildBridge(e.target);
            registerYTBridge(bridge);

            // If a video was requested before the player was ready, play it now.
            if (pendingVideoId.current) {
              bridge.playVideo(pendingVideoId.current);
              pendingVideoId.current = null;
            }
          },
          onStateChange: (e) => {
            const YTState = window.YT?.PlayerState;
            if (!YTState) return;

            switch (e.data) {
              case YTState.PLAYING: {
                usePlayerStore.setState({ isPlaying: true, isBuffering: false });
                // Signal AudioGraph to stay in youtube mode (no FFT)
                try {
                  AudioGraph.get().setProvider('youtube');
                } catch {
                  /* ignore */
                }
                // Start rAF tick for position updates
                cancelAnimationFrame(rafRef.current);
                const startTick = () => {
                  const p = playerRef.current;
                  if (!p) return;
                  try {
                    const ct = p.getCurrentTime();
                    const dur = p.getDuration();
                    usePlayerStore.getState().tickYTPosition(ct, dur);
                  } catch {
                    // ignore
                  }
                  rafRef.current = requestAnimationFrame(startTick);
                };
                rafRef.current = requestAnimationFrame(startTick);
                break;
              }

              case YTState.PAUSED:
                usePlayerStore.setState({ isPlaying: false, isBuffering: false });
                cancelAnimationFrame(rafRef.current);
                break;

              case YTState.BUFFERING:
                usePlayerStore.setState({ isBuffering: true });
                break;

              case YTState.ENDED:
                usePlayerStore.setState({ isPlaying: false, isBuffering: false });
                cancelAnimationFrame(rafRef.current);
                // Restore audio-element provider for subsequent non-YT tracks
                try {
                  AudioGraph.get().setProvider('audio-element');
                } catch {
                  /* ignore */
                }
                // Advance queue (same logic as Howl onend)
                setTimeout(() => usePlayerStore.getState().next(), 50);
                break;

              default:
                break;
            }
          },
          onError: (e) => {
            // YT error codes: 2=invalid id, 5=html5 error, 100=not found, 101/150=embed disabled
            const msg =
              e.data === 100 || e.data === 101 || e.data === 150
                ? 'This video cannot be played here (embedding disabled by uploader).'
                : `YouTube playback error (code ${e.data}).`;
            usePlayerStore.setState({ isBuffering: false, isPlaying: false, lastError: msg });
          },
        },
      });

      playerRef.current = player;
    });

    return () => {
      cancelAnimationFrame(rafRef.current);
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      registerYTBridge(null);
      container.remove();
      containerRef.current = null;
    };
  }, []);

  // Nothing to render — the player lives outside the React tree in a portal.
  return null;
}

/**
 * YouTubeEmbedProvider — mount this once near the app root so the YT player
 * stays alive across route changes. It renders nothing visible.
 */
export function YouTubeEmbedProvider() {
  return <YouTubeEmbed />;
}
