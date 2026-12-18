import type { TextStyle } from 'react-native';

export const DEVANAGARI_OPTICAL_SCALE = 1.12;
export const EDITORIAL_MAX_WIDTH = 680;
export const tabularNums: NonNullable<TextStyle['fontVariant']> = ['tabular-nums'];

export const getDevanagariFontSize = (latinFontSize: number): number =>
  Math.round(latinFontSize * DEVANAGARI_OPTICAL_SCALE);

export const fonts = {
  sanskrit: 'NotoSerifDevanagari',
  body: 'CormorantGaramond-Regular',
  bodySemiBold: 'CormorantGaramond-SemiBold',
  bodyItalic: 'CormorantGaramond-Italic',
  ui: 'Inter-Regular',
  uiSemiBold: 'Inter-SemiBold',
};

export const fontSize = {
  micro: 10,
  caption: 11,
  small: 12,
  ui: 13,
  sanskritSmall: getDevanagariFontSize(12.5), // 14px minimum legible Devanagari
  body: 15,
  bodyLarge: 16,
  verse: 17,
  sanskrit: getDevanagariFontSize(18), // 20px (+12% optical scale over Latin verse prose)
  heading: 22,
  title: 26,
  hero: 40,
  streak: 48,
};

export const lineHeight = {
  tight: 1.3,
  normal: 1.5,
  relaxed: 1.7,
  sanskrit: 1.85,
  sanskritTight: 1.75,
};

export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1.5,
  widest: 3,
};
