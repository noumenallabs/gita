import { colors, radius, spacing } from './colors';
import { StyleSheet, ViewStyle } from 'react-native';

export function cardStyle(opts?: { glow?: boolean }): ViewStyle {
  const base: ViewStyle = {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
  };

  if (opts?.glow) {
    base.shadowColor = colors.accent;
    base.shadowOffset = { width: 0, height: 0 };
    base.shadowOpacity = 0.15;
    base.shadowRadius = 40;
    base.elevation = 0;
  }

  return base;
}

export function badgeStyle() {
  return {
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  };
}

export const darkStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.xxl,
  },
});
