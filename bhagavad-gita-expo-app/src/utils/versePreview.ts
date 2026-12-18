import type { QueryClient } from '@tanstack/react-query';
import { shlokas as localShlokas } from '../data/gita-data';
import { queryKeys, type ChapterWithVerses } from '../hooks/useGitaData';
import type { Shloka } from '../types';
import type { ApiBookmark } from '../types/api';

export interface ParsedVerseId {
  chapter: number;
  verse: number;
  normalizedId: string;
  routeId: string;
}

export interface VersePreview {
  id: string;
  routeId: string;
  chapter: number;
  verse: number;
  title: string;
  sanskrit: string;
  english: string;
  hasPreviewText: boolean;
}

/**
 * Parse a verse identifier in either "2.47" or "2-47" format.
 */
export function parseVerseId(verseId: string): ParsedVerseId | null {
  if (!verseId) return null;
  const trimmed = verseId.trim();
  const separator = trimmed.includes('.') ? '.' : '-';
  const parts = trimmed.split(separator);
  if (parts.length !== 2) return null;

  const chapter = Number(parts[0]);
  const verse = Number(parts[1]);
  if (!Number.isInteger(chapter) || !Number.isInteger(verse) || chapter < 1 || verse < 1) {
    return null;
  }

  return {
    chapter,
    verse,
    normalizedId: `${chapter}.${verse}`,
    routeId: `${chapter}-${verse}`,
  };
}

export function normalizeVerseId(verseId: string): string {
  const parsed = parseVerseId(verseId);
  return parsed ? parsed.normalizedId : verseId.trim();
}

function cleanSingleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function findInQueryCache(
  queryClient: QueryClient,
  chapter: number,
  verse: number
): Shloka | undefined {
  // 1. Direct verse query cache
  const cachedVerse = queryClient.getQueryData<Shloka>(queryKeys.verse(chapter, verse));
  if (cachedVerse) {
    return cachedVerse;
  }

  // 2. Cached chapter with verses
  const cachedChapter = queryClient.getQueryData<ChapterWithVerses>(queryKeys.chapter(chapter));
  const chapterMatch = cachedChapter?.verses?.find(
    (s) => s.chapter === chapter && s.verse === verse
  );
  if (chapterMatch) {
    return chapterMatch;
  }

  // 3. Cached infinite chapterVerses pages
  const cachedPages = queryClient.getQueryData<{
    pages?: Array<{ verses?: Shloka[] }>;
  }>(queryKeys.chapterVerses(chapter));
  if (cachedPages?.pages) {
    for (const page of cachedPages.pages) {
      const match = page.verses?.find((s) => s.chapter === chapter && s.verse === verse);
      if (match) {
        return match;
      }
    }
  }

  // 4. Cached daily verse
  const cachedDaily = queryClient.getQueryData<{ date: string; verse: Shloka }>(
    queryKeys.dailyVerse
  );
  if (cachedDaily?.verse?.chapter === chapter && cachedDaily.verse.verse === verse) {
    return cachedDaily.verse;
  }

  // 5. Cached random verse
  const cachedRandom = queryClient.getQueryData<Shloka>(queryKeys.randomVerse);
  if (cachedRandom?.chapter === chapter && cachedRandom.verse === verse) {
    return cachedRandom;
  }

  return undefined;
}

/**
 * Synchronously resolve verse preview metadata without issuing any network requests.
 * Checks React Query cache first, then bundled local shloka data, then bookmark payloads.
 */
export function resolveVersePreview(
  verseId: string,
  queryClient?: QueryClient,
  bookmarks?: ApiBookmark[]
): VersePreview {
  const parsed = parseVerseId(verseId);
  if (!parsed) {
    return {
      id: verseId,
      routeId: verseId.replace('.', '-'),
      chapter: 0,
      verse: 0,
      title: `Verse ${verseId}`,
      sanskrit: '',
      english: 'Tap to read full verse and commentary.',
      hasPreviewText: false,
    };
  }

  const { chapter, verse, normalizedId, routeId } = parsed;
  const title = `Chapter ${chapter}, Verse ${verse}`;

  const cachedShloka = queryClient ? findInQueryCache(queryClient, chapter, verse) : undefined;
  const localShloka = localShlokas.find(
    (s) => s.id === normalizedId || (s.chapter === chapter && s.verse === verse)
  );
  const bookmarkMatch = bookmarks?.find(
    (b) => b.chapter_number === chapter && b.verse_number === verse
  );

  const rawSanskrit =
    cachedShloka?.sanskrit || localShloka?.sanskrit || bookmarkMatch?.slok || '';
  const rawEnglish =
    cachedShloka?.translations?.english || localShloka?.translations?.english || '';

  const sanskrit = rawSanskrit ? cleanSingleLine(rawSanskrit) : '';
  const english = rawEnglish ? cleanSingleLine(rawEnglish) : '';

  return {
    id: normalizedId,
    routeId,
    chapter,
    verse,
    title,
    sanskrit,
    english: english || 'Tap to read full verse and translation.',
    hasPreviewText: Boolean(sanskrit || english),
  };
}
