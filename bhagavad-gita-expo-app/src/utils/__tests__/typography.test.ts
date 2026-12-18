import {
  DEVANAGARI_OPTICAL_SCALE,
  EDITORIAL_MAX_WIDTH,
  fonts,
  fontSize,
  getDevanagariFontSize,
  lineHeight,
  tabularNums,
} from '../../theme/typography';
import {
  containsSanskrit,
  getOptimalLineHeight,
  getSanskritFontFamily,
  getSanskritTextProps,
  getTranslationTextProps,
  getTransliterationTextProps,
} from '../textOptimization';

describe('Multi-script editorial typography tokens', () => {
  it('defines explicit semantic font roles without generic serif fallbacks', () => {
    expect(fonts.sanskrit).toBe('NotoSerifDevanagari');
    expect(fonts.body).toBe('CormorantGaramond-Regular');
    expect(fonts.bodySemiBold).toBe('CormorantGaramond-SemiBold');
    expect(fonts.bodyItalic).toBe('CormorantGaramond-Italic');
    expect(fonts.ui).toBe('Inter-Regular');
    expect(fonts.uiSemiBold).toBe('Inter-SemiBold');
  });

  it('applies +12% Devanagari optical scale and 1.75x-1.9x line height ratios', () => {
    expect(DEVANAGARI_OPTICAL_SCALE).toBe(1.12);
    expect(getDevanagariFontSize(18)).toBe(20);
    expect(fontSize.sanskrit).toBe(20);
    expect(fontSize.sanskritSmall).toBeGreaterThanOrEqual(14);
    expect(lineHeight.sanskrit).toBeGreaterThanOrEqual(1.75);
    expect(lineHeight.sanskrit).toBeLessThanOrEqual(1.9);
    expect(lineHeight.sanskritTight).toBeGreaterThanOrEqual(1.75);
    expect(lineHeight.sanskritTight).toBeLessThanOrEqual(1.9);
  });

  it('defines 65ch editorial measure and tabular numerals constant', () => {
    expect(EDITORIAL_MAX_WIDTH).toBe(680);
    expect(tabularNums).toEqual(['tabular-nums']);
  });
});

describe('textOptimization Dynamic Type & script helpers', () => {
  it('returns bundled NotoSerifDevanagari from getSanskritFontFamily', () => {
    expect(getSanskritFontFamily()).toBe('NotoSerifDevanagari');
  });

  it('calculates Devanagari line height within 1.75x-1.9x ratio', () => {
    const devanagariLh = getOptimalLineHeight(20, true);
    expect(devanagariLh).toBe(37); // 20 * 1.85
    expect(devanagariLh / 20).toBeGreaterThanOrEqual(1.75);
    expect(devanagariLh / 20).toBeLessThanOrEqual(1.9);

    const latinLh = getOptimalLineHeight(16, false);
    expect(latinLh).toBe(24); // 16 * 1.5
  });

  it('enables Dynamic Type scaling with bounded maxFontSizeMultiplier', () => {
    const sanskritProps = getSanskritTextProps();
    expect(sanskritProps.allowFontScaling).toBe(true);
    expect(sanskritProps.maxFontSizeMultiplier).toBe(1.3);

    const translitProps = getTransliterationTextProps();
    expect(translitProps.allowFontScaling).toBe(true);
    expect(translitProps.maxFontSizeMultiplier).toBe(1.25);

    const translationProps = getTranslationTextProps();
    expect(translationProps.allowFontScaling).toBe(true);
    expect(translationProps.maxFontSizeMultiplier).toBe(1.5);
    expect(translationProps.adjustsFontSizeToFit).toBe(false);
  });

  it('detects Devanagari script characters accurately', () => {
    expect(containsSanskrit('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन')).toBe(true);
    expect(containsSanskrit('karmaṇy-evādhikāras te')).toBe(false);
  });
});
