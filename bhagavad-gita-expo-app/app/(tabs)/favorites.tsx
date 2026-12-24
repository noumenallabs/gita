import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SacredBackground } from '../../src/components/SacredBackground';
import { useTheme } from '../../src/context/ThemeContext';
import { spacing, radius, ThemePalette } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { useFavorites } from '../../src/hooks/useFavorites';

export default function FavoritesScreen() {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const { favorites, toggleFavorite } = useFavorites();
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Favorites</Text>
        </View>

        {favorites.length === 0 ? (
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons
              name="heart-broken-outline"
              size={48}
              color={palette.onSurfaceMuted}
            />
            <Text style={styles.emptyText}>You haven&apos;t favorited any verses yet.</Text>
          </View>
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.list}
            renderItem={({ item, index }) => (
              <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
                <Pressable
                  style={styles.card}
                  onPress={() => router.push(`/verse/${item.replace('.', '-')}`)}
                >
                  <View style={styles.cardInfo}>
                    <Text style={styles.verseId}>Verse {item}</Text>
                    <Text style={styles.readMore}>Tap to read</Text>
                  </View>
                  <Pressable onPress={() => toggleFavorite(item)} style={styles.heartBtn}>
                    <MaterialCommunityIcons name="heart" size={24} color={palette.primary} />
                  </Pressable>
                </Pressable>
              </Animated.View>
            )}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.surface },
    safe: { flex: 1 },
    header: { padding: spacing.lg, paddingBottom: spacing.md },
    title: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.heading,
      color: palette.onSurface,
    },
    emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
    emptyText: {
      fontFamily: fonts.body,
      fontSize: fontSize.body,
      color: palette.onSurfaceMuted,
    },
    list: { padding: spacing.lg, gap: spacing.md },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surfaceContainer,
      borderRadius: radius.xl,
      padding: spacing.xl,
      borderWidth: 1,
      borderColor: palette.outline,
    },
    cardInfo: { flex: 1 },
    verseId: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.bodyLarge,
      color: palette.onSurface,
      marginBottom: 4,
    },
    readMore: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceVariant,
    },
    heartBtn: { padding: spacing.sm },
  });
