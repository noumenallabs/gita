import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { AppProvider } from '../context/AppContext';
import { useFavorites } from '../hooks/useFavorites';
import { useVerse } from '../hooks/useGitaData';
import { StorageService } from '../utils/storage';
import FavoritesScreen from '../../app/(tabs)/favorites';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Shloka } from '../types';

const mockPush = jest.fn();

// Mock AsyncStorage to prevent state bleed
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

jest.mock('react-native-safe-area-context', () => {
  const { View: RNView } = require('react-native');
  return {
    SafeAreaView: RNView,
  };
});

jest.mock('../hooks/useGitaData', () => ({
  useVerse: jest.fn(),
}));

const mockUseVerse = useVerse as jest.Mock;

const MOCK_VERSES: Record<string, Shloka> = {
  '2.47': {
    id: '2.47',
    chapter: 2,
    verse: 47,
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration: 'karmaṇy-evādhikāras te mā phaleṣhu kadāchana',
    translations: {
      english:
        'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
      wordByWord: '',
      commentary: '',
    },
  },
  '1.1': {
    id: '1.1',
    chapter: 1,
    verse: 1,
    sanskrit: 'धृतराष्ट्र उवाच\nधर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।',
    transliteration: 'dhṛitarāṣhṭra uvācha dharma-kṣhetre kuru-kṣhetre',
    translations: {
      english:
        'Dhritarashtra said: O Sanjaya, after gathering on the holy field of Kurukshetra, what did my sons do?',
      wordByWord: '',
      commentary: '',
    },
  },
};

const FavoritesTestComponent = () => {
  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  return (
    <View>
      <Text testID="favorites-count">{favorites.length}</Text>
      <Text testID="is-favorite-1-1">{isFavorite('1.1') ? 'true' : 'false'}</Text>

      <Pressable testID="toggle-btn-1-1" onPress={() => toggleFavorite('1.1')}>
        <Text>Toggle Verse 1.1</Text>
      </Pressable>
    </View>
  );
};

describe('Favorites Integration Test', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('should seamlessly toggle a verse in and out of favorites globally', async () => {
    const { getByTestId } = render(
      <AppProvider>
        <FavoritesTestComponent />
      </AppProvider>
    );

    // 1. Initial State Check
    expect(getByTestId('favorites-count').props.children).toBe(0);
    expect(getByTestId('is-favorite-1-1').props.children).toBe('false');

    // 2. User Clicks Favorite Button
    fireEvent.press(getByTestId('toggle-btn-1-1'));

    // 3. Verify Verse 1.1 was Added
    await waitFor(() => {
      expect(getByTestId('favorites-count').props.children).toBe(1);
      expect(getByTestId('is-favorite-1-1').props.children).toBe('true');
    });

    // 4. User Clicks Favorite Button Again (Remove)
    fireEvent.press(getByTestId('toggle-btn-1-1'));

    // 5. Verify Verse 1.1 was Removed
    await waitFor(() => {
      expect(getByTestId('favorites-count').props.children).toBe(0);
      expect(getByTestId('is-favorite-1-1').props.children).toBe('false');
    });
  });
});

describe('FavoritesScreen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockPush.mockClear();
    mockUseVerse.mockImplementation((chapter: number, verse: number) => {
      const key = `${chapter}.${verse}`;
      const match = MOCK_VERSES[key];
      return {
        data: match,
        isLoading: false,
      };
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the guided empty state and navigates to /chapters when Explore Chapters is pressed', () => {
    const { getByText } = render(
      <AppProvider>
        <FavoritesScreen />
      </AppProvider>
    );

    expect(getByText('No saved verses yet')).toBeTruthy();
    const exploreBtn = getByText('Explore Chapters');
    fireEvent.press(exploreBtn);

    expect(mockPush).toHaveBeenCalledWith('/chapters');
  });

  it('renders verse preview cards with chapter/verse badge, English translation, and Sanskrit excerpt', async () => {
    await StorageService.saveFavorites(['2.47', '1.1']);

    const { getByText } = render(
      <AppProvider>
        <FavoritesScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByText('2 saved')).toBeTruthy();
      expect(getByText('Ch 2 · 47')).toBeTruthy();
      expect(
        getByText(
          'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.'
        )
      ).toBeTruthy();
      expect(
        getByText('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥')
      ).toBeTruthy();
    });

    fireEvent.press(getByText('Ch 2 · 47'));
    expect(mockPush).toHaveBeenCalledWith('/verse/2-47');
  });

  it('renders a graceful fallback for malformed or unmatched verse IDs', async () => {
    await StorageService.saveFavorites(['invalid-id']);

    const { getByText } = render(
      <AppProvider>
        <FavoritesScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByText('Tap to read')).toBeTruthy();
    });
  });

  it('shows an undo banner on removal and restores the verse when Undo is tapped', async () => {
    await StorageService.saveFavorites(['2.47']);

    const { getByTestId, getByText, queryByTestId, queryByText } = render(
      <AppProvider>
        <FavoritesScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByText('Ch 2 · 47')).toBeTruthy();
    });

    fireEvent.press(getByTestId('remove-favorite-2.47'));

    await waitFor(() => {
      expect(queryByText('Ch 2 · 47')).toBeNull();
      expect(getByTestId('undo-banner')).toBeTruthy();
      expect(getByText('Removed Verse 2.47')).toBeTruthy();
    });

    fireEvent.press(getByText('Undo'));

    await waitFor(() => {
      expect(queryByTestId('undo-banner')).toBeNull();
      expect(getByText('Ch 2 · 47')).toBeTruthy();
    });
  });

  it('auto-dismisses the undo banner after 5 seconds and resets timer on rapid removals', async () => {
    await StorageService.saveFavorites(['2.47', '1.1']);

    const { getByTestId, getByText, queryByTestId } = render(
      <AppProvider>
        <FavoritesScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByText('Ch 2 · 47')).toBeTruthy();
      expect(getByText('Ch 1 · 1')).toBeTruthy();
    });

    jest.useFakeTimers();

    fireEvent.press(getByTestId('remove-favorite-2.47'));
    expect(getByText('Removed Verse 2.47')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(getByTestId('undo-banner')).toBeTruthy();

    // Removing a second verse resets the 5s timer and updates the banner to 1.1
    fireEvent.press(getByTestId('remove-favorite-1.1'));
    expect(getByText('Removed Verse 1.1')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(getByTestId('undo-banner')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(queryByTestId('undo-banner')).toBeNull();
  });
});
