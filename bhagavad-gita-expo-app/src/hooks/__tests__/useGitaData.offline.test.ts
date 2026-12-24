import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import {
  useChapters,
  useChapter,
  useChapterVerses,
  useVerse,
  useDailyVerse,
  useRandomVerse,
  useSearchVerses,
} from '../useGitaData';
import {
  getOfflineChapters,
  getOfflineDailyVerse,
  getOfflineVerse,
  clearOfflineDataCache,
} from '../../data/offlineData';
import * as api from '../../services/api';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe('Offline bundled dataset and useGitaData fallback', () => {
  const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;

  beforeEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
    clearOfflineDataCache();
    jest.restoreAllMocks();
  });

  afterAll(() => {
    if (originalApiUrl !== undefined) {
      process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    } else {
      delete process.env.EXPO_PUBLIC_API_URL;
    }
  });

  it('loads all 18 chapters when EXPO_PUBLIC_API_URL is unset', async () => {
    const { result } = renderHook(() => useChapters(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toHaveLength(18);
    expect(result.current.data?.[0].number).toBe(1);
    expect(result.current.data?.[11].number).toBe(12);
    expect(result.current.data?.[17].number).toBe(18);
  });

  it('falls back to all 18 chapters when API request fails', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://offline-unreachable.example.test';
    jest.spyOn(api, 'fetchChapters').mockRejectedValue(new Error('Network offline'));

    const { result } = renderHook(() => useChapters(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(18);
  });

  it('loads full chapter verses for chapters 7 through 18 offline', async () => {
    const { result } = renderHook(() => useChapter(12), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.number).toBe(12);
    expect(result.current.data?.verseCount).toBe(20);
    expect(result.current.data?.verses).toHaveLength(20);
  });

  it('paginates chapter verses offline for chapters with more than 50 verses', async () => {
    const { result } = renderHook(() => useChapterVerses(2), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.pages[0].verses).toHaveLength(50);
    expect(result.current.data?.pages[0].total).toBe(72);
    expect(result.current.data?.pages[0].nextPage).toBe(2);
  });

  it('loads any verse in chapters 7-18 with Sanskrit, transliteration, translations, and commentaries', async () => {
    const { result } = renderHook(() => useVerse(18, 66), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const verse = result.current.data!;
    expect(verse.id).toBe('18.66');
    expect(verse.sanskrit.length).toBeGreaterThan(10);
    expect(verse.transliteration.length).toBeGreaterThan(10);
    expect(verse.translations.english.length).toBeGreaterThan(10);
    expect(verse.translations.wordByWord.length).toBeGreaterThan(10);
    expect(verse.commentaries).toBeDefined();
    expect(verse.commentaries!.length).toBeGreaterThanOrEqual(1);
    expect(verse.commentaries![0].translations.englishCommentary).toBeTruthy();
  });

  it('includes normalized commentaries for every single bundled verse across all 18 chapters', () => {
    const chapters = getOfflineChapters();
    expect(chapters).toHaveLength(18);

    let totalVerses = 0;
    for (const ch of chapters) {
      for (let v = 1; v <= ch.verses; v++) {
        const verse = getOfflineVerse(ch.number, v);
        expect(verse).toBeDefined();
        expect(verse?.commentaries?.length).toBeGreaterThanOrEqual(1);
        expect(verse?.commentaries?.[0].translations.englishCommentary).toBeTruthy();
        totalVerses++;
      }
    }
    expect(totalVerses).toBeGreaterThanOrEqual(700);
  });

  it('rotates daily verse deterministically by calendar date instead of locking to 1.1', () => {
    const day1 = getOfflineDailyVerse(new Date(2026, 0, 1));
    const day1Repeat = getOfflineDailyVerse(new Date(2026, 0, 1));
    const day2 = getOfflineDailyVerse(new Date(2026, 0, 2));
    const day3 = getOfflineDailyVerse(new Date(2026, 0, 3));
    const day4 = getOfflineDailyVerse(new Date(2026, 5, 15));

    expect(day1.date).toBe('2026-01-01');
    expect(day1.verse.id).toBe(day1Repeat.verse.id);

    const uniqueIds = new Set([day1.verse.id, day2.verse.id, day3.verse.id, day4.verse.id]);
    expect(uniqueIds.size).toBeGreaterThanOrEqual(3);
  });

  it('returns a daily verse with commentaries from useDailyVerse offline', async () => {
    const { result } = renderHook(() => useDailyVerse(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.current.data?.verse.commentaries?.length).toBeGreaterThanOrEqual(1);
  });

  it('returns a valid random verse from useRandomVerse offline', async () => {
    const { result } = renderHook(() => useRandomVerse(), {
      wrapper: createWrapper(),
    });

    const refetched = await result.current.refetch();
    expect(refetched.data).toBeDefined();
    expect(refetched.data?.chapter).toBeGreaterThanOrEqual(1);
    expect(refetched.data?.chapter).toBeLessThanOrEqual(18);
    expect(refetched.data?.commentaries?.length).toBeGreaterThanOrEqual(1);
  });

  it('searches across all 18 chapters offline including chapters 7-18', async () => {
    const { result } = renderHook(() => useSearchVerses('devotion'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data!.count).toBeGreaterThan(10);
    const hasLaterChapter = result.current.data!.results.some(
      (r) => r.chapter_number >= 7
    );
    expect(hasLaterChapter).toBe(true);
  });
});
