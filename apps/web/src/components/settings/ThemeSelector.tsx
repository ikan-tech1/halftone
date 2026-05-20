import type { ThemeName } from '@halftone/state';
import { Check } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

interface ThemeOption {
  id: ThemeName;
  label: string;
  description: string;
  // Concrete color stops mirroring the CSS variables for accurate previews.
  bgPrimary: string;
  bgSurface: string;
  accentGradient: string;
  textPrimary: string;
  textSecondary: string;
}

const THEMES: ThemeOption[] = [
  {
    id: 'cosmic',
    label: 'Cosmic',
    description: 'Purple nebula · default',
    bgPrimary: '#030305',
    bgSurface: '#0e0e16',
    accentGradient: 'linear-gradient(135deg, #a855f7, #6366f1, #06b6d4)',
    textPrimary: 'rgba(255,255,255,0.95)',
    textSecondary: 'rgba(255,255,255,0.5)',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    description: 'Deep blue · undersea',
    bgPrimary: '#020412',
    bgSurface: '#0a1828',
    accentGradient: 'linear-gradient(135deg, #06b6d4, #0ea5e9, #22d3ee)',
    textPrimary: 'rgba(255,255,255,0.95)',
    textSecondary: 'rgba(255,255,255,0.5)',
  },
  {
    id: 'forest',
    label: 'Forest',
    description: 'Verdant green · woodland',
    bgPrimary: '#02100a',
    bgSurface: '#0a2218',
    accentGradient: 'linear-gradient(135deg, #34d399, #10b981, #84cc16)',
    textPrimary: 'rgba(255,255,255,0.95)',
    textSecondary: 'rgba(255,255,255,0.5)',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    description: 'Warm orange · golden hour',
    bgPrimary: '#120606',
    bgSurface: '#221012',
    accentGradient: 'linear-gradient(135deg, #fb923c, #f97316, #ec4899)',
    textPrimary: 'rgba(255,255,255,0.95)',
    textSecondary: 'rgba(255,255,255,0.5)',
  },
];

export function ThemeSelector() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  return (
    <div className="grid grid-cols-2 gap-3">
      {THEMES.map((t) => {
        const active = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => setTheme(t.id)}
            aria-pressed={active}
            aria-label={`${t.label} theme${active ? ' (current)' : ''}`}
            className={cn(
              'group relative flex flex-col gap-2 p-2.5 rounded-[var(--radius)] border text-left transition-all hover:scale-[1.02]',
              active
                ? 'border-[var(--accent-primary)]'
                : 'border-[var(--border-strong)] hover:border-[var(--border-hover)]',
            )}
            style={{
              boxShadow: active
                ? `0 12px 36px -12px ${stripGradient(t.accentGradient)}66`
                : undefined,
            }}
          >
            {/* Mini preview card */}
            <div
              className="relative w-full h-20 rounded-[10px] overflow-hidden"
              style={{ background: t.bgPrimary }}
              aria-hidden="true"
            >
              {/* Accent gradient orb */}
              <span
                className="absolute -top-4 -right-4 w-20 h-20 rounded-full blur-2xl opacity-70"
                style={{ background: t.accentGradient }}
              />
              {/* Surface card */}
              <span
                className="absolute left-2 bottom-2 right-2 h-9 rounded-md flex items-center gap-1.5 px-2"
                style={{ background: t.bgSurface }}
              >
                <span className="w-4 h-4 rounded-[4px]" style={{ background: t.accentGradient }} />
                <span className="flex flex-col gap-0.5 flex-1">
                  <span
                    className="block h-1 rounded-full"
                    style={{ background: t.textPrimary, width: '60%' }}
                  />
                  <span
                    className="block h-1 rounded-full"
                    style={{ background: t.textSecondary, width: '40%' }}
                  />
                </span>
              </span>
              {/* Checkmark badge when active */}
              {active && (
                <span
                  className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{
                    background: t.accentGradient,
                    boxShadow: '0 4px 12px -4px rgba(0,0,0,0.5)',
                  }}
                >
                  <Check size={11} className="text-white" strokeWidth={3} />
                </span>
              )}
            </div>

            <div>
              <p className="font-display text-sm text-[var(--text-primary)]">{t.label}</p>
              <p className="text-[11px] text-[var(--text-tertiary)]">{t.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// Pull the first color out of a "linear-gradient(...)" string for shadow tinting.
function stripGradient(gradient: string): string {
  const match = gradient.match(/#([0-9a-fA-F]{6})/);
  return match ? `#${match[1]}` : '#a855f7';
}
