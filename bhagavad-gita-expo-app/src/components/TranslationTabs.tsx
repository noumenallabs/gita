import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, type LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';
import { pressScale, spatialSpring, triggerHaptic } from '../theme/motion';
import { TactilePressable } from './TactilePressable';

export interface Tab {
  key: string;
  label: string;
}

interface TabLayout {
  x: number;
  width: number;
}

export interface TranslationTabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
}

export function TranslationTabs({ tabs, activeKey, onChange }: TranslationTabsProps) {
  const [layouts, setLayouts] = useState<Record<string, TabLayout>>({});
  const hasInitialized = useRef(false);
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);

  const activeLayout = layouts[activeKey];
  const isMeasured = Boolean(activeLayout && activeLayout.width > 0);

  useEffect(() => {
    if (!activeLayout || activeLayout.width <= 0) {
      return;
    }

    if (!hasInitialized.current) {
      indicatorX.value = activeLayout.x;
      indicatorWidth.value = activeLayout.width;
      hasInitialized.current = true;
    } else {
      indicatorX.value = withSpring(activeLayout.x, spatialSpring.default);
      indicatorWidth.value = withSpring(activeLayout.width, spatialSpring.default);
    }
  }, [activeLayout, indicatorWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  const handleTabLayout = useCallback((key: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setLayouts((prev) => {
      const existing = prev[key];
      if (existing && existing.x === x && existing.width === width) {
        return prev;
      }
      return { ...prev, [key]: { x, width } };
    });
  }, []);

  const handleSelect = useCallback(
    (key: string) => {
      if (key !== activeKey) {
        void triggerHaptic('selection');
        onChange(key);
      }
    },
    [activeKey, onChange]
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.track} accessibilityRole="tablist">
        {isMeasured ? (
          <Animated.View
            pointerEvents="none"
            testID="translation-tabs-indicator"
            style={[styles.indicator, indicatorStyle]}
          />
        ) : null}
        {tabs.map((tab) => {
          const isActive = tab.key === activeKey;
          return (
            <View
              key={tab.key}
              style={styles.tabSlot}
              onLayout={(event) => handleTabLayout(tab.key, event)}
            >
              <TactilePressable
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                style={[styles.tab, isActive && !isMeasured && styles.tabActiveFallback]}
                hoverColor={isActive ? '' : colors.cardHover}
                scaleTo={pressScale.default}
                haptic="none"
                onPress={() => handleSelect(tab.key)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
              </TactilePressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: colors.bgDeep,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.full,
    padding: 4,
    gap: 4,
  },
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 0,
    borderRadius: radius.full,
    backgroundColor: colors.accentMedium,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabSlot: {
    zIndex: 1,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: 'transparent',
  },
  tabActiveFallback: {
    backgroundColor: colors.accentMedium,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.accent,
    fontFamily: fonts.bodySemiBold,
  },
});
