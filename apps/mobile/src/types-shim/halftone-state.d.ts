/**
 * Type shim for @halftone/state consumed from mobile.
 * The actual implementation lives in packages/state/ — this re-exports only the
 * types that work without DOM APIs so the mobile tsconfig can resolve them.
 *
 * Using this shim avoids pulling web-only packages into the mobile typecheck.
 */
declare module '@halftone/state' {
  export interface Track {
    id: string;
    title: string;
    artist: string;
    album: string;
    durationMs: number;
    artworkUrl?: string;
    genre?: string;
    accentColor?: string;
    sources: TrackSource[];
  }

  export interface TrackSource {
    provider: string;
    uri: string;
    canVisualize: boolean;
  }

  export type EQBand =
    | 'b32'
    | 'b64'
    | 'b125'
    | 'b250'
    | 'b500'
    | 'b1k'
    | 'b2k'
    | 'b4k'
    | 'b8k'
    | 'b16k';

  export interface EQSettings {
    b32: number;
    b64: number;
    b125: number;
    b250: number;
    b500: number;
    b1k: number;
    b2k: number;
    b4k: number;
    b8k: number;
    b16k: number;
  }

  export type ParticleQuality = 'low' | 'medium' | 'high';
  export type VisualizerMode =
    | 'waveform'
    | 'spectrum'
    | 'circular'
    | 'particles'
    | 'webgl-galaxy'
    | 'webgl-tunnel'
    | 'minimal'
    | 'off';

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
    isPlaying: boolean;
    volume: number;
    isMuted: boolean;
    queue: Track[];
    history: HistoryEntry[];
    visualizerMode: VisualizerMode;
    crossfadeDuration: number;
    eqSettings: EQSettings;
    isBuffering: boolean;
    lastError: string | null;
    playbackRate: number;
    preampDb: number;
    particleQuality: ParticleQuality;
    volumeNormalizationEnabled: boolean;

    setTrack: (track: Track) => void;
    play: () => void;
    pause: () => void;
    togglePlay: () => void;
    next: () => void;
    prev: () => void;
    setVolume: (volume: number) => void;
    toggleMute: () => void;
    setBuffering: (buffering: boolean) => void;
    addToQueue: (track: Track) => void;
    removeFromQueue: (index: number) => void;
    clearQueue: () => void;
    setCrossfadeDuration: (seconds: number) => void;
    setEQ: (band: EQBand, value: number) => void;
    resetEQ: () => void;
    setLastError: (error: string | null) => void;
    setPlaybackRate: (rate: number) => void;
    setPreampDb: (db: number) => void;
    setParticleQuality: (q: ParticleQuality) => void;
    setVolumeNormalizationEnabled: (enabled: boolean) => void;
    initAudioContext: () => void;
  }

  export function usePlayerStore(): PlayerStore;
  export function usePlayerStore<T>(selector: (state: PlayerStore) => T): T;
}
