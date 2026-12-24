import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { SacredBackground } from '../../src/components/SacredBackground';
import { PageContainer } from '../../src/components/PageContainer';
import { useBreakpoint } from '../../src/hooks/useBreakpoint';
import { useChapters } from '../../src/hooks/useGitaData';

export default function ChaptersScreen() {
  const router = useRouter();
  const { data: chapters, isLoading } = useChapters();
  const { isMobile, isTablet, isDesktop } = useBreakpoint();

  const totalChapters = 18;
  const loadedCount = chapters?.length || 0;
  const columns = isDesktop ? 3 : isTablet ? 2 : 1;

  const chapterRows = useMemo(() => {
    if (!chapters || columns === 1) {
      return [];
    }
    const rows: Array<typeof chapters> = [];
    for (let i = 0; i < chapters.length; i += columns) {
      rows.push(chapters.slice(i, i + columns));
    }
    return rows;
  }, [chapters, columns]);

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={isDesktop ? [] : ['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <PageContainer variant="wide" testID="chapters-page-container">
            <Animated.View entering={FadeInDown.duration(400)}>
              <View style={[styles.headerRow, !isMobile && styles.headerRowWide]}>
                <Text style={[styles.screenTitle, !isMobile && styles.screenTitleWide]}>
                  Chapters
                </Text>
                <View style={styles.headerBadge}>
                  <Text style={styles.headerBadgeText}>
                    {loadedCount} / {totalChapters}
                  </Text>
                </View>
              </View>
            </Animated.View>

            {isLoading ? (
              <View style={styles.loadingWrap}>
                <Text style={styles.loadingText}>Loading chapters...</Text>
              </View>
            ) : columns === 1 ? (
              <View style={styles.chapterList} testID="chapters-grid-1">
                {chapters?.map((ch, i) => (
                  <Animated.View
                    key={ch.number}
                    entering={FadeInDown.delay(100 + Math.min(i, 10) * 35).duration(300)}
                  >
                    <Pressable
                      style={({ pressed }) => [
                        cardStyle(),
                        styles.chapterItemMobile,
                        pressed && styles.cardPressed,
                      ]}
                      onPress={() => router.push(`/verse/${ch.number}-1`)}
                    >
                      <View style={styles.chapterLeft}>
                        <View style={styles.chapterNumMobile}>
                          <Text style={styles.chapterNumText}>{ch.number}</Text>
                        </View>
                        <View style={styles.chapterInfo}>
                          <Text style={styles.chapterNameMobile}>{ch.translation}</Text>
                          <Text style={styles.chapterSanskrit}>{ch.name}</Text>
                        </View>
                      </View>
                      <View style={styles.chapterRight}>
                        <Text style={styles.verseCount}>{ch.verses} verses</Text>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={16}
                          color={colors.textMuted}
                        />
                      </View>
                    </Pressable>
                  </Animated.View>
                ))}
              </View>
            ) : (
              <View style={styles.gridContainer} testID={`chapters-grid-${columns}`}>
                {chapterRows.map((row, rowIndex) => (
                  <View key={`row-${rowIndex}`} style={styles.gridRow}>
                    {row.map((ch, colIndex) => {
                      const idx = rowIndex * columns + colIndex;
                      return (
                        <Animated.View
                          key={ch.number}
                          style={styles.gridCell}
                          entering={FadeInDown.delay(80 + Math.min(idx, 12) * 35).duration(300)}
                        >
                          <Pressable
                            style={({ pressed }) => [
                              cardStyle(),
                              styles.chapterCardGrid,
                              pressed && styles.cardPressed,
                            ]}
                            onPress={() => router.push(`/verse/${ch.number}-1`)}
                          >
                            <View>
                              <View style={styles.chapterNumGrid}>
                                <Text style={styles.chapterNumText}>{ch.number}</Text>
                              </View>
                              <Text style={styles.chapterNameGrid}>{ch.translation}</Text>
                              <Text style={styles.chapterSanskritGrid}>{ch.name}</Text>
                            </View>
                            <View style={styles.cardFooter}>
                              <Text style={styles.verseCountGrid}>{ch.verses} verses</Text>
                              <MaterialCommunityIcons
                                name="chevron-right"
                                size={16}
                                color={colors.textMuted}
                              />
                            </View>
                          </Pressable>
                        </Animated.View>
                      );
                    })}
                    {row.length < columns &&
                      Array.from({ length: columns - row.length }).map((_, spacerIdx) => (
                        <View key={`spacer-${spacerIdx}`} style={styles.gridCell} />
                      ))}
                  </View>
                ))}
              </View>
            )}
          </PageContainer>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: spacing.lg, paddingBottom: 40 },
  scrollContentDesktop: { paddingTop: spacing.xxxl, paddingBottom: 64 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerRowWide: {
    marginBottom: 28,
  },
  screenTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
  },
  screenTitleWide: {
    fontSize: 34,
    letterSpacing: -0.3,
  },
  headerBadge: {
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  headerBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  loadingWrap: { padding: spacing.xxxl, alignItems: 'center' },
  loadingText: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.textMuted },
  chapterList: { gap: 10 },
  chapterItemMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  chapterLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  chapterNumMobile: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  chapterInfo: { flex: 1 },
  chapterNameMobile: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  chapterSanskrit: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    marginTop: 2,
  },
  chapterRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verseCount: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textMuted },
  gridContainer: {
    gap: 20,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 20,
  },
  gridCell: {
    flex: 1,
  },
  chapterCardGrid: {
    flex: 1,
    minHeight: 204,
    borderRadius: radius['2xl'],
    padding: spacing.xxl,
    justifyContent: 'space-between',
  },
  chapterNumGrid: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  chapterNameGrid: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 21,
    lineHeight: 27,
    color: colors.text,
  },
  chapterSanskritGrid: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    marginTop: 6,
  },
  cardFooter: {
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verseCountGrid: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  cardPressed: {
    backgroundColor: colors.surfaceHigh,
    borderColor: colors.borderHighlight,
  },
});
