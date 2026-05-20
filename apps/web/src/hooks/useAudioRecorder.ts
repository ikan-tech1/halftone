import type { Recording } from '@halftone/state';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { putRecordingBlob } from '../utils/recordingsDb';

const MAX_MS = 30_000;

type RecorderState = 'idle' | 'recording' | 'saving' | 'unavailable';

interface UseAudioRecorder {
  state: RecorderState;
  elapsedMs: number;
  maxMs: number;
  start: () => Promise<void>;
  stop: () => void;
}

function pickMimeType(): string {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  if (typeof MediaRecorder === 'undefined') return '';
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return '';
}

/**
 * Records the live audio currently routed through the player's Web Audio graph.
 * Taps the gain node so the recording captures the EQ'd / gain-adjusted signal.
 */
export function useAudioRecorder(): UseAudioRecorder {
  const [state, setState] = useState<RecorderState>(() =>
    typeof MediaRecorder === 'undefined' ? 'unavailable' : 'idle',
  );
  const [elapsedMs, setElapsedMs] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const destRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const startedAtRef = useRef<number>(0);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);
  const stopTimeoutRef = useRef<number | null>(null);

  const cleanup = useCallback((): void => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (stopTimeoutRef.current !== null) {
      window.clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    const dest = destRef.current;
    const player = usePlayerStore.getState();
    if (dest && player.gainNode) {
      try {
        player.gainNode.disconnect(dest);
      } catch (err) {
        console.warn('[useAudioRecorder] gainNode was not connected to dest', err);
      }
    }
    destRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
  }, []);

  const stop = useCallback((): void => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch (err) {
        console.warn('[useAudioRecorder] Failed to stop recorder', err);
      }
    }
  }, []);

  const start = useCallback(async (): Promise<void> => {
    if (state === 'recording' || state === 'saving') return;
    const player = usePlayerStore.getState();
    if (!player.currentStation) {
      useUIStore.getState().pushToast({
        message: 'Nothing to record',
        description: 'Start playing a station first.',
        tone: 'warning',
      });
      return;
    }
    // Make sure the audio graph is wired up.
    player.initAudioContext();
    const { audioContext, gainNode, currentStation } = usePlayerStore.getState();
    if (!audioContext || !gainNode) {
      useUIStore.getState().pushToast({
        message: 'Recording unavailable',
        description: 'The audio stream is cross-origin; recording is blocked by the browser.',
        tone: 'warning',
      });
      return;
    }
    const mimeType = pickMimeType();
    if (!mimeType) {
      useUIStore.getState().pushToast({
        message: 'Recording unsupported',
        description: 'Your browser does not expose a MediaRecorder audio format.',
        tone: 'warning',
      });
      setState('unavailable');
      return;
    }

    if (!currentStation) return;
    const station = currentStation;

    try {
      const dest = audioContext.createMediaStreamDestination();
      gainNode.connect(dest);
      const recorder = new MediaRecorder(dest.stream, { mimeType });
      chunksRef.current = [];
      destRef.current = dest;
      recorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setElapsedMs(0);

      recorder.ondataavailable = (evt) => {
        if (evt.data && evt.data.size > 0) chunksRef.current.push(evt.data);
      };

      recorder.onstop = () => {
        const elapsed = Date.now() - startedAtRef.current;
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setState('saving');
        const id = crypto.randomUUID();
        putRecordingBlob(id, blob)
          .then(() => {
            const recording: Recording = {
              id,
              stationId: station.id,
              stationName: station.name,
              icon: station.icon,
              color: station.color,
              recordedAt: Date.now(),
              durationSeconds: elapsed / 1000,
              mimeType,
              byteSize: blob.size,
            };
            useLibraryStore.getState().addRecording(recording);
            useUIStore.getState().pushToast({
              message: 'Recording saved',
              description: `${(elapsed / 1000).toFixed(1)}s · Library › Recordings`,
              tone: 'success',
            });
          })
          .catch((err: unknown) => {
            const message = err instanceof Error ? err.message : 'Storage error';
            useUIStore.getState().pushToast({
              message: 'Could not save recording',
              description: message,
              tone: 'error',
            });
          })
          .finally(() => {
            cleanup();
            setState('idle');
            setElapsedMs(0);
          });
      };

      recorder.start(250); // emit chunks every 250ms
      setState('recording');

      intervalRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startedAtRef.current;
        setElapsedMs(elapsed);
      }, 100);

      stopTimeoutRef.current = window.setTimeout(() => {
        stop();
      }, MAX_MS);
    } catch (err) {
      cleanup();
      setState('idle');
      const message = err instanceof Error ? err.message : 'Unknown error';
      useUIStore.getState().pushToast({
        message: 'Recording failed',
        description: message,
        tone: 'error',
      });
    }
  }, [state, cleanup, stop]);

  useEffect(() => () => cleanup(), [cleanup]);

  return { state, elapsedMs, maxMs: MAX_MS, start, stop };
}
