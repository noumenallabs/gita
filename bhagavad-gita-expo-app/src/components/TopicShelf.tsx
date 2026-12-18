import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ApiCollection } from '../types/api';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

const TOPIC_ICON_MAP: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  peace: 'white-balance-sunny',
  duty: 'scale-balance',
  devotion: 'heart-outline',
  courage: 'shield-check-outline',
  mind: 'meditation',
  anxiety: 'weather-sunset',
  wisdom: 'lightbulb-outline',
  karma: 'compass-outline',
  dharma: 'scale-balance',
  grief: 'hand-heart-outline',
  anger: 'fire',
  meditation: 'meditation',
  self: 'eye-outline',
  love: 'heart-outline',
  strength: 'shield-check-outline',
};

function getTopicIcon(key: string): keyof typeof MaterialCommunityIcons.glyphMap {
  const normalized = key.trim().toLowerCase();
  return TOPIC_ICON_MAP[normalized] || 'book-open-variant';
}

interface TopicShelfProps {
  collections: ApiCollection[];
  selectedKey?: string | null;
  onSelect: (collection: ApiCollection) => void;
  title?: string;
  isLoading?: boolean;
  contentPaddingHorizontal?: number;
}

export function TopicShelf({
  collections,
  selectedKey,
  onSelect,
  title = 'Explore Topics',
  isLoading = false,
  contentPaddingHorizontal = spacing.lg,
}: TopicShelfProps) {
  if (isLoading) {
    return (
      <View style={styles.container}>
        {title ? (
          <View style={[styles.header, { paddingHorizontal: contentPaddingHorizontal }]}>
            <Text style={styles.title}>{title}</Text>
          </View>
        ) : null}
        <View style={[styles.loadingRow, { paddingHorizontal: contentPaddingHorizontal }]}>
          <Text style={styles.loadingText}>Loading topics...</Text>
        </View>
      </View>
    );
  }

  if (!collections.length) {
    return null;
  }

  return (
    <View style={styles.container}>
      {title ? (
        <View style={[styles.header, { paddingHorizontal: contentPaddingHorizontal }]}>
          <Text style={styles.title}>{title}</Text>
        </View>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: contentPaddingHorizontal },
        ]}
      >
        {collections.map(collection => {
          const isSelected = selectedKey === collection.key;
          return (
            <Pressable
              key={collection.key}
              accessibilityRole="button"
              accessibilityLabel={`Explore ${collection.title_en} verses`}
              testID={`topic-chip-${collection.key}`}
              style={({ pressed }) => [
                styles.chip,
                isSelected && styles.chipActive,
                pressed && styles.chipPressed,
              ]}
              onPress={() => onSelect(collection)}
            >
              <MaterialCommunityIcons
                name={getTopicIcon(collection.key)}
                size={15}
                color={colors.accent}
              />
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelActive]}>
                {collection.title_en}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
  },
  loadingRow: {
    paddingVertical: spacing.sm,
  },
  loadingText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.25)',
    borderRadius: radius.full,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  chipActive: {
    backgroundColor: colors.accentMedium,
    borderColor: colors.accent,
  },
  chipPressed: {
    backgroundColor: colors.cardHover,
  },
  chipLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small + 1,
    color: colors.text,
  },
  chipLabelActive: {
    color: colors.accent,
  },
});
