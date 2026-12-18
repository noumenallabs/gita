import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { StorageService } from '../utils/storage';
import {
  calculateLocalStreak,
  EMPTY_READING_PROGRESS,
  LocalReadingProgress,
  makeVerseKey,
  mergeChapterProgress,
  parseVerseKey,
  resolveLastReadPosition,
} from '../utils/readingProgress';
import {
  streakKeys,
  useChapterProgress,
  useRecordProgress,
  useStreak,
  useVerseProgress,
} from './useStreak';
import * as userApi from '../services/userApi';
import { chapters as localChapters } from '../data/gita-data';
import type { Chapter } from '../types';

export const readingProgressKeys = {
  local: ['localReadingProgress'] as const,
};

let isSyncingPending = false;

export function useReadingProgress(chapters?: Chapter[]) {
  const queryClient = useQueryClient();
  const lastMergedRemoteSignature = useRef<string>('');

  const localQuery = useQuery<LocalReadingProgress>({
    queryKey: readingProgressKeys.local,
    queryFn: () => StorageService.loadReadingProgress(),
    staleTime: Infinity,
  });

  const streakQuery = useStreak();
  const chapterProgressQuery = useChapterProgress();
  const verseProgressQuery = useVerseProgress();
  const recordProgressMutation = useRecordProgress();

  const localProgress = localQuery.data ?? EMPTY_READING_PROGRESS;
  const chapterList = chapters && chapters.length > 0 ? chapters : localChapters;

  // Merge remote API verse progress into local storage when available (without duplicates)
  const remoteVerses = verseProgressQuery.data?.progress;
  useEffect(() => {
    if (!Array.isArray(remoteVerses) || remoteVerses.length === 0) {
      return;
    }

    const signature = remoteVerses
      .map(v => `${v.chapter_number}-${v.verse_number}:${v.last_read_at || ''}`)
      .sort()
      .join('|');

    if (signature === lastMergedRemoteSignature.current) {
      return;
    }
    lastMergedRemoteSignature.current = signature;

    StorageService.mergeRemoteProgress(remoteVerses)
      .then(merged => {
        queryClient.setQueryData(readingProgressKeys.local, merged);
      })
      .catch(() => {
        // Non-blocking: ignore local merge failures
      });
  }, [remoteVerses, queryClient]);

  // Sync any pending offline verse reads to the user API without duplicates
  const syncPendingProgress = useCallback(async () => {
    if (isSyncingPending) {
      return;
    }

    isSyncingPending = true;
    try {
      const current = await StorageService.loadReadingProgress();
      if (current.pendingSync.length === 0) {
        return;
      }

      const syncedKeys: string[] = [];
      for (const key of current.pendingSync) {
        const parsed = parseVerseKey(key);
        if (!parsed) {
          syncedKeys.push(key);
          continue;
        }
        try {
          await userApi.recordVerseProgress(parsed.chapter, parsed.verse, 'read', 0);
          syncedKeys.push(key);
        } catch {
          // Still offline or API unavailable; keep remaining items queued
          break;
        }
      }

      if (syncedKeys.length > 0) {
        const updated = await StorageService.markVersesSynced(syncedKeys);
        queryClient.setQueryData(readingProgressKeys.local, updated);
        queryClient.invalidateQueries({ queryKey: streakKeys.streak });
        queryClient.invalidateQueries({ queryKey: streakKeys.chapterProgress });
        queryClient.invalidateQueries({ queryKey: streakKeys.verseProgress() });
      }
    } catch {
      // Never crash on background sync failure
    } finally {
      isSyncingPending = false;
    }
  }, [queryClient]);

  // Attempt background sync when pending items exist, app foregrounds, or web reconnects
  const pendingCount = localProgress.pendingSync.length;
  useEffect(() => {
    if (pendingCount > 0) {
      syncPendingProgress();
    }
  }, [pendingCount, syncPendingProgress]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        syncPendingProgress();
      }
    });

    let removeOnlineListener: (() => void) | undefined;
    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.addEventListener === 'function'
    ) {
      const handleOnline = () => {
        syncPendingProgress();
      };
      window.addEventListener('online', handleOnline);
      removeOnlineListener = () => window.removeEventListener('online', handleOnline);
    }

    return () => {
      subscription.remove();
      removeOnlineListener?.();
    };
  }, [syncPendingProgress]);

  // Record a verse read locally first, then trigger useRecordProgress in the background
  const recordVerse = useCallback(
    async (chapterNumber: number, verseNumber: number) => {
      if (
        !Number.isInteger(chapterNumber) ||
        !Number.isInteger(verseNumber) ||
        chapterNumber < 1 ||
        chapterNumber > 18 ||
        verseNumber < 1
      ) {
        return;
      }

      const key = makeVerseKey(chapterNumber, verseNumber);
      try {
        const updated = await StorageService.recordVerseRead(chapterNumber, verseNumber);
        queryClient.setQueryData(readingProgressKeys.local, updated);
      } catch {
        // Local storage failure must never block verse rendering
      }

      recordProgressMutation.mutate(
        {
          chapterNumber,
          verseNumber,
          status: 'read',
        },
        {
          onSuccess: async () => {
            try {
              const synced = await StorageService.markVersesSynced([key]);
              queryClient.setQueryData(readingProgressKeys.local, synced);
            } catch {
              // Non-blocking
            }
          },
          onError: () => {
            // Offline or API error: verse remains in pendingSync for later reconciliation
          },
        }
      );
    },
    [queryClient, recordProgressMutation]
  );

  const localStreak = useMemo(
    () => calculateLocalStreak(localProgress.streakDates),
    [localProgress.streakDates]
  );

  const apiStreakCount = streakQuery.data?.streak?.current_streak ?? 0;
  const streak = Math.max(localStreak, apiStreakCount);

  const lastRead = useMemo(
    () => resolveLastReadPosition(localProgress, remoteVerses),
    [localProgress, remoteVerses]
  );

  const mergedChapters = useMemo(
    () =>
      mergeChapterProgress(
        chapterList,
        localProgress,
        chapterProgressQuery.data?.progress,
        remoteVerses
      ),
    [chapterList, localProgress, chapterProgressQuery.data?.progress, remoteVerses]
  );

  const hasReadingHistory =
    Boolean(lastRead) ||
    Object.keys(localProgress.readVerses).length > 0 ||
    (streakQuery.data?.streak?.total_verses_read ?? 0) > 0 ||
    (chapterProgressQuery.data?.progress?.some(c => c.verses_read > 0) ?? false);

  return {
    localProgress,
    streak,
    lastRead,
    chapterProgressMap: mergedChapters.byChapter,
    completedChaptersCount: mergedChapters.completedCount,
    hasReadingHistory,
    recordVerse,
    syncPendingProgress,
    isLoadingLocal: localQuery.isLoading,
  };
}
