import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors, radius } from '../theme/colors';

interface ActionButtonProps {
  icon: string;
  onPress?: () => void;
  active?: boolean;
  activeColor?: string;
  size?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export function ActionButton({
  icon,
  onPress,
  active = false,
  activeColor = colors.red,
  size = 22,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: ActionButtonProps) {
  const scale = useSharedValue(1);
  const isDisabled = disabled || !onPress;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        testID={testID}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: isDisabled, selected: active }}
        style={[styles.btn, isDisabled && styles.btnDisabled]}
        onPressIn={() => {
          if (isDisabled) return;
          scale.set(withSpring(0.85, { damping: 15 }));
        }}
        onPressOut={() => {
          if (isDisabled) return;
          scale.set(withSpring(1, { damping: 15 }));
        }}
        onPress={isDisabled ? undefined : onPress}
      >
        <MaterialCommunityIcons
          name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
          size={size}
          color={active ? activeColor : colors.textMuted}
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.4,
  },
});
