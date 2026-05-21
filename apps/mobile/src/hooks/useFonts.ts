/**
 * useFonts — loads all Halftone brand typefaces.
 *
 * DESIGN_MANIFESTO §4: PP Editorial New, PP Neue Machina, Söhne, PP Fraktion Mono.
 *
 * CREDENTIAL GAP: All four font families require paid licenses. Until those
 * licenses are purchased the app uses best-available Google Fonts substitutes
 * loaded via @expo-google-fonts/* packages:
 *
 *   PP Editorial New   → Playfair Display (serif literary, confident italic)
 *   PP Neue Machina    → Space Grotesk (geometric, slightly techno)
 *   Söhne              → Inter (grotesk, well-spaced, readable at small sizes)
 *   PP Fraktion Mono   → JetBrains Mono (clean mono, editorial caption voice)
 *
 * Once the .otf / .ttf files are licensed and dropped into assets/fonts/ this
 * hook can switch back to expo-font's file-based loader. The font-family names
 * (EditorialNewItalic, SohneBuch, etc.) are kept identical so every consumer
 * needs zero changes.
 *
 * The splash screen must be held by the app root (_layout.tsx) via
 * SplashScreen.preventAutoHideAsync() and hidden once this returns true.
 */
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_700Bold,
  PlayfairDisplay_400Regular_Italic,
  PlayfairDisplay_700Bold_Italic,
} from '@expo-google-fonts/playfair-display';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_700Bold,
  SpaceGrotesk_300Light,
} from '@expo-google-fonts/space-grotesk';
import {
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular,
} from '@expo-google-fonts/jetbrains-mono';
import { useFonts as useExpoFonts } from 'expo-font';
import { useEffect, useRef, useState } from 'react';

/** How long we wait before giving up on fonts and showing the app anyway. */
const FONT_TIMEOUT_MS = 3000;

/**
 * Returns `true` once fonts are loaded (or after a 3-second fallback timeout).
 *
 * Font-family name mapping (same names used by every component):
 *   EditorialNew           → PlayfairDisplay_400Regular
 *   EditorialNewItalic     → PlayfairDisplay_400Regular_Italic
 *   NeueMachina            → SpaceGrotesk_400Regular
 *   NeueMachinaUltrabold   → SpaceGrotesk_700Bold
 *   SohneBuch / SoehneBook → Inter_400Regular
 *   SoehneHalbfett         → Inter_600SemiBold
 *   SoehneBreitHalbfett    → Inter_700Bold
 *   FraktionMono           → JetBrainsMono_400Regular
 */
export function useFonts(): boolean {
  const [fontsLoaded, fontError] = useExpoFonts({
    // Display (PP Editorial New substitute)
    EditorialNew: PlayfairDisplay_400Regular,
    EditorialNewItalic: PlayfairDisplay_400Regular_Italic,
    EditorialNewBold: PlayfairDisplay_700Bold,
    EditorialNewBoldItalic: PlayfairDisplay_700Bold_Italic,

    // Machine (PP Neue Machina substitute)
    NeueMachina: SpaceGrotesk_400Regular,
    NeueMachinaUltrabold: SpaceGrotesk_700Bold,
    NeueMachinaLight: SpaceGrotesk_300Light,

    // Body (Söhne substitute)
    SohneBuch: Inter_400Regular,
    SoehneBook: Inter_400Regular,   // alias used in some components
    SoehneHalbfett: Inter_600SemiBold,
    SoehneBreitHalbfett: Inter_700Bold,

    // Mono (PP Fraktion Mono substitute)
    FraktionMono: JetBrainsMono_400Regular,
  });

  // Fallback: if fonts haven't resolved within FONT_TIMEOUT_MS, unblock the
  // app so a missing / corrupt font file doesn't brick the launch.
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
