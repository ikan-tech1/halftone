import type { Station } from './station';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type VisualizerMode =
  | 'particles'
  | 'waveform'
  | 'spectrum'
  | 'circular'
  | 'webgl-galaxy'
  | 'webgl-tunnel'
  | 'minimal'
  | 'off';

export interface SleepTimerState {
  endsAt: number | null;
  durationMinutes: number | null;
}

export interface PlayerErrorInfo {
  station: Station;
  message: string;
  triedAll: boolean;
}
