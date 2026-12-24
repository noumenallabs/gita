import React from 'react';
import { renderHook, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useChapters,
  useChapter,
  useVerse,
  useDailyVerse,
  OfflineDataUnavailableError,
} from '../useGitaData';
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

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useGitaData offline fallback & error handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('useChapters serves 18 offline chapters with isOfflineFallback=true and clears it on online refetch', async () => {
    mockedApi.fetchChapters.mockRejectedValueOnce(new Error('Network offline'));

    const { result } = renderHook(() => useChapters(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toHaveLength(18);
    expect(result.current.isOfflineFallback).toBe(true);

    mockedApi.fetchChapters.mockResolvedValueOnce([
      {
        chapter_number: 1,
        name_sanskrit: 'अर्जुनविषादयोग',
        name_en: "The Yoga of Arjuna's Dejection",
        name_hi: null,
        name_transliterated: 'Arjuna Vishada Yoga',
        verses_count: 47,
        summary_en: 'Summary',
        summary_hi: null,
      },
    ]);

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.isOfflineFallback).toBe(false);
    });
    expect(result.current.data).toHaveLength(1);
  });

  it('useDailyVerse rotates deterministically across consecutive dates offline via getDailyShloka', async () => {
    jest.useFakeTimers({
      doNotFake: ['nextTick', 'setImmediate', 'clearImmediate', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
    });
    try {
      mockedApi.fetchDailyVerse.mockRejectedValue(new Error('Network offline'));

      jest.setSystemTime(new Date('2026-06-15T12:00:00Z'));
      const { result: day1 } = renderHook(() => useDailyVerse(), { wrapper: createWrapper() });
      await waitFor(() => expect(day1.current.isSuccess).toBe(true));

      jest.setSystemTime(new Date('2026-06-16T12:00:00Z'));
      const { result: day2 } = renderHook(() => useDailyVerse(), { wrapper: createWrapper() });
      await waitFor(() => expect(day2.current.isSuccess).toBe(true));

      expect(day1.current.isOfflineFallback).toBe(true);
      expect(day2.current.isOfflineFallback).toBe(true);
      expect(day1.current.data?.verse.id).toBeDefined();
      expect(day2.current.data?.verse.id).toBeDefined();
      expect(day1.current.data?.verse.id).not.toBe(day2.current.data?.verse.id);
    } finally {
      jest.useRealTimers();
    }
  });

  it('useVerse returns bundled verse 1 for chapter 18 offline with isOfflineFallback=true', async () => {
    mockedApi.fetchVerse.mockRejectedValueOnce(new Error('Network offline'));

    const { result } = renderHook(() => useVerse(18, 1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.id).toBe('18.1');
    expect(result.current.isOfflineFallback).toBe(true);
  });

  it('useVerse throws OfflineDataUnavailableError instead of returning undefined for missing offline verses', async () => {
    mockedApi.fetchVerse.mockRejectedValueOnce(new Error('Network offline'));

    const { result } = renderHook(() => useVerse(18, 66), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(OfflineDataUnavailableError);
    expect((result.current.error as OfflineDataUnavailableError).code).toBe(
      'OFFLINE_VERSE_UNAVAILABLE'
    );
    expect(result.current.data).toBeUndefined();
    expect(result.current.isOfflineFallback).toBe(false);
  });

  it('useChapter returns bundled chapter data offline without undefined errors', async () => {
    mockedApi.fetchChapter.mockRejectedValueOnce(new Error('Network offline'));

    const { result } = renderHook(() => useChapter(12), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.number).toBe(12);
    expect(result.current.data?.verses.some(v => v.id === '12.1')).toBe(true);
  });
});
