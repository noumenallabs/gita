import type { ApiCollection, ApiCollectionDetail, ApiCollectionVerse } from '../types/api';
import { shlokas as localShlokas } from './gita-data';

interface LocalCollectionDef extends ApiCollection {
  verseIds: string[];
}

const LOCAL_COLLECTION_DEFS: LocalCollectionDef[] = [
  {
    id: 1,
    key: 'peace',
    title_en: 'Peace',
    title_hi: 'शांति',
    description_en: 'Verses on stillness of mind, equanimity, and inner serenity.',
    description_hi: null,
    icon_emoji: '☀️',
    sort_order: 1,
    verseIds: ['6.35', '6.5', '5.10', '2.20'],
  },
  {
    id: 2,
    key: 'duty',
    title_en: 'Duty',
    title_hi: 'कर्मयोग',
    description_en: 'Guidance on righteous action and selfless duty without attachment.',
    description_hi: null,
    icon_emoji: '⚖️',
    sort_order: 2,
    verseIds: ['2.47', '3.27', '3.21', '5.10'],
  },
  {
    id: 3,
    key: 'devotion',
    title_en: 'Devotion',
    title_hi: 'भक्ति',
    description_en: 'Offering actions to the Supreme and trusting divine grace.',
    description_hi: null,
    icon_emoji: '💛',
    sort_order: 3,
    verseIds: ['4.7', '4.8', '5.10'],
  },
  {
    id: 4,
    key: 'courage',
    title_en: 'Courage',
    title_hi: 'साहस',
    description_en: 'Steadiness, fearlessness, and strength in the face of adversity.',
    description_hi: null,
    icon_emoji: '🛡️',
    sort_order: 4,
    verseIds: ['2.20', '1.1', '4.7', '6.5'],
  },
  {
    id: 5,
    key: 'mind',
    title_en: 'Mind',
    title_hi: 'मन',
    description_en: 'Mastering restlessness through practice, discipline, and detachment.',
    description_hi: null,
    icon_emoji: '🧘',
    sort_order: 5,
    verseIds: ['6.5', '6.35', '3.27'],
  },
  {
    id: 6,
    key: 'wisdom',
    title_en: 'Wisdom',
    title_hi: 'ज्ञान',
    description_en: 'Timeless insight into the eternal self and righteous living.',
    description_hi: null,
    icon_emoji: '✨',
    sort_order: 6,
    verseIds: ['2.20', '2.47', '3.21', '4.8'],
  },
];

function toApiCollection(def: LocalCollectionDef): ApiCollection {
  return {
    id: def.id,
    key: def.key,
    title_en: def.title_en,
    title_hi: def.title_hi,
    description_en: def.description_en,
    description_hi: def.description_hi,
    icon_emoji: def.icon_emoji,
    sort_order: def.sort_order,
  };
}

export const LOCAL_COLLECTIONS: ApiCollection[] = LOCAL_COLLECTION_DEFS.map(toApiCollection);

export function getLocalCollectionDetail(key: string): ApiCollectionDetail | null {
  const normalizedKey = key.trim().toLowerCase();
  const def = LOCAL_COLLECTION_DEFS.find(c => c.key === normalizedKey);
  if (!def) {
    return null;
  }

  const verses: ApiCollectionVerse[] = [];
  def.verseIds.forEach((id, idx) => {
    const shloka = localShlokas.find(s => s.id === id);
    if (shloka) {
      verses.push({
        chapter_number: shloka.chapter,
        verse_number: shloka.verse,
        slok: shloka.sanskrit,
        transliteration: shloka.transliteration,
        sort_order: idx + 1,
        note: shloka.translations.english,
      });
    }
  });

  return {
    ...toApiCollection(def),
    verses,
  };
}
