import React, { useContext } from 'react';
import { View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import {
  useAccessibility,
  useResponsive,
  ThemeMode,
  ThemeModeValue,
} from '../context/ResponsiveContext';
import { AppContext } from '../context/AppContext';
import {
  FontSizePreference,
  FontSizePreferenceValue,
  getAccessibilityProps,
  announceAction,
} from '../utils/accessibility';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize } from '../theme/typography';

export interface AccessibilitySettingsProps {
  onClose?: () => void;
}

const THEME_OPTIONS: Array<{ value: ThemeModeValue; label: string }> = [
  { value: ThemeMode.LIGHT, label: 'Light' },
  { value: ThemeMode.DARK, label: 'Dark' },
  { value: ThemeMode.SYSTEM, label: 'System' },
];

const FONT_SIZE_OPTIONS: Array<{
  value: FontSizePreferenceValue;
  prefValue: 'small' | 'medium' | 'large';
  label: string;
  previewSize: number;
}> = [
  { value: FontSizePreference.SMALL, prefValue: 'small', label: 'Small', previewSize: 12.5 },
  { value: FontSizePreference.MEDIUM, prefValue: 'medium', label: 'Medium', previewSize: 13.5 },
  { value: FontSizePreference.LARGE, prefValue: 'large', label: 'Large', previewSize: 14.5 },
];

export const AccessibilitySettings: React.FC<AccessibilitySettingsProps> = ({ onClose }) => {
  const { state, actions } = useResponsive();
  const appContext = useContext(AppContext);
  const {
    fontSizePreference,
    reduceMotion,
    isHighContrast,
    setFontSizePreference,
    setReduceMotion,
    setHighContrast,
  } = useAccessibility();

  const handleThemeChange = (mode: ThemeModeValue) => {
    actions.setThemeMode(mode);
    appContext?.actions.updateUserPreferences({ theme: mode });
    announceAction(`Theme changed to ${mode}`);
  };

  const handleFontSizeChange = (
    size: FontSizePreferenceValue,
    prefValue: 'small' | 'medium' | 'large'
  ) => {
    setFontSizePreference(size);
    appContext?.actions.updateUserPreferences({ fontSize: prefValue });
    announceAction(`Font size changed to ${size}`);
  };

  const handleHighContrastToggle = (enabled: boolean) => {
    setHighContrast(enabled);
    appContext?.actions.updateUserPreferences({ highContrast: enabled });
    announceAction(enabled ? 'High contrast enabled' : 'High contrast disabled');
  };

  const handleReduceMotionToggle = (enabled: boolean) => {
    setReduceMotion(enabled);
    announceAction(enabled ? 'Reduce motion enabled' : 'Reduce motion disabled');
  };

  return (
    <View style={styles.container} testID="accessibility-settings">
      <View style={styles.dragHandle} />

      <View style={styles.header}>
        <Text style={styles.title}>Appearance</Text>
        {onClose ? (
          <Pressable
            onPress={onClose}
            style={styles.doneButton}
            testID="appearance-done-btn"
            {...getAccessibilityProps('Done', 'Close appearance settings', 'button')}
          >
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Theme</Text>
        <View style={styles.segmentedControl} accessibilityRole="radiogroup" accessibilityLabel="Theme">
          {THEME_OPTIONS.map((option) => {
            const isSelected = state.themeMode === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => handleThemeChange(option.value)}
                style={[styles.segmentBtn, isSelected && styles.segmentBtnSelected]}
                testID={`theme-option-${option.value}`}
                {...getAccessibilityProps(
                  `${option.label} theme`,
                  `Switch to ${option.label} theme`,
                  'button',
                  { selected: isSelected }
                )}
              >
                <Text style={[styles.segmentText, isSelected && styles.segmentTextSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Font Size</Text>
        <View style={styles.fontSizeRow} accessibilityRole="radiogroup" accessibilityLabel="Font Size">
          {FONT_SIZE_OPTIONS.map((option) => {
            const isSelected = fontSizePreference === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => handleFontSizeChange(option.value, option.prefValue)}
                style={[styles.fontSizeBtn, isSelected && styles.fontSizeBtnSelected]}
                testID={`font-size-option-${option.value}`}
                {...getAccessibilityProps(
                  `${option.label} font size`,
                  `Change font size to ${option.label}`,
                  'button',
                  { selected: isSelected }
                )}
              >
                <Text
                  style={[
                    styles.fontSizeText,
                    { fontSize: option.previewSize },
                    isSelected && styles.fontSizeTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.togglesGroup}>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>High Contrast</Text>
          <Switch
            value={isHighContrast}
            onValueChange={handleHighContrastToggle}
            trackColor={{ false: colors.cardHover, true: colors.accent }}
            thumbColor={isHighContrast ? colors.bg : colors.textMuted}
            testID="high-contrast-switch"
            {...getAccessibilityProps(
              'High Contrast',
              isHighContrast ? 'Disable high contrast' : 'Enable high contrast',
              'switch',
              { selected: isHighContrast }
            )}
          />
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Reduce Motion</Text>
          <Switch
            value={reduceMotion}
            onValueChange={handleReduceMotionToggle}
            trackColor={{ false: colors.cardHover, true: colors.accent }}
            thumbColor={reduceMotion ? colors.bg : colors.textMuted}
            testID="reduce-motion-switch"
            {...getAccessibilityProps(
              'Reduce Motion',
              reduceMotion ? 'Enable animations' : 'Reduce animations',
              'switch',
              { selected: reduceMotion }
            )}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 20,
    color: colors.text,
  },
  doneButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  doneText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.accent,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnSelected: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13.5,
    color: colors.textMuted,
  },
  segmentTextSelected: {
    color: colors.bg,
  },
  fontSizeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fontSizeBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.xl,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeBtnSelected: {
    backgroundColor: colors.cardHover,
    borderColor: colors.accent,
  },
  fontSizeText: {
    fontFamily: fonts.body,
    color: colors.textMuted,
  },
  fontSizeTextSelected: {
    fontFamily: fonts.bodySemiBold,
    color: colors.accent,
  },
  togglesGroup: {
    gap: 12,
    paddingTop: spacing.xs,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.xl,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  toggleLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.text,
  },
});
