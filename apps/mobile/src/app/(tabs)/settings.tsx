/**
 * Settings tab — full parity with web /settings/*.
 *
 * DESIGN_MANIFESTO §9: "Settings — hold the grid."
 * No expressive breaks. Calm chrome. Every row legible at 375pt (iPhone 12)
 * and 430pt (iPhone 14 Pro Max).
 *
 * Sections matching web /settings:
 *   Sources  — Apple Music, Subsonic, Internet Archive
 *   Audio    — EQ, Crossfade, Normalization, Stem isolation
 *   Visualizer — Canvas type, particle density, color mode
 *   DJ       — Voice provider toggle (Browser / ElevenLabs / Off), persona
 *   Notifications — New mixes, friend shares, editorial drops
 *   Account  — Sign in, privacy, export, delete
 *   Privacy  — Analytics, crash reports
 *   About    — Version, licenses, changelog
 */
import { MMKV } from 'react-native-mmkv';
import type React from 'react';
import { useCallback, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const storage = new MMKV({ id: 'halftone-settings' });
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

// ---------------------------------------------------------------------------
// DJ voice provider — stored in AsyncStorage, read by DJScreen
// ---------------------------------------------------------------------------
type DJVoiceProvider = 'browser' | 'elevenlabs' | 'off';

const DJ_VOICE_KEY = '@halftone/dj-voice-provider';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function SettingsScreen() {
  const { theme, choice, setTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [djVoice, setDJVoice] = useState<DJVoiceProvider>('browser');

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  const handleDJVoiceChange = useCallback((provider: DJVoiceProvider) => {
    setDJVoice(provider);
    try {
      storage.set(DJ_VOICE_KEY, provider);
    } catch {
      // Non-fatal; voice preference is cosmetic
    }
  }, []);

  const themeLabel =
    choice === 'dark' ? 'Dark — Press Black' : choice === 'light' ? 'Light — Newsprint' : 'System';

  const cycleTheme = useCallback(() => {
    const next: 'light' | 'dark' | 'system' =
      choice === 'system' ? 'light' : choice === 'light' ? 'dark' : 'system';
    setTheme(next);
  }, [choice, setTheme]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: paper }]}
      contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Page title ─────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.pageTitle, { color: ink }]}>Settings</Text>
      </View>

      {/* ── Music Sources ─────────────────────────────────────────── */}
      <Section label="Music Sources" isDark={isDark}>
        <Row
          label="Apple Music"
          sub="Connect your subscription"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Subsonic server"
          sub="Self-hosted library"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Internet Archive"
          sub="Free concerts and recordings"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── Audio ─────────────────────────────────────────────────── */}
      <Section label="Audio" isDark={isDark}>
        <Row
          label="Equalizer"
          sub="10-band parametric EQ"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row label="Crossfade" sub="0 seconds" onPress={() => {}} isDark={isDark} ink={ink} />
        <Row
          label="Volume normalization"
          sub="ReplayGain / EBU R128"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Stem isolation"
          sub="Vocals / Drums / Bass / Other"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── Visualizer ────────────────────────────────────────────── */}
      <Section label="Visualizer" isDark={isDark}>
        <Row
          label="Canvas style"
          sub="Fields (Perlin drift)"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row label="Particle density" sub="Medium" onPress={() => {}} isDark={isDark} ink={ink} />
        <Row
          label="Color mode"
          sub="Adaptive (from album art)"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── DJ ────────────────────────────────────────────────────── */}
      <Section label="DJ" isDark={isDark}>
        {/* Voice provider toggle — 3-way: Browser / ElevenLabs / Off */}
        <View style={styles.djVoiceSection}>
          <Text
            style={[
              styles.djVoiceLabel,
              { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
            ]}
          >
            Voice provider
          </Text>
          <View style={styles.djVoiceToggleRow}>
            {(['browser', 'elevenlabs', 'off'] as DJVoiceProvider[]).map((provider) => {
              const isActive = djVoice === provider;
              const label =
                provider === 'browser'
                  ? 'Browser'
                  : provider === 'elevenlabs'
                    ? 'ElevenLabs'
                    : 'Off';
              return (
                <TouchableOpacity
                  key={provider}
                  style={[
                    styles.djVoiceOption,
                    {
                      backgroundColor: isActive
                        ? isDark
                          ? colors.newsprint
                          : colors.pressBlack
                        : 'transparent',
                      borderColor: isActive
                        ? 'transparent'
                        : isDark
                          ? 'rgba(244,239,230,0.15)'
                          : 'rgba(11,10,7,0.15)',
                    },
                  ]}
                  onPress={() => handleDJVoiceChange(provider)}
                  activeOpacity={0.8}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`DJ voice: ${label}`}
                >
                  <Text
                    style={[
                      styles.djVoiceOptionLabel,
                      {
                        color: isActive
                          ? isDark
                            ? colors.pressBlack
                            : colors.newsprint
                          : isDark
                            ? 'rgba(244,239,230,0.5)'
                            : 'rgba(11,10,7,0.5)',
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {djVoice === 'elevenlabs' && (
            <Text
              style={[
                styles.djVoiceHint,
                { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
              ]}
            >
              ElevenLabs API key required. Add in Account settings.
            </Text>
          )}
        </View>
        <Row label="DJ persona" sub="Default" onPress={() => {}} isDark={isDark} ink={ink} last />
      </Section>

      {/* ── Notifications ─────────────────────────────────────────── */}
      <Section label="Notifications" isDark={isDark}>
        <Row
          label="New mixes"
          sub="Daily curator picks"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Friend shares"
          sub="When someone shares a track with you"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Editorial drops"
          sub="New articles and features"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── Appearance ────────────────────────────────────────────── */}
      <Section label="Appearance" isDark={isDark}>
        <Row label="Theme" sub={themeLabel} onPress={cycleTheme} isDark={isDark} ink={ink} />
        <Row
          label="Reduce motion"
          sub="Follows system setting"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── Account ───────────────────────────────────────────────── */}
      <Section label="Account" isDark={isDark}>
        <Row label="Sign in" onPress={() => {}} isDark={isDark} ink={ink} />
        <Row
          label="Export my data"
          sub="GDPR / CCPA"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Delete account"
          sub="Permanent. We'll miss the music you played."
          onPress={() =>
            Alert.alert('Delete account', "Gone. We'll miss the music you played.", [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive' },
            ])
          }
          isDark={isDark}
          ink={colors.hotCoral}
          last
        />
      </Section>

      {/* ── Privacy ───────────────────────────────────────────────── */}
      <Section label="Privacy" isDark={isDark}>
        <Row
          label="Analytics"
          sub="Aggregate, anonymous listening stats"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Crash reports"
          sub="Sent automatically"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── About ─────────────────────────────────────────────────── */}
      <Section label="About" isDark={isDark}>
        <Row
          label="Changelog"
          sub="What's new in this release"
          onPress={() => Linking.openURL('https://halftone.fm/changelog')}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Open-source licenses"
          onPress={() => Linking.openURL('https://halftone.fm/licenses')}
          isDark={isDark}
          ink={ink}
        />
        <Row
          label="Website"
          sub="halftone.fm"
          onPress={() => Linking.openURL('https://halftone.fm')}
          isDark={isDark}
          ink={ink}
          last
        />
      </Section>

      {/* ── Version folio ─────────────────────────────────────────── */}
      <Text
        style={[
          styles.version,
          { color: isDark ? 'rgba(244,239,230,0.18)' : 'rgba(11,10,7,0.18)' },
        ]}
      >
        Halftone 1.0.0 · fm.halftone.app
      </Text>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
function Section({
  label,
  isDark,
  children,
}: {
  label: string;
  isDark: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text
        style={[
          styles.sectionLabel,
          { color: isDark ? 'rgba(244,239,230,0.32)' : 'rgba(11,10,7,0.32)' },
        ]}
      >
        {label.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionBody,
          {
            backgroundColor: isDark ? 'rgba(244,239,230,0.04)' : 'rgba(11,10,7,0.03)',
            borderColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.07)',
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function Row({
  label,
  sub,
  onPress,
  isDark,
  ink,
  last,
}: {
  label: string;
  sub?: string;
  onPress: () => void;
  isDark: boolean;
  ink: string;
  last?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: isDark ? 'rgba(244,239,230,0.07)' : 'rgba(11,10,7,0.07)',
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: ink }]}>{label}</Text>
        {sub ? (
          <Text
            style={[
              styles.rowSub,
              { color: isDark ? 'rgba(244,239,230,0.38)' : 'rgba(11,10,7,0.38)' },
            ]}
          >
            {sub}
          </Text>
        ) : null}
      </View>
      <Text
        style={[
          styles.chevron,
          { color: isDark ? 'rgba(244,239,230,0.18)' : 'rgba(11,10,7,0.18)' },
        ]}
      >
        ›
      </Text>
    </TouchableOpacity>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
  },
  pageTitle: {
    fontFamily: typography.bodySemibold,
    fontSize: 28,
    letterSpacing: -0.8,
  },

  section: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[6],
  },
  sectionLabel: {
    fontFamily: typography.mono,
    fontSize: 10,
    letterSpacing: 1.2,
    marginBottom: spacing[2],
  },
  sectionBody: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    minHeight: 52, // comfortable at both 375pt and 430pt
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: typography.body,
    fontSize: 16,
  },
  rowSub: {
    fontFamily: typography.body,
    fontSize: 12,
  },
  chevron: {
    fontFamily: typography.body,
    fontSize: 20,
  },

  // DJ voice toggle
  djVoiceSection: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    gap: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(244,239,230,0.07)',
  },
  djVoiceLabel: {
    fontFamily: typography.mono,
    fontSize: 10,
    letterSpacing: 1.0,
    textTransform: 'uppercase',
  },
  djVoiceToggleRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  djVoiceOption: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: spacing[2] + 2,
    alignItems: 'center',
  },
  djVoiceOptionLabel: {
    fontFamily: typography.body,
    fontSize: 14,
  },
  djVoiceHint: {
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 17,
  },

  version: {
    fontFamily: typography.mono,
    fontSize: 10,
    textAlign: 'center',
    paddingVertical: spacing[6],
    letterSpacing: 0.5,
  },
});
