import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService } from '../storage';
import {
  calculateLocalStreak,
  EMPTY_READING_PROGRESS,
  getNextUnreadVerse,
  mergeChapterProgress,
  resolveLastReadPosition,
  toLocalDateKey,
} from '../readingProgress';
import { chapters as gitaChapters } from '../../data/gita-data';

describe('readingProgress utilities', () => {
  describe('calculateLocalStreak', () => {
    it('returns 0 when no streak dates exist', () => {
      expect(calculateLocalStreak([], new Date(2026, 4, 10))).toBe(0);
    });

    it('counts consecutive days ending today', () => {
      const ref = new Date(2026, 4, 10, 14, 0, 0);
      const dates = ['2026-05-08', '2026-05-09', '2026-05-10'];
      expect(calculateLocalStreak(dates, ref)).toBe(3);
    });

    it('counts consecutive days ending yesterday if not yet active today', () => {
      const ref = new Date(2026, 4, 10, 9, 0, 0);
      const dates = ['2026-05-07', '2026-05-08', '2026-05-09'];
      expect(calculateLocalStreak(dates, ref)).toBe(3);
    });

    it('resets to 0 when the last activity was 2+ days ago', () => {
      const ref = new Date(2026, 4, 10, 9, 0, 0);
      const dates = ['2026-05-07', '2026-05-08'];
      expect(calculateLocalStreak(dates, ref)).toBe(0);
    });

    it('deduplicates repeated dates and ignores malformed entries', () => {
      const ref = new Date(2026, 4, 10, 9, 0, 0);
      const dates = ['2026-05-10', '2026-05-10', '2026-05-09', 'invalid-date'];
      expect(calculateLocalStreak(dates, ref)).toBe(2);
    });
  });

  describe('getNextUnreadVerse', () => {
    it('returns 1 for an unstarted chapter', () => {
      expect(getNextUnreadVerse(47, new Set())).toBe(1);
    });

    it('returns the lowest unread verse for an in-progress chapter', () => {
      expect(getNextUnreadVerse(47, new Set([1, 2, 3]))).toBe(4);
      expect(getNextUnreadVerse(47, new Set([1, 3, 4]))).toBe(2);
    });

    it('returns 1 when all verses in the chapter are read', () => {
      const allVerses = new Set([1, 2, 3]);
      expect(getNextUnreadVerse(3, allVerses)).toBe(1);
    });

    it('uses fallbackReadCount when only chapter summary count is known', () => {
      expect(getNextUnreadVerse(47, new Set(), 5)).toBe(6);
    });
  });

  describe('mergeChapterProgress', () => {
    it('merges local and API progress without duplicating overlapping verses', () => {
      const ch1Verses: Record<string, { chapter: number; verse: number; timestamp: string }> = {};
      for (let v = 1; v <= 47; v += 1) {
        ch1Verses[`1-${v}`] = { chapter: 1, verse: v, timestamp: '2026-05-10T10:00:00.000Z' };
      }
      ch1Verses['2-1'] = { chapter: 2, verse: 1, timestamp: '2026-05-10T10:05:00.000Z' };
      ch1Verses['2-2'] = { chapter: 2, verse: 2, timestamp: '2026-05-10T10:06:00.000Z' };

      const localProgress = {
        ...EMPTY_READING_PROGRESS,
        readVerses: ch1Verses,
      };

      const apiVerseProgress = [
        {
          id: 1,
          verse_id: 48,
          chapter_number: 2,
          verse_number: 2, // overlaps with local 2-2
          status: 'read' as const,
          read_count: 1,
          time_spent_secs: 10,
          first_read_at: '2026-05-10T10:06:00.000Z',
          last_read_at: '2026-05-10T10:06:00.000Z',
        },
        {
          id: 2,
          verse_id: 49,
          chapter_number: 2,
          verse_number: 3, // new from API
          status: 'read' as const,
          read_count: 1,
          time_spent_secs: 10,
          first_read_at: '2026-05-10T10:07:00.000Z',
          last_read_at: '2026-05-10T10:07:00.000Z',
        },
      ];

      const { byChapter, completedCount } = mergeChapterProgress(
        gitaChapters,
        localProgress,
        undefined,
        apiVerseProgress
      );

      expect(completedCount).toBe(1);
      expect(byChapter[1].isCompleted).toBe(true);
      expect(byChapter[1].progressPercent).toBe(100);
      expect(byChapter[1].nextUnreadVerse).toBe(1);

      expect(byChapter[2].versesRead).toBe(3);
      expect(byChapter[2].isCompleted).toBe(false);
      expect(byChapter[2].nextUnreadVerse).toBe(4);

      expect(byChapter[3].versesRead).toBe(0);
      expect(byChapter[3].nextUnreadVerse).toBe(1);
    });
  });

  describe('resolveLastReadPosition', () => {
    it('picks the most recent position between local and API', () => {
      const localProgress = {
        ...EMPTY_READING_PROGRESS,
        lastRead: { chapter: 2, verse: 10, timestamp: '2026-05-10T10:00:00.000Z' },
      };
      const apiVerses = [
        {
          id: 1,
          verse_id: 50,
          chapter_number: 2,
          verse_number: 47,
          status: 'read' as const,
          read_count: 1,
          time_spent_secs: 20,
          first_read_at: '2026-05-10T12:00:00.000Z',
          last_read_at: '2026-05-10T12:00:00.000Z',
        },
      ];

      expect(resolveLastReadPosition(localProgress, apiVerses)).toEqual({
        chapter: 2,
        verse: 47,
        timestamp: '2026-05-10T12:00:00.000Z',
      });
    });
  });
});

describe('StorageService reading progress persistence', () => {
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
  });

  it('records verse reads with chapter, verse, timestamp, streak date, and deduplicated pendingSync', async () => {
    const ts1 = new Date(2026, 4, 10, 10, 0, 0).toISOString();
    const ts2 = new Date(2026, 4, 10, 10, 5, 0).toISOString();

    await StorageService.recordVerseRead(2, 47, ts1);
    const updated = await StorageService.recordVerseRead(2, 47, ts2);

    expect(updated.lastRead).toEqual({ chapter: 2, verse: 47, timestamp: ts2 });
    expect(updated.readVerses['2-47']).toEqual({ chapter: 2, verse: 47, timestamp: ts2 });
    expect(updated.streakDates).toEqual([toLocalDateKey(new Date(2026, 4, 10))]);
    expect(updated.pendingSync).toEqual(['2-47']);
  });

  it('removes synced keys via markVersesSynced', async () => {
    await StorageService.recordVerseRead(1, 1, '2026-05-10T10:00:00.000Z');
    await StorageService.recordVerseRead(1, 2, '2026-05-10T10:01:00.000Z');

    const afterSync = await StorageService.markVersesSynced(['1-1']);
    expect(afterSync.pendingSync).toEqual(['1-2']);
  });

  it('handles corrupt storage JSON and AsyncStorage errors without crashing', async () => {
    store['@bhagavad_gita:reading_progress'] = '{not-valid-json';
    const loaded = await StorageService.loadReadingProgress();
    expect(loaded).toEqual(EMPTY_READING_PROGRESS);

    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('Disk error'));
    const fallback = await StorageService.loadReadingProgress();
    expect(fallback).toEqual(EMPTY_READING_PROGRESS);
  });
});
