import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { spacing } from '../theme/colors';

export const PAGE_MAX_WIDTH = {
  reading: 720,
  wide: 1040,
} as const;

export type PageContainerVariant = keyof typeof PAGE_MAX_WIDTH;

export interface PageContainerProps {
  children: React.ReactNode;
  variant?: PageContainerVariant;
  maxWidth?: number;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function PageContainer({
  children,
  variant = 'reading',
  maxWidth,
  padded = true,
  style,
  testID,
}: PageContainerProps) {
  const { isDesktop, isTablet } = useBreakpoint();
  const resolvedMaxWidth = maxWidth ?? PAGE_MAX_WIDTH[variant];
  const horizontalPadding = padded
    ? isDesktop
      ? spacing.xxxl
      : isTablet
        ? spacing.xxl
        : spacing.lg
    : 0;

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          maxWidth: resolvedMaxWidth,
          paddingHorizontal: horizontalPadding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
});
