import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useReadingProgress } from '../useReadingProgress';
import * as userApi from '../../services/userApi';

jest.mock('../../services/userApi', () => ({
  getStreak: jest.fn(),
  getChapterProgress: jest.fn(),
  getVerseProgress: jest.fn(),
  recordVerseProgress: jest.fn(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useReadingProgress', () => {
  const store: Record<string, string> = {};

  beforeEach(() => {
    Object.keys(store).forEach(k => delete store[k]);
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockImplementation(
      async (key: string) => store[key] ?? null
    );
    (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key: string, value: string) => {
      store[key] = value;
    });
    (userApi.getStreak as jest.Mock).mockRejectedValue(new Error('offline'));
    (userApi.getChapterProgress as jest.Mock).mockRejectedValue(new Error('offline'));
    (userApi.getVerseProgress as jest.Mock).mockRejectedValue(new Error('offline'));
  });

  it('records verse locally first and keeps pendingSync intact when offline', async () => {
    (userApi.recordVerseProgress as jest.Mock).mockRejectedValue(new Error('Network unavailable'));

    const { result } = renderHook(() => useReadingProgress(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoadingLocal).toBe(false));

    await act(async () => {
      await result.current.recordVerse(2, 47);
    });

    await waitFor(() => {
      expect(result.current.lastRead?.chapter).toBe(2);
      expect(result.current.lastRead?.verse).toBe(47);
    });

    expect(result.current.streak).toBe(1);
    expect(result.current.chapterProgressMap[2].versesRead).toBe(1);
    expect(result.current.localProgress.pendingSync).toEqual(['2-47']);
    expect(userApi.recordVerseProgress).toHaveBeenCalledWith(2, 47, 'read', undefined);
  });

  it('reconciles queued offline verse reads without duplicates when connectivity returns', async () => {
    // First record offline
    (userApi.recordVerseProgress as jest.Mock).mockRejectedValueOnce(new Error('offline'));

    const { result } = renderHook(() => useReadingProgress(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoadingLocal).toBe(false));

    await act(async () => {
      await result.current.recordVerse(1, 1);
    });

    await waitFor(() => {
      expect(result.current.localProgress.pendingSync).toEqual(['1-1']);
    });

    // Connectivity returns
    (userApi.recordVerseProgress as jest.Mock).mockResolvedValue({
      message: 'ok',
      verse_id: 1,
      chapter_number: 1,
      verse_number: 1,
      status: 'read',
      xp_earned: 10,
    });

    await act(async () => {
      await result.current.syncPendingProgress();
    });

    await waitFor(() => {
      expect(result.current.localProgress.pendingSync).toEqual([]);
    });

    // Syncing again does not send duplicate API calls
    const callCountAfterSync = (userApi.recordVerseProgress as jest.Mock).mock.calls.length;
    await act(async () => {
      await result.current.syncPendingProgress();
    });
    expect((userApi.recordVerseProgress as jest.Mock).mock.calls.length).toBe(callCountAfterSync);
  });
});
