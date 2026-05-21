/**
 * LibraryHeader — magazine-style title + sub-mono caption + tab row.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Display-italic page title that clamps from 48px → 96px.
 * Below it: machine caption summarising what's in the user's library.
 * Below that: a horizontal pill row of tabs (URL-driven by the parent route).
 */

import { Clock, Disc3, HardDrive, Heart, ListMusic, type LucideIcon, Mic2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type LibraryTab = 'playlists' | 'albums' | 'artists' | 'liked' | 'recent' | 'local';

export interface LibraryTabSpec {
  id: LibraryTab;
  label: string;
  icon: LucideIcon;
}

export const LIBRARY_TABS: readonly LibraryTabSpec[] = [
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'albums', label: 'Albums', icon: Disc3 },
  { id: 'artists', label: 'Artists', icon: Mic2 },
  { id: 'liked', label: 'Liked', icon: Heart },
  { id: 'recent', label: 'Recent', icon: Clock },
  { id: 'local', label: 'Local Files', icon: HardDrive },
];

interface LibraryHeaderProps {
  activeTab: LibraryTab;
  onTabChange: (tab: LibraryTab) => void;
  trackCount: number;
  playlistCount: number;
  /** Optional action slot for a right-side trailing button (e.g. New Playlist). */
  trailing?: ReactNode;
}

export function LibraryHeader({
  activeTab,
  onTabChange,
  trackCount,
  playlistCount,
  trailing,
}: LibraryHeaderProps): ReactNode {
  return (
    <header
      className="relative"
      style={{
        background: 'var(--ht-surface)',
        borderBottom: '1px solid var(--ht-rule)',
      }}
    >
      <div className="px-4 sm:px-6 md:px-8 pt-8 pb-3">
        {/* Title row */}
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div className="flex-1 min-w-0">
            <p
              className="uppercase mb-3"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '11px',
                letterSpacing: '0.14em',
                color: 'var(--ht-caption)',
              }}
            >
              Section · 04
            </p>
            <h1
              className="leading-[0.88] tracking-[-0.02em]"
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontWeight: 500,
                fontSize: 'clamp(48px, 8vw, 96px)',
                color: 'var(--ht-text)',
              }}
              data-testid="library-title"
            >
              Library
            </h1>
            <p
              className="uppercase mt-3"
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
          {trailing && <div className="flex-shrink-0">{trailing}</div>}
        </div>
      </div>

      {/* Tab pill row */}
      <nav
        className="px-4 sm:px-6 md:px-8 overflow-x-auto"
        role="tablist"
        aria-label="Library sections"
      >
        <ul className="flex items-center gap-1 min-w-max -mb-px">
          {LIBRARY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <li key={tab.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  data-testid={`library-tab-${tab.id}`}
                  className={cn(
                    'group inline-flex items-center gap-2 px-3.5 py-2.5 uppercase',
                    'border-b-2 transition-colors duration-[var(--ht-dur-micro)]',
                    'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-2',
                  )}
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '11px',
                    letterSpacing: '0.1em',
                    color: active ? 'var(--ht-text)' : 'var(--ht-text-muted)',
                    borderBottomColor: active ? 'var(--ht-accent)' : 'transparent',
                  }}
                >
                  <Icon
                    size={12}
                    aria-hidden="true"
                    className="transition-transform group-hover:scale-110"
                    style={{
                      color: active ? 'var(--ht-accent)' : 'currentColor',
                    }}
                  />
                  <span>{tab.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
