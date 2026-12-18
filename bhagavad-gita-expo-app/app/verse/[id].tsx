import React, { useEffect, useRef, useState } from 'react';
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
import { useVerse } from '../../src/hooks/useGitaData';
import { useFavorites } from '../../src/hooks/useFavorites';
import {
  getChapterVerseCount,
  getNextVerse,
  getPreviousVerse,
  parseVerseRouteParam,
} from '../../src/utils/verseNavigation';
import { shareVerse } from '../../src/utils/shareVerse';

type ShareStatus = 'idle' | 'copied' | 'shared' | 'error';

const SHARE_FEEDBACK_DURATION_MS = 2500;

export default function VerseDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const router = useRouter();
  const routeKey = Array.isArray(params.id) ? (params.id[0] ?? '') : (params.id ?? '');
  const [tabState, setTabState] = useState<{
    routeKey: string;
    tab: string;
  }>({ routeKey, tab: 'meaning' });
  const [shareState, setShareState] = useState<{
    routeKey: string;
    status: ShareStatus;
  }>({ routeKey, status: 'idle' });
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  const activeTab = tabState.routeKey === routeKey ? tabState.tab : 'meaning';
  const shareStatus: ShareStatus = shareState.routeKey === routeKey ? shareState.status : 'idle';

  const setActiveTab = (tab: string) => {
    setTabState({ routeKey, tab });
  };

  const parsedRef = parseVerseRouteParam(params.id);
  const chapter = parsedRef?.chapter ?? 0;
  const verse = parsedRef?.verse ?? 0;

  const { data: verseData, isLoading, isRefetching, refetch } = useVerse(chapter, verse);

  const isFav = verseData ? isFavorite(verseData.id) : false;
  const prevTarget = parsedRef ? getPreviousVerse(chapter, verse) : null;
  const nextTarget = parsedRef ? getNextVerse(chapter, verse) : null;
  const chapterTotal = parsedRef ? getChapterVerseCount(chapter) : undefined;

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
    };
  }, [routeKey]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleShare = async () => {
    if (!verseData) return;

    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }

    try {
      const outcome = await shareVerse(verseData);
      if (outcome === 'copied' || outcome === 'shared') {
        setShareState({ routeKey, status: outcome });
        feedbackTimerRef.current = setTimeout(() => {
          setShareState({ routeKey, status: 'idle' });
          feedbackTimerRef.current = null;
        }, SHARE_FEEDBACK_DURATION_MS);
      }
    } catch {
      setShareState({ routeKey, status: 'error' });
      feedbackTimerRef.current = setTimeout(() => {
        setShareState({ routeKey, status: 'idle' });
        feedbackTimerRef.current = null;
      }, SHARE_FEEDBACK_DURATION_MS);
    }
  };

  const shareFeedbackLabel =
    shareStatus === 'copied'
      ? 'Verse copied to clipboard'
      : shareStatus === 'shared'
        ? 'Verse shared'
        : shareStatus === 'error'
          ? 'Could not share verse'
          : null;

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View>
            {/* Header */}
            <Animated.View entering={FadeInDown.duration(400)}>
              <View style={styles.header}>
                <Pressable
                  testID="back-button"
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  style={styles.backBtn}
                  onPress={handleBack}
                >
                  <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                </Pressable>
                {parsedRef ? (
                  <View style={styles.headerBadge} testID="verse-badge">
                    <Text style={styles.headerBadgeText}>
                      {chapter}.{verse}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.headerActions}>
                  <ActionButton
                    testID="favorite-button"
                    accessibilityLabel={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    icon={isFav ? 'heart' : 'heart-outline'}
                    active={isFav}
                    disabled={!verseData}
                    onPress={verseData ? () => toggleFavorite(verseData.id) : undefined}
                  />
                  <ActionButton
                    testID="share-button"
                    accessibilityLabel="Share verse"
                    icon={
                      shareStatus === 'copied' || shareStatus === 'shared'
                        ? 'check'
                        : 'share-variant'
                    }
                    active={shareStatus === 'copied' || shareStatus === 'shared'}
                    activeColor={colors.accent}
                    disabled={!verseData}
                    onPress={verseData ? handleShare : undefined}
                  />
                </View>
              </View>
            </Animated.View>

            {shareFeedbackLabel ? (
              <View
                testID="share-feedback"
                accessibilityLiveRegion="polite"
                style={styles.feedbackWrap}
              >
                <View
                  style={[styles.feedbackPill, shareStatus === 'error' && styles.feedbackPillError]}
                >
                  <MaterialCommunityIcons
                    name={shareStatus === 'error' ? 'alert-circle-outline' : 'check-circle-outline'}
                    size={15}
                    color={shareStatus === 'error' ? colors.red : colors.accent}
                  />
                  <Text
                    style={[
                      styles.feedbackText,
                      shareStatus === 'error' && styles.feedbackTextError,
                    ]}
                  >
                    {shareFeedbackLabel}
                  </Text>
                </View>
              </View>
            ) : null}

            {!parsedRef ? (
              <Animated.View entering={FadeInDown.delay(100).duration(400)}>
                <View style={styles.cardWrap}>
                  <View style={[cardStyle(), styles.recoveryCard]}>
                    <MaterialCommunityIcons
                      name="compass-off-outline"
                      size={36}
                      color={colors.accent}
                    />
                    <Text style={styles.recoveryTitle}>Invalid verse reference</Text>
                    <Text style={styles.recoveryBody}>
                      The verse link you opened is outside chapters 1–18 or malformed. Open a
                      featured verse or return home.
                    </Text>
                    <View style={styles.recoveryActions}>
                      <Pressable
                        testID="open-default-verse-button"
                        accessibilityRole="button"
                        accessibilityLabel="Open Verse 2.47"
                        style={styles.primaryActionBtn}
                        onPress={() => router.replace('/verse/2-47')}
                      >
                        <Text style={styles.primaryActionText}>Open Verse 2.47</Text>
                      </Pressable>
                      <Pressable
                        testID="return-home-button"
                        accessibilityRole="button"
                        accessibilityLabel="Return Home"
                        style={styles.secondaryActionBtn}
                        onPress={() => router.replace('/')}
                      >
                        <Text style={styles.secondaryActionText}>Return Home</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </Animated.View>
            ) : isLoading || (isRefetching && !verseData) ? (
              <View style={styles.loadingWrap}>
                <Text style={styles.loadingText}>Loading verse...</Text>
              </View>
            ) : verseData ? (
              <>
                {/* Sanskrit Block */}
                <Animated.View entering={FadeInDown.delay(100).duration(400)}>
                  <View style={styles.cardWrap}>
                    <View style={cardStyle()}>
                      <View style={styles.sanskritBlock}>
                        <Text style={styles.sanskrit}>{verseData.sanskrit}</Text>
                        <Text style={styles.transliteration}>{verseData.transliteration}</Text>
                      </View>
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
                              <Text style={styles.commentaryAuthor}>{c.displayName}</Text>
                              <Text style={styles.translationText}>
                                {c.translations.englishCommentary ||
                                  c.translations.english ||
                                  c.translations.hindi}
                              </Text>
                            </View>
                          )) || (
                            <Text style={styles.translationText}>No commentaries available.</Text>
                          )
                        )}
                      </View>
                    </View>
                  </View>
                </Animated.View>
              </>
            ) : (
              <Animated.View entering={FadeInDown.delay(100).duration(400)}>
                <View style={styles.cardWrap}>
                  <View style={[cardStyle(), styles.recoveryCard]}>
                    <MaterialCommunityIcons
                      name="cloud-off-outline"
                      size={36}
                      color={colors.textMuted}
                    />
                    <Text style={styles.recoveryTitle}>
                      Could not load verse {chapter}.{verse}
                    </Text>
                    <Text style={styles.recoveryBody}>
                      Check your connection and try again, or return home.
                    </Text>
                    <View style={styles.recoveryActions}>
                      <Pressable
                        testID="retry-verse-button"
                        accessibilityRole="button"
                        accessibilityLabel="Try again"
                        style={styles.primaryActionBtn}
                        onPress={() => {
                          void refetch();
                        }}
                      >
                        <Text style={styles.primaryActionText}>Try Again</Text>
                      </Pressable>
                      <Pressable
                        testID="return-home-button"
                        accessibilityRole="button"
                        accessibilityLabel="Return Home"
                        style={styles.secondaryActionBtn}
                        onPress={() => router.replace('/')}
                      >
                        <Text style={styles.secondaryActionText}>Return Home</Text>
                      </Pressable>
                      {!(chapter === 2 && verse === 47) ? (
                        <Pressable
                          testID="open-default-verse-button"
                          accessibilityRole="button"
                          accessibilityLabel="Open Verse 2.47"
                          style={styles.secondaryActionBtn}
                          onPress={() => router.replace('/verse/2-47')}
                        >
                          <Text style={styles.secondaryActionText}>Open Verse 2.47</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                </View>
              </Animated.View>
            )}
          </View>

          {/* Bounded Cross-Chapter Verse Navigation */}
          {parsedRef ? (
            <Animated.View entering={FadeInDown.delay(300).duration(400)}>
              <View style={styles.verseNav}>
                <Pressable
                  testID="previous-verse-button"
                  disabled={!prevTarget}
                  accessibilityRole="button"
                  accessibilityLabel={
                    prevTarget
                      ? `Previous verse ${prevTarget.chapter}.${prevTarget.verse}`
                      : 'Previous verse unavailable'
                  }
                  accessibilityState={{ disabled: !prevTarget }}
                  style={[styles.navPill, !prevTarget && styles.navPillDisabled]}
                  onPress={() => {
                    if (prevTarget) {
                      router.replace(prevTarget.route);
                    }
                  }}
                >
                  <MaterialCommunityIcons
                    name="chevron-left"
                    size={18}
                    color={prevTarget ? colors.textSoft : colors.textMuted}
                  />
                  <View style={styles.navPillTextWrap}>
                    <Text style={[styles.navBtnText, !prevTarget && styles.navBtnTextDisabled]}>
                      Previous
                    </Text>
                    {prevTarget ? (
                      <Text style={styles.navBtnSubtext}>{prevTarget.label}</Text>
                    ) : null}
                  </View>
                </Pressable>

                {chapterTotal !== undefined ? (
                  <Text style={styles.progressCaption} testID="verse-progress">
                    {verse} / {chapterTotal}
                  </Text>
                ) : null}

                <Pressable
                  testID="next-verse-button"
                  disabled={!nextTarget}
                  accessibilityRole="button"
                  accessibilityLabel={
                    nextTarget
                      ? `Next verse ${nextTarget.chapter}.${nextTarget.verse}`
                      : 'Next verse unavailable'
                  }
                  accessibilityState={{ disabled: !nextTarget }}
                  style={[
                    styles.navPill,
                    styles.navPillNext,
                    !nextTarget && styles.navPillDisabled,
                  ]}
                  onPress={() => {
                    if (nextTarget) {
                      router.replace(nextTarget.route);
                    }
                  }}
                >
                  <View style={styles.navPillTextWrapRight}>
                    <Text style={[styles.navBtnText, !nextTarget && styles.navBtnTextDisabled]}>
                      Next
                    </Text>
                    {nextTarget ? (
                      <Text style={styles.navBtnSubtext}>{nextTarget.label}</Text>
                    ) : null}
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={18}
                    color={nextTarget ? colors.textSoft : colors.textMuted}
                  />
                </Pressable>
              </View>
            </Animated.View>
          ) : null}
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
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: 32,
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
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadge: {
    marginLeft: 12,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.28)',
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 5,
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
    gap: 8,
  },
  feedbackWrap: {
    paddingHorizontal: spacing.lg,
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  feedbackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.3)',
  },
  feedbackPillError: {
    backgroundColor: colors.redSoft,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  feedbackText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  feedbackTextError: {
    color: colors.red,
  },
  cardWrap: {
    paddingHorizontal: spacing.lg,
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
  commentaryAuthor: {
    fontFamily: fonts.bodySemiBold,
    color: colors.accent,
    marginBottom: 8,
    fontSize: fontSize.body,
  },
  recoveryCard: {
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 12,
  },
  recoveryTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
  },
  recoveryBody: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.normal,
  },
  recoveryActions: {
    width: '100%',
    gap: 10,
    marginTop: 8,
  },
  primaryActionBtn: {
    minHeight: 44,
    borderRadius: radius.full,
    backgroundColor: colors.accentMedium,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: 10,
  },
  primaryActionText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  secondaryActionBtn: {
    minHeight: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: 10,
  },
  secondaryActionText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  verseNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: 28,
  },
  navPill: {
    minHeight: 44,
    minWidth: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.32)',
  },
  navPillNext: {
    justifyContent: 'flex-end',
  },
  navPillDisabled: {
    opacity: 0.4,
    borderColor: colors.borderLight,
  },
  navPillTextWrap: {
    alignItems: 'flex-start',
  },
  navPillTextWrapRight: {
    alignItems: 'flex-end',
  },
  navBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.text,
    lineHeight: 16,
  },
  navBtnTextDisabled: {
    color: colors.textMuted,
  },
  navBtnSubtext: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.textMuted,
    lineHeight: 14,
  },
  progressCaption: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
