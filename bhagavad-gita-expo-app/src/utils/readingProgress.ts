import type { Chapter } from '../types';
import type { ApiChapterProgress, ApiVerseProgress } from '../types/api';

export interface ReadVerseRecord {
  chapter: number;
  verse: number;
  timestamp: string;
}

export interface LastReadPosition {
  chapter: number;
  verse: number;
  timestamp: string;
}

export interface LocalReadingProgress {
  readVerses: Record<string, ReadVerseRecord>;
  lastRead: LastReadPosition | null;
  streakDates: string[];
  pendingSync: string[];
}

export interface MergedChapterProgress {
  chapterNumber: number;
  versesRead: number;
  totalVerses: number;
  progressPercent: number;
  isCompleted: boolean;
  nextUnreadVerse: number;
}

export const EMPTY_READING_PROGRESS: LocalReadingProgress = {
  readVerses: {},
  lastRead: null,
  streakDates: [],
  pendingSync: [],
};

export function makeVerseKey(chapter: number, verse: number): string {
  return `${chapter}-${verse}`;
}

export function parseVerseKey(key: string): { chapter: number; verse: number } | null {
  const parts = key.split('-');
  if (parts.length !== 2) {
    return null;
  }
  const chapter = Number(parts[0]);
  const verse = Number(parts[1]);
  if (
    !Number.isInteger(chapter) ||
    !Number.isInteger(verse) ||
    chapter < 1 ||
    chapter > 18 ||
    verse < 1
  ) {
    return null;
  }
  return { chapter, verse };
}

/**
 * Formats a Date into a local YYYY-MM-DD calendar date key.
 */
export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes the current consecutive daily reading streak from local YYYY-MM-DD dates.
 * Counts backwards from today if active today, or from yesterday if active yesterday.
 */
export function calculateLocalStreak(
  streakDates: string[],
  referenceDate: Date = new Date()
): number {
  if (!Array.isArray(streakDates) || streakDates.length === 0) {
    return 0;
  }

  const dateSet = new Set(
    streakDates.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
  );
  if (dateSet.size === 0) {
    return 0;
  }

  const cursor = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = toLocalDateKey(cursor);

  if (!dateSet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    const yesterdayKey = toLocalDateKey(cursor);
    if (!dateSet.has(yesterdayKey)) {
      return 0;
    }
  }

  let streak = 0;
  while (dateSet.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

/**
 * Returns the distinct verse numbers read within a specific chapter.
 */
export function getChapterReadVerseNumbers(
  readVerses: Record<string, ReadVerseRecord>,
  chapterNumber: number
): Set<number> {
  const verses = new Set<number>();
  for (const record of Object.values(readVerses)) {
    if (
      record &&
      record.chapter === chapterNumber &&
      Number.isInteger(record.verse) &&
      record.verse >= 1
    ) {
      verses.add(record.verse);
    }
  }
  return verses;
}

/**
 * Determines the next unread verse in a chapter.
 * - Unstarted chapter -> 1
 * - In-progress chapter -> lowest unread verse in 1..totalVerses
 * - Completed chapter -> 1
 */
export function getNextUnreadVerse(
  totalVerses: number,
  readVerseNumbers: Set<number>,
  fallbackReadCount = 0
): number {
  if (totalVerses <= 0) {
    return 1;
  }

  if (readVerseNumbers.size === 0) {
    if (fallbackReadCount > 0 && fallbackReadCount < totalVerses) {
      return fallbackReadCount + 1;
    }
    return 1;
  }

  if (readVerseNumbers.size >= totalVerses) {
    return 1;
  }

  for (let v = 1; v <= totalVerses; v += 1) {
    if (!readVerseNumbers.has(v)) {
      return v;
    }
  }

  return 1;
}

/**
 * Merges local storage reading progress with optional API chapter and verse progress.
 */
export function mergeChapterProgress(
  chapters: Chapter[],
  localProgress: LocalReadingProgress,
  apiChapterProgress?: ApiChapterProgress[],
  apiVerseProgress?: ApiVerseProgress[]
): {
  byChapter: Record<number, MergedChapterProgress>;
  completedCount: number;
} {
  const byChapter: Record<number, MergedChapterProgress> = {};
  let completedCount = 0;

  const apiChapterMap = new Map<number, ApiChapterProgress>();
  if (Array.isArray(apiChapterProgress)) {
    for (const item of apiChapterProgress) {
      apiChapterMap.set(item.chapter_number, item);
    }
  }

  const apiVersesByChapter = new Map<number, Set<number>>();
  if (Array.isArray(apiVerseProgress)) {
    for (const item of apiVerseProgress) {
      if (!apiVersesByChapter.has(item.chapter_number)) {
        apiVersesByChapter.set(item.chapter_number, new Set<number>());
      }
      apiVersesByChapter.get(item.chapter_number)!.add(item.verse_number);
    }
  }

  for (const ch of chapters) {
    const mergedReadSet = getChapterReadVerseNumbers(localProgress.readVerses, ch.number);
    const apiVerseSet = apiVersesByChapter.get(ch.number);
    if (apiVerseSet) {
      for (const v of apiVerseSet) {
        mergedReadSet.add(v);
      }
    }

    const apiChapter = apiChapterMap.get(ch.number);
    const apiCount = apiChapter?.verses_read ?? 0;
    const totalVerses = ch.verses > 0 ? ch.verses : (apiChapter?.verses_total ?? 0);
    const versesRead = Math.min(totalVerses, Math.max(mergedReadSet.size, apiCount));
    const isCompleted =
      totalVerses > 0 && (versesRead >= totalVerses || apiChapter?.status === 'completed');
    const progressPercent =
      totalVerses > 0 ? Math.min(100, Math.round((versesRead / totalVerses) * 100)) : 0;
    const nextUnreadVerse = isCompleted
      ? 1
      : getNextUnreadVerse(totalVerses, mergedReadSet, apiCount);

    if (isCompleted) {
      completedCount += 1;
    }

    byChapter[ch.number] = {
      chapterNumber: ch.number,
      versesRead: isCompleted ? totalVerses : versesRead,
      totalVerses,
      progressPercent: isCompleted ? 100 : progressPercent,
      isCompleted,
      nextUnreadVerse,
    };
  }

  return { byChapter, completedCount };
}

/**
 * Resolves the most recent read position across local storage and synced API verse progress.
 */
export function resolveLastReadPosition(
  localProgress: LocalReadingProgress,
  apiVerseProgress?: ApiVerseProgress[]
): LastReadPosition | null {
  let latest: LastReadPosition | null = localProgress.lastRead;

  if (Array.isArray(apiVerseProgress) && apiVerseProgress.length > 0) {
    for (const item of apiVerseProgress) {
      const ts = item.last_read_at || item.first_read_at;
      if (!ts) continue;
      if (!latest || new Date(ts).getTime() > new Date(latest.timestamp).getTime()) {
        latest = {
          chapter: item.chapter_number,
          verse: item.verse_number,
          timestamp: ts,
        };
      }
    }
  }

  return latest;
}
