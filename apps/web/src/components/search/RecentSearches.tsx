/**
 * RecentSearches — last 10 searches surfaced above BrowseGrid when the
 * input is empty + focused.
 *
 * HALFTONE_SPEC §4.4 — localStorage backed, dismissible per item.
 */

import { Clock, X } from 'lucide-react';

interface RecentSearchesProps {
  items: string[];
  onPick: (term: string) => void;
  onRemove: (term: string) => void;
  onClear: () => void;
}

export function RecentSearches({ items, onPick, onRemove, onClear }: RecentSearchesProps) {
  if (items.length === 0) return null;

  return (
    <section className="ht-recent" aria-label="Recent searches">
      <div className="ht-recent__head">
        <span className="ht-recent__kicker">
          <Clock size={11} aria-hidden="true" strokeWidth={1.75} />
          Recent
        </span>
        <button type="button" onClick={onClear} className="ht-recent__clear">
          Clear all
        </button>
      </div>
      <ul className="ht-recent__list">
        {items.map((term) => (
          <li key={term} className="ht-recent__item">
            <button
              type="button"
              onClick={() => onPick(term)}
              className="ht-recent__chip"
              aria-label={`Search again for ${term}`}
            >
              <span className="ht-recent__chip-text">{term}</span>
            </button>
            <button
              type="button"
              onClick={() => onRemove(term)}
              className="ht-recent__remove"
              aria-label={`Forget ${term}`}
            >
              <X size={12} aria-hidden="true" strokeWidth={2} />
            </button>
          </li>
        ))}
      </ul>

      <style>{`
        .ht-recent {
          margin-bottom: 28px;
        }
        .ht-recent__head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .ht-recent__kicker {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--ht-text-muted);
        }
        .ht-recent__clear {
          background: transparent;
          border: 0;
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--ht-text-muted);
          cursor: pointer;
          padding: 4px 6px;
          transition: color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-recent__clear:hover {
          color: var(--ht-risograph-orange);
        }
        .ht-recent__list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 0;
          margin: 0;
          list-style: none;
        }
        .ht-recent__item {
          display: inline-flex;
          align-items: stretch;
          border: 1px solid var(--ht-rule);
          border-radius: var(--ht-radius-sharp);
          background: var(--ht-surface);
          transition: border-color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-recent__item:hover {
          border-color: var(--ht-text-muted);
        }
        .ht-recent__chip {
          background: transparent;
          border: 0;
          padding: 7px 10px 7px 12px;
          font-family: var(--ht-font-body);
          font-size: 13px;
          color: var(--ht-text);
          cursor: pointer;
          max-width: 220px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ht-recent__chip:hover {
          color: var(--ht-risograph-orange);
        }
        .ht-recent__remove {
          padding: 6px 8px;
          background: transparent;
          border: 0;
          border-left: 1px solid var(--ht-rule);
          color: var(--ht-text-muted);
          cursor: pointer;
          transition: color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-recent__remove:hover {
          color: var(--ht-risograph-orange);
        }
      `}</style>
    </section>
  );
}
