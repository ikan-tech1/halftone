/**
 * AudioGraph singleton — the single AudioContext for the entire app session.
 *
 * Implements the exact API from ARCHITECTURE.md §2.1 and fixes all eight
 * failure modes documented in 03-visualizers.md §5.
 *
 * Failure-mode fixes baked in:
 * 1. crossOrigin='anonymous' set BEFORE src — prevents CORS taint on MediaElementAudioSourceNode
 * 2. resume() exposed for call from any user gesture — prevents stuck-suspended AudioContext
 * 3. Wire order: source → analyser → destination, always BEFORE play()
 * 4. pixelRatio capping is handled in VisualizerEngine; AudioGraph owns only audio graph
 * 5. webglcontextlost recovery is handled in VisualizerEngine
 * 6. Butterchurn NaN try/catch in ButterchurnEngine
 * 7. Preset blend timing race in ButterchurnEngine
 * 8. Tauri asset:// handled in LocalAdapter via convertFileSrc()
 */

export interface AudioFeatures {
  /** Frequency domain data — 0..255, length = analyser.frequencyBinCount (fftSize/2). Shared ref; never copied. */
  readonly fft: Uint8Array;
  /** Time domain data — 0..255, length = analyser.fftSize. Shared ref; never copied. */
  readonly waveform: Uint8Array;
  /** Smoothed bass energy 0..1 (bins ~20–250 Hz) */
  bass: number;
  /** Smoothed mid energy 0..1 (bins ~250–2k Hz) */
  mid: number;
  /** Smoothed treble energy 0..1 (bins ~2k–8k Hz) */
  treb: number;
  /** RMS loudness over time-domain buffer, 0..1 */
  loudness: number;
  /** Edge-triggered beat signal from AudioWorklet */
  beat: boolean;
  /** Rolling BPM from AudioWorklet autocorrelation (null until enough data) */
  bpm: number | null;
}

const FFT_SIZE = 2048;
const SMOOTHING = 0.78;

// Bass: bins 1..11 (~20–250 Hz at 44.1 kHz / FFT_SIZE = 2048)
// Mid:  bins 12..95 (~250–2k Hz)
// Treb: bins 96..383 (~2k–8k Hz)
const BASS_START = 1;
const BASS_END = 12;
const MID_END = 96;
const TREB_END = 384;

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * AudioGraph: the single AudioContext for the entire page session.
 *
 * Usage:
 *   const graph = AudioGraph.get();
 *   await graph.attach(audioElement);   // call before play()
 *   await graph.resume();               // call from user gesture
 *   // in rAF loop:
 *   graph.tick();
 *   // graph.features is now fresh
 */
export class AudioGraph {
  private static _instance: AudioGraph | null = null;

  readonly ctx: AudioContext;
  readonly analyser: AnalyserNode;
  readonly features: AudioFeatures;

  // Pre-allocated typed arrays — NEVER replaced, only mutated in place.
  private readonly _fftBytes: Uint8Array;
  private readonly _timeBytes: Uint8Array;

  private _source: MediaElementAudioSourceNode | null = null;
  private _worklet: AudioWorkletNode | null = null;
  private _workletReady = false;

  // Flag: has crossOrigin been set? (failure-mode #1)
  private _corsConfigured = false;

  private constructor() {
    const AudioCtx = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API not supported in this environment.');
    }

    this.ctx = new AudioCtx();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = FFT_SIZE;
    this.analyser.smoothingTimeConstant = SMOOTHING;

    // Allocate once; reused every frame.
    this._fftBytes = new Uint8Array(this.analyser.frequencyBinCount);
    this._timeBytes = new Uint8Array(this.analyser.fftSize);

    this.features = {
      fft: this._fftBytes,
      waveform: this._timeBytes,
      bass: 0,
      mid: 0,
      treb: 0,
      loudness: 0,
      beat: false,
      bpm: null,
    };

    // Failure-mode #2 defence: resume on tab-visible after iOS suspend.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ctx.state !== 'running') {
        void this.ctx.resume();
      }
    });
  }

  /**
   * Singleton accessor. Creates the context the first time; reuses forever.
   * Never call `new AudioGraph()` directly.
   */
  static get(): AudioGraph {
    return (AudioGraph._instance ??= new AudioGraph());
  }

  /**
   * Attach a media element to the audio graph.
   *
   * MUST be called BEFORE el.play() — failure-mode #3.
   * Sets el.crossOrigin = 'anonymous' BEFORE el.src is changed — failure-mode #1.
   *
   * If the element is already attached (same element, second call) this is a no-op.
   * If a different element is attached, the previous source is disconnected.
   *
   * @param el - The HTMLMediaElement to attach.
   * @param gainNode - Optional per-deck GainNode to insert between source and analyser.
   *                   When provided the chain is: source → gainNode → analyser → destination.
   *                   When omitted the chain is: source → analyser → destination.
   *                   Use this to wire QueueManager's _gainA / _gainB into the graph.
   */
  async attach(el: HTMLMediaElement, gainNode?: GainNode): Promise<void> {
    // Failure-mode #1: CORS must be set before src.
    // We set it here so callers don't have to remember the ordering.
    if (!this._corsConfigured || el.crossOrigin !== 'anonymous') {
      el.crossOrigin = 'anonymous';
      this._corsConfigured = true;
    }

    // Disconnect any previous source.
    if (this._source) {
      try {
        this._source.disconnect();
      } catch {
        // May already be disconnected.
      }
    }

    // Failure-mode #3: wire BEFORE play().
    // createMediaElementSource throws if el is already used by another context.
    try {
      this._source = this.ctx.createMediaElementSource(el);
    } catch (err) {
      // Element may have been previously attached to this context; re-throw only
      // if it's a different error than "already connected".
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('already') && !msg.includes('HTMLMediaElement')) {
        throw err;
      }
      // Re-use existing source node if already wired.
      return;
    }

    if (gainNode) {
      // source → gainNode → analyser → destination
      this._source.connect(gainNode);
      gainNode.connect(this.analyser);
    } else {
      // source → analyser → destination
      this._source.connect(this.analyser);
    }
    this.analyser.connect(this.ctx.destination);

    // Optionally boot the AudioWorklet for beat/BPM (non-blocking; fires-and-forgets).
    void this._ensureWorklet();
  }

  /**
   * Resume the AudioContext. Call from every user gesture (click, keypress, touchstart).
   * Safe to call multiple times.
   */
  async resume(): Promise<void> {
    if (this.ctx.state !== 'running') {
      await this.ctx.resume();
    }
  }

  /**
   * Update AudioFeatures in place. Call once per animation frame.
   * Allocates zero new objects or typed arrays.
   */
  tick(): void {
    // Read FFT bytes and time-domain bytes directly into the pre-allocated arrays.
    this.analyser.getByteFrequencyData(this._fftBytes as Uint8Array<ArrayBuffer>);
    this.analyser.getByteTimeDomainData(this._timeBytes as Uint8Array<ArrayBuffer>);

    // 3-band split (bin-index math is precise for FFT_SIZE=2048 at 44.1 kHz)
    let bassSum = 0;
    let midSum = 0;
    let trebSum = 0;

    for (let i = BASS_START; i < BASS_END; i++) bassSum += this._fftBytes[i] ?? 0;
    for (let i = BASS_END; i < MID_END; i++) midSum += this._fftBytes[i] ?? 0;
    for (let i = MID_END; i < TREB_END; i++) trebSum += this._fftBytes[i] ?? 0;

    this.features.bass = Math.min(1, bassSum / ((BASS_END - BASS_START) * 255));
    this.features.mid = Math.min(1, midSum / ((MID_END - BASS_END) * 255));
    this.features.treb = Math.min(1, trebSum / ((TREB_END - MID_END) * 255));

    // RMS loudness over time-domain buffer.
    let rmsSum = 0;
    const len = this._timeBytes.length;
    for (let i = 0; i < len; i++) {
      const v = ((this._timeBytes[i] ?? 128) - 128) / 128;
      rmsSum += v * v;
    }
    this.features.loudness = Math.sqrt(rmsSum / len);
  }

  /**
   * Set metadata-driven beat and BPM (for DRM tracks where FFT is unavailable).
   * Called by the metadata-mode synthesizer in QueueManager.
   */
  setSimulatedBeat(beat: boolean, bpm: number | null): void {
    this.features.beat = beat;
    this.features.bpm = bpm;
  }

  /**
   * Destroy the AudioGraph. Only call on app shutdown — not on route changes.
   * After this, AudioGraph.get() will create a new instance.
   */
  destroy(): void {
    if (this._worklet) {
      try {
        this._worklet.disconnect();
      } catch {
        /* ok */
      }
      this._worklet = null;
    }
    if (this._source) {
      try {
        this._source.disconnect();
      } catch {
        /* ok */
      }
      this._source = null;
    }
    void this.ctx.close();
    AudioGraph._instance = null;
  }

  /**
   * Lazily load the AudioWorklet processor for beat onset + rolling BPM.
   * Non-blocking; failure is silent (the WorkletNode is optional).
   */
  private async _ensureWorklet(): Promise<void> {
    if (this._workletReady || this._worklet) return;
    if (!this._source) return;

    try {
      await this.ctx.audioWorklet.addModule('/worklets/feature-extractor.js');
      const worklet = new AudioWorkletNode(this.ctx, 'feature-extractor');
      // Tap the source — worklet runs in parallel, not in series with destination.
      this._source.connect(worklet);
      worklet.port.onmessage = (e: MessageEvent<{ beat?: boolean; bpm?: number | null }>) => {
        const { beat, bpm } = e.data;
        if (beat !== undefined) this.features.beat = beat;
        if (bpm !== undefined) this.features.bpm = bpm ?? null;
      };
      this._worklet = worklet;
      this._workletReady = true;
    } catch {
      // AudioWorklet may be unavailable (old browsers, insecure contexts).
      // Gracefully degrade — features.beat stays false, features.bpm stays null.
    }
  }
}
