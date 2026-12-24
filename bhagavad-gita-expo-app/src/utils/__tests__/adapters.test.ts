import { apiVerseToShloka } from '../adapters';
import { shlokas as localShlokas } from '../../data/gita-data';
import type { ApiVerse } from '../../types/api';
import type { Commentary, Shloka } from '../../types';

const TRANSLATOR_NAMES: Record<string, string> = {
  tej: 'Swami Tejomayananda',
  siva: 'Swami Sivananda',
  purohit: 'Shri Purohit Swami',
  chinmay: 'Swami Chinmayananda',
  san: 'Dr. S. Sankaranarayan',
  adi: 'Swami Adidevananda',
  gambir: 'Swami Gambirananda',
  madhav: 'Sri Madhavacharya',
  anand: 'Sri Anandgiri',
  rams: 'Swami Ramsukhdas',
  raman: 'Sri Ramanuja',
  prabhu: 'A.C. Bhaktivedanta Swami Prabhupada',
  abhinav: 'Sri Abhinav Gupta',
  sankar: 'Sri Shankaracharya',
  jaya: 'Sri Jayatritha',
  vallabh: 'Sri Vallabhacharya',
  ms: 'Sri Madhusudan Saraswati',
  srid: 'Sri Sridhara Swami',
  dhan: 'Sri Dhanpati',
  venkat: 'Vedantadeshikacharya Venkatanatha',
  puru: 'Sri Purushottamji',
  neel: 'Sri Neelkanth',
};

const TRANSLATOR_DISPLAY_NAMES: Record<string, string> = {
  tej: 'Tejomayananda',
  siva: 'Sivananda',
  purohit: 'Purohit Swami',
  chinmay: 'Chinmayananda',
  san: 'Sankaranarayan',
  adi: 'Adidevananda',
  gambir: 'Gambirananda',
  madhav: 'Madhavacharya',
  anand: 'Anandgiri',
  rams: 'Ramsukhdas',
  raman: 'Ramanuja',
  prabhu: 'Prabhupada',
  abhinav: 'Abhinav Gupta',
  sankar: 'Shankaracharya',
  jaya: 'Jayatritha',
  vallabh: 'Vallabhacharya',
  ms: 'Madhusudan Saraswati',
  srid: 'Sridhara Swami',
  dhan: 'Dhanpati',
  venkat: 'Venkatanatha',
  puru: 'Purushottamji',
  neel: 'Neelkanth',
};

const ALL_AUTHORS = Object.keys(TRANSLATOR_NAMES);

function referenceLinearApiVerseToShloka(apiVerse: ApiVerse): Shloka {
  const localVerse = localShlokas.find(
    s => s.chapter === apiVerse.chapter_number && s.verse === apiVerse.verse_number
  );
  const commentaries: Commentary[] = [];
  let fallbackWordByWord = apiVerse.word_meanings ?? localVerse?.translations.wordByWord ?? '';
  let fallbackCommentary = localVerse?.translations.commentary ?? '';

  for (const [key, body] of Object.entries(apiVerse.translations ?? {})) {
    if (!body) continue;

    const lowerKey = key.toLowerCase();

    if (lowerKey.endsWith('_wbw') || lowerKey.endsWith('_wb') || lowerKey.includes('word')) {
      if (!fallbackWordByWord) fallbackWordByWord = body;
      continue;
    }

    const isCommentary = lowerKey.endsWith('_co') || lowerKey.includes('commentary');
    if (isCommentary && !fallbackCommentary) {
      fallbackCommentary = body;
    }

    const authorKey = key.split('_')[0] ?? '';
    let existing = commentaries.find(c => c.authorKey === authorKey);

    if (!existing) {
      existing = {
        authorKey,
        author: TRANSLATOR_NAMES[authorKey] ?? authorKey,
        displayName: TRANSLATOR_DISPLAY_NAMES[authorKey] ?? authorKey,
        translations: {},
      };
      commentaries.push(existing);
    }

    if (isCommentary) {
      if (lowerKey.includes('_hi') || lowerKey.includes('hindi')) {
        existing.translations.hindiCommentary = body;
      } else if (lowerKey.includes('_sa') || lowerKey.includes('sanskrit')) {
        existing.translations.sanskritCommentary = body;
      } else {
        existing.translations.englishCommentary = body;
      }
    } else {
      if (lowerKey.includes('_hi') || lowerKey.includes('hindi')) {
        existing.translations.hindi = body;
      } else if (lowerKey.includes('_sa') || lowerKey.includes('sanskrit')) {
        // Sanskrit translation
      } else {
        existing.translations.english = body;
      }
    }
  }

  const findTranslation = (keys: string[]): string => {
    for (const k of keys) {
      if (apiVerse.translations?.[k]) return apiVerse.translations[k];
    }
    return '';
  };

  return {
    id: `${apiVerse.chapter_number}.${apiVerse.verse_number}`,
    chapter: apiVerse.chapter_number,
    verse: apiVerse.verse_number,
    sanskrit: apiVerse.slok ?? '',
    transliteration: apiVerse.transliteration ?? '',
    translations: {
      english: findTranslation([
        'prabhu_en',
        'siva_en',
        'tej_en',
        'purohit_en',
        'gambir_en',
        'adi_en',
      ]),
      hindi: findTranslation(['rams_hi', 'tej_hi']),
      wordByWord: fallbackWordByWord || 'Word-by-word meaning is not available for this verse.',
      commentary: fallbackCommentary || 'Commentary is not available for this verse.',
    },
    commentaries: commentaries.length > 0 ? commentaries : undefined,
  };
}

function buildPayload(
  chapter: number,
  verse: number,
  keysPerAuthor: 2 | 3,
  wordMeanings?: string
): ApiVerse {
  const translations: Record<string, string> = {};

  // Interleave author keys across passes so authors are revisited non-contiguously
  for (const author of ALL_AUTHORS) {
    translations[`${author}_en`] = `${author} English translation for ${chapter}.${verse}`;
  }
  for (const author of ALL_AUTHORS) {
    translations[`${author}_en_co`] = `${author} English commentary for ${chapter}.${verse}`;
  }
  if (keysPerAuthor === 3) {
    for (const author of ALL_AUTHORS) {
      translations[`${author}_hi`] = `${author} Hindi translation for ${chapter}.${verse}`;
    }
  }

  return {
    chapter_number: chapter,
    verse_number: verse,
    slok: `Sanskrit slok ${chapter}.${verse}`,
    transliteration: `Transliteration ${chapter}.${verse}`,
    word_meanings: wordMeanings,
    translations,
  };
}

describe('apiVerseToShloka', () => {
  it('matches the reference linear implementation on 44-key payloads (local hit and miss)', () => {
    const localHit = buildPayload(2, 47, 2);
    const localMiss = buildPayload(2, 48, 2);

    expect(Object.keys(localHit.translations)).toHaveLength(44);
    expect(apiVerseToShloka(localHit)).toEqual(referenceLinearApiVerseToShloka(localHit));
    expect(apiVerseToShloka(localMiss)).toEqual(referenceLinearApiVerseToShloka(localMiss));
  });

  it('matches the reference linear implementation on 66-key payloads (local hit and miss)', () => {
    const localHit = buildPayload(1, 1, 3);
    const localMiss = buildPayload(18, 66, 3, 'sarva-dharman—all varieties of religion');

    expect(Object.keys(localHit.translations)).toHaveLength(66);
    expect(apiVerseToShloka(localHit)).toEqual(referenceLinearApiVerseToShloka(localHit));
    expect(apiVerseToShloka(localMiss)).toEqual(referenceLinearApiVerseToShloka(localMiss));
  });

  it('uses local fallback wordByWord and commentary when present, and falls back otherwise', () => {
    const localSample = localShlokas[0];
    const hitVerse: ApiVerse = {
      chapter_number: localSample.chapter,
      verse_number: localSample.verse,
      slok: 'slok',
      transliteration: 'translit',
      translations: {
        siva_en: 'Sivananda English',
        siva_en_co: 'Sivananda Commentary',
      },
    };

    const hitResult = apiVerseToShloka(hitVerse);
    expect(hitResult.translations.wordByWord).toBe(localSample.translations.wordByWord);
    expect(hitResult.translations.commentary).toBe(localSample.translations.commentary);

    const missVerse: ApiVerse = {
      chapter_number: 99,
      verse_number: 99,
      slok: 'slok',
      transliteration: null,
      translations: {
        siva_en: 'Sivananda English',
        siva_en_co: 'First commentary body',
        tej_en_co: 'Second commentary body',
      },
    };

    const missResult = apiVerseToShloka(missVerse);
    expect(missResult.translations.wordByWord).toBe(
      'Word-by-word meaning is not available for this verse.'
    );
    expect(missResult.translations.commentary).toBe('First commentary body');
    expect(missResult.transliteration).toBe('');
  });

  it('returns commentaries: undefined when translations are empty, undefined, or blank', () => {
    const emptyTranslations: ApiVerse = {
      chapter_number: 99,
      verse_number: 1,
      slok: 'slok',
      transliteration: 'translit',
      translations: {},
    };
    const blankValues: ApiVerse = {
      chapter_number: 99,
      verse_number: 2,
      slok: 'slok',
      transliteration: 'translit',
      translations: {
        prabhu_en: '',
        siva_en_co: '',
      },
    };
    const undefinedTranslations = {
      chapter_number: 99,
      verse_number: 3,
      slok: 'slok',
      transliteration: 'translit',
      translations: undefined,
    } as unknown as ApiVerse;

    expect(apiVerseToShloka(emptyTranslations).commentaries).toBeUndefined();
    expect(apiVerseToShloka(blankValues).commentaries).toBeUndefined();
    expect(apiVerseToShloka(undefinedTranslations).commentaries).toBeUndefined();
    expect(apiVerseToShloka(emptyTranslations)).toEqual(
      referenceLinearApiVerseToShloka(emptyTranslations)
    );
    expect(apiVerseToShloka(undefinedTranslations)).toEqual(
      referenceLinearApiVerseToShloka(undefinedTranslations)
    );
  });

  it('handles word-by-word keys without inserting into commentaries and respects precedence', () => {
    const verseWithWbwKeys: ApiVerse = {
      chapter_number: 99,
      verse_number: 4,
      slok: 'slok',
      transliteration: 'translit',
      translations: {
        prabhu_wbw: 'wbw from _wbw',
        siva_wb: 'wbw from _wb',
        tej_word_en: 'wbw from word',
      },
    };

    const result = apiVerseToShloka(verseWithWbwKeys);
    expect(result.translations.wordByWord).toBe('wbw from _wbw');
    expect(result.commentaries).toBeUndefined();
    expect(result).toEqual(referenceLinearApiVerseToShloka(verseWithWbwKeys));

    const verseWithExplicitWordMeanings: ApiVerse = {
      ...verseWithWbwKeys,
      word_meanings: 'explicit word meanings',
    };
    expect(apiVerseToShloka(verseWithExplicitWordMeanings).translations.wordByWord).toBe(
      'explicit word meanings'
    );
  });

  it('preserves first-seen author order, merges interleaved keys, and handles unknown authors', () => {
    const verse: ApiVerse = {
      chapter_number: 99,
      verse_number: 5,
      slok: 'slok',
      transliteration: 'translit',
      translations: {
        custom_en: 'Custom English',
        siva_hi_co: 'Sivananda Hindi commentary',
        prabhu_en: 'Prabhupada English',
        custom_sa_commentary: 'Custom Sanskrit commentary',
        siva_en: 'Sivananda English',
        siva_hi: 'Sivananda Hindi',
        prabhu_en_co: 'Prabhupada English commentary',
        custom_sa: 'Custom Sanskrit translation (ignored field)',
      },
    };

    const result = apiVerseToShloka(verse);
    expect(result).toEqual(referenceLinearApiVerseToShloka(verse));
    expect(result.commentaries?.map(c => c.authorKey)).toEqual(['custom', 'siva', 'prabhu']);
    expect(result.commentaries?.[0]).toEqual({
      authorKey: 'custom',
      author: 'custom',
      displayName: 'custom',
      translations: {
        english: 'Custom English',
        sanskritCommentary: 'Custom Sanskrit commentary',
      },
    });
    expect(result.commentaries?.[1]).toEqual({
      authorKey: 'siva',
      author: 'Swami Sivananda',
      displayName: 'Sivananda',
      translations: {
        hindiCommentary: 'Sivananda Hindi commentary',
        english: 'Sivananda English',
        hindi: 'Sivananda Hindi',
      },
    });
    expect(result.translations.commentary).toBe('Sivananda Hindi commentary');
  });
});
