import type { Commentary } from '../types';

export type CommentaryLanguage = 'English' | 'Hindi';

export interface ResolvedCommentary {
  text: string;
  language: CommentaryLanguage;
}

export function resolveCommentary(commentary: Commentary): ResolvedCommentary | null {
  const { englishCommentary, english, hindiCommentary, hindi } = commentary.translations;

  if (englishCommentary?.trim()) {
    return { text: englishCommentary.trim(), language: 'English' };
  }
  if (english?.trim()) {
    return { text: english.trim(), language: 'English' };
  }
  if (hindiCommentary?.trim()) {
    return { text: hindiCommentary.trim(), language: 'Hindi' };
  }
  if (hindi?.trim()) {
    return { text: hindi.trim(), language: 'Hindi' };
  }
  return null;
}

export function getDisplayableCommentaries(commentaries?: Commentary[]): Commentary[] {
  if (!commentaries?.length) return [];
  return commentaries.filter((c) => resolveCommentary(c) !== null);
}

export function getDefaultScholarIndex(commentaries: Commentary[]): number {
  if (!commentaries.length) return 0;

  const englishCommentaryIndex = commentaries.findIndex((c) =>
    Boolean(c.translations.englishCommentary?.trim())
  );
  if (englishCommentaryIndex !== -1) return englishCommentaryIndex;

  const englishTranslationIndex = commentaries.findIndex((c) =>
    Boolean(c.translations.english?.trim())
  );
  if (englishTranslationIndex !== -1) return englishTranslationIndex;

  return 0;
}
