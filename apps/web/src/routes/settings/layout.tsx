/**
 * Settings layout — shared shell for all /settings/* routes
 * Left nav (desktop) + top tabs (mobile) with <Outlet> for sub-pages.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

interface SettingsNavItem {
  path: string;
  label: string;
  description: string;
}

const NAV_ITEMS: SettingsNavItem[] = [
  {
    path: '/settings/sources',
    label: 'Music Sources',
    description: 'Apple Music, Spotify, Subsonic',
  },
  { path: '/settings/audio', label: 'Audio', description: 'EQ, quality, crossfade' },
  { path: '/settings/visualizer', label: 'Visualizer', description: 'Style, colors, reactivity' },
  // Per VISION ethos #3 — the tab is called "DJ", not "AI."
  { path: '/settings/dj', label: 'DJ', description: 'Persona, voice, recommendations' },
  { path: '/settings/notifications', label: 'Notifications', description: 'Alerts, desktop push' },
  { path: '/settings/account', label: 'Account', description: 'Profile, subscription' },
  { path: '/settings/privacy', label: 'Privacy', description: 'Data, analytics, history' },
  { path: '/settings/storage', label: 'Storage', description: 'Local files, cache, disk usage' },
  { path: '/settings/about', label: 'About', description: 'Version, keyboard shortcuts' },
];

function NavItem({ item }: { item: SettingsNavItem }) {
  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        [
          'flex items-center justify-between px-3 py-2.5 transition-colors group',
          isActive
            ? 'bg-[var(--ink)] text-[var(--paper)]'
            : 'text-[var(--text-primary)] hover:bg-[var(--bg-inset)]',
        ].join(' ')
      }
    >
      {({ isActive }: { isActive: boolean }) => (
        <>
          <div>
            <p className="font-medium" style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}>
              {item.label}
            </p>
            <p
              className={isActive ? 'opacity-60' : 'text-[var(--text-tertiary)]'}
              style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', marginTop: '1px' }}
            >
              {item.description}
            </p>
          </div>
          <ChevronRight
            size={12}
            className={
              isActive
                ? 'opacity-60'
                : 'text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)]'
            }
            aria-hidden="true"
          />
        </>
      )}
    </NavLink>
  );
}

export default function SettingsLayout() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 min-h-0 flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      {/* Mobile/top header */}
      <div
        className="flex items-center gap-3 px-4 md:px-6 py-4 flex-shrink-0 lg:hidden"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Go back"
        >
          <ChevronLeft size={18} />
        </button>
        <h1
          className="font-bold text-[var(--text-primary)]"
          style={{ fontFamily: 'var(--font-body)', fontSize: '17px', letterSpacing: '-0.01em' }}
        >
          Settings
        </h1>
      </div>

      {/* Mobile tab strip — separate row above the content so it never
          competes with the content for horizontal space. */}
      <div
        className="lg:hidden flex-shrink-0 w-full overflow-x-auto"
        style={{ borderBottom: '1px solid var(--border)' }}
        data-testid="settings-mobile-tabs"
      >
        <div className="flex min-w-max">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                [
                  'flex-shrink-0 px-3 py-2.5 transition-colors whitespace-nowrap',
                  isActive
                    ? 'border-b-2 border-[var(--ink)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]',
                ].join(' ')
              }
              style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 flex">
        {/* Desktop sidebar nav */}
        <nav
          className="hidden lg:flex flex-col w-56 flex-shrink-0"
          style={{ borderRight: '1px solid var(--border)' }}
          aria-label="Settings navigation"
        >
          <div className="px-4 pt-6 pb-4">
            <h1
              className="font-bold text-[var(--text-primary)]"
              style={{ fontFamily: 'var(--font-body)', fontSize: '17px', letterSpacing: '-0.01em' }}
            >
              Settings
            </h1>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-6 space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <NavItem key={item.path} item={item} />
            ))}
          </div>
        </nav>

        {/* Content — single column on mobile so cards render below the
            tab strip rather than getting pushed off-screen by it. */}
        <div className="flex-1 min-w-0 overflow-y-auto" data-testid="settings-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
