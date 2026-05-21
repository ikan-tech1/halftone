/**
 * Colophon — magazine-style editorial footer at the bottom of Home.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Editorial footer — small magazine-style
 * colophon: today's curator note, canvas mode you're in, font credits."
 *
 * The colophon is the publication's quiet signature: when you flip to the
 * back inside cover of a print magazine, you find the masthead, the issue
 * number, the printing notes. We honor that here.
 */
import { useUIStore } from '../../stores/uiStore';

interface ColophonProps {
  /** Today's curator deck — short editorial line. */
  curatorNote: string;
  /** Issue line — e.g. "ISSUE 142 · MON 21 MAY 2026" */
  issueLine: string;
}

const CANVAS_LABELS: Record<string, string> = {
  newsprint: 'NEWSPRINT (DAYTIME)',
  'press-black': 'PRESS BLACK (CINEMATIC)',
  bruise: 'BRUISE (LATE-NIGHT)',
  adaptive: 'ADAPTIVE (FROM THE TRACK)',
};

export function Colophon({ curatorNote, issueLine }: ColophonProps) {
  const theme = useUIStore((s) => s.theme);
  const canvasLabel = CANVAS_LABELS[theme] ?? CANVAS_LABELS.newsprint;

  return (
    <footer
      aria-label="Issue colophon"
      style={{
        marginTop: 64,
        padding: '40px clamp(16px, 4vw, 48px) 56px',
        borderTop: '1px solid var(--ht-rule)',
        background: 'var(--ht-surface)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 32,
        alignItems: 'flex-start',
      }}
    >
      <div>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-ochre)',
          }}
        >
          FROM THE EDITOR
        </p>
        <p
          style={{
            margin: '10px 0 0',
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 22,
            lineHeight: 1.25,
            letterSpacing: '-0.01em',
            color: 'var(--ht-text)',
          }}
        >
          “{curatorNote}”
        </p>
      </div>

      <ColophonRow label="ISSUE" value={issueLine} />
      <ColophonRow label="CANVAS" value={canvasLabel} />
      <ColophonRow label="SET IN" value="PP EDITORIAL NEW · PP FRAKTION MONO · SÖHNE" />
      <ColophonRow label="PRINTED ON" value="A QUIET CORNER OF THE INTERNET" />
    </footer>
  );
}

function ColophonRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p
        style={{
          margin: 0,
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 10,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: '6px 0 0',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 12,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'var(--ht-text)',
        }}
      >
        {value}
      </p>
    </div>
  );
}
