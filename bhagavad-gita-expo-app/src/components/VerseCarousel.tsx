import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, ThemePalette } from '../theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../theme/typography';

interface VerseItem {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  english: string;
}

interface VerseCarouselProps {
  verses: VerseItem[];
  onSelect?: (verse: VerseItem) => void;
}

export function VerseCarousel({ verses, onSelect }: VerseCarouselProps) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={292}
      decelerationRate="fast"
      contentContainerStyle={styles.scrollContent}
      style={styles.scroll}
    >
      {verses.map((v, i) => (
        <CarouselCard key={v.id} verse={v} index={i} onSelect={onSelect} styles={styles} />
      ))}
    </ScrollView>
  );
}

function CarouselCard({
  verse,
  onSelect,
  styles,
}: {
  verse: VerseItem;
  index: number;
  onSelect?: (v: VerseItem) => void;
  styles: ReturnType<typeof createStyles>;
}) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.card, animStyle]}>
      <Pressable
        style={styles.cardInner}
        onPressIn={() => {
          scale.value = withSpring(0.96, { damping: 15 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 15 });
        }}
        onPress={() => onSelect?.(verse)}
      >
        <View style={styles.cardBadge}>
          <Text style={styles.badgeText}>
            {verse.chapter}.{verse.verse}
          </Text>
        </View>
        <Text style={styles.sanskrit} numberOfLines={3}>
          {verse.sanskrit}
        </Text>
        <Text style={styles.english} numberOfLines={3}>
          {verse.english}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    scroll: {
      marginHorizontal: -spacing.lg,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      gap: 12,
    },
    card: {
      width: 280,
    },
    cardInner: {
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.xl,
      padding: spacing.xl,
      minHeight: 180,
      shadowColor: palette.cardShadowColor,
      shadowOffset: { width: 0, height: palette.isDark ? 0 : 2 },
      shadowOpacity: palette.isDark ? 0.1 : palette.cardShadowOpacity,
      shadowRadius: palette.isDark ? 30 : 12,
      elevation: palette.isDark ? 0 : 1,
    },
    cardBadge: {
      alignSelf: 'flex-start',
      backgroundColor: palette.primaryContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.full,
      paddingHorizontal: 10,
      paddingVertical: 3,
      marginBottom: 12,
    },
    badgeText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.small,
      color: palette.onPrimaryContainer,
    },
    sanskrit: {
      fontFamily: 'serif',
      fontSize: fontSize.sanskrit,
      color: palette.onSurface,
      lineHeight: fontSize.sanskrit * lh.sanskritTight,
      marginBottom: 10,
    },
    english: {
      fontFamily: fonts.body,
      fontSize: fontSize.body,
      color: palette.onSurfaceVariant,
      lineHeight: fontSize.body * lh.relaxed,
    },
  });
