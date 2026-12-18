import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, ThemePalette } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

interface Tab {
  key: string;
  label: string;
}

interface TranslationTabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
}

export function TranslationTabs({ tabs, activeKey, onChange }: TranslationTabsProps) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <View style={styles.container} accessibilityRole="tablist">
      {tabs.map((tab) => (
        <TabItem
          key={tab.key}
          tab={tab}
          isActive={tab.key === activeKey}
          onPress={() => onChange(tab.key)}
          styles={styles}
        />
      ))}
    </View>
  );
}

function TabItem({
  tab,
  isActive,
  onPress,
  styles,
}: {
  tab: Tab;
  isActive: boolean;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        style={[styles.tab, isActive && styles.tabActive]}
        onPressIn={() => {
          scale.value = withSpring(0.96, { damping: 15 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 15 });
        }}
        onPress={onPress}
      >
        <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: spacing.lg,
    },
    tab: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: radius.full,
      backgroundColor: palette.surfaceVariant,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    tabActive: {
      backgroundColor: palette.primaryContainer,
      borderColor: palette.outline,
    },
    tabText: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
    },
    tabTextActive: {
      color: palette.onPrimaryContainer,
      fontFamily: fonts.bodySemiBold,
    },
  });
