// Main app context
export { AppProvider, useAppContext, AppContext } from './AppContext';

// Reading theme context
export {
  ReadingThemeProvider,
  ThemeProvider,
  useTheme,
  ThemeContext,
  THEME_STORAGE_KEY,
} from './ThemeContext';
export type { ReadingThemeContextType, ThemeMode, ResolvedThemeMode, ThemePalette } from './ThemeContext';

// Re-export types for convenience
export type { AppState, AppActions, AppContext as AppContextType } from '../types';
