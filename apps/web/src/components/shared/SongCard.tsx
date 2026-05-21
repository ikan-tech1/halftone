import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Music, Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { Tooltip } from './Tooltip';

interface SongCardProps {
  /** Compact rendering with smaller paddings (used inside StationDetail). */
  compact?: boolean;
  className?: string;
}

/**
 * Shows ICY now-playing metadata (or the station description if there is none)
 * in a station-tinted gradient card. Slides up + fades whenever the metadata
 * changes so users feel the transition between tracks.
 */
export function SongCard({ compact = false, className }: SongCardProps) {
  const station = usePlayerStore((s) => s.currentStation);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const pushToast = useUIStore((s) => s.pushToast);
  const prefersReduced = usePrefersReducedMotion();
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(id);
  }, [copied]);

  if (!station) return null;

  const hasMetadata = Boolean(nowPlaying?.title);
  const trackText = hasMetadata
    ? `${nowPlaying?.title}${nowPlaying?.artist ? ` — ${nowPlaying?.artist}` : ''} · ${station.name}`
    : `${station.name} · ${station.genre}`;

  const handleCopy = async (): Promise<void> => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(trackText);
        setCopied(true);
        pushToast({ message: 'Copied to clipboard', tone: 'success' });
      }
    } catch (err) {
      pushToast({
        message: 'Could not copy',
        description: err instanceof Error ? err.message : undefined,
        tone: 'error',
      });
    }
  };

  // Variants drive a slide-up + fade when the title (or station) changes.
  const variantKey = hasMetadata
    ? `${nowPlaying?.title}-${nowPlaying?.artist ?? ''}`
    : `desc-${station.id}`;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)]',
        compact ? 'p-3' : 'p-4 sm:p-5',
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${station.color}33 0%, ${station.color}11 45%, var(--bg-surface) 100%)`,
      }}
      aria-live="polite"
    >
      <span
        className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full blur-[60px] opacity-40"
        style={{ background: station.color }}
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3">
        <span
          className={cn(
            'shrink-0 flex items-center justify-center rounded-[12px] text-2xl',
            compact ? 'w-10 h-10' : 'w-12 h-12',
          )}
          style={{
            background: `linear-gradient(135deg, ${station.color}, ${station.color}aa)`,
            color: '#fff',
            boxShadow: `0 8px 22px -8px ${station.color}`,
          }}
          aria-hidden="true"
        >
          {hasMetadata ? <Music size={compact ? 14 : 18} /> : <Radio size={compact ? 14 : 18} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-0.5">
            {hasMetadata ? 'Now spinning' : 'Live stream'}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={variantKey}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={
                prefersReduced ? { duration: 0 } : { duration: 0.3, ease: [0.16, 1.04, 0.32, 1.02] }
              }
            >
              {hasMetadata ? (
                <>
                  <p
                    className={cn(
                      'font-display font-semibold text-[var(--text-primary)] truncate',
                      compact ? 'text-sm' : 'text-base sm:text-lg',
                    )}
                  >
                    {nowPlaying?.title}
                  </p>
                  {nowPlaying?.artist && (
                    <p
                      className={cn(
                        'text-[var(--text-secondary)] truncate font-display',
                        compact ? 'text-xs' : 'text-sm',
                      )}
                    >
                      {nowPlaying?.artist}
                    </p>
                  )}
                  <p className="text-[10px] text-[var(--text-tertiary)] font-mono uppercase tracking-wider mt-0.5 truncate">
                    {station.name}
                  </p>
                </>
              ) : (
                <>
                  <p
                    className={cn(
                      'font-display font-semibold text-[var(--text-primary)] truncate',
                      compact ? 'text-sm' : 'text-base',
                    )}
                  >
                    {station.name}
                  </p>
                  <p
                    className={cn(
                      'text-[var(--text-secondary)] line-clamp-2',
                      compact ? 'text-[11px]' : 'text-xs',
                    )}
                  >
                    {station.description}
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <Tooltip content={copied ? 'Copied!' : 'Copy track info'}>
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="Copy current track info"
            className="shrink-0 p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
