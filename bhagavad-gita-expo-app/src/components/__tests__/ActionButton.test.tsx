import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';
import { ActionButton } from '../ActionButton';

describe('ActionButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls onPress and animates press when onPress is provided', () => {
    const withSpringSpy = jest.spyOn(Reanimated, 'withSpring');
    const onPress = jest.fn();
    const { getByRole } = render(
      <ActionButton icon="share-variant" accessibilityLabel="Share verse" onPress={onPress} />
    );

    const button = getByRole('button', { name: 'Share verse' });
    expect(button.props.accessibilityState).toEqual({ disabled: false });

    fireEvent(button, 'pressIn');
    fireEvent(button, 'pressOut');
    fireEvent.press(button);

    expect(withSpringSpy).toHaveBeenCalledTimes(2);
    expect(onPress).toHaveBeenCalledTimes(1);
    withSpringSpy.mockRestore();
  });

  it('disables Pressable and skips press animation when onPress is undefined', () => {
    const withSpringSpy = jest.spyOn(Reanimated, 'withSpring');
    const { getByRole } = render(
      <ActionButton icon="share-variant" accessibilityLabel="Share verse" />
    );

    const button = getByRole('button', { name: 'Share verse' });
    expect(button.props.accessibilityState).toEqual({ disabled: true });

    fireEvent(button, 'pressIn');
    fireEvent(button, 'pressOut');
    fireEvent.press(button);

    expect(withSpringSpy).not.toHaveBeenCalled();
    withSpringSpy.mockRestore();
  });
});
