import { usePrefersReducedMotion } from '@halftone/util';
import { motion } from 'framer-motion';
import { GripVertical, ListPlus, Play, Trash2 } from 'lucide-react';
import { usePlayerStore } from '../../stores/playerStore';
import { EmptyState } from '../shared/EmptyState';
import { SidePanel } from '../shared/SidePanel';
import { Tooltip } from '../shared/Tooltip';

export function QueuePanel() {
  const queue = usePlayerStore((s) => s.queue);
  const playFromQueue = usePlayerStore((s) => s.playFromQueue);
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
  const reorderQueue = usePlayerStore((s) => s.reorderQueue);
  const clearQueue = usePlayerStore((s) => s.clearQueue);
  const prefersReduced = usePrefersReducedMotion();

  return (
    <SidePanel
      id="queue"
      title="Queue"
      subtitle={
        queue.length === 0
          ? 'Up next'
          : `${queue.length} station${queue.length === 1 ? '' : 's'} queued`
      }
    >
      {queue.length === 0 ? (
        <EmptyState
          icon="🎶"
          title="Queue is empty"
          description="Add stations from the discovery view or station detail to line them up."
        />
      ) : (
        <>
          <div className="px-5 py-3 flex justify-end border-b border-[var(--border-strong)]">
            <button
              type="button"
              onClick={clearQueue}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--ht-hot-coral)] transition-colors"
              aria-label="Clear queue"
            >
              <Trash2 size={11} />
              Clear all
            </button>
          </div>
          <ol className="px-3 py-3 flex flex-col gap-1" aria-label="Queue items">
            {queue.map((station, idx) => (
              <motion.li
                key={`${station.id}-${idx}`}
                layout
                initial={prefersReduced ? false : { opacity: 0, x: 20 }}
                animate={prefersReduced ? { opacity: 1, x: 0 } : { opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 20 }}
                transition={prefersReduced ? { duration: 0 } : { duration: 0.2 }}
                draggable
                onDragStart={(e) => {
                  const native = e as unknown as DragEvent;
                  native.dataTransfer?.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const native = e as unknown as DragEvent;
                  const from = Number(native.dataTransfer?.getData('text/plain'));
                  if (!Number.isNaN(from) && from !== idx) reorderQueue(from, idx);
                }}
                className="group flex items-center gap-2 px-2 py-2 rounded-[var(--radius)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <GripVertical
                  size={12}
                  className="text-[var(--text-tertiary)] cursor-grab"
                  aria-hidden="true"
                />
                <span
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center text-lg shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${station.color}33, ${station.color}11)`,
                  }}
                  aria-hidden="true"
                >
                  {station.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm text-[var(--text-primary)] truncate">
                    {station.name}
                  </p>
                  <p className="text-[11px] text-[var(--text-tertiary)] truncate">
                    {station.genre}
                  </p>
                </div>
                <Tooltip content="Play next">
                  <button
                    type="button"
                    onClick={() => playFromQueue(idx)}
                    aria-label={`Play ${station.name} next`}
                    className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                  >
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                  </button>
                </Tooltip>
                <Tooltip content="Remove from queue">
                  <button
                    type="button"
                    onClick={() => removeFromQueue(idx)}
                    aria-label={`Remove ${station.name} from queue`}
                    className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--ht-hot-coral)] transition-colors"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                  </button>
                </Tooltip>
              </motion.li>
            ))}
          </ol>

          <p className="px-5 py-3 text-[10px] text-[var(--text-tertiary)] flex items-center gap-1.5">
            <ListPlus size={10} />
            Drag the handle to reorder.
          </p>
        </>
      )}
    </SidePanel>
  );
}
