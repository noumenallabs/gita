import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, radius, spacing } from '../src/theme/colors';
import { fonts, fontSize, letterSpacing, lineHeight as lh } from '../src/theme/typography';

export default function OnboardingScreen({ onComplete }: { onComplete?: () => void }) {
  const handleComplete = async () => {
    await AsyncStorage.setItem('onboarding_complete', 'true');
    onComplete?.();
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.omWrap}>
            <Text style={styles.om}>ॐ</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.textBlock}>
            <Text style={styles.title}>Bhagavad Gita</Text>
            <Text style={styles.subtitle}>Complete Collection · 701 Verses</Text>
            <Text style={styles.tagline}>
              Experience the timeless wisdom of Krishna&apos;s teachings with Sanskrit text, translations, and commentary from 22 renowned scholars.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(600).duration(400)}>
            <Pressable style={styles.btn} onPress={handleComplete}>
              <Text style={styles.btnText}>Begin Reading</Text>
              <MaterialCommunityIcons name="arrow-right" size={18} color={colors.white} />
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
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
  content: {
    flex: 1,
    paddingHorizontal: spacing.xxxl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  omWrap: {
    marginBottom: spacing.xxxl,
  },
  om: {
    fontSize: fontSize.display,
    color: colors.accent,
  },
  textBlock: {
    alignItems: 'center',
    marginBottom: spacing.hero,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.title,
    color: colors.text,
    letterSpacing: letterSpacing.wider,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.accent,
    marginBottom: spacing.lg,
  },
  tagline: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    color: colors.textSoft,
    textAlign: 'center',
    lineHeight: fontSize.body * lh.relaxed,
    paddingHorizontal: spacing.lg,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.xxxl,
    paddingVertical: spacing.lg,
  },
  btnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.white,
  },
});
