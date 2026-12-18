import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import VerseDetailScreen from '../../app/verse/[id]';
import { useVerse } from '../hooks/useGitaData';
import { useFavorites } from '../hooks/useFavorites';
import { copyVerse, shareVerse } from '../utils/shareVerse';
import type { Shloka } from '../types';

const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  push: jest.fn(),
};

jest.mock('expo-router', () => ({
  useLocalSearchParams: jest.fn(() => ({ id: '2-47' })),
  useRouter: jest.fn(() => mockRouter),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('../hooks/useGitaData', () => ({
  useVerse: jest.fn(),
}));

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: jest.fn(),
}));

jest.mock('../utils/shareVerse', () => ({
  copyVerse: jest.fn(),
  shareVerse: jest.fn(),
}));

const sampleVerse: Shloka = {
  id: '2.47',
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
  transliteration: 'karmaṇy-evādhikāras te mā phaleṣhu kadāchana',
  translations: {
    english:
      'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
    wordByWord: 'karmaṇi—in prescribed duties',
    commentary: 'Commentary text',
  },
};

describe('VerseDetailScreen', () => {
  const mockIsFavorite = jest.fn(() => false);
  const mockToggleFavorite = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    (useVerse as jest.Mock).mockReturnValue({
      data: sampleVerse,
      isLoading: false,
    });
    (useFavorites as jest.Mock).mockReturnValue({
      isFavorite: mockIsFavorite,
      toggleFavorite: mockToggleFavorite,
    });
    (copyVerse as jest.Mock).mockResolvedValue(true);
    (shareVerse as jest.Mock).mockResolvedValue('shared');
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders Favorite, Copy, and a single Share button in header (no duplicate bottom share button)', () => {
    const { getAllByRole } = render(<VerseDetailScreen />);

    const shareButtons = getAllByRole('button', { name: 'Share verse' });
    const copyButtons = getAllByRole('button', { name: 'Copy verse' });
    const favButtons = getAllByRole('button', { name: 'Favorite verse' });

    expect(shareButtons).toHaveLength(1);
    expect(copyButtons).toHaveLength(1);
    expect(favButtons).toHaveLength(1);
  });

  it('copies verse and shows auto-dismissing toast on Copy press', async () => {
    const { getByRole, getByText, queryByText } = render(<VerseDetailScreen />);

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Copy verse' }));
      await Promise.resolve();
    });

    expect(copyVerse).toHaveBeenCalledWith(sampleVerse);
    expect(getByText('Verse 2.47 copied')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(2500);
    });

    expect(queryByText('Verse 2.47 copied')).toBeNull();
  });

  it('resets toast timeout cleanly on rapid repeat Copy taps', async () => {
    const { getByRole, getByText, queryByText } = render(<VerseDetailScreen />);
    const copyBtn = getByRole('button', { name: 'Copy verse' });

    await act(async () => {
      fireEvent.press(copyBtn);
      await Promise.resolve();
    });
    expect(getByText('Verse 2.47 copied')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(1500);
    });

    await act(async () => {
      fireEvent.press(copyBtn);
      await Promise.resolve();
    });
    expect(copyVerse).toHaveBeenCalledTimes(2);

    act(() => {
      jest.advanceTimersByTime(1500);
    });
    expect(getByText('Verse 2.47 copied')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(queryByText('Verse 2.47 copied')).toBeNull();
  });

  it('invokes shareVerse and shows copy toast on web clipboard fallback', async () => {
    (shareVerse as jest.Mock).mockResolvedValue('copied');
    const { getByRole, getByText } = render(<VerseDetailScreen />);

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Share verse' }));
      await Promise.resolve();
    });

    expect(shareVerse).toHaveBeenCalledWith(sampleVerse);
    expect(getByText('Verse 2.47 copied')).toBeTruthy();
  });

  it('does not show toast when native share is dismissed or shared', async () => {
    (shareVerse as jest.Mock).mockResolvedValue('dismissed');
    const { getByRole, queryByText } = render(<VerseDetailScreen />);

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Share verse' }));
      await Promise.resolve();
    });

    expect(shareVerse).toHaveBeenCalledWith(sampleVerse);
    expect(queryByText('Verse 2.47 copied')).toBeNull();
  });

  it('disables header action buttons when verseData is unavailable', () => {
    (useVerse as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    const { getByRole } = render(<VerseDetailScreen />);

    expect(getByRole('button', { name: 'Favorite verse' }).props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(getByRole('button', { name: 'Copy verse' }).props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(getByRole('button', { name: 'Share verse' }).props.accessibilityState).toEqual({
      disabled: true,
    });
  });
});
