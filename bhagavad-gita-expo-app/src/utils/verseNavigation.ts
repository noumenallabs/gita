export interface VerseRef {
  chapter: number;
  verse: number;
}

export interface VerseNavTarget extends VerseRef {
  route: `/verse/${number}-${number}`;
  label: string;
  isChapterRollover: boolean;
}

export const TOTAL_CHAPTERS = 18;

/**
 * Canonical Bhagavad Gita verse counts for chapters 1 through 18 (701 verses total).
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

const STRICT_VERSE_PARAM_REGEX = /^[1-9]\d*-[1-9]\d*$/;

export function getChapterVerseCount(chapter: number): number | undefined {
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > TOTAL_CHAPTERS) {
    return undefined;
  }
  return CHAPTER_VERSE_COUNTS[chapter];
}

export function isValidVerseRef(chapter: number, verse: number): boolean {
  const maxVerse = getChapterVerseCount(chapter);
  if (maxVerse === undefined) {
    return false;
  }
  return Number.isInteger(verse) && verse >= 1 && verse <= maxVerse;
}

export function parseVerseRouteParam(id: string | string[] | undefined): VerseRef | null {
  const raw = Array.isArray(id) ? id[0] : id;
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (!STRICT_VERSE_PARAM_REGEX.test(trimmed)) {
    return null;
  }
  const [chapterStr, verseStr] = trimmed.split('-');
  const chapter = Number(chapterStr);
  const verse = Number(verseStr);
  if (!isValidVerseRef(chapter, verse)) {
    return null;
  }
  return { chapter, verse };
}

export function getPreviousVerse(chapter: number, verse: number): VerseNavTarget | null {
  if (!isValidVerseRef(chapter, verse)) {
    return null;
  }
  if (verse > 1) {
    const prevVerse = verse - 1;
    return {
      chapter,
      verse: prevVerse,
      route: `/verse/${chapter}-${prevVerse}`,
      label: `${chapter}.${prevVerse}`,
      isChapterRollover: false,
    };
  }
  if (chapter > 1) {
    const prevChapter = chapter - 1;
    const prevVerse = CHAPTER_VERSE_COUNTS[prevChapter];
    return {
      chapter: prevChapter,
      verse: prevVerse,
      route: `/verse/${prevChapter}-${prevVerse}`,
      label: `Ch. ${prevChapter}.${prevVerse}`,
      isChapterRollover: true,
    };
  }
  return null;
}

export function getNextVerse(chapter: number, verse: number): VerseNavTarget | null {
  if (!isValidVerseRef(chapter, verse)) {
    return null;
  }
  const maxVerse = CHAPTER_VERSE_COUNTS[chapter];
  if (verse < maxVerse) {
    const nextVerse = verse + 1;
    return {
      chapter,
      verse: nextVerse,
      route: `/verse/${chapter}-${nextVerse}`,
      label: `${chapter}.${nextVerse}`,
      isChapterRollover: false,
    };
  }
  if (chapter < TOTAL_CHAPTERS) {
    const nextChapter = chapter + 1;
    return {
      chapter: nextChapter,
      verse: 1,
      route: `/verse/${nextChapter}-1`,
      label: `Ch. ${nextChapter}.1`,
      isChapterRollover: true,
    };
  }
  return null;
}
