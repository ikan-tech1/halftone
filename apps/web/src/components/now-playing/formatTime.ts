/**
 * Format a millisecond value as `M:SS` for transport readouts.
 *
 * Mirrors PlayerBar.tsx so the two surfaces share the same time grammar. Kept
 * in its own module so unit tests can import it without dragging in React.
 */

export function formatTime(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '0:00';
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
