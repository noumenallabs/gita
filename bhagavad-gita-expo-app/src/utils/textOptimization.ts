/**
 * Text rendering optimization utilities for Sanskrit and multilingual content
 */
import type { TextProps } from 'react-native';
import { fonts, lineHeight as lh } from '../theme/typography';

/**
 * Get optimized text rendering props for Sanskrit text
 */
export const getSanskritTextProps = (): Partial<TextProps> => ({
  allowFontScaling: true,
  maxFontSizeMultiplier: 1.3, // Limit scaling for readability and matra clarity
  adjustsFontSizeToFit: process.env.EXPO_OS === 'ios',
  minimumFontScale: 0.85,
});

/**
 * Get optimized text rendering props for transliteration text
 */
export const getTransliterationTextProps = (): Partial<TextProps> => ({
  allowFontScaling: true,
  maxFontSizeMultiplier: 1.25,
  adjustsFontSizeToFit: process.env.EXPO_OS === 'ios',
  minimumFontScale: 0.9,
});

/**
 * Get optimized text rendering props for translation text
 */
export const getTranslationTextProps = (): Partial<TextProps> => ({
  allowFontScaling: true,
  maxFontSizeMultiplier: 1.5, // Allow more scaling for accessibility
  adjustsFontSizeToFit: false, // Keep false for long translations
});

/**
 * Optimize text for search highlighting
 */
export const optimizeTextForSearch = (text: string): string => {
  // Remove extra whitespace and normalize
  return text.trim().replace(/\s+/g, ' ');
};

/**
 * Check if text contains Sanskrit characters
 */
export const containsSanskrit = (text: string): boolean => {
  // Devanagari Unicode range: U+0900–U+097F
  const devanagariRegex = /[\u0900-\u097F]/;
  return devanagariRegex.test(text);
};

/**
 * Get font family for Sanskrit text using the bundled Devanagari typeface
 */
export const getSanskritFontFamily = (): string => fonts.sanskrit;

/**
 * Calculate optimal line height for multilingual text
 */
export const getOptimalLineHeight = (fontSize: number, hasDevanagari: boolean): number => {
  // Devanagari text requires 1.75x–1.9x line height to prevent matra and conjunct clipping
  const multiplier = hasDevanagari ? lh.sanskrit : lh.normal;
  return Math.round(fontSize * multiplier);
};

/**
 * Memoized text measurement for performance
 */
const textMeasurementCache = new Map<string, { width: number; height: number }>();

export const measureText = (
  text: string,
  fontSize: number,
  fontFamily?: string
): { width: number; height: number } => {
  const cacheKey = `${text}-${fontSize}-${fontFamily || 'default'}`;

  if (textMeasurementCache.has(cacheKey)) {
    return textMeasurementCache.get(cacheKey)!;
  }

  // Approximate text measurement (for layout optimization)
  const avgCharWidth = fontSize * 0.6;
  const lineHeight = getOptimalLineHeight(fontSize, containsSanskrit(text));

  const width = text.length * avgCharWidth;
  const lines = Math.ceil(width / 300); // Assume 300px container width
  const height = lines * lineHeight;

  const result = { width, height };
  textMeasurementCache.set(cacheKey, result);

  return result;
};

/**
 * Clear text measurement cache (call when theme changes)
 */
export const clearTextMeasurementCache = (): void => {
  textMeasurementCache.clear();
};

/**
 * Optimize text for screen readers
 */
export const optimizeForScreenReader = (
  sanskrit: string,
  transliteration: string,
  translation: string
): string => {
  // Create a screen reader friendly version
  const parts = [];

  if (sanskrit) {
    parts.push(`Sanskrit: ${sanskrit}`);
  }

  if (transliteration) {
    parts.push(`Pronunciation: ${transliteration}`);
  }

  if (translation) {
    parts.push(`Translation: ${translation}`);
  }

  return parts.join('. ');
};

/**
 * Text truncation with proper word boundaries
 */
export const truncateText = (
  text: string,
  maxLength: number,
  preserveWords: boolean = true
): string => {
  if (text.length <= maxLength) {
    return text;
  }

  if (!preserveWords) {
    return text.substring(0, maxLength - 3) + '...';
  }

  // Find the last space before maxLength
  const truncated = text.substring(0, maxLength - 3);
  const lastSpace = truncated.lastIndexOf(' ');

  if (lastSpace > maxLength * 0.7) {
    return truncated.substring(0, lastSpace) + '...';
  }

  return truncated + '...';
};
