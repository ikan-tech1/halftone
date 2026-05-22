/**
 * DJAvatar — 32x32 Risograph Orange disc with an italic "DJ" monogram.
 *
 * HALFTONE_SPEC.md §4.7 — "small ink avatar". Earlier this rendered as an
 * ink square with a radial-gradient halftone pattern of Risograph Orange
 * dots, but the gradient-on-ink composition kept reading as broken static /
 * speckle noise (qa/wave-b dj-after-chip-1440.png). The clean halftone
 * substitute: a solid Risograph Orange disc with an italic display "DJ"
 * monogram in ink — instantly legible at 32px, prints cleanly across the
 * three canvas modes (Newsprint, Press Black, Bruise).
 *
 * The monogram uses the same display italic as the editorial "The DJ"
 * heading so the avatar feels like an extension of the name plate.
 */

export function DJAvatar({ size = 32 }: { size?: number }) {
  // Glyph scales with avatar — keep the cap-height around 0.42x of the disc.
  const fontSize = Math.round(size * 0.42);

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        background: 'var(--risograph-orange)',
        border: '1px solid var(--ink)',
        color: 'var(--ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-display, Georgia, serif)',
        fontStyle: 'italic',
        fontSize,
        fontWeight: 600,
        lineHeight: 1,
        letterSpacing: '-0.02em',
        // Nudge the glyph optically toward center — italic descender pulls left.
        paddingRight: 1,
        // Subtle inner halftone hint without the broken-static look.
        backgroundImage:
          'radial-gradient(circle at 30% 28%, rgba(11, 10, 7, 0.06) 0, transparent 60%)',
      }}
    >
      DJ
    </div>
  );
}
