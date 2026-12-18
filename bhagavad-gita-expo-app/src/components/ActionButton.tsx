import React from 'react';
import { StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius } from '../theme/colors';
import { pressScale } from '../theme/motion';
import { TactilePressable } from './TactilePressable';

interface ActionButtonProps {
  icon: string;
  onPress?: () => void;
  active?: boolean;
  activeColor?: string;
  size?: number;
}

export function ActionButton({
  icon,
  onPress,
  active = false,
  activeColor = colors.red,
  size = 22,
}: ActionButtonProps) {
  return (
    <TactilePressable
      style={styles.btn}
      hoverColor={active ? colors.accentMedium : colors.cardHover}
      pressedStyle={styles.btnPressed}
      scaleTo={pressScale.compact}
      haptic="light"
      onPress={onPress}
    >
      <MaterialCommunityIcons
        name={icon as React.ComponentProps<typeof MaterialCommunityIcons>['name']}
        size={size}
        color={active ? activeColor : colors.textMuted}
      />
    </TactilePressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: {
    backgroundColor: colors.cardHover,
    borderColor: colors.accent,
  },
});
