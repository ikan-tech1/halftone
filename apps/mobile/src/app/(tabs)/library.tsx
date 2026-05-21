/**
 * Library tab — magazine grid.
 *
 * DESIGN_MANIFESTO §9: "Library lists — rhythm matters. Hold the grid."
 * But the HERO breaks the grid: italic Editorial New (Playfair italic), large.
 * "Your library." — one expressive line, the rest is rhythm.
 *
 * Composition (matches web sb-library anchor):
 *  - Hero: Playfair italic "Your library." at 52px
 *  - Segmented tabs: Playlists / Albums / Artists / Saved
 *  - Chip filters: By Date / A–Z / By Artist / Liked
 *  - Content: lazy-loaded album wall via Expo Image + blurhash placeholders
 *
 * Lazy-load: expo-image handles cache + blurhash placeholder natively.
 * HALFTONE-TEAM-6: wire tab data to @halftone/catalog library queries.
 */
import { Image } from 'expo-image';
import React, { useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type LibraryTab = 'Playlists' | 'Albums' | 'Artists' | 'Saved';
type LibraryChip = 'By Date' | 'A–Z' | 'By Artist' | 'Liked';

interface LibraryItem {
  id: string;
  title: string;
  subtitle: string;
  artworkUrl?: string;
  // blurhash for placeholder; from Expo Image's built-in blurhash support
  blurhash?: string;
}

// ---------------------------------------------------------------------------
// Placeholder data — replace with catalog query results
// ---------------------------------------------------------------------------
const PLACEHOLDER_ITEMS: LibraryItem[] = []; // empty → shows editorial empty state

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function LibraryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<LibraryTab>('Albums');
  const [activeChip, setActiveChip] = useState<LibraryChip>('By Date');

  const isDark = theme === 'dark';
  const ink = isDark ? colors.newsprint : colors.pressBlack;
  const paper = isDark ? colors.pressBlack : colors.newsprint;

  const tabs: LibraryTab[] = ['Playlists', 'Albums', 'Artists', 'Saved'];
  const chips: LibraryChip[] = ['By Date', 'A–Z', 'By Artist', 'Liked'];

  return (
    <View style={[styles.container, { backgroundColor: paper }]}>
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        {/* Editorial italic hero — one expressive break (§4) */}
        <Text style={[styles.heroTitle, { color: ink }]}>Your library.</Text>
      </View>

      {/* ── Segmented tabs ─────────────────────────────────────────────── */}
      <View style={[styles.tabBar, { borderBottomColor: isDark ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.08)' }]}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab}
            >
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isActive
                      ? ink
                      : isDark
                        ? 'rgba(244,239,230,0.4)'
                        : 'rgba(11,10,7,0.4)',
                  },
                  isActive && styles.tabLabelActive,
                ]}
              >
                {tab}
              </Text>
              {isActive && (
                <View
                  style={[
                    styles.tabUnderline,
                    { backgroundColor: colors.risographOrange },
                  ]}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Chip filters ───────────────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {chips.map((chip) => {
          const isActive = activeChip === chip;
          return (
            <TouchableOpacity
              key={chip}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive
                    ? isDark ? colors.newsprint : colors.pressBlack
                    : 'transparent',
                  borderColor: isActive
                    ? 'transparent'
                    : isDark ? 'rgba(244,239,230,0.15)' : 'rgba(11,10,7,0.15)',
                },
              ]}
              onPress={() => setActiveChip(chip)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filter by ${chip}`}
            >
              <Text
                style={[
                  styles.chipLabel,
                  {
                    color: isActive
                      ? isDark ? colors.pressBlack : colors.newsprint
                      : isDark ? 'rgba(244,239,230,0.55)' : 'rgba(11,10,7,0.55)',
                  },
                ]}
              >
                {chip}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Content ────────────────────────────────────────────────────── */}
      {PLACEHOLDER_ITEMS.length === 0 ? (
        <LibraryEmptyState activeTab={activeTab} isDark={isDark} ink={ink} />
      ) : (
        <AlbumWall
          items={PLACEHOLDER_ITEMS}
          isDark={isDark}
          ink={ink}
          insets={insets}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Album wall — 2-column grid with Expo Image lazy-load + blurhash
// ---------------------------------------------------------------------------
function AlbumWall({
  items,
  isDark,
  ink,
  insets,
}: {
  items: LibraryItem[];
  isDark: boolean;
  ink: string;
  insets: { bottom: number };
}) {
  // Pair items into rows
  const pairs: [LibraryItem, LibraryItem | null][] = [];
  for (let i = 0; i < items.length; i += 2) {
    pairs.push([items[i], items[i + 1] ?? null]);
  }

  return (
    <FlatList
      data={pairs}
      keyExtractor={(_, i) => i.toString()}
      contentContainerStyle={[
        styles.wallGrid,
        { paddingBottom: 120 + insets.bottom },
      ]}
      showsVerticalScrollIndicator={false}
      renderItem={({ item: [left, right] }) => (
        <View style={styles.wallRow}>
          <AlbumCell item={left} isDark={isDark} ink={ink} />
          {right ? (
            <AlbumCell item={right} isDark={isDark} ink={ink} />
          ) : (
            <View style={styles.wallCell} />
          )}
        </View>
      )}
    />
  );
}

function AlbumCell({
  item,
  isDark,
  ink,
}: {
  item: LibraryItem;
  isDark: boolean;
  ink: string;
}) {
  return (
    <TouchableOpacity style={styles.wallCell} activeOpacity={0.85}>
      <Image
        source={item.artworkUrl ? { uri: item.artworkUrl } : undefined}
        style={styles.wallArt}
        contentFit="cover"
        // Expo Image handles blurhash natively — no extra library needed
        placeholder={item.blurhash ?? 'LGFFaXYk^6#M@-5c,1J5@[or[Q6.'}
        transition={200}
        accessibilityLabel={item.title}
      />
      <Text
        style={[styles.wallTitle, { color: ink }]}
        numberOfLines={1}
      >
        {item.title}
      </Text>
      <Text
        style={[
          styles.wallSub,
          { color: isDark ? 'rgba(244,239,230,0.45)' : 'rgba(11,10,7,0.45)' },
        ]}
        numberOfLines={1}
      >
        {item.subtitle}
      </Text>
    </TouchableOpacity>
  );
}

// ---------------------------------------------------------------------------
// Empty state — editorial, canon voice (§7)
// ---------------------------------------------------------------------------
function LibraryEmptyState({
  activeTab,
  isDark,
  ink,
}: {
  activeTab: LibraryTab;
  isDark: boolean;
  ink: string;
}) {
  const messages: Record<LibraryTab, { title: string; sub: string }> = {
    Playlists: {
      title: 'No playlists yet.',
      sub: 'Build one from anything you love.',
    },
    Albums: {
      title: 'No saves yet.',
      sub: 'Press the heart on anything that hits.',
    },
    Artists: {
      title: 'No artists saved.',
      sub: "Follow someone. We'll let you know when they drop something.",
    },
    Saved: {
      title: 'Nothing saved.',
      sub: 'Heart a track and it lands here.',
    },
  };

  const { title, sub } = messages[activeTab];

  return (
    <View style={styles.emptyState}>
      <Text
        style={[
          styles.emptyTitle,
          { color: isDark ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)' },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.emptySub,
          { color: isDark ? 'rgba(244,239,230,0.22)' : 'rgba(11,10,7,0.22)' },
        ]}
      >
        {sub}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[3],
  },
  heroTitle: {
    fontFamily: typography.display,     // Playfair Display Italic — editorial break
    fontSize: 52,
    letterSpacing: -1.5,
    lineHeight: 56,
  },

  // Tab bar
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing[5],
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing[3],
  },
  tab: {
    marginRight: spacing[5],
    paddingBottom: spacing[3],
    position: 'relative',
  },
  tabActive: {},
  tabLabel: {
    fontFamily: typography.body,
    fontSize: 14,
    letterSpacing: 0.1,
  },
  tabLabelActive: {
    fontFamily: typography.bodySemibold,
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },

  // Chip filters
  chipsScroll: {
    flexGrow: 0,
    marginBottom: spacing[4],
  },
  chipsContent: {
    paddingHorizontal: spacing[5],
    gap: spacing[2],
    flexDirection: 'row',
  },
  chip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  chipLabel: {
    fontFamily: typography.body,
    fontSize: 13,
    letterSpacing: 0.2,
  },

  // Album wall grid
  wallGrid: {
    paddingHorizontal: spacing[5],
    gap: spacing[5],
  },
  wallRow: {
    flexDirection: 'row',
    gap: spacing[4],
  },
  wallCell: {
    flex: 1,
    gap: spacing[1],
  },
  wallArt: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 3,
    backgroundColor: colors.bruise,
  },
  wallTitle: {
    fontFamily: typography.bodySemibold,
    fontSize: 13,
    letterSpacing: -0.1,
  },
  wallSub: {
    fontFamily: typography.body,
    fontSize: 12,
  },

  // Empty state
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[8],
  },
  emptyTitle: {
    fontFamily: typography.display,
    fontSize: 26,
    textAlign: 'center',
    lineHeight: 32,
  },
  emptySub: {
    fontFamily: typography.body,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
