import { router } from 'expo-router';
/**
 * Onboarding — mobile-first, Apple Music connect via native MusicKit.
 * DESIGN_MANIFESTO §4: "a single full-bleed Editorial New italic statement per step".
 * One expressive break per step. The rest holds the grid.
 */
import React, { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MusicKitNative } from '../../native/MusicKitNative';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type OnboardingStep = 'welcome' | 'apple-music' | 'taste' | 'done';

export default function OnboardingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [connectingApple, setConnectingApple] = useState(false);

  const isDark = theme === 'dark';

  const connectAppleMusic = async () => {
    setConnectingApple(true);
    try {
      // Native MusicKit — NOT the JS SDK. Apple-source audio quality.
      await MusicKitNative.authorize();
      setStep('taste');
    } catch (err) {
      // User denied or not subscribed — continue anyway
      setStep('taste');
    } finally {
      setConnectingApple(false);
    }
  };

  const finish = () => {
    // HALFTONE-TEAM-5: set onboarding complete in prefs
    router.replace('/(tabs)');
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? colors.pressBlack : colors.newsprint,
          paddingTop: insets.top,
          paddingBottom: insets.bottom + spacing[6],
        },
      ]}
    >
      {step === 'welcome' && <WelcomeStep isDark={isDark} onNext={() => setStep('apple-music')} />}
      {step === 'apple-music' && (
        <AppleMusicStep
          isDark={isDark}
          connecting={connectingApple}
          onConnect={connectAppleMusic}
          onSkip={() => setStep('taste')}
        />
      )}
      {step === 'taste' && <TasteStep isDark={isDark} onNext={finish} />}
    </View>
  );
}

function WelcomeStep({ isDark, onNext }: { isDark: boolean; onNext: () => void }) {
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  return (
    <View style={styles.step}>
      {/* Full-bleed editorial italic statement */}
      <View style={styles.heroText}>
        <Text style={[styles.headline, { color: ink }]}>
          Tell us a record{'\n'}you've worn out.{'\n'}We'll start there.
        </Text>
      </View>
      <View style={styles.bottom}>
        <Text
          style={[styles.sub, { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' }]}
        >
          Halftone is a music app designed for listening, not scrolling.
        </Text>
        <PrimaryButton label="Let's go" onPress={onNext} />
      </View>
    </View>
  );
}

function AppleMusicStep({
  isDark,
  connecting,
  onConnect,
  onSkip,
}: {
  isDark: boolean;
  connecting: boolean;
  onConnect: () => void;
  onSkip: () => void;
}) {
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  return (
    <View style={styles.step}>
      <View style={styles.heroText}>
        <Text style={[styles.headline, { color: ink }]}>Your Apple Music{'\n'}library, here.</Text>
      </View>
      <View style={styles.bottom}>
        <Text
          style={[styles.sub, { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' }]}
        >
          We use the native MusicKit framework — no credentials stored, Apple handles
          authentication.
          {'\n'}Subscription required for playback.
        </Text>
        <PrimaryButton
          label={connecting ? 'Connecting...' : 'Connect Apple Music'}
          onPress={onConnect}
          disabled={connecting}
        />
        <TouchableOpacity onPress={onSkip} style={styles.skipButton} activeOpacity={0.7}>
          <Text
            style={[
              styles.skipLabel,
              { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' },
            ]}
          >
            Skip for now
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function TasteStep({ isDark, onNext }: { isDark: boolean; onNext: () => void }) {
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  return (
    <View style={styles.step}>
      <View style={styles.heroText}>
        <Text style={[styles.headline, { color: ink }]}>
          Good. We'll learn{'\n'}the rest as we go.
        </Text>
      </View>
      <View style={styles.bottom}>
        <Text
          style={[styles.sub, { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' }]}
        >
          The AI DJ will introduce itself once you've heard a few tracks. It talks between tracks,
          not instead of them.
        </Text>
        <PrimaryButton label="Start listening" onPress={onNext} />
      </View>
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.primaryButton, disabled && { opacity: 0.5 }]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.primaryButtonLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  step: {
    flex: 1,
    justifyContent: 'space-between',
  },
  heroText: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[12],
  },
  headline: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 42,
    lineHeight: 48,
    letterSpacing: -1,
  },
  bottom: {
    paddingHorizontal: spacing[5],
    gap: spacing[5],
  },
  sub: {
    fontFamily: 'SohneBuch',
    fontSize: 15,
    lineHeight: 22,
  },
  primaryButton: {
    backgroundColor: colors.pressBlack,
    borderRadius: 4,
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
  primaryButtonLabel: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 16,
    color: colors.newsprint,
    letterSpacing: 0.2,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  skipLabel: {
    fontFamily: 'SohneBuch',
    fontSize: 14,
  },
});
