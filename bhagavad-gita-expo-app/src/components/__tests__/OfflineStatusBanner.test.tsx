import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OfflineStatusBanner } from '../OfflineStatusBanner';
import * as networkHook from '../../hooks/useNetworkStatus';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: '12-1' }),
  useRouter: () => ({
    back: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) =>
      ReactActual.createElement(View, props, children),
  };
});

jest.mock('../../hooks/useFavorites', () => ({
  useFavorites: () => ({
    favorites: [],
    isFavorite: () => false,
    toggleFavorite: jest.fn(),
  }),
}));

// Import VerseDetailScreen after mocks
import VerseDetailScreen from '../../../app/verse/[id]';

describe('OfflineStatusBanner', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not render when device is online', () => {
    jest.spyOn(networkHook, 'useNetworkStatus').mockReturnValue({
      isOnline: true,
      isConnected: true,
    });

    const { queryByTestId } = render(<OfflineStatusBanner />);
    expect(queryByTestId('offline-status-banner')).toBeNull();
  });

  it('renders offline status banner with availability copy when offline', () => {
    jest.spyOn(networkHook, 'useNetworkStatus').mockReturnValue({
      isOnline: false,
      isConnected: false,
    });

    const { getByTestId, getByText } = render(<OfflineStatusBanner />);
    expect(getByTestId('offline-status-banner')).toBeTruthy();
    expect(getByText(/All 18 chapters & commentaries ready/i)).toBeTruthy();
    expect(getByText(/Curated collections require internet/i)).toBeTruthy();
  });

  it('can be dismissed and reappears when transitioning online then offline again', () => {
    const spy = jest.spyOn(networkHook, 'useNetworkStatus').mockReturnValue({
      isOnline: false,
      isConnected: false,
    });

    const { getByTestId, queryByTestId, rerender } = render(<OfflineStatusBanner />);
    expect(getByTestId('offline-status-banner')).toBeTruthy();

    fireEvent.press(getByTestId('offline-status-banner-dismiss'));
    expect(queryByTestId('offline-status-banner')).toBeNull();

    // Reconnect
    spy.mockReturnValue({ isOnline: true, isConnected: true });
    rerender(<OfflineStatusBanner />);
    expect(queryByTestId('offline-status-banner')).toBeNull();

    // Disconnect again -> banner reappears
    spy.mockReturnValue({ isOnline: false, isConnected: false });
    rerender(<OfflineStatusBanner />);
    expect(getByTestId('offline-status-banner')).toBeTruthy();
  });
});

describe('VerseDetailScreen offline commentary rendering', () => {
  const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;

  beforeEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
    jest.spyOn(networkHook, 'useNetworkStatus').mockReturnValue({
      isOnline: false,
      isConnected: false,
    });
  });

  afterAll(() => {
    if (originalApiUrl !== undefined) {
      process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    }
  });

  it('renders offline banner, Meaning, Word by Word, and Commentary tabs for Chapter 12 verse 1', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { getByTestId, getByText } = render(
      <QueryClientProvider client={queryClient}>
        <VerseDetailScreen />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(getByText('12.1')).toBeTruthy();
      expect(getByText('Meaning')).toBeTruthy();
      expect(getByText('Word by Word')).toBeTruthy();
      expect(getByText('Commentary')).toBeTruthy();
    });

    expect(getByTestId('offline-status-banner')).toBeTruthy();

    fireEvent.press(getByText('Commentary'));
    await waitFor(() => {
      expect(getByText('Swami Sivananda')).toBeTruthy();
    });
  });
});
