import { Chapter, Shloka } from '../types';
import { chapters, shlokas } from '../data/gita-data';

export const TOTAL_CHAPTERS = 18;

/**
 * Canonical verse counts for all 18 chapters of the Bhagavad Gita
 * (matching src/data/summary.json).
 */
export const CHAPTER_VERSE_COUNTS: Readonly<Record<number, number>> = {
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

export interface VerseTarget {
  chapter: number;
  verse: number;
}

export interface VerseNavigationInfo {
  prev: VerseTarget | null;
  next: VerseTarget | null;
  totalVerses: number;
  isValid: boolean;
}

function getChapterVerseCount(
  chapterNumber: number,
  chapterList?: ReadonlyArray<Pick<Chapter, 'number' | 'verses'>>
): number {
  const matchedChapter = chapterList?.find(c => c.number === chapterNumber);
  if (matchedChapter && Number.isInteger(matchedChapter.verses) && matchedChapter.verses > 0) {
    return matchedChapter.verses;
  }
  return CHAPTER_VERSE_COUNTS[chapterNumber] ?? 0;
}

/**
 * Computes previous/next verse targets across chapter boundaries and returns the
 * chapter's total verse count. Returns null for prev at 1.1 and null for next at 18.78.
 */
export function getVerseNavigation(
  chapter: number,
  verse: number,
  chapterList?: ReadonlyArray<Pick<Chapter, 'number' | 'verses'>>
): VerseNavigationInfo {
  const isValidChapter = Number.isInteger(chapter) && chapter >= 1 && chapter <= TOTAL_CHAPTERS;

  if (!isValidChapter) {
    return { prev: null, next: null, totalVerses: 0, isValid: false };
  }

  const totalVerses = getChapterVerseCount(chapter, chapterList);
  const isValidVerse = Number.isInteger(verse) && verse >= 1 && verse <= totalVerses;

  if (!isValidVerse || totalVerses <= 0) {
    return { prev: null, next: null, totalVerses, isValid: false };
  }

  let prev: VerseTarget | null = null;
  if (verse > 1) {
    prev = { chapter, verse: verse - 1 };
  } else if (chapter > 1) {
    const prevChapterTotal = getChapterVerseCount(chapter - 1, chapterList);
    if (prevChapterTotal > 0) {
      prev = { chapter: chapter - 1, verse: prevChapterTotal };
    }
  }

  let next: VerseTarget | null = null;
  if (verse < totalVerses) {
    next = { chapter, verse: verse + 1 };
  } else if (chapter < TOTAL_CHAPTERS) {
    next = { chapter: chapter + 1, verse: 1 };
  }

  return {
    prev,
    next,
    totalVerses,
    isValid: true,
  };
}

/**
 * Gets all chapters with information about available shlokas
 */
export function getChaptersWithShlokaInfo(): Array<
  Chapter & { hasShlokas: boolean; shlokaCount: number }
> {
  return chapters.map(chapter => {
    const chapterShlokas = shlokas.filter(shloka => shloka.chapter === chapter.number);
    return {
      ...chapter,
      hasShlokas: chapterShlokas.length > 0,
      shlokaCount: chapterShlokas.length,
    };
  });
}

/**
 * Searches chapters by name, translation, or summary
 */
export function searchChapters(query: string): Chapter[] {
  if (!query.trim()) {
    return chapters;
  }

  const normalizedQuery = query.toLowerCase().trim();

  return chapters.filter(chapter => {
    const searchableText = [
      chapter.name,
      chapter.translation,
      chapter.summary,
      chapter.number.toString(),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

/**
 * Gets popular chapter search terms
 */
export function getPopularChapterSearchTerms(): string[] {
  return [
    'karma',
    'dharma',
    'yoga',
    'meditation',
    'action',
    'knowledge',
    'devotion',
    'renunciation',
    'wisdom',
    'Arjuna',
  ];
}

/**
 * Gets a chapter by its number
 */
export function getChapterById(chapterNumber: number): Chapter | undefined {
  return chapters.find(chapter => chapter.number === chapterNumber);
}

/**
 * Gets shlokas for a specific chapter
 */
export function getShlokasByChapter(chapterNumber: number): Shloka[] {
  return shlokas.filter(shloka => shloka.chapter === chapterNumber);
}
