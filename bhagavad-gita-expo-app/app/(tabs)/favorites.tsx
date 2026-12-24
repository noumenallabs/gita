import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SacredBackground } from '../../src/components/SacredBackground';
import { colors, spacing, radius } from '../../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { useFavorites } from '../../src/hooks/useFavorites';
import { useVerse } from '../../src/hooks/useGitaData';

const UNDO_BANNER_DURATION_MS = 5000;

function parseVerseId(id: string): { chapter: number; verse: number } | null {
  const parts = id.split('.');
  if (parts.length !== 2) return null;
  const chapter = Number(parts[0]);
  const verse = Number(parts[1]);
  if (
    !Number.isInteger(chapter) ||
    !Number.isInteger(verse) ||
    chapter < 1 ||
    chapter > 18 ||
    verse < 1
  ) {
    return null;
  }
  return { chapter, verse };
}

interface FavoriteVerseCardProps {
  verseId: string;
  index: number;
  onPress: () => void;
  onRemove: () => void;
}

function FavoriteVerseCard({ verseId, index, onPress, onRemove }: FavoriteVerseCardProps) {
  const parsed = parseVerseId(verseId);
  const { data: verse, isLoading } = useVerse(parsed?.chapter ?? 0, parsed?.verse ?? 0);

  const badgeLabel = parsed ? `Ch ${parsed.chapter} · ${parsed.verse}` : `Verse ${verseId}`;
  const sanskritExcerpt = verse?.sanskrit ? verse.sanskrit.replace(/\s+/g, ' ').trim() : '';
  const englishPreview = verse?.translations?.english?.trim() || '';

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
      <Pressable
        style={[cardStyle(), styles.card]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open Verse ${verseId}`}
      >
        <View style={styles.cardTopRow}>
          <View style={styles.verseBadge}>
            <Text style={styles.verseBadgeText}>{badgeLabel}</Text>
          </View>
          <Pressable
            onPress={event => {
              event?.stopPropagation?.();
              onRemove();
            }}
            style={styles.heartBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Remove Verse ${verseId} from favorites`}
            testID={`remove-favorite-${verseId}`}
          >
            <MaterialCommunityIcons name="heart" size={22} color={colors.accent} />
          </Pressable>
        </View>

        {verse ? (
          <View style={styles.previewBody}>
            <Text style={styles.englishPreview} numberOfLines={2}>
              {englishPreview || `Verse ${verseId}`}
            </Text>
            {sanskritExcerpt.length > 0 && (
              <Text style={styles.sanskritPreview} numberOfLines={1}>
                {sanskritExcerpt}
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.previewBody}>
            <Text style={styles.verseId}>Verse {verseId}</Text>
            <Text style={styles.fallbackText}>
              {isLoading ? 'Loading verse preview...' : 'Tap to read'}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export default function FavoritesScreen() {
  const { favorites, toggleFavorite, addToFavorites } = useFavorites();
  const router = useRouter();
  const [recentlyRemovedId, setRecentlyRemovedId] = useState<string | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearUndoTimer = useCallback(() => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearUndoTimer();
    };
  }, [clearUndoTimer]);

  const handleRemoveFavorite = useCallback(
    (id: string) => {
      clearUndoTimer();
      void toggleFavorite(id);
      setRecentlyRemovedId(id);
      undoTimerRef.current = setTimeout(() => {
        setRecentlyRemovedId(null);
        undoTimerRef.current = null;
      }, UNDO_BANNER_DURATION_MS);
    },
    [clearUndoTimer, toggleFavorite]
  );

  const handleUndoRemove = useCallback(() => {
    if (!recentlyRemovedId) return;
    const idToRestore = recentlyRemovedId;
    clearUndoTimer();
    setRecentlyRemovedId(null);
    void addToFavorites(idToRestore);
  }, [recentlyRemovedId, clearUndoTimer, addToFavorites]);

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Favorites</Text>
          {favorites.length > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{favorites.length} saved</Text>
            </View>
          )}
        </View>

        {favorites.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <MaterialCommunityIcons name="bookmark-outline" size={36} color={colors.accent} />
            </View>
            <Text style={styles.emptyTitle}>No saved verses yet</Text>
            <Text style={styles.emptyText}>
              Tap the heart icon on any verse while reading to save it here for reflection.
            </Text>
            <Pressable
              style={styles.exploreBtn}
              onPress={() => router.push('/chapters')}
              accessibilityRole="button"
              accessibilityLabel="Explore Chapters"
            >
              <Text style={styles.exploreBtnText}>Explore Chapters</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color={colors.bg} />
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={item => item}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <FavoriteVerseCard
                verseId={item}
                index={index}
                onPress={() => router.push(`/verse/${item.replace('.', '-')}`)}
                onRemove={() => handleRemoveFavorite(item)}
              />
            )}
          />
        )}

        {recentlyRemovedId && (
          <View style={styles.undoBannerWrap} pointerEvents="box-none">
            <View style={styles.undoBanner} accessibilityRole="alert" testID="undo-banner">
              <Text style={styles.undoText} numberOfLines={1}>
                Removed Verse {recentlyRemovedId}
              </Text>
              <Pressable
                onPress={handleUndoRemove}
                style={styles.undoBtn}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Undo removal"
              >
                <Text style={styles.undoBtnText}>Undo</Text>
              </Pressable>
            </View>
          </View>
        )}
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
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.heading, color: colors.text },
  headerBadge: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  headerBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
    gap: spacing.md,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.normal,
    maxWidth: 280,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  exploreBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.bg,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: 96,
    gap: spacing.md,
  },
  card: {
    padding: spacing.xl,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  verseBadge: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  verseBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  heartBtn: { padding: spacing.xs },
  previewBody: { gap: spacing.sm },
  englishPreview: {
    fontFamily: fonts.body,
    fontSize: fontSize.verse,
    color: colors.text,
    lineHeight: fontSize.verse * lh.tight,
  },
  sanskritPreview: {
    fontFamily: fonts.sanskrit,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  verseId: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
  },
  fallbackText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  undoBannerWrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
  },
  undoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.cardHover,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  undoText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    marginRight: spacing.md,
  },
  undoBtn: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  undoBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
});
