import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { SacredBackground } from '../../src/components/SacredBackground';
import { TranslationTabs } from '../../src/components/TranslationTabs';
import { ActionButton } from '../../src/components/ActionButton';
import { useChapters, useVerse } from '../../src/hooks/useGitaData';
import { useFavorites } from '../../src/hooks/useFavorites';
import { getVerseNavigation } from '../../src/utils/chapters';

export default function VerseDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('meaning');
  const { isFavorite, toggleFavorite } = useFavorites();

  const rawParam = Array.isArray(params.id) ? params.id[0] : params.id;
  const rawId = rawParam && rawParam.length > 0 ? rawParam : '2-47';
  const idParts = rawId.split('-');
  const chapter = idParts.length === 2 ? Number(idParts[0]) : NaN;
  const verse = idParts.length === 2 ? Number(idParts[1]) : NaN;

  const { data: chapters } = useChapters();
  const { data: verseData, isLoading, refetch, isFetching } = useVerse(chapter, verse);
  const { prev, next, totalVerses, isValid } = getVerseNavigation(chapter, verse, chapters);

  const isFav = verseData ? isFavorite(verseData.id) : false;
  const headerBadgeLabel =
    Number.isInteger(chapter) && Number.isInteger(verse) ? `${chapter}.${verse}` : rawId;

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
          <Animated.View entering={FadeInDown.duration(400)}>
            <View style={styles.header}>
              <Pressable style={styles.backBtn} onPress={() => router.back()}>
                <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
              </Pressable>
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>{headerBadgeLabel}</Text>
              </View>
              <View style={styles.headerActions}>
                <ActionButton
                  icon={isFav ? 'heart' : 'heart-outline'}
                  active={isFav}
                  onPress={() => verseData && toggleFavorite(verseData.id)}
                />
                <ActionButton icon="share-variant" />
              </View>
            </View>
          </Animated.View>

          {isLoading ? (
            <View style={styles.loadingWrap}>
              <Text style={styles.loadingText}>Loading verse...</Text>
            </View>
          ) : verseData ? (
            <>
              {/* Sanskrit Block */}
              <Animated.View entering={FadeInDown.delay(100).duration(400)}>
                <View style={cardStyle()}>
                  <View style={styles.sanskritBlock}>
                    <Text style={styles.sanskrit}>{verseData.sanskrit}</Text>
                    <Text style={styles.transliteration}>{verseData.transliteration}</Text>
                  </View>
                </View>
              </Animated.View>

              {/* Translation Tabs */}
              <Animated.View entering={FadeInDown.delay(200).duration(400)}>
                <View style={styles.translationSection}>
                  <TranslationTabs
                    tabs={[
                      { key: 'meaning', label: 'Meaning' },
                      { key: 'wordByWord', label: 'Word by Word' },
                      ...(verseData.commentaries?.length
                        ? [{ key: 'commentary', label: 'Commentary' }]
                        : []),
                    ]}
                    activeKey={activeTab}
                    onChange={setActiveTab}
                  />

                  <View style={cardStyle()}>
                    <View style={styles.translationContent}>
                      {activeTab !== 'commentary' ? (
                        <Text style={styles.translationText}>
                          {activeTab === 'meaning'
                            ? verseData.translations?.english || ''
                            : verseData.translations?.wordByWord || ''}
                        </Text>
                      ) : (
                        verseData.commentaries?.map((c, i) => (
                          <View key={c.authorKey + i} style={{ marginBottom: 24 }}>
                            <Text
                              style={{
                                fontFamily: fonts.bodySemiBold,
                                color: colors.accent,
                                marginBottom: 8,
                                fontSize: fontSize.body,
                              }}
                            >
                              {c.displayName}
                            </Text>
                            <Text style={styles.translationText}>
                              {c.translations.englishCommentary ||
                                c.translations.english ||
                                c.translations.hindi}
                            </Text>
                          </View>
                        )) || <Text style={styles.translationText}>No commentaries available.</Text>
                      )}
                    </View>
                  </View>
                </View>
              </Animated.View>

              {/* Action Bar */}
              <Animated.View entering={FadeInDown.delay(250).duration(400)}>
                <View style={styles.actionBar}>
                  <ActionButton icon="share-variant" />
                </View>
              </Animated.View>
            </>
          ) : (
            <View style={styles.loadingWrap}>
              <MaterialCommunityIcons name="cloud-off-outline" size={32} color={colors.textMuted} />
              <Text style={styles.loadingText}>Could not load verse</Text>
              <Pressable
                style={[styles.retryBtn, isFetching && styles.retryBtnDisabled]}
                onPress={() => {
                  void refetch();
                }}
                disabled={isFetching}
                accessibilityRole="button"
                accessibilityLabel="Retry loading verse"
                accessibilityState={{ disabled: isFetching }}
              >
                <MaterialCommunityIcons
                  name="refresh"
                  size={16}
                  color={isFetching ? colors.textMuted : colors.accent}
                />
                <Text style={[styles.retryBtnText, isFetching && styles.retryBtnTextDisabled]}>
                  {isFetching ? 'Retrying...' : 'Retry'}
                </Text>
              </Pressable>
            </View>
          )}

          {/* Verse Navigation */}
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <View style={styles.verseNav}>
              <Pressable
                style={[styles.navBtn, !prev && styles.navBtnDisabled]}
                onPress={() => {
                  if (prev) router.replace(`/verse/${prev.chapter}-${prev.verse}`);
                }}
                disabled={!prev}
                accessibilityRole="button"
                accessibilityLabel={
                  prev
                    ? `Previous verse, chapter ${prev.chapter} verse ${prev.verse}`
                    : 'Previous verse'
                }
                accessibilityState={{ disabled: !prev }}
              >
                <MaterialCommunityIcons
                  name="chevron-left"
                  size={20}
                  color={prev ? colors.accent : colors.textMuted}
                />
                <Text style={[styles.navBtnText, !prev && styles.navBtnTextDisabled]}>
                  Previous
                </Text>
              </Pressable>

              {isValid && totalVerses > 0 ? (
                <Text style={styles.verseProgressText} numberOfLines={1}>
                  {verse} of {totalVerses} verses
                </Text>
              ) : (
                <View style={styles.verseProgressSpacer} />
              )}

              <Pressable
                style={[styles.navBtn, !next && styles.navBtnDisabled]}
                onPress={() => {
                  if (next) router.replace(`/verse/${next.chapter}-${next.verse}`);
                }}
                disabled={!next}
                accessibilityRole="button"
                accessibilityLabel={
                  next ? `Next verse, chapter ${next.chapter} verse ${next.verse}` : 'Next verse'
                }
                accessibilityState={{ disabled: !next }}
              >
                <Text style={[styles.navBtnText, !next && styles.navBtnTextDisabled]}>Next</Text>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={20}
                  color={next ? colors.accent : colors.textMuted}
                />
              </Pressable>
            </View>
          </Animated.View>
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: 20,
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
    borderColor: 'rgba(92,184,150,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  headerBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  headerActions: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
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
  retryBtn: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryBtnDisabled: {
    opacity: 0.5,
  },
  retryBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  retryBtnTextDisabled: {
    color: colors.textMuted,
  },
  sanskritBlock: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  sanskrit: {
    fontFamily: 'serif',
    fontSize: fontSize.sanskrit,
    color: colors.text,
    lineHeight: fontSize.sanskrit * lh.sanskrit,
    textAlign: 'center',
    marginBottom: 16,
  },
  transliteration: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.relaxed,
    fontStyle: 'italic',
  },
  translationSection: {
    paddingHorizontal: spacing.lg,
    marginTop: 20,
  },
  translationContent: {
    padding: spacing.xl,
  },
  translationText: {
    fontFamily: fonts.body,
    fontSize: fontSize.verse,
    color: colors.text,
    lineHeight: fontSize.verse * lh.relaxed,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.xxl,
    marginTop: 24,
    marginBottom: 8,
  },
  verseNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: 16,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  navBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  navBtnTextDisabled: {
    color: colors.textMuted,
  },
  verseProgressText: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    textAlign: 'center',
  },
  verseProgressSpacer: {
    flex: 1,
  },
});
