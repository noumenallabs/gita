import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { chapters as localChapters, shlokas as localShlokas } from '../data/gita-data';
import { OfflineDataUnavailableError } from '../hooks/useGitaData';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
  }),
  useLocalSearchParams: () => ({ id: '18-66' }),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock('../hooks/useGitaData', () => {
  const actual = jest.requireActual('../hooks/useGitaData');
  return {
    ...actual,
    useChapters: jest.fn(),
    useDailyVerse: jest.fn(),
    useVerse: jest.fn(),
  };
});

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    isFavorite: () => false,
    toggleFavorite: jest.fn(),
  }),
}));

import * as gitaHooks from '../hooks/useGitaData';
import HomeScreen from '../../app/(tabs)/index';
import ChaptersScreen from '../../app/(tabs)/chapters';
import VerseDetailScreen from '../../app/verse/[id]';

const mockedHooks = gitaHooks as jest.Mocked<typeof gitaHooks>;

describe('Core screens retryable error states and offline banner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('HomeScreen shows offline banner and all 18 chapters, and routes chapter 18 tap to /verse/18-1', () => {
    const refetchChapters = jest.fn();
    const refetchDaily = jest.fn();

    mockedHooks.useChapters.mockReturnValue({
      data: localChapters,
      isLoading: false,
      error: null,
      refetch: refetchChapters,
      isRefetching: false,
      isOfflineFallback: true,
    } as any);

    mockedHooks.useDailyVerse.mockReturnValue({
      data: { date: '2026-06-15', verse: localShlokas[1] },
      isLoading: false,
      error: null,
      refetch: refetchDaily,
      isRefetching: false,
      isOfflineFallback: true,
    } as any);

    const { getByTestId, getByText } = render(<HomeScreen />);

    expect(getByTestId('offline-banner')).toBeTruthy();
    expect(getByText('18 chapters')).toBeTruthy();

    fireEvent.press(getByTestId('offline-banner-retry-button'));
    expect(refetchDaily).toHaveBeenCalledTimes(1);
    expect(refetchChapters).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText('CH.18'));
    expect(mockPush).toHaveBeenCalledWith('/verse/18-1');
  });

  it('HomeScreen renders retryable error states wired to refetch() on failure', () => {
    const refetchChapters = jest.fn();
    const refetchDaily = jest.fn();

    mockedHooks.useChapters.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Chapters failed'),
      refetch: refetchChapters,
      isRefetching: false,
      isOfflineFallback: false,
    } as any);

    mockedHooks.useDailyVerse.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Daily verse failed'),
      refetch: refetchDaily,
      isRefetching: false,
      isOfflineFallback: false,
    } as any);

    const { getByTestId, getAllByTestId } = render(<HomeScreen />);

    expect(getByTestId('home-verse-error')).toBeTruthy();
    expect(getByTestId('home-chapters-error')).toBeTruthy();

    const retryButtons = getAllByTestId('error-state-retry-button');
    fireEvent.press(retryButtons[0]);
    fireEvent.press(retryButtons[1]);

    expect(refetchDaily).toHaveBeenCalledTimes(1);
    expect(refetchChapters).toHaveBeenCalledTimes(1);
  });

  it('ChaptersScreen shows themed retryable error state on failure and calls refetch()', () => {
    const refetchChapters = jest.fn();
    mockedHooks.useChapters.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed'),
      refetch: refetchChapters,
      isRefetching: false,
      isOfflineFallback: false,
    } as any);

    const { getByTestId } = render(<ChaptersScreen />);
    expect(getByTestId('chapters-error')).toBeTruthy();

    fireEvent.press(getByTestId('error-state-retry-button'));
    expect(refetchChapters).toHaveBeenCalledTimes(1);
  });

  it('VerseDetailScreen shows themed retryable error card wired to refetch() when verse is missing offline', () => {
    const refetchVerse = jest.fn();
    mockedHooks.useVerse.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new OfflineDataUnavailableError('OFFLINE_VERSE_UNAVAILABLE', 18, 66),
      refetch: refetchVerse,
      isRefetching: false,
      isOfflineFallback: false,
    } as any);

    const { getByTestId, getByText } = render(<VerseDetailScreen />);

    expect(getByTestId('verse-detail-error')).toBeTruthy();
    expect(getByText(/Verse 18\.66 isn't in the offline bundle yet/)).toBeTruthy();

    fireEvent.press(getByTestId('error-state-retry-button'));
    expect(refetchVerse).toHaveBeenCalledTimes(1);
  });
});
