import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../../src/theme/typography';
import { SacredBackground } from '../../src/components/SacredBackground';
import { useChapters, useSearchVerses, useVerse } from '../../src/hooks/useGitaData';
import { parseVerseReference } from '../../src/utils/verseReference';

const SEARCH_DEBOUNCE_MS = 280;

export default function ChaptersScreen() {
  const router = useRouter();
  const { data: chapters, isLoading } = useChapters();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const parsedRef = useMemo(
    () => parseVerseReference(searchInput, chapters),
    [searchInput, chapters]
  );

  const directJumpChapter = parsedRef.kind === 'valid' ? parsedRef.chapter : 0;
  const directJumpVerse = parsedRef.kind === 'valid' ? parsedRef.verse : 0;

  const { data: previewVerse } = useVerse(directJumpChapter, directJumpVerse);

  const keywordQuery = parsedRef.kind === 'none' ? debouncedQuery : '';
  const isKeywordSearchActive = keywordQuery.length >= 2;
  const { data: searchData, isLoading: isSearching } = useSearchVerses(keywordQuery);

  const loadedCount = chapters?.length || 0;
  const chapterCountLabel =
    loadedCount > 0 ? `${loadedCount} ${loadedCount === 1 ? 'chapter' : 'chapters'}` : '';

  const matchedChapter = useMemo(
    () =>
      parsedRef.kind === 'valid' ? chapters?.find(c => c.number === parsedRef.chapter) : undefined,
    [parsedRef, chapters]
  );

  const chapterMap = useMemo(() => {
    const map = new Map<number, string>();
    chapters?.forEach(c => map.set(c.number, c.translation));
    return map;
  }, [chapters]);

  const handleSubmit = () => {
    if (parsedRef.kind === 'valid') {
      router.push(`/verse/${parsedRef.chapter}-${parsedRef.verse}`);
    }
  };

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Page Header */}
          <Animated.View entering={FadeInDown.duration(400)}>
            <View style={styles.headerRow}>
              <Text style={styles.screenTitle}>Chapters</Text>
              {!!chapterCountLabel && (
                <Text style={styles.chapterCountLabel}>{chapterCountLabel}</Text>
              )}
            </View>
          </Animated.View>

          {/* Search & Direct Verse Jump */}
          <Animated.View entering={FadeInDown.delay(60).duration(350)} style={styles.searchSection}>
            <View style={styles.searchBar}>
              <MaterialCommunityIcons name="magnify" size={18} color={colors.accent} />
              <TextInput
                style={styles.searchInput}
                value={searchInput}
                onChangeText={setSearchInput}
                onSubmitEditing={handleSubmit}
                placeholder="Search verses or jump (e.g. 2.47)"
                placeholderTextColor={colors.textMuted}
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
                accessibilityLabel="Search chapters or jump to verse"
              />
              {searchInput.length > 0 && (
                <Pressable
                  onPress={() => {
                    setSearchInput('');
                    setDebouncedQuery('');
                  }}
                  style={styles.clearBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <MaterialCommunityIcons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              )}
            </View>

            {/* Valid Direct Verse Jump Card */}
            {parsedRef.kind === 'valid' && (
              <Pressable
                style={styles.directJumpCard}
                onPress={() => router.push(`/verse/${parsedRef.chapter}-${parsedRef.verse}`)}
                accessibilityRole="button"
                accessibilityLabel={`Direct jump to Chapter ${parsedRef.chapter} Verse ${parsedRef.verse}`}
              >
                <View style={styles.directJumpTop}>
                  <View style={styles.directJumpMeta}>
                    <View style={styles.directJumpPill}>
                      <Text style={styles.directJumpPillText}>Direct Jump</Text>
                    </View>
                    <Text style={styles.directJumpTitle} numberOfLines={1}>
                      Chapter {parsedRef.chapter} · Verse {parsedRef.verse}
                      {matchedChapter ? ` — ${matchedChapter.translation}` : ''}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={18} color={colors.accent} />
                </View>
                {!!(previewVerse?.translations?.english || previewVerse?.sanskrit) && (
                  <>
                    <View style={styles.directJumpDivider} />
                    <Text style={styles.directJumpSnippet} numberOfLines={2}>
                      {previewVerse.translations?.english
                        ? `"${previewVerse.translations.english}"`
                        : previewVerse.sanskrit}
                    </Text>
                  </>
                )}
              </Pressable>
            )}

            {/* Invalid Verse Reference Hint */}
            {parsedRef.kind === 'invalid' && (
              <View style={styles.validationCard}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.validationText}>{parsedRef.reason}</Text>
              </View>
            )}

            {/* Keyword Search Results */}
            {isKeywordSearchActive && (
              <View style={styles.searchResultsWrap}>
                <View style={styles.searchResultsHeader}>
                  <Text style={styles.searchResultsTitle}>Search Results</Text>
                  {!isSearching && searchData && (
                    <Text style={styles.searchResultsCount}>
                      {searchData.count} {searchData.count === 1 ? 'match' : 'matches'}
                    </Text>
                  )}
                </View>

                {isSearching ? (
                  <View style={styles.searchStatusCard}>
                    <ActivityIndicator size="small" color={colors.accent} />
                    <Text style={styles.searchStatusText}>Searching verses...</Text>
                  </View>
                ) : searchData && searchData.results.length > 0 ? (
                  <View style={styles.searchResultsList}>
                    {searchData.results.map(result => {
                      const chTitle = chapterMap.get(result.chapter_number);
                      const snippet = result.text || result.slok || '';
                      return (
                        <Pressable
                          key={`${result.chapter_number}-${result.verse_number}`}
                          style={styles.searchResultCard}
                          onPress={() =>
                            router.push(`/verse/${result.chapter_number}-${result.verse_number}`)
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`Open verse ${result.chapter_number}.${result.verse_number}`}
                        >
                          <View style={styles.searchResultTop}>
                            <View style={styles.searchResultBadge}>
                              <Text style={styles.searchResultBadgeText}>
                                {result.chapter_number}.{result.verse_number}
                              </Text>
                            </View>
                            <Text style={styles.searchResultChapter} numberOfLines={1}>
                              {chTitle || `Chapter ${result.chapter_number}`}
                            </Text>
                            <MaterialCommunityIcons
                              name="chevron-right"
                              size={16}
                              color={colors.textMuted}
                            />
                          </View>
                          {!!snippet && (
                            <Text style={styles.searchResultSnippet} numberOfLines={2}>
                              {snippet}
                            </Text>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                ) : (
                  <View style={styles.searchStatusCard}>
                    <Text style={styles.searchStatusText}>
                      No verses found for &ldquo;{keywordQuery}&rdquo;
                    </Text>
                  </View>
                )}
              </View>
            )}
          </Animated.View>

          {/* Chapter List */}
          {isLoading ? (
            <View style={styles.loadingWrap}>
              <Text style={styles.loadingText}>Loading chapters...</Text>
            </View>
          ) : (
            <View style={styles.chapterSection}>
              <Text style={styles.listCaption}>Tap any chapter for overview &amp; verses</Text>
              <View style={styles.chapterList}>
                {chapters?.map((ch, i) => (
                  <Animated.View
                    key={ch.number}
                    entering={FadeInDown.delay(120 + i * 35).duration(300)}
                  >
                    <Pressable
                      style={styles.chapterItem}
                      onPress={() => router.push(`/chapter/${ch.number}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`Chapter ${ch.number}: ${ch.translation}`}
                    >
                      <View style={styles.chapterLeft}>
                        <View style={styles.chapterNum}>
                          <Text style={styles.chapterNumText}>{ch.number}</Text>
                        </View>
                        <View style={styles.chapterInfo}>
                          <Text style={styles.chapterName} numberOfLines={1}>
                            {ch.translation}
                          </Text>
                          <Text style={styles.chapterSanskrit} numberOfLines={1}>
                            {ch.name}
                          </Text>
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
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: spacing.lg, paddingBottom: 100 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: 16,
  },
  screenTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.title,
    color: colors.text,
  },
  chapterCountLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  searchSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.text,
    paddingVertical: 0,
    outlineWidth: 0,
  },
  clearBtn: {
    padding: 4,
  },
  directJumpCard: {
    marginTop: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.5)',
    borderRadius: radius.xl,
    padding: 14,
  },
  directJumpTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  directJumpMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  directJumpPill: {
    backgroundColor: colors.accentMedium,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.3)',
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  directJumpPillText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.accent,
  },
  directJumpTitle: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.text,
  },
  directJumpDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 10,
  },
  directJumpSnippet: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    lineHeight: fontSize.small * lh.normal,
  },
  validationCard: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  validationText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  searchResultsWrap: {
    marginTop: 14,
  },
  searchResultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  searchResultsTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  searchResultsCount: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  searchStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  searchStatusText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  searchResultsList: {
    gap: 8,
  },
  searchResultCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
  },
  searchResultTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchResultBadge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  searchResultBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.accent,
  },
  searchResultChapter: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.text,
  },
  searchResultSnippet: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    lineHeight: fontSize.small * lh.normal,
  },
  loadingWrap: { padding: spacing.xxxl, alignItems: 'center' },
  loadingText: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.textMuted },
  chapterSection: { paddingHorizontal: spacing.lg },
  listCaption: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  chapterList: { gap: 10 },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  chapterLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  chapterNum: {
    width: 34,
    height: 34,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  chapterInfo: { flex: 1 },
  chapterName: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.body, color: colors.text },
  chapterSanskrit: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 1,
  },
  chapterRight: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 },
  verseCount: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textMuted },
});
