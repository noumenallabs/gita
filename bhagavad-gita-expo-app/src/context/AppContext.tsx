import React, { createContext, useContext, useReducer, useEffect, useRef, ReactNode } from 'react';
import { AppState, AppActions, UserPreferences, TabName } from '../types';
import { StorageService } from '../utils/storage';

// Action types for the reducer
type AppActionType =
  | { type: 'TOGGLE_FAVORITE'; payload: string }
  | { type: 'SET_FAVORITES'; payload: string[] }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_SELECTED_CHAPTER'; payload: number | null }
  | { type: 'SET_CURRENT_TAB'; payload: TabName }
  | { type: 'TOGGLE_THEME' }
  | { type: 'UPDATE_USER_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' }
  | { type: 'HYDRATE_STATE'; payload: Partial<AppState> };

// Initial state
const initialState: AppState = {
  favorites: new Set<string>(),
  currentTab: 'home',
  searchQuery: '',
  selectedChapter: null,
  theme: 'system',
  userPreferences: {
    favoriteShlokas: [],
    defaultTranslationView: 'english',
    theme: 'system',
    fontSize: 'medium',
    showSanskrit: true,
    highContrast: false,
  },
  isLoading: true,
  error: null,
};

function getNextTheme(currentTheme: 'light' | 'dark' | 'system'): 'light' | 'dark' | 'system' {
  switch (currentTheme) {
    case 'light':
      return 'dark';
    case 'dark':
      return 'system';
    case 'system':
    default:
      return 'light';
  }
}

// Reducer function
function appReducer(state: AppState, action: AppActionType): AppState {
  switch (action.type) {
    case 'TOGGLE_FAVORITE': {
      const newFavorites = new Set(state.favorites);
      const shlokaId = action.payload;

      if (newFavorites.has(shlokaId)) {
        newFavorites.delete(shlokaId);
      } else {
        newFavorites.add(shlokaId);
      }

      const favoriteShlokas = Array.from(newFavorites);

      return {
        ...state,
        favorites: newFavorites,
        userPreferences: {
          ...state.userPreferences,
          favoriteShlokas,
        },
      };
    }

    case 'SET_FAVORITES': {
      const favoriteShlokas = action.payload;
      return {
        ...state,
        favorites: new Set(favoriteShlokas),
        userPreferences: {
          ...state.userPreferences,
          favoriteShlokas,
        },
      };
    }

    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
      };

    case 'SET_SELECTED_CHAPTER':
      return {
        ...state,
        selectedChapter: action.payload,
      };

    case 'SET_CURRENT_TAB':
      return {
        ...state,
        currentTab: action.payload,
      };

    case 'TOGGLE_THEME': {
      // Cycle through: light -> dark -> system -> light
      const newTheme = getNextTheme(state.theme);

      return {
        ...state,
        theme: newTheme,
        userPreferences: {
          ...state.userPreferences,
          theme: newTheme,
        },
      };
    }

    case 'UPDATE_USER_PREFERENCES': {
      const updatedPreferences = {
        ...state.userPreferences,
        ...action.payload,
      };

      return {
        ...state,
        userPreferences: updatedPreferences,
        // Update related state if theme changed
        theme: updatedPreferences.theme || state.theme,
        // Update favorites set if favoriteShlokas changed
        favorites: updatedPreferences.favoriteShlokas
          ? new Set(updatedPreferences.favoriteShlokas)
          : state.favorites,
      };
    }

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'HYDRATE_STATE':
      return {
        ...state,
        ...action.payload,
        // Ensure favorites is a Set
        favorites:
          action.payload.favorites instanceof Set
            ? action.payload.favorites
            : new Set(action.payload.userPreferences?.favoriteShlokas || []),
      };

    default:
      return state;
  }
}

// Context type
interface AppContextType {
  state: AppState;
  actions: AppActions;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const hasHydratedRef = useRef(false);
  const favoritesModifiedBeforeHydrationRef = useRef(false);
  const favoritesRef = useRef<string[]>([]);
  const userPreferencesRef = useRef<UserPreferences>(initialState.userPreferences);
  const themeRef = useRef<'light' | 'dark' | 'system'>(initialState.theme);

  favoritesRef.current = Array.from(state.favorites);
  userPreferencesRef.current = state.userPreferences;
  themeRef.current = state.theme;

  // Actions object
  const actions: AppActions = {
    toggleFavorite: async (id: string) => {
      try {
        dispatch({ type: 'CLEAR_ERROR' });

        const isHydrated = hasHydratedRef.current;

        // Pass hydrated in-memory favorites to avoid an extra AsyncStorage read;
        // fall back to reading from storage if called before hydration completes.
        const result = isHydrated
          ? await StorageService.toggleFavorite(id, favoritesRef.current)
          : await StorageService.toggleFavorite(id);

        if (!isHydrated) {
          favoritesModifiedBeforeHydrationRef.current = true;
        }

        favoritesRef.current = result.favorites;
        userPreferencesRef.current = {
          ...userPreferencesRef.current,
          favoriteShlokas: result.favorites,
        };

        // Update state with actual result from storage
        dispatch({ type: 'SET_FAVORITES', payload: result.favorites });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to update favorites' });
        console.error('Error toggling favorite:', error);
      }
    },

    setSearchQuery: (query: string) => {
      dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
    },

    setSelectedChapter: (id: number | null) => {
      dispatch({ type: 'SET_SELECTED_CHAPTER', payload: id });
    },

    setCurrentTab: (tab: TabName) => {
      dispatch({ type: 'SET_CURRENT_TAB', payload: tab });
    },

    toggleTheme: async () => {
      const previousPreferences = userPreferencesRef.current;
      const newTheme = getNextTheme(themeRef.current);
      const updatedPreferences: UserPreferences = {
        ...previousPreferences,
        theme: newTheme,
      };

      try {
        dispatch({ type: 'CLEAR_ERROR' });
        themeRef.current = newTheme;
        userPreferencesRef.current = updatedPreferences;
        dispatch({ type: 'TOGGLE_THEME' });

        await StorageService.saveUserPreferences(updatedPreferences);
      } catch (error) {
        themeRef.current = previousPreferences.theme;
        userPreferencesRef.current = previousPreferences;
        dispatch({
          type: 'UPDATE_USER_PREFERENCES',
          payload: { theme: previousPreferences.theme },
        });
        dispatch({ type: 'SET_ERROR', payload: 'Failed to update theme' });
        console.error('Error updating theme:', error);
      }
    },

    updateUserPreferences: async (preferences: Partial<UserPreferences>) => {
      const previousPreferences = userPreferencesRef.current;
      const updatedPreferences: UserPreferences = {
        ...previousPreferences,
        ...preferences,
      };

      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'CLEAR_ERROR' });

        // Optimistically update UI and synced refs
        userPreferencesRef.current = updatedPreferences;
        if (updatedPreferences.theme) {
          themeRef.current = updatedPreferences.theme;
        }
        if (preferences.favoriteShlokas) {
          favoritesRef.current = preferences.favoriteShlokas;
        }
        dispatch({ type: 'UPDATE_USER_PREFERENCES', payload: preferences });

        // Persist to storage
        await StorageService.saveUserPreferences(updatedPreferences);
      } catch (error) {
        // Revert optimistic update on error
        const revertPreferences = (Object.keys(preferences) as (keyof UserPreferences)[]).reduce<
          Partial<UserPreferences>
        >(
          (acc, key) => ({
            ...acc,
            [key]: previousPreferences[key],
          }),
          {}
        );
        userPreferencesRef.current = previousPreferences;
        themeRef.current = previousPreferences.theme;
        if (preferences.favoriteShlokas) {
          favoritesRef.current = previousPreferences.favoriteShlokas;
        }
        dispatch({ type: 'UPDATE_USER_PREFERENCES', payload: revertPreferences });
        dispatch({ type: 'SET_ERROR', payload: 'Failed to update preferences' });
        console.error('Error updating user preferences:', error);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },

    setLoading: (loading: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    },

    setError: (error: string | null) => {
      dispatch({ type: 'SET_ERROR', payload: error });
    },

    clearError: () => {
      dispatch({ type: 'CLEAR_ERROR' });
    },
  };

  // Hydrate state from storage on mount
  useEffect(() => {
    let isMounted = true;

    const hydrateState = async () => {
      try {
        const { userPreferences, favorites } = await StorageService.loadInitialState();

        if (!isMounted) {
          return;
        }

        const resolvedFavorites = favoritesModifiedBeforeHydrationRef.current
          ? favoritesRef.current
          : favorites;
        const syncedPreferences: UserPreferences = {
          ...userPreferences,
          favoriteShlokas: resolvedFavorites,
        };

        hasHydratedRef.current = true;
        favoritesRef.current = resolvedFavorites;
        userPreferencesRef.current = syncedPreferences;
        themeRef.current = syncedPreferences.theme;

        // Hydrate state
        dispatch({
          type: 'HYDRATE_STATE',
          payload: {
            userPreferences: syncedPreferences,
            favorites: new Set(resolvedFavorites),
            theme: syncedPreferences.theme,
          },
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }
        console.error('Error hydrating state:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load app data' });
      } finally {
        if (isMounted) {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    };

    hydrateState();

    return () => {
      isMounted = false;
    };
  }, []);

  const contextValue: AppContextType = {
    state,
    actions,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

// Custom hook to use the app context
export function useAppContext(): AppContextType {
  const context = useContext(AppContext);

  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }

  return context;
}

// Export the context for advanced use cases
export { AppContext };
