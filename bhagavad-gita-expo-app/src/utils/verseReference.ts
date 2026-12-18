import type { Chapter } from '../types';

export const TOTAL_CHAPTERS = 18;

/**
 * Canonical Bhagavad Gita verse counts per chapter (1–18).
 * Used as a fallback when full chapter metadata has not been fetched from the API.
 */
export const CHAPTER_VERSE_COUNTS: Record<number, number> = {
  1: 47,
  2: 72,
  3: 43,
  4: 42,
  5: 29,
  6: 47,
  7: 30,
  8: 28,
  9: 34,
  10: 42,
  11: 55,
  12: 20,
  13: 35,
  14: 27,
  15: 20,
  16: 24,
  17: 28,
  18: 78,
};

export type VerseReferenceResult =
  | {
      kind: 'valid';
      chapter: number;
      verse: number;
      maxVerses: number;
    }
  | {
      kind: 'invalid';
      chapter: number;
      verse: number;
      reason: string;
    }
  | {
      kind: 'none';
    };

const VERSE_REF_PATTERN = /^\s*(\d{1,3})\s*[.:]\s*(\d{1,3})\s*$/;

/**
 * Returns the maximum verse count for a given chapter number (1–18),
 * preferring loaded chapter metadata and falling back to canonical counts.
 */
export function getChapterVerseCount(chapterNum: number, chapters?: Chapter[]): number | null {
  if (chapterNum < 1 || chapterNum > TOTAL_CHAPTERS) {
    return null;
  }
  const loaded = chapters?.find(c => c.number === chapterNum);
  if (loaded && loaded.verses > 0) {
    return loaded.verses;
  }
  return CHAPTER_VERSE_COUNTS[chapterNum] ?? null;
}

/**
 * Parses a direct verse reference such as "2.47" or "2:47" and validates
 * it against chapter bounds (1–18) and the chapter's verse count.
 */
export function parseVerseReference(input: string, chapters?: Chapter[]): VerseReferenceResult {
  const match = VERSE_REF_PATTERN.exec(input);
  if (!match) {
    return { kind: 'none' };
  }

  const chapter = Number(match[1]);
  const verse = Number(match[2]);

  if (chapter < 1 || chapter > TOTAL_CHAPTERS) {
    return {
      kind: 'invalid',
      chapter,
      verse,
      reason: `Enter a chapter between 1 and ${TOTAL_CHAPTERS}.`,
    };
  }

  const maxVerses = getChapterVerseCount(chapter, chapters);
  if (!maxVerses || verse < 1 || verse > maxVerses) {
    return {
      kind: 'invalid',
      chapter,
      verse,
      reason: `Chapter ${chapter} has ${maxVerses ?? 0} verses.`,
    };
  }

  return {
    kind: 'valid',
    chapter,
    verse,
    maxVerses,
  };
}
