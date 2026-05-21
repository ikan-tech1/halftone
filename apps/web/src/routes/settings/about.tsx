/**
 * Settings › About — /settings/about
 * Version, keyboard shortcuts, open source licenses, feedback.
 */

import { motion } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';

const APP_VERSION = '0.1.0';
const BUILD_DATE = '2026-05-21';

const SHORTCUT_GROUPS: Array<{
  category: string;
  items: Array<{ keys: string[]; label: string }>;
}> = [
  {
    category: 'Playback',
    items: [
      { keys: ['Space'], label: 'Play / Pause' },
      { keys: ['←'], label: 'Previous track' },
      { keys: ['→'], label: 'Next track' },
      { keys: ['M'], label: 'Mute / Unmute' },
    ],
  },
  {
    category: 'Navigation',
    items: [
      { keys: ['/'], label: 'Focus search' },
      { keys: ['⌘', 'K'], label: 'Command palette' },
      { keys: ['Q'], label: 'Toggle queue' },
      { keys: ['L'], label: 'Toggle library' },
      { keys: ['V'], label: 'Toggle visualizer' },
    ],
  },
  {
    category: 'Library',
    items: [
      { keys: ['J'], label: 'Scroll down' },
      { keys: ['K'], label: 'Scroll up' },
    ],
  },
];

function Kbd({ children }: { children: string }) {
  return (
    <kbd
      className="inline-flex items-center justify-center px-1.5 py-0.5 min-w-[22px]"
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        background: 'var(--bg-inset)',
        border: '1px solid var(--border-strong)',
        color: 'var(--text-primary)',
        borderRadius: 0,
      }}
    >
      {children}
    </kbd>
  );
}

export default function AboutSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);

  return (
    <div className="px-4 md:px-8 py-6 max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <h2
          className="font-bold text-[var(--text-primary)] mb-1"
          style={{ fontFamily: 'var(--font-body)', fontSize: '20px', letterSpacing: '-0.02em' }}
        >
          About
        </h2>

        {/* App info */}
        <div
          className="flex items-center gap-4 p-4 mb-6"
          style={{ border: '1px solid var(--border)' }}
        >
          {/* Halftone dot logo mark */}
          <div
            className="w-12 h-12 flex-shrink-0"
            style={{
              background: 'var(--ink)',
              backgroundImage: 'radial-gradient(circle, var(--paper) 2px, transparent 2px)',
              backgroundSize: '8px 8px',
            }}
            aria-label="Halftone logo"
          />
          <div>
            <p
              className="font-bold text-[var(--text-primary)]"
              style={{ fontFamily: 'var(--font-body)', fontSize: '16px', letterSpacing: '-0.01em' }}
            >
              Halftone
            </p>
            <p
              className="text-[var(--text-tertiary)]"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
            >
              v{APP_VERSION} · {BUILD_DATE}
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="space-y-0 mb-8" style={{ border: '1px solid var(--border)' }}>
          {[
            { label: 'GitHub', href: 'https://github.com/halftone-fm', icon: Github },
            {
              label: 'Report a bug',
              href: 'mailto:eashan.g1998@gmail.com?subject=Halftone+bug+report',
              icon: ExternalLink,
            },
            { label: 'Privacy policy', href: null, icon: ExternalLink },
            { label: 'Terms of service', href: null, icon: ExternalLink },
          ].map((link) => {
            const Icon = link.icon;
            if (link.href) {
              return (
                <a
                  key={link.label}
                  href={link.href}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="flex items-center justify-between px-4 py-3 hover:bg-[var(--bg-inset)] transition-colors"
                  style={{ borderBottom: '1px solid var(--border)', textDecoration: 'none' }}
                >
                  <span
                    className="font-medium text-[var(--text-primary)]"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                  >
                    {link.label}
                  </span>
                  <Icon size={13} className="text-[var(--text-tertiary)]" aria-hidden="true" />
                </a>
              );
            }
            return (
              <button
                key={link.label}
                type="button"
                onClick={() =>
                  pushToast({
                    message: link.label,
                    description: "Coming soon — we're still writing this!",
                    tone: 'info',
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-[var(--bg-inset)] transition-colors"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                <span
                  className="font-medium text-[var(--text-primary)]"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                >
                  {link.label}
                </span>
                <Icon size={13} className="text-[var(--text-tertiary)]" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Keyboard shortcuts */}
        <section aria-label="Keyboard shortcuts">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-4"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Keyboard Shortcuts
          </h3>

          <div className="space-y-6">
            {SHORTCUT_GROUPS.map((group) => (
              <div key={group.category}>
                <p
                  className="font-medium text-[var(--text-secondary)] mb-2"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.06em',
                  }}
                >
                  {group.category}
                </p>
                <ul className="space-y-0">
                  {group.items.map((shortcut) => (
                    <li
                      key={shortcut.label}
                      className="flex items-center justify-between py-2"
                      style={{ borderBottom: '1px solid var(--border)' }}
                    >
                      <span
                        className="text-[var(--text-primary)]"
                        style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                      >
                        {shortcut.label}
                      </span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key) => (
                          <Kbd key={key}>{key}</Kbd>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* YouTube playback note */}
        <section aria-label="YouTube playback" className="mt-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            YouTube Playback
          </h3>
          <div
            className="p-4"
            style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
          >
            <p
              className="text-[var(--text-secondary)] mb-2"
              style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.6' }}
            >
              When you search for a song not in the CC catalog, Halftone can fall back to YouTube.
              Playback uses the official{' '}
              <strong className="text-[var(--text-primary)]">YouTube IFrame Player API</strong> —
              the same embedded player you see on any website. Audio is streamed directly from
              YouTube; Halftone never downloads or extracts audio data.
            </p>
            <p
              className="text-[var(--text-secondary)] mb-3"
              style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.6' }}
            >
              Because the player runs in a sandboxed iframe, the visualizer cannot access the audio
              stream and uses simulated motion instead. Tracks are labelled "via YouTube" throughout
              the UI.
            </p>
            <a
              href="https://www.youtube.com/t/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}
            >
              <ExternalLink size={11} aria-hidden="true" />
              YouTube Terms of Service
            </a>
          </div>
        </section>

        <p
          className="mt-8 text-center text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.04em' }}
        >
          Made with care · fm.halftone.app
        </p>
      </motion.div>
    </div>
  );
}
