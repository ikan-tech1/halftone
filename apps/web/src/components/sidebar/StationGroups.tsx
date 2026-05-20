import type { Station } from '@halftone/state';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, FolderPlus, RefreshCw, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useGroupsStore } from '../../stores/groupsStore';
import { usePlayerStore } from '../../stores/playerStore';
import { cn } from '../../utils/cn';

export function StationGroups() {
  const initializeDefaults = useGroupsStore((s) => s.initializeDefaults);
  const groups = useGroupsStore((s) => s.groups);
  const toggleCollapsed = useGroupsStore((s) => s.toggleCollapsed);
  const createGroup = useGroupsStore((s) => s.createGroup);
  const deleteGroup = useGroupsStore((s) => s.deleteGroup);
  const removeStationFromGroup = useGroupsStore((s) => s.removeStationFromGroup);
  const moveStation = useGroupsStore((s) => s.moveStation);
  const reset = useGroupsStore((s) => s.reset);

  const setStation = usePlayerStore((s) => s.setStation);
  const currentStation = usePlayerStore((s) => s.currentStation);

  const [dragging, setDragging] = useState<{ stationId: string; fromGroup: string } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    initializeDefaults();
  }, [initializeDefaults]);

  const stationById = useMemo(() => new Map(STATIONS.map((s) => [s.id, s])), []);

  const handleDrop = (groupId: string): void => {
    if (!dragging) return;
    moveStation(dragging.stationId, dragging.fromGroup, groupId);
    setDragging(null);
    setDragOver(null);
  };

  const handleCreate = (): void => {
    const trimmed = newName.trim();
    if (!trimmed) {
      setCreating(false);
      return;
    }
    createGroup({ name: trimmed });
    setNewName('');
    setCreating(false);
  };

  return (
    <div className="px-3 pb-3">
      <div className="flex items-center justify-between px-2 pb-2">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          Folders
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => reset()}
            aria-label="Reset folders to defaults"
            className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-surface-hover)] transition-colors"
            title="Reset folders to defaults"
          >
            <RefreshCw size={11} />
          </button>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            aria-label="New folder"
            className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-surface-hover)] transition-colors"
            title="New folder"
          >
            <FolderPlus size={12} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2 overflow-hidden"
          >
            <div className="flex items-center gap-1 px-2 py-1.5 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-strong)]">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') {
                    setCreating(false);
                    setNewName('');
                  }
                }}
                placeholder="Folder name"
                autoFocus
                aria-label="New folder name"
                className="flex-1 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] min-w-0"
              />
              <button
                type="button"
                onClick={handleCreate}
                className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-purple)] hover:text-[var(--text-primary)]"
              >
                Save
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ul className="flex flex-col gap-1">
        {groups.map((group) => {
          const stations: Station[] = group.stationIds
            .map((id) => stationById.get(id))
            .filter((s): s is Station => Boolean(s));
          const isDragOver = dragOver === group.id;
          return (
            <li
              key={group.id}
              onDragOver={(e) => {
                if (!dragging) return;
                e.preventDefault();
                setDragOver(group.id);
              }}
              onDragLeave={() => setDragOver((v) => (v === group.id ? null : v))}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(group.id);
              }}
              className={cn(
                'rounded-[10px] border transition-colors',
                isDragOver
                  ? 'border-[var(--accent-purple)] bg-[var(--accent-purple)]/10'
                  : 'border-transparent',
              )}
            >
              <div className="flex items-center gap-1 px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => toggleCollapsed(group.id)}
                  aria-expanded={!group.collapsed}
                  aria-label={`Toggle ${group.name}`}
                  className="flex-1 flex items-center gap-2 text-left px-1.5 py-1.5 rounded-[8px] hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  <ChevronRight
                    size={11}
                    className={cn(
                      'shrink-0 transition-transform text-[var(--text-tertiary)]',
                      !group.collapsed && 'rotate-90',
                    )}
                  />
                  <span
                    className="relative w-5 h-5 rounded-[6px] flex items-center justify-center text-xs shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${group.color}55, ${group.color}22)`,
                      border: `1px solid ${group.color}44`,
                    }}
                    aria-hidden="true"
                  >
                    {group.icon}
                    {/* Colored accent dot at the corner */}
                    <span
                      className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full"
                      style={{
                        background: group.color,
                        boxShadow: `0 0 6px ${group.color}aa`,
                      }}
                    />
                  </span>
                  <span className="flex-1 min-w-0 truncate text-xs font-medium text-[var(--text-primary)]">
                    {group.name}
                  </span>
                  <span
                    className="font-mono text-[9px] px-1.5 py-0.5 rounded-full"
                    style={{
                      color: stations.length > 0 ? group.color : 'var(--text-tertiary)',
                      background: stations.length > 0 ? `${group.color}1a` : 'transparent',
                    }}
                  >
                    {stations.length}
                  </span>
                </button>
                {!group.isDefault && (
                  <button
                    type="button"
                    onClick={() => deleteGroup(group.id)}
                    aria-label={`Delete folder ${group.name}`}
                    className="p-1 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] rounded-full"
                  >
                    <Trash2 size={10} />
                  </button>
                )}
              </div>

              <AnimatePresence initial={false}>
                {!group.collapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    {stations.length === 0 ? (
                      <p className="px-8 py-2 text-[10px] text-[var(--text-tertiary)] italic">
                        Drag stations here…
                      </p>
                    ) : (
                      <ul className="px-2 pb-2 flex flex-col gap-0.5">
                        {stations.map((s) => {
                          const isCurrent = currentStation?.id === s.id;
                          return (
                            <li
                              key={s.id}
                              draggable
                              onDragStart={() =>
                                setDragging({ stationId: s.id, fromGroup: group.id })
                              }
                              onDragEnd={() => {
                                setDragging(null);
                                setDragOver(null);
                              }}
                              className="flex items-center gap-2 group"
                            >
                              <button
                                type="button"
                                onClick={() => setStation(s)}
                                className={cn(
                                  'flex-1 flex items-center gap-2 px-2 py-1.5 rounded-[8px] text-left transition-colors',
                                  isCurrent
                                    ? 'bg-[var(--bg-surface-hover)]'
                                    : 'hover:bg-[var(--bg-surface-hover)]',
                                )}
                              >
                                <span
                                  className="w-5 h-5 rounded-[6px] flex items-center justify-center text-[10px] shrink-0"
                                  style={{ background: `${s.color}33` }}
                                  aria-hidden="true"
                                >
                                  {s.icon}
                                </span>
                                <span
                                  className={cn(
                                    'truncate text-[11px]',
                                    isCurrent
                                      ? 'text-[var(--text-primary)] font-medium'
                                      : 'text-[var(--text-secondary)]',
                                  )}
                                >
                                  {s.name}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeStationFromGroup(group.id, s.id)}
                                aria-label={`Remove ${s.name} from ${group.name}`}
                                className="p-0.5 opacity-0 group-hover:opacity-100 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-opacity"
                              >
                                <X size={10} />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
