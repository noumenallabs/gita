import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import type { Shloka } from '../types';

export type ShareVerseResult = 'shared' | 'copied' | 'dismissed' | 'unavailable';

/**
 * Formats a Bhagavad Gita verse into plain text for sharing or copying.
 */
export function formatVerseForShare(verse: Shloka): string {
  const parts: string[] = [`Bhagavad Gita ${verse.chapter}.${verse.verse}`];

  const sanskrit = verse.sanskrit?.trim();
  if (sanskrit) {
    parts.push(sanskrit);
  }

  const transliteration = verse.transliteration?.trim();
  if (transliteration) {
    parts.push(transliteration);
  }

  const english = verse.translations?.english?.trim();
  if (english) {
    parts.push(english);
  }

  return parts.join('\n\n');
}

/**
 * Copies the formatted verse text to the clipboard.
 * Uses navigator.clipboard.writeText on web and expo-clipboard on native platforms.
 */
export async function copyVerse(verse: Shloka): Promise<boolean> {
  const text = formatVerseForShare(verse);

  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || typeof navigator.clipboard?.writeText !== 'function') {
      return false;
    }
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Shares a formatted verse via native Share sheet on iOS/Android,
 * or navigator.share on web with a clipboard fallback when unavailable.
 */
export async function shareVerse(verse: Shloka): Promise<ShareVerseResult> {
  const title = `Bhagavad Gita ${verse.chapter}.${verse.verse}`;
  const text = formatVerseForShare(verse);

  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text });
        return 'shared';
      } catch (error: unknown) {
        if ((error as { name?: string })?.name === 'AbortError') {
          return 'dismissed';
        }
        const copied = await copyVerse(verse);
        return copied ? 'copied' : 'unavailable';
      }
    }

    const copied = await copyVerse(verse);
    return copied ? 'copied' : 'unavailable';
  }

  try {
    const result = await Share.share({
      title,
      message: text,
    });

    if (result.action === Share.dismissedAction) {
      return 'dismissed';
    }
    return 'shared';
  } catch {
    return 'dismissed';
  }
}
