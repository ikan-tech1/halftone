/**
 * Provider adapter contracts — implemented by Team 6.
 *
 * AudioGraph (Team 3) defines these interfaces; Team 6 fills in the implementations.
 * The QueueManager only knows this interface — never the concrete adapters.
 */

/** Unique identifier for each provider. */
export type ProviderId =
  | 'apple'
  | 'subsonic'
  | 'archive'
  | 'cc'
  | 'local'
  | 'podcast'
  | 'ai'
  | 'spotify-readonly';

/**
 * Capabilities a provider declares for a specific track.
 * The visualizer reads canVisualize to decide whether to use real FFT
 * or fall back to metadata-mode synthesis.
 */
export interface Capabilities {
  /**
   * Whether Web Audio API can tap this track's audio for real FFT.
   *
   * true  → provider returns a CORS-clean URL or asset:// URL (Tauri local files).
   * false → audio is DRM'd or behind a JS SDK that blocks Web Audio access.
   *
   * When false, the AudioGraph driver synthesizes features from Spotify audio-analysis
   * (if connected) or falls back to slow BPM-locked LFO simulation.
   */
  canVisualize: boolean;
  /** Whether EQ and crossfade can be applied via Web Audio. */
  canEq: boolean;
  /** Whether the provider supports gapless playback. */
  canGapless: boolean;
  /** Whether the track can be downloaded for offline playback. */
  canDownload: boolean;
}

/**
 * A resolved stream handle — what the QueueManager actually plays.
 */
export type StreamKind = 'mediaElement' | 'musickit' | 'rust' | 'simulated';

export interface StreamHandle {
  kind: StreamKind;
  /** For 'mediaElement': the CORS-clean URL to set on <audio>.src */
  url?: string;
  /** For 'musickit': the MusicKit instance */
  musicKit?: unknown;
  /** Measured or estimated LUFS for ReplayGain normalization */
  loudnessLufs?: number | null;
}

/**
 * Minimal Track type (full schema lives in @halftone/catalog).
 * AudioGraph only needs these fields.
 */
export interface TrackRef {
  id: string;
  providerId: ProviderId;
  title: string;
  artistName: string;
  albumArt?: string | null;
  /** Tempo from track metadata (for simulated beat in metadata mode) */
  bpm?: number | null;
  /** Estimated loudness from metadata */
  loudnessLufs?: number | null;
}

/**
 * Provider adapter interface — implemented by Team 6.
 * The AudioGraph and QueueManager consume this.
 */
export interface ProviderAdapter {
  readonly id: ProviderId;

  /**
   * Resolve a stream handle for playback.
   * For 'mediaElement' kind, returns a CORS-clean URL.
   * For 'musickit' kind, returns a MusicKit handle.
   * For 'rust' kind (Tauri desktop), returns a file URI.
   */
  resolveStream(track: TrackRef): Promise<StreamHandle>;

  /**
   * Declare what this provider can do for a specific track.
   * Called before every enqueue.
   */
  capabilities(track: TrackRef): Capabilities;

  /**
   * Optional hook called when a track is enqueued (e.g. MusicKit setQueue).
   */
  enqueueHook?(track: TrackRef): void;

  /**
   * Optional hook called when a track is released from the queue.
   */
  releaseHook?(track: TrackRef): void;
}
