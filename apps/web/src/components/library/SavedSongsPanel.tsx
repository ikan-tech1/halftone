import { Bookmark, Download, Trash2 } from 'lucide-react';
import { useLibraryStore } from '../../stores/libraryStore';
import { formatRelativeTime } from '../../utils/formatTime';
import { EmptyState } from '../shared/EmptyState';
import { SidePanel } from '../shared/SidePanel';

export function SavedSongsPanel() {
  const savedSongs = useLibraryStore((s) => s.savedSongs);
  const removeSavedSong = useLibraryStore((s) => s.removeSavedSong);
  const clearSavedSongs = useLibraryStore((s) => s.clearSavedSongs);
  const exportSavedSongs = useLibraryStore((s) => s.exportSavedSongs);

  const handleExport = (): void => {
    const text = exportSavedSongs();
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saved-songs-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SidePanel
      id="saved"
      title="Saved moments"
      subtitle={`${savedSongs.length} item${savedSongs.length === 1 ? '' : 's'}`}
    >
      {savedSongs.length === 0 ? (
        <EmptyState
          icon="🔖"
          title="Nothing saved yet"
          description="Press S while a station is playing to bookmark a moment in time."
        />
      ) : (
        <>
          <div className="px-5 py-3 flex justify-between gap-2 border-b border-[var(--border-strong)]">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Export saved songs"
            >
              <Download size={11} />
              Export
            </button>
            <button
              type="button"
              onClick={clearSavedSongs}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--ht-hot-coral)]"
              aria-label="Clear saved songs"
            >
              <Trash2 size={11} />
              Clear
            </button>
          </div>
          <ul className="px-3 py-3 flex flex-col gap-1" aria-label="Saved songs">
            {savedSongs.map((song) => (
              <li
                key={song.id}
                className="flex items-center gap-2 px-2 py-2 rounded-[var(--radius)] hover:bg-[var(--bg-surface-hover)]"
              >
                <span
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center text-lg shrink-0"
                  style={{ background: `${song.color}33` }}
                  aria-hidden="true"
                >
                  <Bookmark size={14} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm text-[var(--text-primary)] truncate">
                    {song.stationName}
                  </p>
                  <p className="text-[10px] text-[var(--text-tertiary)] font-mono">
                    {formatRelativeTime(song.savedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSavedSong(song.id)}
                  aria-label={`Remove ${song.stationName} from saved`}
                  className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--ht-hot-coral)]"
                >
                  <Trash2 size={11} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </SidePanel>
  );
}
