import { Platform, Share } from 'react-native';
import { formatVerseShareText, shareVerse } from '../shareVerse';

const sampleVerse = {
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
  translations: {
    english: 'You have a right to perform your prescribed duties.',
    wordByWord: '',
    commentary: '',
  },
};

describe('shareVerse', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {
      value: originalPlatform,
      configurable: true,
    });
    jest.restoreAllMocks();
  });

  it('formats verse reference, Sanskrit text, and English translation', () => {
    const formatted = formatVerseShareText(sampleVerse);
    expect(formatted).toBe(
      'Bhagavad Gita 2.47\n\nकर्मण्येवाधिकारस्ते मा फलेषु कदाचन\n\nYou have a right to perform your prescribed duties.'
    );
  });

  it('uses React Native Share.share on native platforms', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'ios',
      configurable: true,
    });
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });

    const result = await shareVerse(sampleVerse);
    expect(result).toBe('shared');
    expect(shareSpy).toHaveBeenCalledWith({
      title: 'Bhagavad Gita 2.47',
      message: formatVerseShareText(sampleVerse),
    });
  });

  it('returns dismissed when native share sheet is dismissed', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'ios',
      configurable: true,
    });
    jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.dismissedAction });

    const result = await shareVerse(sampleVerse);
    expect(result).toBe('dismissed');
  });

  it('uses navigator.share on web when available', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'web',
      configurable: true,
    });
    const webShare = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(global.navigator, 'share', {
      value: webShare,
      configurable: true,
      writable: true,
    });

    const result = await shareVerse(sampleVerse);
    expect(result).toBe('shared');
    expect(webShare).toHaveBeenCalledWith({
      title: 'Bhagavad Gita 2.47',
      text: formatVerseShareText(sampleVerse),
    });
  });

  it('returns dismissed when web share is aborted by user', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'web',
      configurable: true,
    });
    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';
    Object.defineProperty(global.navigator, 'share', {
      value: jest.fn().mockRejectedValue(abortError),
      configurable: true,
      writable: true,
    });

    const result = await shareVerse(sampleVerse);
    expect(result).toBe('dismissed');
  });

  it('falls back to navigator.clipboard.writeText on web when navigator.share is unavailable', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'web',
      configurable: true,
    });
    Object.defineProperty(global.navigator, 'share', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(global.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
      writable: true,
    });

    const result = await shareVerse(sampleVerse);
    expect(result).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(formatVerseShareText(sampleVerse));
  });
});
