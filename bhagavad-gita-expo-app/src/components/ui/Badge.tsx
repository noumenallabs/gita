import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { colors } from '../../theme/colors';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'medium',
  style,
  textStyle,
}) => {
  const getBadgeStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: size === 'small' ? 10 : size === 'large' ? 16 : 12,
      paddingHorizontal: size === 'small' ? 6 : size === 'large' ? 12 : 8,
      paddingVertical: size === 'small' ? 2 : size === 'large' ? 6 : 4,
      alignSelf: 'flex-start',
      alignItems: 'center',
      justifyContent: 'center',
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: colors.accent,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: colors.accentSoft,
          borderWidth: 1,
          borderColor: colors.accentBorder,
        };
      case 'success':
        return {
          ...baseStyle,
          backgroundColor: colors.green,
        };
      case 'warning':
        return {
          ...baseStyle,
          backgroundColor: colors.accent,
        };
      case 'error':
        return {
          ...baseStyle,
          backgroundColor: colors.red,
        };
      case 'default':
      default:
        return {
          ...baseStyle,
          backgroundColor: colors.card,
        };
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseTextStyle: TextStyle = {
      fontSize: size === 'small' ? 10 : size === 'large' ? 14 : 12,
      fontWeight: '600',
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseTextStyle,
          color: colors.white,
        };
      case 'secondary':
        return {
          ...baseTextStyle,
          color: colors.accent,
        };
      case 'success':
        return {
          ...baseTextStyle,
          color: colors.white,
        };
      case 'warning':
        return {
          ...baseTextStyle,
          color: colors.white,
        };
      case 'error':
        return {
          ...baseTextStyle,
          color: colors.white,
        };
      case 'default':
      default:
        return {
          ...baseTextStyle,
          color: colors.text,
        };
    }
  };

  return (
    <View style={[getBadgeStyle(), style]}>
      {typeof children === 'string' ? (
        <Text style={[getTextStyle(), textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
};
