/**
 * Nyumba254 Theme
 * Cross-platform theme provider driven by the design-system tokens.
 * Works on web (react-native-web) and React Native / Expo.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { colors as tokens, borderRadius, spacing as spacingTokens } from '@nyumba254/design-system';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  background: string;
  card: string;
  cardForeground: string;
  text: string;
  foreground: string;
  textSecondary: string;
  textTertiary: string;
  mutedForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  muted: string;
  surface: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  success: string;
  successForeground: string;
  warning: string;
  amber: string;
  purple: string;
  info: string;
  overlay: string;
}

export interface Theme {
  dark: boolean;
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacingTokens;
  radius: typeof borderRadius;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
}

const lightColors: ThemeColors = {
  background: tokens.semantic.light.background,
  card: tokens.semantic.light.card,
  cardForeground: tokens.semantic.light['card-foreground'],
  text: tokens.semantic.light.foreground,
  foreground: tokens.semantic.light.foreground,
  textSecondary: tokens.semantic.light['text-secondary'],
  textTertiary: tokens.semantic.light['text-tertiary'],
  mutedForeground: tokens.semantic.light['muted-foreground'],
  primary: tokens.semantic.light.primary,
  primaryForeground: tokens.semantic.light['primary-foreground'],
  secondary: tokens.semantic.light.secondary,
  muted: tokens.semantic.light.muted,
  surface: tokens.semantic.light.surface,
  accent: tokens.semantic.light.accent,
  accentForeground: tokens.semantic.light['accent-foreground'],
  destructive: tokens.semantic.light.destructive,
  destructiveForeground: tokens.semantic.light['destructive-foreground'],
  border: tokens.semantic.light.border,
  input: tokens.semantic.light.input,
  success: tokens.green[600],
  successForeground: '#FFFFFF',
  warning: tokens.gold[500],
  amber: tokens.gold[500],
  purple: tokens.purple[500],
  info: '#0369A1',
  overlay: 'rgba(0,0,0,0.4)',
};

const darkColors: ThemeColors = {
  background: tokens.semantic.dark.background,
  card: tokens.semantic.dark.card,
  cardForeground: tokens.semantic.dark['card-foreground'],
  text: tokens.semantic.dark.foreground,
  foreground: tokens.semantic.dark.foreground,
  textSecondary: tokens.semantic.dark['text-secondary'],
  textTertiary: tokens.semantic.dark['text-tertiary'],
  mutedForeground: tokens.semantic.dark['muted-foreground'],
  primary: tokens.semantic.dark.primary,
  primaryForeground: tokens.semantic.dark['primary-foreground'],
  secondary: tokens.semantic.dark.secondary,
  muted: tokens.semantic.dark.muted,
  surface: tokens.semantic.dark.surface,
  accent: tokens.semantic.dark.accent,
  accentForeground: tokens.semantic.dark['accent-foreground'],
  destructive: tokens.semantic.dark.destructive,
  destructiveForeground: tokens.semantic.dark['destructive-foreground'],
  border: tokens.semantic.dark.border,
  input: tokens.semantic.dark.input,
  success: tokens.green[500],
  successForeground: '#FFFFFF',
  warning: tokens.gold[300],
  amber: tokens.gold[300],
  purple: tokens.purple[500],
  info: '#38BDF8',
  overlay: 'rgba(0,0,0,0.6)',
};

type ThemePreferenceStore = {
  get: () => ThemeMode | null;
  set: (mode: ThemeMode) => void;
};

let preferenceStore: ThemePreferenceStore | null = null;

/** Register persistence (mobile app passes an AsyncStorage-backed store). */
export function setThemePreferenceStore(store: ThemePreferenceStore | null): void {
  preferenceStore = store;
}

const ThemeContext = createContext<Theme | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultMode?: ThemeMode;
}

export function ThemeProvider({ children, defaultMode = 'system' }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(() => preferenceStore?.get() ?? defaultMode);

  useEffect(() => {
    const stored = preferenceStore?.get();
    if (stored) setModeState(stored);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    preferenceStore?.set(next);
  }, []);

  const dark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');

  const value = useMemo<Theme>(
    () => ({
      dark,
      mode,
      colors: dark ? darkColors : lightColors,
      spacing: spacingTokens,
      radius: borderRadius,
      setMode,
      toggle: () => setMode(dark ? 'light' : 'dark'),
    }),
    [dark, mode, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Returns the theme. Both `const theme = useTheme()` and the older
 * `const { theme } = useTheme()` patterns work — the returned object
 * carries a `theme` alias of itself.
 */
export function useTheme(): Theme & { theme: Theme } {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside <ThemeProvider>');
  }
  return { ...ctx, theme: ctx };
}