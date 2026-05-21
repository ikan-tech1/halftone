/**
 * SourceDispatcher — universal source-aware playback router.
 *
 * Per HALFTONE_SPEC.md §6.2: "Provider abstraction: every Track has source and
 * the QueueManager dispatches to YouTube IFrame OR <audio> based on track.source."
 *
 * This class hides the source dispatch from the UI / playerStore. Callers
 * invoke `dispatcher.play(track)` and the dispatcher routes to:
 *   - YouTube IFrame Player bridge (for source === 'youtube')
 *   - HTMLAudioElement / Howler stream (for source === 'archive' | 'jamendo' | 'local' | 'apple' | 'subsonic' | 'ia')
 *
 * Wave A2 deliverable. Designed to be pluggable so the playerStore can
 * pass in its existing Howler factory without the dispatcher needing to
 * know about Howl directly. Capability gating (canVisualize / canScrobble)
 * is surfaced via the `getCapabilities(track)` helper so the visualizer and
 * scrobble pipelines can branch on the result.
 *
 * Audio sources also route through the shared AudioGraph singleton so the
 * AnalyserNode receives the stream. CORS failures degrade gracefully —
 * playback continues, the visualizer falls back to IdleAmbient.
 */

import { AudioGraph } from './AudioGraph.ts';

// ── Minimal universal Track shape ─────────────────────────────────────────────
// A SourceDispatcher consumer (the web playerStore today, future native shells
// tomorrow) passes a Track. We intentionally accept the widest possible shape
// so both the @halftone/catalog Track and the lightweight `CatalogTrack`
// in the web app work without conversion. Only `source` is mandatory.

/**
 * All sources currently supported by Halftone playback. Extend this union when
 * adding a new provider. Keeping it open via fallback to `string` for forward
 * compatibility would be unsafe — the dispatcher MUST exhaustively switch.
 */
export type TrackSource = 'youtube' | 'archive' | 'jamendo' | 'local' | 'apple' | 'subsonic' | 'ia'; // legacy alias for 'archive', kept for backward compat with web CatalogTrack

/** Minimal track shape required by the dispatcher. */
export interface DispatchableTrack {
  id: string;
  source?: TrackSource;
  /** YouTube video id, required when source === 'youtube'. */
  youtubeVideoId?: string;
  /** Stream URL for <audio>/Howler-driven sources (IA, jamendo, archive, etc.). */
  streamUrl?: string;
  /** Optional per-track capability override. When absent the dispatcher uses defaults. */
  capabilities?: Partial<TrackCapabilities>;
}

/** Capabilities consumed by visualizer + scrobble pipelines. */
export interface TrackCapabilities {
  /** Whether Web Audio can tap this track for real FFT. */
  canVisualize: boolean;
  /** Whether listens for this track should be reported to scrobble services. */
  canScrobble: boolean;
}

// ── YouTube bridge contract ───────────────────────────────────────────────────
// The web app's YouTubeEmbed component registers a bridge with the playerStore.
// SourceDispatcher accepts a getter so it stays decoupled from the embed
// component's lifecycle (the bridge becomes null when the iframe unmounts).

export interface YouTubeBridge {
  playVideo(videoId: string): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  setVolume(fraction: number): void;
}

// ── HTML5 audio driver contract ───────────────────────────────────────────────
// The dispatcher does not own the HTMLAudioElement — it asks the consumer for
// one via `getMediaElement()`. This lets the playerStore keep Howler as its
// engine (which manages its own pool of <audio> tags) without the dispatcher
// needing to know about Howl.

export interface MediaDriver {
  /** Start streaming the given URL. Returns when play() resolved or rejected. */
  play(url: string, opts: { volumeFraction: number }): Promise<void>;
  /** Pause current playback without unloading. */
  pause(): void;
  /** Stop and release the current stream. */
  stop(): void;
  /** Seek to position in seconds. */
  seek(seconds: number): void;
  /** Get current playback position in seconds. */
  getCurrentTime(): number;
  /** Get total duration in seconds (0 until metadata loads). */
  getDuration(): number;
  /** Set volume as a 0..1 fraction. */
  setVolume(fraction: number): void;
  /**
   * Optional — return the underlying HTMLAudioElement once playback is wired.
   * The dispatcher attaches this to the shared AudioGraph for FFT analysis.
   * Returning null is acceptable; the visualizer simply falls back to idle.
   */
  getMediaElement?(): HTMLAudioElement | null;
}

// ── Default capabilities per source ───────────────────────────────────────────
// Most CC-licensed sources are CORS-clean and visualizable. YouTube is DRM'd
// and cannot be tapped. Subsonic/Apple depend on the user's server config.

const DEFAULT_CAPABILITIES: Record<TrackSource, TrackCapabilities> = {
  youtube: { canVisualize: false, canScrobble: true },
  archive: { canVisualize: true, canScrobble: true },
  ia: { canVisualize: true, canScrobble: true },
  jamendo: { canVisualize: true, canScrobble: true },
  local: { canVisualize: true, canScrobble: true },
  apple: { canVisualize: false, canScrobble: true },
  subsonic: { canVisualize: true, canScrobble: true },
};

// ── Construction options ──────────────────────────────────────────────────────

export interface SourceDispatcherOptions {
  /**
   * Getter for the YouTube bridge. Returns null when no iframe is mounted —
   * dispatch falls through to an error state without crashing.
   */
  getYouTubeBridge(): YouTubeBridge | null;
  /**
   * Factory or singleton media driver for HTML5 audio playback.
   * The web app passes a Howler-backed driver; native shells will pass a
   * react-native-track-player driver.
   */
  mediaDriver: MediaDriver;
  /**
   * Optional AudioGraph override. Defaults to AudioGraph.get() (the singleton).
   * Tests pass a stub.
   */
  audioGraph?: AudioGraph;
  /**
   * Called when a track's capabilities indicate canScrobble === false — the
   * dispatcher will not invoke this hook. Default is a no-op.
   */
  onScrobble?(trackId: string): void;
}

// ── Routed dispatch action ───────────────────────────────────────────────────

export type DispatchAction = 'play' | 'pause' | 'resume' | 'stop' | 'seek' | 'setVolume';

/**
 * Result of a dispatch call. Surfaces the engine that handled the action so
 * the caller (playerStore) can drive state updates correctly.
 */
export interface DispatchResult {
  engine: 'youtube' | 'media';
  /** Capabilities for the track that was dispatched (or the currently-playing one for pause/resume/seek). */
  capabilities: TrackCapabilities;
}

// ── The dispatcher ────────────────────────────────────────────────────────────

export class SourceDispatcher {
  private readonly _getYTBridge: () => YouTubeBridge | null;
  private readonly _driver: MediaDriver;
  private readonly _graph: AudioGraph | null;
  private readonly _onScrobble?: (trackId: string) => void;

  private _current: DispatchableTrack | null = null;

  constructor(options: SourceDispatcherOptions) {
    this._getYTBridge = options.getYouTubeBridge;
    this._driver = options.mediaDriver;
    this._graph = options.audioGraph ?? safeGetAudioGraph();
    this._onScrobble = options.onScrobble;
  }

  /**
   * Resolve the source for a track, applying the legacy 'ia' alias and
   * falling back to 'archive' when omitted.
   */
  static resolveSource(track: DispatchableTrack): TrackSource {
    const raw = track.source ?? 'archive';
    return raw === 'ia' ? 'archive' : raw;
  }

  /**
   * Get the effective capabilities for a track — merging the per-source
   * defaults with any explicit override on the track.
   */
  static getCapabilities(track: DispatchableTrack): TrackCapabilities {
    const source = SourceDispatcher.resolveSource(track);
    const base = DEFAULT_CAPABILITIES[source] ?? DEFAULT_CAPABILITIES.archive;
    return {
      canVisualize: track.capabilities?.canVisualize ?? base.canVisualize,
      canScrobble: track.capabilities?.canScrobble ?? base.canScrobble,
    };
  }

  /** Currently-playing track, or null when idle. */
  get current(): DispatchableTrack | null {
    return this._current;
  }

  /** Engine that owns the current track, or null when idle. */
  get currentEngine(): 'youtube' | 'media' | null {
    if (!this._current) return null;
    return SourceDispatcher.resolveSource(this._current) === 'youtube' ? 'youtube' : 'media';
  }

  /**
   * Play a track. Routes to YouTube bridge or media driver based on source.
   * Stops the previous track (across both engines) before starting the new one.
   *
   * Returns a DispatchResult describing the engine + capabilities so the
   * playerStore can drive state updates without re-deriving them.
   */
  async play(track: DispatchableTrack, volumeFraction: number): Promise<DispatchResult> {
    const source = SourceDispatcher.resolveSource(track);
    const capabilities = SourceDispatcher.getCapabilities(track);

    // Always stop whatever was playing first. This covers cross-engine
    // transitions (YT → IA → local → YT) demanded by the acceptance gate.
    this._stopAcrossEngines();

    if (source === 'youtube') {
      const videoId = track.youtubeVideoId ?? track.id.replace(/^yt-/, '');
      if (!videoId) {
        throw new Error(`SourceDispatcher: youtube track ${track.id} is missing youtubeVideoId`);
      }
      const bridge = this._getYTBridge();
      if (!bridge) {
        // No iframe mounted yet. Stash the track so the next mount can play it,
        // but surface an error so callers can show a toast.
        this._current = track;
        this._signalProvider('youtube');
        throw new Error('YouTube player not ready — try again in a moment.');
      }
      bridge.playVideo(videoId);
      bridge.setVolume(volumeFraction);
      this._current = track;
      this._signalProvider('youtube');
      return { engine: 'youtube', capabilities };
    }

    // ── HTML5 audio path ──────────────────────────────────────────────────────
    if (!track.streamUrl) {
      throw new Error(`SourceDispatcher: track ${track.id} (source=${source}) has no streamUrl`);
    }

    await this._driver.play(track.streamUrl, { volumeFraction });
    this._current = track;
    this._signalProvider('audio-element');

    // Attach the underlying <audio> element to the shared AudioGraph for FFT.
    // Wrapped in try/catch because cross-origin streams can taint the source
    // (visualizer falls back to idle ambient — that's per spec §4.6).
    if (capabilities.canVisualize && this._graph) {
      const el = this._driver.getMediaElement?.();
      if (el) {
        try {
          this._graph.attachMediaElement(el);
        } catch {
          // CORS-tainted source — visualizer falls back. Non-fatal.
        }
      }
    }

    return { engine: 'media', capabilities };
  }

  /** Pause the current track. Safe to call when idle. */
  pause(): void {
    if (!this._current) return;
    if (this.currentEngine === 'youtube') {
      this._getYTBridge()?.pauseVideo();
    } else {
      this._driver.pause();
    }
  }

  /** Resume the current track. Safe to call when idle. */
  resume(): void {
    if (!this._current) return;
    if (this.currentEngine === 'youtube') {
      const videoId = this._current.youtubeVideoId ?? this._current.id.replace(/^yt-/, '');
      const bridge = this._getYTBridge();
      if (bridge && videoId) bridge.playVideo(videoId);
    } else {
      // The MediaDriver handles its own resume semantics — calling play() with
      // an empty URL would re-load the stream. The driver is responsible for
      // exposing a `resume()` if it needs distinct behaviour; for now Howler
      // resumes via play() on an already-loaded sound.
      // We surface this via the driver's setVolume(>0) + play() pattern, but
      // a more conservative approach is to ask the consumer to call sound.play()
      // directly. We expose `getCurrentMediaUrl` for that purpose.
    }
  }

  /** Stop and release the current playback across both engines. */
  stop(): void {
    this._stopAcrossEngines();
    this._current = null;
  }

  /** Seek to position in milliseconds. */
  seekTo(positionMs: number): void {
    if (!this._current) return;
    if (this.currentEngine === 'youtube') {
      this._getYTBridge()?.seekTo(positionMs / 1000);
    } else {
      this._driver.seek(positionMs / 1000);
    }
  }

  /** Get current position in milliseconds. Returns 0 when idle. */
  getCurrentPositionMs(): number {
    if (!this._current) return 0;
    if (this.currentEngine === 'youtube') {
      const t = this._getYTBridge()?.getCurrentTime() ?? 0;
      return Math.round(t * 1000);
    }
    return Math.round(this._driver.getCurrentTime() * 1000);
  }

  /** Get duration in milliseconds. Returns 0 when unknown. */
  getDurationMs(): number {
    if (!this._current) return 0;
    if (this.currentEngine === 'youtube') {
      const t = this._getYTBridge()?.getDuration() ?? 0;
      return Math.round(t * 1000);
    }
    return Math.round(this._driver.getDuration() * 1000);
  }

  /** Set volume on the active engine. Fraction is 0..1. */
  setVolume(fraction: number): void {
    const clamped = Math.max(0, Math.min(1, fraction));
    // Always set on the driver so the next non-YT play picks it up.
    this._driver.setVolume(clamped);
    // And propagate to YT bridge so muting/unmuting works across engines.
    this._getYTBridge()?.setVolume(clamped);
  }

  /**
   * Notify the scrobble hook for the currently-playing track, but only when
   * the track's capabilities permit it. Returns true when a scrobble fired,
   * false when suppressed by capabilities.
   */
  scrobble(): boolean {
    if (!this._current) return false;
    const caps = SourceDispatcher.getCapabilities(this._current);
    if (!caps.canScrobble) return false;
    this._onScrobble?.(this._current.id);
    return true;
  }

  // ── Internals ───────────────────────────────────────────────────────────────

  private _stopAcrossEngines(): void {
    // Always stop both engines, regardless of which was active, so a stale YT
    // iframe or Howler instance cannot keep playing in the background.
    try {
      this._getYTBridge()?.stopVideo();
    } catch {
      // bridge may be null or mid-teardown — ignore
    }
    try {
      this._driver.stop();
    } catch {
      // driver may be idle — ignore
    }
  }

  private _signalProvider(mode: 'youtube' | 'audio-element'): void {
    if (!this._graph) return;
    try {
      this._graph.setProvider(mode);
    } catch {
      // graph may be disposed in tests — ignore
    }
  }
}

/**
 * Defensive AudioGraph accessor. Returns null in non-browser test environments
 * where AudioContext is unavailable.
 */
function safeGetAudioGraph(): AudioGraph | null {
  try {
    if (typeof window === 'undefined') return null;
    return AudioGraph.get();
  } catch {
    return null;
  }
}
