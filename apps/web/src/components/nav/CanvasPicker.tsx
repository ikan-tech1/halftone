/**
 * CanvasPicker — small chip in the top nav right rail.
 *
 * Shows the current canvas name + a colored dot. Click → popover with
 * four options: Newsprint · Press Black · Bruise · Adaptive.
 *
 * Selecting a canvas calls `useUIStore.setTheme()`, which writes
 * `data-canvas` on `<html>` via ThemeSelector's effect. We also mirror
 * that effect here so the picker is self-contained.
 *
 * DESIGN_MANIFESTO §3: no glassmorphism, no gradients on chrome. The
 * popover is paper-surfaced with an ink rule, not a frosted pane.
 */

import type { ThemeName } from '@halftone/state';
import { useEffect, useRef, useState } from 'react';
import { useUIStore } from '../../stores/uiStore';

interface CanvasOption {
  id: ThemeName;
  label: string;
  /** Concrete dot color matching tokens.css surface for the canvas. */
  dot: string;
}

const CANVAS_OPTIONS: CanvasOption[] = [
  { id: 'newsprint', label: 'Newsprint', dot: '#F4EFE6' },
  { id: 'press-black', label: 'Press Black', dot: '#0B0A07' },
  { id: 'bruise', label: 'Bruise', dot: '#3B0F4A' },
  { id: 'adaptive', label: 'Adaptive', dot: '#E2A93B' },
];

/** Dot color for the current canvas — reflects in the chip. */
function getDotColor(theme: ThemeName): string {
  return CANVAS_OPTIONS.find((o) => o.id === theme)?.dot ?? '#F4EFE6';
}

/** Write data-canvas + data-palette onto <html> so tokens.css rebinds. */
function applyCanvasToDOM(theme: ThemeName): void {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  if (theme === 'adaptive') {
    html.dataset.palette = 'adaptive';
    if (!html.dataset.canvas) html.dataset.canvas = 'newsprint';
  } else {
    delete html.dataset.palette;
    html.dataset.canvas = theme;
  }
}

export function CanvasPicker() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Mirror the active canvas into the DOM each time it changes.
  useEffect(() => {
    applyCanvasToDOM(theme);
  }, [theme]);

  // Close on click-outside.
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent): void => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const currentOption = CANVAS_OPTIONS.find((o) => o.id === theme) ?? CANVAS_OPTIONS[0];
  const dotColor = getDotColor(theme);

  return (
    <div ref={wrapRef} style={{ position: 'relative', display: 'inline-flex' }}>
      {/* Chip — canvas dot + label */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Canvas: ${currentOption.label}. Click to change.`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          height: 28,
          padding: '0 10px',
          border: '1px solid var(--ht-rule)',
          borderRadius: 'var(--ht-radius-pill)',
          background: 'transparent',
          cursor: 'pointer',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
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
        {/* Canvas dot — shows the surface color of the current canvas */}
        <span
          aria-hidden="true"
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: dotColor,
            border: `1px solid var(--ht-rule-strong)`,
            flexShrink: 0,
          }}
        />
        <span>{currentOption.label}</span>
      </button>

      {/* Popover — opens below the chip */}
      {open && (
        <div
          role="listbox"
          aria-label="Canvas options"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: 160,
            background: 'var(--ht-surface-lift)',
            border: '1px solid var(--ht-rule)',
            borderRadius: 'var(--ht-radius-card)',
            boxShadow: 'var(--ht-elev-popover)',
            overflow: 'hidden',
            zIndex: 'var(--ht-z-overlay)',
          }}
        >
          {CANVAS_OPTIONS.map((option) => {
            const isActive = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  setTheme(option.id);
                  setOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '10px 14px',
                  border: 'none',
                  background: isActive ? 'var(--ht-surface-sunk)' : 'transparent',
                  cursor: 'pointer',
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: isActive ? 'var(--ht-text)' : 'var(--ht-text-muted)',
                  textAlign: 'left',
                  transition: `background var(--ht-dur-micro) var(--ht-ease-poster),
                               color var(--ht-dur-micro) var(--ht-ease-poster)`,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'var(--ht-surface-sunk)';
                    e.currentTarget.style.color = 'var(--ht-text)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--ht-text-muted)';
                  }
                }}
              >
                {/* Canvas swatch dot */}
                <span
                  aria-hidden="true"
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: option.dot,
                    border: `1px solid var(--ht-rule-strong)`,
                    flexShrink: 0,
                  }}
                />
                {option.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      marginLeft: 'auto',
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'var(--ht-accent)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
