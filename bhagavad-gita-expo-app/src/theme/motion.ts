import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Easing, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

/**
 * Material 3 Expressive spatial spring tokens for layout and scale motion.
 */
export const spatialSpring = {
  fast: {
    damping: 20,
    stiffness: 380,
    mass: 0.8,
  } satisfies WithSpringConfig,
  default: {
    damping: 22,
    stiffness: 280,
    mass: 0.9,
  } satisfies WithSpringConfig,
  slow: {
    damping: 24,
    stiffness: 180,
    mass: 1,
  } satisfies WithSpringConfig,
} as const;

/**
 * Material 3 Expressive effects timing tokens for opacity and color transitions.
 */
export const effectsTiming = {
  fast: {
    duration: 120,
    easing: Easing.out(Easing.cubic),
  } satisfies WithTimingConfig,
  default: {
    duration: 200,
    easing: Easing.out(Easing.cubic),
  } satisfies WithTimingConfig,
  slow: {
    duration: 300,
    easing: Easing.out(Easing.cubic),
  } satisfies WithTimingConfig,
} as const;

/**
 * Calibrated press scale targets for tactile controls.
 */
export const pressScale = {
  subtle: 0.985,
  default: 0.97,
  compact: 0.92,
} as const;

export const MAX_STAGGER_ITEMS = 6;
export const STAGGER_STEP_MS = 50;
export const MAX_STAGGER_DELAY_MS = 300;

/**
 * Computes a capped entrance stagger delay in milliseconds.
 * Caps progression at 6 items and 300ms maximum total delay so long lists
 * (such as Chapters and Favorites) enter promptly without trailing lag.
 */
export function staggerDelay(
  index: number,
  stepMs: number = STAGGER_STEP_MS,
  baseDelayMs: number = 0
): number {
  const safeIndex = Math.max(0, Math.min(index, MAX_STAGGER_ITEMS));
  const safeBase = Math.max(0, baseDelayMs);
  const safeStep = Math.max(0, stepMs);
  return Math.min(MAX_STAGGER_DELAY_MS, safeBase + safeIndex * safeStep);
}

export type HapticKind = 'light' | 'selection' | 'none';

/**
 * Safely triggers native haptic feedback while remaining a no-op on web
 * and gracefully ignoring unsupported devices.
 */
export async function triggerHaptic(kind: HapticKind = 'light'): Promise<void> {
  if (kind === 'none' || Platform.OS === 'web') {
    return;
  }

  try {
    if (kind === 'selection') {
      await Haptics.selectionAsync();
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Ignore haptic errors on unsupported devices or simulators
  }
}
