/**
 * LibraryHeader — magazine-style title + sub-mono caption + tab row.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5) — polished after QA-Wave-B feedback.
 *
 * Layout (top→bottom):
 *   - Kicker: "SECTION · 04" in ochre mono, set away from the page top edge
 *   - Title: display-italic "Library" — `leading-1` so the 'y' descender no
 *     longer collides with the caption beneath it
 *   - Sub caption: machine mono listing track/playlist counts
 *   - Generous breathing room (clamp 40–80px) before the tab pill row
 *   - Tab row: mono captions only, no tiny lucide glyphs (those rendered as
 *     unreadable "EJ"-looking artifacts at 12px). Active tab carries a
 *     Risograph-Orange underline.
 *
 * Note: the inline "+ New playlist" trailing action was removed from this
 * header per QA-Wave-B feedback — it conflicted visually with the canvas
 * picker chip in the top nav. The empty/populated PlaylistsTab now owns its
 * own properly-styled "New playlist" button.
 */

import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type LibraryTab = 'playlists' | 'albums' | 'artists' | 'liked' | 'recent' | 'local';

export interface LibraryTabSpec {
  id: LibraryTab;
  label: string;
}

export const LIBRARY_TABS: readonly LibraryTabSpec[] = [
  { id: 'playlists', label: 'Playlists' },
  { id: 'albums', label: 'Albums' },
  { id: 'artists', label: 'Artists' },
  { id: 'liked', label: 'Liked' },
  { id: 'recent', label: 'Recent' },
  { id: 'local', label: 'Local Files' },
];

interface LibraryHeaderProps {
  activeTab: LibraryTab;
  onTabChange: (tab: LibraryTab) => void;
  trackCount: number;
  playlistCount: number;
}

export function LibraryHeader({
  activeTab,
  onTabChange,
  trackCount,
  playlistCount,
}: LibraryHeaderProps): ReactNode {
  return (
    <header
      className="relative"
      style={{
        background: 'var(--ht-surface)',
        borderBottom: '1px solid var(--ht-rule)',
      }}
    >
      {/* Top kicker — pushed clear of the page edge so the topbar doesn't crop it */}
      <div className="px-4 sm:px-6 md:px-8 pt-10 sm:pt-12">
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.14em',
            color: 'var(--ht-caption)',
          }}
          data-testid="library-kicker"
        >
          Section · 04
        </p>
      </div>

      {/* Title block */}
      <div className="px-4 sm:px-6 md:px-8 pt-3">
        <h1
          className="tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 'clamp(48px, 8vw, 96px)',
            // 1.0 keeps descenders (the 'y' in Library) inside the line box so
            // the sub-caption underneath can never look like an underline that
            // slices through the glyph.
            lineHeight: 1,
            color: 'var(--ht-text)',
            // Belt-and-braces: never auto-decorate the title.
            textDecoration: 'none',
          }}
          data-testid="library-title"
        >
          Library
        </h1>
        <p
          className="uppercase mt-4"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Your music
          <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
          {trackCount.toLocaleString()} {trackCount === 1 ? 'track' : 'tracks'}
          <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
          {playlistCount} {playlistCount === 1 ? 'playlist' : 'playlists'}
        </p>
      </div>

      {/* Tab pill row — generous breathing room above so it never feels cramped */}
      <nav
        className="px-4 sm:px-6 md:px-8 overflow-x-auto"
        role="tablist"
        aria-label="Library sections"
        style={{
          // 40px on small screens up to 80px on tall viewports keeps the row
          // visually decoupled from the hero (QA Bug #3).
          marginTop: 'clamp(40px, 6vh, 80px)',
        }}
      >
        <ul className="flex items-center gap-1 min-w-max -mb-px">
          {LIBRARY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <li key={tab.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  data-testid={`library-tab-${tab.id}`}
                  className={cn(
                    'group inline-flex items-center px-4 py-3 uppercase',
                    'border-b-2 transition-colors duration-[var(--ht-dur-micro)]',
                    'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-2',
                  )}
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '11px',
                    letterSpacing: '0.14em',
                    color: active ? 'var(--ht-text)' : 'var(--ht-text-muted)',
                    borderBottomColor: active ? 'var(--ht-accent)' : 'transparent',
                  }}
                >
                  {tab.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
