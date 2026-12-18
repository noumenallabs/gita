import { colors, radius } from './colors';
import { StyleSheet, ViewStyle } from 'react-native';

export interface CardStyleOptions {
  glow?: boolean;
  elevated?: boolean;
}

export function cardStyle(opts?: CardStyleOptions): ViewStyle {
  const isElevated = Boolean(opts?.glow || opts?.elevated);

  const base: ViewStyle = {
    backgroundColor: isElevated ? colors.surfaceHigh : colors.surface,
    borderWidth: 1,
    borderColor: isElevated ? colors.borderHighlight : colors.border,
    borderTopColor: isElevated ? 'rgba(212, 162, 76, 0.42)' : colors.borderHighlight,
    borderRadius: radius.xl,
  };

  if (opts?.glow) {
    base.shadowColor = colors.accent;
    base.shadowOffset = { width: 0, height: 6 };
    base.shadowOpacity = 0.22;
    base.shadowRadius = 24;
    base.elevation = 4;
  } else if (opts?.elevated) {
    base.shadowColor = '#000000';
    base.shadowOffset = { width: 0, height: 6 };
    base.shadowOpacity = 0.35;
    base.shadowRadius = 18;
    base.elevation = 3;
  } else {
    base.shadowColor = '#000000';
    base.shadowOffset = { width: 0, height: 4 };
    base.shadowOpacity = 0.25;
    base.shadowRadius = 12;
    base.elevation = 2;
  }

  return base;
}

export function badgeStyle() {
  return {
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(92,184,150,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  };
}

export const darkStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 24,
  },
});
