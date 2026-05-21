/**
 * Shelf — a horizontally-scrolling row of cards with editorial header.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — the five Home shelves all share this
 * shape (For You / Recently Played / New from Artists / Tonight's Mood /
 * Long Lost).
 *
 * Header anatomy:
 *  - Kicker line: mono uppercase 11px ochre — the section's "deck" line.
 *  - Title: editorial italic clamp(22px, 3vw, 32px).
 *  - Tail: right-aligned "See all" link in mono caption + arrow controls.
 *
 * The scroller uses native CSS scroll-snap and exposes left/right arrow
 * buttons that page by one viewport-width. The buttons hide when the row
 * fits in view and at the respective edges. Hardware scroll still works
 * (trackpad swipe, keyboard arrow keys when focused).
 */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

interface ShelfProps {
  /** Mono uppercase deck above the section title. */
  kicker: string;
  /** Editorial italic title. */
  title: string;
  /** Optional secondary line in mono caption — e.g. "Refreshed 4× DAILY". */
  meta?: string;
  /** Right-aligned action — e.g. a NavLink "See all". */
  trailing?: ReactNode;
  /** Card children — anything that lays out horizontally. */
  children: ReactNode;
  /** Used for the section's accessible name. */
  id: string;
}

export function Shelf({ kicker, title, meta, trailing, children, id }: ShelfProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback((): void => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener('scroll', updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      ro.disconnect();
    };
  }, [updateArrows]);

  const scrollBy = useCallback((dir: 1 | -1): void => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  }, []);

  return (
    <section
      aria-labelledby={`shelf-title-${id}`}
      style={{
        position: 'relative',
        padding: 'clamp(28px, 4vw, 48px) 0 8px',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          padding: '0 clamp(16px, 4vw, 48px)',
          marginBottom: 18,
        }}
      >
        <div style={{ minWidth: 0 }}>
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
            {kicker}
          </p>
          <h2
            id={`shelf-title-${id}`}
            style={{
              margin: '6px 0 0',
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(28px, 3.6vw, 44px)',
              lineHeight: 0.98,
              letterSpacing: '-0.01em',
              color: 'var(--ht-text)',
            }}
          >
            {title}
          </h2>
          {meta && (
            <p
              style={{
                margin: '8px 0 0',
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 11,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              {meta}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {trailing}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              style={{
                width: 32,
                height: 32,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: '1px solid var(--ht-rule-strong)',
                color: 'var(--ht-text)',
                cursor: canScrollLeft ? 'pointer' : 'default',
                opacity: canScrollLeft ? 1 : 0.35,
                transition:
                  'background 120ms var(--ht-ease-poster), opacity 120ms var(--ht-ease-poster)',
              }}
              onMouseEnter={(e) => {
                if (canScrollLeft) e.currentTarget.style.background = 'var(--ht-surface-sunk)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              style={{
                width: 32,
                height: 32,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: '1px solid var(--ht-rule-strong)',
                color: 'var(--ht-text)',
                cursor: canScrollRight ? 'pointer' : 'default',
                opacity: canScrollRight ? 1 : 0.35,
                transition:
                  'background 120ms var(--ht-ease-poster), opacity 120ms var(--ht-ease-poster)',
              }}
              onMouseEnter={(e) => {
                if (canScrollRight) e.currentTarget.style.background = 'var(--ht-surface-sunk)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Scroller */}
      <div
        ref={scrollerRef}
        style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: 20,
          overflowX: 'auto',
          overflowY: 'visible',
          scrollSnapType: 'x proximity',
          scrollBehavior: 'smooth',
          padding: '4px clamp(16px, 4vw, 48px) 20px',
          // Hide native scrollbar at the row level — the global styles already
          // narrow it, but inside a shelf we want truly invisible (arrows + swipe).
          scrollbarWidth: 'none',
        }}
        className="ht-shelf-scroller"
      >
        {children}
      </div>
    </section>
  );
}
