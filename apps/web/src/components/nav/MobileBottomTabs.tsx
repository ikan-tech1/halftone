/**
 * MobileBottomTabs — route-aware mobile bottom navigation.
 *
 * HALFTONE_SPEC.md §4.1 Mobile:
 *   Five tabs: Home · Search · Library · DJ · Profile
 *   Sticky to bottom, safe-area honoured on iOS.
 *   Active tab: Risograph Orange underline + full ink text.
 *   Hidden at >= 768px (TopNav owns the desktop nav).
 *
 * DESIGN_MANIFESTO §10.5: bottom tabs are the ONLY mobile primary nav.
 * No sidebar, no drawer nav.
 *
 * Note: Profile is specified for mobile-only (§4.11). We use it in place
 * of Concerts on the bottom tabs (Concerts is in the TopNav).
 */

import { Compass, Library, Search, User2, Zap } from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface TabItem {
  to: string;
  label: string;
  icon: typeof Compass;
  end?: boolean;
}

const TABS: TabItem[] = [
  { to: '/', label: 'Home', icon: Compass, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/dj', label: 'DJ', icon: Zap },
  { to: '/settings/account', label: 'Profile', icon: User2 },
];

export function MobileBottomTabs() {
  return (
    <nav
      className="ht-mobile-tabs"
      aria-label="Mobile navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        // Push above PlayerBar (88px). PlayerBar is inside the AppShell fixed slot;
        // the shell already has a safe bottom area via paddingBottom on <main>.
        // The tabs sit at z-[sticky] so PlayerBar (z-[mini-player]) covers them.
        zIndex: 'var(--ht-z-sticky)',
        background: 'var(--ht-surface)',
        borderTop: '1px solid var(--ht-rule)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <ul
        role="tablist"
        style={{
          display: 'flex',
          listStyle: 'none',
          margin: 0,
          padding: '4px 0 6px',
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <li key={tab.to} role="presentation" style={{ flex: 1 }}>
              <NavLink
                to={tab.to}
                end={tab.end}
                role="tab"
                aria-label={tab.label}
                style={({ isActive }) => ({
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  padding: '8px 4px 6px',
                  textDecoration: 'none',
                  color: isActive ? 'var(--ht-text)' : 'var(--ht-text-muted)',
                  transition: 'color var(--ht-dur-micro) var(--ht-ease-poster)',
                  position: 'relative',
                })}
              >
                {({ isActive }: { isActive: boolean }) => (
                  <>
                    {/* Active indicator — Risograph Orange bar at top of tab */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: 24,
                          height: 2,
                          background: 'var(--ht-accent)',
                          borderRadius: '0 0 2px 2px',
                        }}
                      />
                    )}
                    <Icon
                      size={20}
                      aria-hidden="true"
                      style={{ strokeWidth: isActive ? 2.5 : 1.75 }}
                    />
                    <span
                      style={{
                        fontFamily: 'var(--ht-font-mono)',
                        fontSize: 9,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        fontWeight: isActive ? 700 : 500,
                      }}
                    >
                      {tab.label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
