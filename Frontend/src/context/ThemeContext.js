import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { LightTheme, DarkTheme } from '../theme';

const ThemeContext = createContext(null);
const THEME_KEY = 'app_theme_preference';

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [themePref, setThemePref] = useState('system'); // 'light' | 'dark' | 'system'

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((val) => {
      if (val) setThemePref(val);
    });
  }, []);

  const setTheme = async (pref) => {
    setThemePref(pref);
    await AsyncStorage.setItem(THEME_KEY, pref);
  };

  const isDark =
    themePref === 'dark' || (themePref === 'system' && systemScheme === 'dark');

  const theme = isDark ? DarkTheme : LightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, themePref, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
