// Legacy sample exports - kept for backward compatibility
export { chapters, shlokas } from './gita-data';
export type { Shloka, Chapter } from './gita-data';

// Complete 18-chapter bundled offline dataset loaders (lazy-loaded per chapter from assets/data/)
export {
  getOfflineChapters,
  getOfflineChapter,
  getOfflineChapterVerses,
  getOfflineVerse,
  getOfflineDailyVerse,
  getOfflineRandomVerse,
  searchOfflineVerses,
  formatLocalDateKey,
  clearOfflineDataCache,
} from './offlineData';

// Type exports
export type {
  Chapter as CompleteChapter,
  Shloka as CompleteShloka,
  Commentary,
  Translations as CompleteTranslations,
} from './types';
