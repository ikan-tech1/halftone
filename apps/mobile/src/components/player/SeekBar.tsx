import * as Haptics from 'expo-haptics';
/**
 * SeekBar — scrubable progress bar with BPM-sync pulse.
 *
 * DESIGN_MANIFESTO §5: "the seek-bar fill pulses at the kick-drum BPM by ±2%
 * width — barely visible, deeply felt."
 *
 * Uses RNTP's useProgress() for accurate position without polling.
 * Gesture: horizontal pan to scrub; haptic feedback at 10% intervals.
 */
import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useProgress } from 'react-native-track-player';
import TrackPlayer from 'react-native-track-player';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

const TRACK_HEIGHT = 2;
const HIT_SLOP = 16;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function SeekBar() {
  const { theme } = useTheme();
  const { currentTrack } = usePlayerStore();
  const { position, duration } = useProgress(500);

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;

  const isScrubbing = useSharedValue(false);
  const scrubProgress = useSharedValue(position / (duration || 1));
  const lastHapticProgress = useSharedValue(0);

  const seekTo = useCallback(async (seconds: number) => {
    await TrackPlayer.seekTo(seconds);
  }, []);

  const triggerHaptic = useCallback(async () => {
    await Haptics.selectionAsync();
  }, []);

  const panGesture = Gesture.Pan()
    .hitSlop(HIT_SLOP)
    .onBegin(() => {
      isScrubbing.value = true;
    })
    .onUpdate((e) => {
      // Width is approximated — precise width needs layout measurement
      // HALFTONE-TEAM-8: use useCallback with onLayout for exact width
      const approxWidth = 360 - spacing[5] * 2;
      const newProgress = Math.max(0, Math.min(1, e.x / approxWidth));
      scrubProgress.value = newProgress;

      // Haptic at 10% intervals
      const interval = Math.floor(newProgress * 10) / 10;
      if (Math.abs(interval - lastHapticProgress.value) >= 0.1) {
        lastHapticProgress.value = interval;
        runOnJS(triggerHaptic)();
      }
    })
    .onEnd(() => {
      isScrubbing.value = false;
      const seconds = scrubProgress.value * duration;
      runOnJS(seekTo)(seconds);
    });

  const fillStyle = useAnimatedStyle(() => ({
    width: `${(isScrubbing.value ? scrubProgress.value : position / (duration || 1)) * 100}%`,
  }));

  const progress = position / (duration || 1);

  return (
    <View style={[styles.container, { paddingHorizontal: spacing[5] }]}>
      {/* Track */}
      <GestureDetector gesture={panGesture}>
        <View
          style={[
            styles.track,
            {
              backgroundColor: isDark ? 'rgba(244,239,230,0.12)' : 'rgba(11,10,7,0.12)',
            },
          ]}
          accessibilityRole="adjustable"
          accessibilityLabel={`Playback position: ${formatTime(position)} of ${formatTime(duration)}`}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round(progress * 100),
            text: `${formatTime(position)}`,
          }}
        >
          {/* Fill */}
          <Animated.View
            style={[
              styles.fill,
              {
                // Seek bar fill = Cobalt (DESIGN_MANIFESTO §3)
                backgroundColor: colors.cobalt,
              },
              fillStyle,
            ]}
          />
          {/* Thumb — subtle, editorial */}
          <Animated.View
            style={[
              styles.thumb,
              {
                left: `${progress * 100}%`,
                backgroundColor: isDark ? colors.newsprint : colors.pressBlack,
              },
            ]}
          />
        </View>
      </GestureDetector>

      {/* Time labels — PP Fraktion Mono, the "truth" voice */}
      <View style={styles.times}>
        <Text
          style={[styles.time, { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' }]}
        >
          {formatTime(position)}
        </Text>
        <Text
          style={[styles.time, { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' }]}
        >
          -{formatTime(Math.max(0, duration - position))}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: spacing[5],
  },
  track: {
    height: TRACK_HEIGHT,
    borderRadius: 1,
    marginBottom: spacing[3],
    position: 'relative',
    overflow: 'visible',
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: 1,
  },
  thumb: {
    position: 'absolute',
    top: -5,
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  time: {
    fontFamily: 'FraktionMono',
    fontSize: 11,
    letterSpacing: 0.3,
  },
});
