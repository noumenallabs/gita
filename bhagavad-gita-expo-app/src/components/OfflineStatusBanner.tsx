import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export interface OfflineStatusBannerProps {
  /** Optional override for previews or tests */
  forceVisible?: boolean;
  /** Optional container style override */
  style?: StyleProp<ViewStyle>;
  /** Whether the banner can be dismissed for the current offline session */
  dismissible?: boolean;
}

export function OfflineStatusBanner({
  forceVisible = false,
  style,
  dismissible = true,
}: OfflineStatusBannerProps) {
  const { isOnline } = useNetworkStatus();
  const [dismissed, setDismissed] = useState(false);
  const [prevOnline, setPrevOnline] = useState(isOnline);

  // Reset dismissal when connectivity returns so future offline transitions show the banner again.
  if (isOnline !== prevOnline) {
    setPrevOnline(isOnline);
    if (isOnline) {
      setDismissed(false);
    }
  }

  const shouldShow = forceVisible || (!isOnline && !dismissed);
  if (!shouldShow) {
    return null;
  }

  return (
    <View
      testID="offline-status-banner"
      accessibilityRole="alert"
      accessibilityLabel="Offline mode. All 18 chapters and commentaries are ready offline. Curated collections require internet."
      style={[styles.banner, style]}
    >
      <View style={styles.iconWrap} accessible={false}>
        <MaterialCommunityIcons
          name="cloud-off-outline"
          size={18}
          color={colors.accent}
        />
      </View>

      <View style={styles.textWrap}>
        <Text style={styles.title} numberOfLines={2}>
          Offline mode · All 18 chapters &amp; commentaries ready
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          Curated collections require internet
        </Text>
      </View>

      {dismissible && !forceVisible && (
        <Pressable
          testID="offline-status-banner-dismiss"
          onPress={() => setDismissed(true)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Dismiss offline status banner"
          style={styles.dismissBtn}
        >
          <MaterialCommunityIcons name="close" size={16} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13.5,
    lineHeight: 18,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSoft,
    marginTop: 1,
  },
  dismissBtn: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
