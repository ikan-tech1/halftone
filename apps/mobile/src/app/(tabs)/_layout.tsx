/**
 * Bottom tab navigator — 5 tabs: Home / Search / Library / DJ / Settings.
 *
 * Design: DESIGN_MANIFESTO §9 — "chrome is calm so content can shout".
 * Tab bar is monochromatic, Söhne labels, 48px icon touch targets.
 * The mini-player floats above the tab bar via absolute positioning.
 */
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabBarIcon } from '../../components/layout/TabBarIcon';
import { MiniPlayer } from '../../components/player/MiniPlayer';
import { useTheme } from '../../providers/ThemeProvider';
import { colors } from '../../utils/tokens';

export default function TabLayout() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const tabBarHeight = 56 + insets.bottom;

  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: theme === 'dark' ? colors.pressBlack : colors.newsprint,
            borderTopWidth: 1,
            borderTopColor: theme === 'dark' ? 'rgba(244,239,230,0.08)' : 'rgba(11,10,7,0.08)',
            height: tabBarHeight,
            paddingBottom: insets.bottom,
            paddingTop: 8,
            // Calm chrome — no shadows, just a thin rule
            ...Platform.select({
              ios: { shadowOpacity: 0 },
              android: { elevation: 0 },
            }),
          },
          tabBarActiveTintColor: theme === 'dark' ? colors.newsprint : colors.pressBlack,
          tabBarInactiveTintColor:
            theme === 'dark' ? 'rgba(244,239,230,0.35)' : 'rgba(11,10,7,0.35)',
          tabBarLabelStyle: {
            // Söhne Buch equivalent via system font weight
            fontSize: 10,
            fontFamily: 'SoehneBook',
            letterSpacing: 0.4,
            marginTop: 2,
          },
          tabBarIconStyle: {
            marginBottom: 0,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name="home" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name="search" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Library',
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name="library" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="dj"
          options={{
            title: 'DJ',
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name="dj" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name="settings" color={color} focused={focused} />
            ),
          }}
        />
      </Tabs>

      {/* Mini-player floats above the tab bar — the gesture origin point */}
      <MiniPlayer tabBarHeight={tabBarHeight} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
