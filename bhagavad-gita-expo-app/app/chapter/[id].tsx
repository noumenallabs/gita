import React, { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { SacredBackground } from '../../src/components/SacredBackground';
import { useChapter, useChapters, useChapterVerses } from '../../src/hooks/useGitaData';
import type { Shloka } from '../../src/types';

export default function ChapterOverviewScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const parsedId = Number(params.id);
  const chapterNum = Number.isInteger(parsedId) && parsedId >= 1 && parsedId <= 18 ? parsedId : 0;

  const { data: chapters } = useChapters();
  const { data: chapterData, isLoading: chapterLoading } = useChapter(chapterNum);
  const {
    data: versePages,
    isLoading: versesLoading,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useChapterVerses(chapterNum);

  // Automatically paginate chapters with > 50 verses (e.g., Chapter 2 has 72 verses)
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const cachedChapter = useMemo(
    () => chapters?.find(c => c.number === chapterNum) ?? null,
    [chapters, chapterNum]
  );

  const chapterMeta = useMemo(() => {
    if (chapterData) {
      return {
        number: chapterData.number,
        name: chapterData.name,
        translation: chapterData.translation,
        summary: chapterData.summary,
        verseCount: chapterData.verseCount,
      };
    }
    if (cachedChapter) {
      return {
        number: cachedChapter.number,
        name: cachedChapter.name,
        translation: cachedChapter.translation,
        summary: cachedChapter.summary,
        verseCount: cachedChapter.verses,
      };
    }
    return null;
  }, [chapterData, cachedChapter]);

  const verses: Shloka[] = useMemo(() => {
    const paginated = versePages?.pages.flatMap(page => page.verses) ?? [];
    const source = paginated.length > 0 ? paginated : (chapterData?.verses ?? []);
    const seen = new Set<number>();
    const deduped: Shloka[] = [];
    for (const v of source) {
      if (!seen.has(v.verse)) {
        seen.add(v.verse);
        deduped.push(v);
      }
    }
    return deduped.sort((a, b) => a.verse - b.verse);
  }, [versePages, chapterData]);

  const totalVerseCount = chapterMeta?.verseCount || versePages?.pages[0]?.total || verses.length;

  const isLoadingHeader = chapterLoading && !chapterMeta;

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(350)}>
            <View style={styles.header}>
              <Pressable
                style={styles.backBtn}
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
              </Pressable>
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>
                  {chapterNum > 0 ? `Chapter ${chapterNum}` : 'Chapter'}
                </Text>
              </View>
            </View>
          </Animated.View>

          {isLoadingHeader ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.loadingText}>Loading chapter...</Text>
            </View>
          ) : !chapterMeta ? (
            <View style={styles.emptyWrap}>
              <MaterialCommunityIcons name="cloud-off-outline" size={36} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>
                {chapterNum > 0
                  ? `Chapter ${chapterNum} is unavailable offline`
                  : 'Chapter not found'}
              </Text>
              <Text style={styles.emptySubtitle}>
                Connect to the internet to load all 18 chapters and verses, or return to browse
                available chapters.
              </Text>
              <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
                <Text style={styles.secondaryBtnText}>Back to Chapters</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Chapter Overview Card */}
              <Animated.View
                entering={FadeInDown.delay(80).duration(350)}
                style={styles.sectionPad}
              >
                <View style={cardStyle({ glow: true })}>
                  <View style={styles.overviewContent}>
                    <View style={styles.overviewMetaRow}>
                      <Text style={styles.overviewEyebrow}>CHAPTER {chapterMeta.number}</Text>
                      <Text style={styles.overviewVerseCount}>
                        {totalVerseCount} {totalVerseCount === 1 ? 'verse' : 'verses'}
                      </Text>
                    </View>

                    <Text style={styles.chapterTitle}>{chapterMeta.translation}</Text>
                    {!!chapterMeta.name && (
                      <Text style={styles.chapterSanskrit}>{chapterMeta.name}</Text>
                    )}

                    {!!chapterMeta.summary && (
                      <>
                        <View style={styles.divider} />
                        <Text style={styles.summaryText}>{chapterMeta.summary}</Text>
                      </>
                    )}

                    <Pressable
                      style={styles.startReadingBtn}
                      onPress={() => router.push(`/verse/${chapterMeta.number}-1`)}
                      accessibilityRole="button"
                      accessibilityLabel={`Start reading Chapter ${chapterMeta.number} Verse 1`}
                    >
                      <MaterialCommunityIcons
                        name="book-open-page-variant-outline"
                        size={18}
                        color={colors.bgDeep}
                      />
                      <Text style={styles.startReadingText}>Start Reading (Verse 1)</Text>
                      <MaterialCommunityIcons name="arrow-right" size={16} color={colors.bgDeep} />
                    </Pressable>
                  </View>
                </View>
              </Animated.View>

              {/* Verses Index */}
              <Animated.View
                entering={FadeInDown.delay(160).duration(350)}
                style={styles.versesSection}
              >
                <View style={styles.versesHeader}>
                  <Text style={styles.versesHeading}>Verses</Text>
                  <Text style={styles.versesSubheading}>
                    {verses.length > 0 && verses.length < totalVerseCount
                      ? `${verses.length} of ${totalVerseCount} available`
                      : `${totalVerseCount} ${totalVerseCount === 1 ? 'verse' : 'verses'}`}
                  </Text>
                </View>

                {versesLoading && verses.length === 0 ? (
                  <View style={styles.loadingWrap}>
                    <ActivityIndicator size="small" color={colors.accent} />
                    <Text style={styles.loadingText}>Loading verses...</Text>
                  </View>
                ) : verses.length === 0 ? (
                  <View style={styles.noVersesCard}>
                    <Text style={styles.noVersesText}>
                      Individual verses for this chapter are not cached offline.
                    </Text>
                  </View>
                ) : (
                  <View style={styles.verseList}>
                    {verses.map(v => {
                      const preview =
                        v.translations?.english || v.transliteration || v.sanskrit || '';
                      return (
                        <Pressable
                          key={`${v.chapter}-${v.verse}`}
                          style={styles.verseRow}
                          onPress={() => router.push(`/verse/${v.chapter}-${v.verse}`)}
                          accessibilityRole="button"
                          accessibilityLabel={`Open Chapter ${v.chapter} Verse ${v.verse}`}
                        >
                          <View style={styles.verseNumBadge}>
                            <Text style={styles.verseNumText}>{v.verse}</Text>
                          </View>
                          <View style={styles.verseInfo}>
                            <Text style={styles.verseLabel}>
                              Verse {v.chapter}.{v.verse}
                            </Text>
                            {!!preview && (
                              <Text style={styles.versePreview} numberOfLines={2}>
                                {preview}
                              </Text>
                            )}
                          </View>
                          <MaterialCommunityIcons
                            name="chevron-right"
                            size={16}
                            color={colors.textMuted}
                          />
                        </Pressable>
                      );
                    })}

                    {isFetchingNextPage && (
                      <View style={styles.paginationStatus}>
                        <ActivityIndicator size="small" color={colors.accent} />
                        <Text style={styles.paginationText}>Loading remaining verses...</Text>
                      </View>
                    )}

                    {hasNextPage && !isFetchingNextPage && (
                      <Pressable
                        style={styles.loadMoreBtn}
                        onPress={() => fetchNextPage()}
                        accessibilityRole="button"
                      >
                        <Text style={styles.loadMoreText}>Load more verses</Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </Animated.View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.lg,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: 18,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadge: {
    marginLeft: 12,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.16)',
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  headerBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  sectionPad: {
    paddingHorizontal: spacing.lg,
  },
  overviewContent: {
    padding: spacing.xl,
  },
  overviewMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  overviewEyebrow: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.accent,
    letterSpacing: 2.5,
  },
  overviewVerseCount: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  chapterTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.title,
    color: colors.text,
    lineHeight: fontSize.title * lh.tight,
  },
  chapterSanskrit: {
    fontFamily: fonts.bodyItalic,
    fontSize: fontSize.bodyLarge,
    color: colors.textSoft,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 16,
  },
  summaryText: {
    fontFamily: fonts.body,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
    lineHeight: fontSize.bodyLarge * lh.relaxed,
    marginBottom: 20,
  },
  startReadingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
  },
  startReadingText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.bgDeep,
  },
  versesSection: {
    paddingHorizontal: spacing.lg,
    marginTop: 24,
  },
  versesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  versesHeading: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
  },
  versesSubheading: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  verseList: {
    gap: 10,
  },
  verseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  verseNumBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseNumText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  verseInfo: {
    flex: 1,
  },
  verseLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  versePreview: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    lineHeight: fontSize.small * lh.normal,
    marginTop: 2,
  },
  paginationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  paginationText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  loadMoreBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.25)',
    borderRadius: radius.lg,
    paddingVertical: 12,
    marginTop: 4,
  },
  loadMoreText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  loadingWrap: {
    padding: spacing.xxxl,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textMuted,
  },
  emptyWrap: {
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.relaxed,
  },
  secondaryBtn: {
    marginTop: 8,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.3)',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: 10,
  },
  secondaryBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  noVersesCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  noVersesText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
