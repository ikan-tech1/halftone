import { useMemo, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { formatDuration } from '../../utils/formatTime';

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface Cell {
  date: Date;
  key: string;
  seconds: number;
}

/** GitHub-style listening heatmap for the last ~12 weeks (≈3 months). */
export function ListeningHeatmap({ weeks = 13 }: { weeks?: number }) {
  const daily = useLibraryStore((s) => s.stats.dailyTotals);
  const [hover, setHover] = useState<Cell | null>(null);

  const { columns, max } = useMemo<{ columns: Cell[][]; max: number }>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    // Walk back so the rightmost column ends today, columns are full weeks (Sun-Sat).
    const dayOfWeek = today.getDay();
    start.setDate(today.getDate() - dayOfWeek - (weeks - 1) * 7);

    const cells: Cell[] = [];
    let max = 0;
    for (let i = 0; i < weeks * 7; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = dateKey(d);
      const seconds = daily[key] ?? 0;
      if (seconds > max) max = seconds;
      cells.push({ date: d, key, seconds });
    }

    const cols: Cell[][] = [];
    for (let c = 0; c < weeks; c += 1) {
      cols.push(cells.slice(c * 7, c * 7 + 7));
    }
    return { columns: cols, max };
  }, [daily, weeks]);

  const intensity = (seconds: number): number => {
    if (max === 0 || seconds === 0) return 0;
    const ratio = seconds / max;
    if (ratio < 0.15) return 1;
    if (ratio < 0.4) return 2;
    if (ratio < 0.7) return 3;
    return 4;
  };

  const colorFor = (level: number): string => {
    switch (level) {
      case 0:
        return 'rgba(255,255,255,0.05)';
      case 1:
        return 'rgba(168, 85, 247, 0.25)';
      case 2:
        return 'rgba(168, 85, 247, 0.5)';
      case 3:
        return 'rgba(168, 85, 247, 0.75)';
      case 4:
      default:
        return 'rgba(168, 85, 247, 1)';
    }
  };

  // Compute which columns mark a new month (for top labels).
  const monthMarkers: Array<{ col: number; label: string }> = [];
  columns.forEach((col, idx) => {
    const first = col[0];
    if (!first) return;
    if (first.date.getDate() <= 7) {
      monthMarkers.push({ col: idx, label: MONTH_LABELS[first.date.getMonth()] });
    }
  });

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="flex flex-col justify-between pt-4 pb-1 text-[9px] font-mono text-[var(--text-tertiary)]">
          {DAY_LABELS.map((d, i) => (
            <span key={i} className="h-3 leading-3">
              {d}
            </span>
          ))}
        </div>

        <div className="flex-1 min-w-0 overflow-x-auto">
          <div className="flex gap-[3px] mb-1 pl-0">
            {columns.map((_, idx) => {
              const marker = monthMarkers.find((m) => m.col === idx);
              return (
                <span
                  key={idx}
                  className="w-3 text-[9px] font-mono text-[var(--text-tertiary)] text-left"
                >
                  {marker?.label ?? ''}
                </span>
              );
            })}
          </div>

          <div className="flex gap-[3px]">
            {columns.map((col, ci) => (
              <div key={ci} className="flex flex-col gap-[3px]">
                {col.map((cell) => {
                  const level = intensity(cell.seconds);
                  const isFuture = cell.date.getTime() > Date.now();
                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onMouseEnter={() => setHover(cell)}
                      onMouseLeave={() => setHover((h) => (h?.key === cell.key ? null : h))}
                      onFocus={() => setHover(cell)}
                      onBlur={() => setHover((h) => (h?.key === cell.key ? null : h))}
                      aria-label={`${cell.key} — ${cell.seconds > 0 ? formatDuration(cell.seconds) : 'no listening'}`}
                      className="w-3 h-3 rounded-[3px] border border-transparent hover:border-[var(--text-secondary)] transition-colors"
                      style={{
                        background: isFuture ? 'transparent' : colorFor(level),
                        cursor: isFuture ? 'default' : 'pointer',
                      }}
                      disabled={isFuture}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 text-[9px] font-mono text-[var(--text-tertiary)]">
        <span aria-live="polite">
          {hover
            ? `${hover.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · ${hover.seconds > 0 ? formatDuration(hover.seconds) : 'no listening'}`
            : `${weeks} weeks`}
        </span>
        <span className="flex items-center gap-1">
          Less
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className="w-2.5 h-2.5 rounded-[3px]"
              style={{ background: colorFor(lvl) }}
              aria-hidden="true"
            />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
