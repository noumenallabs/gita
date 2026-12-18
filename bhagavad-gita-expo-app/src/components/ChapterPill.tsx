import React, { useMemo } from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, ThemePalette } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

interface ChapterPillProps {
  number: number;
  name: string;
  verseCount: number;
  onPress?: () => void;
}

export function ChapterPill({ number, name, verseCount, onPress }: ChapterPillProps) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.card, animStyle]}>
      <Pressable
        style={styles.inner}
        onPressIn={() => {
          scale.value = withSpring(0.96, { damping: 15 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 15 });
        }}
        onPress={onPress}
      >
        <Text style={styles.chapterLabel}>CH.{number}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>
        <Text style={styles.verseCount}>{verseCount} verses</Text>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    card: {
      width: 140,
    },
    inner: {
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.xl,
      padding: spacing.lg,
      minHeight: 120,
      justifyContent: 'space-between',
    },
    chapterLabel: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.micro,
      color: palette.onSurfaceMuted,
      letterSpacing: 2,
      textTransform: 'uppercase' as const,
    },
    name: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onSurface,
      marginTop: 6,
    },
    verseCount: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
      marginTop: 4,
    },
  });
