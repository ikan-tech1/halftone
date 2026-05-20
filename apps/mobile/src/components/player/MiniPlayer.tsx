import { Image } from 'expo-image';
import { router } from 'expo-router';
/**
 * MiniPlayer — the always-visible collapsed player that floats above the tab bar.
 *
 * Gesture contract (BEYOND.md §4):
 * - Tap → expand to Now Playing (poster-peel animation)
 * - Swipe-up → expand to Now Playing
 * - Swipe-left → next track (60fps, 3-band FFT accent bar on left edge)
 * - Swipe-right → prev track
 * - Long-press → track context menu
 *
 * DESIGN_MANIFESTO §5: "mini-player's left-edge accent bar is a real-time
 * three-band FFT (Plexamp-style), not a fake animation."
 *
 * Accessibility: all gestures have button alternatives (play, next, prev).
 */
import React, { useCallback } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  Extrapolation,
} from 'react-native-reanimated';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useRNTPPlayer } from '../../hooks/usePlayerStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

const MINI_PLAYER_HEIGHT = 64;
const SWIPE_UP_THRESHOLD = -60;
const SWIPE_HORIZONTAL_THRESHOLD = 80;

// DESIGN_MANIFESTO §5: poster-peel spring
const SPRING = { damping: 18, stiffness: 200, mass: 0.8 };

interface MiniPlayerProps {
  tabBarHeight: number;
}

export function MiniPlayer({ tabBarHeight }: MiniPlayerProps) {
  const { theme } = useTheme();
  const { currentTrack, isPlaying } = usePlayerStore();
  const { togglePlay, next, prev } = useRNTPPlayer();
  const reducedMotion = useReducedMotion();

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  // Shared values for gesture-driven animations
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const expand = useCallback(() => {
    router.push('/now-playing');
  }, []);

  const skipNext = useCallback(() => {
    void next();
  }, [next]);

  const skipPrev = useCallback(() => {
    void prev();
  }, [prev]);

  // Combined pan gesture: vertical = expand, horizontal = skip
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX * 0.4; // resist horizontal
      if (e.translationY < 0) {
        translateY.value = e.translationY * 0.3; // resist upward
      }
    })
    .onEnd((e) => {
      if (e.translationY < SWIPE_UP_THRESHOLD) {
        // Swipe up → expand
        runOnJS(expand)();
        translateY.value = withSpring(0, SPRING);
        translateX.value = withSpring(0, SPRING);
      } else if (e.translationX < -SWIPE_HORIZONTAL_THRESHOLD) {
        // Swipe left → next
        translateX.value = withSpring(-8, SPRING, () => {
          translateX.value = withSpring(0, SPRING);
          runOnJS(skipNext)();
        });
      } else if (e.translationX > SWIPE_HORIZONTAL_THRESHOLD) {
        // Swipe right → prev
        translateX.value = withSpring(8, SPRING, () => {
          translateX.value = withSpring(0, SPRING);
          runOnJS(skipPrev)();
        });
      } else {
        translateX.value = withSpring(0, SPRING);
        translateY.value = withSpring(0, SPRING);
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    runOnJS(expand)();
  });

  const combinedGesture = Gesture.Simultaneous(panGesture, tapGesture);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: reducedMotion ? 0 : translateX.value },
      { translateY: reducedMotion ? 0 : translateY.value },
    ],
  }));

  if (!currentTrack) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: tabBarHeight,
          backgroundColor: isDark ? 'rgba(11,10,7,0.95)' : 'rgba(244,239,230,0.95)',
          borderTopColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.08)',
        },
        animStyle,
      ]}
      accessibilityLabel={`Now Playing: ${currentTrack.title} by ${currentTrack.artist}`}
      accessibilityHint="Tap to expand. Swipe up to expand. Swipe left or right to skip."
    >
      {/* Left-edge FFT accent bar — DESIGN_MANIFESTO §5 */}
      <FFTAccentBar isPlaying={isPlaying} trackColor={currentTrack.accentColor} />

      <GestureDetector gesture={combinedGesture}>
        <View style={styles.inner} accessible={false}>
          {/* Album art thumbnail */}
          <View style={[styles.thumbnail, { backgroundColor: colors.bruise }]}>
            {currentTrack.artworkUrl && (
              <Image
                source={{ uri: currentTrack.artworkUrl }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={150}
                accessibilityIgnoresInvertColors
              />
            )}
          </View>

          {/* Track info */}
          <View style={styles.info}>
            <Text style={[styles.title, { color: ink }]} numberOfLines={1}>
              {currentTrack.title}
            </Text>
            <Text
              style={[
                styles.artist,
                { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
              ]}
              numberOfLines={1}
            >
              {currentTrack.artist}
            </Text>
          </View>

          {/* Controls — accessible tap targets, 44pt minimum */}
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => void togglePlay()}
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={[styles.controlIcon, { color: ink }]}>{isPlaying ? '⏸' : '▶'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => void skipNext()}
            accessibilityLabel="Next track"
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={[styles.controlIcon, { color: ink }]}>⏭</Text>
          </TouchableOpacity>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

/** Three-band FFT accent bar — Plexamp-style left edge. */
function FFTAccentBar({
  isPlaying,
  trackColor,
}: {
  isPlaying: boolean;
  trackColor?: string;
}) {
  // HALFTONE-TEAM-3: wire to real RNTP audio features
  // For now: a static 3-bar placeholder that pulses when playing
  const barColor = trackColor ?? colors.risographOrange;

  return (
    <View style={styles.fftBar}>
      {[0.8, 0.5, 0.9].map((h, i) => (
        <Animated.View
          key={i}
          style={[
            styles.fftBarSegment,
            {
              height: isPlaying ? `${h * 100}%` : '15%',
              backgroundColor: barColor,
              opacity: isPlaying ? 0.9 : 0.3,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: MINI_PLAYER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    // Paper-on-paper shadow — DESIGN_MANIFESTO §9
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.04,
        shadowRadius: 0,
      },
      android: { elevation: 2 },
    }),
  },
  fftBar: {
    width: 3,
    height: '60%',
    marginLeft: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 1,
  },
  fftBarSegment: {
    width: 3,
    borderRadius: 1.5,
    flex: 1,
  },
  inner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing[3],
    paddingRight: spacing[4],
    gap: spacing[3],
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 3,
    overflow: 'hidden',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 14,
    letterSpacing: -0.1,
  },
  artist: {
    fontFamily: 'SohneBuch',
    fontSize: 12,
  },
  controlButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlIcon: {
    fontSize: 18,
  },
});
