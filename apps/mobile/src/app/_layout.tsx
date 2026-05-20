import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
/**
 * Root layout — Expo Router entry point.
 * Sets up:
 * - GestureHandlerRootView (required for RNGH v2)
 * - SafeAreaProvider
 * - Audio service initialization (react-native-track-player)
 * - Halftone design tokens (font loading)
 * - Navigation theming (paper canvas, brand colors)
 */
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from '../hooks/useFonts';
import { OfflineProvider } from '../providers/OfflineProvider';
import { ThemeProvider } from '../providers/ThemeProvider';
import { TrackPlayerProvider } from '../providers/TrackPlayerProvider';
import { colors } from '../utils/tokens';

export const unstable_settings = {
  // Ensure tabs are the initial route
  initialRouteName: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const fontsLoaded = useFonts();

  // Fonts not loaded yet — return null (Expo Router handles splash screen)
  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ThemeProvider colorScheme={colorScheme}>
          <TrackPlayerProvider>
            <OfflineProvider>
              <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: {
                    backgroundColor: colorScheme === 'dark' ? colors.pressBlack : colors.newsprint,
                  },
                  animation: 'fade',
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="now-playing/index"
                  options={{
                    presentation: 'modal',
                    animation: 'slide_from_bottom',
                    gestureEnabled: true,
                    gestureDirection: 'vertical',
                    headerShown: false,
                  }}
                />
                <Stack.Screen
                  name="onboarding/index"
                  options={{
                    presentation: 'fullScreenModal',
                    animation: 'fade',
                    headerShown: false,
                    gestureEnabled: false,
                  }}
                />
              </Stack>
            </OfflineProvider>
          </TrackPlayerProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
