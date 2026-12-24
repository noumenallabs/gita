import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { darkPalette, radius, ThemePalette } from './colors';

export function cardStyle(
  palette: ThemePalette = darkPalette,
  opts?: { glow?: boolean }
): ViewStyle {
  const base: ViewStyle = {
    backgroundColor: palette.surfaceContainer,
    borderWidth: 1,
    borderColor: palette.outline,
    borderRadius: radius.xl,
  };

  if (palette.isDark && opts?.glow) {
    base.shadowColor = palette.cardShadowColor;
    base.shadowOffset = { width: 0, height: 0 };
    base.shadowOpacity = palette.cardShadowOpacity;
    base.shadowRadius = 40;
    base.elevation = 0;
  } else if (!palette.isDark) {
    base.shadowColor = palette.cardShadowColor;
    base.shadowOffset = { width: 0, height: 2 };
    base.shadowOpacity = palette.cardShadowOpacity;
    base.shadowRadius = 12;
    base.elevation = 1;
  }

  return base;
}

export function badgeStyle(palette: ThemePalette = darkPalette): ViewStyle & TextStyle {
  return {
    color: palette.onPrimaryContainer,
    backgroundColor: palette.primaryContainer,
    borderWidth: 1,
    borderColor: palette.outline,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  };
}

export function createScreenStyles(palette: ThemePalette = darkPalette) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: palette.surface,
    },
    content: {
      paddingHorizontal: 24,
    },
  });
}

export const darkStyles = createScreenStyles(darkPalette);
