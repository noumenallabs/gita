import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface NavTab {
  key: string;
  routeName: string;
  label: string;
  icon: IconName;
  iconActive: IconName;
}

export const NAV_TABS: NavTab[] = [
  { key: 'home', routeName: 'index', label: 'Home', icon: 'home-outline', iconActive: 'home' },
  {
    key: 'chapters',
    routeName: 'chapters',
    label: 'Chapters',
    icon: 'book-open-outline',
    iconActive: 'book-open',
  },
  {
    key: 'favorites',
    routeName: 'favorites',
    label: 'Favorites',
    icon: 'heart-outline',
    iconActive: 'heart',
  },
  {
    key: 'profile',
    routeName: 'profile',
    label: 'Profile',
    icon: 'account-outline',
    iconActive: 'account',
  },
];

interface FrostedNavBarProps {
  active: string;
  onChange: (key: string) => void;
  floating?: boolean;
}

export function FrostedNavBar({ active, onChange, floating = true }: FrostedNavBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <View style={floating ? styles.wrapperFloating : styles.wrapperDocked} testID="frosted-nav-bar">
      {floating && (
        <LinearGradient
          colors={['transparent', `${colors.bgDeep}cc`]}
          style={styles.fadeGradient}
          pointerEvents="none"
        />
      )}
      <BlurView intensity={24} tint="dark" style={styles.container}>
        <View
          style={[styles.inner, { paddingBottom: bottomPadding }]}
          testID="frosted-nav-bar-inner"
        >
          {NAV_TABS.map((tab) => {
            const isActive = tab.key === active || tab.routeName === active;
            return (
              <TabItem
                key={tab.key}
                tab={tab}
                isActive={isActive}
                onPress={() => onChange(tab.routeName)}
              />
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

function TabItem({
  tab,
  isActive,
  onPress,
}: {
  tab: NavTab;
  isActive: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.tabWrap, animStyle]}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={tab.label}
        style={[styles.tab, isActive && styles.tabActive]}
        onPressIn={() => {
          scale.set(withSpring(0.92, { damping: 15 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(1, { damping: 15 }));
        }}
        onPress={onPress}
      >
        <MaterialCommunityIcons
          name={isActive ? tab.iconActive : tab.icon}
          size={22}
          color={isActive ? colors.accent : colors.textMuted}
        />
        <Text
          style={[styles.label, { color: isActive ? colors.accent : colors.textMuted }]}
          numberOfLines={1}
        >
          {tab.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapperFloating: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  wrapperDocked: {
    width: '100%',
  },
  fadeGradient: {
    height: 24,
  },
  container: {
    overflow: 'hidden',
    borderTopWidth: 1,
    borderTopColor: `${colors.border}99`,
  },
  inner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: `${colors.surfaceLow}e8`,
  },
  tabWrap: {
    flex: 1,
    alignItems: 'center',
  },
  tab: {
    minWidth: 64,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabActive: {
    backgroundColor: colors.accentSoft,
  },
  label: {
    fontSize: fontSize.micro,
    fontFamily: fonts.bodySemiBold,
    letterSpacing: 0.5,
  },
});
