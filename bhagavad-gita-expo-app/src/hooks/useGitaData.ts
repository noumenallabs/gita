import { useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import * as api from '../services/api';
import {
  apiChapterToChapter,
  apiVerseToShloka,
  apiVerseListItemToShloka,
} from '../utils/adapters';
import type { Chapter, Shloka } from '../types';
import type { ApiSearchResult } from '../types/api';
import { chapters as localChapters, shlokas as localShlokas } from '../data/gita-data';
import { getDailyShloka } from '../utils/dailyShloka';

export class OfflineDataUnavailableError extends Error {
  readonly code: 'OFFLINE_VERSE_UNAVAILABLE' | 'OFFLINE_CHAPTER_UNAVAILABLE';
  readonly chapter: number;
  readonly verse?: number;

  constructor(
    code: 'OFFLINE_VERSE_UNAVAILABLE' | 'OFFLINE_CHAPTER_UNAVAILABLE',
    chapter: number,
    verse?: number
  ) {
    const message =
      code === 'OFFLINE_VERSE_UNAVAILABLE'
        ? `Verse ${chapter}.${verse} is not available offline.`
        : `Chapter ${chapter} is not available offline.`;
    super(message);
    this.name = 'OfflineDataUnavailableError';
    this.code = code;
    this.chapter = chapter;
    this.verse = verse;
  }
}

interface FallbackEnvelope<T> {
  value: T;
  isOfflineFallback: boolean;
}

export interface ChapterWithVerses extends Omit<Chapter, 'verses'> {
  verses: Shloka[];
  verseCount: number;
}

export const queryKeys = {
  chapters: ['chapters'] as const,
  chapter: (num: number) => ['chapter', num] as const,
  chapterVerses: (num: number) => ['chapterVerses', num] as const,
  verse: (ch: number, v: number) => ['verse', ch, v] as const,
  search: (query: string) => ['search', query] as const,
  dailyVerse: ['dailyVerse'] as const,
  randomVerse: ['randomVerse'] as const,
  translators: ['translators'] as const,
  collections: ['collections'] as const,
  collection: (key: string) => ['collection', key] as const,
  milestones: ['milestones'] as const,
};

export function useChapters() {
  const query = useQuery<FallbackEnvelope<Chapter[]>, Error>({
    queryKey: queryKeys.chapters,
    queryFn: async () => {
      try {
        const chapters = await api.fetchChapters();
        return {
          value: chapters.map(apiChapterToChapter),
          isOfflineFallback: false,
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to local data:', e);
        return {
          value: localChapters,
          isOfflineFallback: true,
        };
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
  });

  return {
    ...query,
    data: query.data?.value,
    isOfflineFallback: query.data?.isOfflineFallback ?? false,
  };
}

export function useChapter(chapterNum: number) {
  return useQuery<ChapterWithVerses, Error>({
    queryKey: queryKeys.chapter(chapterNum),
    queryFn: async () => {
      try {
        const data = await api.fetchChapter(chapterNum, true);
        const chapter = apiChapterToChapter(data);
        return {
          number: chapter.number,
          name: chapter.name,
          translation: chapter.translation,
          summary: chapter.summary,
          verseCount: chapter.verses,
          verses: data.verses.map(apiVerseToShloka),
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to local data:', e);
        const chapter = localChapters.find(c => c.number === chapterNum);
        if (!chapter) {
          throw new OfflineDataUnavailableError('OFFLINE_CHAPTER_UNAVAILABLE', chapterNum);
        }
        const verses = localShlokas.filter(s => s.chapter === chapterNum);
        return { ...chapter, verses, verseCount: verses.length };
      }
    },
    retry: (failureCount, error) => {
      if (error instanceof OfflineDataUnavailableError) {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 1000 * 60 * 60,
    enabled: Number.isFinite(chapterNum) && chapterNum >= 1 && chapterNum <= 18,
  });
}

export function useChapterVerses(chapterNum: number) {
  return useInfiniteQuery({
    queryKey: queryKeys.chapterVerses(chapterNum),
    queryFn: async ({ pageParam }) => {
      try {
        const data = await api.fetchChapterVerses(chapterNum, pageParam, 50);
        return {
          verses: data.verses.map(apiVerseListItemToShloka),
          nextPage: pageParam * 50 < data.total ? pageParam + 1 : undefined,
          total: data.total,
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to local data:', e);
        const verses = localShlokas.filter(s => s.chapter === chapterNum);
        return {
          verses: verses,
          nextPage: undefined,
          total: verses.length,
        };
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 1000 * 60 * 60,
    enabled: chapterNum >= 1 && chapterNum <= 18,
  });
}

export function useVerse(chapterNum: number, verseNum: number) {
  const query = useQuery<FallbackEnvelope<Shloka>, Error>({
    queryKey: queryKeys.verse(chapterNum, verseNum),
    queryFn: async () => {
      try {
        const verse = await api.fetchVerse(chapterNum, verseNum);
        return {
          value: apiVerseToShloka(verse),
          isOfflineFallback: false,
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to local data:', e);
        const localVerse = localShlokas.find(
          s => s.chapter === chapterNum && s.verse === verseNum
        );
        if (!localVerse) {
          throw new OfflineDataUnavailableError('OFFLINE_VERSE_UNAVAILABLE', chapterNum, verseNum);
        }
        return {
          value: localVerse,
          isOfflineFallback: true,
        };
      }
    },
    retry: (failureCount, error) => {
      if (error instanceof OfflineDataUnavailableError) {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 1000 * 60 * 60,
    enabled:
      Number.isFinite(chapterNum) &&
      chapterNum >= 1 &&
      chapterNum <= 18 &&
      Number.isFinite(verseNum) &&
      verseNum >= 1,
  });

  return {
    ...query,
    data: query.data?.value,
    isOfflineFallback: query.data?.isOfflineFallback ?? false,
  };
}

export function useDailyVerse() {
  const query = useQuery<FallbackEnvelope<{ date: string; verse: Shloka }>, Error>({
    queryKey: queryKeys.dailyVerse,
    queryFn: async () => {
      try {
        const data = await api.fetchDailyVerse();
        return {
          value: {
            date: data.date,
            verse: apiVerseToShloka(data.verse),
          },
          isOfflineFallback: false,
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to local data:', e);
        const today = new Date();
        return {
          value: {
            date: today.toISOString().split('T')[0],
            verse: getDailyShloka(localShlokas, today),
          },
          isOfflineFallback: true,
        };
      }
    },
    staleTime: 1000 * 60 * 60,
    refetchInterval: 1000 * 60 * 60,
  });

  return {
    ...query,
    data: query.data?.value,
    isOfflineFallback: query.data?.isOfflineFallback ?? false,
  };
}

export function useRandomVerse() {
  return useQuery<Shloka, Error>({
    queryKey: queryKeys.randomVerse,
    queryFn: async () => {
      try {
        const verse = await api.fetchRandomVerse();
        return apiVerseToShloka(verse);
      } catch (e) {
        console.warn('API fetch failed, falling back to local data:', e);
        const rand = Math.floor(Math.random() * localShlokas.length);
        return localShlokas[rand];
      }
    },
    staleTime: Infinity,
    enabled: false,
  });
}

export function useSearchVerses(query: string) {
  return useQuery<{ results: ApiSearchResult[]; count: number }, Error>({
    queryKey: queryKeys.search(query),
    queryFn: async () => {
      try {
        const data = await api.searchVerses(query, 30, 0);
        return { results: data.results, count: data.count };
      } catch (e) {
        console.warn('API fetch failed, falling back to local search data:', e);
        const lowerQuery = query.toLowerCase();
        const localMatches = localShlokas.filter(s => 
          s.sanskrit.toLowerCase().includes(lowerQuery) || 
          s.translations.english.toLowerCase().includes(lowerQuery)
        ).slice(0, 30);
        return { 
          results: localMatches.map(s => ({
            chapter_number: s.chapter,
            verse_number: s.verse,
            slok: s.sanskrit,
            text: s.translations.english
          })), 
          count: localMatches.length 
        };
      }
    },
    staleTime: 1000 * 60 * 5,
    enabled: query.trim().length >= 2,
  });
}

export function useTranslators() {
  return useQuery({
    queryKey: queryKeys.translators,
    queryFn: async () => {
      try {
        return await api.fetchTranslators();
      } catch (e) {
        console.warn('API fetch failed for translators:', e);
        return [];
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export function useCollections() {
  return useQuery({
    queryKey: queryKeys.collections,
    queryFn: async () => {
      try {
        return await api.fetchCollections();
      } catch (e) {
        console.warn('API fetch failed for collections:', e);
        return [];
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export function useCollection(key: string) {
  return useQuery({
    queryKey: queryKeys.collection(key),
    queryFn: async () => {
      try {
        return await api.fetchCollection(key);
      } catch (e) {
        console.warn('API fetch failed for collection detail:', e);
        return { verses: [], id: 0, key, title_en: 'Offline', sort_order: 0, icon_emoji: null, title_hi: null, description_en: null, description_hi: null };
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
    enabled: !!key,
  });
}

export function usePrefetchChapter() {
  const queryClient = useQueryClient();

  return (chapterNum: number) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.chapter(chapterNum),
      queryFn: async () => {
        const data = await api.fetchChapter(chapterNum, true);
        return {
          ...apiChapterToChapter(data),
          verses: data.verses.map(apiVerseToShloka),
        };
      },
      staleTime: 1000 * 60 * 60,
    });
  };
}
