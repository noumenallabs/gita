import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import HomeScreen from '../../app/(tabs)/index';
import { useChapters, useDailyVerse } from '../hooks/useGitaData';
import { useFavorites } from '../hooks/useFavorites';
import { shareVerse } from '../utils/shareVerse';
import type { Shloka } from '../types';

const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
};

jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => mockRouter),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('../hooks/useGitaData', () => ({
  useChapters: jest.fn(),
  useDailyVerse: jest.fn(),
}));

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: jest.fn(),
}));

jest.mock('../utils/shareVerse', () => ({
  shareVerse: jest.fn(),
}));

const sampleDailyVerse: Shloka = {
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

describe('HomeScreen Daily Verse actions', () => {
  const mockIsFavorite = jest.fn(() => false);
  const mockToggleFavorite = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useChapters as jest.Mock).mockReturnValue({
      data: [
        {
          number: 1,
          name: 'Arjuna Vishada Yoga',
          translation: 'Arjuna’s Dilemma',
          verses: 47,
          summary: '',
        },
      ],
      isLoading: false,
    });
    (useDailyVerse as jest.Mock).mockReturnValue({
      data: { date: '2026-12-17', verse: sampleDailyVerse },
      isLoading: false,
    });
    (useFavorites as jest.Mock).mockReturnValue({
      isFavorite: mockIsFavorite,
      toggleFavorite: mockToggleFavorite,
    });
    (shareVerse as jest.Mock).mockResolvedValue('shared');
  });

  it('renders Favorite and Share quick actions alongside Read full verse', () => {
    const { getByText, getByRole } = render(<HomeScreen />);

    expect(getByText('Read full verse')).toBeTruthy();
    expect(getByRole('button', { name: 'Favorite daily verse' })).toBeTruthy();
    expect(getByRole('button', { name: 'Share daily verse' })).toBeTruthy();
  });

  it('toggles favorite when Daily Verse Favorite button is pressed', () => {
    const { getByRole } = render(<HomeScreen />);

    fireEvent.press(getByRole('button', { name: 'Favorite daily verse' }));

    expect(mockToggleFavorite).toHaveBeenCalledWith(sampleDailyVerse.id);
  });

  it('shares daily verse and displays copied toast on web clipboard fallback', async () => {
    (shareVerse as jest.Mock).mockResolvedValue('copied');
    const { getByRole, getByText } = render(<HomeScreen />);

    fireEvent.press(getByRole('button', { name: 'Share daily verse' }));

    await waitFor(() => {
      expect(shareVerse).toHaveBeenCalledWith(sampleDailyVerse);
      expect(getByText('Verse 2.47 copied')).toBeTruthy();
    });
  });
});
