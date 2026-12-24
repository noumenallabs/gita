// AUTO-GENERATED FROM src/theme/tokens.json — DO NOT EDIT DIRECTLY.
// Run `npm run tokens:generate` to regenerate.

export const fonts = {
  body: 'CormorantGaramond-Regular',
  bodySemiBold: 'CormorantGaramond-SemiBold',
  bodyItalic: 'CormorantGaramond-Italic',
  sanskrit: 'serif',
} as const;

export type FontToken = keyof typeof fonts;

export const fontSize = {
  micro: 10,
  caption: 11,
  small: 12,
  body: 15,
  bodyLarge: 16,
  verse: 17,
  sanskrit: 20,
  heading: 22,
  title: 26,
  hero: 40,
  streak: 48,
  display: 64,
} as const;

export type FontSizeToken = keyof typeof fontSize;

export const lineHeight = {
  tight: 1.3,
  normal: 1.5,
  relaxed: 1.7,
  sanskrit: 2.2,
  sanskritTight: 2,
} as const;

export type LineHeightToken = keyof typeof lineHeight;

export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1.5,
  widest: 3,
} as const;

export type LetterSpacingToken = keyof typeof letterSpacing;
