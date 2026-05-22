/**
 * LocalFilesTab — drag-drop zone + list of locally-imported audio + IDB quota.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * The drop zone is visible at the top of the tab (the global UploadZone
 * overlay handles drag events anywhere in the app; this is the explicit
 * call-to-action inside Library). A hidden file input fires on click for
 * users without drag-drop. The list below shares its row design with Liked.
 */

import { motion } from 'framer-motion';
import { Folder, HardDrive, Music, Play, Trash2, Upload } from 'lucide-react';
import { type ChangeEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { estimateStorageUsage } from '../../db/idb';
import {
  type IngestOutcome,
  getBlobUrl,
  ingestFiles,
  isIngestError,
} from '../../lib/upload-ingest';
import { useLocalFilesStore } from '../../stores/localFilesStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { formatDuration } from '../../utils/formatTime';

type SortKey = 'importedAt' | 'artist' | 'title';

interface QuotaState {
  usageBytes: number;
  quotaBytes: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

// ── DropZone (always visible, accepts drops + click) ─────────────────────────

interface DropZoneProps {
  onIngest: (files: File[]) => Promise<void>;
  busy: boolean;
  progress: { done: number; total: number } | null;
}

function DropZone({ onIngest, busy, progress }: DropZoneProps): ReactNode {
  const [active, setActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const list = Array.from(files);
      await onIngest(list);
    },
    [onIngest],
  );

  const onInputChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      await handleFiles(e.target.files);
      // Reset so picking the same file twice still fires onChange.
      if (e.target) e.target.value = '';
    },
    [handleFiles],
  );

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setActive(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setActive(false);
      }}
      onDrop={async (e) => {
        e.preventDefault();
        setActive(false);
        if (e.dataTransfer?.files) {
          await handleFiles(e.dataTransfer.files);
        }
      }}
      aria-label="Drop audio files to import"
      data-testid="local-drop-zone"
      className="relative w-full flex items-center justify-center text-center transition-colors"
      style={{
        minHeight: '200px',
        background: active ? 'var(--ht-surface-lift)' : 'var(--ht-surface)',
        border: '2px dashed var(--ht-text-muted)',
        outlineOffset: '-6px',
        outline: active ? '1px solid var(--ht-accent)' : 'none',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={onInputChange}
        className="sr-only"
        data-testid="local-file-input"
        aria-label="Pick audio files"
      />

      <div className="flex flex-col items-center gap-3 px-6">
        {progress ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.2, ease: 'linear' }}
            >
              <Music size={32} aria-hidden="true" style={{ color: 'var(--ht-accent)' }} />
            </motion.div>
            <p
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: '24px',
                color: 'var(--ht-text)',
              }}
            >
              Importing {progress.done}/{progress.total}
            </p>
            <div
              className="w-64 h-1"
              style={{ background: 'var(--ht-rule)' }}
              role="progressbar"
              tabIndex={0}
              aria-valuenow={progress.done}
              aria-valuemin={0}
              aria-valuemax={progress.total}
              aria-label="Import progress"
            >
              <motion.div
                className="h-full"
                style={{ background: 'var(--ht-accent)' }}
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.round((progress.done / progress.total) * 100)}%`,
                }}
              />
            </div>
          </>
        ) : (
          <>
            <Upload size={28} aria-hidden="true" style={{ color: 'var(--ht-text-muted)' }} />
            <p
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 'clamp(22px, 3vw, 32px)',
                color: 'var(--ht-text)',
                lineHeight: 1.1,
              }}
            >
              Drop audio files here
            </p>
            <p
              className="uppercase"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.14em',
                color: 'var(--ht-text-muted)',
              }}
            >
              MP3 · FLAC · M4A · WAV · OGG · stays on your device
            </p>
            <button
              type="button"
              onClick={handleClick}
              disabled={busy}
              data-testid="local-pick-files"
              className="mt-2 inline-flex items-center gap-2 px-3 py-2 transition-transform"
              style={{
                background: 'var(--ht-ink)',
                color: 'var(--ht-paper)',
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              <Folder size={12} aria-hidden="true" />
              Pick files
            </button>
          </>
        )}
      </div>
    </section>
  );
}

// ── Track row ────────────────────────────────────────────────────────────────

interface LocalRowProps {
  trackId: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  importedAt: number;
  coverThumbnail: string;
  sizeBytes: number;
  index: number;
  onDelete: () => Promise<void>;
}

function LocalRow({
  trackId,
  title,
  artist,
  album,
  durationMs,
  coverThumbnail,
  sizeBytes,
  index,
  onDelete,
}: LocalRowProps): ReactNode {
  const [hovered, setHovered] = useState(false);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const pushToast = useUIStore((s) => s.pushToast);

  async function handlePlay(): Promise<void> {
    const url = await getBlobUrl(trackId);
    if (!url) {
      pushToast({
        message: 'File not available. Re-import to play.',
        tone: 'error',
      });
      return;
    }
    playTrack({
      id: trackId,
      iaIdentifier: trackId,
      title,
      artist,
      album,
      genre: '',
      durationMs,
      streamUrl: url,
      artworkUrl: coverThumbnail,
      source: 'local',
    });
  }

  return (
    <motion.li
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.01, 0.24), duration: 0.22 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="grid items-center gap-4 px-3 sm:px-4 py-2 transition-colors"
        style={{
          gridTemplateColumns: '40px 1fr minmax(120px, 200px) 64px 80px 28px',
          background: hovered ? 'var(--ht-surface-sunk)' : 'transparent',
        }}
      >
        <button
          type="button"
          aria-label={`Play ${title}`}
          onClick={() => void handlePlay()}
          className="relative overflow-hidden focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-1"
          style={{ width: 40, height: 40 }}
        >
          {coverThumbnail ? (
            <img
              src={coverThumbnail}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'var(--ht-surface-sunk)' }}
            >
              <Music size={14} aria-hidden="true" style={{ color: 'var(--ht-text-muted)' }} />
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: 'rgba(11,10,7,0.55)',
              opacity: hovered ? 1 : 0,
              transition: 'opacity var(--ht-dur-micro) var(--ht-ease-poster)',
            }}
          >
            <Play size={14} fill="currentColor" style={{ color: 'var(--ht-paper)' }} />
          </span>
        </button>

        <div className="min-w-0">
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: '16px',
              lineHeight: 1.2,
              color: 'var(--ht-text)',
            }}
          >
            {title}
          </p>
          <p
            className="truncate mt-0.5"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--ht-text-muted)',
            }}
          >
            {artist || 'Unknown artist'}
          </p>
        </div>

        <p
          className="truncate hidden sm:block"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: '13px',
            color: 'var(--ht-text-muted)',
          }}
        >
          {album && album !== 'Unknown Album' ? album : formatBytes(sizeBytes)}
        </p>

        <span
          className="uppercase justify-self-start px-1.5 py-0.5 hidden md:inline-block"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '9px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
            border: '1px solid var(--ht-rule)',
          }}
        >
          Local
        </span>

        <span
          className="justify-self-end tabular-nums"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            color: 'var(--ht-text-muted)',
          }}
        >
          {durationMs > 0 ? formatDuration(durationMs / 1000) : '—'}
        </span>

        <button
          type="button"
          aria-label={`Remove ${title} from local files`}
          onClick={() => void onDelete()}
          className="transition-opacity"
          style={{
            opacity: hovered ? 1 : 0,
            color: 'var(--ht-text-muted)',
          }}
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </div>
    </motion.li>
  );
}

// ── Empty state inside this tab (drop zone still shows) ──────────────────────

function EmptyLocal(): ReactNode {
  return (
    <div className="px-4 sm:px-6 md:px-8 py-12 mx-auto" data-testid="local-empty">
      <p
        className="uppercase mb-3"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '11px',
          letterSpacing: '0.14em',
          color: 'var(--ht-caption)',
        }}
      >
        Your files, your machine
      </p>
      <h3
        className="tracking-[-0.02em]"
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 'clamp(28px, 4vw, 52px)',
          lineHeight: 0.98,
          color: 'var(--ht-text)',
        }}
      >
        Nothing imported yet.
      </h3>
      <p
        className="mt-4 max-w-xl"
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: '16px',
          lineHeight: 1.55,
          color: 'var(--ht-text-muted)',
        }}
      >
        Drag an album folder onto the zone above, or pick files. Audio stays in your browser&rsquo;s
        storage and is never uploaded.
      </p>
      <ul
        className="mt-6 grid gap-3"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}
      >
        {[
          { kicker: 'Tip 01', body: 'Whole folder works — drop a directory of MP3s in one go.' },
          {
            kicker: 'Tip 02',
            body: 'FLAC, M4A, WAV and OGG are supported. We read embedded artwork too.',
          },
          {
            kicker: 'Tip 03',
            body: 'Storage is per-browser. Clear cache and these are gone — back them up.',
          },
        ].map((tip) => (
          <li
            key={tip.kicker}
            className="p-3"
            style={{
              background: 'var(--ht-surface-lift)',
              border: '1px solid var(--ht-rule)',
            }}
          >
            <p
              className="uppercase mb-2"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.14em',
                color: 'var(--ht-caption)',
              }}
            >
              {tip.kicker}
            </p>
            <p
              style={{
                fontFamily: 'var(--ht-font-body)',
                fontSize: '13px',
                lineHeight: 1.55,
                color: 'var(--ht-text-muted)',
              }}
            >
              {tip.body}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Storage estimate footer ──────────────────────────────────────────────────

function StorageFooter({
  trackCount,
  totalSize,
  quota,
}: {
  trackCount: number;
  totalSize: number;
  quota: QuotaState | null;
}): ReactNode {
  const pct =
    quota && quota.quotaBytes > 0 ? Math.round((quota.usageBytes / quota.quotaBytes) * 100) : null;

  return (
    <footer
      className="mt-8 px-3 sm:px-4 py-3 flex items-center justify-between flex-wrap gap-2"
      style={{
        background: 'var(--ht-surface-sunk)',
        border: '1px solid var(--ht-rule)',
      }}
    >
      <p
        className="uppercase"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          color: 'var(--ht-text-muted)',
        }}
      >
        <HardDrive
          size={11}
          aria-hidden="true"
          style={{ display: 'inline-block', marginRight: 8, verticalAlign: 'baseline' }}
        />
        {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
        <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
        {formatBytes(totalSize)}
        {quota && pct !== null && (
          <>
            <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
            {pct}% of {formatBytes(quota.quotaBytes)} available
          </>
        )}
      </p>
      {quota && pct !== null && (
        <div
          className="w-32 h-1"
          style={{ background: 'var(--ht-rule)' }}
          role="progressbar"
          tabIndex={0}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Storage used"
        >
          <div
            className="h-full"
            style={{
              width: `${Math.min(100, pct)}%`,
              background: pct > 85 ? 'var(--ht-hot-coral)' : 'var(--ht-accent)',
            }}
          />
        </div>
      )}
    </footer>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────

export function LocalFilesTab(): ReactNode {
  const userTracks = useLocalFilesStore((s) => s.userTracks);
  const deleteUserTrack = useLocalFilesStore((s) => s.deleteUserTrack);
  const addUserTracks = useLocalFilesStore((s) => s.addUserTracks);
  const pushToast = useUIStore((s) => s.pushToast);

  const [sortKey, setSortKey] = useState<SortKey>('importedAt');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [quota, setQuota] = useState<QuotaState | null>(null);

  // Refresh storage estimate when the track count changes (a proxy for any
  // import / delete event from the local-files store).
  const trackCountForEffect = userTracks.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-runs when import count changes
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const est = await estimateStorageUsage();
      if (!cancelled && est) setQuota(est);
    })();
    return () => {
      cancelled = true;
    };
  }, [trackCountForEffect]);

  const sorted = [...userTracks].sort((a, b) => {
    if (sortKey === 'artist') return a.artist.localeCompare(b.artist);
    if (sortKey === 'title') return a.title.localeCompare(b.title);
    return b.importedAt - a.importedAt;
  });

  const totalSize = userTracks.reduce((acc, t) => acc + t.sizeBytes, 0);

  const handleIngest = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setBusy(true);
      setProgress({ done: 0, total: files.length });
      const results = await ingestFiles(files, (done, total, result) => {
        setProgress({ done, total });
        if (!isIngestError(result) && !result.duplicate) {
          addUserTracks([result.track]);
        }
      });
      setProgress(null);
      setBusy(false);
      const newTracks = results.filter(
        (r): r is IngestOutcome & { duplicate: false } => !isIngestError(r) && !r.duplicate,
      ).length;
      const dupes = results.filter((r) => !isIngestError(r) && r.duplicate).length;
      const errs = results.filter(isIngestError).length;
      let msg = `${newTracks} ${newTracks === 1 ? 'track' : 'tracks'} imported`;
      if (dupes > 0) msg += ` · ${dupes} already in library`;
      if (errs > 0) msg += ` · ${errs} failed`;
      pushToast({
        message: msg,
        tone: errs > 0 && newTracks === 0 ? 'error' : 'success',
      });
    },
    [addUserTracks, pushToast],
  );

  return (
    <div
      role="tabpanel"
      aria-label="Local files"
      className="px-4 sm:px-6 md:px-8 pb-32"
      data-testid="local-files-tab"
    >
      {/* Drop zone — always visible */}
      <div className="mb-6">
        <DropZone onIngest={handleIngest} busy={busy} progress={progress} />
      </div>

      {/* Header + sort */}
      <div className="flex items-baseline justify-between flex-wrap gap-3 mb-3">
        <h2
          className="leading-tight tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(28px, 4vw, 48px)',
            color: 'var(--ht-text)',
          }}
        >
          Your files
        </h2>
        <div className="flex items-center gap-3">
          {(
            [
              ['importedAt', 'Recent'],
              ['artist', 'Artist'],
              ['title', 'Title'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortKey(key)}
              className={cn('uppercase transition-colors')}
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.12em',
                color: sortKey === key ? 'var(--ht-accent)' : 'var(--ht-text-muted)',
                textDecoration: sortKey === key ? 'underline' : 'none',
                textUnderlineOffset: '4px',
                textDecorationThickness: '2px',
              }}
              aria-pressed={sortKey === key}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyLocal />
      ) : (
        <>
          <ul
            className="divide-y"
            style={{ borderColor: 'var(--ht-rule)' }}
            data-testid="local-files-list"
          >
            {sorted.map((track, i) => (
              <LocalRow
                key={track.id}
                trackId={track.id}
                title={track.title}
                artist={track.artist}
                album={track.album}
                durationMs={track.durationMs}
                importedAt={track.importedAt}
                coverThumbnail={track.coverThumbnail}
                sizeBytes={track.sizeBytes}
                index={i}
                onDelete={async () => {
                  await deleteUserTrack(track.id);
                  pushToast({ message: `${track.title} removed`, tone: 'info' });
                }}
              />
            ))}
          </ul>
        </>
      )}

      <StorageFooter trackCount={userTracks.length} totalSize={totalSize} quota={quota} />
    </div>
  );
}
