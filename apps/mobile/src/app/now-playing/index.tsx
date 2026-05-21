import { Image } from 'expo-image';
import { router } from 'expo-router';
/**
 * Now Playing — full-bleed expanded player.
 *
 * DESIGN_MANIFESTO §6A: listening-not-touching state.
 * - IdleAmbientCanvas: slow-evolving generative field behind the card.
 * - BreathingPulse: track title letter-spacing expands 0.4% on downbeat cadence.
 *
 * Gesture contract:
 * - Swipe-down to dismiss
 * - Swipe-left / swipe-right on art = next / prev (flip-a-45 animation)
 * - Long-press = context menu (TODO: context menu sheet)
 *
 * Typography: Playfair Display Italic title, cropped off at least one edge.
 * One expressive break per screen (the title). Everything else is calm.
 */
import React, { useCallback, useEffect } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IdleAmbientCanvas } from '../../components/player/IdleAmbientCanvas';
import { LyricsPanel } from '../../components/player/LyricsPanel';
import { PlaybackControls } from '../../components/player/PlaybackControls';
import { SeekBar } from '../../components/player/SeekBar';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;
const SWIPE_ART_THRESHOLD = SCREEN_WIDTH * 0.3;

// Poster-peel spring — DESIGN_MANIFESTO §5
const SPRING_CONFIG = {
  damping: 18,
  stiffness: 200,
  mass: 0.8,
  overshootClamping: false,
};

// BreathingPulse cadence — approximates 0.4% letter-spacing expansion per downbeat.
// Full implementation would sync to kick-drum BPM from RNTP audio features.
// For now: 0.7Hz sinusoidal approximation looks right at 120bpm.
const BREATHE_PERIOD = 1400; // ms

export default function NowPlayingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { currentTrack, isPlaying, togglePlay, next, prev } = usePlayerStore();

  const isDark = theme === 'dark';
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  // Shared values for dismiss / art-flip animations
  const translateY = useSharedValue(0);
  const artTranslateX = useSharedValue(0);
  const artRotateY = useSharedValue(0);

  // BreathingPulse — letter-spacing oscillates ±0.4% of 48px ≈ ±0.2px
  const breatheLS = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion || !isPlaying) {
      breatheLS.value = 0;
      return;
    }
    breatheLS.value = withRepeat(
      withSequence(
        withTiming(0.2, {
          duration: BREATHE_PERIOD,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(-0.1, {
          duration: BREATHE_PERIOD,
          easing: Easing.inOut(Easing.sin),
        }),
      ),
      -1,
      false,
    );
  }, [isPlaying, reducedMotion]);

  const breatheStyle = useAnimatedStyle(() => ({
    letterSpacing: -1 + breatheLS.value,
  }));

  const dismiss = useCallback(() => router.back(), []);
  const skipNext = useCallback(() => next(), [next]);
  const skipPrev = useCallback(() => prev(), [prev]);

  // Vertical pan → dismiss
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

  // Horizontal swipe on art → prev / next (flip-a-45 animation)
  const artSwipeGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-10, 10])
    .onUpdate((e) => {
      artTranslateX.value = e.translationX * 0.3;
      artRotateY.value = interpolate(
        e.translationX,
        [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
        [45, 0, -45],
        Extrapolation.CLAMP,
      );
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_ART_THRESHOLD) {
        const targetX = reducedMotion ? 0 : -SCREEN_WIDTH;
        artTranslateX.value = withTiming(targetX, { duration: reducedMotion ? 0 : 200 }, () => {
          artTranslateX.value = SCREEN_WIDTH;
          artTranslateX.value = withSpring(0, SPRING_CONFIG);
          runOnJS(skipNext)();
        });
        artRotateY.value = withTiming(0, { duration: 200 });
      } else if (e.translationX > SWIPE_ART_THRESHOLD) {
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

  const containerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: interpolate(translateY.value, [0, DISMISS_THRESHOLD], [1, 0.6], Extrapolation.CLAMP),
  }));

  const artAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: artTranslateX.value }, { rotateY: `${artRotateY.value}deg` }],
  }));

  // Background color: adaptive from album art or paper fallback
  const bgColor = currentTrack?.accentColor ?? paper;
  const artSize = SCREEN_WIDTH - spacing[5] * 2;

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

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[styles.container, { backgroundColor: bgColor }, containerAnimStyle]}
        accessibilityViewIsModal
        accessibilityLabel="Now Playing"
      >
        {/* ── Idle Ambient Canvas — behind everything ── */}
        <IdleAmbientCanvas
          accentColor={currentTrack.accentColor}
          isPlaying={isPlaying}
          energy={0.5}
        />

        {/* ── Dismiss handle ── */}
        <TouchableOpacity
          onPress={dismiss}
          style={[styles.dismissHandle, { paddingTop: insets.top + 8 }]}
          accessibilityLabel="Close player"
          accessibilityRole="button"
        >
          <View style={styles.handle} />
        </TouchableOpacity>

        {/* ── Album art — swipe gesture target ── */}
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

        {/* ── Track info — hero typography ── */}
        <View style={[styles.trackInfo, { paddingHorizontal: spacing[5] }]}>
          {/* Folio — mono caption voice */}
          <Text
            style={[styles.provider, { color: 'rgba(244,239,230,0.5)' }]}
            accessibilityLabel={`Source: ${currentTrack.sources[0]?.provider ?? 'unknown'}`}
          >
            {currentTrack.sources[0]?.provider?.toUpperCase() ?? 'HALFTONE'}
          </Text>

          {/* Title with BreathingPulse — Playfair Display italic, cropped */}
          <Animated.Text
            style={[styles.trackTitle, breatheStyle]}
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.4}
            accessibilityRole="header"
          >
            {currentTrack.title}
          </Animated.Text>

          <Text style={styles.artist} numberOfLines={1}>
            {currentTrack.artist}
          </Text>

          {/* Idle field mono caption — DESIGN_MANIFESTO §6A */}
          <IdleCaption currentTrack={currentTrack} />
        </View>

        {/* ── Seek bar ── */}
        <SeekBar />

        {/* ── Playback controls ── */}
        <PlaybackControls />

        {/* ── Lyrics panel (collapsed by default) ── */}
        <LyricsPanel />

        <View style={{ height: insets.bottom + 16 }} />
      </Animated.View>
    </GestureDetector>
  );
}

/** Mono folio at bottom: time · key · bpm · side track info (§6A) */
function IdleCaption({ currentTrack }: { currentTrack: { title: string; artist: string } }) {
  const now = new Date();
  const mins = now.getMinutes().toString().padStart(2, '0');
  // HALFTONE-TEAM-3: replace with real seek position + audio features from RNTP
  return (
    <Text style={styles.idleCaption} accessibilityLabel="Track info">
      {'—:—  ·  — min  ·  HALFTONE'}
    </Text>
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
    zIndex: 1,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 0,
    elevation: 2,
    zIndex: 1,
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
    zIndex: 1,
  },
  provider: {
    fontFamily: typography.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    marginBottom: spacing[2],
    textTransform: 'uppercase',
  },
  trackTitle: {
    fontFamily: typography.display, // Playfair Display Italic
    fontSize: 48,
    lineHeight: 52,
    color: colors.newsprint,
    letterSpacing: -1,
    marginBottom: spacing[2],
  },
  artist: {
    fontFamily: typography.body,
    fontSize: 18,
    color: 'rgba(244,239,230,0.7)',
    letterSpacing: -0.2,
    marginBottom: spacing[2],
  },
  idleCaption: {
    fontFamily: typography.mono,
    fontSize: 10,
    letterSpacing: 1.0,
    color: 'rgba(244,239,230,0.35)',
    marginTop: spacing[1],
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: typography.display,
    fontSize: 24,
  },
});
