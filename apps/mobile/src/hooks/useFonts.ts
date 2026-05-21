/**
 * useFonts — loads all Halftone brand typefaces.
 *
 * DESIGN_MANIFESTO §4: PP Editorial New, PP Neue Machina, Söhne, PP Fraktion Mono.
 *
 * CREDENTIAL GAP: All four font families require paid licenses from:
 * - PP Editorial New: Pangram Pangram (pangrampangram.com)
 * - PP Neue Machina: Pangram Pangram (pangrampangram.com)
 * - Söhne: Klim Type Foundry (klim.co.nz)
 * - PP Fraktion Mono: Pangram Pangram (pangrampangram.com)
 *
 * For now we load the font files from ./assets/fonts/ — drop the licensed
 * .otf / .ttf files into that directory and the app will pick them up.
 * System font fallbacks are used until licenses are purchased.
 *
 * The splash screen must be kept up by the app root (expo-router _layout.tsx)
 * by calling SplashScreen.preventAutoHideAsync() and hiding once this returns true.
 */
import { useEffect, useRef, useState } from 'react';
import { useFonts as useExpoFonts } from 'expo-font';

/** How long we wait before giving up on fonts and showing the app anyway. */
const FONT_TIMEOUT_MS = 3000;

/**
 * Returns `true` once fonts are loaded (or after a 3-second fallback timeout).
 *
 * The caller is responsible for holding the splash screen until this returns
 * true — call SplashScreen.preventAutoHideAsync() in the root layout and hide
 * once fontsReady is truthy.
 */
export function useFonts(): boolean {
  const [fontsLoaded, fontError] = useExpoFonts({
    EditorialNew: require('../../assets/fonts/PPEditorialNew-Regular.otf'),
    EditorialNewItalic: require('../../assets/fonts/PPEditorialNew-Italic.otf'),
    NeueMachina: require('../../assets/fonts/PPNeueMachina-Regular.otf'),
    NeueMachinaUltrabold: require('../../assets/fonts/PPNeueMachina-Ultrabold.otf'),
    SohneBuch: require('../../assets/fonts/Soehne-Buch.otf'),
    SoehneHalbfett: require('../../assets/fonts/Soehne-Halbfett.otf'),
    SoehneBreitHalbfett: require('../../assets/fonts/Soehne-BreitHalbfett.otf'),
    FraktionMono: require('../../assets/fonts/PPFraktionMono-Regular.otf'),
  });

  // Fallback: if fonts haven't resolved within FONT_TIMEOUT_MS, unblock the app
  // so a missing/corrupt font file doesn't brick the launch.
  const [timedOut, setTimedOut] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => setTimedOut(true), FONT_TIMEOUT_MS);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const ready = fontsLoaded || Boolean(fontError) || timedOut;

  // Clear the timeout early when fonts resolve before deadline.
  useEffect(() => {
    if (ready && timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [ready]);

  return ready;
}
