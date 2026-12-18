import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palettes, ResolvedThemeMode, ThemeMode, ThemePalette } from '../theme/colors';

export const THEME_STORAGE_KEY = '@bhagavad_gita:reading_theme';

const VALID_THEME_MODES: readonly ThemeMode[] = ['system', 'dark', 'light', 'sepia'];
const SURFACE_CYCLE_ORDER: readonly ResolvedThemeMode[] = ['dark', 'light', 'sepia'];

function isValidThemeMode(value: string | null): value is ThemeMode {
  return value !== null && (VALID_THEME_MODES as readonly string[]).includes(value);
}

export interface ReadingThemeContextType {
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  palette: ThemePalette;
  colors: ThemePalette;
  isDark: boolean;
  isThemeLoaded: boolean;
  statusBarStyle: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  cycleReadingSurface: () => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ReadingThemeContextType | undefined>(undefined);

interface ReadingThemeProviderProps {
  children: ReactNode;
  initialMode?: ThemeMode;
}

export function ReadingThemeProvider({
  children,
  initialMode = 'system',
}: ReadingThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(initialMode);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSavedTheme() {
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (isMounted && isValidThemeMode(stored)) {
          setMode(stored);
        }
      } catch {
        // Ignore storage read errors and fall back to default mode
      } finally {
        if (isMounted) {
          setIsThemeLoaded(true);
        }
      }
    }

    loadSavedTheme();

    return () => {
      isMounted = false;
    };
  }, []);

  const resolvedMode: ResolvedThemeMode = useMemo(() => {
    if (mode === 'system') {
      return systemColorScheme === 'light' ? 'light' : 'dark';
    }
    return mode;
  }, [mode, systemColorScheme]);

  const palette = palettes[resolvedMode];

  const setThemeMode = useCallback(async (nextMode: ThemeMode) => {
    setMode(nextMode);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // Non-fatal: keep in-memory selection even if storage write fails
    }
  }, []);

  const cycleReadingSurface = useCallback(async () => {
    const currentIndex = SURFACE_CYCLE_ORDER.indexOf(resolvedMode);
    const nextSurface = SURFACE_CYCLE_ORDER[(currentIndex + 1) % SURFACE_CYCLE_ORDER.length];
    await setThemeMode(nextSurface);
  }, [resolvedMode, setThemeMode]);

  const contextValue = useMemo<ReadingThemeContextType>(
    () => ({
      mode,
      resolvedMode,
      palette,
      colors: palette,
      isDark: palette.isDark,
      isThemeLoaded,
      statusBarStyle: palette.statusBarStyle,
      setThemeMode,
      cycleReadingSurface,
      toggleTheme: cycleReadingSurface,
    }),
    [mode, resolvedMode, palette, isThemeLoaded, setThemeMode, cycleReadingSurface]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ReadingThemeContextType {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ReadingThemeProvider');
  }

  return context;
}

// Backward-compatible alias for existing tests
export const ThemeProvider = ReadingThemeProvider;
export { ThemeContext };
export type { ThemeMode, ResolvedThemeMode, ThemePalette };
