import { Mic, Square } from 'lucide-react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { cn } from '../../utils/cn';
import { Tooltip } from '../shared/Tooltip';

export function RecordButton() {
  const { state, elapsedMs, maxMs, start, stop } = useAudioRecorder();

  if (state === 'unavailable') return null;

  const recording = state === 'recording';
  const saving = state === 'saving';
  const progressPct = Math.min(100, (elapsedMs / maxMs) * 100);
  const seconds = (elapsedMs / 1000).toFixed(1);

  const handleClick = (): void => {
    if (recording) {
      stop();
    } else if (state === 'idle') {
      void start();
    }
  };

  return (
    <Tooltip content={recording ? 'Stop recording' : 'Record 30s snippet'}>
      <button
        type="button"
        onClick={handleClick}
        disabled={saving}
        aria-label={recording ? 'Stop recording' : 'Record a 30 second snippet'}
        aria-pressed={recording}
        className={cn(
          'relative inline-flex items-center justify-center gap-1.5 px-2.5 h-8 rounded-full text-[11px] font-medium border transition-colors',
          recording
            ? 'border-[var(--ht-hot-coral)]/60 text-[var(--ht-hot-coral)] bg-[var(--ht-hot-coral)]/10'
            : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)]',
        )}
        style={
          recording
            ? {
                backgroundImage: `linear-gradient(to right, rgba(239,68,68,0.18) ${progressPct}%, transparent ${progressPct}%)`,
              }
            : undefined
        }
      >
        {recording ? (
          <>
            <span
              className="w-2 h-2 rounded-full animate-pulse-soft"
              style={{ background: 'var(--ht-hot-coral)' }}
              aria-hidden="true"
            />
            <Square size={11} fill="currentColor" aria-hidden="true" />
            <span className="font-mono tabular-nums">{seconds}s</span>
          </>
        ) : saving ? (
          <>
            <span className="font-mono">Saving…</span>
          </>
        ) : (
          <>
            <Mic size={12} aria-hidden="true" />
            <span className="hidden sm:inline">Rec</span>
          </>
        )}
      </button>
    </Tooltip>
  );
}
