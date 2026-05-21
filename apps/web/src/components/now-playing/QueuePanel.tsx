/**
 * QueuePanel — compact upcoming-tracks list.
 *
 * HALFTONE_SPEC.md §4.6: "Compact list of upcoming tracks. Drag-reorder (if
 * dnd-kit is installed). Click → jump to track. Remove (X) on hover."
 *
 * We render the track queue from the playerStore. Drag-reorder uses dnd-kit
 * (already a dep). "Jump to track" calls `playTrack` directly with the rest
 * of the queue trimmed appropriately. Remove (X) appears on hover/focus and
 * is also keyboard reachable via Tab.
 */

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';
import { useCallback } from 'react';
import type { CatalogTrack } from '../../stores/playerStore';
import { formatTime } from './formatTime';

export interface QueuePanelProps {
  /** Currently-playing track (rendered at top, disabled for reorder). */
  currentTrack: CatalogTrack | null;
  /** Upcoming queue. */
  queue: CatalogTrack[];
  /** Set the queue (used by drag-reorder + remove). */
  setQueue: (queue: CatalogTrack[]) => void;
  /** Jump to a queue index — also trims the queue past that index. */
  onJump: (index: number) => void;
}

export function QueuePanel({ currentTrack, queue, setQueue, onJump }: QueuePanelProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const from = queue.findIndex((t) => t.id === active.id);
      const to = queue.findIndex((t) => t.id === over.id);
      if (from < 0 || to < 0) return;
      setQueue(arrayMove(queue, from, to));
    },
    [queue, setQueue],
  );

  const handleRemove = useCallback(
    (id: string) => {
      setQueue(queue.filter((t) => t.id !== id));
    },
    [queue, setQueue],
  );

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-baseline justify-between mb-4 flex-shrink-0">
        <h3
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 22,
            color: 'var(--ht-text)',
            fontWeight: 500,
          }}
        >
          Up next
        </h3>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--ht-caption)',
          }}
        >
          {queue.length} track{queue.length === 1 ? '' : 's'}
        </span>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto pr-2">
        {currentTrack && <NowRow track={currentTrack} />}
        {queue.length === 0 ? (
          <p
            className="py-6"
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: 14,
              color: 'var(--ht-text-muted)',
              lineHeight: 1.5,
            }}
          >
            The queue is empty. When you play a track from a list, the rest lands here.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={queue.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <ul className="space-y-1 mt-2">
                {queue.map((t, i) => (
                  <SortableTrackRow
                    key={t.id}
                    track={t}
                    onJump={() => onJump(i)}
                    onRemove={() => handleRemove(t.id)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}

function NowRow({ track }: { track: CatalogTrack }) {
  return (
    <div
      className="flex items-center gap-3 py-2 border-b mb-2"
      style={{ borderColor: 'var(--ht-rule)' }}
    >
      <span
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 9,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--ht-accent)',
          width: 60,
        }}
      >
        Now
      </span>
      <div className="min-w-0 flex-1">
        <p
          className="truncate"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 15,
            color: 'var(--ht-text)',
            lineHeight: 1.2,
          }}
        >
          {track.title}
        </p>
        <p
          className="truncate"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
            marginTop: 2,
          }}
        >
          {track.artist}
        </p>
      </div>
      <span
        className="tabular-nums"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          color: 'var(--ht-text-muted)',
        }}
      >
        {formatTime(track.durationMs)}
      </span>
    </div>
  );
}

interface SortableTrackRowProps {
  track: CatalogTrack;
  onJump: () => void;
  onRemove: () => void;
}

function SortableTrackRow({ track, onJump, onRemove }: SortableTrackRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: track.id,
  });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  return (
    <li ref={setNodeRef} style={style} className="group">
      <div
        className="flex items-center gap-2 py-2 px-1.5 transition-colors"
        style={{
          borderRadius: 4,
          background: isDragging ? 'var(--ht-surface-sunk)' : 'transparent',
        }}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${track.title}`}
          className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex-shrink-0"
          style={{
            color: 'var(--ht-text-muted)',
            cursor: 'grab',
            touchAction: 'none',
          }}
        >
          <GripVertical size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onJump}
          className="flex-1 min-w-0 text-left flex items-center gap-3"
        >
          <div className="min-w-0 flex-1">
            <p
              className="truncate"
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 15,
                color: 'var(--ht-text)',
                lineHeight: 1.2,
              }}
            >
              {track.title}
            </p>
            <p
              className="truncate"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
                marginTop: 2,
              }}
            >
              {track.artist}
            </p>
          </div>
          <span
            className="tabular-nums"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              color: 'var(--ht-text-muted)',
            }}
          >
            {formatTime(track.durationMs)}
          </span>
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${track.title} from queue`}
          className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex-shrink-0"
          style={{
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--ht-text-muted)',
          }}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
