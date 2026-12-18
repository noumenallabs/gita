export const DEFAULT_AUDIO_BASE_URL = 'https://www.holy-bhagavad-gita.org/media/audios';

export const PLAYBACK_RATES = [0.75, 1, 1.25] as const;

export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

/**
 * Resolves the Sanskrit MP3 recitation URL for a Bhagavad Gita verse.
 * Prefers an explicit `audio_url` from the API when present, otherwise
 * constructs the zero-padded `CCC_VVV.mp3` URL (e.g. `002_047.mp3`).
 */
export function resolveVerseAudioUrl(
  chapter: number,
  verse: number,
  explicitAudioUrl?: string | null
): string | null {
  const trimmedExplicit = explicitAudioUrl?.trim();
  if (trimmedExplicit) {
    return trimmedExplicit;
  }

  if (
    !Number.isInteger(chapter) ||
    !Number.isInteger(verse) ||
    chapter < 1 ||
    chapter > 18 ||
    verse < 1
  ) {
    return null;
  }

  const envBaseUrl = process.env.EXPO_PUBLIC_AUDIO_BASE_URL?.trim();
  const baseUrl = (envBaseUrl || DEFAULT_AUDIO_BASE_URL).replace(/\/+$/, '');
  const paddedChapter = String(chapter).padStart(3, '0');
  const paddedVerse = String(verse).padStart(3, '0');

  return `${baseUrl}/${paddedChapter}_${paddedVerse}.mp3`;
}

/**
 * Formats an audio timestamp in seconds as `m:ss` (e.g. `0:08`, `1:24`).
 */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Cycles playback speed through 0.75x -> 1x -> 1.25x -> 0.75x.
 */
export function getNextPlaybackRate(current: PlaybackRate): PlaybackRate {
  const idx = PLAYBACK_RATES.indexOf(current);
  if (idx === -1) {
    return 1;
  }
  return PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
}
