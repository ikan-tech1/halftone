/**
 * `MagazineTopNav` — the canonical Halftone top navigation.
 *
 * DESIGN_MANIFESTO §10.5 bans the Spotify topology (left sidebar + main list
 * + bottom player bar). We replace it with a magazine-cover top strip:
 *
 *   ┌────────────────────────────────────────────────────────────────────┐
 *   │  halftone (italic wordmark, left)                                  │
 *   │       Home  Search  Library  DJ  Concerts (center, Söhne caps)     │
 *   │                                       11:47 / NEWSPRINT (right)    │
 *   └────────────────────────────────────────────────────────────────────┘
 *
 *  - Wordmark in PP Editorial New italic (`var(--ht-font-display)`)
 *  - Primary nav in Söhne uppercase (`var(--ht-font-body)`) with confident
 *    letter-spacing; active link gets a 2px under-rule in `--ht-accent`
 *  - Right rail in PP Fraktion Mono with the live clock + active "season"
 *  - Mobile: the top strip collapses to wordmark + season chip only;
 *    bottom tabs (BottomNav) own the primary navigation, per the
 *    `BottomTabsLayout` pattern from `@halftone/ui/layout`.
 *
 * Stations are NOT primary nav. They live behind a small icon button that
 * opens the legacy Sidebar in a sheet/overlay — that file still exists as
 * `components/sidebar/Sidebar.tsx`, but it's no longer the default surface.
 */

import { HalftoneMark } from '@halftone/ui/brand';
import { Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useUIStore } from '../../stores/uiStore';

interface PrimaryNavItem {
  to: string;
  label: string;
}

const PRIMARY_NAV: PrimaryNavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/search', label: 'Search' },
  { to: '/library', label: 'Library' },
  { to: '/dj', label: 'DJ' },
  { to: '/concerts', label: 'Concerts' },
];

/** A small dot mark used in place of any chrome emoji. Press Black ink. */
function DotMark({ size = 8 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--ht-text)',
      }}
    />
  );
}

/** Live clock in PP Fraktion Mono. Updates every minute. */
function SeasonClock() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  // Season label is derived from the current paper canvas; today we surface
  // the default canvas name. The Season system (DESIGN_MANIFESTO §8) will
  // override this when implemented.
  return (
    <div
      className="hidden sm:flex flex-col items-end leading-tight"
      style={{
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 'var(--ht-size-micro)',
        color: 'var(--ht-text-muted)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}
    >
      <span>{time}</span>
      <span>Newsprint</span>
    </div>
  );
}

export interface MagazineTopNavProps {
  onOpenStations: () => void;
}

export function MagazineTopNav({ onOpenStations }: MagazineTopNavProps) {
  const navigate = useNavigate();

  return (
    <div
      className="flex items-center gap-4 sm:gap-8 px-4 sm:px-8 h-[64px]"
      style={{ fontFamily: 'var(--ht-font-body)' }}
    >
      {/* Skip link for keyboard users. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:px-3 focus:py-1.5"
        style={{ background: 'var(--ht-ink)', color: 'var(--ht-paper)' }}
      >
        Skip to main content
      </a>

      {/* Wordmark — Editorial italic. Clicking returns home. */}
      <button
        type="button"
        onClick={() => navigate('/')}
        aria-label="Halftone — home"
        className="flex items-center gap-2 shrink-0"
        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
      >
        <HalftoneMark variant="wordmark" size={22} />
      </button>

      {/* Primary nav — center on desktop, collapsed on mobile (BottomNav
          owns the primary navigation on small viewports). */}
      <nav
        className="hidden md:flex flex-1 items-center justify-center gap-6 lg:gap-8"
        aria-label="Primary"
      >
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `relative inline-flex items-center py-2 transition-colors ${
                isActive
                  ? 'text-[var(--ht-text)]'
                  : 'text-[var(--ht-text-muted)] hover:text-[var(--ht-text)]'
              }`
            }
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: 'var(--ht-size-caption, 12px)',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            {({ isActive }: { isActive: boolean }) => (
              <>
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      height: 2,
                      background: 'var(--ht-accent)',
                    }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex-1 md:hidden" />

      {/* Right rail — stations toggle + season clock. */}
      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        <button
          type="button"
          onClick={onOpenStations}
          aria-label="Open stations"
          className="inline-flex items-center gap-1.5 text-[var(--ht-text-muted)] hover:text-[var(--ht-text)] transition-colors"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 'var(--ht-size-micro)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          <Radio size={14} aria-hidden="true" />
          <span className="hidden md:inline">Stations</span>
        </button>
        <DotMark />
        <SeasonClock />
      </div>
    </div>
  );
}

// Re-export DotMark so other surfaces can use the same brand-side glyph
// instead of reaching for an emoji.
export { DotMark };
