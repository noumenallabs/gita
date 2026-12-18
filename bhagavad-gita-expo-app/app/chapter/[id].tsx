import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../../src/theme/typography';
import { SacredBackground } from '../../src/components/SacredBackground';
import { useChapter, useChapterVerses } from '../../src/hooks/useGitaData';
import type { Shloka } from '../../src/types';

export default function ChapterDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const parsedChapter = Number(rawId);
  const isValidChapter =
    Number.isInteger(parsedChapter) && parsedChapter >= 1 && parsedChapter <= 18;
  const chapterNum = isValidChapter ? parsedChapter : 0;

  const {
    data: chapterData,
    isLoading: isChapterLoading,
  } = useChapter(chapterNum);
  const {
    data: paginatedData,
    isLoading: isVersesLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useChapterVerses(chapterNum);

  const mergedVerses = useMemo<Shloka[]>(() => {
    const chapterVersesByNum = new Map<number, Shloka>();
    for (const v of chapterData?.verses ?? []) {
      chapterVersesByNum.set(v.verse, v);
    }

    const paginated = paginatedData?.pages.flatMap((page) => page.verses) ?? [];
    if (paginated.length > 0) {
      return paginated.map((item) => {
        const enriched = chapterVersesByNum.get(item.verse);
        if (!enriched) return item;
        return {
          ...item,
          sanskrit: item.sanskrit || enriched.sanskrit,
          transliteration: item.transliteration || enriched.transliteration,
          translations: {
            ...enriched.translations,
            ...item.translations,
            english: item.translations.english || enriched.translations.english,
            wordByWord: item.translations.wordByWord || enriched.translations.wordByWord,
            commentary: item.translations.commentary || enriched.translations.commentary,
          },
        };
      });
    }

    return chapterData?.verses ?? [];
  }, [chapterData?.verses, paginatedData?.pages]);

  const paginatedTotal = paginatedData?.pages[0]?.total ?? 0;
  const verseCount =
    chapterData?.verseCount || paginatedTotal || mergedVerses.length;

  const verseNumbers = useMemo(
    () => Array.from({ length: verseCount }, (_, index) => index + 1),
    [verseCount]
  );

  const isLoading = isChapterLoading && isVersesLoading && !chapterData;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/chapters');
    }
  }, [router]);

  const handleOpenVerse = useCallback(
    (verseNumber: number) => {
      router.push(`/verse/${chapterNum}-${verseNumber}`);
    },
    [chapterNum, router]
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const renderJumpChip = useCallback(
    ({ item: verseNumber }: { item: number }) => (
      <Pressable
        style={({ pressed }) => [
          styles.jumpChip,
          pressed && styles.jumpChipPressed,
        ]}
        onPress={() => handleOpenVerse(verseNumber)}
        accessibilityRole="button"
        accessibilityLabel={`Jump to verse ${chapterNum}.${verseNumber}`}
      >
        {({ pressed }) => (
          <Text
            style={[
              styles.jumpChipText,
              pressed && styles.jumpChipTextPressed,
            ]}
          >
            {verseNumber}
          </Text>
        )}
      </Pressable>
    ),
    [chapterNum, handleOpenVerse]
  );

  const renderVerseCard = useCallback(
    ({ item }: { item: Shloka }) => {
      const preview =
        item.translations?.english ||
        item.transliteration ||
        item.sanskrit ||
        `Read verse ${chapterNum}.${item.verse}`;

      return (
        <Pressable
          style={({ pressed }) => [
            styles.verseCard,
            pressed && styles.verseCardPressed,
          ]}
          onPress={() => handleOpenVerse(item.verse)}
          accessibilityRole="button"
          accessibilityLabel={`Verse ${chapterNum}.${item.verse}`}
        >
          <View style={styles.verseCardBody}>
            <View style={styles.verseBadge}>
              <Text style={styles.verseBadgeText}>
                {chapterNum}.{item.verse}
              </Text>
            </View>
            <Text style={styles.versePreview} numberOfLines={2}>
              {preview}
            </Text>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={colors.textMuted}
          />
        </Pressable>
      );
    },
    [chapterNum, handleOpenVerse]
  );

  if (!isValidChapter) {
    return (
      <View style={styles.screen}>
        <SacredBackground />
        <SafeAreaView style={styles.safe} edges={['top']}>
          <View style={styles.header}>
            <Pressable
              style={styles.backBtn}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Go back to chapters"
            >
              <MaterialCommunityIcons
                name="chevron-left"
                size={22}
                color={colors.text}
              />
            </Pressable>
          </View>
          <View style={styles.emptyCardWrap}>
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="book-alert-outline"
                size={32}
                color={colors.textMuted}
              />
              <Text style={styles.emptyTitle}>Chapter not found</Text>
              <Text style={styles.emptySubtitle}>
                Please select a chapter between 1 and 18.
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const chapterTitle = chapterData?.translation || `Chapter ${chapterNum}`;
  const sanskritName = chapterData?.name || '';
  const subtitleText = sanskritName
    ? `${sanskritName} · ${verseCount} verses`
    : `${verseCount} verses`;
  const summaryText =
    chapterData?.summary ||
    'Chapter summary is unavailable offline. Reconnect to load the full chapter overview and translations.';

  const listHeader = (
    <View style={styles.headerContainer}>
      {/* Top Navigation Bar */}
      <Animated.View entering={FadeInDown.duration(350)}>
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [
              styles.backBtn,
              pressed && styles.backBtnPressed,
            ]}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Go back to chapters"
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={22}
              color={colors.text}
            />
          </Pressable>
          <View style={styles.chapterPill}>
            <Text style={styles.chapterPillText}>Chapter {chapterNum}</Text>
          </View>
        </View>
      </Animated.View>

      {/* Chapter Overview Card */}
      <Animated.View entering={FadeInDown.delay(80).duration(350)}>
        <View style={styles.overviewCard}>
          <Text style={styles.chapterTitle}>{chapterTitle}</Text>
          <Text style={styles.chapterSubtitle}>{subtitleText}</Text>
          <Text style={styles.chapterSummary}>{summaryText}</Text>
        </View>
      </Animated.View>

      {/* Jump to Verse Strip */}
      {verseCount > 0 && (
        <Animated.View entering={FadeInDown.delay(140).duration(350)}>
          <View style={styles.jumpSection}>
            <Text style={styles.sectionLabel}>JUMP TO VERSE</Text>
            <FlatList
              data={verseNumbers}
              keyExtractor={(item) => String(item)}
              renderItem={renderJumpChip}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.jumpStripContent}
            />
          </View>
        </Animated.View>
      )}
    </View>
  );

  const listEmpty = isLoading ? (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="small" color={colors.accent} />
      <Text style={styles.loadingText}>Loading chapter verses...</Text>
    </View>
  ) : (
    <View style={styles.emptyCard}>
      <MaterialCommunityIcons
        name="cloud-off-outline"
        size={28}
        color={colors.textMuted}
      />
      <Text style={styles.emptyTitle}>Offline verse previews unavailable</Text>
      <Text style={styles.emptySubtitle}>
        {verseCount > 0
          ? `Use the Jump to Verse strip above to open any of the ${verseCount} verses, or reconnect to load verse previews.`
          : 'Connect to the internet to load verses for this chapter.'}
      </Text>
    </View>
  );

  const listFooter = isFetchingNextPage ? (
    <View style={styles.footerLoading}>
      <ActivityIndicator size="small" color={colors.accent} />
      <Text style={styles.loadingText}>Loading more verses...</Text>
    </View>
  ) : hasNextPage ? (
    <Pressable style={styles.loadMoreBtn} onPress={handleEndReached}>
      <Text style={styles.loadMoreText}>Load more verses</Text>
    </Pressable>
  ) : null;

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <FlatList
          data={mergedVerses}
          keyExtractor={(item) => `${item.chapter}-${item.verse}`}
          renderItem={renderVerseCard}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          ListFooterComponent={listFooter}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) + 32 },
          ]}
        />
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
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  headerContainer: {
    gap: 20,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: colors.cardHover,
  },
  chapterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.3)',
  },
  chapterPillText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
    letterSpacing: 0.4,
  },
  overviewCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  chapterTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.text,
  },
  chapterSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textMuted,
    marginTop: 6,
  },
  chapterSummary: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: fontSize.body * lh.normal,
    color: colors.textSoft,
    marginTop: 14,
  },
  jumpSection: {
    gap: 10,
  },
  sectionLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.textMuted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  jumpStripContent: {
    gap: 10,
    paddingVertical: 2,
  },
  jumpChip: {
    minWidth: 40,
    height: 40,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpChipPressed: {
    backgroundColor: colors.accentMedium,
    borderColor: 'rgba(212,162,76,0.5)',
  },
  jumpChipText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  jumpChipTextPressed: {
    color: colors.accent,
  },
  verseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: 12,
  },
  verseCardPressed: {
    backgroundColor: colors.cardHover,
  },
  verseCardBody: {
    flex: 1,
    gap: 8,
  },
  verseBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.3)',
  },
  verseBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  versePreview: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: fontSize.body * 1.4,
    color: colors.text,
  },
  loadingWrap: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textMuted,
  },
  emptyCardWrap: {
    paddingHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: fontSize.body * lh.normal,
    color: colors.textSoft,
    textAlign: 'center',
  },
  footerLoading: {
    paddingVertical: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadMoreBtn: {
    alignSelf: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.3)',
  },
  loadMoreText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
});
