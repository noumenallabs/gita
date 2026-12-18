import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { radius, ResolvedThemeMode, ThemePalette, themeSwatches } from '../theme/colors';

const SURFACES: readonly ResolvedThemeMode[] = ['dark', 'light', 'sepia'];

const SURFACE_LABELS: Record<ResolvedThemeMode, string> = {
  dark: 'Dark Obsidian',
  light: 'Warm Paper',
  sepia: 'Sepia Parchment',
};

export function ReadingSurfaceSwitcher() {
  const { palette, resolvedMode, cycleReadingSurface } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <Pressable
      testID="reading-surface-switcher"
      accessibilityRole="button"
      accessibilityLabel={`Switch reading surface theme, current: ${SURFACE_LABELS[resolvedMode]}`}
      accessibilityHint="Cycles between Dark Obsidian, Warm Paper, and Sepia Parchment reading surfaces"
      style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
      onPress={cycleReadingSurface}
    >
      <MaterialCommunityIcons
        name={resolvedMode === 'dark' ? 'weather-night' : 'white-balance-sunny'}
        size={16}
        color={palette.onSurfaceVariant}
      />
      <View style={styles.dotsRow}>
        {SURFACES.map((surface) => {
          const isActive = resolvedMode === surface;
          return (
            <View
              key={surface}
              testID={`surface-dot-${surface}`}
              style={[styles.dotRing, isActive && styles.dotRingActive]}
            >
              <View
                style={[
                  styles.dot,
                  isActive && styles.dotActive,
                  { backgroundColor: themeSwatches[surface] },
                ]}
              />
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    pill: {
      height: 40,
      paddingHorizontal: 10,
      borderRadius: radius.full,
      backgroundColor: palette.surfaceVariant,
      borderWidth: 1,
      borderColor: palette.outline,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    pillPressed: {
      opacity: 0.82,
      transform: [{ scale: 0.95 }],
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    dotRing: {
      width: 10,
      height: 10,
      borderRadius: 5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dotRingActive: {
      width: 13,
      height: 13,
      borderRadius: 6.5,
      borderWidth: 1.5,
      borderColor: palette.primary,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: palette.outline,
    },
    dotActive: {
      width: 8,
      height: 8,
      borderRadius: 4,
      borderWidth: 0,
    },
  });
