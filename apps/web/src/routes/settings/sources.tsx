/**
 * Settings › Music Sources — /settings/sources
 * Connect Apple Music, Spotify (read-only), Subsonic.
 * Onboarding-grade connect flows for each source.
 */

import { motion } from 'framer-motion';
import { Check, ChevronRight, ExternalLink, Music, Server, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useUIStore } from '../../stores/uiStore';

interface Source {
  id: string;
  name: string;
  description: string;
  icon: typeof Music;
  accent: string;
  connected: boolean;
  badge?: string;
}

const SOURCES: Source[] = [
  {
    id: 'apple-music',
    name: 'Apple Music',
    description: 'Stream your full Apple Music library and playlists.',
    icon: Music,
    accent: '#FF4D2E',
    connected: false,
  },
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Read-only access — browse and import your Spotify library.',
    icon: Music,
    accent: '#1DB954',
    connected: true,
    badge: 'Read-only',
  },
  {
    id: 'subsonic',
    name: 'Subsonic / Navidrome',
    description: 'Connect your self-hosted music server.',
    icon: Server,
    accent: '#1E3FFF',
    connected: false,
  },
  {
    id: 'local',
    name: 'Local Files',
    description: 'Import music from your device storage.',
    icon: Wifi,
    accent: '#3B0F4A',
    connected: false,
    badge: 'Phase 2',
  },
];

function SourceRow({
  source,
  onConnect,
}: {
  source: Source;
  onConnect: (source: Source) => void;
}) {
  const [hovering, setHovering] = useState(false);
  const Icon = source.icon;

  return (
    <button
      type="button"
      onClick={() => onConnect(source)}
      className="w-full flex items-center gap-4 px-0 py-4 text-left group transition-colors hover:bg-[var(--bg-inset)] -mx-4 px-4"
      style={{ borderBottom: '1px solid var(--border)' }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      aria-label={source.connected ? `Manage ${source.name} connection` : `Connect ${source.name}`}
    >
      <div
        className="w-10 h-10 flex items-center justify-center flex-shrink-0"
        style={{ background: source.accent }}
        aria-hidden="true"
      >
        <Icon size={16} color="#F4EFE6" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="font-medium text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
          >
            {source.name}
          </span>
          {source.badge && (
            <span
              className="px-1.5 py-0.5"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                background: 'var(--border)',
                color: 'var(--text-secondary)',
                letterSpacing: '0.04em',
              }}
            >
              {source.badge}
            </span>
          )}
        </div>
        <p
          className="text-[var(--text-tertiary)] mt-0.5"
          style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
        >
          {source.description}
        </p>
      </div>

      {source.connected ? (
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div
            className="w-4 h-4 flex items-center justify-center"
            style={{ background: '#16a34a' }}
            aria-label="Connected"
          >
            <Check size={10} color="white" />
          </div>
          <span
            className="text-[var(--text-tertiary)]"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
          >
            Connected
          </span>
          {hovering && (
            <ChevronRight size={12} className="text-[var(--text-tertiary)]" aria-hidden="true" />
          )}
        </div>
      ) : (
        <div
          className="flex-shrink-0 px-3 py-1.5 transition-colors"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '12px',
            fontWeight: 600,
            background: 'var(--ink)',
            color: 'var(--paper)',
          }}
        >
          Connect
        </div>
      )}
    </button>
  );
}

export default function SourcesSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);

  // YouTube fallback toggle — persisted to localStorage so it survives page reloads.
  const [ytEnabled, setYtEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('halftone-yt-fallback');
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('halftone-yt-fallback', ytEnabled ? 'true' : 'false');
    } catch {
      // ignore
    }
  }, [ytEnabled]);

  function handleConnect(source: Source) {
    if (source.connected) {
      pushToast({
        message: `${source.name} connected`,
        description: 'Settings for this source coming soon',
        tone: 'info',
      });
    } else if (source.badge === 'Phase 2') {
      pushToast({
        message: `${source.name}`,
        description: 'Local file import is coming in Phase 2',
        tone: 'info',
      });
    } else {
      pushToast({
        message: `Connect ${source.name}`,
        description: "OAuth flow coming soon — we're building it now",
        tone: 'info',
      });
    }
  }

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
          Music Sources
        </h2>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Connect your music services. Halftone unifies everything into one catalog.
        </p>

        <div>
          {SOURCES.map((source) => (
            <SourceRow key={source.id} source={source} onConnect={handleConnect} />
          ))}
        </div>

        <div
          className="mt-8 p-4"
          style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
        >
          <p
            className="font-medium text-[var(--text-primary)] mb-1"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            Internet Radio
          </p>
          <p
            className="text-[var(--text-secondary)] mb-3"
            style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
          >
            SomaFM, Radionomy, and other stations are available as a discovery surface. They don't
            require connection — just start exploring.
          </p>
          <button
            type="button"
            onClick={() =>
              pushToast({
                message: 'Radio stations',
                description: 'Browse SomaFM and more from the Search page',
                tone: 'info',
              })
            }
            className="flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}
          >
            <ExternalLink size={11} aria-hidden="true" />
            Browse stations
          </button>
        </div>

        {/* YouTube fallback toggle */}
        <div
          className="mt-4 p-4"
          style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p
                  className="font-medium text-[var(--text-primary)]"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                >
                  YouTube Fallback
                </p>
                <span
                  className="px-1.5 py-0.5"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    background: ytEnabled ? '#FF000015' : 'var(--border)',
                    color: ytEnabled ? '#FF4444' : 'var(--text-secondary)',
                    border: `1px solid ${ytEnabled ? '#FF444440' : 'transparent'}`,
                    letterSpacing: '0.04em',
                  }}
                >
                  {ytEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p
                className="text-[var(--text-secondary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
              >
                When enabled, search results include YouTube videos so you can play any song. Audio
                plays via the official YouTube embedded player — no audio is extracted. The
                visualizer uses simulated motion for YouTube tracks.
              </p>
            </div>
            {/* Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={ytEnabled}
              onClick={() => setYtEnabled((v) => !v)}
              className="flex-shrink-0 mt-0.5 relative"
              style={{ width: 36, height: 20 }}
              aria-label="Enable YouTube fallback"
            >
              <span
                className="absolute inset-0 transition-colors"
                style={{
                  background: ytEnabled ? '#FF4444' : 'var(--border-strong)',
                }}
              />
              <span
                className="absolute top-[3px] transition-transform"
                style={{
                  width: 14,
                  height: 14,
                  background: 'var(--paper)',
                  left: ytEnabled ? 19 : 3,
                  transition: 'left 0.15s ease',
                }}
              />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
