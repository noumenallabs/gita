import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';
import { ActionButton } from '../ActionButton';

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

describe('ActionButton', () => {
  let withSpringSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    withSpringSpy = jest.spyOn(Reanimated, 'withSpring');
  });

  afterEach(() => {
    withSpringSpy.mockRestore();
  });

  it('triggers onPress and spring animations when interactive', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <ActionButton
        testID="action-btn"
        icon="share-variant"
        accessibilityLabel="Share verse"
        onPress={onPress}
      />
    );

    const btn = getByTestId('action-btn');
    fireEvent(btn, 'pressIn');
    fireEvent(btn, 'pressOut');
    fireEvent.press(btn);

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(withSpringSpy).toHaveBeenCalledTimes(2);
    expect(btn.props.accessibilityState).toEqual({
      disabled: false,
      selected: false,
    });
  });

  it('skips spring animations and disables Pressable when onPress is missing', () => {
    const { getByTestId } = render(<ActionButton testID="action-btn" icon="share-variant" />);

    const btn = getByTestId('action-btn');
    fireEvent(btn, 'pressIn');
    fireEvent(btn, 'pressOut');
    fireEvent.press(btn);

    expect(withSpringSpy).not.toHaveBeenCalled();
    expect(btn.props.accessibilityState).toEqual({
      disabled: true,
      selected: false,
    });
  });

  it('skips spring animations and ignores presses when disabled is true', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <ActionButton testID="action-btn" icon="share-variant" disabled onPress={onPress} />
    );

    const btn = getByTestId('action-btn');
    fireEvent(btn, 'pressIn');
    fireEvent(btn, 'pressOut');
    fireEvent.press(btn);

    expect(onPress).not.toHaveBeenCalled();
    expect(withSpringSpy).not.toHaveBeenCalled();
    expect(btn.props.accessibilityState).toEqual({
      disabled: true,
      selected: false,
    });
  });
});
