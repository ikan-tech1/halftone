import { AudioGraph, SourceDispatcher, type TrackCapabilities } from '@halftone/audio';
import type {
  EQBand,
  EQSettings,
  HistoryEntry,
  NowPlayingMetadata,
  ParticleQuality,
  PlayerState,
  Station,
  VisualizerMode,
} from '@halftone/state';
import { Howl, Howler } from 'howler';
// src/stores/playerStore.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STATIONS } from '../data/stations';
import { useLibraryStore } from './libraryStore';
import { useUIStore } from './uiStore';

/**
 * CatalogTrack — the lightweight IA-sourced track model used on the web.
 * Separate from the full @halftone/catalog Track (which requires Zod, UUIDs, etc).
 * Every field that comes from the IA seed catalog lives here.
 */
export interface CatalogTrack {
  id: string;
  iaIdentifier: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  durationMs: number;
  streamUrl: string;
  artworkUrl: string;
  year?: number;
  description?: string;
  license?: string;
  shelf?: string;
  /** Accent color derived from artwork via Vibrant — populated after first play. */
  accentColor?: string;
  /**
   * source — distinguishes playback providers (HALFTONE_SPEC.md §6.2).
   * 'ia' is a legacy alias kept for backward compat with existing IDB rows.
   *
   * - 'youtube'  → YouTube IFrame Player (DRM, no FFT)
   * - 'archive'  → Internet Archive CC catalog (Howler/<audio>, FFT)
   * - 'jamendo'  → Jamendo indie (Howler/<audio>, FFT)
   * - 'local'    → User-uploaded blob (Howler/<audio>, full FFT)
   * - 'apple'    → Apple MusicKit (HALFTONE-TEAM-6 — DRM, no FFT)
   * - 'subsonic' → Subsonic-compatible server (Howler/<audio>, FFT)
   * - 'ia'       → legacy alias for 'archive'
   */
  source?: 'youtube' | 'archive' | 'jamendo' | 'local' | 'apple' | 'subsonic' | 'ia';
  /** For YouTube tracks: the bare video ID (e.g. "dQw4w9WgXcQ"). */
  youtubeVideoId?: string;
  /**
   * Per-track capability overrides. When absent the dispatcher uses the
   * per-source defaults (e.g. youtube ⇒ canVisualize=false, canScrobble=true).
   * Use this to override on a per-track basis (e.g. a podcast that opts out
   * of scrobble, a CORS-tainted IA stream that must skip FFT, etc).
   */
  capabilities?: Partial<TrackCapabilities>;
}

// ── YouTube provider bridge ──────────────────────────────────────────────────
// The YouTubeEmbed component registers these callbacks so the store can
// drive it without a circular dependency. These are set/cleared when the
// component mounts/unmounts. null when no YT player is mounted.
export interface YouTubePlayerBridge {
  playVideo(videoId: string): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  setVolume(fraction: number): void;
}

let _ytBridge: YouTubePlayerBridge | null = null;

export function registerYTBridge(bridge: YouTubePlayerBridge | null): void {
  _ytBridge = bridge;
}

export function getYTBridge(): YouTubePlayerBridge | null {
  return _ytBridge;
}

// ── 30-second play tracking ───────────────────────────────────────────────────
// We track the currently-playing station id + start time. After 30 continuous
// seconds, we call recordPlay() in the library store (which writes to IDB).
let _playTimerHandle: ReturnType<typeof setTimeout> | null = null;
let _playTimerStart = 0;
let _playTimerTrackId: string | null = null;

function startPlayTimer(stationId: string, options: { canScrobble?: boolean } = {}): void {
  clearPlayTimer();
  // Capability gating: tracks with canScrobble === false skip the play timer
  // entirely so they never reach the library/scrobble pipeline.
  if (options.canScrobble === false) {
    return;
  }
  _playTimerTrackId = stationId;
  _playTimerStart = Date.now();
  _playTimerHandle = setTimeout(() => {
    const durationMs = Date.now() - _playTimerStart;
    try {
      useLibraryStore.getState().recordPlay(stationId, durationMs);
    } catch {
      // ignore — library store may not be initialised in some test envs
    }
    _playTimerHandle = null;
  }, 30_000);
}

function clearPlayTimer(): void {
  if (_playTimerHandle !== null) {
    clearTimeout(_playTimerHandle);
    _playTimerHandle = null;
  }
  _playTimerTrackId = null;
}

interface PlayerStore extends PlayerState {
  sound: Howl | null;
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  sourceNode: MediaElementAudioSourceNode | null;
  gainNode: GainNode | null;
  eqNodes: BiquadFilterNode[] | null;
  /** The currently-playing IA catalog track, if any. Null when playing a radio station. */
  currentTrack: CatalogTrack | null;
  /** Catalog track queue (separate from the legacy station queue). */
  trackQueue: CatalogTrack[];
  /** Position in milliseconds within the current track (updated by the seek/tick). */
  trackPositionMs: number;
  /** Whether the user has dismissed the first-YT-play toast this session. */
  ytToastShown: boolean;
  setStation: (station: Station, options?: { skipCrossfade?: boolean }) => void;
  /**
   * playTrack — the primary "play" action for IA catalog tracks.
   * Accepts a CatalogTrack and starts Howl playback via the existing audio path.
   * Clears currentStation so the UI shows track mode (art, title, progress).
   */
  playTrack: (track: CatalogTrack, options?: { queue?: CatalogTrack[] }) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  random: () => void;
  playFromQueue: (index: number) => void;
  reorderQueue: (from: number, to: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setSleepTimer: (minutes: number | null) => void;
  tickSleepTimer: () => void;
  setVisualizerMode: (mode: VisualizerMode) => void;
  cycleVisualizer: () => void;
  setBuffering: (buffering: boolean) => void;
  addToQueue: (station: Station) => void;
  addTrackToQueue: (track: CatalogTrack) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  /** Seek the current track to a position in milliseconds. */
  seekTo: (positionMs: number) => void;
  /** Called by a rAF tick to update trackPositionMs from Howl. */
  tickTrackPosition: () => void;
  setCrossfadeDuration: (seconds: number) => void;
  setEQ: (band: keyof EQSettings, value: number) => void;
  resetEQ: () => void;
  setLastError: (error: string | null) => void;
  setFallbackNotice: (notice: string | null) => void;
  initAudioContext: () => void;
  setYtToastShown: (shown: boolean) => void;
  /** Tick function for YouTube track position (called from YouTubeEmbed rAF loop). */
  tickYTPosition: (currentSec: number, durationSec: number) => void;
  setNowPlaying: (meta: NowPlayingMetadata | null) => void;
  setPreampDb: (db: number) => void;
  setParticleQuality: (q: ParticleQuality) => void;
  setPerStationVolumeEnabled: (enabled: boolean) => void;
  setVolumeNormalizationEnabled: (enabled: boolean) => void;
  setPlaybackRate: (rate: number) => void;
}

const VISUALIZER_MODES: VisualizerMode[] = [
  'waveform',
  'spectrum',
  'circular',
  'particles',
  'webgl-galaxy',
  'webgl-tunnel',
  'minimal',
  'off',
];

const SLEEP_FADE_SECONDS = 30;

function dbToGain(db: number): number {
  return 10 ** (db / 20);
}

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const EQ_BANDS: EQBand[] = [
  'b32',
  'b64',
  'b125',
  'b250',
  'b500',
  'b1k',
  'b2k',
  'b4k',
  'b8k',
  'b16k',
];

export const DEFAULT_EQ: EQSettings = {
  b32: 0,
  b64: 0,
  b125: 0,
  b250: 0,
  b500: 0,
  b1k: 0,
  b2k: 0,
  b4k: 0,
  b8k: 0,
  b16k: 0,
};

function isLegacyEQ(
  value: unknown,
): value is { bass: number; lowMid: number; mid: number; highMid: number; treble: number } {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return ['bass', 'lowMid', 'mid', 'highMid', 'treble'].every((k) => typeof v[k] === 'number');
}

/** Coerce an EQSettings-like object from older versions into the new 10-band shape. */
function coerceEQ(value: unknown): EQSettings {
  if (isLegacyEQ(value)) {
    // Spread the 5 legacy bands over the 10 new bands roughly aligned by frequency.
    return {
      b32: value.bass,
      b64: value.bass,
      b125: value.lowMid,
      b250: value.lowMid,
      b500: value.mid,
      b1k: value.mid,
      b2k: value.highMid,
      b4k: value.highMid,
      b8k: value.treble,
      b16k: value.treble,
    };
  }
  if (value && typeof value === 'object') {
    const v = value as Partial<EQSettings>;
    return {
      b32: v.b32 ?? 0,
      b64: v.b64 ?? 0,
      b125: v.b125 ?? 0,
      b250: v.b250 ?? 0,
      b500: v.b500 ?? 0,
      b1k: v.b1k ?? 0,
      b2k: v.b2k ?? 0,
      b4k: v.b4k ?? 0,
      b8k: v.b8k ?? 0,
      b16k: v.b16k ?? 0,
    };
  }
  return { ...DEFAULT_EQ };
}

interface PersistedPlayerState {
  volume: number;
  isMuted: boolean;
  visualizerMode: VisualizerMode;
  crossfadeDuration: number;
  eqSettings: EQSettings;
  perStationVolume: Record<string, number>;
  preampDb: number;
  particleQuality: ParticleQuality;
  perStationVolumeEnabled: boolean;
  volumeNormalizationEnabled: boolean;
  playbackRate: number;
  /** Persist current track so refresh restores the last-played track. */
  currentTrack: CatalogTrack | null;
  trackQueue: CatalogTrack[];
}

type HowlInternals = { _sounds?: Array<{ _node?: HTMLMediaElement }> };

interface CorsToggle {
  __corsAudio?: boolean;
}

function setCorsAudio(enabled: boolean): void {
  (window as unknown as CorsToggle).__corsAudio = enabled;
  // Drain Howler's audio element pool so the next play()
  // constructs a fresh <audio> with the current CORS setting.
  const pool = (Howler as unknown as { _html5AudioPool?: HTMLAudioElement[] })._html5AudioPool;
  if (pool) pool.length = 0;
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      currentStation: null,
      currentTrack: null,
      trackQueue: [],
      trackPositionMs: 0,
      ytToastShown: false,
      isPlaying: false,
      volume: 0.75,
      isMuted: false,
      queue: [],
      history: [],
      sleepTimer: null,
      sleepTimerRemaining: null,
      visualizerMode: 'minimal',
      crossfadeDuration: 0,
      eqSettings: DEFAULT_EQ,
      isBuffering: false,
      lastError: null,
      fallbackNotice: null,
      nowPlaying: null,
      perStationVolume: {},
      preampDb: 0,
      particleQuality: 'medium',
      perStationVolumeEnabled: true,
      volumeNormalizationEnabled: false,
      playbackRate: 1,
      sound: null,
      audioContext: null,
      analyser: null,
      sourceNode: null,
      gainNode: null,
      eqNodes: null,

      setStation: (station: Station, options) => {
        const state = get();
        const previousSound = state.sound;
        const crossfade = !options?.skipCrossfade && state.crossfadeDuration > 0 && previousSound;

        const historyEntry: HistoryEntry = {
          stationId: station.id,
          stationName: station.name,
          timestamp: Date.now(),
          icon: station.icon,
          color: station.color,
        };

        // Per-station volume normalization: pull the last-used volume for this
        // station if we have one stored. Falls back to the global volume.
        const rememberedVolume = state.perStationVolume[station.id];
        const effectiveVolume =
          state.perStationVolumeEnabled && typeof rememberedVolume === 'number'
            ? rememberedVolume
            : state.volume;

        // Sequential URL fallback: try each URL in turn. If they all fail with
        // CORS enabled, retry the whole list with CORS disabled so audio at
        // least plays (visualizer will fall back to procedural motion).
        let urlIndex = 0;
        let corsAttempted = true;
        let resolved = false;
        let currentHowl: Howl | null = null;
        let attemptTimeoutId: number | null = null;
        const targetVolume = state.isMuted ? 0 : effectiveVolume;

        const clearAttemptTimeout = (): void => {
          if (attemptTimeoutId !== null) {
            window.clearTimeout(attemptTimeoutId);
            attemptTimeoutId = null;
          }
        };

        const attempt = (): void => {
          if (resolved) return;
          const urls = station.urls;
          if (urlIndex >= urls.length) {
            if (corsAttempted) {
              // All URLs failed with CORS — retry without CORS so audio plays.
              corsAttempted = false;
              urlIndex = 0;
              setCorsAudio(false);
              set({ fallbackNotice: 'Retrying without CORS…' });
              attempt();
              return;
            }
            // Completely failed.
            resolved = true;
            clearAttemptTimeout();
            const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
            set({
              isBuffering: false,
              isPlaying: false,
              lastError: isOffline
                ? `You're offline — ${station.name} will reconnect when you're back online.`
                : `${station.name} is unavailable right now. Try a nearby station.`,
              fallbackNotice: null,
            });
            // Restore CORS for subsequent stations.
            setCorsAudio(true);
            return;
          }

          setCorsAudio(corsAttempted);
          const url = urls[urlIndex];

          if (urlIndex > 0) {
            set({ fallbackNotice: `Trying alternate stream… (${urlIndex + 1}/${urls.length})` });
          }

          const howl = new Howl({
            src: [url],
            html5: true,
            volume: crossfade ? 0 : targetVolume,
            format: ['mp3', 'aac', 'ogg'],
            onplay: () => {
              if (resolved) return;
              resolved = true;
              clearAttemptTimeout();
              set({ isPlaying: true, isBuffering: false, lastError: null, fallbackNotice: null });
              // Apply the persisted playback rate to the fresh sound.
              try {
                howl.rate(get().playbackRate);
              } catch {
                // ignore — some streams refuse rate changes
              }
              // Wire up Web Audio analysis once the element exists and is playing.
              window.setTimeout(() => get().initAudioContext(), 80);
              // Start 30-second play timer for IDB history recording.
              startPlayTimer(station.id);
            },
            onpause: () => {
              clearPlayTimer();
              set({ isPlaying: false });
            },
            onstop: () => {
              clearPlayTimer();
              set({ isPlaying: false });
            },
            onloaderror: () => {
              if (resolved && currentHowl === howl) return;
              clearAttemptTimeout();
              try {
                howl.unload();
              } catch {
                // ignore
              }
              urlIndex += 1;
              attempt();
            },
            onplayerror: () => {
              if (resolved && currentHowl === howl) return;
              clearAttemptTimeout();
              try {
                howl.unload();
              } catch {
                // ignore
              }
              urlIndex += 1;
              attempt();
            },
          });

          currentHowl = howl;
          howl.play();

          // Belt-and-suspenders: explicitly set crossOrigin on the underlying
          // <audio> element. main.tsx patches the Audio constructor based on
          // window.__corsAudio, but if the pool drain raced, this catches it.
          try {
            const node = (howl as unknown as HowlInternals)._sounds?.[0]?._node;
            if (node) {
              node.crossOrigin = corsAttempted ? 'anonymous' : null;
            }
          } catch {
            // ignore
          }

          // Stream timeout: if onplay/onloaderror/onplayerror never fires within
          // 10 seconds (common with HTML5 Audio + unreachable CORS streams),
          // skip to the next URL.
          clearAttemptTimeout();
          attemptTimeoutId = window.setTimeout(() => {
            if (resolved) return;
            try {
              howl.unload();
            } catch {
              // ignore
            }
            urlIndex += 1;
            attempt();
          }, 10000);

          // Apply crossfade only if we still have a previous sound and we are
          // mid-transition (only on the first successful attempt).
          if (crossfade && previousSound && currentHowl === howl) {
            const fadeMs = state.crossfadeDuration * 1000;
            try {
              previousSound.fade(previousSound.volume(), 0, fadeMs);
              howl.fade(0, targetVolume, fadeMs);
            } catch {
              try {
                previousSound.unload();
              } catch {
                // ignore
              }
            }
            window.setTimeout(() => {
              try {
                previousSound.unload();
              } catch {
                // ignore
              }
            }, fadeMs + 200);
          }

          set({
            sound: howl,
            // Reset audio graph nodes; they reattach on initAudioContext.
            sourceNode: null,
            analyser: null,
            gainNode: null,
            eqNodes: null,
          });
        };

        // Stop the previous sound immediately when not crossfading.
        if (!crossfade && previousSound) {
          try {
            previousSound.unload();
          } catch {
            // ignore
          }
        }

        // Stop any running YT playback and restore audio-element provider.
        try {
          getYTBridge()?.stopVideo();
        } catch {
          // ignore
        }
        try {
          AudioGraph.get().setProvider('audio-element');
        } catch {
          // ignore
        }

        set({
          currentStation: station,
          isPlaying: true,
          isBuffering: true,
          lastError: null,
          fallbackNotice: null,
          history: [historyEntry, ...state.history].slice(0, 50),
          volume: effectiveVolume,
          nowPlaying: null,
        });

        // Also push into the library store so the Library > History tab updates.
        try {
          useLibraryStore.getState().addRecentlyPlayed(historyEntry);
        } catch {
          // ignore — library store may not be initialised in some test envs
        }

        attempt();
      },

      playTrack: (track: CatalogTrack, options?: { queue?: CatalogTrack[] }) => {
        const state = get();
        const previousSound = state.sound;

        // Stop previous Howl playback immediately.
        if (previousSound) {
          try {
            previousSound.unload();
          } catch {
            // ignore
          }
        }

        // Resolve the effective source + capabilities once, via the shared
        // SourceDispatcher helpers. This guarantees identical routing logic
        // here and inside any native shell that wires up the same dispatcher.
        const effectiveSource = SourceDispatcher.resolveSource(track);
        const capabilities = SourceDispatcher.getCapabilities(track);

        // ── YouTube track path ────────────────────────────────────────────────
        if (effectiveSource === 'youtube') {
          const videoId = track.youtubeVideoId ?? track.id.replace(/^yt-/, '');

          const historyEntry: HistoryEntry = {
            stationId: track.id,
            stationName: `${track.title} · ${track.artist}`,
            timestamp: Date.now(),
            icon: '▶',
            color: track.accentColor ?? '#FF0000',
          };

          set({
            sound: null,
            currentStation: null,
            currentTrack: track,
            trackQueue: options?.queue ?? state.trackQueue,
            trackPositionMs: 0,
            isPlaying: true,
            isBuffering: true,
            lastError: null,
            fallbackNotice: null,
            nowPlaying: { title: track.title, artist: track.artist, fetchedAt: Date.now() },
            history: [historyEntry, ...state.history].slice(0, 50),
            // YT provides no Web Audio access — clear graph nodes.
            sourceNode: null,
            analyser: null,
            gainNode: null,
            eqNodes: null,
          });

          // Eagerly switch the AudioGraph into youtube mode so the visualizer
          // snaps to IdleAmbient without waiting for the PLAYING event.
          try {
            AudioGraph.get().setProvider('youtube');
          } catch {
            // ignore in test envs
          }

          // Tell the mounted YouTubeEmbed to load+play.
          const bridge = getYTBridge();
          if (bridge) {
            bridge.playVideo(videoId);
            bridge.setVolume(state.isMuted ? 0 : state.volume);
          }

          // Capability-gated scrobble: only start the 30s play timer when the
          // track allows it. YouTube tracks default to canScrobble=true; an
          // override (e.g. a podcast) may suppress it.
          startPlayTimer(track.id, { canScrobble: capabilities.canScrobble });

          // Show first-play toast (once per session).
          if (!state.ytToastShown) {
            try {
              useUIStore.getState().pushToast({
                message: 'Playing via YouTube',
                description:
                  'Audio-only embed. Visualizer uses simulated motion — no audio extracted.',
                tone: 'info',
              });
              set({ ytToastShown: true });
            } catch {
              // ignore in non-UI envs
            }
          }

          try {
            useLibraryStore.getState().addRecentlyPlayed(historyEntry);
          } catch {
            // ignore
          }

          return;
        }

        // ── HTML5 audio path (archive / jamendo / local / subsonic / apple / ia) ─
        // All stream-URL backed sources flow through Howler. Source-specific
        // capability quirks (CORS-tainted IA streams, DRM-protected Apple) are
        // surfaced via `capabilities` — the dispatcher resolved them above.
        if (!track.streamUrl) {
          set({
            isBuffering: false,
            isPlaying: false,
            lastError: `"${track.title}" has no playable stream URL.`,
          });
          return;
        }

        const targetVolume = state.isMuted ? 0 : state.volume;

        // Stop any currently running YouTube playback and restore audio-element provider.
        const bridge = getYTBridge();
        if (bridge) {
          try {
            bridge.stopVideo();
          } catch {
            // ignore
          }
        }
        try {
          AudioGraph.get().setProvider('audio-element');
        } catch {
          // ignore — AudioGraph may not be initialized yet in some test envs
        }

        // Ensure AudioContext is running (call from user gesture context).
        void AudioGraph.get().resume();

        const howl = new Howl({
          src: [track.streamUrl],
          html5: true, // Stream without preloading entire file.
          volume: targetVolume,
          format: ['mp3', 'ogg', 'aac'],
          onplay: () => {
            set({ isPlaying: true, isBuffering: false, lastError: null, fallbackNotice: null });
            // Apply persisted playback rate.
            try {
              howl.rate(get().playbackRate);
            } catch {
              // ignore
            }
            // Capability gating: only wire the visualizer when the track
            // permits FFT analysis. CORS-tainted streams (some Apple/Subsonic
            // sources) can flip this to false to avoid noisy console errors.
            if (capabilities.canVisualize) {
              window.setTimeout(() => get().initAudioContext(), 80);
            }
            // Capability-gated scrobble (30-second play timer).
            startPlayTimer(track.id, { canScrobble: capabilities.canScrobble });
          },
          onpause: () => set({ isPlaying: false }),
          onstop: () => set({ isPlaying: false }),
          onend: () => {
            // Auto-advance to next track in queue.
            const nextTracks = get().trackQueue;
            if (nextTracks.length > 0) {
              const [head, ...rest] = nextTracks;
              set({ trackQueue: rest });
              get().playTrack(head);
            } else {
              set({ isPlaying: false });
            }
          },
          onloaderror: (_id, err) => {
            set({
              isBuffering: false,
              isPlaying: false,
              lastError: `Could not load "${track.title}". The file may have moved.`,
            });
            console.warn('[playTrack] load error:', err);
          },
          onplayerror: (_id, err) => {
            // Try resuming AudioContext and retrying.
            void AudioGraph.get().resume();
            try {
              howl.play();
            } catch {
              set({
                isBuffering: false,
                isPlaying: false,
                lastError: 'Playback blocked. Tap play again.',
              });
            }
            console.warn('[playTrack] play error:', err);
          },
        });

        // Set crossOrigin on the underlying audio element for CORS-clean analysis.
        // Howl's html5 mode creates an <audio> element under the hood.
        try {
          const node = (howl as unknown as HowlInternals)._sounds?.[0]?._node;
          if (node) node.crossOrigin = 'anonymous';
        } catch {
          // ignore
        }

        howl.play();

        const historyEntry: HistoryEntry = {
          stationId: track.id,
          stationName: `${track.title} · ${track.artist}`,
          timestamp: Date.now(),
          icon: '🎵',
          color: track.accentColor ?? '#E2A93B',
        };

        set({
          sound: howl,
          currentStation: null, // Track mode — not radio mode.
          currentTrack: track,
          trackQueue: options?.queue ?? state.trackQueue,
          trackPositionMs: 0,
          isPlaying: true,
          isBuffering: true,
          lastError: null,
          fallbackNotice: null,
          nowPlaying: { title: track.title, artist: track.artist, fetchedAt: Date.now() },
          history: [historyEntry, ...state.history].slice(0, 50),
          // Reset audio graph nodes.
          sourceNode: null,
          analyser: null,
          gainNode: null,
          eqNodes: null,
        });

        try {
          useLibraryStore.getState().addRecentlyPlayed(historyEntry);
        } catch {
          // ignore
        }
      },

      seekTo: (positionMs: number) => {
        const { sound, currentTrack } = get();
        if (!currentTrack) return;
        // YouTube track seek — resolveSource handles the 'youtube' alias correctly.
        if (SourceDispatcher.resolveSource(currentTrack) === 'youtube') {
          const bridge = getYTBridge();
          if (bridge) {
            bridge.seekTo(positionMs / 1000);
            set({ trackPositionMs: positionMs });
          }
          return;
        }
        if (!sound) return;
        try {
          sound.seek(positionMs / 1000);
          set({ trackPositionMs: positionMs });
        } catch {
          // ignore
        }
      },

      tickTrackPosition: () => {
        const { sound, currentTrack, isPlaying } = get();
        if (!currentTrack || !isPlaying) return;
        // YT position is ticked by YouTubeEmbed via tickYTPosition
        if (SourceDispatcher.resolveSource(currentTrack) === 'youtube') return;
        if (!sound) return;
        try {
          const secs = sound.seek();
          if (typeof secs === 'number' && !Number.isNaN(secs)) {
            set({ trackPositionMs: Math.round(secs * 1000) });
          }
        } catch {
          // ignore
        }
      },

      tickYTPosition: (currentSec: number, durationSec: number) => {
        const { currentTrack } = get();
        if (!currentTrack || SourceDispatcher.resolveSource(currentTrack) !== 'youtube') return;
        set({ trackPositionMs: Math.round(currentSec * 1000) });
        // If duration changed (YT sometimes reports 0 initially), update the track
        if (durationSec > 0 && currentTrack.durationMs === 0) {
          set({ currentTrack: { ...currentTrack, durationMs: Math.round(durationSec * 1000) } });
        }
      },

      play: () => {
        const { sound, currentTrack } = get();
        if (currentTrack && SourceDispatcher.resolveSource(currentTrack) === 'youtube') {
          // YouTube: resume via bridge
          const bridge = getYTBridge();
          if (bridge) {
            const videoId = currentTrack.youtubeVideoId ?? currentTrack.id.replace(/^yt-/, '');
            bridge.playVideo(videoId);
          }
          return;
        }
        // A-2: always resume through the shared AudioGraph singleton.
        void AudioGraph.get().resume();
        if (sound) sound.play();
      },

      pause: () => {
        const { sound, currentTrack } = get();
        if (currentTrack && SourceDispatcher.resolveSource(currentTrack) === 'youtube') {
          const bridge = getYTBridge();
          if (bridge) bridge.pauseVideo();
          return;
        }
        if (sound) sound.pause();
      },

      togglePlay: () => {
        const { isPlaying } = get();
        if (isPlaying) get().pause();
        else get().play();
      },

      next: () => {
        const state = get();
        // Track mode: advance track queue.
        if (state.currentTrack) {
          if (state.trackQueue.length > 0) {
            const [head, ...rest] = state.trackQueue;
            set({ trackQueue: rest });
            state.playTrack(head);
          }
          return;
        }
        // Station mode: advance station queue.
        if (state.queue.length > 0) {
          const [head, ...rest] = state.queue;
          set({ queue: rest });
          state.setStation(head);
          return;
        }
        const { currentStation } = state;
        if (!currentStation) return;
        const idx = STATIONS.findIndex((s) => s.id === currentStation.id);
        const nextIdx = (idx + 1) % STATIONS.length;
        state.setStation(STATIONS[nextIdx]);
      },

      prev: () => {
        const state = get();
        // Track mode: seek to beginning (no prev track navigation for now).
        if (state.currentTrack) {
          state.seekTo(0);
          return;
        }
        const { currentStation } = state;
        if (!currentStation) return;
        const idx = STATIONS.findIndex((s) => s.id === currentStation.id);
        const prevIdx = (idx - 1 + STATIONS.length) % STATIONS.length;
        get().setStation(STATIONS[prevIdx]);
      },

      random: () => {
        const idx = Math.floor(Math.random() * STATIONS.length);
        get().setStation(STATIONS[idx]);
      },

      playFromQueue: (index: number) => {
        const state = get();
        const target = state.queue[index];
        if (!target) return;
        const newQueue = state.queue.filter((_, i) => i !== index);
        set({ queue: newQueue });
        state.setStation(target);
      },

      reorderQueue: (from: number, to: number) => {
        set((state) => {
          const next = [...state.queue];
          const [item] = next.splice(from, 1);
          if (!item) return state;
          next.splice(to, 0, item);
          return { queue: next };
        });
      },

      setVolume: (volume: number) => {
        const { sound, currentStation, currentTrack } = get();
        const clamped = Math.max(0, Math.min(1, volume));
        if (sound) sound.volume(clamped);
        // Also propagate to YT bridge if playing a YouTube track
        if (currentTrack && SourceDispatcher.resolveSource(currentTrack) === 'youtube') {
          const bridge = getYTBridge();
          if (bridge) bridge.setVolume(clamped);
        }
        set((state) => ({
          volume: clamped,
          isMuted: clamped === 0,
          perStationVolume: currentStation
            ? { ...state.perStationVolume, [currentStation.id]: clamped }
            : state.perStationVolume,
        }));
      },

      toggleMute: () => {
        const { isMuted, volume, sound, currentTrack } = get();
        if (sound) sound.volume(isMuted ? volume : 0);
        // Also propagate mute to YT bridge
        if (currentTrack && SourceDispatcher.resolveSource(currentTrack) === 'youtube') {
          const bridge = getYTBridge();
          if (bridge) bridge.setVolume(isMuted ? volume : 0);
        }
        set({ isMuted: !isMuted });
      },

      setSleepTimer: (minutes: number | null) => {
        set({
          sleepTimer: minutes,
          sleepTimerRemaining: minutes ? minutes * 60 : null,
        });
      },

      tickSleepTimer: () => {
        const { sleepTimerRemaining, sound, volume, isMuted } = get();
        if (sleepTimerRemaining === null) return;
        if (sleepTimerRemaining <= 1) {
          if (sound) {
            try {
              sound.fade(sound.volume(), 0, 800);
              window.setTimeout(() => {
                try {
                  sound.pause();
                  sound.volume(isMuted ? 0 : volume);
                } catch {
                  // ignore
                }
              }, 900);
            } catch {
              sound.pause();
            }
          }
          set({ sleepTimer: null, sleepTimerRemaining: null, isPlaying: false });
          // Surface a toast with a "Snooze" option (handled by the toast UI).
          try {
            useUIStore.getState().pushToast({
              message: '🌙 Sleep timer ended',
              description: 'Click 💤 in the player bar to snooze 10 minutes.',
              tone: 'info',
            });
          } catch {
            // ignore in non-UI tests
          }
          return;
        }

        const next = sleepTimerRemaining - 1;
        // Last 30 seconds: gradually fade the volume down to 0.
        if (sound && !isMuted && next <= SLEEP_FADE_SECONDS) {
          const factor = Math.max(0, next / SLEEP_FADE_SECONDS);
          try {
            sound.volume(volume * factor);
          } catch {
            // ignore
          }
        }
        set({ sleepTimerRemaining: next });
      },

      setVisualizerMode: (mode: VisualizerMode) => {
        set({ visualizerMode: mode });
      },

      cycleVisualizer: () => {
        const { visualizerMode } = get();
        const idx = VISUALIZER_MODES.indexOf(visualizerMode);
        const nextIdx = (idx + 1) % VISUALIZER_MODES.length;
        set({ visualizerMode: VISUALIZER_MODES[nextIdx] });
      },

      setBuffering: (buffering: boolean) => {
        set({ isBuffering: buffering });
      },

      addToQueue: (station: Station) => {
        set((state) => ({ queue: [...state.queue, station] }));
      },

      addTrackToQueue: (track: CatalogTrack) => {
        set((state) => ({ trackQueue: [...state.trackQueue, track] }));
      },

      removeFromQueue: (index: number) => {
        set((state) => ({ queue: state.queue.filter((_, i) => i !== index) }));
      },

      clearQueue: () => {
        set({ queue: [] });
      },

      setCrossfadeDuration: (seconds: number) => {
        const clamped = Math.max(0, Math.min(10, seconds));
        set({ crossfadeDuration: clamped });
      },

      setEQ: (band, value) => {
        const clamped = Math.max(-12, Math.min(12, value));
        set((state) => ({ eqSettings: { ...state.eqSettings, [band]: clamped } }));
        const { eqNodes } = get();
        if (eqNodes) {
          const idx = EQ_BANDS.indexOf(band);
          if (idx !== -1 && eqNodes[idx]) {
            eqNodes[idx].gain.value = clamped;
          }
        }
      },

      resetEQ: () => {
        set({ eqSettings: DEFAULT_EQ });
        const { eqNodes } = get();
        if (eqNodes) {
          for (const n of eqNodes) {
            n.gain.value = 0;
          }
        }
      },

      setLastError: (error) => set({ lastError: error }),

      setFallbackNotice: (notice) => set({ fallbackNotice: notice }),

      setYtToastShown: (shown) => set({ ytToastShown: shown }),

      setNowPlaying: (meta) => set({ nowPlaying: meta }),

      setPreampDb: (db) => {
        const clamped = Math.max(-6, Math.min(6, db));
        set({ preampDb: clamped });
        const { gainNode } = get();
        if (gainNode) {
          try {
            gainNode.gain.value = dbToGain(clamped);
          } catch {
            // ignore
          }
        }
      },

      setParticleQuality: (q) => set({ particleQuality: q }),

      setPerStationVolumeEnabled: (enabled) => set({ perStationVolumeEnabled: enabled }),

      setVolumeNormalizationEnabled: (enabled) => set({ volumeNormalizationEnabled: enabled }),

      setPlaybackRate: (rate) => {
        const clamped = Math.max(0.5, Math.min(2, rate));
        set({ playbackRate: clamped });
        const { sound } = get();
        if (sound) {
          try {
            sound.rate(clamped);
          } catch {
            // Some HTML5 streams ignore rate changes — that's ok.
          }
        }
      },

      initAudioContext: () => {
        const state = get();
        const { sound } = state;
        if (!sound) return;
        if (state.sourceNode) return; // Already wired up.

        try {
          // A-2: Use the shared AudioGraph singleton — never create a new AudioContext here.
          // This ensures we stay under Safari's 4-context limit and all consumers
          // (visualizer, ambient sounds) share the same audio graph.
          const graph = AudioGraph.get();
          const ctx = graph.ctx;

          if (ctx.state === 'suspended') void ctx.resume();

          const node = (sound as unknown as HowlInternals)._sounds?.[0]?._node;
          if (!node) return;

          // EQ chain — one biquad per band, created through the shared context.
          const eqNodes = EQ_FREQUENCIES.map((freq, i) => {
            const filter = graph.createBiquadFilter();
            if (i === 0) filter.type = 'lowshelf';
            else if (i === EQ_FREQUENCIES.length - 1) filter.type = 'highshelf';
            else filter.type = 'peaking';
            filter.frequency.value = freq;
            filter.Q.value = 1;
            filter.gain.value = state.eqSettings[EQ_BANDS[i]] ?? 0;
            return filter;
          });

          const gain = graph.createGain();
          gain.gain.value = dbToGain(state.preampDb);

          // Wire: source → eq1 → ... → gain → analyser → destination.
          // Use attachMediaElement for idempotent source creation with CORS handling.
          let source: MediaElementAudioSourceNode;
          try {
            // Disconnect analyser from destination first so we can insert the EQ chain.
            source = graph.attachMediaElement(node as HTMLAudioElement);
            // Rewire: source → eqChain → gain → analyser → destination.
            // attachMediaElement already wired source → analyser → destination;
            // we need to insert the EQ/gain chain between source and analyser.
            try {
              source.disconnect(graph.analyser);
            } catch {
              /* already disconnected */
            }
          } catch {
            // Cross-origin stream or already connected — fall back gracefully.
            return;
          }

          let last: AudioNode = source;
          for (const f of eqNodes) {
            last.connect(f);
            last = f;
          }
          last.connect(gain);
          gain.connect(graph.analyser);
          graph.analyser.connect(ctx.destination);

          // Expose the AudioGraph analyser in the store so legacy VisualizerCanvas
          // consumers that read `playerStore.analyser` still work unchanged.
          set({
            audioContext: ctx,
            analyser: graph.analyser,
            sourceNode: source,
            gainNode: gain,
            eqNodes,
          });
        } catch {
          // Cross-origin streams or already-connected nodes — visualizer falls back to idle motion.
        }
      },
    }),
    {
      name: 'halftone-player',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedPlayerState => ({
        volume: state.volume,
        isMuted: state.isMuted,
        visualizerMode: state.visualizerMode,
        crossfadeDuration: state.crossfadeDuration,
        eqSettings: state.eqSettings,
        perStationVolume: state.perStationVolume,
        preampDb: state.preampDb,
        particleQuality: state.particleQuality,
        perStationVolumeEnabled: state.perStationVolumeEnabled,
        volumeNormalizationEnabled: state.volumeNormalizationEnabled,
        playbackRate: state.playbackRate,
        currentTrack: state.currentTrack,
        trackQueue: state.trackQueue,
      }),
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Partial<PersistedPlayerState> & { eqSettings?: unknown };
        return {
          ...p,
          eqSettings: coerceEQ(p.eqSettings),
          currentTrack: (p as { currentTrack?: CatalogTrack | null }).currentTrack ?? null,
          trackQueue: (p as { trackQueue?: CatalogTrack[] }).trackQueue ?? [],
        };
      },
    },
  ),
);
