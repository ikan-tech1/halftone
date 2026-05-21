/**
 * HeroLoading — editorial loading state for the Home hero.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Loading: hero placeholder fades in
 * halftone-dot first, THEN content. NO spinner > 400ms."
 *
 * We render a halftone-dot field that subtly drifts, plus a small mono
 * caption that announces what we're loading. The dot field is purely
 * decorative; the announcer below is what assistive tech hears.
 */
export function HeroLoading() {
  return (
    <section
      aria-label="Loading today's mix"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '58vh',
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: 'clamp(48px, 8vw, 96px) clamp(24px, 6vw, 80px)',
      }}
    >
      {/* Layered halftone fields — different scales for paper depth */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.18) 1.6px, transparent 1.6px)',
          backgroundSize: '24px 24px',
          opacity: 0.55,
          animation: 'pulse-soft 2.4s ease-in-out infinite',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(255,77,46,0.55) 1.2px, transparent 1.2px)',
          backgroundSize: '14px 14px',
          opacity: 0.18,
          mixBlendMode: 'multiply',
          transform: 'translate(6px, 4px)',
          animation: 'pulse-soft 3.2s ease-in-out infinite',
        }}
      />

      <output
        aria-live="polite"
        style={{
          display: 'block',
          margin: 0,
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        SETTING UP THE FRONT PAGE
      </output>
      <p
        aria-hidden="true"
        style={{
          margin: '14px 0 0',
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 'clamp(64px, 12vw, 200px)',
          lineHeight: 0.92,
          color: 'var(--ht-text)',
          opacity: 0.18,
          marginLeft: '-0.04em',
          letterSpacing: 0,
          maxWidth: '12ch',
        }}
      >
        Today.
      </p>
    </section>
  );
}
