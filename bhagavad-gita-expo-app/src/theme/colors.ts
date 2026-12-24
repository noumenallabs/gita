export type ThemeMode = 'system' | 'dark' | 'light' | 'sepia';
export type ResolvedThemeMode = 'dark' | 'light' | 'sepia';

export interface ThemePalette {
  id: ResolvedThemeMode;
  label: string;
  isDark: boolean;
  statusBarStyle: 'light' | 'dark';
  blurTint: 'dark' | 'light';

  // Material 3 semantic surface & container roles
  surface: string;
  surfaceLowest: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceVariant: string;
  outline: string;
  outlineVariant: string;

  // Material 3 semantic accent & on-surface roles
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  primaryContainerStrong: string;
  onPrimaryContainer: string;
  onSurface: string;
  onSurfaceVariant: string;
  onSurfaceMuted: string;

  // Status & elevation roles
  error: string;
  errorContainer: string;
  success: string;
  successContainer: string;
  scrim: string;
  tabBarBg: string;
  tabBarBorder: string;
  glow: string;
  glowTopOpacity: number;
  glowBottomOpacity: number;
  cardShadowColor: string;
  cardShadowOpacity: number;

  // Ergonomic aliases aligned with existing token names
  bg: string;
  bgDeep: string;
  card: string;
  cardHover: string;
  border: string;
  borderLight: string;
  accent: string;
  accentSoft: string;
  accentMedium: string;
  text: string;
  textSoft: string;
  textMuted: string;
  white: string;
  red: string;
  redSoft: string;
  green: string;
  greenSoft: string;
  overlay: string;
}

/**
 * Warm Obsidian Dark palette — derived from warm OKLab/OKLCH tonal scales
 * Primary text contrast: 16.08:1 on surface, 14.88:1 on card (WCAG AAA >= 7:1)
 */
export const darkPalette: ThemePalette = {
  id: 'dark',
  label: 'Dark',
  isDark: true,
  statusBarStyle: 'light',
  blurTint: 'dark',

  surface: '#141210',
  surfaceLowest: '#0D0B09',
  surfaceContainer: '#1E1A16',
  surfaceContainerHigh: '#28231D',
  surfaceVariant: '#26211C',
  outline: '#3D342B',
  outlineVariant: '#2E2720',

  primary: '#E0B05B',
  onPrimary: '#141210',
  primaryContainer: '#2E2518',
  primaryContainerStrong: '#3B2F1E',
  onPrimaryContainer: '#E6BC70',
  onSurface: '#F5EDE0',
  onSurfaceVariant: '#C9B99F',
  onSurfaceMuted: '#A8967C',

  error: '#F87171',
  errorContainer: 'rgba(248,113,113,0.14)',
  success: '#34D399',
  successContainer: 'rgba(52,211,153,0.14)',
  scrim: 'rgba(0,0,0,0.72)',
  tabBarBg: 'rgba(13,11,9,0.92)',
  tabBarBorder: 'rgba(61,52,43,0.6)',
  glow: 'rgba(224,176,91,0.06)',
  glowTopOpacity: 0.06,
  glowBottomOpacity: 0.03,
  cardShadowColor: '#E0B05B',
  cardShadowOpacity: 0.14,

  bg: '#141210',
  bgDeep: '#0D0B09',
  card: '#1E1A16',
  cardHover: '#28231D',
  border: '#3D342B',
  borderLight: '#2E2720',
  accent: '#E0B05B',
  accentSoft: '#2E2518',
  accentMedium: '#3B2F1E',
  text: '#F5EDE0',
  textSoft: '#C9B99F',
  textMuted: '#A8967C',
  white: '#FFFFFF',
  red: '#F87171',
  redSoft: 'rgba(248,113,113,0.14)',
  green: '#34D399',
  greenSoft: 'rgba(52,211,153,0.14)',
  overlay: 'rgba(0,0,0,0.72)',
};

/**
 * Warm Paper Light palette — warm cream paper surfaces without cool grays
 * Primary text contrast: 16.16:1 on surface, 17.00:1 on card (WCAG AAA >= 7:1)
 */
export const lightPalette: ThemePalette = {
  id: 'light',
  label: 'Light',
  isDark: false,
  statusBarStyle: 'dark',
  blurTint: 'light',

  surface: '#FAF7F2',
  surfaceLowest: '#F3EEE5',
  surfaceContainer: '#FFFDF9',
  surfaceContainerHigh: '#F5EFE4',
  surfaceVariant: '#EFE9DD',
  outline: '#E3D9C8',
  outlineVariant: '#ECE4D6',

  primary: '#8A561E',
  onPrimary: '#FFFDF9',
  primaryContainer: '#F2E6D2',
  primaryContainerStrong: '#E8D6B9',
  onPrimaryContainer: '#744514',
  onSurface: '#221912',
  onSurfaceVariant: '#574536',
  onSurfaceMuted: '#6A5645',

  error: '#B91C1C',
  errorContainer: 'rgba(185,28,28,0.1)',
  success: '#15803D',
  successContainer: 'rgba(21,128,61,0.1)',
  scrim: 'rgba(34,25,18,0.45)',
  tabBarBg: 'rgba(243,238,229,0.94)',
  tabBarBorder: 'rgba(227,217,200,0.85)',
  glow: 'rgba(180,130,65,0.03)',
  glowTopOpacity: 0.03,
  glowBottomOpacity: 0.02,
  cardShadowColor: '#221912',
  cardShadowOpacity: 0.04,

  bg: '#FAF7F2',
  bgDeep: '#F3EEE5',
  card: '#FFFDF9',
  cardHover: '#F5EFE4',
  border: '#E3D9C8',
  borderLight: '#ECE4D6',
  accent: '#8A561E',
  accentSoft: '#F2E6D2',
  accentMedium: '#E8D6B9',
  text: '#221912',
  textSoft: '#574536',
  textMuted: '#6A5645',
  white: '#FFFFFF',
  red: '#B91C1C',
  redSoft: 'rgba(185,28,28,0.1)',
  green: '#15803D',
  greenSoft: 'rgba(21,128,61,0.1)',
  overlay: 'rgba(34,25,18,0.45)',
};

/**
 * Sepia Parchment palette — warm manuscript parchment with espresso ink and antique bronze
 * Primary text contrast: 13.69:1 on surface, 14.81:1 on card (WCAG AAA >= 7:1)
 */
export const sepiaPalette: ThemePalette = {
  id: 'sepia',
  label: 'Sepia',
  isDark: false,
  statusBarStyle: 'dark',
  blurTint: 'light',

  surface: '#F4ECD8',
  surfaceLowest: '#EBE1CA',
  surfaceContainer: '#FAF5E8',
  surfaceContainerHigh: '#EFE5CE',
  surfaceVariant: '#E8DEC8',
  outline: '#DFD2B8',
  outlineVariant: '#E6DAC2',

  primary: '#7D501E',
  onPrimary: '#FAF5E8',
  primaryContainer: '#EBDCC0',
  primaryContainerStrong: '#E2CFAF',
  onPrimaryContainer: '#6E4416',
  onSurface: '#2C1E14',
  onSurfaceVariant: '#5E4836',
  onSurfaceMuted: '#654F3D',

  error: '#A6211C',
  errorContainer: 'rgba(166,33,28,0.1)',
  success: '#1F6F3D',
  successContainer: 'rgba(31,111,61,0.1)',
  scrim: 'rgba(44,30,20,0.48)',
  tabBarBg: 'rgba(235,225,202,0.94)',
  tabBarBorder: 'rgba(223,210,184,0.9)',
  glow: 'rgba(140,94,42,0.03)',
  glowTopOpacity: 0.03,
  glowBottomOpacity: 0.02,
  cardShadowColor: '#2C1E14',
  cardShadowOpacity: 0.04,

  bg: '#F4ECD8',
  bgDeep: '#EBE1CA',
  card: '#FAF5E8',
  cardHover: '#EFE5CE',
  border: '#DFD2B8',
  borderLight: '#E6DAC2',
  accent: '#7D501E',
  accentSoft: '#EBDCC0',
  accentMedium: '#E2CFAF',
  text: '#2C1E14',
  textSoft: '#5E4836',
  textMuted: '#654F3D',
  white: '#FFFFFF',
  red: '#A6211C',
  redSoft: 'rgba(166,33,28,0.1)',
  green: '#1F6F3D',
  greenSoft: 'rgba(31,111,61,0.1)',
  overlay: 'rgba(44,30,20,0.48)',
};

export const palettes: Record<ResolvedThemeMode, ThemePalette> = {
  dark: darkPalette,
  light: lightPalette,
  sepia: sepiaPalette,
};

/**
 * Swatch preview colors used in the compact reading-surface switcher pill.
 */
export const themeSwatches: Record<ResolvedThemeMode, string> = {
  dark: '#1C1610',
  light: '#FAF8F2',
  sepia: '#EBDCC0',
};

// Default fallback export for legacy consumers
export const colors: ThemePalette = darkPalette;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 14,
  '2xl': 18,
  '3xl': 22,
  full: 999,
};
