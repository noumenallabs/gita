import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, Modal, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../src/context/ThemeContext';
import { radius, spacing, ThemeMode, ThemePalette } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { SacredBackground } from '../../src/components/SacredBackground';

const APPEARANCE_OPTIONS: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: 'System' },
  { key: 'dark', label: 'Dark' },
  { key: 'light', label: 'Light' },
  { key: 'sepia', label: 'Sepia' },
];

const MODE_LABELS: Record<ThemeMode, string> = {
  system: 'System',
  dark: 'Dark',
  light: 'Light',
  sepia: 'Sepia',
};

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const OTHER_SETTINGS: { icon: IconName; title: string; value: string }[] = [
  { icon: 'bell-outline', title: 'Notifications', value: 'On' },
  { icon: 'earth', title: 'Language', value: 'English' },
  { icon: 'help-circle-outline', title: 'Help & Support', value: '' },
  { icon: 'shield-outline', title: 'Privacy', value: '' },
];

export default function ProfileScreen() {
  const { palette, mode, resolvedMode, setThemeMode } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const baseCardStyle = useMemo(() => cardStyle(palette), [palette]);
  const [showSignIn, setShowSignIn] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const appearanceIcon: IconName =
    mode === 'system'
      ? 'theme-light-dark'
      : resolvedMode === 'dark'
        ? 'moon-waning-crescent'
        : resolvedMode === 'sepia'
          ? 'book-open-page-variant-outline'
          : 'white-balance-sunny';

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(400)}>
            <Text style={styles.screenTitle}>Profile</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.cardWrap}>
            <View style={baseCardStyle}>
              <View style={styles.userCard}>
                <View style={styles.avatar}>
                  <MaterialCommunityIcons
                    name="account"
                    size={28}
                    color={palette.onPrimaryContainer}
                  />
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{isSignedIn ? 'Guest User' : 'Sign In'}</Text>
                  <Text style={styles.userEmail}>
                    {isSignedIn ? 'Reading the Gita daily' : 'Save your progress'}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <Text style={styles.sectionTitle}>Settings</Text>
            <View style={styles.settingsList}>
              {/* Interactive Appearance Segmented Picker */}
              <View style={styles.appearanceCard} testID="appearance-settings-card">
                <View style={styles.appearanceHeader}>
                  <MaterialCommunityIcons
                    name={appearanceIcon}
                    size={20}
                    color={palette.onSurfaceMuted}
                  />
                  <Text style={styles.settingTitle}>Appearance</Text>
                  <Text style={styles.settingValue} testID="appearance-active-value">
                    {MODE_LABELS[mode]}
                  </Text>
                </View>
                <View
                  style={styles.segmentedControl}
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Reading appearance theme"
                >
                  {APPEARANCE_OPTIONS.map((option) => {
                    const isSelected = mode === option.key;
                    return (
                      <Pressable
                        key={option.key}
                        testID={`theme-option-${option.key}`}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`${option.label} theme`}
                        style={[styles.segment, isSelected && styles.segmentSelected]}
                        onPress={() => setThemeMode(option.key)}
                      >
                        <Text
                          style={[styles.segmentText, isSelected && styles.segmentTextSelected]}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {OTHER_SETTINGS.map((s) => (
                <Pressable key={s.title} style={styles.settingRow}>
                  <MaterialCommunityIcons
                    name={s.icon}
                    size={20}
                    color={palette.onSurfaceMuted}
                  />
                  <Text style={styles.settingTitle}>{s.title}</Text>
                  <View style={styles.settingRight}>
                    {s.value ? <Text style={styles.settingValue}>{s.value}</Text> : null}
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={16}
                      color={palette.onSurfaceMuted}
                    />
                  </View>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.authSection}>
            {isSignedIn ? (
              <Pressable style={styles.signOutBtn} onPress={() => setIsSignedIn(false)}>
                <MaterialCommunityIcons name="logout" size={18} color={palette.error} />
                <Text style={styles.signOutText}>Sign Out</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.signInBtn} onPress={() => setShowSignIn(true)}>
                <Text style={styles.signInText}>Sign In</Text>
              </Pressable>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      <Modal visible={showSignIn} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Welcome</Text>
            <Text style={styles.modalSubtitle}>Sign in to save your progress</Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                setIsSignedIn(true);
                setShowSignIn(false);
              }}
            >
              <Text style={styles.primaryBtnText}>Continue as Guest</Text>
            </Pressable>
            <Pressable style={styles.cancelBtn} onPress={() => setShowSignIn(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (palette: ThemePalette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.surface },
    safe: { flex: 1 },
    scroll: { flex: 1 },
    scrollContent: { paddingTop: spacing.lg, paddingBottom: 100 },
    cardWrap: { paddingHorizontal: spacing.lg },
    screenTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.heading,
      color: palette.onSurface,
      paddingHorizontal: spacing.lg,
      marginBottom: 20,
    },
    userCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.xl, gap: 14 },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: palette.primaryContainer,
      alignItems: 'center',
      justifyContent: 'center',
    },
    userInfo: { flex: 1 },
    userName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onSurface,
    },
    userEmail: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
      marginTop: 1,
    },
    sectionTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onSurface,
      paddingHorizontal: spacing.lg,
      marginTop: 28,
      marginBottom: 14,
    },
    settingsList: { paddingHorizontal: spacing.lg, gap: 8 },
    appearanceCard: {
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.xl,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      gap: 12,
    },
    appearanceHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    segmentedControl: {
      flexDirection: 'row',
      backgroundColor: palette.surfaceVariant,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: palette.outlineVariant,
      padding: 3,
      gap: 4,
    },
    segment: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'transparent',
    },
    segmentSelected: {
      backgroundColor: palette.primaryContainer,
      borderColor: palette.outline,
    },
    segmentText: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
    },
    segmentTextSelected: {
      fontFamily: fonts.bodySemiBold,
      color: palette.onPrimaryContainer,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: radius.xl,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      gap: 12,
    },
    settingTitle: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: fontSize.body,
      color: palette.onSurface,
    },
    settingRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    settingValue: {
      fontFamily: fonts.body,
      fontSize: fontSize.small,
      color: palette.onSurfaceMuted,
    },
    authSection: { paddingHorizontal: spacing.lg, marginTop: 32 },
    signInBtn: {
      backgroundColor: palette.primary,
      borderRadius: radius.xl,
      paddingVertical: 16,
      alignItems: 'center',
    },
    signInText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onPrimary,
    },
    signOutBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.errorContainer,
      borderRadius: radius.xl,
      paddingVertical: 16,
      gap: 8,
    },
    signOutText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.error,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: palette.scrim,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    modalContent: {
      backgroundColor: palette.surfaceContainer,
      borderWidth: 1,
      borderColor: palette.outline,
      borderRadius: 20,
      padding: 24,
      width: '100%',
    },
    modalTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.heading,
      color: palette.onSurface,
      textAlign: 'center',
      marginBottom: 6,
    },
    modalSubtitle: {
      fontFamily: fonts.body,
      fontSize: fontSize.body,
      color: palette.onSurfaceMuted,
      textAlign: 'center',
      marginBottom: 24,
    },
    primaryBtn: {
      backgroundColor: palette.primary,
      borderRadius: radius.xl,
      paddingVertical: 16,
      alignItems: 'center',
      marginBottom: 12,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: fontSize.body,
      color: palette.onPrimary,
    },
    cancelBtn: { alignItems: 'center', paddingVertical: 12 },
    cancelText: {
      fontFamily: fonts.body,
      fontSize: fontSize.body,
      color: palette.onSurfaceMuted,
    },
  });
