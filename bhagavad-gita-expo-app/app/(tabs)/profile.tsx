import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Modal, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme/colors';
import { fonts, fontSize } from '../../src/theme/typography';
import { cardStyle } from '../../src/theme/cardStyles';
import { SacredBackground } from '../../src/components/SacredBackground';
import { useAppContext } from '../../src/context/AppContext';
import { TranslationView, UserPreferences } from '../../src/types';

type TextSizeOption = {
  value: UserPreferences['fontSize'];
  label: string;
};

type DefaultTabOption = {
  value: TranslationView;
  label: string;
};

const TEXT_SIZE_OPTIONS: TextSizeOption[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const DEFAULT_TAB_OPTIONS: DefaultTabOption[] = [
  { value: 'english', label: 'Meaning' },
  { value: 'wordByWord', label: 'Word by Word' },
  { value: 'commentary', label: 'Commentary' },
];

const CRIMSON_MUTED = '#b85450';
const CRIMSON_MUTED_SOFT = 'rgba(184, 84, 80, 0.14)';

export default function ProfileScreen() {
  const { state, actions } = useAppContext();
  const [showResetModal, setShowResetModal] = useState(false);

  const favoritesCount = state.favorites.size;
  const favoritesLabel =
    favoritesCount === 1
      ? '1 favorite verse stored locally'
      : `${favoritesCount} favorite verses stored locally`;

  const { showSanskrit, fontSize: selectedFontSize, defaultTranslationView } =
    state.userPreferences;

  const handleToggleSanskrit = () => {
    actions.updateUserPreferences({ showSanskrit: !showSanskrit });
  };

  const handleSelectTextSize = (size: UserPreferences['fontSize']) => {
    if (size !== selectedFontSize) {
      actions.updateUserPreferences({ fontSize: size });
    }
  };

  const handleSelectDefaultTab = (view: TranslationView) => {
    if (view !== defaultTranslationView) {
      actions.updateUserPreferences({ defaultTranslationView: view });
    }
  };

  const handleCloseResetModal = () => {
    setShowResetModal(false);
  };

  const handleConfirmReset = async () => {
    await actions.resetReadingData();
    setShowResetModal(false);
  };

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

          {/* Local Storage Status Card */}
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View style={[cardStyle(), styles.statusCard]}>
              <View style={styles.statusIconBadge}>
                <MaterialCommunityIcons
                  name="book-open-page-variant-outline"
                  size={24}
                  color={colors.accent}
                />
              </View>
              <View style={styles.statusTextWrap}>
                <Text style={styles.statusTitle}>Saved on This Device</Text>
                <Text style={styles.statusSubtitle} testID="favorites-status-count">
                  {favoritesLabel}
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Reading Preferences */}
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.section}>
            <Text style={styles.sectionTitle}>Reading Preferences</Text>

            {/* Show Sanskrit Toggle */}
            <View style={[cardStyle(), styles.prefRowCard]}>
              <View style={styles.prefTextWrap}>
                <Text style={styles.prefTitle}>Show Sanskrit</Text>
                <Text style={styles.prefSubtitle}>
                  Display Devanagari script above transliteration
                </Text>
              </View>
              <Pressable
                testID="show-sanskrit-toggle"
                accessibilityRole="switch"
                accessibilityLabel="Show Sanskrit"
                accessibilityState={{ checked: showSanskrit }}
                hitSlop={8}
                onPress={handleToggleSanskrit}
                style={[styles.toggleTrack, showSanskrit ? styles.toggleTrackOn : styles.toggleTrackOff]}
              >
                <View
                  style={[
                    styles.toggleThumb,
                    showSanskrit ? styles.toggleThumbOn : styles.toggleThumbOff,
                  ]}
                />
              </Pressable>
            </View>

            {/* Text Size Segmented Control */}
            <View style={[cardStyle(), styles.prefGroupCard]}>
              <Text style={styles.prefTitle}>Text Size</Text>
              <View
                style={styles.segmentedControl}
                accessibilityRole="radiogroup"
                accessibilityLabel="Text Size"
              >
                {TEXT_SIZE_OPTIONS.map((option) => {
                  const isSelected = selectedFontSize === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      testID={`text-size-${option.value}`}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected: isSelected, checked: isSelected }}
                      onPress={() => handleSelectTextSize(option.value)}
                      style={[styles.segmentBtn, isSelected && styles.segmentBtnActive]}
                    >
                      <Text
                        style={[styles.segmentText, isSelected && styles.segmentTextActive]}
                        numberOfLines={1}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Default Verse Tab Segmented Control */}
            <View style={[cardStyle(), styles.prefGroupCard]}>
              <Text style={styles.prefTitle}>Default Verse Tab</Text>
              <View
                style={styles.segmentedControl}
                accessibilityRole="radiogroup"
                accessibilityLabel="Default Verse Tab"
              >
                {DEFAULT_TAB_OPTIONS.map((option) => {
                  const isSelected = defaultTranslationView === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      testID={`default-tab-${option.value}`}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected: isSelected, checked: isSelected }}
                      onPress={() => handleSelectDefaultTab(option.value)}
                      style={[styles.segmentBtn, isSelected && styles.segmentBtnActive]}
                    >
                      <Text
                        style={[styles.segmentTabText, isSelected && styles.segmentTextActive]}
                        numberOfLines={1}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </Animated.View>

          {/* Storage Section */}
          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.section}>
            <Text style={styles.sectionTitle}>Storage</Text>
            <Pressable
              testID="reset-reading-data-btn"
              accessibilityRole="button"
              accessibilityLabel="Reset Reading Data"
              onPress={() => setShowResetModal(true)}
              style={({ pressed }) => [
                cardStyle(),
                styles.storageCard,
                pressed && styles.storageCardPressed,
              ]}
            >
              <View style={styles.trashIconBadge}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={20}
                  color={CRIMSON_MUTED}
                />
              </View>
              <View style={styles.prefTextWrap}>
                <Text style={styles.prefTitle}>Reset Reading Data</Text>
                <Text style={styles.prefSubtitle}>Clear saved favorites and preferences</Text>
              </View>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      {/* Reset Confirmation Modal */}
      <Modal
        visible={showResetModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseResetModal}
      >
        <View style={styles.modalOverlay} accessibilityViewIsModal>
          <Pressable
            testID="reset-modal-backdrop"
            accessibilityLabel="Close reset confirmation"
            style={StyleSheet.absoluteFill}
            onPress={handleCloseResetModal}
          />
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reset Reading Data?</Text>
            <Text style={styles.modalSubtitle}>
              This will clear all saved favorites and restore default reading preferences on this
              device.
            </Text>
            <Pressable
              testID="confirm-reset-btn"
              accessibilityRole="button"
              style={styles.destructiveBtn}
              onPress={handleConfirmReset}
            >
              <Text style={styles.destructiveBtnText}>Reset Data</Text>
            </Pressable>
            <Pressable
              testID="cancel-reset-btn"
              accessibilityRole="button"
              style={styles.cancelBtn}
              onPress={handleCloseResetModal}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: 100,
    gap: spacing.xxl,
  },
  screenTitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.heading,
    color: colors.text,
    letterSpacing: 0.3,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xl,
    gap: 16,
    borderRadius: radius['2xl'],
  },
  statusIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTextWrap: {
    flex: 1,
  },
  statusTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.bodyLarge,
    color: colors.text,
  },
  statusSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small + 1,
    color: colors.textSoft,
    marginTop: 2,
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
    letterSpacing: 0.3,
  },
  prefRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    gap: spacing.lg,
    borderRadius: radius['2xl'],
  },
  prefGroupCard: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius['2xl'],
  },
  prefTextWrap: {
    flex: 1,
  },
  prefTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  prefSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
    marginTop: 2,
  },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: radius.full,
    padding: 2,
    justifyContent: 'center',
  },
  toggleTrackOn: {
    backgroundColor: colors.accent,
  },
  toggleTrackOff: {
    backgroundColor: colors.border,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.bg,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  toggleThumbOff: {
    alignSelf: 'flex-start',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.lg + 2,
    padding: 4,
    gap: 6,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small + 1,
    color: colors.textSoft,
  },
  segmentTabText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textSoft,
  },
  segmentTextActive: {
    fontFamily: fonts.bodySemiBold,
    color: colors.bg,
  },
  storageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: 14,
    borderRadius: radius['2xl'],
  },
  storageCardPressed: {
    opacity: 0.85,
  },
  trashIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: CRIMSON_MUTED_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 360,
  },
  modalTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * 1.45,
    marginBottom: 24,
  },
  destructiveBtn: {
    backgroundColor: CRIMSON_MUTED,
    borderRadius: radius.xl,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  destructiveBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
  },
});
