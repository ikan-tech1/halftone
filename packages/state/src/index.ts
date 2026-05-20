/**
 * @halftone/state — Zustand stores and shared types.
 *
 * Consumed by: apps/web, apps/desktop, packages/util, (future) apps/mobile.
 */

// Stores
export { usePlayerStore, EQ_BANDS, EQ_FREQUENCIES, DEFAULT_EQ } from './playerStore';
export { useLibraryStore } from './libraryStore';
export { useUIStore } from './uiStore';
export {
  useAchievementsStore,
  ACHIEVEMENTS,
} from './achievementsStore';
export type { AchievementId, AchievementDef } from './achievementsStore';
export { useAlarmStore } from './alarmStore';
export {
  useAmbientStore,
  AMBIENT_TYPES,
  BUILTIN_PRESETS,
} from './ambientStore';
export { useGroupsStore } from './groupsStore';
export { useRatingsStore } from './ratingsStore';

// Track (new canonical schema)
export type { Track, RadioStation, TrackSource, ProviderId } from './types/track';

// Station / player types (legacy shape — still used by apps/web during migration)
export type {
  Station,
  PlayerState,
  HistoryEntry,
  VisualizerMode,
  EQSettings,
  EQBand,
  NowPlayingMetadata,
  ParticleQuality,
  ThemeName,
  FontSize,
  Mood,
  Toast,
  ToastTone,
  PanelId,
  UIState,
  LibraryState,
  PlayStats,
  Recording,
  SavedSong,
  Playlist,
  Alarm,
  AmbientSettings,
  AmbientSoundType,
  StationGroup,
  FilterState,
  DiscoverFilter,
  MiniPlayerPosition,
  VisualizerColorSource,
} from './types/station';
