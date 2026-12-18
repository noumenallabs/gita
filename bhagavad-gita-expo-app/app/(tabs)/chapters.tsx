import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { SacredBackground } from '../../src/components/SacredBackground';
import { useChapters } from '../../src/hooks/useGitaData';
import { useReadingProgress } from '../../src/hooks/useReadingProgress';

export default function ChaptersScreen() {
  const router = useRouter();
  const { data: chapters, isLoading } = useChapters();
  const { chapterProgressMap, completedChaptersCount } = useReadingProgress(chapters);

  const totalChapters = 18;

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(400)}>
            <View style={styles.headerRow}>
              <Text style={styles.screenTitle}>Chapters</Text>
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>
                  {completedChaptersCount} / {totalChapters}
                </Text>
              </View>
            </View>
          </Animated.View>

          {isLoading ? (
            <View style={styles.loadingWrap}>
              <Text style={styles.loadingText}>Loading chapters...</Text>
            </View>
          ) : (
            <View style={styles.chapterList}>
              {chapters?.map((ch, i) => {
                const progress = chapterProgressMap[ch.number];
                const versesRead = progress?.versesRead ?? 0;
                const progressPercent = progress?.progressPercent ?? 0;
                const nextUnreadVerse = progress?.nextUnreadVerse ?? 1;
                const isCompleted = progress?.isCompleted ?? false;

                return (
                  <Animated.View key={ch.number} entering={FadeInDown.delay(150 + i * 40).duration(300)}>
                    <Pressable
                      style={styles.chapterItem}
                      onPress={() => router.push(`/verse/${ch.number}-${nextUnreadVerse}`)}
                    >
                      <View style={styles.chapterRowTop}>
                        <View style={styles.chapterLeft}>
                          <View style={[styles.chapterNum, isCompleted && styles.chapterNumCompleted]}>
                            {isCompleted ? (
                              <MaterialCommunityIcons name="check" size={16} color={colors.accent} />
                            ) : (
                              <Text style={styles.chapterNumText}>{ch.number}</Text>
                            )}
                          </View>
                          <View style={styles.chapterInfo}>
                            <Text style={styles.chapterName}>{ch.translation}</Text>
                            <Text style={styles.chapterSanskrit}>{ch.name}</Text>
                          </View>
                        </View>
                        <View style={styles.chapterRight}>
                          <Text style={styles.verseCount}>
                            {versesRead > 0 ? `${versesRead} / ${ch.verses}` : `${ch.verses} verses`}
                          </Text>
                          <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textMuted} />
                        </View>
                      </View>
                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
                      </View>
                    </Pressable>
                  </Animated.View>
                );
              })}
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
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, marginBottom: 20 },
  screenTitle: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.heading, color: colors.text },
  headerBadge: { backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accentMedium, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 4 },
  headerBadgeText: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.small, color: colors.accent },
  loadingWrap: { padding: spacing.xxxl, alignItems: 'center' },
  loadingText: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.textMuted },
  chapterList: { paddingHorizontal: spacing.lg, gap: 8 },
  chapterItem: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.xl, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  chapterRowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chapterLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  chapterNum: { width: 32, height: 32, borderRadius: radius.lg, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  chapterNumCompleted: { backgroundColor: colors.accentMedium },
  chapterNumText: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.small, color: colors.accent },
  chapterInfo: { flex: 1 },
  chapterName: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.body, color: colors.text },
  chapterSanskrit: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textMuted, marginTop: 1 },
  chapterRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verseCount: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textMuted },
  progressTrack: { width: '100%', height: 4, borderRadius: radius.full, backgroundColor: colors.accentMedium, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.full, backgroundColor: colors.accent },
});
