import { Download, Pause, Play, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { useUIStore } from '../../stores/uiStore';
import { formatDuration, formatRelativeTime } from '../../utils/formatTime';
import { getRecordingBlob } from '../../utils/recordingsDb';
import { EmptyState } from '../shared/EmptyState';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileExtension(mimeType: string): string {
  if (mimeType.includes('webm')) return 'webm';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('mp4')) return 'm4a';
  return 'audio';
}

export function RecordingsList() {
  const recordings = useLibraryStore((s) => s.recordings);
  const removeRecording = useLibraryStore((s) => s.removeRecording);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load blobs lazily and create object URLs for each recording.
  useEffect(() => {
    let cancelled = false;
    const created: Array<{ id: string; url: string }> = [];
    Promise.all(
      recordings
        .filter((r) => !urls[r.id])
        .map(async (r) => {
          const blob = await getRecordingBlob(r.id);
          if (!blob || cancelled) return null;
          return { id: r.id, url: URL.createObjectURL(blob) };
        }),
    ).then((results) => {
      if (cancelled) return;
      results.forEach((r) => {
        if (r) created.push(r);
      });
      if (created.length > 0) {
        setUrls((prev) => {
          const next = { ...prev };
          created.forEach(({ id, url }) => {
            next[id] = url;
          });
          return next;
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [recordings, urls]);

  // Revoke object URLs when their recordings are removed.
  useEffect(() => {
    const liveIds = new Set(recordings.map((r) => r.id));
    setUrls((prev) => {
      let changed = false;
      const next: Record<string, string> = {};
      Object.entries(prev).forEach(([id, url]) => {
        if (liveIds.has(id)) next[id] = url;
        else {
          URL.revokeObjectURL(url);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [recordings]);

  const sorted = useMemo(
    () => recordings.slice().sort((a, b) => b.recordedAt - a.recordedAt),
    [recordings],
  );

  const handlePlay = (id: string): void => {
    const url = urls[id];
    if (!url) return;
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = url;
    audioRef.current.onended = () => setPlayingId(null);
    audioRef.current
      .play()
      .then(() => setPlayingId(id))
      .catch(() => {
        useUIStore.getState().pushToast({
          message: 'Playback failed',
          description: 'The recording could not be played in this browser.',
          tone: 'error',
        });
      });
  };

  const handleDownload = (id: string, filename: string): void => {
    const url = urls[id];
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  if (sorted.length === 0) {
    return (
      <EmptyState
        icon="🎙️"
        title="No recordings yet"
        description="Tap Rec in the player bar to capture a 30 second snippet of whatever's playing."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-1.5" aria-label="Recordings">
      {sorted.map((r) => {
        const url = urls[r.id];
        const isPlaying = playingId === r.id;
        const ext = fileExtension(r.mimeType);
        const filename = `${r.stationName.replace(/[^A-Za-z0-9_-]+/g, '_')}-${new Date(r.recordedAt).toISOString().split('T')[0]}.${ext}`;
        return (
          <li
            key={r.id}
            className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-surface)]"
          >
            <button
              type="button"
              onClick={() => handlePlay(r.id)}
              disabled={!url}
              aria-label={isPlaying ? 'Pause recording' : 'Play recording'}
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white transition-transform hover:scale-105 disabled:opacity-40"
              style={{ background: r.color }}
            >
              {isPlaying ? (
                <Pause size={14} fill="currentColor" />
              ) : (
                <Play size={14} fill="currentColor" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm text-[var(--text-primary)] truncate flex items-center gap-1.5">
                <span aria-hidden="true">{r.icon}</span>
                {r.stationName}
              </p>
              <p className="text-[11px] text-[var(--text-tertiary)] font-mono">
                {formatDuration(r.durationSeconds)} · {formatBytes(r.byteSize)} ·{' '}
                {formatRelativeTime(r.recordedAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(r.id, filename)}
              disabled={!url}
              aria-label={`Download recording from ${r.stationName}`}
              className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-40"
            >
              <Download size={13} />
            </button>
            <button
              type="button"
              onClick={() => removeRecording(r.id)}
              aria-label={`Delete recording from ${r.stationName}`}
              className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--ht-hot-coral)] transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
