import {
  DEFAULT_AUDIO_BASE_URL,
  formatAudioTime,
  getNextPlaybackRate,
  resolveVerseAudioUrl,
} from '../audio';
import { apiVerseToShloka } from '../adapters';
import type { ApiVerse } from '../../types/api';

describe('audio utilities', () => {
  const originalEnv = process.env.EXPO_PUBLIC_AUDIO_BASE_URL;

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.EXPO_PUBLIC_AUDIO_BASE_URL;
    } else {
      process.env.EXPO_PUBLIC_AUDIO_BASE_URL = originalEnv;
    }
  });

  describe('resolveVerseAudioUrl', () => {
    it('builds zero-padded Sanskrit MP3 URL for chapter and verse', () => {
      delete process.env.EXPO_PUBLIC_AUDIO_BASE_URL;
      expect(resolveVerseAudioUrl(2, 47)).toBe(`${DEFAULT_AUDIO_BASE_URL}/002_047.mp3`);
      expect(resolveVerseAudioUrl(18, 78)).toBe(`${DEFAULT_AUDIO_BASE_URL}/018_078.mp3`);
      expect(resolveVerseAudioUrl(1, 1)).toBe(`${DEFAULT_AUDIO_BASE_URL}/001_001.mp3`);
    });

    it('prefers explicit audio_url when provided', () => {
      expect(resolveVerseAudioUrl(2, 47, 'https://cdn.example.com/custom/2-47.mp3')).toBe(
        'https://cdn.example.com/custom/2-47.mp3'
      );
      expect(resolveVerseAudioUrl(2, 47, '  https://cdn.example.com/trimmed.mp3  ')).toBe(
        'https://cdn.example.com/trimmed.mp3'
      );
    });

    it('falls back to default URL when explicit audio_url is empty or null', () => {
      delete process.env.EXPO_PUBLIC_AUDIO_BASE_URL;
      expect(resolveVerseAudioUrl(2, 47, '')).toBe(`${DEFAULT_AUDIO_BASE_URL}/002_047.mp3`);
      expect(resolveVerseAudioUrl(2, 47, '   ')).toBe(`${DEFAULT_AUDIO_BASE_URL}/002_047.mp3`);
      expect(resolveVerseAudioUrl(2, 47, null)).toBe(`${DEFAULT_AUDIO_BASE_URL}/002_047.mp3`);
    });

    it('uses EXPO_PUBLIC_AUDIO_BASE_URL when configured', () => {
      process.env.EXPO_PUBLIC_AUDIO_BASE_URL = 'https://audio.gita.app/mp3/';
      expect(resolveVerseAudioUrl(2, 47)).toBe('https://audio.gita.app/mp3/002_047.mp3');
    });

    it('returns null for invalid chapter or verse numbers', () => {
      expect(resolveVerseAudioUrl(0, 1)).toBeNull();
      expect(resolveVerseAudioUrl(19, 1)).toBeNull();
      expect(resolveVerseAudioUrl(2, 0)).toBeNull();
      expect(resolveVerseAudioUrl(NaN, 47)).toBeNull();
      expect(resolveVerseAudioUrl(2, 1.5)).toBeNull();
    });
  });

  describe('formatAudioTime', () => {
    it('formats seconds as m:ss', () => {
      expect(formatAudioTime(0)).toBe('0:00');
      expect(formatAudioTime(8)).toBe('0:08');
      expect(formatAudioTime(24.9)).toBe('0:24');
      expect(formatAudioTime(65)).toBe('1:05');
      expect(formatAudioTime(125)).toBe('2:05');
    });

    it('handles NaN, negative, and infinite values safely', () => {
      expect(formatAudioTime(NaN)).toBe('0:00');
      expect(formatAudioTime(-5)).toBe('0:00');
      expect(formatAudioTime(Infinity)).toBe('0:00');
    });
  });

  describe('getNextPlaybackRate', () => {
    it('cycles through 0.75 -> 1 -> 1.25 -> 0.75', () => {
      expect(getNextPlaybackRate(1)).toBe(1.25);
      expect(getNextPlaybackRate(1.25)).toBe(0.75);
      expect(getNextPlaybackRate(0.75)).toBe(1);
    });
  });

  describe('apiVerseToShloka audio_url mapping', () => {
    it('maps optional audio_url from ApiVerse to Shloka.audioUrl', () => {
      const apiVerse: ApiVerse = {
        chapter_number: 2,
        verse_number: 47,
        slok: 'कर्मण्येवाधिकारस्ते',
        transliteration: 'karmany evadhikaras te',
        audio_url: 'https://cdn.example.com/002_047.mp3',
        translations: { prabhu_en: 'You have a right to perform your prescribed duty.' },
      };

      const shloka = apiVerseToShloka(apiVerse);
      expect(shloka.audioUrl).toBe('https://cdn.example.com/002_047.mp3');
    });
  });
});
