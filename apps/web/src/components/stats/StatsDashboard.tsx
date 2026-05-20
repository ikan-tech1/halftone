import { BarChart3, Calendar, Clock, Flame, Headphones, PieChart, Radio } from 'lucide-react';
import { useMemo } from 'react';
import { GENRES } from '../../data/genres';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { formatDuration } from '../../utils/formatTime';
import { ListeningHeatmap } from './ListeningHeatmap';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dateKeyFor(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface DailyBar {
  label: string;
  key: string;
  seconds: number;
  isToday: boolean;
}

/** Full stats dashboard, rendered inside StatsPanel. */
export function StatsDashboard() {
  const stats = useLibraryStore((s) => s.stats);
  const setStation = usePlayerStore((s) => s.setStation);

  const topStations = useMemo(
    () =>
      Object.entries(stats.stationsPlayed)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([id, seconds]) => ({
          station: STATIONS.find((s) => s.id === id),
          seconds,
        }))
        .filter((x): x is { station: NonNullable<typeof x.station>; seconds: number } =>
          Boolean(x.station),
        ),
    [stats],
  );

  const weeklyBars = useMemo<DailyBar[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bars: DailyBar[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = dateKeyFor(d);
      bars.push({
        label: DAY_NAMES[d.getDay()],
        key,
        seconds: stats.dailyTotals[key] ?? 0,
        isToday: i === 0,
      });
    }
    return bars;
  }, [stats]);

  const maxWeekly = useMemo(() => Math.max(1, ...weeklyBars.map((b) => b.seconds)), [weeklyBars]);

  const totalStations = Object.keys(stats.stationsPlayed).length;

  const averageSession = useMemo(() => {
    if (stats.sessionCount === 0) return 0;
    return stats.sessionSecondsSum / stats.sessionCount;
  }, [stats]);

  const genreBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    Object.entries(stats.stationsPlayed).forEach(([id, seconds]) => {
      const station = STATIONS.find((s) => s.id === id);
      if (!station) return;
      GENRES.forEach((g) => {
        if (g.match(station)) totals.set(g.id, (totals.get(g.id) ?? 0) + seconds);
      });
    });
    const sum = Array.from(totals.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(totals.entries())
      .map(([id, secs]) => {
        const g = GENRES.find((x) => x.id === id);
        return g ? { id, label: g.label, color: g.color, secs, pct: (secs / sum) * 100 } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.secs - a.secs)
      .slice(0, 6);
  }, [stats]);

  const hourlyMax = useMemo(() => Math.max(1, ...stats.hourlyTotals), [stats.hourlyTotals]);

  // Compute SVG path for donut chart from genre breakdown.
  const donutSegments = useMemo(() => {
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const lengths = genreBreakdown.map((g) => (g.pct / 100) * circumference);
    // Cumulative offsets so each segment starts where the prior one ended.
    const offsets = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
    return genreBreakdown.map((g, i) => ({
      ...g,
      dasharray: `${lengths[i]} ${circumference - lengths[i]}`,
      dashoffset: -offsets[i],
    }));
  }, [genreBreakdown]);

  if (stats.totalListenSeconds === 0) {
    return (
      <div className="px-5 py-12 text-center flex flex-col items-center">
        <div
          className="w-14 h-14 rounded-2xl mb-4 flex items-center justify-center text-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
          aria-hidden="true"
        >
          📊
        </div>
        <p className="font-display text-base text-[var(--text-primary)] font-medium mb-1">
          No stats yet
        </p>
        <p className="text-xs text-[var(--text-secondary)] max-w-xs leading-relaxed">
          Once you start listening, your patterns will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 py-5 flex flex-col gap-7">
      <section aria-label="Overview" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <StatTile
          icon={<Headphones size={14} className="text-[var(--accent-purple)]" />}
          label="Total"
          value={formatDuration(stats.totalListenSeconds)}
        />
        <StatTile
          icon={<Flame size={14} className="text-[var(--accent-yellow)]" />}
          label="Streak"
          value={`${stats.streak}d`}
        />
        <StatTile
          icon={<Radio size={14} className="text-[var(--accent-cyan)]" />}
          label="Stations"
          value={`${totalStations}`}
        />
        <StatTile
          icon={<Clock size={14} className="text-[var(--accent-pink)]" />}
          label="Avg session"
          value={averageSession > 0 ? formatDuration(averageSession) : '—'}
        />
      </section>

      {/* Weekly chart */}
      <section aria-label="Last 7 days">
        <SectionHeader icon={<BarChart3 size={11} />} title="Last 7 days" />
        <div className="flex items-end gap-2 h-32 px-1">
          {weeklyBars.map((bar) => {
            const heightPct = Math.round((bar.seconds / maxWeekly) * 100);
            return (
              <div key={bar.key} className="flex-1 flex flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-md transition-all flex items-end"
                  style={{ height: '100%' }}
                  title={`${bar.label} — ${formatDuration(bar.seconds)}`}
                >
                  <div
                    className="w-full rounded-md"
                    style={{
                      height: `${Math.max(2, heightPct)}%`,
                      background: bar.isToday
                        ? 'linear-gradient(180deg, var(--accent-purple), var(--accent-indigo))'
                        : 'linear-gradient(180deg, rgba(168,85,247,0.55), rgba(99,102,241,0.35))',
                    }}
                    aria-hidden="true"
                  />
                </div>
                <span
                  className={
                    bar.isToday
                      ? 'text-[10px] font-mono text-[var(--text-primary)] tabular-nums'
                      : 'text-[10px] font-mono text-[var(--text-tertiary)] tabular-nums'
                  }
                >
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Heatmap */}
      <section aria-label="Listening heatmap">
        <SectionHeader icon={<Calendar size={11} />} title="Last 3 months" />
        <ListeningHeatmap />
      </section>

      {/* Hourly distribution */}
      <section aria-label="Hourly distribution">
        <SectionHeader icon={<Clock size={11} />} title="When you listen" />
        <div className="flex items-end gap-px h-20">
          {stats.hourlyTotals.map((seconds, hour) => {
            const heightPct = Math.round((seconds / hourlyMax) * 100);
            return (
              <div
                key={hour}
                className="flex-1 h-full flex items-end"
                title={`${hour}:00 — ${formatDuration(seconds)}`}
              >
                <div
                  className="w-full rounded-sm"
                  style={{
                    height: `${Math.max(2, heightPct)}%`,
                    background:
                      seconds === 0
                        ? 'rgba(255,255,255,0.04)'
                        : `linear-gradient(180deg, rgba(168,85,247,0.85), rgba(6,182,212,0.5))`,
                  }}
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[9px] font-mono text-[var(--text-tertiary)] mt-1">
          <span>12a</span>
          <span>6a</span>
          <span>12p</span>
          <span>6p</span>
          <span>11p</span>
        </div>
      </section>

      {/* Top stations */}
      {topStations.length > 0 && (
        <section aria-label="Top stations">
          <SectionHeader icon={<Radio size={11} />} title="Top stations" />
          <ul className="flex flex-col gap-2">
            {topStations.map(({ station, seconds }, idx) => {
              const maxBar = topStations[0]?.seconds ?? 1;
              return (
                <li key={station.id}>
                  <button
                    type="button"
                    onClick={() => setStation(station)}
                    className="w-full flex items-center gap-2.5 px-1 py-1 rounded-md hover:bg-[var(--bg-surface-hover)] transition-colors text-left"
                    aria-label={`Play ${station.name}`}
                  >
                    <span className="font-mono text-[10px] text-[var(--text-tertiary)] w-3">
                      {idx + 1}
                    </span>
                    <span
                      className="w-8 h-8 rounded-[10px] flex items-center justify-center text-base shrink-0"
                      style={{ background: `${station.color}33` }}
                      aria-hidden="true"
                    >
                      {station.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[var(--text-primary)] truncate">{station.name}</span>
                        <span className="font-mono text-[var(--text-tertiary)] ml-2 tabular-nums">
                          {formatDuration(seconds)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden bg-[var(--bg-surface)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(8, (seconds / maxBar) * 100)}%`,
                            background: `linear-gradient(90deg, ${station.color}, ${station.color}88)`,
                          }}
                        />
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Genre donut */}
      {donutSegments.length > 0 && (
        <section aria-label="Genre breakdown">
          <SectionHeader icon={<PieChart size={11} />} title="Genre mix" />
          <div className="flex items-center gap-5">
            <svg width="120" height="120" viewBox="0 0 100 100" className="-rotate-90 shrink-0">
              <circle
                cx={50}
                cy={50}
                r={38}
                fill="transparent"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth={12}
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.id}
                  cx={50}
                  cy={50}
                  r={38}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={12}
                  strokeDasharray={seg.dasharray}
                  strokeDashoffset={seg.dashoffset}
                />
              ))}
            </svg>
            <ul className="flex-1 flex flex-col gap-1.5 min-w-0">
              {donutSegments.map((g) => (
                <li key={g.id} className="flex items-center gap-2 text-[11px]">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ background: g.color }}
                    aria-hidden="true"
                  />
                  <span className="text-[var(--text-secondary)] flex-1 truncate">{g.label}</span>
                  <span className="font-mono text-[var(--text-tertiary)] tabular-nums">
                    {g.pct.toFixed(0)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

function StatTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
          {label}
        </span>
      </div>
      <p className="font-display text-lg font-semibold text-[var(--text-primary)] tabular-nums">
        {value}
      </p>
    </div>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h3 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
      {icon}
      {title}
    </h3>
  );
}
