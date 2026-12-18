import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing } from '../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../src/theme/typography';
import { SacredBackground } from '../src/components/SacredBackground';
import { TopicShelf } from '../src/components/TopicShelf';
import {
  useCollections,
  useCollection,
  useSearchVerses,
  parseVerseReference,
} from '../src/hooks/useGitaData';
import { getSearchSuggestions } from '../src/utils/search';
import { shlokas as localShlokas } from '../src/data/gita-data';
import type { ApiCollection } from '../src/types/api';

const DEBOUNCE_MS = 300;

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ collection?: string; q?: string }>();
  const inputRef = useRef<TextInput>(null);

  const initialCollection =
    typeof params.collection === 'string' && params.collection.trim().length > 0
      ? params.collection.trim()
      : null;
  const initialQuery = typeof params.q === 'string' ? params.q : '';

  const [inputText, setInputText] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [selectedCollectionKey, setSelectedCollectionKey] = useState<string | null>(
    initialCollection
  );
  const [prevParamCollection, setPrevParamCollection] = useState<string | null>(initialCollection);

  if (initialCollection !== prevParamCollection) {
    setPrevParamCollection(initialCollection);
    if (initialCollection) {
      setSelectedCollectionKey(initialCollection);
      setInputText('');
      setDebouncedQuery('');
    }
  }

  useEffect(() => {
    if (!initialCollection) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [initialCollection]);

  useEffect(() => {
    const trimmed = inputText.trim();
    const timer = setTimeout(
      () => {
        setDebouncedQuery(trimmed);
      },
      trimmed.length === 0 ? 0 : DEBOUNCE_MS
    );
    return () => clearTimeout(timer);
  }, [inputText]);

  const {
    data: searchData,
    isLoading: searchLoading,
    isFetching: searchFetching,
  } = useSearchVerses(debouncedQuery);

  const { data: collections = [], isLoading: collectionsLoading } = useCollections();
  const { data: collectionDetail, isLoading: collectionLoading } = useCollection(
    selectedCollectionKey || ''
  );

  const directRef = useMemo(() => parseVerseReference(inputText), [inputText]);

  const suggestions = useMemo(() => {
    const trimmed = inputText.trim();
    const raw = getSearchSuggestions(trimmed, localShlokas, 6);
    if (!trimmed) return raw;
    return raw.filter(s => s.toLowerCase() !== trimmed.toLowerCase()).slice(0, 5);
  }, [inputText]);

  const handleChangeText = (text: string) => {
    setInputText(text);
    if (text.trim().length > 0 && selectedCollectionKey) {
      setSelectedCollectionKey(null);
    }
  };

  const handleClearSearch = () => {
    setInputText('');
    setDebouncedQuery('');
    inputRef.current?.focus();
  };

  const handleSelectSuggestion = (term: string) => {
    setSelectedCollectionKey(null);
    setInputText(term);
    setDebouncedQuery(term);
  };

  const handleSelectTopic = (collection: ApiCollection) => {
    setInputText('');
    setDebouncedQuery('');
    setSelectedCollectionKey(prev => (prev === collection.key ? null : collection.key));
  };

  const handleSubmitEditing = () => {
    if (directRef) {
      router.push(`/verse/${directRef.chapter}-${directRef.verse}`);
      return;
    }
    setDebouncedQuery(inputText.trim());
  };

  const isSearching = debouncedQuery.length >= 2;
  const searchResults = searchData?.results || [];
  const hasDirectRefInResults =
    directRef != null &&
    searchResults.some(
      r => r.chapter_number === directRef.chapter && r.verse_number === directRef.verse
    );

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Sticky Search Header */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            testID="search-back-button"
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
          </Pressable>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="magnify" size={18} color={colors.accent} />
            <TextInput
              ref={inputRef}
              value={inputText}
              onChangeText={handleChangeText}
              onSubmitEditing={handleSubmitEditing}
              placeholder="Search verses, Sanskrit, or 2.47..."
              placeholderTextColor={colors.textMuted}
              autoFocus={!initialCollection}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Search Bhagavad Gita verses"
              testID="search-text-input"
              style={styles.input}
            />
            {inputText.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                testID="search-clear-button"
                hitSlop={8}
                onPress={handleClearSearch}
              >
                <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Direct chapter.verse quick jump banner */}
          {directRef && !hasDirectRefInResults ? (
            <Animated.View entering={FadeInDown.duration(250)} style={styles.sectionPad}>
              <Pressable
                accessibilityRole="button"
                testID="direct-verse-jump"
                style={({ pressed }) => [styles.jumpCard, pressed && styles.cardPressed]}
                onPress={() => router.push(`/verse/${directRef.chapter}-${directRef.verse}`)}
              >
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {directRef.chapter}.{directRef.verse}
                  </Text>
                </View>
                <View style={styles.jumpInfo}>
                  <Text style={styles.jumpTitle}>
                    Jump to Chapter {directRef.chapter}, Verse {directRef.verse}
                  </Text>
                  <Text style={styles.jumpSubtitle}>Open verse directly in reader</Text>
                </View>
                <MaterialCommunityIcons name="arrow-right" size={18} color={colors.accent} />
              </Pressable>
            </Animated.View>
          ) : null}

          {/* Inline query suggestions while typing */}
          {inputText.trim().length >= 2 && suggestions.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.inlineSuggestions}
            >
              {suggestions.map(term => (
                <Pressable
                  key={term}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.suggestionPill,
                    pressed && styles.suggestionPillPressed,
                  ]}
                  onPress={() => handleSelectSuggestion(term)}
                >
                  <MaterialCommunityIcons name="magnify" size={13} color={colors.textMuted} />
                  <Text style={styles.suggestionText}>{term}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          {/* Mode 1: Active Search Results */}
          {isSearching ? (
            <View style={styles.sectionPad}>
              <View style={styles.resultsMetaRow}>
                <Text style={styles.resultsMetaText}>
                  {searchLoading
                    ? 'Searching...'
                    : `${searchResults.length} ${searchResults.length === 1 ? 'verse' : 'verses'} found`}
                </Text>
                {searchData?.isOffline ? (
                  <View style={styles.offlineBadge} testID="offline-search-badge">
                    <MaterialCommunityIcons
                      name="cloud-off-outline"
                      size={12}
                      color={colors.accent}
                    />
                    <Text style={styles.offlineBadgeText}>Offline search</Text>
                  </View>
                ) : null}
              </View>

              {searchLoading || (searchFetching && searchResults.length === 0) ? (
                <View style={styles.stateWrap}>
                  <ActivityIndicator size="small" color={colors.accent} />
                  <Text style={styles.stateSubtext}>Searching scriptures...</Text>
                </View>
              ) : searchResults.length > 0 ? (
                <View style={styles.cardList}>
                  {searchResults.map((item, idx) => (
                    <Animated.View
                      key={`${item.chapter_number}-${item.verse_number}-${idx}`}
                      entering={FadeInDown.delay(Math.min(idx * 30, 240)).duration(280)}
                    >
                      <Pressable
                        accessibilityRole="button"
                        testID={`search-result-${item.chapter_number}-${item.verse_number}`}
                        style={({ pressed }) => [styles.resultCard, pressed && styles.cardPressed]}
                        onPress={() =>
                          router.push(`/verse/${item.chapter_number}-${item.verse_number}`)
                        }
                      >
                        <View style={styles.resultHeader}>
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>
                              {item.chapter_number}.{item.verse_number}
                            </Text>
                          </View>
                          <MaterialCommunityIcons
                            name="chevron-right"
                            size={18}
                            color={colors.textMuted}
                          />
                        </View>
                        <Text style={styles.sanskritLine} numberOfLines={2}>
                          {item.slok}
                        </Text>
                        {item.text ? (
                          <Text style={styles.snippetText} numberOfLines={3}>
                            {item.text}
                          </Text>
                        ) : null}
                      </Pressable>
                    </Animated.View>
                  ))}
                </View>
              ) : (
                <View style={styles.stateWrap} testID="search-empty-results">
                  <MaterialCommunityIcons
                    name="book-search-outline"
                    size={36}
                    color={colors.textMuted}
                  />
                  <Text style={styles.stateTitle}>
                    No verses matched &ldquo;{debouncedQuery}&rdquo;
                  </Text>
                  <Text style={styles.stateSubtext}>
                    Try keywords like karma, dharma, peace, or a verse number like 2.47.
                  </Text>
                </View>
              )}
            </View>
          ) : selectedCollectionKey ? (
            /* Mode 2: Active Topical Collection View */
            <View>
              <TopicShelf
                title=""
                collections={collections}
                selectedKey={selectedCollectionKey}
                isLoading={collectionsLoading}
                onSelect={handleSelectTopic}
              />

              <View style={styles.collectionSection}>
                <View style={styles.collectionHeaderRow}>
                  <View style={styles.collectionTitleWrap}>
                    <Text style={styles.collectionTitle}>
                      {collectionDetail?.title_en || selectedCollectionKey}
                    </Text>
                    {collectionDetail?.description_en ? (
                      <Text style={styles.collectionDesc}>{collectionDetail.description_en}</Text>
                    ) : null}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close topic"
                    style={styles.clearTopicBtn}
                    onPress={() => setSelectedCollectionKey(null)}
                  >
                    <MaterialCommunityIcons name="close" size={16} color={colors.textMuted} />
                  </Pressable>
                </View>

                {collectionDetail?.isOffline ? (
                  <View style={styles.offlineRow}>
                    <View style={styles.offlineBadge} testID="offline-collection-badge">
                      <MaterialCommunityIcons
                        name="cloud-off-outline"
                        size={12}
                        color={colors.accent}
                      />
                      <Text style={styles.offlineBadgeText}>Offline collection</Text>
                    </View>
                  </View>
                ) : null}

                {collectionLoading ? (
                  <View style={styles.stateWrap}>
                    <ActivityIndicator size="small" color={colors.accent} />
                    <Text style={styles.stateSubtext}>Loading collection verses...</Text>
                  </View>
                ) : collectionDetail?.verses?.length ? (
                  <View style={styles.cardList}>
                    {collectionDetail.verses.map((v, idx) => (
                      <Animated.View
                        key={`${v.chapter_number}-${v.verse_number}-${idx}`}
                        entering={FadeInDown.delay(Math.min(idx * 40, 240)).duration(280)}
                      >
                        <Pressable
                          accessibilityRole="button"
                          testID={`collection-verse-${v.chapter_number}-${v.verse_number}`}
                          style={({ pressed }) => [
                            styles.resultCard,
                            pressed && styles.cardPressed,
                          ]}
                          onPress={() =>
                            router.push(`/verse/${v.chapter_number}-${v.verse_number}`)
                          }
                        >
                          <View style={styles.resultHeader}>
                            <View style={styles.badge}>
                              <Text style={styles.badgeText}>
                                {v.chapter_number}.{v.verse_number}
                              </Text>
                            </View>
                            <MaterialCommunityIcons
                              name="chevron-right"
                              size={18}
                              color={colors.textMuted}
                            />
                          </View>
                          <Text style={styles.sanskritLine} numberOfLines={2}>
                            {v.slok}
                          </Text>
                          {v.note || v.transliteration ? (
                            <Text style={styles.snippetText} numberOfLines={3}>
                              {v.note || v.transliteration}
                            </Text>
                          ) : null}
                        </Pressable>
                      </Animated.View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.stateWrap}>
                    <MaterialCommunityIcons
                      name="bookmark-outline"
                      size={32}
                      color={colors.textMuted}
                    />
                    <Text style={styles.stateTitle}>No verses in this collection yet</Text>
                    <Text style={styles.stateSubtext}>
                      Try another topic or search by keyword above.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ) : (
            /* Mode 3: Empty Search / Discover Landing State */
            <View>
              <Animated.View entering={FadeInDown.duration(300)}>
                <TopicShelf
                  title="Explore Topics"
                  collections={collections}
                  selectedKey={selectedCollectionKey}
                  isLoading={collectionsLoading}
                  onSelect={handleSelectTopic}
                />
              </Animated.View>

              <Animated.View
                entering={FadeInDown.delay(80).duration(320)}
                style={styles.sectionPad}
              >
                <Text style={styles.discoverHeading}>Popular Searches</Text>
                <View style={styles.suggestionsWrap}>
                  {suggestions.map(term => (
                    <Pressable
                      key={term}
                      accessibilityRole="button"
                      testID={`popular-term-${term.toLowerCase()}`}
                      style={({ pressed }) => [
                        styles.suggestionPill,
                        pressed && styles.suggestionPillPressed,
                      ]}
                      onPress={() => handleSelectSuggestion(term)}
                    >
                      <MaterialCommunityIcons name="magnify" size={14} color={colors.accent} />
                      <Text style={styles.suggestionText}>{term}</Text>
                    </Pressable>
                  ))}
                </View>
              </Animated.View>

              <Animated.View
                entering={FadeInDown.delay(140).duration(320)}
                style={styles.tipCardWrap}
              >
                <View style={styles.tipCard}>
                  <MaterialCommunityIcons name="compass-outline" size={18} color={colors.accent} />
                  <Text style={styles.tipText}>
                    Search English keywords, ASCII Sanskrit terms like{' '}
                    <Text style={styles.tipAccent}>dharma</Text> or{' '}
                    <Text style={styles.tipAccent}>dhritarashtra</Text>, or jump directly to a verse
                    with <Text style={styles.tipAccent}>2.47</Text>.
                  </Text>
                </View>
              </Animated.View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.35)',
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.text,
    padding: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, string>) : {}),
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 48 },
  sectionPad: { paddingHorizontal: spacing.lg, marginTop: spacing.md },
  inlineSuggestions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: 8,
  },
  resultsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  resultsMetaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  offlineRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.2)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  offlineBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.accent,
  },
  jumpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.4)',
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  jumpInfo: { flex: 1 },
  jumpTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  jumpSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  cardList: { gap: 12 },
  resultCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  cardPressed: {
    backgroundColor: colors.cardHover,
    borderColor: 'rgba(212,162,76,0.45)',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.2)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  sanskritLine: {
    fontFamily: fonts.sanskrit,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
    lineHeight: fontSize.bodyLarge * lh.sanskritTight,
    marginBottom: 8,
  },
  snippetText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    lineHeight: fontSize.body * lh.normal,
  },
  collectionSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  collectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: spacing.md,
  },
  collectionTitleWrap: { flex: 1 },
  collectionTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
  },
  collectionDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    marginTop: 4,
    lineHeight: fontSize.body * lh.normal,
  },
  clearTopicBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discoverHeading: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: 12,
  },
  suggestionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  suggestionPillPressed: {
    backgroundColor: colors.cardHover,
    borderColor: 'rgba(212,162,76,0.4)',
  },
  suggestionText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
  },
  tipCardWrap: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xxl,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.18)',
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  tipText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.small + 1,
    color: colors.textSoft,
    lineHeight: (fontSize.small + 1) * lh.normal,
  },
  tipAccent: {
    fontFamily: fonts.bodySemiBold,
    color: colors.accent,
  },
  stateWrap: {
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: 10,
  },
  stateTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
    textAlign: 'center',
  },
  stateSubtext: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.normal,
  },
});
