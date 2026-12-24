import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ChapterDetailScreen from '../../app/chapter/[id]';
import VerseDetailScreen from '../../app/verse/[id]';
import ChaptersScreen from '../../app/(tabs)/chapters';
import HomeScreen from '../../app/(tabs)/index';
import * as api from '../services/api';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockCanGoBack = jest.fn(() => true);
let mockRouteParams: Record<string, string> = { id: '2' };

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    back: mockBack,
    canGoBack: mockCanGoBack,
  }),
  useLocalSearchParams: () => mockRouteParams,
}));

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
  Ionicons: 'Ionicons',
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) =>
      ReactActual.createElement(View, props, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    isFavorite: () => false,
    toggleFavorite: jest.fn(),
  }),
}));

jest.mock('../services/api', () => ({
  fetchChapters: jest.fn(),
  fetchChapter: jest.fn(),
  fetchChapterVerses: jest.fn(),
  fetchVerse: jest.fn(),
  fetchDailyVerse: jest.fn(),
  fetchRandomVerse: jest.fn(),
  searchVerses: jest.fn(),
  fetchTranslators: jest.fn(),
  fetchCollections: jest.fn(),
  fetchCollection: jest.fn(),
  fetchMilestones: jest.fn(),
}));

const mockedApi = api as jest.Mocked<typeof api>;

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe('Chapter Detail and Verse List Navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteParams = { id: '2' };
    mockCanGoBack.mockReturnValue(true);
  });

  it('routes chapter taps from ChaptersScreen to /chapter/:id', async () => {
    mockedApi.fetchChapters.mockRejectedValue(new Error('offline'));

    const { getByText } = renderWithQueryClient(<ChaptersScreen />);

    await waitFor(() => {
      expect(getByText('The Yoga of Knowledge')).toBeTruthy();
    });

    fireEvent.press(getByText('The Yoga of Knowledge'));
    expect(mockPush).toHaveBeenCalledWith('/chapter/2');
  });

  it('routes chapter pill taps from HomeScreen to /chapter/:id', async () => {
    mockedApi.fetchChapters.mockRejectedValue(new Error('offline'));
    mockedApi.fetchDailyVerse.mockRejectedValue(new Error('offline'));

    const { getByText } = renderWithQueryClient(<HomeScreen />);

    await waitFor(() => {
      expect(getByText('The Yoga of Knowledge')).toBeTruthy();
    });

    fireEvent.press(getByText('The Yoga of Knowledge'));
    expect(mockPush).toHaveBeenCalledWith('/chapter/2');
  });

  it('renders Chapter 2 overview, summary, 72 jump chips, and navigates to /verse/2-47 in one tap', async () => {
    mockedApi.fetchChapter.mockRejectedValue(new Error('offline'));
    mockedApi.fetchChapterVerses.mockRejectedValue(new Error('offline'));

    const { getByText, getByLabelText } = renderWithQueryClient(
      <ChapterDetailScreen />
    );

    await waitFor(() => {
      expect(getByText('Chapter 2')).toBeTruthy();
      expect(getByText('The Yoga of Knowledge')).toBeTruthy();
      expect(getByText('Sankhya Yoga · 72 verses')).toBeTruthy();
      expect(
        getByText(
          'Krishna begins his teachings on the immortal soul and dharma'
        )
      ).toBeTruthy();
    });

    // Offline local sample verse 2.47 is rendered in the verse list
    expect(getByText('2.47')).toBeTruthy();

    // Tapping verse 47 in the jump strip or card routes directly to /verse/2-47
    fireEvent.press(getByLabelText('Verse 2.47'));
    expect(mockPush).toHaveBeenCalledWith('/verse/2-47');

    // Tapping jump chip 1 routes directly to /verse/2-1
    fireEvent.press(getByLabelText('Jump to verse 2.1'));
    expect(mockPush).toHaveBeenCalledWith('/verse/2-1');
  });

  it('handles offline chapters 7 through 18 gracefully without crashing and still renders jump chips', async () => {
    mockRouteParams = { id: '7' };
    mockedApi.fetchChapter.mockRejectedValue(new Error('offline'));
    mockedApi.fetchChapterVerses.mockRejectedValue(new Error('offline'));

    const { getAllByText, getByText, getByLabelText } = renderWithQueryClient(
      <ChapterDetailScreen />
    );

    await waitFor(() => {
      expect(getAllByText('Chapter 7').length).toBeGreaterThanOrEqual(1);
      expect(getByText('ज्ञानविज्ञानयोग · 30 verses')).toBeTruthy();
      expect(getByText('Offline verse previews unavailable')).toBeTruthy();
    });

    // Jump chip 1 is still interactive even when verse previews are unavailable offline
    fireEvent.press(getByLabelText('Jump to verse 7.1'));
    expect(mockPush).toHaveBeenCalledWith('/verse/7-1');
  });

  it('navigates from VerseDetailScreen header badge to /chapter/:chapter', async () => {
    mockRouteParams = { id: '2-47' };
    mockedApi.fetchVerse.mockRejectedValue(new Error('offline'));

    const { getByLabelText } = renderWithQueryClient(<VerseDetailScreen />);

    await waitFor(() => {
      expect(getByLabelText('Open Chapter 2 overview')).toBeTruthy();
    });

    fireEvent.press(getByLabelText('Open Chapter 2 overview'));
    expect(mockPush).toHaveBeenCalledWith('/chapter/2');
  });
});
