import translatorsData from '../../data/translators.json';
import { apiVerseToShloka } from '../adapters';
import type { ApiVerse } from '../../types/api';

describe('adapters shared commentator map', () => {
  it('loads all 22 commentator entries from src/data/translators.json', () => {
    expect(Object.keys(translatorsData)).toHaveLength(22);
    expect(translatorsData.prabhu).toBe('A.C. Bhaktivedanta Swami Prabhupada');
    expect(translatorsData.sankar).toBe('Sri Shankaracharya');
    expect(translatorsData.tej).toBe('Swami Tejomayananda');
    expect(translatorsData.neel).toBe('Sri Neelkanth');
  });

  it('maps every commentator key in apiVerseToShloka using translators.json', () => {
    const translations: Record<string, string> = {};
    for (const key of Object.keys(translatorsData)) {
      translations[`${key}_en`] = `Sample translation by ${key}`;
    }

    const apiVerse: ApiVerse = {
      id: '2.47',
      chapter_number: 2,
      verse_number: 47,
      slok: 'कर्मण्येवाधिकारस्ते',
      transliteration: 'karmany evadhikaras te',
      word_meanings: null,
      translations,
    };

    const shloka = apiVerseToShloka(apiVerse);
    expect(shloka.commentaries).toHaveLength(22);

    for (const [key, expectedAuthor] of Object.entries(translatorsData)) {
      const commentary = shloka.commentaries?.find(c => c.authorKey === key);
      expect(commentary).toBeDefined();
      expect(commentary?.author).toBe(expectedAuthor);
    }
  });

  it('falls back to authorKey for unknown commentators', () => {
    const apiVerse: ApiVerse = {
      id: '1.1',
      chapter_number: 1,
      verse_number: 1,
      slok: '',
      transliteration: '',
      word_meanings: null,
      translations: {
        unknown_en: 'Unknown translator text',
      },
    };

    const shloka = apiVerseToShloka(apiVerse);
    expect(shloka.commentaries).toEqual([
      {
        authorKey: 'unknown',
        author: 'unknown',
        displayName: 'unknown',
        translations: {
          english: 'Unknown translator text',
        },
      },
    ]);
  });
});
