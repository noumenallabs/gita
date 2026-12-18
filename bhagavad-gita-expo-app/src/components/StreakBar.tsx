import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, ThemePalette } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

interface StreakBarProps {
  streak: number;
  message?: string;
}

export function StreakBar({ streak, message = 'Keep it up!' }: StreakBarProps) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const breathe = useSharedValue(1);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(withTiming(1.1, { duration: 1250 }), withTiming(1, { duration: 1250 })),
      -1,
      false
    );
  }, [breathe]);

  const breatheStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathe.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Animated.View style={[styles.iconWrap, breatheStyle]}>
          <MaterialCommunityIcons name="fire" size={18} color={palette.onPrimaryContainer} />
        </Animated.View>
        <View style={styles.textWrap}>
          <Text style={styles.count}>{streak}-day streak</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{streak}</Text>
        </View>
      </View>
    </View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.lg,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.xl,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    iconWrap: {
      width: 32,
      height: 32,
      borderRadius: radius.lg,
      backgroundColor: palette.primaryContainer,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    textWrap: {
      flex: 1,
    },
    count: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onSurface,
      letterSpacing: 0.2,
    },
    message: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
      marginTop: 1,
    },
    badge: {
      backgroundColor: palette.primaryContainer,
      borderRadius: radius.full,
      paddingHorizontal: 10,
      paddingVertical: 3,
    },
    badgeText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.small,
      color: palette.onPrimaryContainer,
    },
  });
