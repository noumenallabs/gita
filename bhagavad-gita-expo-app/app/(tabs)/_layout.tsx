import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { colors, spacing } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { useBreakpoint } from '../../src/hooks/useBreakpoint';
import { FrostedNavBar, NAV_TABS } from '../../src/components/FrostedNavBar';
import { PAGE_MAX_WIDTH } from '../../src/components/PageContainer';

function ResponsiveTabBar({ state, navigation }: BottomTabBarProps) {
  const { isDesktop } = useBreakpoint();
  const activeRouteName = state.routes[state.index]?.name ?? 'index';

  const handleSelectRoute = (routeName: string) => {
    const targetRoute = state.routes.find((r) => r.name === routeName);
    if (!targetRoute) {
      return;
    }

    const isFocused = state.routes[state.index]?.key === targetRoute.key;
    const event = navigation.emit({
      type: 'tabPress',
      target: targetRoute.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(targetRoute.name, targetRoute.params);
    }
  };

  if (isDesktop) {
    return (
      <View style={styles.desktopBarOuter} testID="desktop-top-nav">
        <BlurView intensity={20} tint="dark" style={styles.desktopBarBlur}>
          <View style={styles.desktopBarInner}>
            <View style={styles.brandMark}>
              <View style={styles.brandDot} />
              <Text style={styles.brandText}>BHAGAVAD GITA</Text>
            </View>

            <View style={styles.desktopNavLinks} accessibilityRole="tablist">
              {NAV_TABS.map((tab) => {
                const isFocused = activeRouteName === tab.routeName;
                return (
                  <Pressable
                    key={tab.key}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isFocused }}
                    accessibilityLabel={tab.label}
                    onPress={() => handleSelectRoute(tab.routeName)}
                    style={({ pressed }) => [
                      styles.desktopNavItem,
                      isFocused && styles.desktopNavItemActive,
                      pressed && styles.desktopNavItemPressed,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={isFocused ? tab.iconActive : tab.icon}
                      size={17}
                      color={isFocused ? colors.accent : colors.textSoft}
                    />
                    <Text
                      style={[
                        styles.desktopNavLabel,
                        isFocused && styles.desktopNavLabelActive,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </BlurView>
      </View>
    );
  }

  return <FrostedNavBar active={activeRouteName} onChange={handleSelectRoute} floating={false} />;
}

export default function TabLayout() {
  const { isDesktop } = useBreakpoint();

  return (
    <Tabs
      tabBar={(props) => <ResponsiveTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarPosition: isDesktop ? 'top' : 'bottom',
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="chapters" options={{ title: 'Chapters' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favorites' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  desktopBarOuter: {
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    backgroundColor: `${colors.surfaceLow}ec`,
    zIndex: 20,
  },
  desktopBarBlur: {
    width: '100%',
  },
  desktopBarInner: {
    maxWidth: PAGE_MAX_WIDTH.wide,
    width: '100%',
    alignSelf: 'center',
    height: 56,
    paddingHorizontal: spacing.xxxl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
    opacity: 0.85,
  },
  brandText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.caption,
    color: colors.textSoft,
    letterSpacing: 2.2,
  },
  desktopNavLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    height: '100%',
  },
  desktopNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: '100%',
    paddingHorizontal: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  desktopNavItemActive: {
    borderBottomColor: colors.accent,
  },
  desktopNavItemPressed: {
    opacity: 0.8,
  },
  desktopNavLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.textSoft,
  },
  desktopNavLabelActive: {
    color: colors.accent,
  },
});
