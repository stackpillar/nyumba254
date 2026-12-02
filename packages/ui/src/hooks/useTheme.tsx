import React, { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

const themes = {
  light: {
    primary: '#0F6E56',
    secondary: '#5B21B6',
    background: '#F7F6F2',
    card: '#FFFFFF',
    text: '#1A1A18',
    muted: '#EDECE6',
    mutedForeground: '#6B6A63',
    border: '#E0DED8',
    success: '#085041',
    destructive: '#C53030',
    amber: '#B7791F',
    purple: '#6B46C1',
  },
  dark: {
    primary: '#6FE0B8',
    secondary: '#C4B5FD',
    background: '#171A19',
    card: '#222725',
    text: '#F5F5F0',
    muted: '#303633',
    mutedForeground: '#B4B8B3',
    border: '#3B423E',
    success: '#6FE0B8',
    destructive: '#FC8181',
    amber: '#F6AD55',
    purple: '#B794F4',
  },
} as const;

type ThemeContextValue = {
  theme: { dark: boolean; colors: (typeof themes)['light'] | (typeof themes)['dark'] };
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';
  const theme = { dark, colors: dark ? themes.dark : themes.light };
  return <ThemeContext.Provider value={{ theme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used within ThemeProvider');
  return value;
}
