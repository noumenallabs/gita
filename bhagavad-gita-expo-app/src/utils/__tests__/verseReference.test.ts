import { CHAPTER_VERSE_COUNTS, getChapterVerseCount, parseVerseReference } from '../verseReference';
import type { Chapter } from '../../types';

describe('verseReference', () => {
  const sampleChapters: Chapter[] = [
    {
      number: 1,
      name: 'Arjuna Vishada Yoga',
      translation: "The Yoga of Arjuna's Dejection",
      verses: 47,
      summary: 'Summary 1',
    },
    {
      number: 2,
      name: 'Sankhya Yoga',
      translation: 'The Yoga of Knowledge',
      verses: 72,
      summary: 'Summary 2',
    },
  ];

  describe('parseVerseReference', () => {
    it('parses dot-separated chapter.verse references', () => {
      expect(parseVerseReference('2.47', sampleChapters)).toEqual({
        kind: 'valid',
        chapter: 2,
        verse: 47,
        maxVerses: 72,
      });
    });

    it('parses colon-separated chapter:verse references with whitespace', () => {
      expect(parseVerseReference('  2 : 47  ', sampleChapters)).toEqual({
        kind: 'valid',
        chapter: 2,
        verse: 47,
        maxVerses: 72,
      });
    });

    it('falls back to canonical verse counts for chapters beyond loaded subset', () => {
      expect(parseVerseReference('18.66', sampleChapters)).toEqual({
        kind: 'valid',
        chapter: 18,
        verse: 66,
        maxVerses: CHAPTER_VERSE_COUNTS[18],
      });
    });

    it('rejects chapters outside 1–18', () => {
      const zero = parseVerseReference('0.1', sampleChapters);
      expect(zero.kind).toBe('invalid');
      if (zero.kind === 'invalid') {
        expect(zero.reason).toContain('1 and 18');
      }

      const tooHigh = parseVerseReference('19.1', sampleChapters);
      expect(tooHigh.kind).toBe('invalid');
      if (tooHigh.kind === 'invalid') {
        expect(tooHigh.reason).toContain('1 and 18');
      }
    });

    it('rejects verses outside the chapter verse count', () => {
      const zeroVerse = parseVerseReference('2.0', sampleChapters);
      expect(zeroVerse.kind).toBe('invalid');
      if (zeroVerse.kind === 'invalid') {
        expect(zeroVerse.reason).toBe('Chapter 2 has 72 verses.');
      }

      const tooHighVerse = parseVerseReference('2.73', sampleChapters);
      expect(tooHighVerse.kind).toBe('invalid');
      if (tooHighVerse.kind === 'invalid') {
        expect(tooHighVerse.reason).toBe('Chapter 2 has 72 verses.');
      }
    });

    it('returns none for keyword queries and partial inputs', () => {
      expect(parseVerseReference('karma', sampleChapters)).toEqual({ kind: 'none' });
      expect(parseVerseReference('duty', sampleChapters)).toEqual({ kind: 'none' });
      expect(parseVerseReference('2', sampleChapters)).toEqual({ kind: 'none' });
      expect(parseVerseReference('2.', sampleChapters)).toEqual({ kind: 'none' });
      expect(parseVerseReference('', sampleChapters)).toEqual({ kind: 'none' });
    });
  });

  describe('getChapterVerseCount', () => {
    it('returns null for out-of-range chapters', () => {
      expect(getChapterVerseCount(0)).toBeNull();
      expect(getChapterVerseCount(19)).toBeNull();
    });

    it('prefers loaded chapter metadata over canonical fallback', () => {
      const custom: Chapter[] = [
        { number: 13, name: 'Test', translation: 'Test', verses: 34, summary: '' },
      ];
      expect(getChapterVerseCount(13, custom)).toBe(34);
    });
  });
});
