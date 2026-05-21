/**
 * DJStreamingDot — the small pulsing Acid Lime dot rendered inline at the
 * end of a streaming DJ message body.
 *
 * HALFTONE_SPEC.md §4.7: "show a small pulsing dot at the end of the
 * streaming message". Acid Lime per §3.4 because the dot is an AI/machine
 * accent. Uses a tight 1.6s ease cycle per the motion spec.
 *
 * Reduced-motion: the keyframe is gated by a media query in tokens.css
 * which collapses durations, so the dot naturally stops pulsing.
 */

import { keyframes } from './pulse-keyframes';

export function DJStreamingDot() {
  return (
    <output
      aria-label="The DJ is composing"
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        marginLeft: 6,
        width: 8,
        height: 8,
        background: 'var(--acid-lime)',
        border: '1px solid var(--ink)',
        animation: 'ht-dj-pulse 1.6s ease-in-out infinite',
      }}
    >
      <style>{keyframes}</style>
    </output>
  );
}
