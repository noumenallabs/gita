/* eslint-disable @typescript-eslint/no-require-imports */
import type { Chapter, Shloka } from '../types';
import type { ApiSearchResult } from '../types/api';

const CHAPTER_LOADERS: Record<number, () => Shloka[]> = {
  1: () => require('../../assets/data/chapter-1.json') as Shloka[],
  2: () => require('../../assets/data/chapter-2.json') as Shloka[],
  3: () => require('../../assets/data/chapter-3.json') as Shloka[],
  4: () => require('../../assets/data/chapter-4.json') as Shloka[],
  5: () => require('../../assets/data/chapter-5.json') as Shloka[],
  6: () => require('../../assets/data/chapter-6.json') as Shloka[],
  7: () => require('../../assets/data/chapter-7.json') as Shloka[],
  8: () => require('../../assets/data/chapter-8.json') as Shloka[],
  9: () => require('../../assets/data/chapter-9.json') as Shloka[],
  10: () => require('../../assets/data/chapter-10.json') as Shloka[],
  11: () => require('../../assets/data/chapter-11.json') as Shloka[],
  12: () => require('../../assets/data/chapter-12.json') as Shloka[],
  13: () => require('../../assets/data/chapter-13.json') as Shloka[],
  14: () => require('../../assets/data/chapter-14.json') as Shloka[],
  15: () => require('../../assets/data/chapter-15.json') as Shloka[],
  16: () => require('../../assets/data/chapter-16.json') as Shloka[],
  17: () => require('../../assets/data/chapter-17.json') as Shloka[],
  18: () => require('../../assets/data/chapter-18.json') as Shloka[],
};

let cachedChapters: Chapter[] | null = null;
const chapterVerseCache = new Map<number, Shloka[]>();

/**
 * Returns metadata for all 18 chapters from the bundled offline dataset.
 * Only loads the lightweight chapters.json index (~13 KB).
 */
export function getOfflineChapters(): Chapter[] {
  if (!cachedChapters) {
    cachedChapters = require('../../assets/data/chapters.json') as Chapter[];
  }
  return cachedChapters;
}

/**
 * Returns metadata for a single chapter (1-18).
 */
export function getOfflineChapter(chapterNum: number): Chapter | undefined {
  return getOfflineChapters().find((c) => c.number === chapterNum);
}

/**
 * Lazily loads and caches all verses for a single chapter (1-18).
 * Avoids loading all 18 chapter files on app cold start.
 */
export function getOfflineChapterVerses(chapterNum: number): Shloka[] {
  const cached = chapterVerseCache.get(chapterNum);
  if (cached) {
    return cached;
  }

  const loader = CHAPTER_LOADERS[chapterNum];
  if (!loader) {
    return [];
  }

  const verses = loader();
  chapterVerseCache.set(chapterNum, verses);
  return verses;
}

/**
 * Lazily loads the target chapter and returns the requested verse.
 */
export function getOfflineVerse(
  chapterNum: number,
  verseNum: number
): Shloka | undefined {
  const verses = getOfflineChapterVerses(chapterNum);
  return verses.find((v) => v.verse === verseNum);
}

/**
 * Formats a Date as YYYY-MM-DD in local time for calendar-day rotation.
 */
export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Deterministic 32-bit FNV-1a hash for date strings.
 */
function hashDateKey(dateKey: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Resolves a 0-based global verse index across all 18 chapters without
 * loading chapters other than the selected one.
 */
function getVerseByGlobalIndex(globalIndex: number): Shloka {
  const chapters = getOfflineChapters();
  const totalVerses = chapters.reduce((sum, ch) => sum + ch.verses, 0);
  const normalizedIndex = ((globalIndex % totalVerses) + totalVerses) % totalVerses;

  let offset = 0;
  for (const ch of chapters) {
    if (normalizedIndex < offset + ch.verses) {
      const verses = getOfflineChapterVerses(ch.number);
      const localIdx = normalizedIndex - offset;
      return verses[localIdx] ?? verses[0];
    }
    offset += ch.verses;
  }

  return getOfflineChapterVerses(1)[0];
}

/**
 * Returns a deterministic verse for the given calendar date from the full
 * bundled dataset, lazily loading only the selected chapter.
 */
export function getOfflineDailyVerse(date: Date = new Date()): {
  date: string;
  verse: Shloka;
} {
  const dateKey = formatLocalDateKey(date);
  const index = hashDateKey(dateKey);
  return {
    date: dateKey,
    verse: getVerseByGlobalIndex(index),
  };
}

/**
 * Returns a random verse from the full bundled dataset, lazily loading only
 * the selected chapter.
 */
export function getOfflineRandomVerse(): Shloka {
  const chapters = getOfflineChapters();
  const totalVerses = chapters.reduce((sum, ch) => sum + ch.verses, 0);
  const randomIndex = Math.floor(Math.random() * totalVerses);
  return getVerseByGlobalIndex(randomIndex);
}

/**
 * Searches across all 18 chapters in the bundled offline dataset.
 */
export function searchOfflineVerses(
  query: string,
  limit = 30
): { results: ApiSearchResult[]; count: number } {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return { results: [], count: 0 };
  }

  const chapters = getOfflineChapters();
  const results: ApiSearchResult[] = [];
  let totalMatches = 0;

  for (const ch of chapters) {
    const verses = getOfflineChapterVerses(ch.number);
    for (const verse of verses) {
      const matches =
        verse.sanskrit.toLowerCase().includes(trimmed) ||
        verse.transliteration.toLowerCase().includes(trimmed) ||
        verse.translations.english.toLowerCase().includes(trimmed) ||
        verse.translations.wordByWord.toLowerCase().includes(trimmed);

      if (matches) {
        totalMatches++;
        if (results.length < limit) {
          results.push({
            chapter_number: verse.chapter,
            verse_number: verse.verse,
            slok: verse.sanskrit,
            text: verse.translations.english,
          });
        }
      }
    }
  }

  return { results, count: totalMatches };
}

/**
 * Clears the in-memory chapter cache (primarily for testing).
 */
export function clearOfflineDataCache(): void {
  cachedChapters = null;
  chapterVerseCache.clear();
}
