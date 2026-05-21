import { Play, Trash2 } from 'lucide-react';
import { STATIONS } from '../../data/stations';
import { usePlayerStore } from '../../stores/playerStore';
import { EmptyState } from '../shared/EmptyState';
import { RelativeTime } from '../shared/RelativeTime';
import { SidePanel } from '../shared/SidePanel';

export function HistoryPanel() {
  const history = usePlayerStore((s) => s.history);
  const setStation = usePlayerStore((s) => s.setStation);

  return (
    <SidePanel
      id="history"
      title="Recently played"
      subtitle={`${history.length} item${history.length === 1 ? '' : 's'}`}
    >
      {history.length === 0 ? (
        <EmptyState
          icon="⏱"
          title="No history yet"
          description="As you play, your history fills in here."
        />
      ) : (
        <ul className="px-3 py-3 flex flex-col gap-1" aria-label="Listening history">
          {history.map((entry, idx) => {
            const station = STATIONS.find((s) => s.id === entry.stationId);
            return (
              <li key={`${entry.stationId}-${entry.timestamp}-${idx}`}>
                <button
                  type="button"
                  disabled={!station}
                  onClick={() => station && setStation(station)}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-[var(--radius)] hover:bg-[var(--bg-surface-hover)] transition-colors disabled:opacity-40 text-left"
                  aria-label={`Replay ${entry.stationName}`}
                >
                  <span
                    className="w-9 h-9 rounded-[10px] flex items-center justify-center text-lg shrink-0"
                    style={{ background: `${entry.color}33` }}
                    aria-hidden="true"
                  >
                    {entry.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-sm text-[var(--text-primary)] truncate">
                      {entry.stationName}
                    </p>
                    <RelativeTime
                      timestamp={entry.timestamp}
                      className="text-[11px] text-[var(--text-tertiary)] font-mono"
                    />
                  </div>
                  {station ? (
                    <Play size={12} className="text-[var(--text-tertiary)]" aria-hidden="true" />
                  ) : (
                    <Trash2 size={12} className="text-[var(--text-tertiary)]" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </SidePanel>
  );
}
