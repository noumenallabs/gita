import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';
import { cardStyle } from '../theme/cardStyles';

export interface ContinueReadingCardProps {
  chapter: number;
  verse: number;
  chapterName: string;
  versesRead: number;
  totalVerses: number;
  progressPercent: number;
  onPress: () => void;
}

export function ContinueReadingCard({
  chapter,
  verse,
  chapterName,
  versesRead,
  totalVerses,
  progressPercent,
  onPress,
}: ContinueReadingCardProps) {
  const clampedPercent = Math.min(100, Math.max(0, Math.round(progressPercent)));

  return (
    <View style={styles.container}>
      <Pressable
        style={({ pressed }) => [cardStyle(), styles.card, pressed && styles.pressed]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Continue reading Chapter ${chapter}, Verse ${verse}, ${clampedPercent}% complete`}
      >
        <View style={styles.headerRow}>
          <Text style={styles.label}>CONTINUE READING</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              {chapter}.{verse}
            </Text>
          </View>
        </View>

        <Text style={styles.chapterTitle} numberOfLines={2}>
          Chapter {chapter} · {chapterName}
        </Text>

        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${clampedPercent}%` }]} />
          </View>
          <View style={styles.progressMetaRow}>
            <Text style={styles.verseProgress}>
              {versesRead} of {totalVerses} verses
            </Text>
            <Text style={styles.percentText}>{clampedPercent}%</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.actionText}>Resume verse</Text>
          <MaterialCommunityIcons name="arrow-right" size={14} color={colors.accent} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  card: {
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.92,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.textMuted,
    letterSpacing: 3,
  },
  pill: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentMedium,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  chapterTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.verse,
    color: colors.text,
    marginBottom: 12,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.accentMedium,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  progressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  verseProgress: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  percentText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
});
