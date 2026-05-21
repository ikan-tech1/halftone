/**
 * `TopNav` — the canonical Halftone magazine-style horizontal top navigation.
 *
 * HALFTONE_SPEC.md §4.1:
 *   Desktop (>= 768px):
 *     Left:   halftone wordmark — PP Editorial New italic 22px, click → /
 *     Center: HOME · SEARCH · LIBRARY · DJ · CONCERTS — mono uppercase 13px
 *             tracking 0.08em, active route underlined Risograph Orange
 *     Right:  CanvasPicker chip + ⌘K hint + live clock in mono
 *   Mobile (< 768px): top nav hidden; BottomTabs own primary nav
 *
 * Design rules (COORDINATION.md §4):
 *   - NO glassmorphism (no backdrop-blur on chrome)
 *   - NO sidebar
 *   - Paper canvas with 1px ink rule at 8% alpha at bottom
 *   - Sticky at top; subtle paper-grain overlay on scroll (NOT frosted glass)
 *   - Height: 64px
 *   - Tab order: wordmark → nav items → canvas picker → ⌘K hint
 *
 * The scroll blur is implemented as an opacity ramp on a ::before overlay
 * of the grain texture — still feels like paper, never like macOS chrome.
 */

import { HalftoneMark } from '@halftone/ui/brand';
import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CanvasPicker } from './CanvasPicker';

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

/** Live clock in PP Fraktion Mono. Updates every 30 seconds. */
function NavClock() {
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

  const day = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      aria-label={`Current time: ${time}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        lineHeight: 1.2,
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 'var(--ht-size-micro)',
        color: 'var(--ht-text-muted)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        userSelect: 'none',
      }}
    >
      <span>{time}</span>
      <span style={{ opacity: 0.7 }}>{day}</span>
    </div>
  );
}

/** ⌘K keyboard hint — click opens the command palette. */
function CommandHint({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open command palette (Cmd K)"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        background: 'transparent',
        border: '1px solid var(--ht-rule)',
        borderRadius: 'var(--ht-radius-sharp)',
        padding: '3px 8px',
        cursor: 'pointer',
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 10,
        letterSpacing: '0.08em',
        color: 'var(--ht-text-muted)',
        transition: `border-color var(--ht-dur-micro) var(--ht-ease-poster),
                     color var(--ht-dur-micro) var(--ht-ease-poster)`,
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = 'var(--ht-rule-strong)';
        el.style.color = 'var(--ht-text)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = 'var(--ht-rule)';
        el.style.color = 'var(--ht-text-muted)';
      }}
    >
      <kbd
        aria-hidden="true"
        style={{
          fontFamily: 'inherit',
          fontSize: 'inherit',
          fontStyle: 'normal',
          background: 'none',
          border: 'none',
          padding: 0,
        }}
      >
        ⌘K
      </kbd>
    </button>
  );
}

export interface TopNavProps {
  /** Called when the user activates the ⌘K hint. */
  onOpenCommandPalette: () => void;
}

export function TopNav({ onOpenCommandPalette }: TopNavProps) {
  const navigate = useNavigate();
  // Track scroll depth so we can ramp in the grain opacity overlay.
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const handler = (): void => {
      const y = window.scrollY;
      const wasScrolled = y > 8;
      if (wasScrolled !== lastY.current > 8) setScrolled(wasScrolled);
      lastY.current = y;
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div
      style={{
        height: 64,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        // Paper surface — NOT glass. We ramp the grain overlay on scroll,
        // never blur the background.
        background: 'var(--ht-surface)',
        // Bottom rule: 1px ink at 8% — subtle, never heavy
        borderBottom: '1px solid rgba(11, 10, 7, 0.08)',
        // The grain overlay is a ::before pseudo-element on the parent
        // AppShell header — this ensures grain is never doubled.
        // On scroll, we increase the surface opacity slightly (paper-lift).
        transition: 'box-shadow var(--ht-dur-micro) var(--ht-ease-poster)',
        boxShadow: scrolled
          ? '0 1px 0 0 var(--ht-rule), 0 2px 12px -4px rgba(11,10,7,0.06)'
          : '0 1px 0 0 var(--ht-rule)',
      }}
    >
      {/* Skip to main content — accessible, hidden until focused. */}
      <a
        href="#main-content"
        style={{
          position: 'absolute',
          left: -9999,
          top: 4,
          zIndex: 9999,
          padding: '4px 12px',
          background: 'var(--ht-ink)',
          color: 'var(--ht-paper)',
          fontFamily: 'var(--ht-font-body)',
          fontSize: 12,
          borderRadius: 'var(--ht-radius-sharp)',
          textDecoration: 'none',
        }}
        onFocus={(e) => (e.currentTarget.style.left = '8px')}
        onBlur={(e) => (e.currentTarget.style.left = '-9999px')}
      >
        Skip to main content
      </a>

      {/* ── LEFT: wordmark ─────────────────────────────────────────── */}
      <div
        style={{
          flex: '0 0 auto',
          paddingLeft: 'clamp(16px, 3vw, 40px)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Halftone — go to home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'transparent',
            border: 'none',
            padding: '4px 0',
            cursor: 'pointer',
            transition: `opacity var(--ht-dur-micro) var(--ht-ease-poster)`,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.72')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          <HalftoneMark variant="wordmark" size={22} title="halftone" />
        </button>
      </div>

      {/* ── CENTER: primary navigation ─────────────────────────────── */}
      <nav
        className="ht-topnav-center"
        aria-label="Primary navigation"
        style={{
          flex: '1 1 0',
          // display is controlled by .ht-topnav-center CSS class (none → flex at 768px)
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'clamp(16px, 2.5vw, 36px)',
        }}
      >
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              flexDirection: 'column',
              gap: 0,
              padding: '4px 0',
              // No color or underline from the browser default
              textDecoration: 'none',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 'var(--ht-size-caption)',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: isActive ? 'var(--ht-text)' : 'var(--ht-text-muted)',
              transition: `color var(--ht-dur-micro) var(--ht-ease-poster)`,
            })}
            onMouseEnter={(e) => {
              // Only tint non-active items on hover
              if (!e.currentTarget.getAttribute('aria-current')) {
                (e.currentTarget as HTMLElement).style.color = 'var(--ht-text)';
              }
            }}
            onMouseLeave={(e) => {
              if (!e.currentTarget.getAttribute('aria-current')) {
                (e.currentTarget as HTMLElement).style.color = 'var(--ht-text-muted)';
              }
            }}
          >
            {({ isActive }: { isActive: boolean }) => (
              <>
                {item.label}
                {/* Active underline — 2px Risograph Orange, bottom of the label */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      bottom: -2,
                      left: 0,
                      right: 0,
                      height: 2,
                      background: 'var(--ht-accent)',
                      borderRadius: 1,
                    }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── RIGHT: canvas picker + ⌘K hint + clock ─────────────────── */}
      <div
        style={{
          flex: '0 0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          paddingRight: 'clamp(16px, 3vw, 40px)',
        }}
      >
        {/* Canvas picker — hidden on narrow mobile, visible sm+ */}
        <span className="ht-topnav-right-canvas">
          <CanvasPicker />
        </span>

        {/* ⌘K hint — hidden on mobile to save horizontal space */}
        <span className="ht-topnav-right-cmd">
          <CommandHint onOpen={onOpenCommandPalette} />
        </span>

        {/* Live clock — hidden on smallest viewport */}
        <span className="ht-topnav-right-clock">
          <NavClock />
        </span>
      </div>
    </div>
  );
}

// Re-export CanvasPicker so layout.tsx can import from here if needed.
export { CanvasPicker };
