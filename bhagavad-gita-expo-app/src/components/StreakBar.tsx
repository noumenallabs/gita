import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

interface StreakBarProps {
  streak: number;
  message?: string;
}

export function StreakBar({ streak, message }: StreakBarProps) {
  const breathe = useSharedValue(1);
  const displayMessage = message ?? (streak > 0 ? 'Keep it up!' : 'Start reading today');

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
          <MaterialCommunityIcons name="fire" size={18} color={colors.accent} />
        </Animated.View>
        <View style={styles.textWrap}>
          <Text style={styles.count}>{streak}-day streak</Text>
          <Text style={styles.message}>{displayMessage}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{streak}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    backgroundColor: colors.accentMedium,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textWrap: {
    flex: 1,
  },
  count: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
    letterSpacing: 0.2,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 1,
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentMedium,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
});
