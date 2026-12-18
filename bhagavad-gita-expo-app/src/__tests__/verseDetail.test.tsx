import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import VerseDetailScreen from '../../app/verse/[id]';

const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  canGoBack: jest.fn(() => true),
};

let mockSearchParams: { id?: string | string[] } = { id: '2-47' };

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockSearchParams,
  useRouter: () => mockRouter,
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: View,
  };
});

const mockUseVerse = jest.fn();
jest.mock('../hooks/useGitaData', () => ({
  useVerse: (...args: unknown[]) => mockUseVerse(...args),
}));

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    isFavorite: jest.fn(() => false),
    toggleFavorite: jest.fn(),
  }),
}));

const mockShareVerse = jest.fn();
jest.mock('../utils/shareVerse', () => ({
  shareVerse: (...args: unknown[]) => mockShareVerse(...args),
}));

const sampleVerse = {
  id: '2.47',
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
  transliteration: 'karmany-evadhikaras te ma phaleshu kadachana',
  translations: {
    english: 'You have a right to perform your prescribed duties.',
    wordByWord: 'karmani—in prescribed duties',
    commentary: '',
  },
};

describe('VerseDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = { id: '2-47' };
    mockRouter.canGoBack.mockReturnValue(true);
    mockUseVerse.mockReturnValue({
      data: sampleVerse,
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    });
    mockShareVerse.mockResolvedValue('copied');
  });

  it('renders a single header Share button and shows inline confirmation when copied', async () => {
    const { getAllByTestId, getByTestId } = render(<VerseDetailScreen />);

    const shareButtons = getAllByTestId('share-button');
    expect(shareButtons).toHaveLength(1);

    fireEvent.press(shareButtons[0]);

    await waitFor(() => {
      expect(mockShareVerse).toHaveBeenCalledWith(sampleVerse);
      expect(getByTestId('share-feedback')).toBeTruthy();
    });
  });

  it('navigates across chapter boundaries (1.47 -> 2.1 and 2.1 -> 1.47)', () => {
    mockSearchParams = { id: '1-47' };
    const { getByTestId, getByText } = render(<VerseDetailScreen />);

    expect(getByText('Ch. 2.1')).toBeTruthy();
    expect(getByTestId('verse-progress').props.children).toEqual([47, ' / ', 47]);

    fireEvent.press(getByTestId('next-verse-button'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/verse/2-1');

    mockRouter.replace.mockClear();
    mockSearchParams = { id: '2-1' };
    const secondRender = render(<VerseDetailScreen />);
    expect(secondRender.getByText('Ch. 1.47')).toBeTruthy();
    fireEvent.press(secondRender.getByTestId('previous-verse-button'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/verse/1-47');
  });

  it('disables Previous on 1.1 and Next on 18.78', () => {
    mockSearchParams = { id: '1-1' };
    const firstRender = render(<VerseDetailScreen />);
    const prevBtn = firstRender.getByTestId('previous-verse-button');
    expect(prevBtn.props.accessibilityState).toEqual({ disabled: true });
    fireEvent.press(prevBtn);
    expect(mockRouter.replace).not.toHaveBeenCalled();

    mockSearchParams = { id: '18-78' };
    const lastRender = render(<VerseDetailScreen />);
    const nextBtn = lastRender.getByTestId('next-verse-button');
    expect(nextBtn.props.accessibilityState).toEqual({ disabled: true });
    fireEvent.press(nextBtn);
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('falls back to / when tapping Back on a deep link without history', () => {
    mockRouter.canGoBack.mockReturnValue(false);
    const { getByTestId } = render(<VerseDetailScreen />);

    fireEvent.press(getByTestId('back-button'));
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(mockRouter.replace).toHaveBeenCalledWith('/');
  });

  it('shows invalid-verse recovery card without NaN.NaN on malformed URLs', () => {
    mockSearchParams = { id: 'invalid' };
    mockUseVerse.mockReturnValue({
      data: undefined,
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    });

    const { queryByTestId, queryByText, getByTestId } = render(<VerseDetailScreen />);

    expect(queryByTestId('verse-badge')).toBeNull();
    expect(queryByText('NaN.NaN')).toBeNull();
    expect(queryByTestId('previous-verse-button')).toBeNull();

    fireEvent.press(getByTestId('open-default-verse-button'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/verse/2-47');

    fireEvent.press(getByTestId('return-home-button'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/');
  });

  it('shows retryable load-error recovery card when a valid verse fails to load', () => {
    const refetch = jest.fn();
    mockSearchParams = { id: '18-78' };
    mockUseVerse.mockReturnValue({
      data: undefined,
      isLoading: false,
      isRefetching: false,
      refetch,
    });

    const { getByTestId, getByText } = render(<VerseDetailScreen />);
    expect(getByText('Could not load verse 18.78')).toBeTruthy();

    fireEvent.press(getByTestId('retry-verse-button'));
    expect(refetch).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('return-home-button'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/');
  });
});
