import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SacredBackground } from '../../src/components/SacredBackground';
import { PageContainer } from '../../src/components/PageContainer';
import { colors, spacing } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { useBreakpoint } from '../../src/hooks/useBreakpoint';
import { useFavorites } from '../../src/hooks/useFavorites';

export default function FavoritesScreen() {
  const { favorites, toggleFavorite } = useFavorites();
  const { isDesktop } = useBreakpoint();
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={isDesktop ? [] : ['top']}>
        <PageContainer variant="reading" style={styles.pageContainer} testID="favorites-page-container">
          <View style={[styles.header, isDesktop && styles.headerDesktop]}>
            <Text style={styles.title}>Favorites</Text>
          </View>

          {favorites.length === 0 ? (
            <View style={styles.emptyWrap}>
              <MaterialCommunityIcons name="heart-broken-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>You haven&apos;t favorited any verses yet.</Text>
            </View>
          ) : (
            <FlatList
              data={favorites}
              keyExtractor={(item) => item}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
                  <Pressable
                    style={[cardStyle(), styles.card]}
                    onPress={() => router.push(`/verse/${item.replace('.', '-')}`)}
                  >
                    <View style={styles.cardInfo}>
                      <Text style={styles.verseId}>Verse {item}</Text>
                      <Text style={styles.readMore}>Tap to read</Text>
                    </View>
                    <Pressable onPress={() => toggleFavorite(item)} style={styles.heartBtn}>
                      <MaterialCommunityIcons name="heart" size={24} color={colors.accent} />
                    </Pressable>
                  </Pressable>
                </Animated.View>
              )}
            />
          )}
        </PageContainer>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
  pageContainer: { flex: 1 },
  header: { paddingTop: spacing.lg, paddingBottom: spacing.md },
  headerDesktop: { paddingTop: spacing.xxxl },
  title: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.heading, color: colors.text },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.textMuted },
  list: { gap: spacing.md, paddingBottom: 40 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xl,
  },
  cardInfo: { flex: 1 },
  verseId: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.bodyLarge, color: colors.text, marginBottom: 4 },
  readMore: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textSoft },
  heartBtn: { padding: spacing.sm },
});
