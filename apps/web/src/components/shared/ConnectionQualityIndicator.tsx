import { useConnectionQuality } from '@halftone/util';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Loader2,
  RefreshCcw,
  SignalHigh,
  SignalLow,
  SignalMedium,
  SignalZero,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';

interface ConnectionQualityIndicatorProps {
  showLabel?: boolean;
  className?: string;
}

const QUALITY_STYLES = {
  excellent: { color: 'var(--accent-green)', label: 'Excellent', Icon: SignalHigh },
  good: { color: 'var(--accent-yellow)', label: 'Good', Icon: SignalMedium },
  poor: { color: 'var(--accent-red)', label: 'Poor', Icon: SignalLow },
  buffering: { color: 'var(--accent-yellow)', label: 'Buffering…', Icon: Loader2 },
  idle: { color: 'var(--text-tertiary)', label: 'Idle', Icon: SignalZero },
  error: { color: 'var(--accent-red)', label: 'Offline', Icon: SignalZero },
} as const;

function codecFor(url: string): string {
  const u = url.toLowerCase();
  if (u.includes('aac')) return 'AAC';
  if (u.endsWith('.ogg') || u.includes('ogg')) return 'OGG/Vorbis';
  if (u.endsWith('.opus') || u.includes('opus')) return 'Opus';
  return 'MP3';
}

export function ConnectionQualityIndicator({
  showLabel = false,
  className,
}: ConnectionQualityIndicatorProps) {
  const { quality, latencyMs, stallCount } = useConnectionQuality();
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const setStation = usePlayerStore((s) => s.setStation);
  const prefersReduced = usePrefersReducedMotion();
  const [open, setOpen] = useState<boolean>(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Close popover on outside click.
  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent): void => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', handle);
    return () => window.removeEventListener('mousedown', handle);
  }, [open]);

  if (!station) return null;

  const style = QUALITY_STYLES[quality];
  const { Icon } = style;
  const connected = isPlaying && !isBuffering && (quality === 'excellent' || quality === 'good');
  const isReconnecting = isBuffering && stallCount > 0;

  const primaryUrl = station.urls[0] ?? '';
  const codec = codecFor(primaryUrl);

  const tooltip = (() => {
    const lines: string[] = [];
    lines.push(`Quality: ${isReconnecting ? 'Reconnecting…' : style.label}`);
    if (latencyMs !== null) lines.push(`Connected in ${(latencyMs / 1000).toFixed(1)}s`);
    if (station.bitrate) lines.push(`${station.bitrate} kbps · ${codec}`);
    if (stallCount > 0) lines.push(`${stallCount} stall${stallCount === 1 ? '' : 's'}`);
    return lines.join(' · ');
  })();

  // Show "Reconnecting…" copy when buffering with prior stalls.
  const label = (() => {
    if (isReconnecting) return 'Reconnecting';
    if (quality === 'buffering') return 'Buffering';
    if (connected) return 'Live';
    return style.label;
  })();

  // Buffer health: derived from stall count (rough heuristic).
  const bufferHealth =
    stallCount === 0 && !isBuffering ? 'healthy' : stallCount < 2 ? 'choppy' : 'poor';

  return (
    <div ref={rootRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`${tooltip}. Click for details.`}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-mono text-[9px] font-semibold uppercase tracking-wider border transition-colors ${className ?? ''}`}
        style={{
          color: style.color,
          borderColor: `${style.color}55`,
          background: `${style.color}15`,
        }}
      >
        {quality === 'buffering' || isReconnecting ? (
          <Loader2 size={9} className="animate-spin" aria-hidden="true" />
        ) : connected && showLabel ? (
          <CheckCircle2 size={9} aria-hidden="true" />
        ) : (
          <Icon size={9} aria-hidden="true" />
        )}
        {showLabel && <span>{label}</span>}
        {showLabel && station.bitrate ? (
          <span className="opacity-70 ml-0.5">{station.bitrate}k</span>
        ) : null}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.95 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.18 }}
            role="dialog"
            aria-label="Connection details"
            className="absolute top-full right-0 mt-2 z-50 w-64 rounded-[var(--radius-lg)] border border-[var(--border-hover)] shadow-2xl overflow-hidden"
            style={{ background: 'rgba(10, 10, 16, 0.96)', backdropFilter: 'blur(20px)' }}
          >
            <div className="px-3 py-2.5 border-b border-[var(--border-strong)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: style.color, boxShadow: `0 0 12px ${style.color}` }}
                  aria-hidden="true"
                />
                <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                  {label}
                </p>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">
                {station.name}
              </span>
            </div>
            <ul className="px-3 py-2.5 space-y-1.5 text-[11px]">
              <Stat label="Bitrate" value={`${station.bitrate} kbps`} />
              <Stat label="Codec" value={codec} />
              <Stat
                label="Connect latency"
                value={latencyMs !== null ? `${(latencyMs / 1000).toFixed(2)}s` : '—'}
              />
              <Stat
                label="Buffer health"
                value={bufferHealth}
                valueColor={
                  bufferHealth === 'healthy'
                    ? 'var(--accent-green)'
                    : bufferHealth === 'choppy'
                      ? 'var(--accent-yellow)'
                      : 'var(--accent-red)'
                }
              />
              <Stat
                label="Stalls"
                value={stallCount.toString()}
                valueColor={stallCount === 0 ? 'var(--accent-green)' : 'var(--accent-yellow)'}
              />
            </ul>
            {(quality === 'poor' || isReconnecting) && (
              <button
                type="button"
                onClick={() => {
                  setStation(station);
                  setOpen(false);
                }}
                className="w-full px-3 py-2.5 border-t border-[var(--border-strong)] flex items-center justify-center gap-1.5 text-[11px] font-medium text-[var(--accent-purple)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <RefreshCcw size={11} />
                Try a lower-bitrate stream
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">
        {label}
      </span>
      <span
        className="font-mono tabular-nums capitalize"
        style={{ color: valueColor ?? 'var(--text-primary)' }}
      >
        {value}
      </span>
    </li>
  );
}
