import React, { useMemo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { radius, ThemePalette } from '../theme/colors';

interface ActionButtonProps {
  icon: string;
  onPress?: () => void;
  active?: boolean;
  activeColor?: string;
  size?: number;
  accessibilityLabel?: string;
}

export function ActionButton({
  icon,
  onPress,
  active = false,
  activeColor,
  size = 20,
  accessibilityLabel,
}: ActionButtonProps) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const resolvedActiveColor = activeColor ?? palette.error;
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        style={styles.btn}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPressIn={() => {
          scale.value = withSpring(0.85, { damping: 15 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 15 });
        }}
        onPress={onPress}
      >
        <MaterialCommunityIcons
          name={icon as any}
          size={size}
          color={active ? resolvedActiveColor : palette.onSurfaceVariant}
        />
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    btn: {
      width: 40,
      height: 40,
      borderRadius: radius.lg,
      backgroundColor: palette.surfaceVariant,
      borderWidth: 1,
      borderColor: palette.outline,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
