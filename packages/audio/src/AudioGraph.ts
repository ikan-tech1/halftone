/**
 * AudioGraph stub — delegates to Howler.js for now.
 *
 * HALFTONE-TEAM-3: Replace with the real AudioGraph singleton per
 * ARCHITECTURE.md §2.1 and BUILD_PLAN.md Team 3 deliverables.
 *
 * Real API required:
 *   - One AudioContext, one AnalyserNode, one optional AudioWorkletNode
 *   - attach(el: HTMLMediaElement) — sets crossOrigin before src, wires graph
 *   - tick() — updates features in-place (no new typed arrays)
 *   - resume() — callable from any user gesture
 *   - features — { fft, waveform, bass, mid, treb, loudness }
 */

import { Howl, Howler } from 'howler';

export interface AudioFeatures {
  fft: Uint8Array<ArrayBuffer>;
  waveform: Uint8Array<ArrayBuffer>;
  bass: number;
  mid: number;
  treb: number;
  loudness: number;
}

const FFT_SIZE = 1024;

export class AudioGraph {
  private static _instance: AudioGraph | null = null;

  private _howl: Howl | null = null;
  private _audioContext: AudioContext | null = null;
  private _analyser: AnalyserNode | null = null;
  private _sourceNode: MediaElementAudioSourceNode | null = null;

  /** Pre-allocated buffers — never replaced, always mutated in place. */
  readonly features: AudioFeatures = {
    fft: new Uint8Array(new ArrayBuffer(FFT_SIZE / 2)),
    waveform: new Uint8Array(new ArrayBuffer(FFT_SIZE)),
    bass: 0,
    mid: 0,
    treb: 0,
    loudness: 0,
  };

  private constructor() {}

  static getInstance(): AudioGraph {
    if (!AudioGraph._instance) {
      AudioGraph._instance = new AudioGraph();
    }
    return AudioGraph._instance;
  }

  /**
   * Load and play a URL via Howler (stub for Team 3's full implementation).
   * HALFTONE-TEAM-3: Replace with provider-adapter approach.
   */
  load(urls: string[]): void {
    if (this._howl) {
      try {
        this._howl.unload();
      } catch {
        /* ignore */
      }
    }
    this._howl = new Howl({
      src: urls,
      html5: true,
      format: ['mp3', 'aac', 'ogg'],
      onplay: () => this._wireAnalyser(),
    });
    this._howl.play();
  }

  play(): void {
    if (this._howl) this._howl.play();
  }

  pause(): void {
    if (this._howl) this._howl.pause();
  }

  async resume(): Promise<void> {
    if (this._audioContext?.state === 'suspended') {
      await this._audioContext.resume();
    }
    if (this._howl) this._howl.play();
  }

  setVolume(v: number): void {
    Howler.volume(Math.max(0, Math.min(1, v)));
  }

  setMute(m: boolean): void {
    Howler.mute(m);
  }

  /** Called every animation frame — mutates feature buffers in place. */
  tick(): void {
    if (!this._analyser) return;
    this._analyser.getByteFrequencyData(this.features.fft);
    this._analyser.getByteTimeDomainData(this.features.waveform);

    const fft = this.features.fft;
    const len = fft.length;
    const bassEnd = Math.floor(len * 0.07);
    const midEnd = Math.floor(len * 0.35);

    let bassSum = 0;
    let midSum = 0;
    let trebSum = 0;
    let totalSum = 0;
    for (let i = 0; i < len; i++) {
      const v = fft[i] ?? 0;
      if (i < bassEnd) bassSum += v;
      else if (i < midEnd) midSum += v;
      else trebSum += v;
      totalSum += v;
    }
    this.features.bass = bassSum / (bassEnd || 1) / 255;
    this.features.mid = midSum / (midEnd - bassEnd || 1) / 255;
    this.features.treb = trebSum / (len - midEnd || 1) / 255;
    this.features.loudness = totalSum / len / 255;
  }

  private _wireAnalyser(): void {
    if (this._sourceNode) return; // already wired

    try {
      type W = Window & { webkitAudioContext?: typeof AudioContext };
      const AudioCtor = window.AudioContext || (window as W).webkitAudioContext;
      if (!AudioCtor) return;

      const ctx = this._audioContext ?? new AudioCtor();
      if (ctx.state === 'suspended') void ctx.resume();

      // Get the underlying <audio> element from Howler
      type HowlInternal = { _sounds?: Array<{ _node?: HTMLMediaElement }> };
      const node = (this._howl as unknown as HowlInternal)?._sounds?.[0]?._node;
      if (!node) return;

      let source: MediaElementAudioSourceNode;
      try {
        source = ctx.createMediaElementSource(node);
      } catch {
        // Already has a source node — skip rewiring.
        return;
      }

      const analyser = ctx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(ctx.destination);

      this._audioContext = ctx;
      this._analyser = analyser;
      this._sourceNode = source;
    } catch {
      // CORS-tainted or unsupported — visualizer will fall back to procedural motion.
    }
  }
}
