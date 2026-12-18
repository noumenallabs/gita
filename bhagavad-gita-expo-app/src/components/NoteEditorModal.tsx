import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize, lineHeight as lh } from '../theme/typography';

interface NoteEditorModalProps {
  visible: boolean;
  verseTitle: string;
  initialNote: string;
  onClose: () => void;
  onSave: (note: string) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}

export function NoteEditorModal({
  visible,
  verseTitle,
  initialNote,
  onClose,
  onSave,
  onDelete,
}: NoteEditorModalProps) {
  const [draft, setDraft] = useState(initialNote);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setDraft(initialNote);
      setIsSaving(false);
    }
  }, [visible, initialNote]);

  const hasExistingNote = initialNote.trim().length > 0;
  const canSave = draft.trim().length > 0 && !isSaving;

  const handleSave = async () => {
    if (!canSave) return;
    setIsSaving(true);
    try {
      await onSave(draft.trim());
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete || isSaving) return;
    setIsSaving(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.sheetHeader}>
            <View style={styles.titleWrap}>
              <MaterialCommunityIcons
                name="pencil-outline"
                size={18}
                color={colors.accent}
              />
              <View>
                <Text style={styles.sheetTitle}>
                  {hasExistingNote ? 'Edit Personal Note' : 'Add Personal Note'}
                </Text>
                <Text style={styles.sheetSubtitle}>{verseTitle}</Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close note editor"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
            </Pressable>
          </View>

          <TextInput
            testID="note-editor-input"
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a personal takeaway, reflection, or study note..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            autoFocus
            maxLength={500}
          />

          <View style={styles.footer}>
            {hasExistingNote && onDelete ? (
              <Pressable
                testID="note-editor-delete-btn"
                onPress={handleDelete}
                style={styles.deleteBtn}
                disabled={isSaving}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="trash-can-outline" size={16} color={colors.red} />
                <Text style={styles.deleteBtnText}>Delete</Text>
              </Pressable>
            ) : (
              <View />
            )}

            <View style={styles.footerActions}>
              <Pressable
                onPress={onClose}
                style={styles.cancelBtn}
                disabled={isSaving}
                accessibilityRole="button"
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                testID="note-editor-save-btn"
                onPress={handleSave}
                style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
                disabled={!canSave}
                accessibilityRole="button"
              >
                <Text style={styles.saveBtnText}>Save Note</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sheetTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.verse,
    color: colors.text,
  },
  sheetSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  input: {
    backgroundColor: colors.cardHover,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 112,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: fontSize.body * lh.normal,
    color: colors.text,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.redSoft,
  },
  deleteBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.small,
    color: colors.red,
  },
  cancelBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  cancelBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.textSoft,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.body,
    color: colors.bgDeep,
  },
});
