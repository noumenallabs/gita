import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { formatVerseForShare, copyVerse, shareVerse } from '../shareVerse';
import type { Shloka } from '../../types';

const sampleVerse: Shloka = {
  id: '2.47',
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
  transliteration: 'karmaṇy-evādhikāras te mā phaleṣhu kadāchana',
  translations: {
    english:
      'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
    wordByWord: 'karmaṇi—in prescribed duties',
    commentary: 'Sample commentary',
  },
};

describe('shareVerse utilities', () => {
  const originalPlatformOS = Platform.OS;
  const originalNavigator = global.navigator;

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: 'ios',
    });
  });

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: originalPlatformOS,
    });
    Object.defineProperty(global, 'navigator', {
      configurable: true,
      writable: true,
      value: originalNavigator,
    });
  });

  describe('formatVerseForShare', () => {
    it('formats chapter, verse, Sanskrit, transliteration, and English meaning', () => {
      const formatted = formatVerseForShare(sampleVerse);
      expect(formatted).toBe(
        [
          'Bhagavad Gita 2.47',
          sampleVerse.sanskrit,
          sampleVerse.transliteration,
          sampleVerse.translations.english,
        ].join('\n\n')
      );
    });

    it('omits empty sections cleanly', () => {
      const minimalVerse: Shloka = {
        ...sampleVerse,
        transliteration: '   ',
        translations: {
          ...sampleVerse.translations,
          english: '',
        },
      };
      expect(formatVerseForShare(minimalVerse)).toBe(
        `Bhagavad Gita 2.47\n\n${sampleVerse.sanskrit}`
      );
    });
  });

  describe('copyVerse', () => {
    it('uses expo-clipboard on native platforms', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
      const result = await copyVerse(sampleVerse);

      expect(result).toBe(true);
      expect(Clipboard.setStringAsync).toHaveBeenCalledWith(formatVerseForShare(sampleVerse));
    });

    it('uses navigator.clipboard.writeText on web', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.defineProperty(global, 'navigator', {
        configurable: true,
        writable: true,
        value: { clipboard: { writeText } },
      });

      const result = await copyVerse(sampleVerse);

      expect(result).toBe(true);
      expect(writeText).toHaveBeenCalledWith(formatVerseForShare(sampleVerse));
      expect(Clipboard.setStringAsync).not.toHaveBeenCalled();
    });

    it('returns false gracefully when navigator.clipboard is unavailable on web', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
      Object.defineProperty(global, 'navigator', {
        configurable: true,
        writable: true,
        value: {},
      });

      const result = await copyVerse(sampleVerse);
      expect(result).toBe(false);
    });
  });

  describe('shareVerse', () => {
    it('calls React Native Share.share on native platforms and returns shared', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
      const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });

      const result = await shareVerse(sampleVerse);

      expect(result).toBe('shared');
      expect(shareSpy).toHaveBeenCalledWith({
        title: 'Bhagavad Gita 2.47',
        message: formatVerseForShare(sampleVerse),
      });
      shareSpy.mockRestore();
    });

    it('returns dismissed silently when native share sheet is dismissed', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
      const shareSpy = jest
        .spyOn(Share, 'share')
        .mockResolvedValue({ action: Share.dismissedAction });

      const result = await shareVerse(sampleVerse);

      expect(result).toBe('dismissed');
      shareSpy.mockRestore();
    });

    it('uses navigator.share on web when available', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
      const webShare = jest.fn().mockResolvedValue(undefined);
      Object.defineProperty(global, 'navigator', {
        configurable: true,
        writable: true,
        value: { share: webShare },
      });

      const result = await shareVerse(sampleVerse);

      expect(result).toBe('shared');
      expect(webShare).toHaveBeenCalledWith({
        title: 'Bhagavad Gita 2.47',
        text: formatVerseForShare(sampleVerse),
      });
    });

    it('handles AbortError from navigator.share silently without falling back to clipboard', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
      const abortError = new Error('Share canceled');
      abortError.name = 'AbortError';
      const webShare = jest.fn().mockRejectedValue(abortError);
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.defineProperty(global, 'navigator', {
        configurable: true,
        writable: true,
        value: { share: webShare, clipboard: { writeText } },
      });

      const result = await shareVerse(sampleVerse);

      expect(result).toBe('dismissed');
      expect(writeText).not.toHaveBeenCalled();
    });

    it('falls back to navigator.clipboard.writeText on web when navigator.share is unavailable', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.defineProperty(global, 'navigator', {
        configurable: true,
        writable: true,
        value: { clipboard: { writeText } },
      });

      const result = await shareVerse(sampleVerse);

      expect(result).toBe('copied');
      expect(writeText).toHaveBeenCalledWith(formatVerseForShare(sampleVerse));
    });

    it('returns unavailable on web when neither navigator.share nor clipboard is available', async () => {
      Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
      Object.defineProperty(global, 'navigator', {
        configurable: true,
        writable: true,
        value: {},
      });

      const result = await shareVerse(sampleVerse);
      expect(result).toBe('unavailable');
    });
  });
});
