/**
 * SavedAdventures — horizontal scroll of previously planned trips.
 *
 * Spec §4.8 calls for "PREVIOUS ADVENTURES" mono caption above a row of
 * cards. Each card shows a 2x2 collage of the first 4 track covers, an
 * italic name, and a mono date stamp. Clicking a card loads the trip into
 * the preview panel.
 */

import { motion } from 'framer-motion';
import { Music, Trash2 } from 'lucide-react';
import type { AdventureRecord } from './storage';

interface SavedAdventuresProps {
  records: AdventureRecord[];
  activeId: string | null;
  onLoad: (record: AdventureRecord) => void;
  onDelete: (id: string) => void;
}

export function SavedAdventures({ records, activeId, onLoad, onDelete }: SavedAdventuresProps) {
  if (records.length === 0) return null;

  return (
    <section aria-label="Previous adventures" className="mt-12 md:mt-16 pb-16">
      <div className="flex items-baseline justify-between mb-4">
        <h2
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
            textTransform: 'uppercase',
          }}
        >
          Previous adventures -- {records.length} trip{records.length === 1 ? '' : 's'}
        </h2>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.08em',
            color: 'var(--ht-text-muted)',
            textTransform: 'uppercase',
            opacity: 0.7,
          }}
          aria-hidden="true"
        >
          Stored on this device
        </span>
      </div>

      <div
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 md:-mx-6 px-4 md:px-6"
        role="list"
      >
        {records.map((r, i) => (
          <SavedCard
            key={r.id}
            record={r}
            index={i}
            isActive={r.id === activeId}
            onLoad={() => onLoad(r)}
            onDelete={() => onDelete(r.id)}
          />
        ))}
      </div>
    </section>
  );
}

interface SavedCardProps {
  record: AdventureRecord;
  index: number;
  isActive: boolean;
  onLoad: () => void;
  onDelete: () => void;
}

function SavedCard({ record, index, isActive, onLoad, onDelete }: SavedCardProps) {
  const date = new Date(record.savedAt);
  const dateLabel = formatDate(date);
  const covers = record.tracks.slice(0, 4);

  return (
    <motion.div
      role="listitem"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.32, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="relative flex-shrink-0 snap-start"
      style={{ width: 240 }}
    >
      <button
        type="button"
        onClick={onLoad}
        className="w-full text-left transition-transform"
        style={{
          background: isActive ? 'var(--ht-surface-lift)' : 'transparent',
          border: `1px solid ${isActive ? 'var(--ht-ink)' : 'var(--ht-rule-strong)'}`,
        }}
        aria-label={`Load adventure ${record.name}`}
        aria-current={isActive ? 'true' : undefined}
      >
        <CoverCollage tracks={covers} />
        <div className="p-3">
          <p
            className="italic line-clamp-2"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontSize: '17px',
              lineHeight: 1.15,
              color: 'var(--ht-text)',
              letterSpacing: '-0.01em',
              minHeight: 38,
            }}
          >
            {record.name}
          </p>
          <p
            className="mt-2 flex items-center gap-2"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--ht-text-muted)',
              textTransform: 'uppercase',
            }}
          >
            <span>{record.tracks.length} stops</span>
            <span aria-hidden="true">--</span>
            <span>{dateLabel}</span>
          </p>
        </div>
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="absolute top-2 right-2 inline-flex items-center justify-center transition-opacity"
        style={{
          width: 28,
          height: 28,
          background: 'var(--ht-ink)',
          color: 'var(--ht-paper)',
          opacity: 0.85,
        }}
        aria-label={`Delete adventure ${record.name}`}
      >
        <Trash2 size={12} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

function CoverCollage({ tracks }: { tracks: AdventureRecord['tracks'] }) {
  // Always render a 2x2 grid; if fewer than 4 tracks pad with the available
  // covers (cycling) so the editorial rhythm holds.
  const cells: AdventureRecord['tracks'] = [];
  for (let i = 0; i < 4; i++) {
    const t = tracks[i % Math.max(1, tracks.length)];
    if (t) cells.push(t);
  }
  while (cells.length < 4) cells.push(cells[0] ?? tracks[0]);

  return (
    <div
      className="grid grid-cols-2 grid-rows-2 gap-px"
      style={{
        width: '100%',
        aspectRatio: '1 / 1',
        background: 'var(--ht-rule-strong)',
      }}
      aria-hidden="true"
    >
      {cells.map((t, i) => (
        <div
          key={`${t.id}-${i}`}
          className="relative overflow-hidden"
          style={{ background: t.accentColor ?? 'var(--ht-bruise)' }}
        >
          {t.artworkUrl ? (
            <img
              src={t.artworkUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Music size={18} style={{ color: 'var(--ht-paper)', opacity: 0.7 }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function formatDate(d: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
}
