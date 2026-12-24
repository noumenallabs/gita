import { useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import * as api from '../services/api';
import {
  apiChapterToChapter,
  apiVerseToShloka,
  apiVerseListItemToShloka,
} from '../utils/adapters';
import type { Chapter, Shloka } from '../types';
import type { ApiSearchResult } from '../types/api';
import {
  getOfflineChapters,
  getOfflineChapter,
  getOfflineChapterVerses,
  getOfflineVerse,
  getOfflineDailyVerse,
  getOfflineRandomVerse,
  searchOfflineVerses,
} from '../data/offlineData';

function isApiConfigured(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_API_URL?.trim());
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
  return useQuery<Chapter[], Error>({
    queryKey: queryKeys.chapters,
    queryFn: async () => {
      if (!isApiConfigured()) {
        return getOfflineChapters();
      }
      try {
        const chapters = await api.fetchChapters();
        return chapters.map(apiChapterToChapter);
      } catch (e) {
        console.warn('API fetch failed, falling back to bundled offline data:', e);
        return getOfflineChapters();
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
    networkMode: 'always',
  });
}

function getOfflineChapterWithVerses(chapterNum: number): ChapterWithVerses {
  const chapter = getOfflineChapter(chapterNum);
  if (!chapter) {
    throw new Error(`Chapter ${chapterNum} not found in offline dataset`);
  }
  const verses = getOfflineChapterVerses(chapterNum);
  return {
    number: chapter.number,
    name: chapter.name,
    translation: chapter.translation,
    summary: chapter.summary,
    verses,
    verseCount: chapter.verses,
  };
}

export function useChapter(chapterNum: number) {
  return useQuery<ChapterWithVerses, Error>({
    queryKey: queryKeys.chapter(chapterNum),
    queryFn: async () => {
      if (!isApiConfigured()) {
        return getOfflineChapterWithVerses(chapterNum);
      }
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
        console.warn('API fetch failed, falling back to bundled offline data:', e);
        return getOfflineChapterWithVerses(chapterNum);
      }
    },
    staleTime: 1000 * 60 * 60,
    enabled: chapterNum >= 1 && chapterNum <= 18,
    networkMode: 'always',
  });
}

function getOfflineChapterVersesPage(chapterNum: number, pageParam: number, limit = 50) {
  const allVerses = getOfflineChapterVerses(chapterNum);
  const start = (pageParam - 1) * limit;
  const pageVerses = allVerses.slice(start, start + limit);
  return {
    verses: pageVerses,
    nextPage: start + limit < allVerses.length ? pageParam + 1 : undefined,
    total: allVerses.length,
  };
}

export function useChapterVerses(chapterNum: number) {
  return useInfiniteQuery({
    queryKey: queryKeys.chapterVerses(chapterNum),
    queryFn: async ({ pageParam }) => {
      if (!isApiConfigured()) {
        return getOfflineChapterVersesPage(chapterNum, pageParam, 50);
      }
      try {
        const data = await api.fetchChapterVerses(chapterNum, pageParam, 50);
        return {
          verses: data.verses.map(apiVerseListItemToShloka),
          nextPage: pageParam * 50 < data.total ? pageParam + 1 : undefined,
          total: data.total,
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to bundled offline data:', e);
        return getOfflineChapterVersesPage(chapterNum, pageParam, 50);
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 1000 * 60 * 60,
    enabled: chapterNum >= 1 && chapterNum <= 18,
    networkMode: 'always',
  });
}

function getOfflineVerseOrThrow(chapterNum: number, verseNum: number): Shloka {
  const verse = getOfflineVerse(chapterNum, verseNum);
  if (!verse) {
    throw new Error(`Verse ${chapterNum}.${verseNum} not found in offline dataset`);
  }
  return verse;
}

export function useVerse(chapterNum: number, verseNum: number) {
  return useQuery<Shloka, Error>({
    queryKey: queryKeys.verse(chapterNum, verseNum),
    queryFn: async () => {
      if (!isApiConfigured()) {
        return getOfflineVerseOrThrow(chapterNum, verseNum);
      }
      try {
        const verse = await api.fetchVerse(chapterNum, verseNum);
        return apiVerseToShloka(verse);
      } catch (e) {
        console.warn('API fetch failed, falling back to bundled offline data:', e);
        return getOfflineVerseOrThrow(chapterNum, verseNum);
      }
    },
    staleTime: 1000 * 60 * 60,
    enabled: chapterNum >= 1 && chapterNum <= 18 && verseNum >= 1,
    networkMode: 'always',
  });
}

export function useDailyVerse() {
  return useQuery({
    queryKey: queryKeys.dailyVerse,
    queryFn: async () => {
      if (!isApiConfigured()) {
        return getOfflineDailyVerse();
      }
      try {
        const data = await api.fetchDailyVerse();
        return {
          date: data.date,
          verse: apiVerseToShloka(data.verse),
        };
      } catch (e) {
        console.warn('API fetch failed, falling back to bundled offline data:', e);
        return getOfflineDailyVerse();
      }
    },
    staleTime: 1000 * 60 * 60,
    refetchInterval: 1000 * 60 * 60,
    networkMode: 'always',
  });
}

export function useRandomVerse() {
  return useQuery<Shloka, Error>({
    queryKey: queryKeys.randomVerse,
    queryFn: async () => {
      if (!isApiConfigured()) {
        return getOfflineRandomVerse();
      }
      try {
        const verse = await api.fetchRandomVerse();
        return apiVerseToShloka(verse);
      } catch (e) {
        console.warn('API fetch failed, falling back to bundled offline data:', e);
        return getOfflineRandomVerse();
      }
    },
    staleTime: Infinity,
    enabled: false,
    networkMode: 'always',
  });
}

export function useSearchVerses(query: string) {
  return useQuery<{ results: ApiSearchResult[]; count: number }, Error>({
    queryKey: queryKeys.search(query),
    queryFn: async () => {
      if (!isApiConfigured()) {
        return searchOfflineVerses(query, 30);
      }
      try {
        const data = await api.searchVerses(query, 30, 0);
        return { results: data.results, count: data.count };
      } catch (e) {
        console.warn('API fetch failed, falling back to bundled offline search:', e);
        return searchOfflineVerses(query, 30);
      }
    },
    staleTime: 1000 * 60 * 5,
    enabled: query.trim().length >= 2,
    networkMode: 'always',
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
