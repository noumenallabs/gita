import { Platform, Share } from 'react-native';
import type { Shloka } from '../types';

export type ShareVerseResult = 'shared' | 'copied' | 'dismissed';

export type ShareableVerse = Pick<Shloka, 'chapter' | 'verse' | 'sanskrit' | 'translations'>;

export function formatVerseShareText(verse: ShareableVerse): string {
  const parts: string[] = [`Bhagavad Gita ${verse.chapter}.${verse.verse}`];

  const sanskrit = verse.sanskrit?.trim();
  if (sanskrit) {
    parts.push(sanskrit);
  }

  const english = verse.translations?.english?.trim();
  if (english) {
    parts.push(english);
  }

  return parts.join('\n\n');
}

function copyViaExecCommand(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) {
    return false;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}

export async function shareVerse(verse: ShareableVerse): Promise<ShareVerseResult> {
  const title = `Bhagavad Gita ${verse.chapter}.${verse.verse}`;
  const text = formatVerseShareText(verse);

  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text });
        return 'shared';
      } catch (err: unknown) {
        if (
          typeof err === 'object' &&
          err !== null &&
          'name' in err &&
          (err as { name?: string }).name === 'AbortError'
        ) {
          return 'dismissed';
        }
        // Fall through to clipboard fallback when Web Share is rejected/unsupported in context.
      }
    }

    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return 'copied';
    }

    if (copyViaExecCommand(text)) {
      return 'copied';
    }

    throw new Error('Sharing is not supported in this browser.');
  }

  const result = await Share.share({ title, message: text });
  if (result.action === Share.dismissedAction) {
    return 'dismissed';
  }
  return 'shared';
}
