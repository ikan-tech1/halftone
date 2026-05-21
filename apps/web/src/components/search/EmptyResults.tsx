/**
 * EmptyResults — editorial "no matches" state with did-you-mean + source chips.
 *
 * HALFTONE_SPEC §4.4 — display italic body, mono caption, optional Levenshtein
 * suggestions. Always offers a way forward — never a dead end.
 */

interface EmptyResultsProps {
  query: string;
  suggestions: string[];
  onSuggest: (term: string) => void;
  onTrySource: (source: 'youtube' | 'archive') => void;
}

export function EmptyResults({ query, suggestions, onSuggest, onTrySource }: EmptyResultsProps) {
  return (
    <section className="ht-empty" aria-live="polite">
      <p className="ht-empty__kicker">Nothing back from this one.</p>
      <h3 className="ht-empty__line">
        No matches for <em className="ht-empty__query">&ldquo;{query}&rdquo;</em>.
      </h3>
      <p className="ht-empty__body">
        Try a different artist, a lyric snippet, or check a single source.
      </p>

      <div className="ht-empty__chips" role="group" aria-label="Search alternatives">
        <button
          type="button"
          className="ht-empty__chip"
          onClick={() => onTrySource('youtube')}
          style={{ borderColor: 'var(--ht-hot-coral)', color: 'var(--ht-hot-coral)' }}
        >
          Try YouTube
        </button>
        <button
          type="button"
          className="ht-empty__chip"
          onClick={() => onTrySource('archive')}
          style={{
            borderColor: 'var(--ht-risograph-orange)',
            color: 'var(--ht-risograph-orange)',
          }}
        >
          Try Internet Archive
        </button>
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            className="ht-empty__chip ht-empty__chip--suggest"
            onClick={() => onSuggest(s)}
          >
            <span className="ht-empty__chip-prefix">Did you mean</span> <em>{s}</em>?
          </button>
        ))}
      </div>

      <style>{`
        .ht-empty {
          padding: 64px 0 96px;
          max-width: 720px;
        }
        .ht-empty__kicker {
          font-family: var(--ht-font-mono);
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--ht-ochre);
          margin: 0 0 14px;
        }
        .ht-empty__line {
          font-family: var(--ht-font-display);
          font-style: italic;
          font-size: clamp(36px, 5vw, 64px);
          line-height: 1.05;
          color: var(--ht-text);
          letter-spacing: -0.01em;
          margin: 0 0 16px;
        }
        .ht-empty__query {
          color: var(--ht-risograph-orange);
        }
        .ht-empty__body {
          font-family: var(--ht-font-body);
          font-size: 16px;
          line-height: 1.55;
          color: var(--ht-text-muted);
          margin: 0 0 26px;
          max-width: 56ch;
        }
        .ht-empty__chips {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .ht-empty__chip {
          font-family: var(--ht-font-mono);
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 9px 14px;
          background: transparent;
          border: 1px solid var(--ht-text);
          color: var(--ht-text);
          cursor: pointer;
          transition:
            background-color var(--ht-dur-micro) var(--ht-ease-poster),
            color var(--ht-dur-micro) var(--ht-ease-poster);
          border-radius: var(--ht-radius-sharp);
        }
        .ht-empty__chip:hover {
          background: color-mix(in srgb, currentColor 10%, transparent);
        }
        .ht-empty__chip--suggest {
          font-family: var(--ht-font-display);
          font-style: italic;
          font-size: 15px;
          text-transform: none;
          letter-spacing: 0;
          padding: 8px 14px;
        }
        .ht-empty__chip-prefix {
          font-family: var(--ht-font-mono);
          font-style: normal;
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          opacity: 0.7;
        }
      `}</style>
    </section>
  );
}
