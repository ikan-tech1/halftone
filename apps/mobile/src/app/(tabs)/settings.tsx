/**
 * Settings tab — all prefs in one flat list.
 * DESIGN_MANIFESTO §9: "Settings — hold the grid."
 */
import type React from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

export default function SettingsScreen() {
  const { theme, choice, setTheme } = useTheme();
  const insets = useSafeAreaInsets();

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: paper }]}
      contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.title, { color: ink }]}>Settings</Text>
      </View>

      {/* Music sources */}
      <SettingsSection label="Music Sources">
        <SettingsRow
          label="Apple Music"
          sub="Connect your subscription"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <SettingsRow
          label="Subsonic server"
          sub="Self-hosted library"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <SettingsRow
          label="Internet Archive"
          sub="Free concerts and recordings"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </SettingsSection>

      {/* Audio */}
      <SettingsSection label="Audio">
        <SettingsRow
          label="Equalizer"
          sub="10-band parametric EQ"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <SettingsRow
          label="Crossfade"
          sub="0 seconds"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <SettingsRow
          label="Volume normalization"
          sub="ReplayGain / EBU R128"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </SettingsSection>

      {/* Offline */}
      <SettingsSection label="Offline">
        <SettingsRow
          label="Download on Wi-Fi only"
          sub="Saves mobile data"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
        />
        <SettingsRow
          label="Today's Halftone auto-download"
          sub="Daily curated mix cached overnight"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </SettingsSection>

      {/* Appearance */}
      <SettingsSection label="Appearance">
        <SettingsRow
          label="Theme"
          sub={
            choice === 'dark'
              ? 'Dark — Press Black'
              : choice === 'light'
                ? 'Light — Newsprint'
                : 'System'
          }
          onPress={() => {
            const next: 'light' | 'dark' | 'system' =
              choice === 'system' ? 'light' : choice === 'light' ? 'dark' : 'system';
            setTheme(next);
          }}
          isDark={isDark}
          ink={ink}
        />
        <SettingsRow
          label="Reduce motion"
          sub="Follows system setting"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </SettingsSection>

      {/* Account */}
      <SettingsSection label="Account">
        <SettingsRow label="Sign in" onPress={() => {}} isDark={isDark} ink={ink} />
        <SettingsRow label="Privacy" onPress={() => {}} isDark={isDark} ink={ink} />
        <SettingsRow
          label="Export my data"
          sub="GDPR / CCPA"
          onPress={() => {}}
          isDark={isDark}
          ink={ink}
          last
        />
      </SettingsSection>

      {/* Version */}
      <Text
        style={[styles.version, { color: isDark ? 'rgba(244,239,230,0.2)' : 'rgba(11,10,7,0.2)' }]}
      >
        Halftone 1.0.0 · fm.halftone.app
      </Text>
    </ScrollView>
  );
}

function SettingsSection({ label, children }: { label: string; children: React.ReactNode }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <View style={styles.section}>
      <Text
        style={[
          styles.sectionLabel,
          { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
        ]}
      >
        {label.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionBody,
          {
            backgroundColor: isDark ? 'rgba(244,239,230,0.04)' : 'rgba(11,10,7,0.04)',
            borderColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.08)',
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function SettingsRow({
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
          borderBottomColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.08)',
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: ink }]}>{label}</Text>
        {sub && (
          <Text
            style={[
              styles.rowSub,
              { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' },
            ]}
          >
            {sub}
          </Text>
        )}
      </View>
      <Text
        style={[styles.chevron, { color: isDark ? 'rgba(244,239,230,0.2)' : 'rgba(11,10,7,0.2)' }]}
      >
        ›
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
  },
  title: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 28,
    letterSpacing: -0.8,
  },
  section: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[6],
  },
  sectionLabel: {
    fontFamily: 'FraktionMono',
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
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: 'SohneBuch',
    fontSize: 16,
  },
  rowSub: {
    fontFamily: 'SohneBuch',
    fontSize: 12,
  },
  chevron: {
    fontFamily: 'SohneBuch',
    fontSize: 20,
  },
  version: {
    fontFamily: 'FraktionMono',
    fontSize: 10,
    textAlign: 'center',
    paddingVertical: spacing[6],
    letterSpacing: 0.5,
  },
});
