import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  effectsTiming,
  MAX_STAGGER_DELAY_MS,
  MAX_STAGGER_ITEMS,
  pressScale,
  spatialSpring,
  staggerDelay,
  triggerHaptic,
} from '../motion';

describe('motion tokens', () => {
  const originalPlatformOS = Platform.OS;

  afterEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, 'OS', {
      value: originalPlatformOS,
      configurable: true,
    });
  });

  it('exports Material 3 Expressive spatial spring and effects timing tokens', () => {
    expect(spatialSpring.fast.stiffness).toBeGreaterThan(spatialSpring.default.stiffness);
    expect(spatialSpring.default.stiffness).toBeGreaterThan(spatialSpring.slow.stiffness);
    expect(effectsTiming.fast.duration).toBeLessThan(effectsTiming.default.duration);
    expect(effectsTiming.default.duration).toBeLessThan(effectsTiming.slow.duration);
    expect(pressScale.compact).toBeLessThan(pressScale.default);
    expect(pressScale.default).toBeLessThan(pressScale.subtle);
  });

  it('caps staggerDelay at 6 items and 300ms maximum total delay', () => {
    expect(MAX_STAGGER_ITEMS).toBe(6);
    expect(MAX_STAGGER_DELAY_MS).toBe(300);

    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(1)).toBe(50);
    expect(staggerDelay(5)).toBe(250);
    expect(staggerDelay(6)).toBe(300);
    expect(staggerDelay(17)).toBe(300);
    expect(staggerDelay(40)).toBe(300);
    expect(staggerDelay(-3)).toBe(0);
    expect(staggerDelay(10, 60, 100)).toBe(300);
  });

  it('triggers light and selection haptics on native platforms', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });

    await triggerHaptic('light');
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);

    await triggerHaptic('selection');
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);

    await triggerHaptic('none');
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });

  it('skips expo-haptics completely on web', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });

    await triggerHaptic('light');
    await triggerHaptic('selection');

    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('swallows haptic errors gracefully on unsupported devices', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(new Error('Unsupported'));

    await expect(triggerHaptic('light')).resolves.toBeUndefined();
  });
});
