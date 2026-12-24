import React from 'react';
import { FlatList, ListRenderItemInfo, View } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import FavoritesScreen from '../../app/(tabs)/favorites';
import { useFavorites } from '../hooks/useFavorites';

const mockPush = jest.fn();
const mockRouter = { push: mockPush };
const mockToggleFavorite = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
}));

jest.mock('react-native-safe-area-context', () => {
  const { View: RNView } = require('react-native');
  return {
    SafeAreaView: RNView,
  };
});

jest.mock('@expo/vector-icons', () => {
  const { Text: RNText } = require('react-native');
  return {
    Ionicons: 'Ionicons',
    MaterialCommunityIcons: ({ name }: { name: string }) => <RNText>{name}</RNText>,
  };
});

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: jest.fn(),
}));

const mockedUseFavorites = useFavorites as jest.MockedFunction<typeof useFavorites>;

function buildVerseIds(count: number): string[] {
  return Array.from({ length: count }, (_, idx) => `1.${idx + 1}`);
}

function mockFavoritesList(favorites: string[]) {
  mockedUseFavorites.mockReturnValue({
    favorites,
    favoritesCount: favorites.length,
    hasFavorites: favorites.length > 0,
    isLoading: false,
    error: null,
    isFavorite: jest.fn(),
    toggleFavorite: mockToggleFavorite,
    addToFavorites: jest.fn(),
    removeFromFavorites: jest.fn(),
    getFavoriteShlokas: jest.fn(),
    getFavoriteStatuses: jest.fn(),
    clearError: jest.fn(),
  });
}

function makeRenderItemInfo(item: string, index: number): ListRenderItemInfo<string> {
  return {
    item,
    index,
    separators: {
      highlight: jest.fn(),
      unhighlight: jest.fn(),
      updateProps: jest.fn(),
    },
  };
}

describe('FavoritesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('entering animation delay bounds', () => {
    it.each([50, 100, 200, 701])(
      'bounds FadeInDown.delay to <= 350ms when rendering %i favorites',
      count => {
        const verseIds = buildVerseIds(count);
        mockFavoritesList(verseIds);

        const delaySpy = jest.spyOn(FadeInDown, 'delay');

        const { UNSAFE_getByType } = render(<FavoritesScreen />);
        const flatList = UNSAFE_getByType(FlatList);
        const renderItem = flatList.props.renderItem;

        delaySpy.mockClear();

        const renderedElements: React.ReactElement[] = [];
        for (let i = 0; i < verseIds.length; i++) {
          renderedElements.push(renderItem(makeRenderItemInfo(verseIds[i], i)));
        }

        const recordedDelays = delaySpy.mock.calls.map(call => call[0]);

        // Initial visible rows (index 0..7) preserve index * 50 stagger up to 350ms
        expect(recordedDelays).toEqual([0, 50, 100, 150, 200, 250, 300, 350]);
        expect(Math.max(...recordedDelays)).toBeLessThanOrEqual(350);

        // Off-screen rows do not receive an entering animation
        expect(renderedElements[8].type).toBe(Animated.View);
        expect(renderedElements[8].props.entering).toBeUndefined();
      }
    );

    it('does not schedule a delayed FadeInDown entering animation at index 100 and index 700', () => {
      const verseIds = buildVerseIds(701);
      mockFavoritesList(verseIds);

      const delaySpy = jest.spyOn(FadeInDown, 'delay');

      const { UNSAFE_getByType } = render(<FavoritesScreen />);
      const flatList = UNSAFE_getByType(FlatList);
      const renderItem = flatList.props.renderItem;

      delaySpy.mockClear();

      const row100 = renderItem(makeRenderItemInfo(verseIds[100], 100));
      const row700 = renderItem(makeRenderItemInfo(verseIds[700], 700));

      expect(delaySpy).not.toHaveBeenCalled();
      expect(row100.props.entering).toBeUndefined();
      expect(row700.props.entering).toBeUndefined();
    });
  });

  describe('FlatList callback reference stability', () => {
    it('keeps renderItem and keyExtractor function references identical across re-renders', () => {
      const verseIds = buildVerseIds(12);
      mockFavoritesList(verseIds);

      const { UNSAFE_getByType, rerender } = render(<FavoritesScreen />);
      const initialFlatList = UNSAFE_getByType(FlatList);
      const initialRenderItem = initialFlatList.props.renderItem;
      const initialKeyExtractor = initialFlatList.props.keyExtractor;

      rerender(<FavoritesScreen />);

      const rerenderedFlatList = UNSAFE_getByType(FlatList);
      expect(rerenderedFlatList.props.renderItem).toBe(initialRenderItem);
      expect(rerenderedFlatList.props.keyExtractor).toBe(initialKeyExtractor);
    });
  });

  describe('interactions and empty state', () => {
    it('navigates to the verse screen when tapping a favorite card', () => {
      mockFavoritesList(['2.47', '3.19']);

      const { getByText } = render(<FavoritesScreen />);

      fireEvent.press(getByText('Verse 2.47'));
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith('/verse/2-47');
    });

    it('calls toggleFavorite when tapping the heart button', () => {
      mockFavoritesList(['2.47']);

      const { getByText } = render(<FavoritesScreen />);

      fireEvent.press(getByText('heart'));
      expect(mockToggleFavorite).toHaveBeenCalledTimes(1);
      expect(mockToggleFavorite).toHaveBeenCalledWith('2.47');
    });

    it('renders the empty state when there are no favorites', () => {
      mockFavoritesList([]);

      const { getByText, UNSAFE_queryByType } = render(<FavoritesScreen />);

      expect(getByText("You haven't favorited any verses yet.")).toBeTruthy();
      expect(UNSAFE_queryByType(FlatList)).toBeNull();
      expect(UNSAFE_queryByType(View)).toBeTruthy();
    });
  });
});
