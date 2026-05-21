import { X } from 'lucide-react';
/**
 * Hover controls for the PiP visualizer window.
 *
 * Appears when the user moves their mouse into the window; auto-hides after 2s.
 * Design: ultra-minimal — a single close button and the track title.
 * No chrome, no color. The visualizer IS the UI here.
 */
import { useCallback } from 'react';
import type { PipPlayerState } from './PipApp';

interface Props {
  visible: boolean;
  playerState: PipPlayerState;
}

export function PipControls({ visible, playerState }: Props) {
  const handleClose = useCallback(async () => {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('close_pip_window');
    } catch {
      window.close();
    }
  }, []);

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col justify-between p-3 pointer-events-none transition-opacity duration-200"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden={!visible}
    >
      {/* Top row: close button */}
      <div className="flex justify-end pointer-events-auto">
        <button
          type="button"
          onClick={handleClose}
          className="w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close visualizer"
          style={
            { WebkitAppRegion: 'no-drag' } as React.CSSProperties & { WebkitAppRegion: string }
          }
        >
          <X size={14} strokeWidth={2} />
        </button>
      </div>

      {/* Bottom row: track info */}
      {playerState.title ? (
        <div className="pointer-events-none">
          <p
            className="text-xs font-medium text-white/70 truncate"
            style={{ fontFamily: 'PP Fraktion Mono, ui-monospace, monospace' }}
          >
            {playerState.title}
          </p>
          {playerState.artist ? (
            <p
              className="text-xs text-white/40 truncate mt-0.5"
              style={{ fontFamily: 'PP Fraktion Mono, ui-monospace, monospace' }}
            >
              {playerState.artist}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
