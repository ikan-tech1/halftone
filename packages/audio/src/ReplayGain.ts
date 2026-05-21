/**
 * ReplayGain / EBU R128 loudness normalization.
 *
 * Per ARCHITECTURE.md §2.3: read from track tags (precomputed LUFS at ingest);
 * apply as gain offset on the source GainNode.
 *
 * Reference level: -14 LUFS (streaming standard, per EBU R128 / Spotify / Apple).
 * If trackLufs is not available, pass null and no gain adjustment is made.
 */

const REFERENCE_LUFS = -14;

/**
 * Compute the linear gain multiplier to normalize a track to the reference level.
 *
 * @param trackLufs - Measured integrated loudness of the track in LUFS (e.g., -18.5)
 *                    Pass null to get a multiplier of 1 (no adjustment).
 * @param preGainDb - Additional pre-gain offset in dB (default 0)
 * @param limitDb   - Maximum gain in dB to prevent clipping (default +3)
 * @returns linear gain factor (apply to GainNode.gain.value)
 */
export function replayGainFactor(trackLufs: number | null, preGainDb = 0, limitDb = 3): number {
  if (trackLufs === null) return 1;
  const gainDb = REFERENCE_LUFS - trackLufs + preGainDb;
  const clampedDb = Math.min(gainDb, limitDb);
  return Math.pow(10, clampedDb / 20);
}

/**
 * Parse a ReplayGain tag string (e.g. "+1.23 dB", "-4.50 dB") to a dB value.
 * Returns null if parsing fails.
 */
export function parseReplayGainTag(tag: string | null | undefined): number | null {
  if (!tag) return null;
  const match = tag.match(/([+-]?\d+(?:\.\d+)?)\s*dB/i);
  if (!match || !match[1]) return null;
  return Number.parseFloat(match[1]);
}

/**
 * Convert a ReplayGain dB value to a LUFS approximation.
 * ReplayGain uses -89 dBFS as its reference; EBU R128 uses -23 LUFS.
 * This is a rough approximation — accurate to ±1 LU for typical material.
 */
export function replayGainDbToLufs(replayGainDb: number): number {
  // RG reference ≈ -18 LUFS for typical pop material under RG 2.0
  return -18 - replayGainDb;
}

/**
 * Apply replay gain to a GainNode.
 * Safe to call mid-playback — uses exponential ramp to avoid clicks.
 */
export function applyReplayGain(
  gainNode: GainNode,
  ctx: AudioContext,
  trackLufs: number | null,
  preGainDb = 0,
): void {
  const factor = replayGainFactor(trackLufs, preGainDb);
  gainNode.gain.setTargetAtTime(factor, ctx.currentTime, 0.05);
}
