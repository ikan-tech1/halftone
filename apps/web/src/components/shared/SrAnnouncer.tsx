import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';

export function SrAnnouncer() {
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    if (!station) return;
    if (isBuffering) setMessage(`Connecting to ${station.name}`);
    else if (isPlaying) setMessage(`Now playing ${station.name}, ${station.genre}`);
    else setMessage(`${station.name} paused`);
  }, [station, isPlaying, isBuffering]);

  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
}
