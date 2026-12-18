import React, { useCallback } from 'react';
import {
  Platform,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors } from '../theme/colors';
import { pressScale, spatialSpring, triggerHaptic, type HapticKind } from '../theme/motion';

type WebPressableState = PressableStateCallbackType & {
  hovered?: boolean;
};

export interface TactilePressableProps extends Omit<PressableProps, 'style' | 'children'> {
  children?: React.ReactNode | ((state: WebPressableState) => React.ReactNode);
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  hoverColor?: string;
  hoverStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: HapticKind;
}

export function TactilePressable({
  children,
  style,
  containerStyle,
  hoverColor = colors.cardHover,
  hoverStyle,
  pressedStyle,
  scaleTo = pressScale.default,
  haptic = 'light',
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: TactilePressableProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      if (!disabled) {
        // eslint-disable-next-line react-hooks/immutability
        scale.value = withSpring(scaleTo, spatialSpring.fast);
      }
      onPressIn?.(event);
    },
    [disabled, onPressIn, scale, scaleTo]
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      // eslint-disable-next-line react-hooks/immutability
      scale.value = withSpring(1, spatialSpring.fast);
      onPressOut?.(event);
    },
    [onPressOut, scale]
  );

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (!disabled) {
        void triggerHaptic(haptic);
      }
      onPress?.(event);
    },
    [disabled, haptic, onPress]
  );

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={(state) => {
          const webState = state as WebPressableState;
          const isInteractive = !disabled;
          const isHovered = isInteractive && Boolean(webState.hovered);
          const isPressed = isInteractive && webState.pressed;

          return [
            Platform.OS === 'web' && isInteractive ? ({ cursor: 'pointer' } as ViewStyle) : null,
            style,
            isHovered && hoverColor ? { backgroundColor: hoverColor } : null,
            isHovered ? hoverStyle : null,
            isPressed ? (pressedStyle ?? { opacity: 0.94 }) : null,
          ];
        }}
      >
        {children as PressableProps['children']}
      </Pressable>
    </Animated.View>
  );
}
