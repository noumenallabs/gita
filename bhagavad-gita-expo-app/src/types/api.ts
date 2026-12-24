export interface ApiChapter {
  chapter_number: number;
  name_sanskrit: string;
  name_en: string;
  name_hi: string | null;
  transliteration: string | null;
  meaning_en: string | null;
  meaning_hi: string | null;
  summary_en: string | null;
  summary_hi: string | null;
  verses_count: number;
}

export interface ApiVerse {
  chapter_number: number;
  verse_number: number;
  slok: string;
  transliteration: string | null;
  word_meanings?: string;
  translations: Record<string, string>;
}

export interface ApiVerseListItem {
  id: number;
  chapter_number: number;
  verse_number: number;
  slok: string;
  transliteration: string | null;
}

export interface ApiChapterWithVerses extends ApiChapter {
  verses: ApiVerse[];
}

export interface ApiPaginatedVerses {
  chapter_number: number;
  page: number;
  limit: number;
  total: number;
  verses: ApiVerseListItem[];
}

export interface ApiTranslator {
  id: number;
  key: string;
  name_en: string;
  name_hi: string | null;
  description_en: string | null;
  description_hi: string | null;
  language: string;
  tradition: string | null;
  era: string | null;
  sort_order: number;
  is_active: number;
}

export interface ApiCollection {
  id: number;
  key: string;
  title_en: string;
  title_hi: string | null;
  description_en: string | null;
  description_hi: string | null;
  icon_emoji: string | null;
  sort_order: number;
}

export interface ApiCollectionVerse {
  chapter_number: number;
  verse_number: number;
  slok: string;
  transliteration: string | null;
  sort_order: number;
  note: string | null;
}

export interface ApiCollectionDetail extends ApiCollection {
  verses: ApiCollectionVerse[];
}

export interface ApiMilestone {
  id: number;
  key: string;
  title_en: string;
  title_hi: string | null;
  icon_emoji: string | null;
  description_en: string | null;
  description_hi: string | null;
  xp_reward: number;
  unlock_condition: string;
  sort_order: number;
}

export interface ApiSearchResult {
  chapter_number: number;
  verse_number: number;
  slok: string;
  text: string | null;
}

export interface ApiDailyVerse {
  date: string;
  verse: ApiVerse;
}

export type ApiRandomVerse = ApiVerse;

export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    status: number;
  };
}
