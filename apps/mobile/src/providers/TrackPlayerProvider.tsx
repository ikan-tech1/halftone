/**
 * TrackPlayerProvider — sets up react-native-track-player and wires it to
 * the @halftone/state playerStore.
 *
 * ARCHITECTURE.md §2.5: "RNTP handles all three platforms' lock-screen
 * integrations natively."
 *
 * Background audio task registration uses expo-task-manager. The RNTP
 * PlaybackService runs in the background process and handles:
 * - Lock-screen / notification controls
 * - CarPlay / Android Auto (stubs Phase 1, full impl Phase 2)
 * - Live Activity updates (via our Swift native module)
 */
import React, { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { Platform } from 'react-native';
import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  Event,
  useTrackPlayerEvents,
  State,
  IOSCategory,
  IOSCategoryMode,
  IOSCategoryOptions,
  AndroidAudioContentType,
  type Track as RNTPTrack,
} from 'react-native-track-player';
import { usePlayerStore } from '../hooks/usePlayerStore';
import { LiveActivityBridge } from '../native/LiveActivityBridge';

interface TrackPlayerContextValue {
  isReady: boolean;
}

const TrackPlayerContext = createContext<TrackPlayerContextValue>({ isReady: false });

export function TrackPlayerProvider({ children }: { children: ReactNode }) {
  const isReady = useRef(false);
  const { currentTrack, isPlaying, setBuffering } = usePlayerStore();

  useEffect(() => {
    let mounted = true;

    async function setup() {
      try {
        await TrackPlayer.setupPlayer({
          // Audio session config
          maxCacheSize: 1024 * 5, // 5MB cache for streaming
          // iOS audio session — use enum values from RNTP
          iosCategory: IOSCategory.Playback,
          iosCategoryMode: IOSCategoryMode.Default,
          iosCategoryOptions: [
            IOSCategoryOptions.AllowBluetooth,
            IOSCategoryOptions.AllowBluetoothA2DP,
          ],
          androidAudioContentType: AndroidAudioContentType.Music,
        });

        await TrackPlayer.updateOptions({
          // Android background behavior — keep playing after app killed
          android: {
            appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
          },
          // Lock-screen / notification capabilities
          capabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.Stop,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.SeekTo,
          ],
          compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
          // Notification icon (Android)
          notificationCapabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.Stop,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
          ],
          // Progress update frequency (ms)
          progressUpdateEventInterval: 500,
        });

        if (mounted) {
          isReady.current = true;
        }
      } catch (err) {
        // RNTP already set up (hot reload)
        if ((err as Error).message?.includes('already been initialized')) {
          if (mounted) isReady.current = true;
        } else {
          console.error('[TrackPlayer] setup failed:', err);
        }
      }
    }

    void setup();
    return () => {
      mounted = false;
    };
  }, []);

  // Sync Zustand store → RNTP when currentTrack changes
  useEffect(() => {
    if (!isReady.current || !currentTrack) return;

    const rntpTrack: RNTPTrack = {
      id: currentTrack.id,
      url: currentTrack.sources[0]?.uri ?? '',
      title: currentTrack.title,
      artist: currentTrack.artist,
      album: currentTrack.album,
      artwork: currentTrack.artworkUrl,
      duration: currentTrack.durationMs / 1000,
    };

    async function load() {
      try {
        const queue = await TrackPlayer.getQueue();
        if (queue.length === 0) {
          await TrackPlayer.add(rntpTrack);
        } else {
          await TrackPlayer.load(rntpTrack);
        }

        // Update Live Activity on iOS
        if (Platform.OS === 'ios' && currentTrack) {
          void LiveActivityBridge.update({
            title: currentTrack.title,
            artist: currentTrack.artist,
            artworkUrl: currentTrack.artworkUrl,
            isPlaying,
          });
        }
      } catch (err) {
        console.error('[TrackPlayer] load failed:', err);
      }
    }

    void load();
  }, [currentTrack, isPlaying]);

  // Sync RNTP events → Zustand store
  useTrackPlayerEvents([Event.PlaybackState, Event.PlaybackError], (event) => {
    if (event.type === Event.PlaybackState) {
      setBuffering(event.state === State.Buffering || event.state === State.Loading);
    }
    if (event.type === Event.PlaybackError) {
      console.error('[TrackPlayer] playback error:', event.message);
    }
  });

  return (
    <TrackPlayerContext.Provider value={{ isReady: isReady.current }}>
      {children}
    </TrackPlayerContext.Provider>
  );
}

export const useTrackPlayerContext = () => useContext(TrackPlayerContext);

/**
 * PlaybackService — runs in the background process.
 * Registered in the root index.js via TrackPlayer.registerPlaybackService.
 *
 * HALFTONE-TEAM-3: This is the RN-shaped AudioGraph shim wrapping RNTP.
 * It maps RNTP remote events to Zustand store actions.
 */
export async function PlaybackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => {
    void TrackPlayer.play();
  });

  TrackPlayer.addEventListener(Event.RemotePause, () => {
    void TrackPlayer.pause();
  });

  TrackPlayer.addEventListener(Event.RemoteStop, () => {
    void TrackPlayer.stop();
  });

  TrackPlayer.addEventListener(Event.RemoteNext, () => {
    void TrackPlayer.skipToNext();
  });

  TrackPlayer.addEventListener(Event.RemotePrevious, () => {
    void TrackPlayer.skipToPrevious();
  });

  TrackPlayer.addEventListener(Event.RemoteSeek, ({ position }) => {
    void TrackPlayer.seekTo(position);
  });

  TrackPlayer.addEventListener(Event.RemoteDuck, ({ paused }) => {
    if (paused) {
      void TrackPlayer.pause();
    } else {
      void TrackPlayer.play();
    }
  });
}
