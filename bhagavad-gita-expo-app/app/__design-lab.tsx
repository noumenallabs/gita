import React, { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Redirect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, spacing } from '../src/theme/colors';
import { fonts, fontSize, letterSpacing, lineHeight } from '../src/theme/typography';
import { isDesignLabEnabled } from '../src/design-lab/designLabConfig';
import { getWcagBadge } from '../src/design-lab/contrast';
import {
  ACTIVE_TYPE_SCALE,
  DESIGN_LAB_PALETTES,
  DesignLabThemeKey,
} from '../src/design-lab/themes';
import {
  SAMPLE_CHAPTER,
  SAMPLE_SHLOKA,
  SPRING_PRESETS,
  SpringPreset,
  TYPOGRAPHY_STRESS_SPECIMENS,
} from '../src/design-lab/mockData';
import { ResponsiveProvider } from '../src/context/ResponsiveContext';
import { ShlokaCard } from '../src/components/ShlokaCard';
import { ChapterCard } from '../src/components/ChapterCard';
import { TranslationTabs } from '../src/components/TranslationTabs';
import { ActionButton } from '../src/components/ActionButton';
import { StreakBar } from '../src/components/StreakBar';

const THEME_KEYS: DesignLabThemeKey[] = ['dark', 'sepia', 'light'];

const LAB_TABS = [
  { key: 'sanskrit', label: 'Sanskrit' },
  { key: 'iast', label: 'IAST' },
  { key: 'english', label: 'English' },
];

const MONO_FONT = Platform.select({
  web: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

const DEVANAGARI_FONT = Platform.select({
  web: `'NotoSerifDevanagari', ${fonts.sanskrit}`,
  default: 'NotoSerifDevanagari',
});

export default function DesignLabScreen() {
  if (!isDesignLabEnabled()) {
    return <Redirect href="/" />;
  }

  return (
    <ResponsiveProvider>
      <DesignLabCanvas />
    </ResponsiveProvider>
  );
}

function DesignLabCanvas() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTabletOrWide = width >= 640;
  const reducedMotion = useReducedMotion();

  const [activeThemeKey, setActiveThemeKey] = useState<DesignLabThemeKey>('dark');
  const [activeSection, setActiveSection] = useState<'surface' | 'typography' | 'motion'>(
    'surface'
  );
  const [activePreset, setActivePreset] = useState<SpringPreset>(SPRING_PRESETS[0]);
  const [activeTabKey, setActiveTabKey] = useState<string>('sanskrit');
  const [favoriteDemo, setFavoriteDemo] = useState<boolean>(true);
  const [bookmarkDemo, setBookmarkDemo] = useState<boolean>(true);
  const [chapterSelected, setChapterSelected] = useState<number | null>(null);
  const [springReplayCount, setSpringReplayCount] = useState<number>(0);

  const scrollRef = useRef<ScrollView>(null);
  const sectionOffsets = useRef<Record<'surface' | 'typography' | 'motion', number>>({
    surface: 0,
    typography: 0,
    motion: 0,
  });

  const palette = DESIGN_LAB_PALETTES[activeThemeKey];

  // Reanimated spring sandbox shared values (start in settled resting state for visual determinism)
  const cardTranslateY = useSharedValue(0);
  const cardScale = useSharedValue(1);
  const cardOpacity = useSharedValue(1);

  const springCardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }, { scale: cardScale.value }],
  }));

  const handleReplaySpring = () => {
    setSpringReplayCount(c => c + 1);
    if (reducedMotion) {
      cardTranslateY.set(0);
      cardScale.set(1);
      cardOpacity.set(1);
      return;
    }

    const springConfig = {
      stiffness: activePreset.stiffness,
      damping: activePreset.damping,
      mass: activePreset.mass,
      velocity: activePreset.velocity,
    };

    cardOpacity.set(
      withSequence(withTiming(0.25, { duration: 40 }), withTiming(1, { duration: 180 }))
    );
    cardTranslateY.set(24);
    cardScale.set(0.94);
    cardTranslateY.set(withSpring(0, springConfig));
    cardScale.set(withSpring(1, springConfig));
  };

  const scrollToSection = (key: 'surface' | 'typography' | 'motion') => {
    setActiveSection(key);
    const y = sectionOffsets.current[key] ?? 0;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: !reducedMotion });
  };

  const horizontalPadding = isDesktop ? spacing.xxxl : spacing.lg;

  const computedSwatches = useMemo(
    () =>
      THEME_KEYS.map(key => {
        const themePalette = DESIGN_LAB_PALETTES[key];
        return {
          palette: themePalette,
          items: themePalette.swatches.map(swatch => ({
            ...swatch,
            contrast: getWcagBadge(swatch.hex, swatch.pairWith),
          })),
        };
      }),
    []
  );

  return (
    <SafeAreaView
      testID="design-lab-root"
      style={[styles.safeArea, { backgroundColor: palette.bg }]}
      edges={['top', 'bottom']}
    >
      {/* Header Bar */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: palette.bg,
            borderBottomColor: palette.border,
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <View style={[styles.headerInner, !isTabletOrWide && styles.headerInnerMobile]}>
          <View style={styles.brandGroup}>
            <Text style={[styles.brandTitle, { color: palette.text }]}>Gita Design Lab</Text>
            <View
              style={[
                styles.devBadge,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.devBadgeText, { color: palette.accent }]}>DEV ONLY</Text>
            </View>
          </View>

          {isDesktop && (
            <View style={styles.navLinks}>
              {(
                [
                  { key: 'surface', label: 'Surface & Color' },
                  { key: 'typography', label: 'Typography' },
                  { key: 'motion', label: 'Motion & States' },
                ] as const
              ).map(item => {
                const isActive = activeSection === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => scrollToSection(item.key)}
                    style={[
                      styles.navLinkBtn,
                      isActive && { borderBottomColor: palette.accent, borderBottomWidth: 2 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.navLinkText,
                        { color: isActive ? palette.accent : palette.textSoft },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Theme Switcher"
            style={[
              styles.themeSwitcher,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            {THEME_KEYS.map(key => {
              const isSelected = activeThemeKey === key;
              const label = DESIGN_LAB_PALETTES[key].title;
              return (
                <Pressable
                  key={key}
                  testID={`theme-switch-${key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  aria-checked={isSelected}
                  onPress={() => setActiveThemeKey(key)}
                  style={[
                    styles.themeSwitchBtn,
                    isSelected && { backgroundColor: palette.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.themeSwitchText,
                      { color: isSelected ? palette.accentText : palette.textSoft },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Main Scrollable Content */}
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.mainContent,
          { paddingHorizontal: horizontalPadding },
        ]}
      >
        {/* SECTION 01: SURFACE & COLOR TOKENS */}
        <View
          testID="section-surface-color"
          onLayout={e => {
            sectionOffsets.current.surface = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <View style={[styles.sectionHeader, { borderBottomColor: palette.border }]}>
            <View>
              <Text style={[styles.sectionEyebrow, { color: palette.accent }]}>
                01 / SURFACE &amp; COLOR TOKENS
              </Text>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Theme Surface &amp; Contrast Matrix
              </Text>
            </View>
            <Text style={[styles.sectionMeta, { color: palette.textSoft }]}>
              WCAG 2.1 AA / AAA Verified
            </Text>
          </View>

          <View style={[styles.gridRow, !isDesktop && styles.gridColumn]}>
            {computedSwatches.map(({ palette: themeCol, items }) => {
              const isCurrentTheme = themeCol.key === activeThemeKey;
              return (
                <View
                  key={themeCol.key}
                  testID={`theme-column-${themeCol.key}`}
                  style={[
                    styles.panelCard,
                    isDesktop && styles.flexOne,
                    {
                      backgroundColor: palette.surface,
                      borderColor: isCurrentTheme ? palette.accent : palette.border,
                    },
                  ]}
                >
                  <View style={[styles.panelHeader, { borderBottomColor: palette.border }]}>
                    <Text style={[styles.panelTitle, { color: palette.text }]}>
                      {themeCol.title}
                    </Text>
                    <View
                      style={[
                        styles.pillBadge,
                        {
                          backgroundColor: palette.bg,
                          borderColor: isCurrentTheme ? palette.accent : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillBadgeText,
                          { color: isCurrentTheme ? palette.accent : palette.textSoft },
                        ]}
                      >
                        {isCurrentTheme ? 'ACTIVE' : themeCol.badge}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.swatchList}>
                    {items.map(item => (
                      <View
                        key={item.tokenName}
                        style={[
                          styles.swatchRow,
                          { backgroundColor: palette.bg, borderColor: palette.border },
                        ]}
                      >
                        <View style={styles.swatchLeft}>
                          <View
                            style={[
                              styles.swatchChip,
                              {
                                backgroundColor: item.hex,
                                borderColor: palette.border,
                              },
                            ]}
                          />
                          <View style={styles.swatchTextWrap}>
                            <Text style={[styles.swatchLabel, { color: palette.text }]}>
                              {item.label}
                            </Text>
                            <Text style={[styles.swatchHex, { color: palette.textSoft }]}>
                              {item.hex.toUpperCase()} · {item.pairLabel}
                            </Text>
                          </View>
                        </View>
                        <View
                          style={[
                            styles.contrastBadge,
                            {
                              backgroundColor: palette.surface,
                              borderColor: palette.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.contrastBadgeText,
                              {
                                color:
                                  item.contrast.level === 'AAA'
                                    ? palette.accent
                                    : item.contrast.level === 'FAIL'
                                      ? colors.red
                                      : palette.textSoft,
                              },
                            ]}
                          >
                            {item.contrast.badgeText}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* SECTION 02: DEVANAGARI & IAST TYPOGRAPHY SPECIMENS */}
        <View
          testID="section-typography"
          onLayout={e => {
            sectionOffsets.current.typography = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <View style={[styles.sectionHeader, { borderBottomColor: palette.border }]}>
            <View>
              <Text style={[styles.sectionEyebrow, { color: palette.accent }]}>
                02 / DEVANAGARI &amp; IAST TYPOGRAPHY SPECIMENS
              </Text>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Script Pairing &amp; Editorial Scale
              </Text>
            </View>
            <Text style={[styles.sectionMeta, { color: palette.textSoft }]}>
              BG 2.47 · SĀṄKHYA YOGA
            </Text>
          </View>

          {/* Primary Script Pairing */}
          <View style={[styles.gridRow, !isDesktop && styles.gridColumn]}>
            <View
              style={[
                styles.specimenCard,
                isDesktop && styles.flexOne,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.specimenHeader}>
                <Text style={[styles.monoLabel, { color: palette.accent }]}>
                  NOTO SERIF DEVANAGARI
                </Text>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  {fontSize.sanskrit}px / {Math.round(fontSize.sanskrit * lineHeight.sanskrit)}px (
                  {lineHeight.sanskrit.toFixed(1)})
                </Text>
              </View>

              <Text style={[styles.sanskritSpecimen, { color: palette.text }]}>
                {TYPOGRAPHY_STRESS_SPECIMENS.primaryDevanagari}
              </Text>

              <View style={[styles.specimenFooter, { borderTopColor: palette.border }]}>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  TOKEN: fontSize.sanskrit
                </Text>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  TRACKING: +{letterSpacing.wide}px
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.specimenCard,
                isDesktop && styles.flexOne,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.specimenHeader}>
                <Text style={[styles.monoLabel, { color: palette.accent }]}>
                  CORMORANT GARAMOND
                </Text>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  {fontSize.verse}px / {Math.round(fontSize.verse * lineHeight.relaxed)}px (
                  {lineHeight.relaxed.toFixed(1)})
                </Text>
              </View>

              <View style={styles.iastStack}>
                <Text style={[styles.iastSpecimen, { color: palette.textSoft }]}>
                  {TYPOGRAPHY_STRESS_SPECIMENS.primaryIast}
                </Text>
                <View style={[styles.hairlineDivider, { backgroundColor: palette.border }]} />
                <Text style={[styles.englishSpecimen, { color: palette.text }]}>
                  {TYPOGRAPHY_STRESS_SPECIMENS.primaryEnglish}
                </Text>
              </View>

              <View style={[styles.specimenFooter, { borderTopColor: palette.border }]}>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  TOKEN: fontSize.verse
                </Text>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  FONT: {fonts.bodyItalic}
                </Text>
              </View>
            </View>
          </View>

          {/* Stress Specimens: Stacked Conjuncts, Long Verse & Line-Height Comparison */}
          <View style={[styles.gridRow, !isDesktop && styles.gridColumn]}>
            <View
              style={[
                styles.panelCard,
                isDesktop && styles.flexOne,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.monoLabel, { color: palette.accent }]}>
                STACKED CONJUNCTS &amp; IAST DIACRITICS
              </Text>
              <Text style={[styles.conjunctSample, { color: palette.text }]}>
                {TYPOGRAPHY_STRESS_SPECIMENS.stackedConjuncts}
              </Text>
              <Text style={[styles.diacriticSample, { color: palette.textSoft }]}>
                {TYPOGRAPHY_STRESS_SPECIMENS.diacriticAlphabet}
              </Text>
              <View style={[styles.hairlineDivider, { backgroundColor: palette.border }]} />
              <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                {TYPOGRAPHY_STRESS_SPECIMENS.longVerseRef}
              </Text>
              <Text style={[styles.longVerseSample, { color: palette.text }]}>
                {TYPOGRAPHY_STRESS_SPECIMENS.longVerseDevanagari}
              </Text>
            </View>

            <View
              style={[
                styles.panelCard,
                isDesktop && styles.flexOne,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.monoLabel, { color: palette.accent }]}>
                DEVANAGARI LINE-HEIGHT COMPARISON
              </Text>
              {(
                [
                  {
                    label: 'lineHeight.sanskrit (2.2 · Recommended)',
                    multiplier: lineHeight.sanskrit,
                    recommended: true,
                  },
                  {
                    label: 'lineHeight.sanskritTight (2.0 · Compact)',
                    multiplier: lineHeight.sanskritTight,
                    recommended: false,
                  },
                  {
                    label: 'lineHeight.normal (1.5 · Risk of clipping)',
                    multiplier: lineHeight.normal,
                    recommended: false,
                  },
                ] as const
              ).map(entry => (
                <View
                  key={entry.label}
                  style={[
                    styles.lineHeightCard,
                    {
                      backgroundColor: palette.bg,
                      borderColor: entry.recommended ? palette.accent : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.monoLabel,
                      { color: entry.recommended ? palette.accent : palette.textSoft },
                    ]}
                  >
                    {entry.label}
                  </Text>
                  <Text
                    style={{
                      fontFamily: DEVANAGARI_FONT,
                      fontSize: fontSize.sanskrit - 2,
                      lineHeight: Math.round((fontSize.sanskrit - 2) * entry.multiplier),
                      color: palette.text,
                      marginTop: spacing.xs,
                    }}
                  >
                    कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।{'\n'}मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Editorial Type Scale Rungs */}
          <View
            style={[
              styles.scaleContainer,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            {ACTIVE_TYPE_SCALE.map((rung, idx) => (
              <View
                key={rung.token}
                style={[
                  styles.scaleRow,
                  idx > 0 && { borderTopWidth: 1, borderTopColor: palette.border },
                  !isTabletOrWide && styles.scaleRowMobile,
                ]}
              >
                <View style={styles.scaleLeft}>
                  <Text style={[styles.scaleTokenName, { color: palette.accent }]}>
                    {rung.token}
                  </Text>
                  <Text
                    style={{
                      fontFamily: rung.fontFamily,
                      fontSize: rung.size,
                      lineHeight: Math.round(rung.size * rung.lineHeightMultiplier),
                      letterSpacing: rung.tracking,
                      color: palette.text,
                      flexShrink: 1,
                    }}
                  >
                    {rung.sample}
                  </Text>
                </View>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  {rung.size}px / {Math.round(rung.size * rung.lineHeightMultiplier)}px ·{' '}
                  {rung.tracking >= 0 ? `+${rung.tracking}` : rung.tracking}px
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* SECTION 03: SPRING MOTION & COMPONENT STATE MATRIX */}
        <View
          testID="section-motion-states"
          onLayout={e => {
            sectionOffsets.current.motion = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <View style={[styles.sectionHeader, { borderBottomColor: palette.border }]}>
            <View>
              <Text style={[styles.sectionEyebrow, { color: palette.accent }]}>
                03 / SPRING MOTION &amp; COMPONENT STATE MATRIX
              </Text>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Interactive Physics &amp; UI States
              </Text>
            </View>
            <Text style={[styles.sectionMeta, { color: palette.textSoft }]}>
              REANIMATED 4 · EXPO SDK 54
            </Text>
          </View>

          <View style={[styles.gridRow, !isDesktop && styles.gridColumn]}>
            {/* Left: Spring Motion Sandbox */}
            <View
              testID="spring-motion-sandbox"
              style={[
                styles.panelCard,
                isDesktop && styles.springColumn,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.springHeader}>
                <View>
                  <Text style={[styles.panelTitle, { color: palette.text }]}>
                    Spring Motion Sandbox
                  </Text>
                  <Text style={[styles.monoLabel, { color: palette.textSoft, marginTop: 2 }]}>
                    {activePreset.description}
                  </Text>
                </View>
                <Pressable
                  testID="replay-spring-btn"
                  onPress={handleReplaySpring}
                  style={[styles.replayBtn, { backgroundColor: palette.accent }]}
                >
                  <MaterialCommunityIcons name="replay" size={16} color={palette.accentText} />
                  <Text style={[styles.replayBtnText, { color: palette.accentText }]}>
                    Replay Spring
                  </Text>
                </Pressable>
              </View>

              {/* Preset Selector */}
              <View style={styles.presetRow}>
                {SPRING_PRESETS.map(preset => {
                  const isSelected = preset.key === activePreset.key;
                  return (
                    <Pressable
                      key={preset.key}
                      onPress={() => setActivePreset(preset)}
                      style={[
                        styles.presetChip,
                        {
                          backgroundColor: isSelected ? palette.accent : palette.bg,
                          borderColor: isSelected ? palette.accent : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          { color: isSelected ? palette.accentText : palette.textSoft },
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Animated Verse Preview Stage */}
              <View
                style={[
                  styles.springStage,
                  { backgroundColor: palette.bg, borderColor: palette.border },
                ]}
              >
                <Animated.View
                  style={[
                    styles.springPreviewCard,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                    springCardStyle,
                  ]}
                >
                  <View style={styles.springCardTop}>
                    <Text style={[styles.monoLabel, { color: palette.accent }]}>
                      BG 2.47 {springReplayCount > 0 ? `· REPLAY #${springReplayCount}` : ''}
                    </Text>
                    <MaterialCommunityIcons name="bookmark" size={18} color={palette.accent} />
                  </View>
                  <Text style={[styles.springPreviewSanskrit, { color: palette.text }]}>
                    कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
                  </Text>
                  <Text style={[styles.springPreviewEnglish, { color: palette.textSoft }]}>
                    You have a right to perform your prescribed duties.
                  </Text>
                </Animated.View>
              </View>

              {/* Physics Parameters Grid */}
              <View style={[styles.physicsGrid, { borderTopColor: palette.border }]}>
                {(
                  [
                    ['stiffness', String(activePreset.stiffness)],
                    ['damping', String(activePreset.damping)],
                    ['mass', activePreset.mass.toFixed(1)],
                    ['velocity', String(activePreset.velocity)],
                  ] as const
                ).map(([param, val]) => (
                  <View
                    key={param}
                    style={[
                      styles.physicsCell,
                      { backgroundColor: palette.bg, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.monoLabel, { color: palette.textSoft }]}>{param}</Text>
                    <Text style={[styles.monoLabel, { color: palette.accent }]}>{val}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Right: Component State Matrix */}
            <View
              testID="component-state-matrix"
              style={[
                styles.panelCard,
                isDesktop && styles.matrixColumn,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={[styles.panelHeader, { borderBottomColor: palette.border }]}>
                <Text style={[styles.panelTitle, { color: palette.text }]}>
                  Component State Matrix
                </Text>
                <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                  5 CORE PRIMITIVES
                </Text>
              </View>

              {/* 1. TranslationTabs */}
              <View style={styles.matrixBlock}>
                <Text style={[styles.monoLabel, { color: palette.accent }]}>TranslationTabs</Text>
                <View
                  style={[
                    styles.componentStage,
                    { backgroundColor: palette.bg, borderColor: palette.border },
                  ]}
                >
                  <TranslationTabs
                    tabs={LAB_TABS}
                    activeKey={activeTabKey}
                    onChange={setActiveTabKey}
                  />
                  <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                    ACTIVE TAB: {activeTabKey.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* 2. ActionButton */}
              <View style={[styles.matrixBlock, { borderTopColor: palette.border, borderTopWidth: 1, paddingTop: spacing.lg }]}>
                <Text style={[styles.monoLabel, { color: palette.accent }]}>ActionButton</Text>
                <View
                  style={[
                    styles.actionButtonRow,
                    { backgroundColor: palette.bg, borderColor: palette.border },
                  ]}
                >
                  <View style={styles.actionButtonCell}>
                    <ActionButton icon="heart-outline" active={false} />
                    <Text style={[styles.monoLabel, { color: palette.textSoft }]}>DEFAULT</Text>
                  </View>
                  <View style={styles.actionButtonCell}>
                    <ActionButton
                      icon={favoriteDemo ? 'heart' : 'heart-outline'}
                      active={favoriteDemo}
                      activeColor={colors.red}
                      onPress={() => setFavoriteDemo(v => !v)}
                    />
                    <Text style={[styles.monoLabel, { color: palette.accent }]}>
                      {favoriteDemo ? 'FAVORITED' : 'UNFAVORITED'}
                    </Text>
                  </View>
                  <View style={styles.actionButtonCell}>
                    <ActionButton
                      icon={bookmarkDemo ? 'bookmark' : 'bookmark-outline'}
                      active={bookmarkDemo}
                      activeColor={colors.accent}
                      onPress={() => setBookmarkDemo(v => !v)}
                    />
                    <Text style={[styles.monoLabel, { color: palette.accent }]}>
                      {bookmarkDemo ? 'BOOKMARKED' : 'IDLE'}
                    </Text>
                  </View>
                  <View style={styles.actionButtonCell}>
                    <ActionButton icon="share-variant-outline" active={false} />
                    <Text style={[styles.monoLabel, { color: palette.textSoft }]}>SHARE</Text>
                  </View>
                </View>
              </View>

              {/* 3. StreakBar */}
              <View style={[styles.matrixBlock, { borderTopColor: palette.border, borderTopWidth: 1, paddingTop: spacing.lg }]}>
                <View style={styles.specimenHeader}>
                  <Text style={[styles.monoLabel, { color: palette.accent }]}>StreakBar</Text>
                  <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                    7-DAY STREAK ACTIVE
                  </Text>
                </View>
                <View
                  style={[
                    styles.componentStageFlush,
                    { backgroundColor: palette.bg, borderColor: palette.border },
                  ]}
                >
                  <StreakBar streak={7} message="Sāṅkhya Yoga · 7 days of contemplation" />
                </View>
              </View>

              {/* 4. ShlokaCard */}
              <View style={[styles.matrixBlock, { borderTopColor: palette.border, borderTopWidth: 1, paddingTop: spacing.lg }]}>
                <View style={styles.specimenHeader}>
                  <Text style={[styles.monoLabel, { color: palette.accent }]}>ShlokaCard</Text>
                  <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                    {favoriteDemo ? 'STATE: FAVORITED' : 'STATE: DEFAULT'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.embeddedCardWrap,
                    { backgroundColor: palette.bg, borderColor: palette.border },
                  ]}
                >
                  <View
                    style={
                      Platform.OS === 'web'
                        ? ({ zoom: isDesktop ? 0.45 : 0.82 } as Record<string, number>)
                        : undefined
                    }
                  >
                    <ShlokaCard
                      shloka={SAMPLE_SHLOKA}
                      isFavorite={favoriteDemo}
                      onToggleFavorite={() => setFavoriteDemo(v => !v)}
                      showChapterInfo={true}
                    />
                  </View>
                </View>
              </View>

              {/* 5. ChapterCard */}
              <View style={[styles.matrixBlock, { borderTopColor: palette.border, borderTopWidth: 1, paddingTop: spacing.lg }]}>
                <View style={styles.specimenHeader}>
                  <Text style={[styles.monoLabel, { color: palette.accent }]}>ChapterCard</Text>
                  <Text style={[styles.monoLabel, { color: palette.textSoft }]}>
                    {chapterSelected ? `SELECTED: CH. ${chapterSelected}` : 'HAS SAMPLE VERSES'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.embeddedCardWrap,
                    { backgroundColor: palette.bg, borderColor: palette.border },
                  ]}
                >
                  <View
                    style={
                      Platform.OS === 'web'
                        ? ({ zoom: isDesktop ? 0.45 : 0.82 } as Record<string, number>)
                        : undefined
                    }
                  >
                    <ChapterCard
                      chapter={SAMPLE_CHAPTER}
                      hasShlokas={true}
                      onPress={id => setChapterSelected(id)}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    paddingVertical: spacing.md,
  },
  headerInner: {
    width: '100%',
    maxWidth: 1216,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerInnerMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brandTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    letterSpacing: letterSpacing.tight,
  },
  devBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  devBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.micro,
    letterSpacing: letterSpacing.wide,
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxl,
  },
  navLinkBtn: {
    paddingBottom: spacing.xs,
  },
  navLinkText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.small,
    letterSpacing: letterSpacing.wide,
  },
  themeSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  themeSwitchBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  themeSwitchText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.small,
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  mainContent: {
    width: '100%',
    maxWidth: 1216,
    alignSelf: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.xxxl,
  },
  section: {
    gap: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: spacing.sm,
    borderBottomWidth: 1,
    paddingBottom: spacing.md,
  },
  sectionEyebrow: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.small,
    letterSpacing: letterSpacing.wide,
  },
  sectionTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.title,
    marginTop: spacing.xs,
  },
  sectionMeta: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.caption,
    letterSpacing: letterSpacing.wide,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'stretch',
  },
  gridColumn: {
    flexDirection: 'column',
  },
  flexOne: {
    flex: 1,
  },
  springColumn: {
    flex: 5,
  },
  matrixColumn: {
    flex: 7,
  },
  panelCard: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    paddingBottom: spacing.sm,
  },
  panelTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading - 2,
  },
  pillBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  pillBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.micro,
    letterSpacing: letterSpacing.wide,
  },
  swatchList: {
    gap: spacing.sm,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  swatchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  swatchChip: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  swatchTextWrap: {
    flex: 1,
  },
  swatchLabel: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.small,
    fontWeight: '500',
  },
  swatchHex: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.micro,
    marginTop: 2,
  },
  contrastBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  contrastBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.micro,
    fontWeight: '600',
  },
  specimenCard: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  specimenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  specimenFooter: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  monoLabel: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.caption,
    letterSpacing: letterSpacing.wide,
  },
  sanskritSpecimen: {
    fontFamily: DEVANAGARI_FONT,
    fontSize: fontSize.sanskrit,
    lineHeight: Math.round(fontSize.sanskrit * lineHeight.sanskrit),
    letterSpacing: letterSpacing.wide,
  },
  iastStack: {
    gap: spacing.md,
  },
  iastSpecimen: {
    fontFamily: fonts.bodyItalic,
    fontSize: fontSize.verse,
    lineHeight: Math.round(fontSize.verse * lineHeight.relaxed),
    letterSpacing: letterSpacing.wide,
  },
  englishSpecimen: {
    fontFamily: fonts.body,
    fontSize: fontSize.verse,
    lineHeight: Math.round(fontSize.verse * lineHeight.relaxed),
  },
  hairlineDivider: {
    height: 1,
    width: '100%',
  },
  conjunctSample: {
    fontFamily: DEVANAGARI_FONT,
    fontSize: fontSize.sanskrit,
    lineHeight: Math.round(fontSize.sanskrit * lineHeight.sanskrit),
  },
  diacriticSample: {
    fontFamily: fonts.bodyItalic,
    fontSize: fontSize.bodyLarge,
    lineHeight: Math.round(fontSize.bodyLarge * lineHeight.relaxed),
  },
  longVerseSample: {
    fontFamily: DEVANAGARI_FONT,
    fontSize: fontSize.sanskrit - 1,
    lineHeight: Math.round((fontSize.sanskrit - 1) * lineHeight.sanskrit),
  },
  lineHeightCard: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  scaleContainer: {
    borderWidth: 1,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  scaleRow: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  scaleRowMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  scaleLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.lg,
    flex: 1,
    flexWrap: 'wrap',
  },
  scaleTokenName: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.caption,
    minWidth: 120,
  },
  springHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  replayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  replayBtnText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.small,
    fontWeight: '600',
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetChip: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  presetChipText: {
    fontFamily: MONO_FONT,
    fontSize: fontSize.caption,
  },
  springStage: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    minHeight: 180,
    justifyContent: 'center',
  },
  springPreviewCard: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  springCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  springPreviewSanskrit: {
    fontFamily: DEVANAGARI_FONT,
    fontSize: fontSize.sanskrit - 1,
    lineHeight: Math.round((fontSize.sanskrit - 1) * lineHeight.sanskritTight),
  },
  springPreviewEnglish: {
    fontFamily: fonts.body,
    fontSize: fontSize.bodyLarge,
    lineHeight: Math.round(fontSize.bodyLarge * lineHeight.normal),
  },
  physicsGrid: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  physicsCell: {
    width: '48%',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matrixBlock: {
    gap: spacing.sm,
  },
  componentStage: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  componentStageFlush: {
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingTop: spacing.lg,
  },
  actionButtonRow: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: spacing.md,
  },
  actionButtonCell: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  embeddedCardWrap: {
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    overflow: 'hidden',
  },
});
