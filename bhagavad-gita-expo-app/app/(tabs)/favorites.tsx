import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQueryClient } from '@tanstack/react-query';
import { SacredBackground } from '../../src/components/SacredBackground';
import { NoteEditorModal } from '../../src/components/NoteEditorModal';
import { colors, spacing, radius } from '../../src/theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../../src/theme/typography';
import { useFavorites } from '../../src/hooks/useFavorites';
import { useVerseNotes } from '../../src/hooks/useVerseNotes';
import { resolveVersePreview, type VersePreview } from '../../src/utils/versePreview';

const UNDO_TIMEOUT_MS = 5000;

interface UndoState {
  verseId: string;
  previousNote: string;
}

interface EditingNoteState {
  verseId: string;
  verseTitle: string;
  initialNote: string;
}

export default function FavoritesScreen() {
  const { favorites, addToFavorites, removeFromFavorites } = useFavorites();
  const { bookmarks, getNote, saveNote, deleteNote, syncRemoveBookmark } = useVerseNotes();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [undoItem, setUndoItem] = useState<UndoState | null>(null);
  const [editingNote, setEditingNote] = useState<EditingNoteState | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRemovalRef = useRef<UndoState | null>(null);

  const clearUndoTimer = useCallback(() => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearUndoTimer();
    };
  }, [clearUndoTimer]);

  const savedVersePreviews = useMemo<VersePreview[]>(() => {
    return favorites.map((verseId) => resolveVersePreview(verseId, queryClient, bookmarks));
  }, [favorites, queryClient, bookmarks]);

  const handleRemoveFavorite = useCallback(
    async (verseId: string) => {
      // If a previous undo toast is still active, finalize its remote deletion now
      if (pendingRemovalRef.current && pendingRemovalRef.current.verseId !== verseId) {
        const previousPending = pendingRemovalRef.current;
        pendingRemovalRef.current = null;
        void syncRemoveBookmark(previousPending.verseId);
      }

      clearUndoTimer();

      const previousNote = getNote(verseId);
      const nextUndo: UndoState = { verseId, previousNote };
      pendingRemovalRef.current = nextUndo;
      setUndoItem(nextUndo);

      await removeFromFavorites(verseId);
      if (previousNote) {
        await deleteNote(verseId, { removeRemoteBookmark: false });
      }

      undoTimerRef.current = setTimeout(() => {
        const expired = pendingRemovalRef.current;
        pendingRemovalRef.current = null;
        undoTimerRef.current = null;
        setUndoItem(null);
        if (expired) {
          void syncRemoveBookmark(expired.verseId);
        }
      }, UNDO_TIMEOUT_MS);
    },
    [clearUndoTimer, getNote, removeFromFavorites, deleteNote, syncRemoveBookmark]
  );

  const handleUndo = useCallback(async () => {
    const itemToRestore = pendingRemovalRef.current ?? undoItem;
    clearUndoTimer();
    pendingRemovalRef.current = null;
    setUndoItem(null);

    if (!itemToRestore) return;

    await addToFavorites(itemToRestore.verseId);
    if (itemToRestore.previousNote) {
      await saveNote(itemToRestore.verseId, itemToRestore.previousNote);
    }
  }, [undoItem, clearUndoTimer, addToFavorites, saveNote]);

  const openNoteEditor = useCallback(
    (preview: VersePreview) => {
      setEditingNote({
        verseId: preview.id,
        verseTitle: preview.title,
        initialNote: getNote(preview.id),
      });
    },
    [getNote]
  );

  const savedCountLabel =
    favorites.length === 1 ? '1 saved verse' : `${favorites.length} saved verses`;

  return (
    <View style={styles.screen}>
      <SacredBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Favorites</Text>
          {favorites.length > 0 && (
            <Text style={styles.subtitle}>{savedCountLabel}</Text>
          )}
        </View>

        {favorites.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <MaterialCommunityIcons
                name="heart-outline"
                size={36}
                color={colors.accent}
              />
            </View>
            <Text style={styles.emptyTitle}>No saved verses yet</Text>
            <Text style={styles.emptyText}>
              Tap the heart icon on any verse while reading to save it here along with your personal study notes.
            </Text>
            <Pressable
              testID="explore-chapters-btn"
              style={styles.exploreBtn}
              onPress={() => router.push('/(tabs)/chapters')}
              accessibilityRole="button"
              accessibilityLabel="Explore Chapters"
            >
              <MaterialCommunityIcons
                name="book-open-variant"
                size={18}
                color={colors.bgDeep}
              />
              <Text style={styles.exploreBtnText}>Explore Chapters</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={savedVersePreviews}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[
              styles.list,
              undoItem ? styles.listWithToast : undefined,
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => {
              const note = getNote(item.id);
              return (
                <Animated.View entering={FadeInDown.delay(index * 45).duration(350)}>
                  <View style={styles.card} testID={`favorite-card-${item.id}`}>
                    <View style={styles.cardHeaderRow}>
                      <Pressable
                        style={styles.cardTitlePress}
                        onPress={() => router.push(`/verse/${item.routeId}`)}
                      >
                        <Text style={styles.verseTitle}>{item.title}</Text>
                      </Pressable>
                      <Pressable
                        testID={`remove-favorite-${item.id}`}
                        onPress={() => handleRemoveFavorite(item.id)}
                        style={styles.heartBtn}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${item.title} from favorites`}
                      >
                        <MaterialCommunityIcons
                          name="heart"
                          size={22}
                          color={colors.accent}
                        />
                      </Pressable>
                    </View>

                    <Pressable
                      onPress={() => router.push(`/verse/${item.routeId}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${item.title}`}
                    >
                      {item.sanskrit ? (
                        <Text
                          style={styles.sanskritPreview}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {item.sanskrit}
                        </Text>
                      ) : null}

                      <Text
                        style={styles.englishPreview}
                        numberOfLines={2}
                        ellipsizeMode="tail"
                      >
                        {item.english}
                      </Text>
                    </Pressable>

                    {note ? (
                      <View style={styles.noteInset} testID={`note-preview-${item.id}`}>
                        <View style={styles.noteRow}>
                          <MaterialCommunityIcons
                            name="pencil-outline"
                            size={15}
                            color={colors.accent}
                            style={styles.noteIcon}
                          />
                          <Text style={styles.noteText}>{note}</Text>
                        </View>
                        <View style={styles.noteFooter}>
                          <Pressable
                            testID={`edit-note-btn-${item.id}`}
                            onPress={() => openNoteEditor(item)}
                            hitSlop={8}
                            accessibilityRole="button"
                          >
                            <Text style={styles.editNoteText}>Edit Note</Text>
                          </Pressable>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.addNoteWrap}>
                        <Pressable
                          testID={`add-note-btn-${item.id}`}
                          style={styles.addNoteBtn}
                          onPress={() => openNoteEditor(item)}
                          hitSlop={8}
                          accessibilityRole="button"
                        >
                          <MaterialCommunityIcons
                            name="note-plus-outline"
                            size={15}
                            color={colors.textMuted}
                          />
                          <Text style={styles.addNoteText}>+ Add personal note</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </Animated.View>
              );
            }}
          />
        )}

        {undoItem ? (
          <View
            testID="undo-toast"
            style={styles.toast}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            <Text style={styles.toastText}>
              Removed Verse {undoItem.verseId}
            </Text>
            <Pressable
              testID="undo-toast-btn"
              onPress={handleUndo}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Undo removing Verse ${undoItem.verseId}`}
            >
              <Text style={styles.toastAction}>UNDO</Text>
            </Pressable>
          </View>
        ) : null}

        <NoteEditorModal
          visible={Boolean(editingNote)}
          verseTitle={editingNote?.verseTitle ?? ''}
          initialNote={editingNote?.initialNote ?? ''}
          onClose={() => setEditingNote(null)}
          onSave={async (nextNote) => {
            if (!editingNote) return;
            await saveNote(editingNote.verseId, nextNote);
          }}
          onDelete={
            editingNote?.initialNote
              ? async () => {
                  if (!editingNote) return;
                  await deleteNote(editingNote.verseId, { removeRemoteBookmark: false });
                }
              : undefined
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.title,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
    gap: spacing.md,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.heading,
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: fontSize.body * lh.normal,
    color: colors.textSoft,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
  },
  exploreBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.bgDeep,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  listWithToast: {
    paddingBottom: 92,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.22)',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cardTitlePress: {
    flex: 1,
  },
  verseTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.verse,
    color: colors.text,
  },
  heartBtn: {
    padding: spacing.xs,
    marginRight: -spacing.xs,
  },
  sanskritPreview: {
    marginTop: spacing.sm,
    fontFamily: fonts.sanskrit,
    fontSize: 14,
    color: '#c79b56',
  },
  englishPreview: {
    marginTop: spacing.sm,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: fontSize.body * lh.normal,
    color: 'rgba(245,234,216,0.88)',
  },
  noteInset: {
    marginTop: spacing.md,
    backgroundColor: colors.cardHover,
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.16)',
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  noteIcon: {
    marginTop: 2,
  },
  noteText: {
    flex: 1,
    fontFamily: fonts.bodyItalic,
    fontSize: fontSize.body - 1,
    lineHeight: (fontSize.body - 1) * lh.normal,
    color: colors.text,
  },
  noteFooter: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editNoteText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
  addNoteWrap: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(212,162,76,0.14)',
  },
  addNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    alignSelf: 'flex-start',
  },
  addNoteText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  toast: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#271d14',
    borderWidth: 1,
    borderColor: 'rgba(212,162,76,0.35)',
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  toastText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.text,
  },
  toastAction: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small + 1,
    color: colors.accent,
    letterSpacing: 0.8,
  },
});
