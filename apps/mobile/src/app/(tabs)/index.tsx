import { Image } from 'expo-image';
import { router } from 'expo-router';
/**
 * Home tab — Editorial magazine-cover layout.
 * DESIGN_MANIFESTO §6C: "editorial Home — single curator-selected hero takes 70%
 * of the viewport, magazine-cover style."
 * No infinite-scroll algo feed. No "Made for You" wall.
 */
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { currentTrack } = usePlayerStore();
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
      {/* Header — Söhne wordmark, calm, mono folio */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.wordmark, { color: ink }]}>Halftone</Text>
        <Text
          style={[styles.folio, { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' }]}
        >
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
        </Text>
      </View>

      {/* Hero — 70% of viewport, magazine-cover style */}
      <View style={styles.hero}>
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => router.push('/now-playing')}
          style={styles.heroCard}
        >
          <View style={[styles.heroImagePlaceholder, { backgroundColor: colors.bruise }]}>
            {/* Album art fills this — Image from expo-image for performance */}
            <View style={styles.heroGradient} />
          </View>
          {/* Hero typeset — PP Editorial New, cropped off edge */}
          <View style={styles.heroText}>
            <Text style={styles.heroLabel} numberOfLines={1}>
              Today's Halftone
            </Text>
            <Text
              style={styles.heroTitle}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              Music for your{'\n'}state of mind.
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Editorial shelf — "Continue listening" */}
      {currentTrack && (
        <View style={styles.shelf}>
          <Text
            style={[
              styles.shelfLabel,
              { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
            ]}
          >
            CONTINUE
          </Text>
          <TouchableOpacity
            style={[
              styles.continueCard,
              { backgroundColor: isDark ? 'rgba(244,239,230,0.06)' : 'rgba(11,10,7,0.04)' },
            ]}
            activeOpacity={0.85}
            onPress={() => router.push('/now-playing')}
          >
            <View style={[styles.continueThumbnail, { backgroundColor: colors.cobalt }]} />
            <View style={styles.continueText}>
              <Text style={[styles.continueTitle, { color: ink }]} numberOfLines={1}>
                {currentTrack.title}
              </Text>
              <Text
                style={[
                  styles.continueArtist,
                  { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
                ]}
                numberOfLines={1}
              >
                {currentTrack.artist}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Connect prompt if no providers — editorial empty state */}
      {!currentTrack && (
        <View style={styles.shelf}>
          <Text
            style={[
              styles.shelfLabel,
              { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
            ]}
          >
            START HERE
          </Text>
          <TouchableOpacity
            style={[
              styles.connectCard,
              { borderColor: isDark ? 'rgba(244,239,230,0.15)' : 'rgba(11,10,7,0.15)' },
            ]}
            activeOpacity={0.85}
            onPress={() => router.push('/onboarding')}
          >
            <Text style={[styles.connectTitle, { color: ink }]}>Connect Apple Music.</Text>
            <Text
              style={[
                styles.connectSub,
                { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
              ]}
            >
              One tap. Your library, instantly.
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Internet Archive editorial shelf */}
      <View style={styles.shelf}>
        <Text
          style={[
            styles.shelfLabel,
            { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
          ]}
        >
          FROM THE ARCHIVE
        </Text>
        <Text
          style={[
            styles.archiveEditorial,
            { color: isDark ? 'rgba(244,239,230,0.7)' : 'rgba(11,10,7,0.7)' },
          ]}
        >
          Live concerts, rare sessions, and field recordings from the Internet Archive. The good
          stuff the algorithm never finds.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[4],
  },
  wordmark: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 22,
    letterSpacing: -0.5,
  },
  folio: {
    fontFamily: 'FraktionMono',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  hero: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[8],
  },
  heroCard: {
    borderRadius: 4,
    overflow: 'hidden',
    aspectRatio: 4 / 5,
  },
  heroImagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 4,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11,10,7,0.35)',
  },
  heroText: {
    position: 'absolute',
    bottom: spacing[6],
    left: spacing[5],
    right: spacing[5],
  },
  heroLabel: {
    fontFamily: 'FraktionMono',
    fontSize: 11,
    letterSpacing: 1.2,
    color: 'rgba(244,239,230,0.7)',
    marginBottom: spacing[2],
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 42,
    lineHeight: 46,
    color: colors.newsprint,
    letterSpacing: -0.5,
  },
  shelf: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[8],
  },
  shelfLabel: {
    fontFamily: 'FraktionMono',
    fontSize: 10,
    letterSpacing: 1.4,
    marginBottom: spacing[3],
  },
  continueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 4,
    padding: spacing[4],
    gap: spacing[3],
  },
  continueThumbnail: {
    width: 52,
    height: 52,
    borderRadius: 3,
  },
  continueText: {
    flex: 1,
    gap: 3,
  },
  continueTitle: {
    fontFamily: 'SoehneHalbfett',
    fontSize: 16,
    letterSpacing: -0.2,
  },
  continueArtist: {
    fontFamily: 'SohneBuch',
    fontSize: 13,
  },
  connectCard: {
    borderWidth: 1,
    borderRadius: 4,
    padding: spacing[5],
    gap: spacing[2],
  },
  connectTitle: {
    fontFamily: 'EditorialNewItalic',
    fontSize: 24,
    letterSpacing: -0.3,
  },
  connectSub: {
    fontFamily: 'SohneBuch',
    fontSize: 14,
  },
  archiveEditorial: {
    fontFamily: 'SohneBuch',
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.1,
  },
});
