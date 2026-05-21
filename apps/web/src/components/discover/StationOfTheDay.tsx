import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { STATIONS } from '../../data/stations';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { generateStationArtURL } from '../../utils/generateStationArt';

function dayOfYear(): number {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const diff = Date.now() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getStationOfTheDay() {
  const idx = dayOfYear() % STATIONS.length;
  return STATIONS[idx];
}

export function StationOfTheDay() {
  const station = getStationOfTheDay();
  const setStation = usePlayerStore((s) => s.setStation);
  const setShowDetail = useUIStore((s) => s.setShowDetail);
  const [scrollOffset, setScrollOffset] = useState<number>(0);

  const handlePlay = (): void => {
    setStation(station);
    setShowDetail(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dy = (e.clientY - rect.top - rect.height / 2) / rect.height;
    setScrollOffset(dy * 10);
  };

  const artworkUrl = generateStationArtURL(station);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] mb-8 group min-h-[300px]"
      aria-label="Station of the day"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setScrollOffset(0)}
    >
      {/* Full-bleed artwork backdrop with parallax. */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-[1.08]"
        style={{
          backgroundImage: `url("${artworkUrl}")`,
          transform: `scale(1.08) translateY(${scrollOffset}px)`,
          filter: 'saturate(120%)',
        }}
        aria-hidden="true"
      />
      {/* Gradient overlay from bottom (transparent to bg-primary). */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.55) 60%, var(--bg-primary) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${station.color}25 0%, transparent 50%)`,
        }}
        aria-hidden="true"
      />
      {/* Soft colored bloom in the corner. */}
      <div
        className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full blur-[120px] opacity-55 mix-blend-screen pointer-events-none"
        style={{ background: station.color }}
        aria-hidden="true"
      />

      <div className="relative h-full p-6 sm:p-8 flex flex-col justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={12} className="text-[var(--ht-ochre)]" aria-hidden="true" />
          <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-white/75">
            Station of the day
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2
              className="font-display font-extrabold text-white leading-none mb-2 drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)]"
              style={{ fontSize: '36px', letterSpacing: '-0.02em' }}
            >
              {station.name}
            </h2>
            <p className="text-sm text-white/85 mb-1">{station.genre}</p>
            <p className="text-xs text-white/70 max-w-xl line-clamp-2">{station.description}</p>
          </div>

          {/* Floating 72px play button with pulse animation */}
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play ${station.name}`}
            className="relative shrink-0 flex items-center justify-center rounded-full text-white transition-transform hover:scale-110 active:scale-95 animate-pulse-soft"
            style={{
              width: 72,
              height: 72,
              background: `linear-gradient(135deg, ${station.color}, ${station.color}cc)`,
              boxShadow: `var(--shadow-xl), 0 0 0 4px ${station.color}33, 0 0 36px ${station.color}aa`,
            }}
          >
            <Play size={28} fill="currentColor" className="ml-1" />
            <span
              className="absolute inset-0 rounded-full pointer-events-none animate-ping"
              style={{
                background: `${station.color}22`,
                animationDuration: '2.5s',
              }}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
