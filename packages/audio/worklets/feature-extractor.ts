/**
 * AudioWorklet processor: feature-extractor
 *
 * Runs on the audio render thread (separate from the main thread).
 * Computes beat onset detection and rolling BPM via autocorrelation.
 * Posts { beat, bpm } messages to the main thread at ~60 Hz.
 *
 * This file is compiled and served as /worklets/feature-extractor.js.
 * Registration: ctx.audioWorklet.addModule('/worklets/feature-extractor.js')
 * Instantiation: new AudioWorkletNode(ctx, 'feature-extractor')
 */

// AudioWorklet global scope declarations (not in default TypeScript lib).
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
  process(
    inputs: Float32Array[][],
    outputs: Float32Array[][],
    parameters: Record<string, Float32Array>,
  ): boolean;
}
declare function registerProcessor(name: string, ctor: new () => AudioWorkletProcessor): void;
declare const sampleRate: number;
declare const currentTime: number;

class FeatureExtractor extends AudioWorkletProcessor {
  // Rolling energy buffer for onset detection (last 2s at ~60 Hz frames).
  private _energyHistory: Float32Array;
  private _historyIdx = 0;
  private readonly _historyLen = 120; // 2s × 60 frames

  // Onset timestamps for BPM autocorrelation (last 4s).
  private _onsets: number[];
  private readonly _maxOnsets = 256;

  // State for edge detection.
  private _lastEnergy = 0;
  private _lastBeat = false;
  private _lastBpm: number | null = null;

  // Frame counter for throttling postMessage.
  private _frame = 0;
  private readonly _postEvery = 2; // post every 2 process() calls (~64 samples/call at 128 block)

  // Energy threshold multiplier for onset detection.
  private readonly _onsetThresh = 1.5;

  constructor() {
    super();
    this._energyHistory = new Float32Array(this._historyLen);
    this._onsets = [];
  }

  process(inputs: Float32Array[][]): boolean {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) return true;

    const channel = input[0];
    const n = channel.length;

    // Compute RMS energy for this block.
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const s = channel[i] ?? 0;
      sum += s * s;
    }
    const energy = Math.sqrt(sum / n);

    // Store in rolling history.
    this._energyHistory[this._historyIdx] = energy;
    this._historyIdx = (this._historyIdx + 1) % this._historyLen;

    // Compute mean energy over history for adaptive threshold.
    let meanEnergy = 0;
    for (let i = 0; i < this._historyLen; i++) {
      meanEnergy += this._energyHistory[i] ?? 0;
    }
    meanEnergy /= this._historyLen;

    // Beat onset: energy peak above threshold AND rising edge (not already in a beat).
    const threshold = meanEnergy * this._onsetThresh;
    const isBeat =
      energy > threshold &&
      energy > this._lastEnergy &&
      !this._lastBeat;

    if (isBeat) {
      const t = currentTime;
      this._onsets.push(t);
      // Keep only the last 4 seconds.
      const cutoff = t - 4;
      while (this._onsets.length > 0 && (this._onsets[0] ?? 0) < cutoff) {
        this._onsets.shift();
      }
      // Cap array length.
      if (this._onsets.length > this._maxOnsets) {
        this._onsets.splice(0, this._onsets.length - this._maxOnsets);
      }
    }

    this._lastEnergy = energy;
    this._lastBeat = isBeat;

    // Post to main thread at reduced rate.
    this._frame++;
    if (this._frame % this._postEvery === 0) {
      // Recompute BPM only when a new beat landed (cheap).
      if (isBeat && this._onsets.length >= 4) {
        this._lastBpm = this._computeBpm();
      }
      this.port.postMessage({
        beat: isBeat,
        bpm: this._lastBpm,
      });
    }

    return true; // keep processor alive
  }

  /**
   * Estimate BPM via inter-onset interval (IOI) histogram autocorrelation.
   * Simple and good enough for 60–200 BPM music.
   */
  private _computeBpm(): number | null {
    const onsets = this._onsets;
    const n = onsets.length;
    if (n < 4) return null;

    // Compute IOIs.
    const iois: number[] = [];
    for (let i = 1; i < n; i++) {
      const ioi = (onsets[i] ?? 0) - (onsets[i - 1] ?? 0);
      if (ioi > 0.2 && ioi < 2.0) {
        // 30–300 BPM range
        iois.push(ioi);
      }
    }
    if (iois.length < 2) return null;

    // Median IOI → BPM.
    iois.sort((a, b) => a - b);
    const medianIoi = iois[Math.floor(iois.length / 2)] ?? 0.5;
    const bpm = 60 / medianIoi;

    // Clamp to musically reasonable range.
    if (bpm < 40 || bpm > 240) return null;
    return Math.round(bpm);
  }
}

registerProcessor('feature-extractor', FeatureExtractor);
