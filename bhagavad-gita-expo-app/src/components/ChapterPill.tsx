import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors, radius } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

interface ChapterPillProps {
  number: number;
  name: string;
  verseCount: number;
  versesRead?: number;
  progressPercent?: number;
  onPress?: () => void;
}

export function ChapterPill({
  number,
  name,
  verseCount,
  versesRead = 0,
  progressPercent = 0,
  onPress,
}: ChapterPillProps) {
  const scale = useSharedValue(1);
  const clampedPercent = Math.min(100, Math.max(0, Math.round(progressPercent)));
  const hasProgress = versesRead > 0;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.card, animStyle]}>
      <Pressable
        style={styles.inner}
        onPressIn={() => {
          scale.set(withSpring(0.96, { damping: 15 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(1, { damping: 15 }));
        }}
        onPress={onPress}
      >
        <View style={styles.body}>
          <Text style={styles.chapterLabel}>CH.{number}</Text>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <Text style={styles.verseCount}>
            {hasProgress ? `${versesRead} / ${verseCount} verses` : `${verseCount} verses`}
          </Text>
        </View>
        <View style={hasProgress ? styles.progressTrack : styles.progressSpacer}>
          {hasProgress && <View style={[styles.progressFill, { width: `${clampedPercent}%` }]} />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 142,
  },
  inner: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    minHeight: 124,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  body: {
    padding: 14,
    flex: 1,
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
    marginTop: 6,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: colors.accentMedium,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  progressSpacer: {
    width: '100%',
    height: 4,
    backgroundColor: 'transparent',
  },
});
