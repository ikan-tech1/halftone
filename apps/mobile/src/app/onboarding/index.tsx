import { router } from 'expo-router';
/**
 * Onboarding — 3-step editorial welcome.
 *
 * DESIGN_MANIFESTO §4: "a single full-bleed Editorial New italic statement
 * per step. One expressive break. The rest holds the grid."
 *
 * Step 1 — "Music designed for listening." (mission)
 * Step 2 — "Connect a source." (Apple Music via native MusicKit; skip available)
 * Step 3 — "Pick a canvas." (visualizer mode selection)
 *
 * First-launch only: completion persisted via react-native-mmkv.
 * On subsequent launches the root layout redirects straight to tabs.
 *
 * NOTE: The root layout should call `checkOnboardingComplete()` exported
 * from this file and skip to '/(tabs)' if it returns true.
 */
import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MMKV } from 'react-native-mmkv';
import { MusicKitNative } from '../../native/MusicKitNative';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------
const onboardingStorage = new MMKV({ id: 'halftone-onboarding' });
const ONBOARDING_COMPLETE_KEY = '@halftone/onboarding-complete';

/** Call in root layout to skip onboarding on subsequent launches. */
export function checkOnboardingComplete(): boolean {
  return onboardingStorage.getBoolean(ONBOARDING_COMPLETE_KEY) ?? false;
}

function markOnboardingComplete(): void {
  onboardingStorage.set(ONBOARDING_COMPLETE_KEY, true);
}

// ---------------------------------------------------------------------------
// Canvas options for Step 3
// ---------------------------------------------------------------------------
type CanvasMode = 'fields' | 'risograph' | 'bloom';
interface CanvasOption {
  id: CanvasMode;
  label: string;
  sub: string;
  color: string;
}
const CANVAS_OPTIONS: CanvasOption[] = [
  {
    id: 'fields',
    label: 'Fields',
    sub: 'Perlin-noise drift. Calm, continuous.',
    color: colors.bruise,
  },
  {
    id: 'risograph',
    label: 'Risograph',
    sub: 'Halftone dots that breathe with the kick.',
    color: colors.risographOrange,
  },
  {
    id: 'bloom',
    label: 'Cover Bloom',
    sub: 'Album art, blurred and slow.',
    color: colors.cobalt,
  },
];

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------
type OnboardingStep = 0 | 1 | 2;

const STEPS = [
  {
    headline: 'Music designed\nfor listening.',
    body: 'Halftone is a music app designed for listening, not scrolling. No feed. No wall. A magazine cover that changes with what you play.',
    cta: "Let's go",
  },
  {
    headline: 'Connect\na source.',
    body: 'We use the native MusicKit framework — no credentials stored, Apple handles authentication. A subscription is required for playback.',
    cta: 'Connect Apple Music',
    ctaAlt: 'Skip for now',
  },
  {
    headline: 'Pick\na canvas.',
    body: 'The background behind your music — a slow field, a halftone pulse, or the album art blooming. You can change it anytime.',
    cta: 'Start listening',
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function OnboardingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<OnboardingStep>(0);
  const [connectingApple, setConnectingApple] = useState(false);
  const [selectedCanvas, setSelectedCanvas] = useState<CanvasMode>('fields');

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  // Fade transition between steps
  const opacity = useSharedValue(1);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const goToStep = useCallback(
    (nextStep: OnboardingStep) => {
      opacity.value = withTiming(0, { duration: 150 }, () => {
        opacity.value = withTiming(1, { duration: 200 });
      });
      // setState is JS-side; call after Reanimated schedules the timing
      setStep(nextStep);
    },
    [opacity],
  );

  const handleConnect = useCallback(async () => {
    setConnectingApple(true);
    try {
      await MusicKitNative.authorize();
    } catch {
      // User denied or not enrolled — graceful degrade, keep moving
    } finally {
      setConnectingApple(false);
      goToStep(2);
    }
  }, [goToStep]);

  const handleSkip = useCallback(() => {
    goToStep(2);
  }, [goToStep]);

  const handleFinish = useCallback(() => {
    markOnboardingComplete();
    // HALFTONE-TEAM-5: persist selectedCanvas to preferences store
    router.replace('/(tabs)');
  }, []);

  const currentStep = STEPS[step];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: paper,
          paddingTop: insets.top,
          paddingBottom: insets.bottom + spacing[6],
        },
      ]}
    >
      {/* ── Step indicator — calm mono dots ── */}
      <View style={[styles.dots, { paddingTop: spacing[5] }]}>
        {([0, 1, 2] as OnboardingStep[]).map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor:
                  i === step
                    ? ink
                    : isDark ? 'rgba(244,239,230,0.2)' : 'rgba(11,10,7,0.2)',
              },
            ]}
          />
        ))}
      </View>

      <Animated.View style={[styles.stepContent, fadeStyle]}>
        {/* ── Hero headline — Playfair italic, one expressive break ── */}
        <View style={styles.heroArea}>
          <Text style={[styles.headline, { color: ink }]}>
            {currentStep.headline}
          </Text>
        </View>

        {/* ── Body copy ── */}
        <View style={styles.bodyArea}>
          <Text
            style={[
              styles.body,
              { color: isDark ? 'rgba(244,239,230,0.6)' : 'rgba(11,10,7,0.6)' },
            ]}
          >
            {currentStep.body}
          </Text>

          {/* ── Canvas picker (Step 3 only) ── */}
          {step === 2 && (
            <View style={styles.canvasList}>
              {CANVAS_OPTIONS.map((opt) => {
                const isSelected = selectedCanvas === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.canvasOption,
                      {
                        borderColor: isSelected
                          ? opt.color
                          : isDark ? 'rgba(244,239,230,0.12)' : 'rgba(11,10,7,0.12)',
                        backgroundColor: isSelected
                          ? isDark ? 'rgba(244,239,230,0.06)' : 'rgba(11,10,7,0.04)'
                          : 'transparent',
                      },
                    ]}
                    onPress={() => setSelectedCanvas(opt.id)}
                    activeOpacity={0.8}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${opt.label}: ${opt.sub}`}
                  >
                    <View style={[styles.canvasSwatch, { backgroundColor: opt.color }]} />
                    <View style={styles.canvasText}>
                      <Text style={[styles.canvasLabel, { color: ink }]}>{opt.label}</Text>
                      <Text
                        style={[
                          styles.canvasSub,
                          { color: isDark ? 'rgba(244,239,230,0.45)' : 'rgba(11,10,7,0.45)' },
                        ]}
                      >
                        {opt.sub}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={[styles.canvasCheck, { backgroundColor: opt.color }]} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* ── Actions ── */}
        <View style={styles.actions}>
          {/* Primary CTA */}
          <PrimaryButton
            label={
              step === 1
                ? connectingApple
                  ? 'Connecting...'
                  : currentStep.cta
                : currentStep.cta
            }
            onPress={
              step === 0
                ? () => goToStep(1)
                : step === 1
                  ? handleConnect
                  : handleFinish
            }
            disabled={step === 1 && connectingApple}
            isDark={isDark}
          />

          {/* Skip (Step 2 only) */}
          {step === 1 && (
            <TouchableOpacity
              onPress={handleSkip}
              style={styles.skipButton}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Skip Apple Music connection"
            >
              <Text
                style={[
                  styles.skipLabel,
                  { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' },
                ]}
              >
                Skip for now
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
function PrimaryButton({
  label,
  onPress,
  disabled,
  isDark,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  isDark: boolean;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.primaryButton,
        {
          backgroundColor: isDark ? colors.newsprint : colors.pressBlack,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text
        style={[
          styles.primaryButtonLabel,
          { color: isDark ? colors.pressBlack : colors.newsprint },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Step dots
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingBottom: spacing[4],
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },

  stepContent: {
    flex: 1,
    justifyContent: 'space-between',
  },

  // Hero
  heroArea: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  headline: {
    fontFamily: typography.display,       // Playfair Display Italic
    fontSize: 48,
    lineHeight: 54,
    letterSpacing: -1,
  },

  // Body
  bodyArea: {
    paddingHorizontal: spacing[5],
    gap: spacing[5],
  },
  body: {
    fontFamily: typography.body,
    fontSize: 15,
    lineHeight: 23,
  },

  // Canvas picker
  canvasList: {
    gap: spacing[3],
  },
  canvasOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 4,
    padding: spacing[4],
    gap: spacing[3],
  },
  canvasSwatch: {
    width: 36,
    height: 36,
    borderRadius: 3,
  },
  canvasText: { flex: 1, gap: 2 },
  canvasLabel: {
    fontFamily: typography.bodySemibold,
    fontSize: 15,
    letterSpacing: -0.1,
  },
  canvasSub: {
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 17,
  },
  canvasCheck: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  // Actions
  actions: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[6],
    gap: spacing[4],
  },
  primaryButton: {
    borderRadius: 4,
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
  primaryButtonLabel: {
    fontFamily: typography.bodySemibold,
    fontSize: 16,
    letterSpacing: 0.2,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  skipLabel: {
    fontFamily: typography.body,
    fontSize: 14,
  },
});
