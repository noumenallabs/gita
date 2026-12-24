import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getDeviceType,
  getResponsiveProps,
  getFontSize,
  getSpacing,
  getTouchTargetSize,
  DeviceTypeValue,
  isTablet,
  isLargeScreen,
  isLandscape as checkIsLandscape,
} from '../utils/responsive';
import {
  FontSizePreference,
  FontSizePreferenceValue,
  HighContrastColors,
  isScreenReaderEnabled,
  isReduceMotionEnabled,
} from '../utils/accessibility';
import { colors as themeColors, spacing as themeSpacing, radius as themeRadius } from '../theme/colors';
import { fontSize as themeFontSize } from '../theme/typography';

const buildScale = (base: string, soft: string, border: string) => ({
  50: soft,
  100: soft,
  200: border,
  300: border,
  400: base,
  500: base,
  600: base,
  700: base,
  800: base,
  900: base,
});

const BaseColors = {
  primary: buildScale(themeColors.accent, themeColors.accentSoft, themeColors.accentBorder),
  amber: buildScale(themeColors.accent, themeColors.accentSoft, themeColors.accentBorder),
  red: buildScale(themeColors.red, themeColors.redSoft, themeColors.border),
  gray: {
    50: themeColors.bg,
    100: themeColors.card,
    200: themeColors.cardHover,
    300: themeColors.border,
    400: themeColors.textMuted,
    500: themeColors.textMuted,
    600: themeColors.textSoft,
    700: themeColors.textSoft,
    800: themeColors.text,
    900: themeColors.text,
  },
};

const BaseGradients = {
  primary: [themeColors.accent, themeColors.border] as const,
  secondary: [themeColors.accent, themeColors.cardHover] as const,
  amber: [themeColors.accent, themeColors.border] as const,
  sunset: [themeColors.accent, themeColors.border] as const,
};

const BaseTypography = {
  h1: { fontSize: getFontSize(themeFontSize.title), fontWeight: '700' as const, lineHeight: getFontSize(36) },
  h2: { fontSize: getFontSize(themeFontSize.heading), fontWeight: '600' as const, lineHeight: getFontSize(32) },
  h3: { fontSize: getFontSize(themeFontSize.sanskrit), fontWeight: '600' as const, lineHeight: getFontSize(28) },
  h4: { fontSize: getFontSize(themeFontSize.verse), fontWeight: '600' as const, lineHeight: getFontSize(24) },
  h5: { fontSize: getFontSize(themeFontSize.bodyLarge), fontWeight: '600' as const, lineHeight: getFontSize(22) },
  h6: { fontSize: getFontSize(themeFontSize.body), fontWeight: '600' as const, lineHeight: getFontSize(20) },
  body1: { fontSize: getFontSize(themeFontSize.bodyLarge), fontWeight: '400' as const, lineHeight: getFontSize(26), letterSpacing: 0.1 },
  body2: { fontSize: getFontSize(themeFontSize.body), fontWeight: '400' as const, lineHeight: getFontSize(22), letterSpacing: 0.1 },
  sanskrit: { fontSize: getFontSize(themeFontSize.sanskrit), fontWeight: '500' as const, lineHeight: getFontSize(30), letterSpacing: 0.3 },
  transliteration: { fontSize: getFontSize(themeFontSize.bodyLarge), fontWeight: '400' as const, lineHeight: getFontSize(25), fontStyle: 'italic' as const, letterSpacing: 0.2 },
  caption: { fontSize: getFontSize(themeFontSize.small), fontWeight: '400' as const, lineHeight: getFontSize(16) },
  button: { fontSize: getFontSize(themeFontSize.bodyLarge), fontWeight: '600' as const, lineHeight: getFontSize(20) },
  label: { fontSize: getFontSize(themeFontSize.body), fontWeight: '500' as const, lineHeight: getFontSize(18) },
};

const BaseSpacing = {
  xs: getSpacing(themeSpacing.xs),
  sm: getSpacing(themeSpacing.sm),
  md: getSpacing(themeSpacing.lg),
  lg: getSpacing(themeSpacing.xxl),
  xl: getSpacing(themeSpacing.xxxl),
  xxl: getSpacing(themeSpacing.hero),
};

const BaseBorderRadius = {
  xs: themeRadius.sm,
  sm: themeRadius.md,
  md: themeRadius.lg,
  lg: themeRadius.xl,
  xl: themeRadius['2xl'],
  full: themeRadius.full,
};

const BaseShadows = {
  sm: { shadowColor: themeColors.bgDeep, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 2 },
  md: { shadowColor: themeColors.bgDeep, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 4 },
  lg: { shadowColor: themeColors.bgDeep, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
  xl: { shadowColor: themeColors.bgDeep, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.6, shadowRadius: 24, elevation: 16 },
};

const BaseTouchTargets = {
  small: getTouchTargetSize(32),
  medium: getTouchTargetSize(40),
  large: getTouchTargetSize(48),
  xlarge: getTouchTargetSize(56),
};

export interface Theme {
  colors: typeof BaseColors;
  gradients: typeof BaseGradients;
  typography: typeof BaseTypography;
  spacing: typeof BaseSpacing;
  borderRadius: typeof BaseBorderRadius;
  shadows: typeof BaseShadows;
  touchTargets: typeof BaseTouchTargets;
  isDark: boolean;
  isHighContrast: boolean;
  fontSizePreference: FontSizePreferenceValue;
}

const createTheme = (
  isDark: boolean = true,
  isHighContrast: boolean = false,
  fontSizePreference: FontSizePreferenceValue = FontSizePreference.MEDIUM
): Theme => ({
  colors: isHighContrast
    ? ({ ...BaseColors, ...HighContrastColors } as unknown as typeof BaseColors)
    : BaseColors,
  gradients: BaseGradients,
  typography: BaseTypography,
  spacing: BaseSpacing,
  borderRadius: BaseBorderRadius,
  shadows: BaseShadows,
  touchTargets: BaseTouchTargets,
  isDark,
  isHighContrast,
  fontSizePreference,
});

// Storage keys
const STORAGE_KEYS = {
  THEME_MODE: '@gita_theme_mode',
  HIGH_CONTRAST: '@gita_high_contrast',
  FONT_SIZE_PREFERENCE: '@gita_font_size',
  REDUCE_MOTION: '@gita_reduce_motion',
} as const;

// Theme modes
export const ThemeMode = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
} as const;

export type ThemeModeValue = (typeof ThemeMode)[keyof typeof ThemeMode];

// State interface
export interface ResponsiveState {
  // Device info
  deviceType: DeviceTypeValue;
  isTablet: boolean;
  isLargeScreen: boolean;
  isLandscape: boolean;
  screenWidth: number;
  screenHeight: number;

  // Theme preferences
  themeMode: ThemeModeValue;
  isDarkMode: boolean;
  isHighContrast: boolean;

  // Accessibility preferences
  fontSizePreference: FontSizePreferenceValue;
  isScreenReaderActive: boolean;
  reduceMotion: boolean;

  // Current theme
  theme: Theme;

  // Loading state
  isLoading: boolean;
}

// Action types
export const ResponsiveActionType = {
  SET_DIMENSIONS: 'SET_DIMENSIONS',
  SET_THEME_MODE: 'SET_THEME_MODE',
  SET_HIGH_CONTRAST: 'SET_HIGH_CONTRAST',
  SET_FONT_SIZE_PREFERENCE: 'SET_FONT_SIZE_PREFERENCE',
  SET_SCREEN_READER_STATUS: 'SET_SCREEN_READER_STATUS',
  SET_REDUCE_MOTION: 'SET_REDUCE_MOTION',
  SET_LOADING: 'SET_LOADING',
  INITIALIZE_PREFERENCES: 'INITIALIZE_PREFERENCES',
} as const;

export type ResponsiveAction =
  | { type: typeof ResponsiveActionType.SET_DIMENSIONS; payload: { width: number; height: number } }
  | { type: typeof ResponsiveActionType.SET_THEME_MODE; payload: ThemeModeValue }
  | { type: typeof ResponsiveActionType.SET_HIGH_CONTRAST; payload: boolean }
  | { type: typeof ResponsiveActionType.SET_FONT_SIZE_PREFERENCE; payload: FontSizePreferenceValue }
  | { type: typeof ResponsiveActionType.SET_SCREEN_READER_STATUS; payload: boolean }
  | { type: typeof ResponsiveActionType.SET_REDUCE_MOTION; payload: boolean }
  | { type: typeof ResponsiveActionType.SET_LOADING; payload: boolean }
  | {
      type: typeof ResponsiveActionType.INITIALIZE_PREFERENCES;
      payload: {
        themeMode: ThemeModeValue;
        isHighContrast: boolean;
        fontSizePreference: FontSizePreferenceValue;
        reduceMotion: boolean;
      };
    };

// Context interface
export interface ResponsiveContextType {
  state: ResponsiveState;
  actions: {
    setThemeMode: (mode: ThemeModeValue) => void;
    setHighContrast: (enabled: boolean) => void;
    setFontSizePreference: (preference: FontSizePreferenceValue) => void;
    setReduceMotion: (enabled: boolean) => void;
    resetToDefaults: () => void;
  };
}

// Get system theme (simplified - in real app you'd use Appearance API)
const getSystemTheme = (): 'light' | 'dark' => {
  // For now, default to light. In a real app, you'd use:
  // import { Appearance } from 'react-native';
  // return Appearance.getColorScheme() || 'light';
  return 'light';
};

// Create theme based on preferences
const createCurrentTheme = (
  themeMode: ThemeModeValue,
  isHighContrast: boolean,
  fontSizePreference: FontSizePreferenceValue
): { theme: Theme; isDarkMode: boolean } => {
  const systemTheme = getSystemTheme();
  const isDarkMode =
    themeMode === ThemeMode.DARK || (themeMode === ThemeMode.SYSTEM && systemTheme === 'dark');

  const theme = createTheme(isDarkMode, isHighContrast, fontSizePreference);

  return { theme, isDarkMode };
};

// Initial state
const createInitialState = (): ResponsiveState => {
  const { width, height } = Dimensions.get('window');
  const responsiveProps = getResponsiveProps();
  const { theme, isDarkMode } = createCurrentTheme(
    ThemeMode.LIGHT,
    false,
    FontSizePreference.MEDIUM
  );

  return {
    deviceType: responsiveProps.deviceType,
    isTablet: responsiveProps.isTablet,
    isLargeScreen: responsiveProps.isLargeScreen,
    isLandscape: responsiveProps.isLandscape,
    screenWidth: width,
    screenHeight: height,
    themeMode: ThemeMode.LIGHT,
    isDarkMode,
    isHighContrast: false,
    fontSizePreference: FontSizePreference.MEDIUM,
    isScreenReaderActive: false,
    reduceMotion: false,
    theme,
    isLoading: true,
  };
};

// Reducer
const responsiveReducer = (state: ResponsiveState, action: ResponsiveAction): ResponsiveState => {
  switch (action.type) {
    case ResponsiveActionType.SET_DIMENSIONS: {
      const { width, height } = action.payload;
      const deviceType = getDeviceType();

      return {
        ...state,
        screenWidth: width,
        screenHeight: height,
        deviceType,
        isTablet: isTablet(),
        isLargeScreen: isLargeScreen(),
        isLandscape: checkIsLandscape(),
      };
    }

    case ResponsiveActionType.SET_THEME_MODE: {
      const { theme, isDarkMode } = createCurrentTheme(
        action.payload,
        state.isHighContrast,
        state.fontSizePreference
      );

      return {
        ...state,
        themeMode: action.payload,
        isDarkMode,
        theme,
      };
    }

    case ResponsiveActionType.SET_HIGH_CONTRAST: {
      const { theme } = createCurrentTheme(
        state.themeMode,
        action.payload,
        state.fontSizePreference
      );

      return {
        ...state,
        isHighContrast: action.payload,
        theme,
      };
    }

    case ResponsiveActionType.SET_FONT_SIZE_PREFERENCE: {
      const { theme } = createCurrentTheme(state.themeMode, state.isHighContrast, action.payload);

      return {
        ...state,
        fontSizePreference: action.payload,
        theme,
      };
    }

    case ResponsiveActionType.SET_SCREEN_READER_STATUS:
      return {
        ...state,
        isScreenReaderActive: action.payload,
      };

    case ResponsiveActionType.SET_REDUCE_MOTION:
      return {
        ...state,
        reduceMotion: action.payload,
      };

    case ResponsiveActionType.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case ResponsiveActionType.INITIALIZE_PREFERENCES: {
      const { themeMode, isHighContrast, fontSizePreference, reduceMotion } = action.payload;
      const { theme, isDarkMode } = createCurrentTheme(
        themeMode,
        isHighContrast,
        fontSizePreference
      );

      return {
        ...state,
        themeMode,
        isDarkMode,
        isHighContrast,
        fontSizePreference,
        reduceMotion,
        theme,
        isLoading: false,
      };
    }

    default:
      return state;
  }
};

// Create context
const ResponsiveContext = createContext<ResponsiveContextType | undefined>(undefined);

// Provider component
export interface ResponsiveProviderProps {
  children: ReactNode;
}

export const ResponsiveProvider: React.FC<ResponsiveProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(responsiveReducer, createInitialState());

  // Load preferences from storage
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const [themeMode, isHighContrast, fontSizePreference, reduceMotion] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE),
          AsyncStorage.getItem(STORAGE_KEYS.HIGH_CONTRAST),
          AsyncStorage.getItem(STORAGE_KEYS.FONT_SIZE_PREFERENCE),
          AsyncStorage.getItem(STORAGE_KEYS.REDUCE_MOTION),
        ]);

        dispatch({
          type: ResponsiveActionType.INITIALIZE_PREFERENCES,
          payload: {
            themeMode: (themeMode as ThemeModeValue) || ThemeMode.LIGHT,
            isHighContrast: isHighContrast === 'true',
            fontSizePreference:
              (fontSizePreference as FontSizePreferenceValue) || FontSizePreference.MEDIUM,
            reduceMotion: reduceMotion === 'true',
          },
        });
      } catch (error) {
        console.warn('Failed to load preferences:', error);
        dispatch({ type: ResponsiveActionType.SET_LOADING, payload: false });
      }
    };

    loadPreferences();
  }, []);

  // Check accessibility settings
  useEffect(() => {
    const checkAccessibilitySettings = async () => {
      try {
        const [screenReaderEnabled, reduceMotionEnabled] = await Promise.all([
          isScreenReaderEnabled(),
          isReduceMotionEnabled(),
        ]);

        dispatch({
          type: ResponsiveActionType.SET_SCREEN_READER_STATUS,
          payload: screenReaderEnabled,
        });

        if (reduceMotionEnabled && !state.reduceMotion) {
          dispatch({ type: ResponsiveActionType.SET_REDUCE_MOTION, payload: true });
        }
      } catch (error) {
        console.warn('Failed to check accessibility settings:', error);
      }
    };

    checkAccessibilitySettings();
  }, [state.reduceMotion]);

  // Listen to dimension changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      dispatch({
        type: ResponsiveActionType.SET_DIMENSIONS,
        payload: { width: window.width, height: window.height },
      });
    });

    return () => subscription?.remove();
  }, []);

  // Actions
  const setThemeMode = async (mode: ThemeModeValue) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
      dispatch({ type: ResponsiveActionType.SET_THEME_MODE, payload: mode });
    } catch (error) {
      console.warn('Failed to save theme mode:', error);
    }
  };

  const setHighContrast = async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HIGH_CONTRAST, enabled.toString());
      dispatch({ type: ResponsiveActionType.SET_HIGH_CONTRAST, payload: enabled });
    } catch (error) {
      console.warn('Failed to save high contrast setting:', error);
    }
  };

  const setFontSizePreference = async (preference: FontSizePreferenceValue) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FONT_SIZE_PREFERENCE, preference);
      dispatch({ type: ResponsiveActionType.SET_FONT_SIZE_PREFERENCE, payload: preference });
    } catch (error) {
      console.warn('Failed to save font size preference:', error);
    }
  };

  const setReduceMotion = async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REDUCE_MOTION, enabled.toString());
      dispatch({ type: ResponsiveActionType.SET_REDUCE_MOTION, payload: enabled });
    } catch (error) {
      console.warn('Failed to save reduce motion setting:', error);
    }
  };

  const resetToDefaults = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.THEME_MODE),
        AsyncStorage.removeItem(STORAGE_KEYS.HIGH_CONTRAST),
        AsyncStorage.removeItem(STORAGE_KEYS.FONT_SIZE_PREFERENCE),
        AsyncStorage.removeItem(STORAGE_KEYS.REDUCE_MOTION),
      ]);

      dispatch({
        type: ResponsiveActionType.INITIALIZE_PREFERENCES,
        payload: {
          themeMode: ThemeMode.LIGHT,
          isHighContrast: false,
          fontSizePreference: FontSizePreference.MEDIUM,
          reduceMotion: false,
        },
      });
    } catch (error) {
      console.warn('Failed to reset preferences:', error);
    }
  };

  const contextValue: ResponsiveContextType = {
    state,
    actions: {
      setThemeMode,
      setHighContrast,
      setFontSizePreference,
      setReduceMotion,
      resetToDefaults,
    },
  };

  return <ResponsiveContext.Provider value={contextValue}>{children}</ResponsiveContext.Provider>;
};

// Hook to use responsive context
export const useResponsive = (): ResponsiveContextType => {
  const context = useContext(ResponsiveContext);
  if (!context) {
    throw new Error('useResponsive must be used within a ResponsiveProvider');
  }
  return context;
};

// Convenience hooks
export const useTheme = (): Theme => {
  const { state } = useResponsive();
  return state.theme;
};

export const useDeviceInfo = () => {
  const { state } = useResponsive();
  return {
    deviceType: state.deviceType,
    isTablet: state.isTablet,
    isLargeScreen: state.isLargeScreen,
    isLandscape: state.isLandscape,
    screenWidth: state.screenWidth,
    screenHeight: state.screenHeight,
  };
};

export const useAccessibility = () => {
  const { state, actions } = useResponsive();
  return {
    fontSizePreference: state.fontSizePreference,
    isScreenReaderActive: state.isScreenReaderActive,
    reduceMotion: state.reduceMotion,
    isHighContrast: state.isHighContrast,
    setFontSizePreference: actions.setFontSizePreference,
    setReduceMotion: actions.setReduceMotion,
    setHighContrast: actions.setHighContrast,
  };
};
