// src/types/station.ts

export interface Station {
  id: string;
  name: string;
  urls: string[];
  genre: string;
  description: string;
  icon: string;
  color: string;
  source: 'somafm' | 'rp' | 'lainon' | 'other';
  bitrate: number;
  moods: string[];
  tags: string[];
}

export type Mood = 'chill' | 'focus' | 'sleep' | 'trippy' | 'energy';

export type VisualizerMode =
  | 'waveform'
  | 'spectrum'
  | 'circular'
  | 'particles'
  | 'webgl-galaxy'
  | 'webgl-tunnel'
  | 'minimal'
  | 'off';

export type ParticleQuality = 'low' | 'medium' | 'high';

/**
 * The four canvases declared in `@halftone/ui` tokens.css.
 * Per DESIGN_MANIFESTO §3:
 *   - newsprint   — warm cream daytime default
 *   - press-black — nighttime / cinematic
 *   - bruise      — late-night / after-midnight
 *   - adaptive    — derived from album art via Vibrant
 *
 * The legacy 'cosmic' | 'ocean' | 'forest' | 'sunset' theme set has been
 * deleted along with the dead [data-theme="…"] CSS blocks.
 */
export type ThemeName = 'newsprint' | 'press-black' | 'bruise' | 'adaptive';

export type FontSize = 'small' | 'medium' | 'large';

export type VisualizerColorSource = 'station' | 'rainbow' | 'custom';

export type DiscoverFilter =
  | { type: 'none' }
  | { type: 'genre'; id: string }
  | { type: 'mood'; id: string };

export interface NowPlayingMetadata {
  title: string | null;
  artist: string | null;
  fetchedAt: number;
}

export interface PlayerState {
  currentStation: Station | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  queue: Station[];
  history: HistoryEntry[];
  sleepTimer: number | null;
  sleepTimerRemaining: number | null;
  visualizerMode: VisualizerMode;
  crossfadeDuration: number;
  eqSettings: EQSettings;
  isBuffering: boolean;
  lastError: string | null;
  fallbackNotice: string | null;
  nowPlaying: NowPlayingMetadata | null;
  perStationVolume: Record<string, number>;
  preampDb: number;
  particleQuality: ParticleQuality;
  perStationVolumeEnabled: boolean;
  volumeNormalizationEnabled: boolean;
  playbackRate: number;
}

export interface HistoryEntry {
  stationId: string;
  stationName: string;
  timestamp: number;
  icon: string;
  color: string;
  duration?: number;
}

export type EQBand =
  | 'b32'
  | 'b64'
  | 'b125'
  | 'b250'
  | 'b500'
  | 'b1k'
  | 'b2k'
  | 'b4k'
  | 'b8k'
  | 'b16k';

export type EQSettings = Record<EQBand, number>;

export type PanelId =
  | 'queue'
  | 'saved'
  | 'history'
  | 'settings'
  | 'stats'
  | 'timeline'
  | 'ambient'
  | 'alarm'
  | 'recordings';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: string;
  message: string;
  description?: string;
  tone: ToastTone;
  createdAt: number;
}

export interface StationGroup {
  id: string;
  name: string;
  icon: string;
  color: string;
  stationIds: string[];
  collapsed: boolean;
  isDefault?: boolean;
}

export interface MiniPlayerPosition {
  x: number;
  y: number;
}

export interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  activeSection: 'discover' | 'stations' | 'library';
  viewMode: 'grid' | 'list';
  searchQuery: string;
  activeSourceFilter: string;
  activeMoodFilter: string | null;
  openPanels: PanelId[];
  theme: ThemeName;
  showHelp: boolean;
  showDetail: boolean;
  discoverFilter: DiscoverFilter;
  libraryTab:
    | 'favorites'
    | 'history'
    | 'saved'
    | 'playlists'
    | 'smart'
    | 'timeline'
    | 'recordings'
    | 'achievements';
  isOnline: boolean;
  miniMode: boolean;
  miniPosition: MiniPlayerPosition;
  animatedBackground: boolean;
  nowPlayingExpanded: boolean;
  fontSize: FontSize;
  visualizerColorSource: VisualizerColorSource;
  customVisualizerColor: string;
  audioReactivityIntensity: number;
}

export interface LibraryState {
  favorites: string[];
  playlists: Playlist[];
  savedSongs: SavedSong[];
  recentlyPlayed: HistoryEntry[];
  stats: PlayStats;
  recordings: Recording[];
}

export interface PlayStats {
  totalListenSeconds: number;
  stationsPlayed: Record<string, number>;
  daysListened: string[];
  lastListenDate: string | null;
  streak: number;
  /** Per-day listening totals in seconds, keyed by YYYY-MM-DD. */
  dailyTotals: Record<string, number>;
  /** Per-hour-of-day listening totals across all time, indexed 0-23. */
  hourlyTotals: number[];
  /** Number of distinct listening sessions completed. */
  sessionCount: number;
  /** Sum of completed session lengths in seconds (for average). */
  sessionSecondsSum: number;
}

export interface Recording {
  id: string;
  stationId: string;
  stationName: string;
  icon: string;
  color: string;
  recordedAt: number;
  durationSeconds: number;
  mimeType: string;
  byteSize: number;
}

export interface AmbientSettings {
  enabled: boolean;
  volumes: Record<AmbientSoundType, number>;
}

export type AmbientSoundType =
  | 'rain'
  | 'ocean'
  | 'white'
  | 'pink'
  | 'brown'
  | 'wind'
  | 'fire'
  | 'thunder'
  | 'forest'
  | 'crickets';

export interface Alarm {
  id: string;
  time: string; // HH:MM
  stationId: string | null;
  fadeInMinutes: number;
  enabled: boolean;
  daysOfWeek: number[]; // 0-6; empty = one-shot
  label?: string;
  snoozedUntil?: number;
  lastFiredOn?: string; // YYYY-MM-DD
}

export interface Playlist {
  id: string;
  name: string;
  stationIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SavedSong {
  id: string;
  stationName: string;
  genre: string;
  icon: string;
  color: string;
  savedAt: number;
}

export interface FilterState {
  source: string;
  mood: string | null;
  search: string;
}
