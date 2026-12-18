import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useChapter, useChapterVerses, useSearchVerses } from '../useGitaData';
import * as api from '../../services/api';

jest.mock('../../services/api');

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

describe('useGitaData hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useChapter offline fallback', () => {
    it('returns local chapter metadata and verses for chapters 1–6 when API fails', async () => {
      mockedApi.fetchChapter.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useChapter(2), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).not.toBeNull();
      expect(result.current.data?.number).toBe(2);
      expect(result.current.data?.translation).toBe('The Yoga of Knowledge');
      expect(result.current.data?.verseCount).toBe(72);
      expect(result.current.data?.summary).toContain('immortal soul');
      expect(result.current.data?.verses.some(v => v.verse === 47)).toBe(true);
    });

    it('safely returns null without crashing for chapters above 6 when API fails', async () => {
      mockedApi.fetchChapter.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useChapter(12), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toBeNull();
    });
  });

  describe('useChapterVerses pagination', () => {
    it('paginates chapters with more than 50 verses without truncating at 50', async () => {
      const page1Verses = Array.from({ length: 50 }, (_, idx) => ({
        id: idx + 1,
        chapter_number: 2,
        verse_number: idx + 1,
        slok: `Sanskrit 2.${idx + 1}`,
        transliteration: `Translit 2.${idx + 1}`,
      }));
      const page2Verses = Array.from({ length: 22 }, (_, idx) => ({
        id: 51 + idx,
        chapter_number: 2,
        verse_number: 51 + idx,
        slok: `Sanskrit 2.${51 + idx}`,
        transliteration: `Translit 2.${51 + idx}`,
      }));

      mockedApi.fetchChapterVerses
        .mockResolvedValueOnce({
          chapter_number: 2,
          page: 1,
          limit: 50,
          total: 72,
          verses: page1Verses,
        })
        .mockResolvedValueOnce({
          chapter_number: 2,
          page: 2,
          limit: 50,
          total: 72,
          verses: page2Verses,
        });

      const { result } = renderHook(() => useChapterVerses(2), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.hasNextPage).toBe(true);
      expect(result.current.data?.pages[0].verses).toHaveLength(50);

      await result.current.fetchNextPage();

      await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
      const allVerses = result.current.data?.pages.flatMap(p => p.verses) ?? [];
      expect(allVerses).toHaveLength(72);
      expect(allVerses[71].verse).toBe(72);
      expect(result.current.hasNextPage).toBe(false);
    });
  });

  describe('useSearchVerses offline fallback', () => {
    it('falls back to local shloka search when API fails', async () => {
      mockedApi.searchVerses.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useSearchVerses('duties'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.count).toBeGreaterThan(0);
      expect(
        result.current.data?.results.some(r => r.chapter_number === 2 && r.verse_number === 47)
      ).toBe(true);
    });
  });
});
