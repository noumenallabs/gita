import React from 'react';
import { Platform } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { TranslationTabs } from '../TranslationTabs';

const TABS = [
  { key: 'meaning', label: 'Meaning' },
  { key: 'wordByWord', label: 'Word by Word' },
  { key: 'commentary', label: 'Commentary' },
];

describe('TranslationTabs', () => {
  const originalPlatformOS = Platform.OS;

  afterEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, 'OS', {
      value: originalPlatformOS,
      configurable: true,
    });
  });

  it('triggers selection haptic and calls onChange when switching tabs on native', () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
    const onChange = jest.fn();

    const { getByText } = render(
      <TranslationTabs tabs={TABS} activeKey="meaning" onChange={onChange} />
    );

    fireEvent.press(getByText('Word by Word'));

    expect(onChange).toHaveBeenCalledWith('wordByWord');
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });

  it('does not trigger selection haptic when tapping the already-active tab', () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
    const onChange = jest.fn();

    const { getByText } = render(
      <TranslationTabs tabs={TABS} activeKey="meaning" onChange={onChange} />
    );

    fireEvent.press(getByText('Meaning'));

    expect(onChange).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('renders the sliding active indicator once tab layouts are measured', () => {
    const onChange = jest.fn();
    const { getByText, queryByTestId } = render(
      <TranslationTabs tabs={TABS} activeKey="meaning" onChange={onChange} />
    );

    expect(queryByTestId('translation-tabs-indicator')).toBeNull();

    const meaningSlot = getByText('Meaning').parent?.parent?.parent;
    expect(meaningSlot).toBeTruthy();

    fireEvent(meaningSlot!, 'layout', {
      nativeEvent: { layout: { x: 4, y: 4, width: 88, height: 32 } },
    });

    expect(queryByTestId('translation-tabs-indicator')).not.toBeNull();
  });

  it('skips selection haptics on web', () => {
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    const onChange = jest.fn();

    const { getByText } = render(
      <TranslationTabs tabs={TABS} activeKey="meaning" onChange={onChange} />
    );

    fireEvent.press(getByText('Commentary'));

    expect(onChange).toHaveBeenCalledWith('commentary');
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });
});
