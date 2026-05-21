/**
 * UploadZone — full-page drag-drop overlay for local audio file imports.
 *
 * Activates when the user drags files into the app window.
 * Accepts MP3, FLAC, M4A, WAV, OGG (and other audio/* MIME types).
 * Supports multi-file drops and folder drops (via webkitGetAsEntry).
 *
 * On drop: calls ingestFiles(), shows per-file progress, then notifies
 * the local files store so the Library tab updates live.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { HardDrive, Music, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type IngestOutcome,
  ingestFiles,
  isAudioFile,
  isIngestError,
} from '../../lib/upload-ingest';
import { useLocalFilesStore } from '../../stores/localFilesStore';
import { useUIStore } from '../../stores/uiStore';

// ── File extraction helpers ───────────────────────────────────────────────────

async function readEntryAsFile(entry: FileSystemFileEntry): Promise<File> {
  return new Promise<File>((resolve, reject) => entry.file(resolve, reject));
}

async function extractFilesFromEntry(entry: FileSystemEntry): Promise<File[]> {
  if (entry.isFile) {
    const file = await readEntryAsFile(entry as FileSystemFileEntry);
    if (isAudioFile(file)) return [file];
    return [];
  }
  if (entry.isDirectory) {
    const dirEntry = entry as FileSystemDirectoryEntry;
    const reader = dirEntry.createReader();
    const entries = await new Promise<FileSystemEntry[]>((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });
    const nested = await Promise.all(entries.map(extractFilesFromEntry));
    return nested.flat();
  }
  return [];
}

async function extractFilesFromDataTransfer(dt: DataTransfer): Promise<File[]> {
  // Try webkitGetAsEntry for folder support first.
  const itemEntries: FileSystemEntry[] = [];
  for (let i = 0; i < dt.items.length; i++) {
    const item = dt.items[i];
    if (!item) continue;
    const entry = item.webkitGetAsEntry?.();
    if (entry) itemEntries.push(entry);
  }

  if (itemEntries.length > 0) {
    const nested = await Promise.all(itemEntries.map(extractFilesFromEntry));
    return nested.flat();
  }

  // Fallback: plain File objects.
  return Array.from(dt.files).filter(isAudioFile);
}

// ── UploadZone ────────────────────────────────────────────────────────────────

interface ProgressState {
  done: number;
  total: number;
  currentFile: string;
}

export function UploadZone() {
  const [isDragging, setIsDragging] = useState(false);
  const [audioCount, setAudioCount] = useState(0);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const dragDepth = useRef(0);
  const pushToast = useUIStore((s) => s.pushToast);
  const addUserTracks = useLocalFilesStore((s) => s.addUserTracks);

  // Track drag-enter depth to handle nested DOM elements correctly.
  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current += 1;

    // Count audio files in the drag payload for the "12 audio files" counter.
    let count = 0;
    const items = e.dataTransfer?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item?.kind === 'file') count += 1;
      }
    }
    setAudioCount(count);
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
      setAudioCount(0);
    }
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback(
    async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepth.current = 0;
      setIsDragging(false);

      if (!e.dataTransfer) return;

      const files = await extractFilesFromDataTransfer(e.dataTransfer);
      if (files.length === 0) return;

      setProgress({ done: 0, total: files.length, currentFile: files[0]?.name ?? '' });

      const results = await ingestFiles(files, (done, total, result) => {
        const nextFile = files[done]?.name ?? '';
        setProgress({ done, total, currentFile: nextFile });

        // Add successful tracks to the store live.
        if (!isIngestError(result) && !result.duplicate) {
          addUserTracks([result.track]);
        }
      });

      setProgress(null);

      const successes = results.filter(
        (r): r is IngestOutcome & { duplicate: false } => !isIngestError(r),
      );
      const dupes = results.filter(
        (r) => !isIngestError(r) && (r as { duplicate: boolean }).duplicate,
      ).length;
      const errors = results.filter(isIngestError).length;
      const newTracks = successes.filter((r) => !r.duplicate).length;

      let msg = `${newTracks} ${newTracks === 1 ? 'track' : 'tracks'} imported`;
      if (dupes > 0) msg += ` · ${dupes} already in library`;
      if (errors > 0) msg += ` · ${errors} failed`;

      pushToast({
        message: msg,
        tone: errors > 0 && newTracks === 0 ? 'error' : 'success',
      });
    },
    [pushToast, addUserTracks],
  );

  // Wire global drag events on the window.
  useEffect(() => {
    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop as unknown as EventListener);

    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', handleDrop as unknown as EventListener);
    };
  }, [handleDragEnter, handleDragLeave, handleDragOver, handleDrop]);

  const visible = isDragging || progress !== null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="upload-zone"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none"
          aria-live="assertive"
          aria-label="File drop zone"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              background:
                'repeating-linear-gradient(45deg, var(--ink) 0, var(--ink) 2px, transparent 2px, transparent 18px)',
              opacity: 0.06,
            }}
          />

          {/* Drop card — poster-peel style */}
          <motion.div
            initial={{ scale: 0.92, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative bg-[var(--bg)] border-4 border-[var(--ink)] px-12 py-10 text-center"
            style={{
              boxShadow: '8px 8px 0 var(--ink)',
              maxWidth: '420px',
              width: '90vw',
            }}
          >
            {/* Corner peel illusion */}
            <div
              aria-hidden="true"
              className="absolute bottom-0 right-0 w-8 h-8"
              style={{
                background: 'linear-gradient(135deg, var(--bg) 50%, var(--border-strong) 50%)',
              }}
            />

            {progress ? (
              /* Ingesting state */
              <>
                <div className="flex justify-center mb-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.2, ease: 'linear' }}
                  >
                    <Music
                      size={36}
                      className="text-[var(--risograph-orange)]"
                      aria-hidden="true"
                    />
                  </motion.div>
                </div>
                <p
                  className="font-display italic text-[var(--text-primary)] mb-3"
                  style={{ fontSize: '22px', letterSpacing: '-0.02em' }}
                >
                  Importing files…
                </p>
                {/* Progress bar */}
                <div
                  className="w-full h-1.5 mb-3"
                  style={{ background: 'var(--border-strong)' }}
                  role="progressbar"
                  aria-valuenow={progress.done}
                  aria-valuemin={0}
                  aria-valuemax={progress.total}
                  aria-label="Import progress"
                >
                  <motion.div
                    className="h-full"
                    style={{ background: 'var(--ink)' }}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.round((progress.done / progress.total) * 100)}%`,
                    }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
                <p
                  className="ht-mono text-[var(--text-tertiary)] truncate"
                  style={{ fontSize: '11px' }}
                >
                  {progress.done}/{progress.total}
                  {progress.currentFile ? ` — ${progress.currentFile}` : ''}
                </p>
              </>
            ) : (
              /* Drop target state */
              <>
                <div className="flex justify-center mb-4">
                  <HardDrive
                    size={36}
                    className="text-[var(--risograph-blue)]"
                    aria-hidden="true"
                  />
                </div>
                <p
                  className="font-display italic text-[var(--text-primary)] mb-2"
                  style={{ fontSize: '26px', letterSpacing: '-0.02em' }}
                >
                  {audioCount > 0
                    ? `+ ${audioCount} audio ${audioCount === 1 ? 'file' : 'files'}`
                    : 'Drop audio files'}
                </p>
                <p
                  className="text-[var(--text-secondary)]"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
                >
                  MP3 · FLAC · M4A · WAV · OGG
                  <br />
                  <span
                    className="text-[var(--text-tertiary)] ht-mono"
                    style={{ fontSize: '11px' }}
                  >
                    Stays on your device
                  </span>
                </p>
              </>
            )}
          </motion.div>

          {/* Dismiss button only when not ingesting */}
          {!progress && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute top-4 right-4 p-2 text-[var(--text-tertiary)] pointer-events-auto hover:text-[var(--text-primary)] transition-colors"
              style={{ background: 'var(--bg)', border: '1px solid var(--border-strong)' }}
              onClick={() => {
                setIsDragging(false);
                dragDepth.current = 0;
              }}
              aria-label="Dismiss drop zone"
            >
              <X size={14} aria-hidden="true" />
            </motion.button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
