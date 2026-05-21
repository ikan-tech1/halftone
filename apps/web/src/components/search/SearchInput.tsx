/**
 * SearchInput — the hero search field.
 *
 * Editorial italic placeholder, full-bleed minus 24px sides, large hit target.
 * Auto-focuses on mount. Cobalt focus ring (--ht-focus) expanding 120ms.
 *
 * HALFTONE_SPEC §4.4 — single hero input at top.
 */

import { Mic, Search, X } from 'lucide-react';
import { type KeyboardEvent, forwardRef } from 'react';

interface SearchInputProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onMicClick?: () => void;
  placeholder?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value, onChange, onSubmit, onClear, onMicClick, placeholder = 'Find any song' },
  ref,
) {
  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    }
    if (e.key === 'Escape' && value) {
      e.preventDefault();
      onClear();
    }
  }

  return (
    <div className="ht-search-input">
      <Search
        size={20}
        className="ht-search-input__icon ht-search-input__icon--leading"
        aria-hidden="true"
        strokeWidth={1.5}
      />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="ht-search-input__field"
        aria-label="Search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        enterKeyHint="search"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="ht-search-input__btn"
          aria-label="Clear search"
        >
          <X size={18} aria-hidden="true" strokeWidth={1.75} />
        </button>
      )}
      {onMicClick && (
        <button
          type="button"
          onClick={onMicClick}
          className="ht-search-input__btn ht-search-input__btn--mic"
          aria-label="Hum to search"
        >
          <Mic size={18} aria-hidden="true" strokeWidth={1.75} />
        </button>
      )}
      <style>{`
        .ht-search-input {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
        }
        .ht-search-input__icon {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          color: var(--ht-text-muted);
          pointer-events: none;
        }
        .ht-search-input__icon--leading {
          left: 4px;
        }
        .ht-search-input__field {
          width: 100%;
          padding: 18px 96px 18px 40px;
          background: transparent;
          border: 0;
          border-bottom: 2px solid var(--ht-rule);
          font-family: var(--ht-font-display);
          font-style: italic;
          font-size: clamp(22px, 3.4vw, 30px);
          line-height: 1.15;
          color: var(--ht-text);
          letter-spacing: -0.005em;
          transition: border-color var(--ht-dur-micro) var(--ht-ease-poster);
          outline: none;
        }
        .ht-search-input__field::placeholder {
          color: var(--ht-text-muted);
          opacity: 0.72;
        }
        .ht-search-input__field:focus,
        .ht-search-input__field:focus-visible {
          border-bottom-color: var(--ht-risograph-orange);
          outline: none;
        }
        .ht-search-input__field::-webkit-search-cancel-button {
          display: none;
        }
        .ht-search-input__btn {
          position: absolute;
          top: 50%;
          right: 8px;
          transform: translateY(-50%);
          padding: 8px;
          background: transparent;
          border: 0;
          color: var(--ht-text-muted);
          cursor: pointer;
          transition: color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-search-input__btn:hover {
          color: var(--ht-text);
        }
        .ht-search-input__btn--mic {
          right: 48px;
        }
        .ht-search-input__btn--mic:hover {
          color: var(--ht-risograph-orange);
        }
        @media (max-width: 640px) {
          .ht-search-input__field {
            padding: 14px 80px 14px 32px;
          }
          .ht-search-input__icon--leading {
            left: 2px;
          }
        }
      `}</style>
    </div>
  );
});
