import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as api from '../../services/api';
import {
  useSearchVerses,
  useCollections,
  useCollection,
  parseVerseReference,
} from '../useGitaData';

jest.mock('../../services/api', () => ({
  searchVerses: jest.fn(),
  fetchCollections: jest.fn(),
  fetchCollection: jest.fn(),
}));

const mockedApi = api as jest.Mocked<typeof api>;

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useGitaData search and collections', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('parseVerseReference', () => {
    it('parses valid chapter.verse references', () => {
      expect(parseVerseReference('2.47')).toEqual({ chapter: 2, verse: 47 });
      expect(parseVerseReference('1:1')).toEqual({ chapter: 1, verse: 1 });
      expect(parseVerseReference('18-66')).toEqual({ chapter: 18, verse: 66 });
      expect(parseVerseReference('  6.35  ')).toEqual({ chapter: 6, verse: 35 });
    });

    it('rejects out-of-range or non-reference queries', () => {
      expect(parseVerseReference('0.1')).toBeNull();
      expect(parseVerseReference('19.1')).toBeNull();
      expect(parseVerseReference('karma')).toBeNull();
      expect(parseVerseReference('2')).toBeNull();
    });
  });

  describe('useSearchVerses', () => {
    it('does not query when input has fewer than 2 characters', () => {
      const { result } = renderHook(() => useSearchVerses('k'), {
        wrapper: createWrapper(),
      });

      expect(result.current.fetchStatus).toBe('idle');
      expect(mockedApi.searchVerses).not.toHaveBeenCalled();
    });

    it('falls back to local searchShlokas with stripDiacritics for ASCII Sanskrit terms', async () => {
      mockedApi.searchVerses.mockRejectedValueOnce(new Error('Network offline'));

      const { result } = renderHook(() => useSearchVerses('dhritarashtra'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.isOffline).toBe(true);
      expect(result.current.data?.results.length).toBeGreaterThan(0);
      expect(result.current.data?.results[0].chapter_number).toBe(1);
      expect(result.current.data?.results[0].verse_number).toBe(1);
    });

    it('matches dharma and krishna offline via searchShlokas', async () => {
      mockedApi.searchVerses.mockRejectedValue(new Error('Network offline'));

      const dharmaHook = renderHook(() => useSearchVerses('dharma'), {
        wrapper: createWrapper(),
      });
      await waitFor(() => expect(dharmaHook.result.current.isSuccess).toBe(true));
      expect(dharmaHook.result.current.data?.isOffline).toBe(true);
      expect(dharmaHook.result.current.data?.results.length).toBeGreaterThan(0);

      const krishnaHook = renderHook(() => useSearchVerses('krishna'), {
        wrapper: createWrapper(),
      });
      await waitFor(() => expect(krishnaHook.result.current.isSuccess).toBe(true));
      expect(krishnaHook.result.current.data?.isOffline).toBe(true);
      expect(krishnaHook.result.current.data?.results.length).toBeGreaterThan(0);
    });

    it('ranks Chapter 2 Verse 47 first when searching 2.47 offline', async () => {
      mockedApi.searchVerses.mockRejectedValueOnce(new Error('Network offline'));

      const { result } = renderHook(() => useSearchVerses('2.47'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.isOffline).toBe(true);
      expect(result.current.data?.results[0]).toMatchObject({
        chapter_number: 2,
        verse_number: 47,
      });
    });

    it('returns online API results with isOffline=false when API succeeds', async () => {
      mockedApi.searchVerses.mockResolvedValueOnce({
        results: [
          {
            chapter_number: 2,
            verse_number: 47,
            slok: 'कर्मण्येवाधिकारस्ते',
            text: 'You have a right to perform your prescribed duties.',
          },
        ],
        count: 1,
        offset: 0,
      });

      const { result } = renderHook(() => useSearchVerses('karma'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.isOffline).toBe(false);
      expect(result.current.data?.count).toBe(1);
      expect(result.current.data?.results[0].chapter_number).toBe(2);
    });
  });

  describe('useCollections and useCollection', () => {
    it('falls back to curated local collections when API fails', async () => {
      mockedApi.fetchCollections.mockRejectedValueOnce(new Error('Network offline'));

      const { result } = renderHook(() => useCollections(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      const keys = result.current.data?.map(c => c.key) || [];
      expect(keys).toEqual(expect.arrayContaining(['peace', 'duty', 'devotion', 'courage']));
    });

    it('returns verses for a topical collection offline', async () => {
      mockedApi.fetchCollection.mockRejectedValueOnce(new Error('Network offline'));

      const { result } = renderHook(() => useCollection('duty'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.isOffline).toBe(true);
      expect(result.current.data?.title_en).toBe('Duty');
      expect(result.current.data?.verses.length).toBeGreaterThan(0);
      expect(result.current.data?.verses[0]).toMatchObject({
        chapter_number: 2,
        verse_number: 47,
      });
    });

    it('returns online collection detail with isOffline=false when API succeeds', async () => {
      mockedApi.fetchCollection.mockResolvedValueOnce({
        id: 1,
        key: 'peace',
        title_en: 'Peace',
        title_hi: null,
        description_en: 'Peaceful verses',
        description_hi: null,
        icon_emoji: null,
        sort_order: 1,
        verses: [
          {
            chapter_number: 2,
            verse_number: 66,
            slok: 'नास्ति बुद्धिरयुक्तस्य',
            transliteration: 'nasti buddhir ayuktasya',
            sort_order: 1,
            note: 'Without peace, how can there be happiness?',
          },
        ],
      });

      const { result } = renderHook(() => useCollection('peace'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.isOffline).toBe(false);
      expect(result.current.data?.verses).toHaveLength(1);
      expect(result.current.data?.verses[0].verse_number).toBe(66);
    });
  });
});
