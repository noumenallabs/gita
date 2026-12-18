import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, useAppContext } from '../AppContext';
import { UserPreferences } from '../../types';

const STORAGE_KEYS = {
  FAVORITES: '@bhagavad_gita:favorites',
  USER_PREFERENCES: '@bhagavad_gita:user_preferences',
  APP_VERSION: '@bhagavad_gita:app_version',
} as const;

type StorageOp = {
  method: 'getItem' | 'setItem' | 'multiGet' | 'removeItem' | 'multiRemove';
  keys: string[];
  bytes: number;
};

function createTrackedStorage(initial: Record<string, string>) {
  const store = new Map<string, string>(Object.entries(initial));
  const ops: StorageOp[] = [];

  (AsyncStorage.getItem as jest.Mock).mockImplementation(async (key: string) => {
    const value = store.get(key) ?? null;
    ops.push({ method: 'getItem', keys: [key], bytes: value ? value.length : 0 });
    return value;
  });

  (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key: string, value: string) => {
    store.set(key, value);
    ops.push({ method: 'setItem', keys: [key], bytes: value.length });
  });

  (AsyncStorage.multiGet as jest.Mock).mockImplementation(async (keys: readonly string[]) => {
    const entries: [string, string | null][] = keys.map(key => [key, store.get(key) ?? null]);
    const bytes = entries.reduce((sum, [, val]) => sum + (val ? val.length : 0), 0);
    ops.push({ method: 'multiGet', keys: [...keys], bytes });
    return entries;
  });

  (AsyncStorage.removeItem as jest.Mock).mockImplementation(async (key: string) => {
    store.delete(key);
    ops.push({ method: 'removeItem', keys: [key], bytes: 0 });
  });

  (AsyncStorage.multiRemove as jest.Mock).mockImplementation(async (keys: readonly string[]) => {
    keys.forEach(key => store.delete(key));
    ops.push({ method: 'multiRemove', keys: [...keys], bytes: 0 });
  });

  return {
    store,
    ops,
    resetOps: () => {
      ops.length = 0;
    },
  };
}

function makeFavoriteIds(count: number): string[] {
  return Array.from({ length: count }, (_, idx) => `${Math.floor(idx / 40) + 1}.${(idx % 40) + 1}`);
}

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AppProvider>{children}</AppProvider>
);

describe('AppContext storage batching and single-write favorites', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('hydrates returning-user startup with 1 multiGet, 0 getItem, 0 setItem, and preserves dark theme', async () => {
    const savedPrefs: UserPreferences = {
      favoriteShlokas: ['2.47', '3.27'],
      defaultTranslationView: 'english',
      theme: 'dark',
      fontSize: 'medium',
      showSanskrit: true,
      highContrast: false,
    };

    const tracker = createTrackedStorage({
      [STORAGE_KEYS.APP_VERSION]: '1.0.0',
      [STORAGE_KEYS.USER_PREFERENCES]: JSON.stringify(savedPrefs),
      [STORAGE_KEYS.FAVORITES]: JSON.stringify(['2.47', '3.27']),
    });

    const { result } = renderHook(() => useAppContext(), { wrapper });

    await waitFor(() => {
      expect(result.current.state.isLoading).toBe(false);
    });

    expect(result.current.state.theme).toBe('dark');
    expect(result.current.state.userPreferences.theme).toBe('dark');
    expect(Array.from(result.current.state.favorites)).toEqual(['2.47', '3.27']);
    expect(result.current.state.userPreferences.favoriteShlokas).toEqual(['2.47', '3.27']);

    const multiGets = tracker.ops.filter(op => op.method === 'multiGet');
    const getItems = tracker.ops.filter(op => op.method === 'getItem');
    const setItems = tracker.ops.filter(op => op.method === 'setItem');

    expect(multiGets).toHaveLength(1);
    expect(getItems).toHaveLength(0);
    expect(setItems).toHaveLength(0);
    expect(JSON.parse(tracker.store.get(STORAGE_KEYS.USER_PREFERENCES)!).theme).toBe('dark');
  });

  it.each([10, 100, 700])(
    'performs hydrated toggleFavorite add and remove in 0 getItem and 1 setItem across %i favorites',
    async count => {
      const initialFavorites = makeFavoriteIds(count);
      const savedPrefs: UserPreferences = {
        favoriteShlokas: initialFavorites,
        defaultTranslationView: 'english',
        theme: 'dark',
        fontSize: 'medium',
        showSanskrit: true,
      };

      const tracker = createTrackedStorage({
        [STORAGE_KEYS.APP_VERSION]: '1.0.0',
        [STORAGE_KEYS.USER_PREFERENCES]: JSON.stringify(savedPrefs),
        [STORAGE_KEYS.FAVORITES]: JSON.stringify(initialFavorites),
      });

      const { result } = renderHook(() => useAppContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.state.isLoading).toBe(false);
      });

      // Reset counters after startup hydration
      tracker.resetOps();

      // 1. Add a new favorite
      const newId = '18.66';
      await act(async () => {
        await result.current.actions.toggleFavorite(newId);
      });

      const addGetItems = tracker.ops.filter(op => op.method === 'getItem');
      const addSetItems = tracker.ops.filter(op => op.method === 'setItem');
      expect(addGetItems).toHaveLength(0);
      expect(addSetItems).toHaveLength(1);
      expect(addSetItems[0].keys).toEqual([STORAGE_KEYS.FAVORITES]);
      expect(addSetItems[0].bytes).toBe(JSON.stringify([...initialFavorites, newId]).length);
      expect(result.current.state.favorites.has(newId)).toBe(true);
      expect(result.current.state.userPreferences.favoriteShlokas).toContain(newId);

      // 2. Remove the favorite
      tracker.resetOps();
      await act(async () => {
        await result.current.actions.toggleFavorite(newId);
      });

      const removeGetItems = tracker.ops.filter(op => op.method === 'getItem');
      const removeSetItems = tracker.ops.filter(op => op.method === 'setItem');
      expect(removeGetItems).toHaveLength(0);
      expect(removeSetItems).toHaveLength(1);
      expect(removeSetItems[0].keys).toEqual([STORAGE_KEYS.FAVORITES]);
      expect(removeSetItems[0].bytes).toBe(JSON.stringify(initialFavorites).length);
      expect(result.current.state.favorites.has(newId)).toBe(false);
      expect(result.current.state.userPreferences.favoriteShlokas).not.toContain(newId);
    }
  );

  it('falls back to reading storage when toggleFavorite is called before hydration completes', async () => {
    const existingFavorites = ['2.47', '3.27'];
    const tracker = createTrackedStorage({
      [STORAGE_KEYS.APP_VERSION]: '1.0.0',
      [STORAGE_KEYS.USER_PREFERENCES]: JSON.stringify({
        favoriteShlokas: existingFavorites,
        defaultTranslationView: 'english',
        theme: 'dark',
        fontSize: 'medium',
        showSanskrit: true,
      }),
      [STORAGE_KEYS.FAVORITES]: JSON.stringify(existingFavorites),
    });

    // Defer multiGet so we can invoke toggleFavorite before hydration resolves
    let resolveMultiGet!: (value: [string, string | null][]) => void;
    (AsyncStorage.multiGet as jest.Mock).mockImplementationOnce(
      () =>
        new Promise<[string, string | null][]>(resolve => {
          resolveMultiGet = resolve;
        })
    );

    const { result } = renderHook(() => useAppContext(), { wrapper });

    expect(result.current.state.isLoading).toBe(true);

    // Toggle favorite while hydration is still in flight
    await act(async () => {
      await result.current.actions.toggleFavorite('18.66');
    });

    expect(tracker.ops.filter(op => op.method === 'getItem')).toHaveLength(1);
    expect(tracker.ops.filter(op => op.method === 'setItem')).toHaveLength(1);
    expect(JSON.parse(tracker.store.get(STORAGE_KEYS.FAVORITES)!)).toEqual([
      '2.47',
      '3.27',
      '18.66',
    ]);

    // Now finish hydration with the snapshot captured before the toggle
    await act(async () => {
      resolveMultiGet([
        [STORAGE_KEYS.APP_VERSION, '1.0.0'],
        [
          STORAGE_KEYS.USER_PREFERENCES,
          JSON.stringify({
            favoriteShlokas: existingFavorites,
            defaultTranslationView: 'english',
            theme: 'dark',
            fontSize: 'medium',
            showSanskrit: true,
          }),
        ],
        [STORAGE_KEYS.FAVORITES, JSON.stringify(existingFavorites)],
      ]);
    });

    await waitFor(() => {
      expect(result.current.state.isLoading).toBe(false);
    });

    // Existing favorites and the pre-hydration toggle must both be preserved
    expect(Array.from(result.current.state.favorites)).toEqual(['2.47', '3.27', '18.66']);
    expect(result.current.state.userPreferences.favoriteShlokas).toEqual(['2.47', '3.27', '18.66']);
    expect(result.current.state.theme).toBe('dark');
  });

  it('persists theme changes directly inside actions.toggleTheme', async () => {
    const tracker = createTrackedStorage({
      [STORAGE_KEYS.APP_VERSION]: '1.0.0',
      [STORAGE_KEYS.USER_PREFERENCES]: JSON.stringify({
        favoriteShlokas: [],
        defaultTranslationView: 'english',
        theme: 'light',
        fontSize: 'medium',
        showSanskrit: true,
      }),
      [STORAGE_KEYS.FAVORITES]: JSON.stringify([]),
    });

    const { result } = renderHook(() => useAppContext(), { wrapper });

    await waitFor(() => {
      expect(result.current.state.isLoading).toBe(false);
    });

    tracker.resetOps();

    await act(async () => {
      await result.current.actions.toggleTheme();
    });

    expect(result.current.state.theme).toBe('dark');
    expect(result.current.state.userPreferences.theme).toBe('dark');

    const setItems = tracker.ops.filter(op => op.method === 'setItem');
    expect(setItems).toHaveLength(1);
    expect(setItems[0].keys).toEqual([STORAGE_KEYS.USER_PREFERENCES]);
    expect(JSON.parse(tracker.store.get(STORAGE_KEYS.USER_PREFERENCES)!).theme).toBe('dark');
  });
});
