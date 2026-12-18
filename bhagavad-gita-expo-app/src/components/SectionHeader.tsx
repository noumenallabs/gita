import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, ThemePalette } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

interface SectionItem {
  id: string;
  label: string;
  completed?: boolean;
}

interface SectionHeaderProps {
  emoji: string;
  title: string;
  subtitle: string;
  items: SectionItem[];
  defaultOpen?: boolean;
  renderItem?: (item: SectionItem, index: number) => React.ReactNode;
}

export function SectionHeader({
  emoji,
  title,
  subtitle,
  items,
  defaultOpen = false,
  renderItem,
}: SectionHeaderProps) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const [expanded, setExpanded] = useState(defaultOpen);
  const rotate = useSharedValue(defaultOpen ? 1 : 0);

  const toggle = () => {
    setExpanded(!expanded);
    rotate.value = withTiming(expanded ? 0 : 1, {
      duration: 250,
      easing: Easing.out(Easing.cubic),
    });
  };

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value * 180}deg` }],
  }));

  return (
    <View style={styles.container}>
      <Pressable style={styles.header} onPress={toggle}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Animated.View style={chevronStyle}>
          <MaterialCommunityIcons name="chevron-down" size={20} color={palette.onSurfaceMuted} />
        </Animated.View>
      </Pressable>

      {expanded && (
        <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)}>
          <View style={styles.items}>
            {items.map((item, i) =>
              renderItem ? (
                <React.Fragment key={item.id}>{renderItem(item, i)}</React.Fragment>
              ) : (
                <DefaultItem
                  key={item.id}
                  item={item}
                  index={i}
                  palette={palette}
                  styles={styles}
                />
              )
            )}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function DefaultItem({
  item,
  index,
  palette,
  styles,
}: {
  item: SectionItem;
  index: number;
  palette: ThemePalette;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <Animated.View entering={FadeIn.delay(index * 50).duration(300)} style={styles.item}>
      <View style={styles.itemLeft}>
        <MaterialCommunityIcons
          name={item.completed ? 'check-circle' : 'book-open-page-variant'}
          size={16}
          color={item.completed ? palette.success : palette.onSurfaceMuted}
        />
        <Text style={styles.itemLabel}>{item.label}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={16} color={palette.onSurfaceMuted} />
    </Animated.View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    container: {
      marginBottom: spacing.sm,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.xl,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
    },
    emoji: {
      fontSize: 20,
      marginRight: 12,
    },
    headerText: {
      flex: 1,
    },
    title: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onSurface,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
      marginTop: 1,
    },
    items: {
      marginTop: spacing.sm,
      gap: 6,
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: palette.surfaceVariant,
      borderWidth: 1,
      borderColor: palette.outlineVariant,
      borderRadius: radius.xl,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
    },
    itemLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    itemLabel: {
      fontFamily: fonts.body,
      fontSize: fontSize.body,
      color: palette.onSurface,
    },
  });
