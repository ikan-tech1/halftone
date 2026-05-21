/**
 * Crossfade — equal-power (cosine/sine) ramp between two GainNodes.
 *
 * Used by QueueManager to fade between audioA and audioB during track transitions.
 * The equal-power law maintains constant perceived loudness through the fade.
 */

export interface CrossfadeOptions {
  /** Duration in milliseconds */
  durationMs: number;
  /** AudioContext for scheduling */
  ctx: AudioContext;
  /** GainNode for the track that is fading out */
  gainOut: GainNode;
  /** GainNode for the track that is fading in */
  gainIn: GainNode;
}

/**
 * Execute an equal-power crossfade.
 * Returns a Promise that resolves when the fade completes.
 */
export function crossfade({ durationMs, ctx, gainOut, gainIn }: CrossfadeOptions): Promise<void> {
  const duration = durationMs / 1000;
  const now = ctx.currentTime;
  const end = now + duration;

  // Equal-power fade using a cosine curve on gainOut and a sine curve on gainIn.
  // We schedule at 60 steps for a smooth ramp.
  const steps = Math.max(2, Math.floor(duration * 60));

  for (let i = 0; i <= steps; i++) {
    const t = now + (i / steps) * duration;
    const phase = (i / steps) * (Math.PI / 2);
    gainOut.gain.setValueAtTime(Math.cos(phase), t);
    gainIn.gain.setValueAtTime(Math.sin(phase), t);
  }

  // Ensure final values are exact.
  gainOut.gain.setValueAtTime(0, end);
  gainIn.gain.setValueAtTime(1, end);

  return new Promise((resolve) => {
    setTimeout(resolve, durationMs + 20); // +20ms slop for scheduling
  });
}

/**
 * Instantly mute a GainNode (for quick track cuts when crossfade=0).
 */
export function cutTo(gainOut: GainNode, gainIn: GainNode, ctx: AudioContext): void {
  const now = ctx.currentTime;
  gainOut.gain.setValueAtTime(0, now);
  gainIn.gain.setValueAtTime(1, now);
}
