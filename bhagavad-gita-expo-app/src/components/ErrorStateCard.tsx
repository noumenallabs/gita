import React from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../theme/typography';
import { cardStyle } from '../theme/cardStyles';

export interface ErrorStateCardProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  testID?: string;
}

export function ErrorStateCard({
  title = 'Unable to load content',
  message = 'Please check your connection and try again.',
  retryLabel = 'Retry',
  onRetry,
  isRetrying = false,
  compact = false,
  icon = 'cloud-off-outline',
  testID = 'error-state-card',
}: ErrorStateCardProps) {
  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      style={[!compact && cardStyle(), compact ? styles.compactContainer : styles.container]}
    >
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={icon} size={compact ? 26 : 30} color={colors.accent} />
      </View>

      <Text style={[styles.title, compact && styles.compactTitle]}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {onRetry && (
        <Pressable
          testID="error-state-retry-button"
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          disabled={isRetrying}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.retryButtonPressed,
            isRetrying && styles.retryButtonDisabled,
          ]}
          onPress={onRetry}
        >
          {isRetrying ? (
            <ActivityIndicator size="small" color={colors.bg} />
          ) : (
            <>
              <MaterialCommunityIcons name="refresh" size={16} color={colors.bg} />
              <Text style={styles.retryButtonText}>{retryLabel}</Text>
            </>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xxl,
    alignItems: 'center',
    marginHorizontal: spacing.lg,
  },
  compactContainer: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  compactTitle: {
    fontSize: fontSize.verse,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.normal,
    marginBottom: spacing.lg,
    maxWidth: 280,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: 10,
    minWidth: 120,
  },
  retryButtonPressed: {
    opacity: 0.85,
  },
  retryButtonDisabled: {
    opacity: 0.65,
  },
  retryButtonText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.bg,
  },
});
