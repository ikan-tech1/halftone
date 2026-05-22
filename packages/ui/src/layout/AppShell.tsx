/**
 * `AppShell` — top-level layout for the web app.
 *
 * Structurally *not* the Spotify "sidebar + main + bottom player" layout
 * (banned in §10). Halftone's shell is:
 *
 *   ┌─────────────────────────────────────────────────────┐
 *   │ TopBar (slim, brand glyph + global search input)    │
 *   ├──────────┬──────────────────────────────────────────┤
 *   │ Nav      │ Main (content scrolls inside this column)│
 *   │ (md+)    │                                          │
 *   │          │                                          │
 *   └──────────┴──────────────────────────────────────────┘
 *   │ MiniPlayer (full width, fixed, paper edge above)    │
 *   └─────────────────────────────────────────────────────┘
 *
 * Below md, the Nav becomes BottomTabs (rendered by the layout variant).
 */

import type { ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface AppShellProps {
  /** Slim top bar — brand glyph, command palette trigger, account chip. */
  topBar?: ReactNode;
  /** Persistent left nav (md+). Provide a `<BottomTabsLayout>` for mobile. */
  nav?: ReactNode;
  /** Always-visible mini-player. */
  miniPlayer?: ReactNode;
  /** Main content. */
  children: ReactNode;
  className?: string;
}

export function AppShell({ topBar, nav, miniPlayer, children, className }: AppShellProps) {
  return (
    <div
      className={cn(
        'min-h-screen w-full grid',
        'grid-rows-[auto_1fr_auto]',
        nav ? 'md:grid-cols-[240px_minmax(0,1fr)]' : 'md:grid-cols-1',
        className,
      )}
      style={{
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        fontFamily: 'var(--ht-font-body)',
      }}
    >
      {topBar && (
        <header
          className="col-span-full sticky top-0 z-[var(--ht-z-sticky)]"
          style={{
            // Solid surface — no glassmorphism per §3.8 forbidden patterns.
            background: 'var(--ht-surface)',
            borderBottom: '1px solid var(--ht-rule)',
          }}
        >
          {topBar}
        </header>
      )}

      {nav && (
        <aside
          className="hidden md:block sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto"
          style={{
            background: 'var(--ht-surface-sunk)',
            borderRight: '1px solid var(--ht-rule)',
          }}
        >
          {nav}
        </aside>
      )}

      <main
        className="min-w-0 overflow-x-hidden"
        style={{
          // Clear PlayerBar (88px) on desktop, and PlayerBar + MobileBottomTabs
          // (88 + 64 = 152px) on mobile so content never disappears under
          // the chrome. Using a CSS var so the layout doesn't have to know
          // viewport size — `--ht-shell-bottom-pad` is set by tokens.css.
          paddingBottom: 'var(--ht-shell-bottom-pad, 88px)',
        }}
      >
        {children}
      </main>

      {miniPlayer && (
        <div
          className="col-span-full fixed bottom-0 left-0 right-0 z-[var(--ht-z-mini-player)] ht-mobile-player-shift"
          style={{
            background: 'var(--ht-surface-lift)',
            borderTop: '1px solid var(--ht-rule-strong)',
          }}
        >
          {miniPlayer}
        </div>
      )}
    </div>
  );
}
