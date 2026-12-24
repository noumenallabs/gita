import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

export interface OfflineBannerProps {
  visible: boolean;
  onRetry: () => void;
  isRetrying?: boolean;
  message?: string;
  onDismiss?: () => void;
  testID?: string;
}

export function OfflineBanner({
  visible,
  onRetry,
  isRetrying = false,
  message = 'Offline mode · 18 chapters ready',
  onDismiss,
  testID = 'offline-banner',
}: OfflineBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [prevVisible, setPrevVisible] = useState(visible);

  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (!visible) {
      setDismissed(false);
    }
  }

  if (!visible || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <View testID={testID} style={styles.wrapper} accessibilityRole="summary">
      <View style={styles.bar}>
        <View style={styles.left}>
          <MaterialCommunityIcons
            name="cloud-off-outline"
            size={15}
            color={colors.textMuted}
          />
          <Text style={styles.message} numberOfLines={1} ellipsizeMode="tail">
            {message}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="offline-banner-retry-button"
            accessibilityRole="button"
            accessibilityLabel="Retry connection"
            disabled={isRetrying}
            onPress={onRetry}
            hitSlop={8}
            style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>{isRetrying ? 'Retrying…' : 'Retry'}</Text>
          </Pressable>

          <Pressable
            testID="offline-banner-dismiss-button"
            accessibilityRole="button"
            accessibilityLabel="Dismiss offline banner"
            onPress={handleDismiss}
            hitSlop={8}
            style={({ pressed }) => [styles.dismissBtn, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="close" size={14} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: spacing.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  retryBtn: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  retryText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  dismissBtn: {
    padding: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
