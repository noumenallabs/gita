import {
  CHAPTER_VERSE_COUNTS,
  TOTAL_CHAPTERS,
  getChapterVerseCount,
  getNextVerse,
  getPreviousVerse,
  isValidVerseRef,
  parseVerseRouteParam,
} from '../verseNavigation';

describe('verseNavigation', () => {
  describe('CHAPTER_VERSE_COUNTS', () => {
    it('defines canonical counts for all 18 chapters totaling 701 verses', () => {
      const expected = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];
      expect(Object.keys(CHAPTER_VERSE_COUNTS)).toHaveLength(TOTAL_CHAPTERS);
      expected.forEach((count, index) => {
        expect(getChapterVerseCount(index + 1)).toBe(count);
      });
      const total = Object.values(CHAPTER_VERSE_COUNTS).reduce((sum, n) => sum + n, 0);
      expect(total).toBe(701);
    });

    it('returns undefined for invalid chapters', () => {
      expect(getChapterVerseCount(0)).toBeUndefined();
      expect(getChapterVerseCount(19)).toBeUndefined();
      expect(getChapterVerseCount(-1)).toBeUndefined();
      expect(getChapterVerseCount(1.5)).toBeUndefined();
      expect(getChapterVerseCount(Number.NaN)).toBeUndefined();
    });
  });

  describe('isValidVerseRef', () => {
    it('accepts boundary and interior verses', () => {
      expect(isValidVerseRef(1, 1)).toBe(true);
      expect(isValidVerseRef(1, 47)).toBe(true);
      expect(isValidVerseRef(2, 47)).toBe(true);
      expect(isValidVerseRef(18, 78)).toBe(true);
    });

    it('rejects out-of-range and non-integer references', () => {
      expect(isValidVerseRef(0, 1)).toBe(false);
      expect(isValidVerseRef(19, 1)).toBe(false);
      expect(isValidVerseRef(1, 0)).toBe(false);
      expect(isValidVerseRef(1, 48)).toBe(false);
      expect(isValidVerseRef(18, 79)).toBe(false);
      expect(isValidVerseRef(2, 1.5)).toBe(false);
      expect(isValidVerseRef(Number.NaN, 1)).toBe(false);
    });
  });

  describe('parseVerseRouteParam', () => {
    it('parses valid route params', () => {
      expect(parseVerseRouteParam('2-47')).toEqual({ chapter: 2, verse: 47 });
      expect(parseVerseRouteParam('1-1')).toEqual({ chapter: 1, verse: 1 });
      expect(parseVerseRouteParam('18-78')).toEqual({ chapter: 18, verse: 78 });
      expect(parseVerseRouteParam(['2-47'])).toEqual({ chapter: 2, verse: 47 });
    });

    it('rejects malformed or out-of-bounds route params', () => {
      expect(parseVerseRouteParam('invalid')).toBeNull();
      expect(parseVerseRouteParam('1-99')).toBeNull();
      expect(parseVerseRouteParam('99-99')).toBeNull();
      expect(parseVerseRouteParam('0-1')).toBeNull();
      expect(parseVerseRouteParam('1-0')).toBeNull();
      expect(parseVerseRouteParam('2-47-1')).toBeNull();
      expect(parseVerseRouteParam('2.5-1')).toBeNull();
      expect(parseVerseRouteParam('')).toBeNull();
      expect(parseVerseRouteParam(undefined)).toBeNull();
    });
  });

  describe('getNextVerse and getPreviousVerse', () => {
    it('steps within a chapter', () => {
      expect(getPreviousVerse(2, 47)).toEqual({
        chapter: 2,
        verse: 46,
        route: '/verse/2-46',
        label: '2.46',
        isChapterRollover: false,
      });
      expect(getNextVerse(2, 47)).toEqual({
        chapter: 2,
        verse: 48,
        route: '/verse/2-48',
        label: '2.48',
        isChapterRollover: false,
      });
    });

    it('rolls across chapter boundaries cleanly', () => {
      expect(getNextVerse(1, 47)).toEqual({
        chapter: 2,
        verse: 1,
        route: '/verse/2-1',
        label: 'Ch. 2.1',
        isChapterRollover: true,
      });
      expect(getPreviousVerse(2, 1)).toEqual({
        chapter: 1,
        verse: 47,
        route: '/verse/1-47',
        label: 'Ch. 1.47',
        isChapterRollover: true,
      });
      expect(getNextVerse(17, 28)).toEqual({
        chapter: 18,
        verse: 1,
        route: '/verse/18-1',
        label: 'Ch. 18.1',
        isChapterRollover: true,
      });
    });

    it('stops cleanly at 1.1 and 18.78', () => {
      expect(getPreviousVerse(1, 1)).toBeNull();
      expect(getNextVerse(18, 78)).toBeNull();
    });

    it('returns null for invalid references', () => {
      expect(getPreviousVerse(99, 1)).toBeNull();
      expect(getNextVerse(1, 99)).toBeNull();
    });
  });
});
