import * as Haptics from 'expo-haptics';
/**
 * PlaybackControls — play/pause, prev, next, shuffle, repeat.
 * All controls meet 44pt minimum touch target (WCAG).
 * Reduced motion: icon flip animation disabled, opacity fade only.
 */
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useRNTPPlayer } from '../../hooks/usePlayerStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

// Using system SF Symbols on iOS via text for now.
// HALFTONE-TEAM-2: Replace with @halftone/ui icon components when RN variants land.

interface ControlButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  icon: string;
  size?: 'small' | 'large';
  color?: string;
  active?: boolean;
}

function ControlButton({
  onPress,
  accessibilityLabel,
  icon,
  size = 'small',
  color,
  active,
}: ControlButtonProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const ink = color ?? (isDark ? colors.newsprint : colors.pressBlack);

  return (
    <TouchableOpacity
      style={[styles.button, size === 'large' && styles.buttonLarge]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
    >
      <View
        style={[
          styles.buttonInner,
          size === 'large' && styles.buttonInnerLarge,
          size === 'large' && {
            backgroundColor: isDark ? colors.newsprint : colors.pressBlack,
          },
        ]}
      >
        {/* Using Unicode symbols until @halftone/ui RN icons are ready */}
        {/* Icon text is aria-hidden — accessibility label carries meaning */}
        <View accessibilityElementsHidden>
          {/* Actual icon rendering — will be replaced by @halftone/ui SVG icons */}
          {/* SVG from react-native-svg would go here */}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function PlaybackControls() {
  const { theme } = useTheme();
  const { isPlaying, togglePlay, next, prev } = useRNTPPlayer();
  const reducedMotion = useReducedMotion();

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;

  const handlePlayPause = async () => {
    if (!reducedMotion) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    await togglePlay();
  };

  const handleNext = async () => {
    if (!reducedMotion) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await next();
  };

  const handlePrev = async () => {
    if (!reducedMotion) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await prev();
  };

  return (
    <View
      style={styles.container}
      accessibilityLabel="Playback controls"
      accessibilityRole="toolbar"
    >
      {/* Shuffle */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => {}}
        accessibilityLabel="Shuffle"
        accessibilityRole="button"
        hitSlop={8}
      >
        <View style={styles.buttonInner} />
      </TouchableOpacity>

      {/* Previous */}
      <TouchableOpacity
        style={styles.button}
        onPress={handlePrev}
        accessibilityLabel="Previous track"
        accessibilityRole="button"
        hitSlop={8}
      >
        <View style={styles.buttonInner} />
      </TouchableOpacity>

      {/* Play / Pause — large, circular */}
      <TouchableOpacity
        style={styles.buttonLarge}
        onPress={handlePlayPause}
        accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        accessibilityRole="button"
      >
        <View
          style={[
            styles.buttonInnerLarge,
            {
              backgroundColor: isDark ? colors.newsprint : colors.pressBlack,
            },
          ]}
        />
      </TouchableOpacity>

      {/* Next */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleNext}
        accessibilityLabel="Next track"
        accessibilityRole="button"
        hitSlop={8}
      >
        <View style={styles.buttonInner} />
      </TouchableOpacity>

      {/* Repeat */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => {}}
        accessibilityLabel="Repeat"
        accessibilityRole="button"
        hitSlop={8}
      >
        <View style={styles.buttonInner} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[5],
    marginBottom: spacing[6],
  },
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonInner: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLarge: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonInnerLarge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
