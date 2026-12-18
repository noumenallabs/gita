import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StreakBar } from '../StreakBar';
import { ContinueReadingCard } from '../ContinueReadingCard';
import { ChapterPill } from '../ChapterPill';

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

describe('Reading progress UI components', () => {
  describe('StreakBar', () => {
    it('renders active streak count and encouragement message', () => {
      const { getByText } = render(<StreakBar streak={5} />);
      expect(getByText('5-day streak')).toBeTruthy();
      expect(getByText('Keep it up!')).toBeTruthy();
      expect(getByText('5')).toBeTruthy();
    });

    it('renders zero-day start-reading state cleanly', () => {
      const { getByText } = render(<StreakBar streak={0} />);
      expect(getByText('0-day streak')).toBeTruthy();
      expect(getByText('Start reading today')).toBeTruthy();
    });
  });

  describe('ContinueReadingCard', () => {
    it('renders saved chapter, verse, completion percentage, and handles one-tap resume', () => {
      const onPress = jest.fn();
      const { getByText } = render(
        <ContinueReadingCard
          chapter={2}
          verse={47}
          chapterName="The Yoga of Knowledge"
          versesRead={31}
          totalVerses={72}
          progressPercent={43}
          onPress={onPress}
        />
      );

      expect(getByText('CONTINUE READING')).toBeTruthy();
      expect(getByText('2.47')).toBeTruthy();
      expect(getByText('Chapter 2 · The Yoga of Knowledge')).toBeTruthy();
      expect(getByText('31 of 72 verses')).toBeTruthy();
      expect(getByText('43%')).toBeTruthy();
      expect(getByText('Resume verse')).toBeTruthy();

      fireEvent.press(getByText('Resume verse'));
      expect(onPress).toHaveBeenCalledTimes(1);
    });
  });

  describe('ChapterPill', () => {
    it('shows read count when started and total verse count when unstarted', () => {
      const { getByText, rerender } = render(
        <ChapterPill
          number={2}
          name="The Yoga of Knowledge"
          verseCount={72}
          versesRead={31}
          progressPercent={43}
        />
      );

      expect(getByText('CH.2')).toBeTruthy();
      expect(getByText('31 / 72 verses')).toBeTruthy();

      rerender(
        <ChapterPill
          number={3}
          name="The Yoga of Action"
          verseCount={43}
          versesRead={0}
          progressPercent={0}
        />
      );
      expect(getByText('43 verses')).toBeTruthy();
    });
  });
});
