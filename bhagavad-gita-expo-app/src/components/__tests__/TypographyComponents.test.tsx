import React from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ChapterPill } from '../ChapterPill';
import { TranslationTabs } from '../TranslationTabs';
import { fonts, tabularNums } from '../../theme/typography';

describe('ChapterPill typography', () => {
  it('renders numeric chapter label and verse count with UI sans-serif and tabular-nums', () => {
    const { getByText } = render(
      <ChapterPill number={2} name="Sankhya Yoga" verseCount={72} />
    );

    const chapterLabel = getByText('CH.2');
    const verseCount = getByText('72 verses');

    const labelStyle = StyleSheet.flatten(chapterLabel.props.style);
    const countStyle = StyleSheet.flatten(verseCount.props.style);

    expect(labelStyle.fontFamily).toBe(fonts.uiSemiBold);
    expect(labelStyle.fontVariant).toEqual(tabularNums);
    expect(countStyle.fontFamily).toBe(fonts.ui);
    expect(countStyle.fontVariant).toEqual(tabularNums);
  });
});

describe('TranslationTabs typography', () => {
  it('renders tab labels in Inter UI sans-serif and switches active weight', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <TranslationTabs
        tabs={[
          { key: 'meaning', label: 'Meaning' },
          { key: 'wordByWord', label: 'Word by Word' },
        ]}
        activeKey="meaning"
        onChange={onChange}
      />
    );

    const activeTab = getByText('Meaning');
    const inactiveTab = getByText('Word by Word');

    expect(StyleSheet.flatten(activeTab.props.style).fontFamily).toBe(fonts.uiSemiBold);
    expect(StyleSheet.flatten(inactiveTab.props.style).fontFamily).toBe(fonts.ui);

    fireEvent.press(inactiveTab);
    expect(onChange).toHaveBeenCalledWith('wordByWord');
  });
});
