import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export function SacredBackground() {
  const { palette } = useTheme();

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Top-right ambient glow — kept subtle in Light and Sepia modes */}
      <View
        style={[
          styles.glow,
          {
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            borderRadius: 150,
            backgroundColor: palette.primary,
            opacity: palette.glowTopOpacity,
          },
        ]}
      />
      {/* Bottom-left ambient glow */}
      <View
        style={[
          styles.glow,
          {
            bottom: -80,
            left: -80,
            width: 250,
            height: 250,
            borderRadius: 125,
            backgroundColor: palette.primary,
            opacity: palette.glowBottomOpacity,
          },
        ]}
      />
    </View>
  );
}

export function OrnamentalDivider({ color }: { color?: string }) {
  const { palette } = useTheme();
  const dividerColor = color ?? palette.onSurfaceMuted;

  return (
    <View style={styles.dividerContainer}>
      <View style={[styles.dividerLine, { backgroundColor: dividerColor }]} />
      <View
        style={{
          width: 12,
          height: 12,
          backgroundColor: dividerColor,
          opacity: 0.3,
          borderRadius: 6,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={[styles.dividerLine, { backgroundColor: dividerColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 28,
    paddingHorizontal: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    opacity: 0.2,
  },
});
