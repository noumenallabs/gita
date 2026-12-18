import React from 'react';
import { Text, View } from 'react-native';
import { act, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, useAppContext } from '../AppContext';
import { useFavorites } from '../../hooks/useFavorites';
import { StorageService } from '../../utils/storage';
import { AppActions, AppState, TabName } from '../../types';

const ASYNC_STORAGE_LATENCY_MS = 5;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('AppContext performance and state stability', () => {
  let storageData: Map<string, string>;

  beforeEach(() => {
    jest.clearAllMocks();
    storageData = new Map<string, string>();

    (AsyncStorage.getItem as jest.Mock).mockImplementation(async (key: string) => {
      await delay(ASYNC_STORAGE_LATENCY_MS);
      return storageData.has(key) ? storageData.get(key)! : null;
    });

    (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key: string, value: string) => {
      await delay(ASYNC_STORAGE_LATENCY_MS);
      storageData.set(key, value);
    });

    (AsyncStorage.removeItem as jest.Mock).mockImplementation(async (key: string) => {
      await delay(ASYNC_STORAGE_LATENCY_MS);
      storageData.delete(key);
    });

    (AsyncStorage.clear as jest.Mock).mockImplementation(async () => {
      await delay(ASYNC_STORAGE_LATENCY_MS);
      storageData.clear();
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('triggers only 1 consumer re-render when toggleFavorite runs with null error under 5ms AsyncStorage latency', async () => {
    let latestState: AppState | null = null;
    let latestActions: AppActions | null = null;
    let consumerRenders = 0;

    const Consumer = () => {
      const { state, actions } = useAppContext();
      consumerRenders += 1;
      latestState = state;
      latestActions = actions;
      return (
        <View>
          <Text testID="loading">{String(state.isLoading)}</Text>
          <Text testID="favorites-count">{state.favorites.size}</Text>
        </View>
      );
    };

    const { getByTestId } = render(
      <AppProvider>
        <Consumer />
      </AppProvider>
    );

    // Wait for initial hydration to complete
    await waitFor(() => {
      expect(getByTestId('loading').props.children).toBe('false');
    });

    expect(latestState?.error).toBeNull();
    expect(latestState?.favorites.size).toBe(0);

    // Reset counter after hydration settles
    consumerRenders = 0;

    await act(async () => {
      await latestActions!.toggleFavorite('2.47');
    });

    expect(latestState?.favorites.has('2.47')).toBe(true);
    expect(latestState?.favorites.size).toBe(1);
    expect(consumerRenders).toBe(1);
  });

  it('keeps actions, useFavorites toggleFavorite, and React.memo children stable across 5 unrelated state updates', async () => {
    let latestActions: AppActions | null = null;
    let latestToggleFavorite: ((shlokaId: string) => Promise<void>) | null = null;
    let memoChildRenders = 0;

    const MemoizedFavoriteButton = React.memo(
      ({ onToggle }: { onToggle: (shlokaId: string) => Promise<void> }) => {
        memoChildRenders += 1;
        return <Text testID="memo-child">{typeof onToggle}</Text>;
      }
    );

    const Consumer = () => {
      const { state, actions } = useAppContext();
      const { toggleFavorite } = useFavorites();

      latestActions = actions;
      latestToggleFavorite = toggleFavorite;

      return (
        <View>
          <Text testID="loading">{String(state.isLoading)}</Text>
          <Text testID="query">{state.searchQuery}</Text>
          <Text testID="tab">{state.currentTab}</Text>
          <MemoizedFavoriteButton onToggle={toggleFavorite} />
        </View>
      );
    };

    const { getByTestId } = render(
      <AppProvider>
        <Consumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('loading').props.children).toBe('false');
    });

    const initialActions = latestActions;
    const initialToggleFavorite = latestToggleFavorite;
    memoChildRenders = 0;

    let actionsRefChanges = 0;
    let toggleFavoriteRefChanges = 0;

    const updates: Array<() => void> = [
      () => latestActions!.setSearchQuery('karma'),
      () => latestActions!.setCurrentTab('browse' as TabName),
      () => latestActions!.setSearchQuery('dharma'),
      () => latestActions!.setCurrentTab('favorites' as TabName),
      () => latestActions!.setSearchQuery(''),
    ];

    for (const runUpdate of updates) {
      await act(async () => {
        runUpdate();
      });

      if (latestActions !== initialActions) {
        actionsRefChanges += 1;
      }
      if (latestToggleFavorite !== initialToggleFavorite) {
        toggleFavoriteRefChanges += 1;
      }
    }

    expect(actionsRefChanges).toBe(0);
    expect(toggleFavoriteRefChanges).toBe(0);
    expect(memoChildRenders).toBe(0);
    expect(getByTestId('tab').props.children).toBe('favorites');
    expect(getByTestId('query').props.children).toBe('');
  });

  it('still clears a non-null error on CLEAR_ERROR via clearError and toggleFavorite', async () => {
    let latestState: AppState | null = null;
    let latestActions: AppActions | null = null;

    const Consumer = () => {
      const { state, actions } = useAppContext();
      latestState = state;
      latestActions = actions;
      return <Text testID="loading">{String(state.isLoading)}</Text>;
    };

    const { getByTestId } = render(
      <AppProvider>
        <Consumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('loading').props.children).toBe('false');
    });

    await act(async () => {
      latestActions!.setError('Network failure');
    });
    expect(latestState?.error).toBe('Network failure');

    await act(async () => {
      latestActions!.clearError();
    });
    expect(latestState?.error).toBeNull();

    await act(async () => {
      latestActions!.setError('Previous favorite error');
    });
    expect(latestState?.error).toBe('Previous favorite error');

    await act(async () => {
      await latestActions!.toggleFavorite('2.47');
    });
    expect(latestState?.error).toBeNull();
    expect(latestState?.favorites.has('2.47')).toBe(true);
  });

  it('persists merged preferences across sequential updateUserPreferences calls and rolls back accurately on failure', async () => {
    let latestState: AppState | null = null;
    let latestActions: AppActions | null = null;

    const Consumer = () => {
      const { state, actions } = useAppContext();
      latestState = state;
      latestActions = actions;
      return <Text testID="loading">{String(state.isLoading)}</Text>;
    };

    const { getByTestId } = render(
      <AppProvider>
        <Consumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('loading').props.children).toBe('false');
    });

    const saveSpy = jest.spyOn(StorageService, 'saveUserPreferences');
    saveSpy.mockClear();

    // First preference update
    await act(async () => {
      await latestActions!.updateUserPreferences({ fontSize: 'large' });
    });

    expect(latestState?.userPreferences.fontSize).toBe('large');
    expect(latestState?.userPreferences.showSanskrit).toBe(true);
    expect(saveSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        fontSize: 'large',
        showSanskrit: true,
      })
    );

    saveSpy.mockClear();

    // Second sequential preference update should merge with latest committed preferences
    await act(async () => {
      await latestActions!.updateUserPreferences({ showSanskrit: false });
    });

    expect(latestState?.userPreferences.fontSize).toBe('large');
    expect(latestState?.userPreferences.showSanskrit).toBe(false);
    expect(saveSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        fontSize: 'large',
        showSanskrit: false,
      })
    );

    // Third update fails to persist: should revert only the failed field and keep prior updates
    saveSpy.mockRejectedValueOnce(new Error('Storage write failed'));

    await act(async () => {
      await latestActions!.updateUserPreferences({
        fontSize: 'small',
        defaultTranslationView: 'commentary',
      });
    });

    expect(latestState?.userPreferences.fontSize).toBe('large');
    expect(latestState?.userPreferences.showSanskrit).toBe(false);
    expect(latestState?.userPreferences.defaultTranslationView).toBe('english');
    expect(latestState?.error).toBe('Failed to update preferences');
    expect(latestState?.isLoading).toBe(false);
  });
});
