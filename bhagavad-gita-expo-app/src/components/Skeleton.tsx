import React, { useEffect, useState } from 'react';
import { Animated, View, StyleSheet, DimensionValue } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: Animated.WithAnimatedValue<object>;
}

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = radius.sm,
  style,
}: SkeletonProps) {
  const [opacity] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[styles.skeleton, { width, height, borderRadius, opacity }, style]}
    />
  );
}

export function SkeletonLine({
  width = '100%',
  height = 14,
}: {
  width?: DimensionValue;
  height?: number;
}) {
  return <Skeleton width={width} height={height} borderRadius={radius.sm} />;
}

export function SkeletonCircle({ size = 40 }: { size?: number }) {
  return <Skeleton width={size} height={size} borderRadius={size / 2} />;
}

export function SkeletonBlock({ height = 120 }: { height?: number }) {
  return <Skeleton width="100%" height={height} borderRadius={radius.md} />;
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <SkeletonLine width="60%" />
      <View style={styles.spacer} />
      <SkeletonLine width="100%" />
      <View style={styles.spacer} />
      <SkeletonLine width="80%" />
    </View>
  );
}

export function SkeletonDailyVerseContent() {
  return (
    <View testID="home-verse-skeleton">
      <SkeletonLine width="92%" height={20} />
      <View style={styles.spacerSmall} />
      <SkeletonLine width="78%" height={20} />
      <View style={styles.spacer} />
      <SkeletonLine width="88%" height={14} />
      <View style={styles.spacerSmall} />
      <SkeletonLine width="64%" height={14} />
      <View style={styles.spacer} />
      <SkeletonLine width="100%" height={15} />
      <View style={styles.spacerSmall} />
      <SkeletonLine width="94%" height={15} />
      <View style={styles.spacerSmall} />
      <SkeletonLine width="70%" height={15} />
      <View style={styles.spacerLarge} />
      <Skeleton width={116} height={14} borderRadius={radius.sm} />
    </View>
  );
}

export function SkeletonChapterPill() {
  return (
    <View style={styles.chapterPill}>
      <Skeleton width={40} height={10} borderRadius={radius.sm} />
      <View style={styles.chapterPillBody}>
        <SkeletonLine width="90%" height={14} />
        <View style={styles.spacerSmall} />
        <SkeletonLine width="65%" height={14} />
      </View>
      <Skeleton width={64} height={12} borderRadius={radius.sm} />
    </View>
  );
}

export function SkeletonVerseCard() {
  return (
    <View style={styles.verseCard}>
      <SkeletonLine width="30%" />
      <View style={styles.spacer} />
      <SkeletonBlock height={60} />
      <View style={styles.spacer} />
      <SkeletonLine width="90%" />
      <View style={styles.spacer} />
      <SkeletonLine width="70%" />
    </View>
  );
}

export function SkeletonChapterCard() {
  return (
    <View style={styles.chapterCard}>
      <View style={styles.chapterRow}>
        <View style={styles.chapterNumBox}>
          <Skeleton width={32} height={32} borderRadius={radius.lg} />
        </View>
        <View style={styles.chapterText}>
          <SkeletonLine width="68%" height={15} />
          <View style={styles.spacerSmall} />
          <SkeletonLine width="44%" height={12} />
        </View>
        <Skeleton width={56} height={12} borderRadius={radius.sm} />
      </View>
    </View>
  );
}

export function SkeletonVerseDetail() {
  return (
    <View testID="verse-detail-skeleton">
      <View style={styles.verseDetailSanskritCard}>
        <Skeleton width="86%" height={20} borderRadius={radius.sm} />
        <View style={styles.spacerSmall} />
        <Skeleton width="72%" height={20} borderRadius={radius.sm} />
        <View style={styles.spacerLarge} />
        <Skeleton width="80%" height={14} borderRadius={radius.sm} />
        <View style={styles.spacerSmall} />
        <Skeleton width="62%" height={14} borderRadius={radius.sm} />
      </View>

      <View style={styles.verseDetailTranslationSection}>
        <View style={styles.verseDetailTabs}>
          <Skeleton width={76} height={32} borderRadius={radius.full} />
          <Skeleton width={104} height={32} borderRadius={radius.full} />
          <Skeleton width={96} height={32} borderRadius={radius.full} />
        </View>

        <View style={styles.verseDetailTranslationCard}>
          <SkeletonLine width="100%" height={16} />
          <View style={styles.spacer} />
          <SkeletonLine width="94%" height={16} />
          <View style={styles.spacer} />
          <SkeletonLine width="88%" height={16} />
          <View style={styles.spacer} />
          <SkeletonLine width="64%" height={16} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.border,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  verseCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: spacing.sm,
  },
  chapterPill: {
    width: 140,
    minHeight: 120,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  chapterPillBody: {
    marginVertical: spacing.sm,
  },
  chapterCard: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chapterNumBox: {
    borderRadius: radius.lg,
    backgroundColor: colors.cardHover,
  },
  chapterText: {
    flex: 1,
    marginLeft: 10,
    marginRight: spacing.md,
  },
  verseDetailSanskritCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
  },
  verseDetailTranslationSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  verseDetailTabs: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  verseDetailTranslationCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  spacer: {
    height: spacing.md,
  },
  spacerSmall: {
    height: 8,
  },
  spacerLarge: {
    height: spacing.lg,
  },
});
