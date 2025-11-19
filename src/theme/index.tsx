import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import useSettingsStore from '@/store/settingsStore';
import { TextStyle, ViewStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const typography = {
  h1: { fontSize: 36, fontWeight: '700' } as TextStyle,
  h2: { fontSize: 24, fontWeight: '700' } as TextStyle,
  body: { fontSize: 16 } as TextStyle,
  small: { fontSize: 12 } as TextStyle,
};

export const colors = {
  background: '#0b0b0f',
  surface: '#111216',
  muted: '#9aa0a6',
  accent: '#e50914', // Netflix-like red
  text: '#ffffff',
  card: '#14151a',
  overlay: 'rgba(0,0,0,0.6)',
};

export const colorsLight = {
  background: '#fbfbfb',
  surface: '#fff',
  muted: '#666',
  accent: '#e50914',
  text: '#111',
  card: '#f8f8f8',
  overlay: 'rgba(255,255,255,0.6)',
};

export interface Theme {
  spacing: typeof spacing;
  typography: typeof typography;
  colors: typeof colors;
}

const theme: Theme = {
  spacing,
  typography,
  colors,
};

const ThemeContext = createContext<Theme>(theme);

export const ThemeProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const darkMode = useSettingsStore((s) => s.darkMode);
  const dynamicTheme = useMemo(() => ({ ...theme, colors: darkMode ? colors : colorsLight } as Theme), [darkMode]);
  useEffect(() => {
    // Try to set the Android navigation bar color to match the app theme (async dynamic import).
    if (Platform.OS !== 'android') return;
    (async () => {
      try {
        // To enable, install: `expo install expo-navigation-bar`
        const NavigationBar = await import('expo-navigation-bar');
        if (NavigationBar && NavigationBar.setBackgroundColorAsync) {
          await NavigationBar.setBackgroundColorAsync(dynamicTheme.colors.surface);
        }
        if (NavigationBar && NavigationBar.setButtonStyleAsync) {
          await NavigationBar.setButtonStyleAsync(darkMode ? 'light' : 'dark');
        }
      } catch (err) {
        // Module not installed or we failed to set color; ignore.
      }
    })();
  }, [dynamicTheme, darkMode]);
  return (
    <ThemeContext.Provider value={dynamicTheme}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export const shadow: ViewStyle = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.4,
  shadowRadius: 12,
  elevation: 8,
};

export default theme;
