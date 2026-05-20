import { Image } from 'expo-image';
import { router } from 'expo-router';
/**
 * Now Playing — full-bleed expanded player.
 *
 * Gesture contract (BEYOND.md §4):
 * - Swipe-down to dismiss (vertical pan → router.back())
 * - Swipe-left on art → next track
 * - Swipe-right on art → prev track
 * - Long-press → track context menu
 *
 * DESIGN_MANIFESTO §2 hero motion: "poster peel" — 3D rotation along horizontal
 * axis with slight overshoot (~520ms). Implemented via Reanimated 3 + RNGH v2.
 *
 * Typography: PP Editorial New title 96-180pt, CROPPED off at least one edge.
 * One expressive break per screen — it's the title, everything else is calm.
 */
import React, { useCallback, useRef } from 'react';
import {
  AccessibilityInfo,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Extrapolation,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LyricsPanel } from '../../components/player/LyricsPanel';
import { PlaybackControls } from '../../components/player/PlaybackControls';
import { SeekBar } from '../../components/player/SeekBar';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;
const SWIPE_ART_THRESHOLD = SCREEN_WIDTH * 0.3;

// Poster-peel spring — DESIGN_MANIFESTO §5 easing
const SPRING_CONFIG = {
  damping: 18,
  stiffness: 200,
  mass: 0.8,
  overshootClamping: false,
};

export default function NowPlayingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { currentTrack, isPlaying, togglePlay, next, prev } = usePlayerStore();

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  // Shared values for animations
  const translateY = useSharedValue(0);
  const artTranslateX = useSharedValue(0);
  const artRotateY = useSharedValue(0); // for "flip a 45" art skip animation

  const dismiss = useCallback(() => {
    router.back();
  }, []);

  const skipNext = useCallback(() => {
    next();
  }, [next]);

  const skipPrev = useCallback(() => {
    prev();
  }, [prev]);

  // Vertical pan gesture — swipe down to dismiss
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY > DISMISS_THRESHOLD) {
        runOnJS(dismiss)();
      } else {
        translateY.value = withSpring(0, SPRING_CONFIG);
      }
    });

  // Horizontal swipe on album art — prev/next (poster-flip animation)
  const artSwipeGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-10, 10])
    .onUpdate((e) => {
      artTranslateX.value = e.translationX * 0.3; // resist-then-snap feel
      artRotateY.value = interpolate(
        e.translationX,
        [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
        [45, 0, -45],
        Extrapolation.CLAMP,
      );
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_ART_THRESHOLD) {
        // Flip right → next (like flipping a 45 record)
        const targetX = reducedMotion ? 0 : -SCREEN_WIDTH;
        artTranslateX.value = withTiming(targetX, { duration: reducedMotion ? 0 : 200 }, () => {
          artTranslateX.value = SCREEN_WIDTH;
          artTranslateX.value = withSpring(0, SPRING_CONFIG);
          runOnJS(skipNext)();
        });
        artRotateY.value = withTiming(0, { duration: 200 });
      } else if (e.translationX > SWIPE_ART_THRESHOLD) {
        // Flip left → prev
        const targetX = reducedMotion ? 0 : SCREEN_WIDTH;
        artTranslateX.value = withTiming(targetX, { duration: reducedMotion ? 0 : 200 }, () => {
          artTranslateX.value = -SCREEN_WIDTH;
          artTranslateX.value = withSpring(0, SPRING_CONFIG);
          runOnJS(skipPrev)();
        });
        artRotateY.value = withTiming(0, { duration: 200 });
      } else {
        artTranslateX.value = withSpring(0, SPRING_CONFIG);
        artRotateY.value = withSpring(0, SPRING_CONFIG);
      }
    });

  // Animated styles
  const containerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: interpolate(translateY.value, [0, DISMISS_THRESHOLD], [1, 0.6], Extrapolation.CLAMP),
  }));

  const artAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: artTranslateX.value }, { rotateY: `${artRotateY.value}deg` }],
  }));

  if (!currentTrack) {
    return (
      <View style={[styles.container, { backgroundColor: paper }]}>
        <TouchableOpacity
          onPress={dismiss}
          style={styles.dismissHandle}
          accessibilityLabel="Close player"
        >
          <View
            style={[
              styles.handle,
              { backgroundColor: isDark ? 'rgba(244,239,230,0.2)' : 'rgba(11,10,7,0.2)' },
            ]}
          />
        </TouchableOpacity>
        <View style={styles.emptyState}>
          <Text
            style={[
              styles.emptyText,
              { color: isDark ? 'rgba(244,239,230,0.3)' : 'rgba(11,10,7,0.3)' },
            ]}
          >
            Nothing playing.
          </Text>
        </View>
      </View>
    );
  }

  const artSize = SCREEN_WIDTH - spacing[5] * 2;

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.container,
          { backgroundColor: currentTrack.accentColor ?? paper },
          containerAnimStyle,
        ]}
        accessibilityViewIsModal
        accessibilityLabel="Now Playing"
      >
        {/* Dismiss handle */}
        <TouchableOpacity
          onPress={dismiss}
          style={[styles.dismissHandle, { paddingTop: insets.top + 8 }]}
          accessibilityLabel="Close player"
          accessibilityRole="button"
        >
          <View style={styles.handle} />
        </TouchableOpacity>

        {/* Album art — gesture target for prev/next */}
        <GestureDetector gesture={artSwipeGesture}>
          <Animated.View
            style={[styles.artContainer, { width: artSize, height: artSize }, artAnimStyle]}
            accessibilityLabel={`Album art for ${currentTrack.album}`}
          >
            {currentTrack.artworkUrl ? (
              <Image
                source={{ uri: currentTrack.artworkUrl }}
                style={styles.artImage}
                contentFit="cover"
                transition={200}
                accessibilityLabel={currentTrack.album}
              />
            ) : (
              <View style={[styles.artPlaceholder, { backgroundColor: colors.bruise }]} />
            )}
          </Animated.View>
        </GestureDetector>

        {/* Track info — hero typography, Editorial New */}
        <View style={[styles.trackInfo, { paddingHorizontal: spacing[5] }]}>
          {/* Folio — mono caption voice */}
          <Text
            style={[styles.provider, { color: 'rgba(244,239,230,0.5)' }]}
            accessibilityLabel={`Source: ${currentTrack.sources[0]?.provider ?? 'unknown'}`}
          >
            {currentTrack.sources[0]?.provider?.toUpperCase() ?? 'HALFTONE'}
          </Text>

          {/* Title — 96-180pt Editorial New, crop is intentional */}
          <Text
            style={styles.trackTitle}
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.4}
            accessibilityRole="header"
          >
            {currentTrack.title}
          </Text>

          <Text style={styles.artist} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
        </View>

        {/* Seek bar */}
        <SeekBar />

        {/* Playback controls */}
        <PlaybackControls />

        {/* Lyrics (collapsed by default — tap to expand) */}
        <LyricsPanel />

        {/* Bottom padding */}
        <View style={{ height: insets.bottom + 16 }} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  dismissHandle: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(244,239,230,0.3)',
  },
  artContainer: {
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: spacing[5],
    marginBottom: spacing[6],
    // Paper-on-paper shadow — DESIGN_MANIFESTO §9
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 0,
    elevation: 2,
  },
  artImage: {
    width: '100%',
    height: '100%',
  },
  artPlaceholder: {
    width: '100%',
    height: '100%',
  },
  trackInfo: {
    width: '100%',
    marginBottom: spacing[5],
  },
  provider: {
    fontFamily: 'FraktionMono',
    fontSize: 10,
    letterSpacing: 1.4,
    marginBottom: spacing[2],
    textTransform: 'uppercase',
  },
  trackTitle: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 48,
    lineHeight: 52,
    color: colors.newsprint,
    letterSpacing: -1,
    marginBottom: spacing[2],
  },
  artist: {
    fontFamily: 'SohneBuch',
    fontSize: 18,
    color: 'rgba(244,239,230,0.7)',
    letterSpacing: -0.2,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 24,
  },
});
