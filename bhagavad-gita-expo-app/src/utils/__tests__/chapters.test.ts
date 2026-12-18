import summary from '../../data/summary.json';
import { CHAPTER_VERSE_COUNTS, TOTAL_CHAPTERS, getVerseNavigation } from '../chapters';

describe('Chapter Verse Navigation Utils', () => {
  describe('CHAPTER_VERSE_COUNTS', () => {
    it('contains canonical verse counts for all 18 chapters matching summary.json', () => {
      expect(Object.keys(CHAPTER_VERSE_COUNTS)).toHaveLength(TOTAL_CHAPTERS);
      expect(CHAPTER_VERSE_COUNTS[1]).toBe(47);
      expect(CHAPTER_VERSE_COUNTS[2]).toBe(72);
      expect(CHAPTER_VERSE_COUNTS[18]).toBe(78);

      for (const stat of summary.chapterStats) {
        expect(CHAPTER_VERSE_COUNTS[stat.chapter]).toBe(stat.verses);
      }

      const totalVerses = Object.values(CHAPTER_VERSE_COUNTS).reduce(
        (sum, count) => sum + count,
        0
      );
      expect(totalVerses).toBe(701);
    });
  });

  describe('getVerseNavigation', () => {
    it('steps forward and backward within the same chapter', () => {
      const result = getVerseNavigation(2, 47);

      expect(result).toEqual({
        prev: { chapter: 2, verse: 46 },
        next: { chapter: 2, verse: 48 },
        totalVerses: 72,
        isValid: true,
      });
    });

    it('crosses forward from the last verse of a chapter to verse 1 of the next chapter', () => {
      expect(getVerseNavigation(1, 47)).toEqual({
        prev: { chapter: 1, verse: 46 },
        next: { chapter: 2, verse: 1 },
        totalVerses: 47,
        isValid: true,
      });

      expect(getVerseNavigation(2, 72)).toEqual({
        prev: { chapter: 2, verse: 71 },
        next: { chapter: 3, verse: 1 },
        totalVerses: 72,
        isValid: true,
      });

      expect(getVerseNavigation(17, 28)).toEqual({
        prev: { chapter: 17, verse: 27 },
        next: { chapter: 18, verse: 1 },
        totalVerses: 28,
        isValid: true,
      });
    });

    it('crosses backward from verse 1 of a chapter to the last verse of the previous chapter', () => {
      expect(getVerseNavigation(2, 1)).toEqual({
        prev: { chapter: 1, verse: 47 },
        next: { chapter: 2, verse: 2 },
        totalVerses: 72,
        isValid: true,
      });

      expect(getVerseNavigation(3, 1)).toEqual({
        prev: { chapter: 2, verse: 72 },
        next: { chapter: 3, verse: 2 },
        totalVerses: 43,
        isValid: true,
      });

      expect(getVerseNavigation(18, 1)).toEqual({
        prev: { chapter: 17, verse: 28 },
        next: { chapter: 18, verse: 2 },
        totalVerses: 78,
        isValid: true,
      });
    });

    it('returns null for prev at verse 1.1', () => {
      expect(getVerseNavigation(1, 1)).toEqual({
        prev: null,
        next: { chapter: 1, verse: 2 },
        totalVerses: 47,
        isValid: true,
      });
    });

    it('returns null for next at verse 18.78', () => {
      expect(getVerseNavigation(18, 78)).toEqual({
        prev: { chapter: 18, verse: 77 },
        next: null,
        totalVerses: 78,
        isValid: true,
      });
    });

    it('prefers chapterList counts when provided and falls back to static counts', () => {
      const customChapters = [
        { number: 1, verses: 46 },
        { number: 2, verses: 72 },
      ];

      expect(getVerseNavigation(2, 1, customChapters)).toEqual({
        prev: { chapter: 1, verse: 46 },
        next: { chapter: 2, verse: 2 },
        totalVerses: 72,
        isValid: true,
      });

      // Falls back to static counts for chapters not present in customChapters
      expect(getVerseNavigation(3, 1, customChapters)).toEqual({
        prev: { chapter: 2, verse: 72 },
        next: { chapter: 3, verse: 2 },
        totalVerses: 43,
        isValid: true,
      });
    });

    it('returns invalid navigation state for out-of-range verses and malformed inputs', () => {
      expect(getVerseNavigation(1, 48)).toEqual({
        prev: null,
        next: null,
        totalVerses: 47,
        isValid: false,
      });

      expect(getVerseNavigation(2, 0)).toEqual({
        prev: null,
        next: null,
        totalVerses: 72,
        isValid: false,
      });

      expect(getVerseNavigation(2, -3)).toEqual({
        prev: null,
        next: null,
        totalVerses: 72,
        isValid: false,
      });

      expect(getVerseNavigation(0, 1)).toEqual({
        prev: null,
        next: null,
        totalVerses: 0,
        isValid: false,
      });

      expect(getVerseNavigation(19, 1)).toEqual({
        prev: null,
        next: null,
        totalVerses: 0,
        isValid: false,
      });

      expect(getVerseNavigation(NaN, NaN)).toEqual({
        prev: null,
        next: null,
        totalVerses: 0,
        isValid: false,
      });

      expect(getVerseNavigation(2, 1.5)).toEqual({
        prev: null,
        next: null,
        totalVerses: 72,
        isValid: false,
      });
    });
  });
});
