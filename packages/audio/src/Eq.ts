/**
 * Eq — 10-band parametric equalizer using a chain of BiquadFilterNodes.
 *
 * Per ARCHITECTURE.md §2.3: 10-band on web via BiquadFilterNode chain,
 * inserted after the source and before the analyser tap and destination.
 *
 * Band center frequencies (Hz): 31, 62, 125, 250, 500, 1k, 2k, 4k, 8k, 16k
 * Each band: peaking EQ filter, gain range ±12 dB.
 */

export const EQ_BANDS_HZ = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;
export type EqBands = (typeof EQ_BANDS_HZ)[number];
export type EqGains = Record<EqBands, number>; // gain in dB, ±12

export function defaultEqGains(): EqGains {
  return Object.fromEntries(EQ_BANDS_HZ.map((hz) => [hz, 0])) as EqGains;
}

export class Eq {
  private readonly _filters: BiquadFilterNode[];

  constructor(ctx: AudioContext) {
    this._filters = EQ_BANDS_HZ.map((hz) => {
      const f = ctx.createBiquadFilter();
      f.type = 'peaking';
      f.frequency.value = hz;
      f.Q.value = 1.4; // ~1 octave bandwidth per band
      f.gain.value = 0;
      return f;
    });

    // Chain the filters in series.
    for (let i = 0; i < this._filters.length - 1; i++) {
      const f = this._filters[i];
      const next = this._filters[i + 1];
      if (f && next) f.connect(next);
    }
  }

  /** The AudioNode that sources should connect INTO. */
  get input(): AudioNode {
    const first = this._filters[0];
    if (!first) throw new Error('EQ has no filters');
    return first;
  }

  /** The AudioNode that should connect OUT to the analyser / destination. */
  get output(): AudioNode {
    const last = this._filters[this._filters.length - 1];
    if (!last) throw new Error('EQ has no filters');
    return last;
  }

  /**
   * Apply an EQ preset by setting all band gains at once.
   * Clamps values to ±12 dB.
   */
  applyGains(gains: EqGains): void {
    EQ_BANDS_HZ.forEach((hz, i) => {
      const filter = this._filters[i];
      if (filter) {
        filter.gain.setTargetAtTime(
          Math.max(-12, Math.min(12, gains[hz])),
          filter.context.currentTime,
          0.01, // 10ms smoothing
        );
      }
    });
  }

  /**
   * Set a single band gain.
   */
  setBand(hz: EqBands, gainDb: number): void {
    const idx = EQ_BANDS_HZ.indexOf(hz);
    const filter = this._filters[idx];
    if (filter) {
      filter.gain.setTargetAtTime(
        Math.max(-12, Math.min(12, gainDb)),
        filter.context.currentTime,
        0.01,
      );
    }
  }

  /**
   * Reset all bands to 0 dB.
   */
  reset(): void {
    for (const f of this._filters) {
      f.gain.setTargetAtTime(0, f.context.currentTime, 0.01);
    }
  }

  disconnect(): void {
    for (const f of this._filters) {
      try {
        f.disconnect();
      } catch {
        /* ok */
      }
    }
  }
}
