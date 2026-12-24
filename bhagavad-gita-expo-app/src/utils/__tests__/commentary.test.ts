import {
  getDefaultScholarIndex,
  getDisplayableCommentaries,
  resolveCommentary,
} from '../commentary';
import type { Commentary } from '../../types';

const makeCommentary = (
  authorKey: string,
  translations: Commentary['translations']
): Commentary => ({
  authorKey,
  author: `Swami ${authorKey}`,
  displayName: authorKey,
  translations,
});

describe('commentary helpers', () => {
  it('prefers englishCommentary over english and hindi and marks language English', () => {
    const c = makeCommentary('Sivananda', {
      englishCommentary: 'English commentary text',
      english: 'English translation text',
      hindi: 'Hindi translation text',
    });
    expect(resolveCommentary(c)).toEqual({
      text: 'English commentary text',
      language: 'English',
    });
  });

  it('falls back to english translation with English badge', () => {
    const c = makeCommentary('Prabhupada', {
      english: 'English translation text',
      hindi: 'Hindi text',
    });
    expect(resolveCommentary(c)).toEqual({
      text: 'English translation text',
      language: 'English',
    });
  });

  it('falls back to hindiCommentary or hindi with Hindi badge', () => {
    const c1 = makeCommentary('Ramsukhdas', {
      hindiCommentary: 'हिंदी टीका',
      hindi: 'हिंदी अनुवाद',
    });
    expect(resolveCommentary(c1)).toEqual({
      text: 'हिंदी टीका',
      language: 'Hindi',
    });

    const c2 = makeCommentary('Tejomayananda', {
      hindi: 'हिंदी अनुवाद',
    });
    expect(resolveCommentary(c2)).toEqual({
      text: 'हिंदी अनुवाद',
      language: 'Hindi',
    });
  });

  it('returns null when no displayable text exists', () => {
    const c = makeCommentary('Empty', { english: '   ' });
    expect(resolveCommentary(c)).toBeNull();
  });

  it('filters out commentaries without displayable text', () => {
    const list = [
      makeCommentary('Empty', {}),
      makeCommentary('Ramsukhdas', { hindi: 'हिंदी' }),
      makeCommentary('Sivananda', { englishCommentary: 'English commentary' }),
    ];
    expect(getDisplayableCommentaries(list).map((c) => c.authorKey)).toEqual([
      'Ramsukhdas',
      'Sivananda',
    ]);
  });

  it('defaults to the first scholar with English commentary', () => {
    const list = [
      makeCommentary('Ramsukhdas', { hindi: 'हिंदी' }),
      makeCommentary('Prabhupada', { english: 'English translation' }),
      makeCommentary('Sivananda', { englishCommentary: 'English commentary' }),
    ];
    expect(getDefaultScholarIndex(list)).toBe(2);
  });

  it('falls back to first English translation, then index 0 for Hindi-only lists', () => {
    const englishOnly = [
      makeCommentary('Ramsukhdas', { hindi: 'हिंदी' }),
      makeCommentary('Prabhupada', { english: 'English translation' }),
    ];
    expect(getDefaultScholarIndex(englishOnly)).toBe(1);

    const hindiOnly = [
      makeCommentary('Ramsukhdas', { hindi: 'हिंदी 1' }),
      makeCommentary('Tejomayananda', { hindi: 'हिंदी 2' }),
    ];
    expect(getDefaultScholarIndex(hindiOnly)).toBe(0);
  });
});
