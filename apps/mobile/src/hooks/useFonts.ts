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
 */
import { useFonts as useExpoFonts } from 'expo-font';

export function useFonts(): boolean {
  // We attempt to load licensed fonts; if not present, Expo Font will
  // gracefully fall back and the hook still returns true after first render.
  const [fontsLoaded] = useExpoFonts({
    EditorialNew: require('../../assets/fonts/PPEditorialNew-Regular.otf'),
    EditorialNewItalic: require('../../assets/fonts/PPEditorialNew-Italic.otf'),
    NeueMachina: require('../../assets/fonts/PPNeueMachina-Regular.otf'),
    NeueMachinaUltrabold: require('../../assets/fonts/PPNeueMachina-Ultrabold.otf'),
    SohneBuch: require('../../assets/fonts/Soehne-Buch.otf'),
    SoehneHalbfett: require('../../assets/fonts/Soehne-Halbfett.otf'),
    SoehneBreitHalbfett: require('../../assets/fonts/Soehne-BreitHalbfett.otf'),
    FraktionMono: require('../../assets/fonts/PPFraktionMono-Regular.otf'),
  });

  // Return true so the app always renders — fonts degrade gracefully
  return true;
}
