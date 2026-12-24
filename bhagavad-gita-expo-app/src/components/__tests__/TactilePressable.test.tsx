import React from 'react';
import { Platform, Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { TactilePressable } from '../TactilePressable';
import { colors } from '../../theme/colors';

describe('TactilePressable', () => {
  const originalPlatformOS = Platform.OS;

  afterEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, 'OS', {
      value: originalPlatformOS,
      configurable: true,
    });
  });

  it('renders children and triggers onPress with light haptic on native', () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
    const onPress = jest.fn();

    const { getByText } = render(
      <TactilePressable onPress={onPress} hoverColor={colors.cardHover}>
        <Text>Begin Reading</Text>
      </TactilePressable>
    );

    fireEvent.press(getByText('Begin Reading'));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it('does not call expo-haptics on web', () => {
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    const onPress = jest.fn();

    const { getByText } = render(
      <TactilePressable onPress={onPress}>
        <Text>Read full verse</Text>
      </TactilePressable>
    );

    fireEvent.press(getByText('Read full verse'));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });

  it('does not trigger onPress or haptics when disabled', () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
    const onPress = jest.fn();

    const { getByText } = render(
      <TactilePressable onPress={onPress} disabled>
        <Text>Disabled Action</Text>
      </TactilePressable>
    );

    fireEvent.press(getByText('Disabled Action'));

    expect(onPress).not.toHaveBeenCalled();
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});
