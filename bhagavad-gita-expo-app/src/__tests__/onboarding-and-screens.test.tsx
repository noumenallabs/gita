import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Shloka } from '../types';

jest.mock('../global.css', () => ({}));

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();
let mockParams: { id: string } = { id: '2-47' };

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: mockBack }),
  useLocalSearchParams: () => mockParams,
  Stack: Object.assign(
    ({ children }: { children?: React.ReactNode }) => children ?? null,
    { Screen: () => null }
  ),
}));

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
  Ionicons: 'Ionicons',
}));

jest.mock('expo-font', () => ({
  useFonts: () => [true, null],
}));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => (
      <View testID="safe-area-provider">{children}</View>
    ),
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) => (
      <View {...props}>{children}</View>
    ),
    useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
  };
});

const mockUseDailyVerse = jest.fn();
const mockUseChapters = jest.fn();
const mockUseVerse = jest.fn();

jest.mock('../hooks/useGitaData', () => ({
  useDailyVerse: () => mockUseDailyVerse(),
  useChapters: () => mockUseChapters(),
  useVerse: (...args: unknown[]) => mockUseVerse(...args),
}));

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    isFavorite: () => false,
    toggleFavorite: jest.fn(),
  }),
}));

import OnboardingScreen from '../../app/onboarding';
import RootLayout from '../../app/_layout';
import HomeScreen from '../../app/(tabs)/index';
import ChaptersScreen from '../../app/(tabs)/chapters';
import VerseDetailScreen from '../../app/verse/[id]';

const sampleVerse247: Shloka = {
  id: '2.47',
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
  transliteration: 'karmaṇy-evādhikāras te mā phaleṣhu kadāchana',
  translations: {
    english: 'You have a right to perform your prescribed duty, never to its fruits.',
    wordByWord: 'karmaṇi—in prescribed duties',
    commentary: 'Default commentary',
  },
  commentaries: [
    {
      authorKey: 'rams',
      author: 'Swami Ramsukhdas',
      displayName: 'Ramsukhdas',
      translations: {
        hindi: 'तेरा कर्म करने में ही अधिकार है, फल में कभी नहीं।',
      },
    },
    {
      authorKey: 'siva',
      author: 'Swami Sivananda',
      displayName: 'Sivananda',
      translations: {
        englishCommentary: 'Act with equanimity, free from selfish attachment to outcomes.',
      },
    },
    {
      authorKey: 'prabhu',
      author: 'A.C. Bhaktivedanta Swami Prabhupada',
      displayName: 'Prabhupada',
      translations: {
        english: 'You have a right to perform your prescribed duty, but you are not entitled to the fruits of action.',
      },
    },
  ],
};

const sampleVerseNoCommentary: Shloka = {
  id: '2.48',
  chapter: 2,
  verse: 48,
  sanskrit: 'योगस्थः कुरु कर्माणि',
  transliteration: 'yoga-sthaḥ kuru karmāṇi',
  translations: {
    english: 'Perform your duty equipoised, O Arjuna.',
    wordByWord: 'yoga-sthaḥ—equipoised',
    commentary: '',
  },
  commentaries: [],
};

describe('Safe onboarding', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls onComplete even when AsyncStorage.setItem rejects', async () => {
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('Storage quota exceeded'));
    const onComplete = jest.fn();

    const { getByText } = render(<OnboardingScreen onComplete={onComplete} />);
    fireEvent.press(getByText('Begin Reading'));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
    expect(console.error).toHaveBeenCalled();
  });

  it('wraps Onboarding inside SafeAreaProvider in RootLayout', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const { getByTestId, findByText } = render(<RootLayout />);

    expect(await findByText('Begin Reading')).toBeTruthy();
    expect(getByTestId('safe-area-provider')).toBeTruthy();
  });
});

describe('Dimension-reserved dark skeletons during loading', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders skeletons instead of plain loading text on HomeScreen', () => {
    mockUseDailyVerse.mockReturnValue({ data: undefined, isLoading: true });
    mockUseChapters.mockReturnValue({ data: undefined, isLoading: true });

    const { getByTestId, queryByText } = render(<HomeScreen />);
    expect(getByTestId('home-verse-skeleton')).toBeTruthy();
    expect(getByTestId('home-chapters-skeleton')).toBeTruthy();
    expect(queryByText('Loading...')).toBeNull();
    expect(queryByText('Loading chapters...')).toBeNull();
  });

  it('renders chapter row skeletons instead of plain loading text on ChaptersScreen', () => {
    mockUseChapters.mockReturnValue({ data: undefined, isLoading: true });

    const { getByTestId, queryByText } = render(<ChaptersScreen />);
    expect(getByTestId('chapters-skeleton')).toBeTruthy();
    expect(queryByText('Loading chapters...')).toBeNull();
  });

  it('renders verse detail skeleton instead of plain loading text on VerseDetailScreen', () => {
    mockParams = { id: '2-47' };
    mockUseVerse.mockReturnValue({ data: undefined, isLoading: true });

    const { getByTestId, queryByText } = render(<VerseDetailScreen />);
    expect(getByTestId('verse-detail-skeleton')).toBeTruthy();
    expect(queryByText('Loading verse...')).toBeNull();
  });
});

describe('VerseDetailScreen scholar chip selector and tab reset', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = { id: '2-47' };
  });

  it('defaults to the first scholar with English commentary, switches chips, and updates language badge', () => {
    mockUseVerse.mockReturnValue({ data: sampleVerse247, isLoading: false });

    const { getByText, getByTestId, queryByText } = render(<VerseDetailScreen />);

    // Open Commentary tab
    fireEvent.press(getByText('Commentary'));

    // Defaults to Sivananda (first scholar with English commentary, even though Ramsukhdas is index 0)
    expect(getByTestId('scholar-chip-bar')).toBeTruthy();
    expect(getByTestId('active-scholar-name').props.children).toBe('Swami Sivananda');
    expect(getByTestId('commentary-language-badge')).toBeTruthy();
    expect(getByText('English')).toBeTruthy();
    expect(
      getByText('Act with equanimity, free from selfish attachment to outcomes.')
    ).toBeTruthy();
    // Should not dump other scholars' commentary simultaneously
    expect(
      queryByText('तेरा कर्म करने में ही अधिकार है, फल में कभी नहीं।')
    ).toBeNull();

    // Switch to Hindi-only scholar Ramsukhdas
    fireEvent.press(getByTestId('scholar-chip-rams'));
    expect(getByTestId('active-scholar-name').props.children).toBe('Swami Ramsukhdas');
    expect(getByText('Hindi')).toBeTruthy();
    expect(
      getByText('तेरा कर्म करने में ही अधिकार है, फल में कभी नहीं।')
    ).toBeTruthy();
  });

  it('resets activeTab to meaning and hides Commentary tab when navigating to a verse without commentaries', () => {
    mockUseVerse.mockReturnValue({ data: sampleVerse247, isLoading: false });

    const { getByText, queryByText, rerender } = render(<VerseDetailScreen />);

    // Navigate to Commentary tab on verse 2-47
    fireEvent.press(getByText('Commentary'));
    expect(getByText('Swami Sivananda')).toBeTruthy();

    // Navigate to verse 2-48 which has zero commentaries
    mockParams = { id: '2-48' };
    mockUseVerse.mockReturnValue({ data: sampleVerseNoCommentary, isLoading: false });
    rerender(<VerseDetailScreen />);

    // Commentary tab should be hidden and Meaning tab content should be displayed
    expect(queryByText('Commentary')).toBeNull();
    expect(getByText('Perform your duty equipoised, O Arjuna.')).toBeTruthy();
  });
});
