import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';

export function SacredBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" testID="sacred-background">
      {/* Top-right smooth ambient radial glow */}
      <Svg
        width="100%"
        height="100%"
        style={StyleSheet.absoluteFill}
        preserveAspectRatio="none"
      >
        <Defs>
          <RadialGradient id="sacredGlowTopRight" cx="100%" cy="0%" r="65%" fx="100%" fy="0%">
            <Stop offset="0%" stopColor={colors.accent} stopOpacity="0.12" />
            <Stop offset="38%" stopColor="#b88d3b" stopOpacity="0.045" />
            <Stop offset="72%" stopColor={colors.bg} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="sacredGlowBottomLeft" cx="0%" cy="100%" r="60%" fx="0%" fy="100%">
            <Stop offset="0%" stopColor={colors.accent} stopOpacity="0.09" />
            <Stop offset="35%" stopColor="#b88d3b" stopOpacity="0.035" />
            <Stop offset="70%" stopColor={colors.bg} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sacredGlowTopRight)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sacredGlowBottomLeft)" />
      </Svg>
    </View>
  );
}

export function OrnamentalDivider({ color = colors.textMuted }: { color?: string }) {
  return (
    <View style={styles.dividerContainer}>
      <View style={[styles.dividerLine, { backgroundColor: color }]} />
      <View
        style={{
          width: 12,
          height: 12,
          backgroundColor: color,
          opacity: 0.3,
          borderRadius: 6,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={[styles.dividerLine, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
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
