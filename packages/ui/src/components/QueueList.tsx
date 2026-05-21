/**
 * `QueueList` — the up-next list inside the Now Playing sheet.
 *
 * Simple vertical stack of `TrackRow`s with no index and no album column;
 * the current track is shown at the top with a mono "NOW" caption.
 */

import type { TrackSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';
import { TrackRow } from './TrackRow.tsx';

export interface QueueListProps {
  /** Current track. */
  current?: TrackSummary;
  /** Upcoming tracks. */
  upcoming: TrackSummary[];
  /** Recently played. */
  history?: TrackSummary[];
  className?: string;
  onSelect?: (track: TrackSummary, position: 'history' | 'now' | 'next') => void;
}

export function QueueList({
  current,
  upcoming,
  history = [],
  className,
  onSelect,
}: QueueListProps) {
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {history.length > 0 && (
        <section>
          <h4 className="font-mono text-micro uppercase tracking-loose text-text-muted mb-2">
            Recently played
          </h4>
          <div className="flex flex-col gap-1">
            {history.map((t) => (
              <TrackRow
                key={t.id}
                track={t}
                showIndex={false}
                showAlbum={false}
                onPlay={() => onSelect?.(t, 'history')}
              />
            ))}
          </div>
        </section>
      )}

      {current && (
        <section>
          <h4 className="font-mono text-micro uppercase tracking-loose text-caption mb-2">Now</h4>
          <TrackRow
            track={current}
            showIndex={false}
            showAlbum={false}
            active
            playing
            onPlay={() => onSelect?.(current, 'now')}
          />
        </section>
      )}

      <section>
        <h4 className="font-mono text-micro uppercase tracking-loose text-text-muted mb-2">
          Up next
        </h4>
        <div className="flex flex-col gap-1">
          {upcoming.map((t) => (
            <TrackRow
              key={t.id}
              track={t}
              showIndex={false}
              showAlbum={false}
              onPlay={() => onSelect?.(t, 'next')}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
