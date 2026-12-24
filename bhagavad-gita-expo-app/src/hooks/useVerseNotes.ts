import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { StorageService } from '../utils/storage';
import { normalizeVerseId, parseVerseId } from '../utils/versePreview';
import {
  useBookmarks,
  useCreateBookmark,
  useUpdateBookmark,
  useDeleteBookmark,
} from './useBookmarks';
import type { ApiBookmark } from '../types/api';

export const LOCAL_VERSE_NOTES_QUERY_KEY = ['localVerseNotes'] as const;

export function useVerseNotes() {
  const queryClient = useQueryClient();

  // Local-first notes persisted in AsyncStorage
  const localNotesQuery = useQuery<Record<string, string>>({
    queryKey: LOCAL_VERSE_NOTES_QUERY_KEY,
    queryFn: () => StorageService.loadVerseNotes(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  // Remote bookmarks (fails silently when offline or API is unreachable)
  const bookmarksQuery = useBookmarks();
  const createBookmarkMutation = useCreateBookmark();
  const updateBookmarkMutation = useUpdateBookmark();
  const deleteBookmarkMutation = useDeleteBookmark();

  const remoteBookmarks = useMemo<ApiBookmark[]>(
    () => bookmarksQuery.data?.bookmarks ?? [],
    [bookmarksQuery.data]
  );

  const remoteBookmarkByVerseId = useMemo(() => {
    const map: Record<string, ApiBookmark> = {};
    remoteBookmarks.forEach((bookmark) => {
      const key = `${bookmark.chapter_number}.${bookmark.verse_number}`;
      map[key] = bookmark;
    });
    return map;
  }, [remoteBookmarks]);

  // Merge remote bookmark notes with local notes (local always wins, including explicit '' deletions)
  const notes = useMemo(() => {
    const merged: Record<string, string> = {};

    remoteBookmarks.forEach((bookmark) => {
      const key = `${bookmark.chapter_number}.${bookmark.verse_number}`;
      if (bookmark.note && bookmark.note.trim().length > 0) {
        merged[key] = bookmark.note.trim();
      }
    });

    const localNotes = localNotesQuery.data ?? {};
    Object.entries(localNotes).forEach(([rawKey, value]) => {
      const key = normalizeVerseId(rawKey);
      if (value.trim().length > 0) {
        merged[key] = value.trim();
      } else {
        delete merged[key];
      }
    });

    return merged;
  }, [remoteBookmarks, localNotesQuery.data]);

  const getNote = useCallback(
    (verseId: string): string => {
      const key = normalizeVerseId(verseId);
      return notes[key] ?? '';
    },
    [notes]
  );

  const saveNote = useCallback(
    async (verseId: string, rawNote: string): Promise<void> => {
      const trimmed = rawNote.trim();
      const key = normalizeVerseId(verseId);

      await queryClient.cancelQueries({ queryKey: LOCAL_VERSE_NOTES_QUERY_KEY });

      if (!trimmed) {
        // Empty save behaves as deleteNote
        queryClient.setQueryData<Record<string, string>>(LOCAL_VERSE_NOTES_QUERY_KEY, (prev) => ({
          ...(prev ?? {}),
          [key]: '',
        }));
        await StorageService.deleteVerseNote(key);

        const existing = remoteBookmarkByVerseId[key];
        if (existing) {
          try {
            await updateBookmarkMutation.mutateAsync({
              bookmarkId: existing.id,
              updates: { note: '' },
            });
          } catch {
            // Offline or API unreachable; local deletion already saved
          }
        }
        return;
      }

      // 1. Update local cache & AsyncStorage immediately (local-first)
      queryClient.setQueryData<Record<string, string>>(LOCAL_VERSE_NOTES_QUERY_KEY, (prev) => ({
        ...(prev ?? {}),
        [key]: trimmed,
      }));
      await StorageService.setVerseNote(key, trimmed);

      // 2. Sync to remote bookmarks API when reachable
      const parsed = parseVerseId(key);
      if (!parsed) return;

      const existing = remoteBookmarkByVerseId[key];
      try {
        if (existing) {
          await updateBookmarkMutation.mutateAsync({
            bookmarkId: existing.id,
            updates: { note: trimmed },
          });
        } else {
          await createBookmarkMutation.mutateAsync({
            chapterNumber: parsed.chapter,
            verseNumber: parsed.verse,
            collection: 'default',
            note: trimmed,
          });
        }
      } catch {
        // Offline or API unreachable; local note is already persisted
      }
    },
    [queryClient, remoteBookmarkByVerseId, createBookmarkMutation, updateBookmarkMutation]
  );

  const deleteNote = useCallback(
    async (verseId: string, options?: { removeRemoteBookmark?: boolean }): Promise<void> => {
      const key = normalizeVerseId(verseId);

      await queryClient.cancelQueries({ queryKey: LOCAL_VERSE_NOTES_QUERY_KEY });

      // 1. Remove locally immediately
      queryClient.setQueryData<Record<string, string>>(LOCAL_VERSE_NOTES_QUERY_KEY, (prev) => ({
        ...(prev ?? {}),
        [key]: '',
      }));
      await StorageService.deleteVerseNote(key);

      // 2. Sync to remote API when reachable
      const existing = remoteBookmarkByVerseId[key];
      if (!existing) return;

      try {
        if (options?.removeRemoteBookmark) {
          await deleteBookmarkMutation.mutateAsync(existing.id);
        } else {
          await updateBookmarkMutation.mutateAsync({
            bookmarkId: existing.id,
            updates: { note: '' },
          });
        }
      } catch {
        // Offline or API unreachable; local deletion already persisted
      }
    },
    [queryClient, remoteBookmarkByVerseId, updateBookmarkMutation, deleteBookmarkMutation]
  );

  const syncRemoveBookmark = useCallback(
    async (verseId: string): Promise<void> => {
      const key = normalizeVerseId(verseId);
      const existing = remoteBookmarkByVerseId[key];
      if (!existing) return;

      try {
        await deleteBookmarkMutation.mutateAsync(existing.id);
      } catch {
        // Offline or API unreachable
      }
    },
    [remoteBookmarkByVerseId, deleteBookmarkMutation]
  );

  const syncAddBookmark = useCallback(
    async (verseId: string, note?: string): Promise<void> => {
      const key = normalizeVerseId(verseId);
      const parsed = parseVerseId(key);
      if (!parsed) return;

      const existing = remoteBookmarkByVerseId[key];
      try {
        if (existing) {
          if (note !== undefined) {
            await updateBookmarkMutation.mutateAsync({
              bookmarkId: existing.id,
              updates: { note },
            });
          }
        } else {
          await createBookmarkMutation.mutateAsync({
            chapterNumber: parsed.chapter,
            verseNumber: parsed.verse,
            collection: 'default',
            note,
          });
        }
      } catch {
        // Offline or API unreachable
      }
    },
    [remoteBookmarkByVerseId, createBookmarkMutation, updateBookmarkMutation]
  );

  return {
    notes,
    bookmarks: remoteBookmarks,
    isLoadingLocal: localNotesQuery.isLoading,
    getNote,
    saveNote,
    deleteNote,
    syncAddBookmark,
    syncRemoveBookmark,
  };
}
