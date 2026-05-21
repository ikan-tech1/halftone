/**
 * DJAvatar — 32x32 ink dot with a Risograph Orange halftone backing.
 *
 * HALFTONE_SPEC.md §4.7 — "small ink avatar with Risograph Orange dot
 * pattern background". The DJ surface forbids the sparkle-icon AI trope; this
 * avatar IS the DJ.
 *
 * Implementation: a 1px ink stroke around a 32x32 square containing a
 * radial-gradient halftone field tinted Risograph Orange. The simple shape
 * keeps it printable across canvas modes (Newsprint, Press Black, Bruise).
 */

export function DJAvatar({ size = 32 }: { size?: number }) {
  const dotSpacing = Math.max(3, Math.round(size / 6));
  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        background: 'var(--ink)',
        border: '1px solid var(--rule-strong, var(--border-strong))',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(var(--risograph-orange) 1px, transparent 1.2px)',
          backgroundSize: `${dotSpacing}px ${dotSpacing}px`,
          opacity: 0.95,
        }}
      />
    </div>
  );
}
