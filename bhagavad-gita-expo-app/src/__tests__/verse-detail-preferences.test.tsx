import React from 'react';
import { StyleSheet } from 'react-native';
import { render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider } from '../context/AppContext';
import VerseDetailScreen from '../../app/verse/[id]';
import { Shloka } from '../types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

jest.mock('expo-router', () => ({
  useLocalSearchParams: jest.fn(() => ({ id: '2-47' })),
  useRouter: jest.fn(() => ({ back: jest.fn(), replace: jest.fn() })),
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) => ReactActual.createElement(View, props, children),
  };
});

jest.mock('../components/SacredBackground', () => ({
  SacredBackground: () => null,
}));

const mockUseVerse = jest.fn();
jest.mock('../hooks/useGitaData', () => ({
  useVerse: (...args: any[]) => mockUseVerse(...args),
}));

const PREFS_KEY = '@bhagavad_gita:user_preferences';

const BASE_VERSE: Shloka = {
  id: '2.47',
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
  transliteration: 'karmaṇy-evādhikāras te mā phaleṣu kadācana',
  translations: {
    english: 'You have a right to perform your prescribed duty, but not to the fruits of action.',
    wordByWord: 'karmaṇi—in prescribed duties; eva—certainly; adhikāraḥ—right; te—of you.',
    commentary: 'Action without attachment is the core of Karma Yoga.',
  },
  commentaries: [
    {
      authorKey: 'sivananda',
      author: 'Swami Sivananda',
      displayName: 'Swami Sivananda',
      translations: {
        englishCommentary: 'Perform your duty without attachment to results.',
      },
    },
  ],
};

describe('VerseDetailScreen - Reading Preferences Integration', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockUseVerse.mockReturnValue({ data: BASE_VERSE, isLoading: false });
  });

  it('hides Devanagari script when showSanskrit is false while keeping transliteration visible', async () => {
    await AsyncStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        favoriteShlokas: [],
        defaultTranslationView: 'english',
        theme: 'dark',
        fontSize: 'medium',
        showSanskrit: false,
      })
    );

    const { queryByTestId, getByTestId } = render(
      <AppProvider>
        <VerseDetailScreen />
      </AppProvider>
    );

    await waitFor(
      () => {
        expect(queryByTestId('verse-sanskrit')).toBeNull();
      },
      { timeout: 3000 }
    );

    expect(getByTestId('verse-transliteration').props.children).toBe(BASE_VERSE.transliteration);
  });

  it('scales Sanskrit, transliteration, and translation text sizes for small, medium, and large', async () => {
    const getSizes = async (sizePref: 'small' | 'medium' | 'large') => {
      await AsyncStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          favoriteShlokas: [],
          defaultTranslationView: 'english',
          theme: 'dark',
          fontSize: sizePref,
          showSanskrit: true,
        })
      );

      const utils = render(
        <AppProvider>
          <VerseDetailScreen />
        </AppProvider>
      );

      let result = { sanskrit: 0, transliteration: 0, translation: 0 };
      await waitFor(() => {
        const sanskritStyle = StyleSheet.flatten(utils.getByTestId('verse-sanskrit').props.style);
        const translitStyle = StyleSheet.flatten(
          utils.getByTestId('verse-transliteration').props.style
        );
        const transStyle = StyleSheet.flatten(
          utils.getByTestId('verse-translation-text').props.style
        );

        // Wait until hydrated preference applies
        if (sizePref === 'small') {
          expect(transStyle.fontSize).toBeLessThan(17);
        } else if (sizePref === 'large') {
          expect(transStyle.fontSize).toBeGreaterThan(17);
        }

        result = {
          sanskrit: sanskritStyle.fontSize as number,
          transliteration: translitStyle.fontSize as number,
          translation: transStyle.fontSize as number,
        };
      });

      utils.unmount();
      return result;
    };

    const small = await getSizes('small');
    const medium = await getSizes('medium');
    const large = await getSizes('large');

    expect(small.sanskrit).toBeLessThan(medium.sanskrit);
    expect(medium.sanskrit).toBeLessThan(large.sanskrit);
    expect(small.transliteration).toBeLessThan(medium.transliteration);
    expect(medium.transliteration).toBeLessThan(large.transliteration);
    expect(small.translation).toBeLessThan(medium.translation);
    expect(medium.translation).toBeLessThan(large.translation);
  });

  it('opens on Word by Word when defaultTranslationView is wordByWord', async () => {
    await AsyncStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        favoriteShlokas: [],
        defaultTranslationView: 'wordByWord',
        theme: 'dark',
        fontSize: 'medium',
        showSanskrit: true,
      })
    );

    const { getByTestId } = render(
      <AppProvider>
        <VerseDetailScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('verse-translation-text').props.children).toBe(
        BASE_VERSE.translations.wordByWord
      );
    });
  });

  it('opens on Commentary when defaultTranslationView is commentary and verse has commentaries', async () => {
    await AsyncStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        favoriteShlokas: [],
        defaultTranslationView: 'commentary',
        theme: 'dark',
        fontSize: 'medium',
        showSanskrit: true,
      })
    );

    const { getByTestId, getByText } = render(
      <AppProvider>
        <VerseDetailScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByText('Swami Sivananda')).toBeTruthy();
      expect(getByTestId('verse-commentary-text-0').props.children).toBe(
        'Perform your duty without attachment to results.'
      );
    });
  });

  it('falls back to Meaning when defaultTranslationView is commentary on a verse without commentaries', async () => {
    mockUseVerse.mockReturnValue({
      data: {
        ...BASE_VERSE,
        commentaries: [],
      },
      isLoading: false,
    });

    await AsyncStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        favoriteShlokas: [],
        defaultTranslationView: 'commentary',
        theme: 'dark',
        fontSize: 'medium',
        showSanskrit: true,
      })
    );

    const { getByTestId, queryByText } = render(
      <AppProvider>
        <VerseDetailScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('verse-translation-text').props.children).toBe(
        BASE_VERSE.translations.english
      );
    });

    expect(queryByText('Commentary')).toBeNull();
  });
});
