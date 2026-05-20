/**
 * ThemeProvider — paper/dark/system theme for mobile.
 * DESIGN_MANIFESTO §3: "the canonical surface is whatever the current track says it should be".
 * Default: paper (Newsprint #F4EFE6). Dark: Press Black (#0B0A07).
 */
import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { ColorSchemeName } from 'react-native';
import { MMKV } from 'react-native-mmkv';

type ThemeChoice = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  theme: ResolvedTheme;
  choice: ThemeChoice;
  setTheme: (choice: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  choice: 'system',
  setTheme: () => {},
});

const storage = new MMKV({ id: 'halftone-prefs' });

export function ThemeProvider({
  children,
  colorScheme,
}: {
  children: ReactNode;
  colorScheme: ColorSchemeName;
}) {
  const [choice, setChoiceState] = useState<ThemeChoice>(
    () => (storage.getString('theme') as ThemeChoice) ?? 'system',
  );

  const resolved: ResolvedTheme =
    choice === 'system' ? (colorScheme === 'dark' ? 'dark' : 'light') : choice;

  const setTheme = (c: ThemeChoice) => {
    setChoiceState(c);
    storage.set('theme', c);
  };

  return (
    <ThemeContext.Provider value={{ theme: resolved, choice, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
