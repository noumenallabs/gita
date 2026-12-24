import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { resolveVersePreview, parseVerseId } from '../utils/versePreview';
import { queryKeys } from '../hooks/useGitaData';
import { StorageService } from '../utils/storage';
import * as userApi from '../services/userApi';
import FavoritesScreen from '../../app/(tabs)/favorites';
import VerseDetailScreen from '../../app/verse/[id]';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
  }),
  useLocalSearchParams: () => ({ id: '2-47' }),
}));

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) => React.createElement(View, props, children),
  };
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    MaterialCommunityIcons: ({ name }: { name: string }) => React.createElement(Text, null, name),
    Ionicons: ({ name }: { name: string }) => React.createElement(Text, null, name),
  };
});

jest.mock('../services/userApi', () => ({
  getBookmarks: jest.fn(),
  createBookmark: jest.fn(),
  updateBookmark: jest.fn(),
  deleteBookmark: jest.fn(),
}));

const mockFavoritesState = {
  favorites: [] as string[],
};

const mockAddToFavorites = jest.fn(async (id: string) => {
  if (!mockFavoritesState.favorites.includes(id)) {
    mockFavoritesState.favorites = [...mockFavoritesState.favorites, id];
  }
});

const mockRemoveFromFavorites = jest.fn(async (id: string) => {
  mockFavoritesState.favorites = mockFavoritesState.favorites.filter((item) => item !== id);
});

const mockToggleFavorite = jest.fn(async (id: string) => {
  if (mockFavoritesState.favorites.includes(id)) {
    await mockRemoveFromFavorites(id);
  } else {
    await mockAddToFavorites(id);
  }
});

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    favorites: mockFavoritesState.favorites,
    favoritesCount: mockFavoritesState.favorites.length,
    hasFavorites: mockFavoritesState.favorites.length > 0,
    isFavorite: (id: string) => mockFavoritesState.favorites.includes(id),
    toggleFavorite: mockToggleFavorite,
    addToFavorites: mockAddToFavorites,
    removeFromFavorites: mockRemoveFromFavorites,
  }),
}));

jest.mock('../hooks/useGitaData', () => {
  const actual = jest.requireActual('../hooks/useGitaData');
  const { shlokas } = require('../data/gita-data');
  return {
    ...actual,
    useVerse: (ch: number, v: number) => ({
      data: shlokas.find((s: any) => s.chapter === ch && s.verse === v),
      isLoading: false,
    }),
  };
});

// Stateful in-memory AsyncStorage mock for these tests
const memoryStore = new Map<string, string>();
const AsyncStorage = require('@react-native-async-storage/async-storage').default;

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

function renderWithQueryClient(ui: React.ReactElement, queryClient?: QueryClient) {
  const client = queryClient ?? createTestQueryClient();
  return {
    queryClient: client,
    ...render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>),
  };
}

describe('Favorites Upgrade: Previews, Undo, Empty CTA & Personal Notes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    memoryStore.clear();
    mockFavoritesState.favorites = [];

    AsyncStorage.getItem.mockImplementation(async (key: string) => memoryStore.get(key) ?? null);
    AsyncStorage.setItem.mockImplementation(async (key: string, value: string) => {
      memoryStore.set(key, value);
    });
    AsyncStorage.removeItem.mockImplementation(async (key: string) => {
      memoryStore.delete(key);
    });
    AsyncStorage.clear.mockImplementation(async () => {
      memoryStore.clear();
    });

    (userApi.getBookmarks as jest.Mock).mockResolvedValue({ bookmarks: [] });
    (userApi.createBookmark as jest.Mock).mockResolvedValue({
      message: 'created',
      verse_id: 1,
      collection: 'default',
    });
    (userApi.updateBookmark as jest.Mock).mockResolvedValue({ message: 'updated' });
    (userApi.deleteBookmark as jest.Mock).mockResolvedValue({ message: 'deleted' });
  });

  describe('resolveVersePreview', () => {
    it('parses both dot and dash verse IDs', () => {
      expect(parseVerseId('2.47')).toEqual({
        chapter: 2,
        verse: 47,
        normalizedId: '2.47',
        routeId: '2-47',
      });
      expect(parseVerseId('4-7')).toEqual({
        chapter: 4,
        verse: 7,
        normalizedId: '4.7',
        routeId: '4-7',
      });
    });

    it('hydrates previews from local shloka data without network requests', () => {
      const preview = resolveVersePreview('2.47');
      expect(preview.title).toBe('Chapter 2, Verse 47');
      expect(preview.sanskrit).toContain('कर्मण्येवाधिकारस्ते');
      expect(preview.english).toContain('prescribed duties');
      expect(preview.hasPreviewText).toBe(true);
    });

    it('prefers cached React Query verse data over local fallback', () => {
      const qc = createTestQueryClient();
      qc.setQueryData(queryKeys.verse(18, 66), {
        id: '18.66',
        chapter: 18,
        verse: 66,
        sanskrit: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज',
        transliteration: 'sarva-dharman parityajya',
        translations: {
          english: 'Abandon all varieties of religion and just surrender unto Me.',
          wordByWord: '',
          commentary: '',
        },
      });

      const preview = resolveVersePreview('18.66', qc);
      expect(preview.title).toBe('Chapter 18, Verse 66');
      expect(preview.sanskrit).toBe('सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज');
      expect(preview.english).toBe('Abandon all varieties of religion and just surrender unto Me.');
    });
  });

  describe('StorageService verse notes', () => {
    it('persists, loads, and deletes personal verse notes locally', async () => {
      await StorageService.setVerseNote('2.47', 'Focus on effort, not outcome.');
      expect(await StorageService.loadVerseNotes()).toEqual({
        '2.47': 'Focus on effort, not outcome.',
      });

      await StorageService.deleteVerseNote('2.47');
      expect(await StorageService.loadVerseNotes()).toEqual({
        '2.47': '',
      });
    });
  });

  describe('FavoritesScreen', () => {
    it('renders empty state with Explore Chapters button that routes to chapters tab', () => {
      const { getByText, getByTestId } = renderWithQueryClient(<FavoritesScreen />);

      expect(getByText('Favorites')).toBeTruthy();
      expect(getByText('No saved verses yet')).toBeTruthy();

      fireEvent.press(getByTestId('explore-chapters-btn'));
      expect(mockPush).toHaveBeenCalledWith('/(tabs)/chapters');
    });

    it('renders hydrated verse cards with Sanskrit, English previews, and saved count', () => {
      mockFavoritesState.favorites = ['2.47', '4.7'];
      const { getByText } = renderWithQueryClient(<FavoritesScreen />);

      expect(getByText('2 saved verses')).toBeTruthy();
      expect(getByText('Chapter 2, Verse 47')).toBeTruthy();
      expect(getByText(/कर्मण्येवाधिकारस्ते/)).toBeTruthy();
      expect(getByText(/prescribed duties/)).toBeTruthy();
      expect(getByText('Chapter 4, Verse 7')).toBeTruthy();
      expect(getByText(/यदा यदा हि धर्मस्य/)).toBeTruthy();
    });

    it('shows Undo toast on unfavorite and restores both favorite and personal note when tapped', async () => {
      mockFavoritesState.favorites = ['2.47'];
      await StorageService.setVerseNote('2.47', 'Keep calm under pressure.');

      const qc = createTestQueryClient();
      const { getByTestId, getByText, rerender } = renderWithQueryClient(<FavoritesScreen />, qc);

      await waitFor(() => {
        expect(getByText('Keep calm under pressure.')).toBeTruthy();
      });

      // Unfavorite 2.47
      await act(async () => {
        fireEvent.press(getByTestId('remove-favorite-2.47'));
      });

      rerender(
        <QueryClientProvider client={qc}>
          <FavoritesScreen />
        </QueryClientProvider>
      );

      expect(mockRemoveFromFavorites).toHaveBeenCalledWith('2.47');
      expect(getByTestId('undo-toast')).toBeTruthy();
      expect(getByText('Removed Verse 2.47')).toBeTruthy();

      // Tap Undo
      await act(async () => {
        fireEvent.press(getByTestId('undo-toast-btn'));
      });

      rerender(
        <QueryClientProvider client={qc}>
          <FavoritesScreen />
        </QueryClientProvider>
      );

      expect(mockAddToFavorites).toHaveBeenCalledWith('2.47');
      await waitFor(() => {
        expect(getByText('Keep calm under pressure.')).toBeTruthy();
      });
    });

    it('saves a personal note offline immediately and syncs via useBookmarks when online', async () => {
      mockFavoritesState.favorites = ['4.7'];
      const { getByTestId, getByText } = renderWithQueryClient(<FavoritesScreen />);

      fireEvent.press(getByTestId('add-note-btn-4.7'));
      fireEvent.changeText(getByTestId('note-editor-input'), 'Dharma always prevails.');

      await act(async () => {
        fireEvent.press(getByTestId('note-editor-save-btn'));
      });

      await waitFor(() => {
        expect(getByText('Dharma always prevails.')).toBeTruthy();
      });

      // Persisted locally in AsyncStorage
      const savedNotes = await StorageService.loadVerseNotes();
      expect(savedNotes['4.7']).toBe('Dharma always prevails.');

      // Synced to bookmarks API
      expect(userApi.createBookmark).toHaveBeenCalledWith(
        4,
        7,
        'default',
        'Dharma always prevails.'
      );
    });
  });

  describe('VerseDetailScreen personal notes', () => {
    it('saves and displays a personal note offline even if the API fails', async () => {
      (userApi.getBookmarks as jest.Mock).mockRejectedValue(new Error('Network offline'));
      (userApi.createBookmark as jest.Mock).mockRejectedValue(new Error('Network offline'));

      const { getByTestId, getByText } = renderWithQueryClient(<VerseDetailScreen />);

      fireEvent.press(getByTestId('verse-detail-add-note-btn'));
      fireEvent.changeText(getByTestId('note-editor-input'), 'Detach from results.');

      await act(async () => {
        fireEvent.press(getByTestId('note-editor-save-btn'));
      });

      await waitFor(() => {
        expect(getByText('Detach from results.')).toBeTruthy();
      });

      const savedNotes = await StorageService.loadVerseNotes();
      expect(savedNotes['2.47']).toBe('Detach from results.');
    });
  });
});
