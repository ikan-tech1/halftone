/**
 * @halftone/ui/rn — React Native variants for Team 8.
 *
 * These components share prop shapes with their web counterparts but render
 * via react-native primitives. The package does NOT depend on react-native;
 * Team 8's Expo app provides it via bundler resolution.
 *
 * Components delivered: TrackRow, AlbumCard, MiniPlayer, NowPlayingShell,
 * BottomTabsLayout (+ BottomTab). Tokens mirror is exported as `rnTokens`.
 */

export { rnTokens, type RnTokens } from './tokens.ts';
export { TrackRow, type RNTrackRowProps } from './TrackRow.tsx';
export { AlbumCard, type RNAlbumCardProps } from './AlbumCard.tsx';
export { MiniPlayer, type RNMiniPlayerProps } from './MiniPlayer.tsx';
export { NowPlayingShell, type RNNowPlayingShellProps } from './NowPlayingShell.tsx';
export {
  BottomTabsLayout,
  type RNBottomTabsLayoutProps,
  BottomTab,
  type RNBottomTabProps,
} from './BottomTabsLayout.tsx';
export type { TrackSummary, AlbumSummary, ArtistSummary, PlaylistSummary } from '../types/index.ts';
