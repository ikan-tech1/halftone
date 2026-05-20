import { AudioGraph } from '@halftone/audio';
/**
 * playerStore — Halftone player state built on the Track schema.
 *
 * The actual audio playback is delegated to @halftone/audio (AudioGraph singleton).
 * This store holds the logical state: currentTrack, queue, volume, EQ, etc.
 *
 * HALFTONE-TEAM-3: Wire AudioGraph.attach() / play() / pause() calls once
 * @halftone/audio is implemented.
 * HALFTONE-TEAM-6: Replace RadioStation references with full Track catalog once
 * provider adapters land.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  EQBand,
  EQSettings,
  NowPlayingMetadata,
  ParticleQuality,
  VisualizerMode,
} from './types/station';
import type { RadioStation, Track } from './types/track';

export type { Track, RadioStation };

// Re-export types consumed by hooks in @halftone/util
export type { Mood, ToastTone } from './types/station';

export type { VisualizerMode, EQSettings, EQBand, NowPlayingMetadata, ParticleQuality };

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

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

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

export interface HistoryEntry {
  trackId: string;
  trackTitle: string;
  artistName: string;
  artworkUrl?: string;
  accentColor?: string;
  timestamp: number;
}

export interface PlayerStore {
  currentTrack: Track | null;
  /** Backward-compat: radio station being played (if any). Null otherwise. */
  currentStation: RadioStation | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  queue: Track[];
  history: HistoryEntry[];
  sleepTimer: number | null;
  sleepTimerRemaining: number | null;
  visualizerMode: VisualizerMode;
  crossfadeDuration: number;
  eqSettings: EQSettings;
  isBuffering: boolean;
  lastError: string | null;
  fallbackNotice: string | null;
  nowPlaying: NowPlayingMetadata | null;
  preampDb: number;
  particleQuality: ParticleQuality;
  volumeNormalizationEnabled: boolean;
  playbackRate: number;

  // Actions
  setTrack: (track: Track) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  random: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setSleepTimer: (minutes: number | null) => void;
  tickSleepTimer: () => void;
  setVisualizerMode: (mode: VisualizerMode) => void;
  cycleVisualizer: () => void;
  setBuffering: (buffering: boolean) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  setCrossfadeDuration: (seconds: number) => void;
  setEQ: (band: EQBand, value: number) => void;
  resetEQ: () => void;
  setLastError: (error: string | null) => void;
  setFallbackNotice: (notice: string | null) => void;
  setNowPlaying: (meta: NowPlayingMetadata | null) => void;
  setPreampDb: (db: number) => void;
  setParticleQuality: (q: ParticleQuality) => void;
  setVolumeNormalizationEnabled: (enabled: boolean) => void;
  setPlaybackRate: (rate: number) => void;
  initAudioContext: () => void;
}

interface PersistedState {
  volume: number;
  isMuted: boolean;
  visualizerMode: VisualizerMode;
  crossfadeDuration: number;
  eqSettings: EQSettings;
  preampDb: number;
  particleQuality: ParticleQuality;
  volumeNormalizationEnabled: boolean;
  playbackRate: number;
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      currentTrack: null,
      currentStation: null,
      isPlaying: false,
      volume: 0.75,
      isMuted: false,
      queue: [],
      history: [],
      sleepTimer: null,
      sleepTimerRemaining: null,
      visualizerMode: 'minimal',
      crossfadeDuration: 0,
      eqSettings: { ...DEFAULT_EQ },
      isBuffering: false,
      lastError: null,
      fallbackNotice: null,
      nowPlaying: null,
      preampDb: 0,
      particleQuality: 'medium',
      volumeNormalizationEnabled: false,
      playbackRate: 1,

      setTrack: (track) => {
        set({
          currentTrack: track,
          currentStation: null,
          isPlaying: true,
          isBuffering: true,
          lastError: null,
          fallbackNotice: null,
          nowPlaying: null,
          history: [
            {
              trackId: track.id,
              trackTitle: track.title,
              artistName: track.artist,
              artworkUrl: track.artworkUrl,
              accentColor: track.accentColor,
              timestamp: Date.now(),
            },
            ...get().history,
          ].slice(0, 50),
        });
        // HALFTONE-TEAM-3: wire AudioGraph.play(track) here
      },

      play: () => {
        // HALFTONE-TEAM-3: AudioGraph.getInstance().resume()
        set({ isPlaying: true });
      },

      pause: () => {
        // HALFTONE-TEAM-3: AudioGraph.getInstance().pause()
        set({ isPlaying: false });
      },

      togglePlay: () => {
        const { isPlaying } = get();
        if (isPlaying) get().pause();
        else get().play();
      },

      next: () => {
        const { queue } = get();
        if (queue.length > 0) {
          const [head, ...rest] = queue;
          set({ queue: rest });
          if (head) get().setTrack(head);
        }
        // HALFTONE-TEAM-6: else use catalog to pick next track in context
      },

      prev: () => {
        // HALFTONE-TEAM-3: seek to beginning or AudioGraph.prev()
      },

      random: () => {
        // HALFTONE-TEAM-6: pick random track from catalog
      },

      setVolume: (volume) => {
        const clamped = Math.max(0, Math.min(1, volume));
        // HALFTONE-TEAM-3: AudioGraph.setVolume(clamped)
        set({ volume: clamped, isMuted: clamped === 0 });
      },

      toggleMute: () => {
        const { isMuted, volume } = get();
        // HALFTONE-TEAM-3: AudioGraph.setMute(!isMuted)
        set({ isMuted: !isMuted, volume: isMuted ? volume : volume });
      },

      setSleepTimer: (minutes) => {
        set({
          sleepTimer: minutes,
          sleepTimerRemaining: minutes ? minutes * 60 : null,
        });
      },

      tickSleepTimer: () => {
        const { sleepTimerRemaining } = get();
        if (sleepTimerRemaining === null) return;
        if (sleepTimerRemaining <= 1) {
          get().pause();
          set({ sleepTimer: null, sleepTimerRemaining: null });
          return;
        }
        set({ sleepTimerRemaining: sleepTimerRemaining - 1 });
      },

      setVisualizerMode: (mode) => set({ visualizerMode: mode }),

      cycleVisualizer: () => {
        const idx = VISUALIZER_MODES.indexOf(get().visualizerMode);
        set({ visualizerMode: VISUALIZER_MODES[(idx + 1) % VISUALIZER_MODES.length] });
      },

      setBuffering: (buffering) => set({ isBuffering: buffering }),

      addToQueue: (track) => set((state) => ({ queue: [...state.queue, track] })),

      removeFromQueue: (index) =>
        set((state) => ({ queue: state.queue.filter((_, i) => i !== index) })),

      clearQueue: () => set({ queue: [] }),

      setCrossfadeDuration: (seconds) =>
        set({ crossfadeDuration: Math.max(0, Math.min(10, seconds)) }),

      setEQ: (band, value) => {
        const clamped = Math.max(-12, Math.min(12, value));
        set((state) => ({ eqSettings: { ...state.eqSettings, [band]: clamped } }));
        // HALFTONE-TEAM-3: AudioGraph.setEQBand(band, clamped)
      },

      resetEQ: () => {
        set({ eqSettings: { ...DEFAULT_EQ } });
        // HALFTONE-TEAM-3: AudioGraph.resetEQ()
      },

      setLastError: (error) => set({ lastError: error }),
      setFallbackNotice: (notice) => set({ fallbackNotice: notice }),
      setNowPlaying: (meta) => set({ nowPlaying: meta }),

      setPreampDb: (db) => {
        const clamped = Math.max(-6, Math.min(6, db));
        set({ preampDb: clamped });
        // HALFTONE-TEAM-3: AudioGraph.setPreamp(clamped)
      },

      setParticleQuality: (q) => set({ particleQuality: q }),
      setVolumeNormalizationEnabled: (enabled) => set({ volumeNormalizationEnabled: enabled }),

      setPlaybackRate: (rate) => {
        const clamped = Math.max(0.5, Math.min(2, rate));
        set({ playbackRate: clamped });
        // HALFTONE-TEAM-3: AudioGraph.setPlaybackRate(clamped)
      },

      initAudioContext: () => {
        // HALFTONE-TEAM-3: AudioGraph.getInstance().resume()
        void AudioGraph.getInstance().resume();
      },
    }),
    {
      name: 'halftone-player',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedState => ({
        volume: state.volume,
        isMuted: state.isMuted,
        visualizerMode: state.visualizerMode,
        crossfadeDuration: state.crossfadeDuration,
        eqSettings: state.eqSettings,
        preampDb: state.preampDb,
        particleQuality: state.particleQuality,
        volumeNormalizationEnabled: state.volumeNormalizationEnabled,
        playbackRate: state.playbackRate,
      }),
    },
  ),
);
