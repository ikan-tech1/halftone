/**
 * Canvas picker — DESIGN_MANIFESTO §3.
 *
 * The app has FOUR canvases, not "themes":
 *   newsprint    — warm cream daytime default
 *   press-black  — nighttime / cinematic
 *   bruise       — late-night surface
 *   adaptive     — derived from the currently-playing track's album art
 *
 * Selecting a canvas writes `data-canvas` on `<html>`. The eight `--ht-*`
 * role tokens rebind automatically (see `@halftone/ui/tokens/tokens.css`).
 *
 * The legacy aurora-purple theme set has been removed.
 */

import type { ThemeName } from '@halftone/state';
import { Check } from 'lucide-react';
import { useEffect } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

interface CanvasOption {
  id: ThemeName;
  label: string;
  description: string;
  /** Concrete swatches for the preview tile — match `tokens.css` exactly. */
  surface: string;
  surfaceSunk: string;
  text: string;
  accent: string;
  caption: string;
}

const CANVASES: CanvasOption[] = [
  {
    id: 'newsprint',
    label: 'Newsprint',
    description: 'Warm cream paper. Daytime default.',
    surface: '#F4EFE6',
    surfaceSunk: '#EBE5D9',
    text: '#0B0A07',
    accent: '#FF4D2E',
    caption: 'two-color, uncoated stock',
  },
  {
    id: 'press-black',
    label: 'Press Black',
    description: 'Warm black ink. Nighttime, cinematic.',
    surface: '#0B0A07',
    surfaceSunk: '#1A1813',
    text: '#F4EFE6',
    accent: '#FF4D2E',
    caption: 'high-contrast, low-light',
  },
  {
    id: 'bruise',
    label: 'Bruise',
    description: 'Late-night purple-black.',
    surface: '#3B0F4A',
    surfaceSunk: '#2A0936',
    text: '#F4EFE6',
    accent: '#FF5B5B',
    caption: 'after midnight',
  },
  {
    id: 'adaptive',
    label: 'Adaptive',
    description: 'Derived from the current track.',
    surface: '#E2A93B',
    surfaceSunk: '#C9942D',
    text: '#0B0A07',
    accent: '#1E3FFF',
    caption: 'palette from album art',
  },
];

export function ThemeSelector() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  // Reflect the active canvas onto <html data-canvas="…"> so the role tokens
  // rebind. 'newsprint' is the default (no attribute needed) but we write it
  // explicitly for symmetry. 'adaptive' is set so the Vibrant adapter knows
  // to apply per-track overrides.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    if (theme === 'adaptive') {
      html.dataset.palette = 'adaptive';
      // Keep the prior canvas (newsprint default) under the adaptive layer.
      if (!html.dataset.canvas) html.dataset.canvas = 'newsprint';
    } else {
      delete html.dataset.palette;
      html.dataset.canvas = theme;
    }
  }, [theme]);

  return (
    <div className="grid grid-cols-2 gap-3">
      {CANVASES.map((c) => {
        const active = theme === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setTheme(c.id)}
            aria-pressed={active}
            aria-label={`${c.label} canvas${active ? ' (current)' : ''}`}
            className={cn(
              'group relative flex flex-col gap-2 p-2.5 text-left transition-all hover:translate-y-[-1px]',
              'border',
              active
                ? 'border-[var(--ht-accent)]'
                : 'border-[var(--ht-rule)] hover:border-[var(--ht-rule-strong)]',
            )}
            style={{
              borderRadius: 'var(--ht-radius-sharp)',
              boxShadow: active ? 'var(--ht-elev-paper)' : undefined,
            }}
          >
            {/* Mini preview card — show the canvas's actual swatches. */}
            <div
              className="relative w-full h-20 overflow-hidden"
              style={{ background: c.surface }}
              aria-hidden="true"
            >
              {/* A small typeset moment to show contrast */}
              <span
                className="absolute top-2 left-2 font-display italic"
                style={{ color: c.text, fontSize: 18, lineHeight: 1 }}
              >
                Aa
              </span>
              {/* Surface-lift card with an accent ink-stamp */}
              <span
                className="absolute left-2 bottom-2 right-2 h-9 flex items-center gap-1.5 px-2"
                style={{
                  background: c.surfaceSunk,
                  borderRadius: 'var(--ht-radius-sharp)',
                }}
              >
                <span
                  className="w-3 h-3"
                  style={{ background: c.accent, borderRadius: 'var(--ht-radius-sharp)' }}
                />
                <span className="flex flex-col gap-0.5 flex-1">
                  <span
                    className="block h-1"
                    style={{ background: c.text, width: '62%', opacity: 0.9 }}
                  />
                  <span
                    className="block h-1"
                    style={{ background: c.text, width: '38%', opacity: 0.5 }}
                  />
                </span>
              </span>
              {active && (
                <span
                  className="absolute top-1.5 right-1.5 w-5 h-5 flex items-center justify-center"
                  style={{
                    background: c.accent,
                    borderRadius: 'var(--ht-radius-sharp)',
                  }}
                >
                  <Check size={11} style={{ color: c.surface }} strokeWidth={3} />
                </span>
              )}
            </div>

            <div>
              <p className="font-display text-sm text-[var(--ht-text)]">{c.label}</p>
              <p className="text-[11px] text-[var(--ht-text-muted)]">{c.description}</p>
              <p className="font-mono text-[10px] mt-1 text-[var(--ht-text-muted)] uppercase tracking-[0.12em]">
                {c.caption}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
