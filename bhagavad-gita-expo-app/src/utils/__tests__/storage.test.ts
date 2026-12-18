import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService } from '../storage';
import { UserPreferences } from '../../types';

const STORAGE_KEYS = {
  FAVORITES: '@bhagavad_gita:favorites',
  USER_PREFERENCES: '@bhagavad_gita:user_preferences',
  APP_VERSION: '@bhagavad_gita:app_version',
} as const;

describe('StorageService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([]);
    (AsyncStorage.multiRemove as jest.Mock).mockResolvedValue(undefined);
  });

  describe('loadInitialState', () => {
    it('batches returning-user startup into 1 multiGet with 0 writes and preserves saved theme', async () => {
      const savedPrefs: UserPreferences = {
        favoriteShlokas: ['2.47'],
        defaultTranslationView: 'commentary',
        theme: 'dark',
        fontSize: 'large',
        showSanskrit: true,
        highContrast: true,
      };
      const savedFavorites = ['2.47', '3.27'];

      (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([
        [STORAGE_KEYS.APP_VERSION, '1.0.0'],
        [STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(savedPrefs)],
        [STORAGE_KEYS.FAVORITES, JSON.stringify(savedFavorites)],
      ]);

      const result = await StorageService.loadInitialState();

      expect(AsyncStorage.multiGet).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.multiGet).toHaveBeenCalledWith([
        STORAGE_KEYS.APP_VERSION,
        STORAGE_KEYS.USER_PREFERENCES,
        STORAGE_KEYS.FAVORITES,
      ]);
      expect(AsyncStorage.getItem).not.toHaveBeenCalled();
      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
      expect(result.userPreferences).toEqual(savedPrefs);
      expect(result.favorites).toEqual(savedFavorites);
    });

    it('writes CURRENT_APP_VERSION and returns default preferences on first-time install', async () => {
      (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([
        [STORAGE_KEYS.APP_VERSION, null],
        [STORAGE_KEYS.USER_PREFERENCES, null],
        [STORAGE_KEYS.FAVORITES, null],
      ]);

      const result = await StorageService.loadInitialState();

      expect(AsyncStorage.multiGet).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.getItem).not.toHaveBeenCalled();
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(STORAGE_KEYS.APP_VERSION, '1.0.0');
      expect(result.userPreferences).toEqual({
        favoriteShlokas: [],
        defaultTranslationView: 'english',
        theme: 'light',
        fontSize: 'medium',
        showSanskrit: true,
      });
      expect(result.favorites).toEqual([]);
    });

    it('runs migration and updates version when storedVersion is outdated', async () => {
      const savedPrefs: Partial<UserPreferences> = {
        theme: 'dark',
        fontSize: 'large',
      };
      const savedFavorites = ['1.1', '2.47'];

      (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([
        [STORAGE_KEYS.APP_VERSION, '0.9.0'],
        [STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(savedPrefs)],
        [STORAGE_KEYS.FAVORITES, JSON.stringify(savedFavorites)],
      ]);

      const result = await StorageService.loadInitialState();

      expect(AsyncStorage.multiGet).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.getItem).not.toHaveBeenCalled();
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(savedFavorites)
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.USER_PREFERENCES,
        JSON.stringify({
          favoriteShlokas: [],
          defaultTranslationView: 'english',
          theme: 'dark',
          fontSize: 'large',
          showSanskrit: true,
        })
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(STORAGE_KEYS.APP_VERSION, '1.0.0');
      expect(result.userPreferences.theme).toBe('dark');
      expect(result.favorites).toEqual(savedFavorites);
    });

    it('falls back to [] for corrupt JSON or non-string entries in favorites without throwing', async () => {
      (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([
        [STORAGE_KEYS.APP_VERSION, '1.0.0'],
        [STORAGE_KEYS.USER_PREFERENCES, '{corrupt json'],
        [STORAGE_KEYS.FAVORITES, '{not valid json'],
      ]);

      const corruptResult = await StorageService.loadInitialState();
      expect(corruptResult.favorites).toEqual([]);
      expect(corruptResult.userPreferences.theme).toBe('light');

      (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([
        [STORAGE_KEYS.APP_VERSION, '1.0.0'],
        [STORAGE_KEYS.USER_PREFERENCES, JSON.stringify({ theme: 'dark', favoriteShlokas: 'bad' })],
        [STORAGE_KEYS.FAVORITES, JSON.stringify(['1.1', 42, null])],
      ]);

      const invalidEntriesResult = await StorageService.loadInitialState();
      expect(invalidEntriesResult.favorites).toEqual([]);
      expect(invalidEntriesResult.userPreferences.theme).toBe('dark');
      expect(invalidEntriesResult.userPreferences.favoriteShlokas).toEqual([]);
    });
  });

  describe('toggleFavorite', () => {
    it('adds a favorite in 1 setItem and 0 getItem calls when currentFavorites is provided', async () => {
      const result = await StorageService.toggleFavorite('2.47', ['1.1']);

      expect(AsyncStorage.getItem).not.toHaveBeenCalled();
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(['1.1', '2.47'])
      );
      expect(result).toEqual({
        favorites: ['1.1', '2.47'],
        isFavorite: true,
      });
    });

    it('removes a favorite in 1 setItem and 0 getItem calls when currentFavorites is provided', async () => {
      const result = await StorageService.toggleFavorite('1.1', ['1.1', '2.47']);

      expect(AsyncStorage.getItem).not.toHaveBeenCalled();
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(['2.47'])
      );
      expect(result).toEqual({
        favorites: ['2.47'],
        isFavorite: false,
      });
    });

    it('reads storage only once when currentFavorites is omitted', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(['1.1']));

      const addResult = await StorageService.toggleFavorite('2.47');

      expect(AsyncStorage.getItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEYS.FAVORITES);
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(['1.1', '2.47'])
      );
      expect(addResult).toEqual({
        favorites: ['1.1', '2.47'],
        isFavorite: true,
      });

      jest.clearAllMocks();
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(['1.1', '2.47']));

      const removeResult = await StorageService.toggleFavorite('1.1');

      expect(AsyncStorage.getItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(['2.47'])
      );
      expect(removeResult).toEqual({
        favorites: ['2.47'],
        isFavorite: false,
      });
    });
  });
});
