import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';
import { pressScale } from '../theme/motion';
import { TactilePressable } from './TactilePressable';

interface ChapterPillProps {
  number: number;
  name: string;
  verseCount: number;
  onPress?: () => void;
}

export function ChapterPill({ number, name, verseCount, onPress }: ChapterPillProps) {
  return (
    <TactilePressable
      containerStyle={styles.card}
      style={styles.inner}
      hoverColor={colors.cardHover}
      scaleTo={pressScale.default}
      haptic="light"
      onPress={onPress}
    >
      <Text style={styles.chapterLabel}>CH.{number}</Text>
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
      <Text style={styles.verseCount}>{verseCount} verses</Text>
    </TactilePressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
  },
  inner: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  chapterLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.micro,
    color: colors.textMuted,
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
    marginTop: 6,
  },
  verseCount: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 4,
  },
});
