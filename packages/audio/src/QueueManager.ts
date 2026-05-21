/**
 * QueueManager — dual <audio> element scheduler for gapless + crossfade.
 *
 * Per ARCHITECTURE.md §2.2:
 * - Owns two <audio> elements (audioA / audioB) for gapless scheduling on web.
 * - While A plays, B preloads the next track; at crossfade-start, both ramp
 *   via GainNodes (equal-power, see Crossfade.ts).
 * - Applies ReplayGain normalization on source GainNodes.
 * - Behind a Tauri bridge on desktop (Team 7 implements the Rust side).
 *
 * Failure-mode fixes:
 * - crossOrigin='anonymous' is set via AudioGraph.attach() BEFORE src changes.
 * - AudioContext is resumed on every play() call.
 * - Source → analyser wiring happens in AudioGraph.attach() BEFORE play().
 */

import { AudioGraph } from './AudioGraph.ts';
import { crossfade, cutTo } from './Crossfade.ts';
import type { ProviderAdapter, TrackRef } from './ProviderAdapters/index.ts';
import { applyReplayGain } from './ReplayGain.ts';
import type { DispatchableTrack, SourceDispatcher } from './SourceDispatcher.ts';
import { MusicKitNotImplementedError } from './errors.ts';

export type RepeatMode = 'off' | 'one' | 'all';
export type ShuffleMode = 'off' | 'smart' | 'dumb';

export interface QueueManagerOptions {
  /** Crossfade duration in milliseconds (0 = gapless cut). */
  crossfadeMs?: number;
  gaplessMode?: boolean;
  repeat?: RepeatMode;
  shuffle?: ShuffleMode;
}

const DEFAULT_CROSSFADE_MS = 0;

export class QueueManager {
  private _graph: AudioGraph;
  private _adapter: ProviderAdapter | null = null;
  /**
   * Optional SourceDispatcher (Wave A2). When provided, multi-source tracks
   * (YouTube + Howler-backed streams) are routed through the dispatcher
   * instead of the ProviderAdapter pipeline. Native shells / future use
   * cases that need cross-engine queueing should plug a dispatcher in here.
   */
  private _dispatcher: SourceDispatcher | null = null;

  // Dual audio element pair for gapless scheduling.
  private _audioA: HTMLAudioElement;
  private _audioB: HTMLAudioElement;
  private _gainA: GainNode;
  private _gainB: GainNode;
  private _activeEl: 'A' | 'B' = 'A';

  // Queue state.
  current: TrackRef | null = null;
  queue: TrackRef[] = [];
  history: TrackRef[] = [];
  repeat: RepeatMode;
  shuffle: ShuffleMode;
  crossfadeMs: number;
  gaplessMode: boolean;

  // BPM simulation interval for metadata-mode tracks.
  private _simBeatInterval: ReturnType<typeof setInterval> | null = null;

  // Callbacks.
  onTrackChange?: (track: TrackRef | null) => void;
  onPlaybackEnd?: () => void;
  onError?: (err: Error) => void;

  constructor(options: QueueManagerOptions = {}) {
    this._graph = AudioGraph.get();
    this.crossfadeMs = options.crossfadeMs ?? DEFAULT_CROSSFADE_MS;
    this.gaplessMode = options.gaplessMode ?? true;
    this.repeat = options.repeat ?? 'off';
    this.shuffle = options.shuffle ?? 'off';

    const ctx = this._graph.ctx;

    // Create the dual audio elements.
    this._audioA = this._createAudioElement();
    this._audioB = this._createAudioElement();

    // Create gain nodes for crossfade / ReplayGain.
    // Both nodes are wired into the audio graph via AudioGraph.attach(el, gainNode):
    //   source → gainNode → analyser → destination
    // This ensures crossfade and ReplayGain gain changes actually reach the analyser.
    this._gainA = ctx.createGain();
    this._gainA.gain.value = 1;
    this._gainB = ctx.createGain();
    this._gainB.gain.value = 0;
  }

  /** Register the provider adapter to use for stream resolution. */
  setAdapter(adapter: ProviderAdapter): void {
    this._adapter = adapter;
  }

  /**
   * Register a SourceDispatcher (Wave A2). Use playSource() to dispatch via it.
   * The existing play()/next()/previous() flow continues to use the
   * ProviderAdapter path so this is purely additive.
   */
  setDispatcher(dispatcher: SourceDispatcher | null): void {
    this._dispatcher = dispatcher;
  }

  /**
   * Multi-source aware play — dispatches via the registered SourceDispatcher.
   * Use this for tracks coming from the universal catalog (YouTube + Howler
   * sources). Throws when no dispatcher has been registered.
   */
  async playSource(track: DispatchableTrack, volumeFraction = 1): Promise<void> {
    if (!this._dispatcher) {
      throw new Error('QueueManager: no SourceDispatcher registered. Call setDispatcher() first.');
    }
    await this._dispatcher.play(track, volumeFraction);
  }

  /** Play a track immediately. */
  async play(track: TrackRef): Promise<void> {
    if (!this._adapter) throw new Error('No provider adapter set.');

    const previousTrack = this.current;
    if (previousTrack) this.history.push(previousTrack);

    this.current = track;
    this.onTrackChange?.(track);

    const capabilities = this._adapter.capabilities(track);
    this._adapter.enqueueHook?.(track);

    // Metadata mode for non-visualizable tracks.
    if (!capabilities.canVisualize) {
      this._startMetadataMode(track);
      if (capabilities.canGapless) {
        await this._playMusicKit(track);
      }
      return;
    }

    // Real audio mode.
    this._stopMetadataMode();
    const handle = await this._adapter.resolveStream(track);

    if (handle.kind !== 'mediaElement' || !handle.url) {
      throw new Error(`Unexpected stream kind: ${handle.kind}`);
    }

    const el = this._activeEl === 'A' ? this._audioA : this._audioB;

    // Failure-mode #1 + #3: crossOrigin set BEFORE src; graph wired BEFORE play().
    // Pass the deck-specific GainNode so the chain is:
    //   source → gainNode → analyser → destination
    // This ensures ReplayGain and crossfade gain changes reach the analyser.
    const gainNode = this._activeEl === 'A' ? this._gainA : this._gainB;
    await this._graph.attach(el, gainNode);
    el.src = handle.url;

    // Apply ReplayGain on the same deck-specific GainNode we wired into the graph.
    if (handle.loudnessLufs !== undefined) {
      applyReplayGain(gainNode, this._graph.ctx, handle.loudnessLufs ?? null);
    }

    // Failure-mode #2: resume context from user gesture path.
    await this._graph.resume();

    // Gapless / crossfade: if other element is playing, crossfade.
    if (previousTrack && this.crossfadeMs > 0) {
      const oldEl = this._activeEl === 'A' ? this._audioB : this._audioA;
      const oldGain = this._activeEl === 'A' ? this._gainB : this._gainA;
      const newGain = this._activeEl === 'A' ? this._gainA : this._gainB;
      await el.play();
      await crossfade({
        durationMs: this.crossfadeMs,
        ctx: this._graph.ctx,
        gainOut: oldGain,
        gainIn: newGain,
      });
      oldEl.pause();
    } else {
      const otherEl = this._activeEl === 'A' ? this._audioB : this._audioA;
      const thisGain = this._activeEl === 'A' ? this._gainA : this._gainB;
      const otherGain = this._activeEl === 'A' ? this._gainB : this._gainA;
      otherEl.pause();
      cutTo(otherGain, thisGain, this._graph.ctx);
      await el.play();
    }

    // Preload the next track.
    this._preloadNext();
  }

  /** Pause current playback. */
  pause(): void {
    this._getActiveEl().pause();
    this._stopMetadataMode();
  }

  /** Resume paused playback. */
  async resume(): Promise<void> {
    await this._graph.resume();
    await this._getActiveEl().play();
    if (this.current && this._adapter) {
      const cap = this._adapter.capabilities(this.current);
      if (!cap.canVisualize) {
        this._startMetadataMode(this.current);
      }
    }
  }

  /** Seek to position in seconds. */
  seek(seconds: number): void {
    this._getActiveEl().currentTime = seconds;
  }

  /** Skip to next track in queue. */
  async next(): Promise<void> {
    const nextTrack = this._dequeue();
    if (nextTrack) {
      this._swapActiveEl();
      await this.play(nextTrack);
    } else if (this.repeat === 'all' && this.history.length > 0) {
      // Wrap around: move history back to queue.
      this.queue = [...this.history.reverse()];
      this.history = [];
      const first = this.queue.shift();
      if (first) {
        this._swapActiveEl();
        await this.play(first);
      }
    } else {
      this.onPlaybackEnd?.();
    }
  }

  /** Go back to previous track. */
  async previous(): Promise<void> {
    const prev = this.history.pop();
    if (prev) {
      if (this.current) this.queue.unshift(this.current);
      this._swapActiveEl();
      await this.play(prev);
    } else {
      // Restart current track.
      this.seek(0);
    }
  }

  /** Enqueue a track at the end of the queue. */
  enqueue(track: TrackRef): void {
    this.queue.push(track);
    this._preloadNext();
  }

  /** Enqueue a track to play next. */
  enqueueNext(track: TrackRef): void {
    this.queue.unshift(track);
    this._preloadNext();
  }

  /** Clear the queue (does not stop current). */
  clearQueue(): void {
    this.queue = [];
  }

  /** Get current playback position in seconds. */
  get position(): number {
    return this._getActiveEl().currentTime;
  }

  /** Get current track duration in seconds. */
  get duration(): number {
    return this._getActiveEl().duration || 0;
  }

  /** Get whether audio is currently playing. */
  get isPlaying(): boolean {
    const el = this._getActiveEl();
    return !el.paused && !el.ended && el.readyState > 2;
  }

  private _createAudioElement(): HTMLAudioElement {
    const el = new Audio();
    el.preload = 'auto';
    // crossOrigin is set by AudioGraph.attach() before src changes.
    el.addEventListener('ended', () => {
      void this.next();
    });
    el.addEventListener('error', (e) => {
      this.onError?.(new Error(`Audio error: ${el.error?.message ?? String(e)}`));
    });
    return el;
  }

  private _getActiveEl(): HTMLAudioElement {
    return this._activeEl === 'A' ? this._audioA : this._audioB;
  }

  private _swapActiveEl(): void {
    this._activeEl = this._activeEl === 'A' ? 'B' : 'A';
  }

  private _dequeue(): TrackRef | null {
    if (this.repeat === 'one' && this.current) {
      return this.current;
    }
    if (this.shuffle === 'dumb' && this.queue.length > 0) {
      const idx = Math.floor(Math.random() * this.queue.length);
      const [track] = this.queue.splice(idx, 1);
      return track ?? null;
    }
    return this.queue.shift() ?? null;
  }

  private _preloadNext(): void {
    const nextTrack = this.queue[0];
    if (!nextTrack || !this._adapter) return;
    const cap = this._adapter.capabilities(nextTrack);
    if (!cap.canVisualize) return;

    // Preload in the inactive element.
    void this._adapter
      .resolveStream(nextTrack)
      .then((handle) => {
        if (handle.kind !== 'mediaElement' || !handle.url) return;
        const el = this._activeEl === 'A' ? this._audioB : this._audioA;
        el.crossOrigin = 'anonymous'; // Pre-set before src
        el.src = handle.url;
        el.preload = 'auto';
        el.load(); // Trigger browser preload without play.
      })
      .catch(() => {
        /* Preload failure is non-fatal */
      });
  }

  private _startMetadataMode(track: TrackRef): void {
    this._stopMetadataMode();
    const bpm = track.bpm ?? 120;
    const intervalMs = (60 / bpm) * 1000;
    let beat = false;
    this._simBeatInterval = setInterval(() => {
      beat = !beat;
      this._graph.setSimulatedBeat(beat, bpm);
    }, intervalMs / 2);
  }

  private _stopMetadataMode(): void {
    if (this._simBeatInterval !== null) {
      clearInterval(this._simBeatInterval);
      this._simBeatInterval = null;
    }
  }

  private async _playMusicKit(track: TrackRef): Promise<void> {
    // HALFTONE-TEAM-6: implement via @halftone/data Apple MusicKit client
    // musicKit.setQueue({ song: track.id }).then(() => musicKit.play())
    throw new MusicKitNotImplementedError(
      `MusicKit playback for track ${track.id} not yet wired`,
      track.id,
    );
  }
}
