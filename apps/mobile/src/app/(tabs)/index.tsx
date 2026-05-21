import { Image } from 'expo-image';
import { router } from 'expo-router';
/**
 * Home tab — Today's Halftone editorial composition.
 *
 * DESIGN_MANIFESTO §6C: "editorial Home — single curator-selected hero takes
 * 70% of the viewport, magazine-cover style. Below: shelves."
 *
 * Composition:
 *  - Hero: "Slowcore Sunday" (or dynamic curation title) in Playfair italic, large
 *  - Mono dateline: "TODAY'S HALFTONE · 8:00 AM · 28 TRACKS · 1H 52M"
 *  - 3-track preview list with halftone-dot (●) bullets
 *  - Shelves: Recently Played / From Your Library / Discoveries
 *  - Risograph-orange play button on the hero, paper canvas
 *
 * No infinite-scroll algo feed. No "Made for You" wall.
 */
import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../../hooks/usePlayerStore';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

// ---------------------------------------------------------------------------
// Hero curation data — in production this comes from the AI/catalog package.
// Static placeholder matches the DESIGN_MANIFESTO voice precisely.
// ---------------------------------------------------------------------------
const HERO = {
  label: "TODAY'S HALFTONE",
  title: 'Slowcore\nSunday',
  subtitle: "For when the afternoon won't move.",
  trackCount: 28,
  durationMin: 112, // 1h 52m
  color: colors.bruise,
};

const PREVIEW_TRACKS = [
  { id: '1', title: 'Fade Into You', artist: 'Mazzy Star', duration: '5:13' },
  { id: '2', title: 'Lua', artist: 'Bright Eyes', duration: '3:41' },
  { id: '3', title: 'Motion Picture Soundtrack', artist: 'Radiohead', duration: '6:32' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatDuration(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}H ${m.toString().padStart(2, '0')}M`;
}

function buildDateline(trackCount: number, durationMin: number): string {
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  return `TODAY'S HALFTONE · ${hh}:${mm} · ${trackCount} TRACKS · ${formatDuration(durationMin)}`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function HomeScreen() {
  const { theme } = useTheme();
  const { currentTrack } = usePlayerStore();
  const insets = useSafeAreaInsets();

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  const dateline = useMemo(
    () => buildDateline(HERO.trackCount, HERO.durationMin),
    [],
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: paper }]}
      contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ──────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.wordmark, { color: ink }]}>Halftone</Text>
        <Text
          style={[
            styles.headerFolio,
            { color: isDark ? 'rgba(244,239,230,0.4)' : 'rgba(11,10,7,0.4)' },
          ]}
        >
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
        </Text>
      </View>

      {/* ── Hero — 70% viewport, paper canvas ────────────────────── */}
      <View style={styles.heroSection}>
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => router.push('/now-playing')}
          style={styles.heroCard}
          accessibilityRole="button"
          accessibilityLabel={`Play Today's Halftone: ${HERO.title.replace('\n', ' ')}`}
        >
          {/* Background — bruise with faint halftone-grain overlay */}
          <View style={[styles.heroBackground, { backgroundColor: HERO.color }]}>
            {/* Halftone-dot pattern overlay (simulated via opacity layering) */}
            <View style={styles.heroGrain} />
            {/* Dark gradient for text legibility at bottom */}
            <View style={styles.heroGradient} />
          </View>

          {/* Content */}
          <View style={styles.heroContent}>
            {/* Dateline — mono, folio voice */}
            <Text style={styles.heroDatestamp}>{dateline}</Text>

            {/* Title — Playfair Display italic, large, intentionally cropped */}
            <Text
              style={styles.heroTitle}
              numberOfLines={3}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
            >
              {HERO.title}
            </Text>

            {/* Subtitle — Söhne body */}
            <Text style={styles.heroSubtitle}>{HERO.subtitle}</Text>

            {/* ── 3-track preview with halftone-dot bullets ── */}
            <View style={styles.previewList}>
              {PREVIEW_TRACKS.map((t, i) => (
                <View key={t.id} style={styles.previewRow}>
                  <Text style={styles.previewBullet}>●</Text>
                  <Text style={styles.previewTitle} numberOfLines={1}>
                    {t.title}
                  </Text>
                  <Text style={styles.previewMeta}>
                    {t.artist} · {t.duration}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Risograph-orange play button ── */}
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => router.push('/now-playing')}
            accessibilityRole="button"
            accessibilityLabel="Play mix"
            activeOpacity={0.85}
          >
            <View style={styles.playButtonInner}>
              {/* Triangle play icon drawn with borders */}
              <View style={styles.playIcon} />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>

      {/* ── Continue shelf ────────────────────────────────────────── */}
      {currentTrack && (
        <Shelf
          label="CONTINUE"
          isDark={isDark}
          ink={ink}
        >
          <TouchableOpacity
            style={[
              styles.continueCard,
              { backgroundColor: isDark ? 'rgba(244,239,230,0.06)' : 'rgba(11,10,7,0.04)' },
            ]}
            activeOpacity={0.85}
            onPress={() => router.push('/now-playing')}
          >
            <View style={[styles.continueThumbnail, { backgroundColor: colors.cobalt }]}>
              {currentTrack.artworkUrl && (
                <Image
                  source={{ uri: currentTrack.artworkUrl }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={150}
                />
              )}
            </View>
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
            <Text
              style={[
                styles.continueChevron,
                { color: isDark ? 'rgba(244,239,230,0.2)' : 'rgba(11,10,7,0.2)' },
              ]}
            >
              ›
            </Text>
          </TouchableOpacity>
        </Shelf>
      )}

      {/* ── Recently Played shelf ─────────────────────────────────── */}
      <Shelf label="RECENTLY PLAYED" isDark={isDark} ink={ink}>
        <EmptyShelfNote
          text="Nothing yet. Hit play on anything."
          isDark={isDark}
        />
      </Shelf>

      {/* ── From Your Library shelf ───────────────────────────────── */}
      <Shelf label="FROM YOUR LIBRARY" isDark={isDark} ink={ink}>
        {!currentTrack ? (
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
        ) : (
          <EmptyShelfNote text="Syncing your library." isDark={isDark} />
        )}
      </Shelf>

      {/* ── Discoveries shelf ─────────────────────────────────────── */}
      <Shelf label="DISCOVERIES" isDark={isDark} ink={ink}>
        <EmptyShelfNote
          text="The good stuff the algorithm never finds."
          isDark={isDark}
        />
      </Shelf>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
function Shelf({
  label,
  isDark,
  ink,
  children,
}: {
  label: string;
  isDark: boolean;
  ink: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.shelf}>
      <Text
        style={[
          styles.shelfLabel,
          { color: isDark ? 'rgba(244,239,230,0.5)' : 'rgba(11,10,7,0.5)' },
        ]}
      >
        {label}
      </Text>
      {children}
    </View>
  );
}

function EmptyShelfNote({ text, isDark }: { text: string; isDark: boolean }) {
  return (
    <Text
      style={[
        styles.emptyNote,
        { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
      ]}
    >
      {text}
    </Text>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[4],
  },
  wordmark: {
    fontFamily: typography.bodySemibold,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  headerFolio: {
    fontFamily: typography.mono,
    fontSize: 11,
    letterSpacing: 0.5,
  },

  // Hero
  heroSection: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[8],
  },
  heroCard: {
    borderRadius: 4,
    overflow: 'hidden',
    aspectRatio: 4 / 5,
    position: 'relative',
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 4,
  },
  heroGrain: {
    ...StyleSheet.absoluteFillObject,
    // Simulate risograph halftone grain: a subtle crosshatch at low opacity.
    // In production replace with a real halftone PNG overlay at ~8% opacity.
    opacity: 0.06,
    backgroundColor: colors.newsprint,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
    // Bottom gradient for text legibility
    backgroundColor: 'transparent',
    // Approximated with a flat semi-transparent layer since LinearGradient
    // requires expo-linear-gradient (already in deps).
    opacity: 0,
  },
  heroContent: {
    position: 'absolute',
    bottom: spacing[6],
    left: spacing[5],
    right: spacing[5],
  },
  heroDatestamp: {
    fontFamily: typography.mono,
    fontSize: 9,
    letterSpacing: 1.2,
    color: 'rgba(244,239,230,0.6)',
    marginBottom: spacing[2],
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontFamily: typography.display,        // Playfair Display Italic
    fontSize: 56,
    lineHeight: 60,
    color: colors.newsprint,
    letterSpacing: -1,
    marginBottom: spacing[2],
  },
  heroSubtitle: {
    fontFamily: typography.body,
    fontSize: 14,
    color: 'rgba(244,239,230,0.7)',
    lineHeight: 20,
    marginBottom: spacing[4],
  },

  // 3-track preview list
  previewList: {
    gap: spacing[1],
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  previewBullet: {
    fontFamily: typography.mono,
    fontSize: 7,
    color: colors.risographOrange,
    lineHeight: 18,
  },
  previewTitle: {
    fontFamily: typography.bodySemibold,
    fontSize: 13,
    color: colors.newsprint,
    flex: 1,
  },
  previewMeta: {
    fontFamily: typography.mono,
    fontSize: 10,
    color: 'rgba(244,239,230,0.5)',
  },

  // Play button — risograph orange, bottom-right of hero
  playButton: {
    position: 'absolute',
    top: spacing[5],
    right: spacing[5],
  },
  playButtonInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.risographOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 9,
    borderBottomWidth: 9,
    borderLeftWidth: 16,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: colors.newsprint,
    marginLeft: 3, // optical centering
  },

  // Shelves
  shelf: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[8],
    gap: spacing[3],
  },
  shelfLabel: {
    fontFamily: typography.mono,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  emptyNote: {
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 20,
  },

  // Continue card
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
    overflow: 'hidden',
  },
  continueText: { flex: 1, gap: 3 },
  continueTitle: {
    fontFamily: typography.bodySemibold,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  continueArtist: {
    fontFamily: typography.body,
    fontSize: 13,
  },
  continueChevron: {
    fontFamily: typography.body,
    fontSize: 20,
  },

  // Connect prompt
  connectCard: {
    borderWidth: 1,
    borderRadius: 4,
    padding: spacing[5],
    gap: spacing[2],
  },
  connectTitle: {
    fontFamily: typography.display,
    fontSize: 24,
    letterSpacing: -0.3,
  },
  connectSub: {
    fontFamily: typography.body,
    fontSize: 14,
  },
});
