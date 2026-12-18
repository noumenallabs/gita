import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Modal, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { SacredBackground } from '../../src/components/SacredBackground';
import { AccessibilitySettings } from '../../src/components/AccessibilitySettings';
import { useAppContext } from '../../src/context/AppContext';
import { useResponsive, useAccessibility } from '../../src/context/ResponsiveContext';
import { StorageService } from '../../src/utils/storage';
import { ReadingLanguage } from '../../src/types';

type ActiveSheet = 'appearance' | 'notifications' | 'language' | 'support' | 'privacy' | null;

type SettingItem = {
  id: Exclude<ActiveSheet, null>;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  title: string;
  value: string;
};

const LANGUAGE_OPTIONS: Array<{ value: ReadingLanguage; label: string; subtitle: string }> = [
  { value: 'english', label: 'English', subtitle: 'English translations & commentary' },
  { value: 'hindi', label: 'Hindi', subtitle: 'हिन्दी अनुवाद एवं व्याख्या' },
  { value: 'sanskrit', label: 'Sanskrit', subtitle: 'संस्कृत श्लोक एवं पदच्छेद' },
];

const SUPPORT_EMAIL = 'support@bhagavadgita.app';
const SUPPORT_MAILTO_URL = `mailto:${SUPPORT_EMAIL}?subject=Bhagavad%20Gita%20App%20Support`;
const FEEDBACK_URL = 'https://github.com/noumenallabs/gita/issues';
const PRIVACY_URL = 'https://github.com/noumenallabs/gita#privacy';

function formatLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function ProfileScreen() {
  const { state: appState, actions: appActions } = useAppContext();
  const { state: responsiveState } = useResponsive();
  const { fontSizePreference } = useAccessibility();

  const [showSignIn, setShowSignIn] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [linkFallbackMessage, setLinkFallbackMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadGuestStatus() {
      const signedIn = await StorageService.loadGuestSignInStatus();
      if (isMounted) {
        setIsSignedIn(signedIn);
      }
    }

    loadGuestStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleContinueAsGuest = async () => {
    setIsSignedIn(true);
    setShowSignIn(false);
    await StorageService.saveGuestSignInStatus(true);
  };

  const handleSignOut = async () => {
    setIsSignedIn(false);
    await StorageService.saveGuestSignInStatus(false);
  };

  const openSheet = (sheet: Exclude<ActiveSheet, null>) => {
    setLinkFallbackMessage(null);
    setActiveSheet(sheet);
  };

  const closeSheet = () => {
    setLinkFallbackMessage(null);
    setActiveSheet(null);
  };

  const handleSelectLanguage = (language: ReadingLanguage) => {
    appActions.updateUserPreferences({ language });
  };

  const handleOpenExternalUrl = async (url: string, fallbackMessage: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        setLinkFallbackMessage(fallbackMessage);
        return;
      }
      await Linking.openURL(url);
    } catch {
      setLinkFallbackMessage(fallbackMessage);
    }
  };

  const activeLanguage: ReadingLanguage = appState.userPreferences.language ?? 'english';
  const notificationsEnabled = appState.userPreferences.notificationsEnabled ?? false;
  const themeLabel = formatLabel(responsiveState.themeMode || appState.userPreferences.theme || 'dark');
  const fontSizeLabel = formatLabel(fontSizePreference || appState.userPreferences.fontSize || 'medium');

  const settings: SettingItem[] = [
    {
      id: 'appearance',
      icon: 'moon-waning-crescent',
      title: 'Appearance',
      value: `${themeLabel} · ${fontSizeLabel}`,
    },
    {
      id: 'notifications',
      icon: 'bell-outline',
      title: 'Notifications',
      value: notificationsEnabled ? 'On' : 'Off',
    },
    {
      id: 'language',
      icon: 'earth',
      title: 'Language',
      value: formatLabel(activeLanguage),
    },
    {
      id: 'support',
      icon: 'help-circle-outline',
      title: 'Help & Support',
      value: '',
    },
    {
      id: 'privacy',
      icon: 'shield-outline',
      title: 'Privacy',
      value: '',
    },
  ];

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

          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View style={cardStyle()}>
              <View style={styles.userCard}>
                <View style={styles.avatar}>
                  <MaterialCommunityIcons name="account" size={28} color={colors.accent} />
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
              {settings.map((setting) => (
                <Pressable
                  key={setting.id}
                  style={styles.settingRow}
                  onPress={() => openSheet(setting.id)}
                  testID={`setting-row-${setting.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={
                    setting.value ? `${setting.title}, ${setting.value}` : setting.title
                  }
                >
                  <MaterialCommunityIcons name={setting.icon} size={20} color={colors.textMuted} />
                  <Text style={styles.settingTitle}>{setting.title}</Text>
                  <View style={styles.settingRight}>
                    {setting.value ? (
                      <Text style={styles.settingValue} testID={`setting-value-${setting.id}`}>
                        {setting.value}
                      </Text>
                    ) : null}
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={16}
                      color={colors.textMuted}
                    />
                  </View>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.authSection}>
            {isSignedIn ? (
              <Pressable
                style={styles.signOutBtn}
                onPress={handleSignOut}
                testID="sign-out-btn"
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="logout" size={18} color={colors.red} />
                <Text style={styles.signOutText}>Sign Out</Text>
              </Pressable>
            ) : (
              <Pressable
                style={styles.signInBtn}
                onPress={() => setShowSignIn(true)}
                testID="sign-in-btn"
                accessibilityRole="button"
              >
                <Text style={styles.signInText}>Sign In</Text>
              </Pressable>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      {/* Sign In Modal */}
      <Modal
        visible={showSignIn}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSignIn(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Welcome</Text>
            <Text style={styles.modalSubtitle}>Sign in to save your progress</Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={handleContinueAsGuest}
              testID="continue-guest-btn"
            >
              <Text style={styles.primaryBtnText}>Continue as Guest</Text>
            </Pressable>
            <Pressable style={styles.cancelBtn} onPress={() => setShowSignIn(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Settings Bottom Sheet Modal */}
      <Modal
        visible={activeSheet !== null}
        transparent
        animationType="slide"
        onRequestClose={closeSheet}
      >
        <View style={styles.sheetOverlay}>
          <Pressable
            style={styles.sheetBackdrop}
            onPress={closeSheet}
            accessibilityLabel="Close settings sheet"
          />
          <View style={styles.sheetContainer}>
            {activeSheet === 'appearance' ? (
              <AccessibilitySettings onClose={closeSheet} />
            ) : null}

            {activeSheet === 'notifications' ? (
              <View style={styles.sheetBody} testID="notifications-sheet">
                <View style={styles.dragHandle} />
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Notifications</Text>
                  <Pressable onPress={closeSheet} style={styles.doneBtn} testID="sheet-done-btn">
                    <Text style={styles.doneBtnText}>Done</Text>
                  </Pressable>
                </View>
                <View style={styles.infoCard}>
                  <View style={styles.statusPill}>
                    <MaterialCommunityIcons
                      name="bell-off-outline"
                      size={16}
                      color={colors.textMuted}
                    />
                    <Text style={styles.statusPillText}>Daily Reminders: Off</Text>
                  </View>
                  <Text style={styles.sheetDescription}>
                    Daily verse reminders are not yet enabled on this device. Push and local
                    notification scheduling is not configured in this build.
                  </Text>
                </View>
              </View>
            ) : null}

            {activeSheet === 'language' ? (
              <View style={styles.sheetBody} testID="language-sheet">
                <View style={styles.dragHandle} />
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Reading Language</Text>
                  <Pressable onPress={closeSheet} style={styles.doneBtn} testID="sheet-done-btn">
                    <Text style={styles.doneBtnText}>Done</Text>
                  </Pressable>
                </View>
                <View style={styles.optionList}>
                  {LANGUAGE_OPTIONS.map((option) => {
                    const isSelected = activeLanguage === option.value;
                    return (
                      <Pressable
                        key={option.value}
                        style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                        onPress={() => handleSelectLanguage(option.value)}
                        testID={`language-option-${option.value}`}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                      >
                        <View style={styles.optionTextWrap}>
                          <Text
                            style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}
                          >
                            {option.label}
                          </Text>
                          <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                        </View>
                        {isSelected ? (
                          <MaterialCommunityIcons
                            name="check-circle"
                            size={20}
                            color={colors.accent}
                          />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {activeSheet === 'support' ? (
              <View style={styles.sheetBody} testID="support-sheet">
                <View style={styles.dragHandle} />
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Help & Support</Text>
                  <Pressable onPress={closeSheet} style={styles.doneBtn} testID="sheet-done-btn">
                    <Text style={styles.doneBtnText}>Done</Text>
                  </Pressable>
                </View>
                <Text style={styles.sheetDescription}>
                  Have a question, verse correction, or feature suggestion? Reach out to our team
                  or share feedback directly.
                </Text>
                <View style={styles.actionStack}>
                  <Pressable
                    style={styles.sheetActionBtn}
                    onPress={() =>
                      handleOpenExternalUrl(
                        SUPPORT_MAILTO_URL,
                        `Unable to open your email client. Please write to ${SUPPORT_EMAIL}.`
                      )
                    }
                    testID="support-email-btn"
                  >
                    <MaterialCommunityIcons name="email-outline" size={20} color={colors.accent} />
                    <View style={styles.optionTextWrap}>
                      <Text style={styles.optionTitle}>Contact Support</Text>
                      <Text style={styles.optionSubtitle}>{SUPPORT_EMAIL}</Text>
                    </View>
                    <MaterialCommunityIcons
                      name="open-in-new"
                      size={16}
                      color={colors.textMuted}
                    />
                  </Pressable>

                  <Pressable
                    style={styles.sheetActionBtn}
                    onPress={() =>
                      handleOpenExternalUrl(
                        FEEDBACK_URL,
                        `Unable to open the feedback page. You can email feedback to ${SUPPORT_EMAIL}.`
                      )
                    }
                    testID="support-feedback-btn"
                  >
                    <MaterialCommunityIcons
                      name="message-text-outline"
                      size={20}
                      color={colors.accent}
                    />
                    <View style={styles.optionTextWrap}>
                      <Text style={styles.optionTitle}>Send Feedback</Text>
                      <Text style={styles.optionSubtitle}>Report issues or request features</Text>
                    </View>
                    <MaterialCommunityIcons
                      name="open-in-new"
                      size={16}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>

                {linkFallbackMessage ? (
                  <View style={styles.fallbackBox} testID="link-fallback-message">
                    <Text style={styles.fallbackText}>{linkFallbackMessage}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {activeSheet === 'privacy' ? (
              <View style={styles.sheetBody} testID="privacy-sheet">
                <View style={styles.dragHandle} />
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Privacy</Text>
                  <Pressable onPress={closeSheet} style={styles.doneBtn} testID="sheet-done-btn">
                    <Text style={styles.doneBtnText}>Done</Text>
                  </Pressable>
                </View>
                <View style={styles.infoCard}>
                  <Text style={styles.sheetDescription}>
                    Your favorites, reading language, display settings, and guest status are stored
                    locally on your device. We do not sell personal data or track your reading
                    history across third-party apps.
                  </Text>
                </View>
                <Pressable
                  style={styles.sheetActionBtn}
                  onPress={() =>
                    handleOpenExternalUrl(
                      PRIVACY_URL,
                      `Unable to open the full privacy policy right now. All reading data stays local on this device; contact ${SUPPORT_EMAIL} with privacy questions.`
                    )
                  }
                  testID="privacy-policy-btn"
                >
                  <MaterialCommunityIcons
                    name="shield-check-outline"
                    size={20}
                    color={colors.accent}
                  />
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>Full Privacy Policy</Text>
                    <Text style={styles.optionSubtitle}>Review data handling & local storage</Text>
                  </View>
                  <MaterialCommunityIcons name="open-in-new" size={16} color={colors.textMuted} />
                </Pressable>

                {linkFallbackMessage ? (
                  <View style={styles.fallbackBox} testID="link-fallback-message">
                    <Text style={styles.fallbackText}>{linkFallbackMessage}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: spacing.lg, paddingBottom: 100 },
  screenTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: 20,
  },
  userCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.xl, gap: 14 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: { flex: 1 },
  userName: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.body, color: colors.text },
  userEmail: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textMuted, marginTop: 1 },
  sectionTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginTop: 28,
    marginBottom: 14,
  },
  settingsList: { paddingHorizontal: spacing.lg, gap: 8 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    gap: 12,
  },
  settingTitle: { flex: 1, fontFamily: fonts.body, fontSize: fontSize.body, color: colors.text },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  settingValue: { fontFamily: fonts.body, fontSize: fontSize.small, color: colors.textMuted },
  authSection: { paddingHorizontal: spacing.lg, marginTop: 32 },
  signInBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.xl,
    paddingVertical: 16,
    alignItems: 'center',
  },
  signInText: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.body, color: colors.bg },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.redSoft,
    borderRadius: radius.xl,
    paddingVertical: 16,
    gap: 8,
  },
  signOutText: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.body, color: colors.red },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 24,
    width: '100%',
  },
  modalTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.xl,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryBtnText: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.body, color: colors.bg },
  cancelBtn: { alignItems: 'center', paddingVertical: 12 },
  cancelText: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.textMuted },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  sheetContainer: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
    paddingBottom: spacing.md,
  },
  sheetBody: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 20,
    color: colors.text,
  },
  doneBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  doneBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  sheetDescription: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPillText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  optionList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    gap: 12,
  },
  optionCardSelected: {
    backgroundColor: colors.cardHover,
    borderColor: colors.accent,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  optionTitleSelected: {
    color: colors.accent,
  },
  optionSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  actionStack: {
    marginTop: spacing.lg,
    gap: 10,
  },
  sheetActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    gap: 12,
  },
  fallbackBox: {
    marginTop: spacing.md,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  fallbackText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    lineHeight: 18,
  },
});
