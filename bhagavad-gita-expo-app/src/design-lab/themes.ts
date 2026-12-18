import { colors, radius, spacing } from '../theme/colors';
import { fonts, fontSize, letterSpacing, lineHeight } from '../theme/typography';

export type DesignLabThemeKey = 'dark' | 'sepia' | 'light';

export interface ThemeSwatchItem {
  label: string;
  tokenName: string;
  hex: string;
  pairWith: string;
  pairLabel: string;
}

export interface DesignLabPalette {
  key: DesignLabThemeKey;
  title: string;
  badge: string;
  bg: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  accent: string;
  accentText: string;
  text: string;
  textSoft: string;
  textMuted: string;
  swatches: ThemeSwatchItem[];
}

export const DESIGN_LAB_PALETTES: Record<DesignLabThemeKey, DesignLabPalette> = {
  dark: {
    key: 'dark',
    title: 'Dark',
    badge: 'NOCTURNE',
    bg: colors.bg,
    surface: colors.card,
    surfaceElevated: colors.cardHover,
    border: colors.border,
    accent: colors.accent,
    accentText: colors.bgDeep,
    text: colors.text,
    textSoft: colors.textSoft,
    textMuted: colors.textMuted,
    swatches: [
      {
        label: 'Primary Background',
        tokenName: 'colors.bg',
        hex: colors.bg,
        pairWith: colors.text,
        pairLabel: 'vs Primary Ink',
      },
      {
        label: 'Card Surface',
        tokenName: 'colors.card',
        hex: colors.card,
        pairWith: colors.text,
        pairLabel: 'vs Primary Ink',
      },
      {
        label: 'Accent Gold',
        tokenName: 'colors.accent',
        hex: colors.accent,
        pairWith: colors.bg,
        pairLabel: 'on Primary Bg',
      },
      {
        label: 'Primary Ink',
        tokenName: 'colors.text',
        hex: colors.text,
        pairWith: colors.bg,
        pairLabel: 'on Primary Bg',
      },
      {
        label: 'Secondary Ink',
        tokenName: 'colors.textSoft',
        hex: colors.textSoft,
        pairWith: colors.card,
        pairLabel: 'on Card Surface',
      },
      {
        label: 'Muted Ink',
        tokenName: 'colors.textMuted',
        hex: colors.textMuted,
        pairWith: colors.card,
        pairLabel: 'on Card Surface',
      },
    ],
  },
  sepia: {
    key: 'sepia',
    title: 'Sepia',
    badge: 'ARCHIVAL',
    bg: '#f4ecd8',
    surface: '#ebe0c7',
    surfaceElevated: '#e2d4b5',
    border: '#cebe9e',
    accent: '#8c6418',
    accentText: '#faf7f2',
    text: '#2b2118',
    textSoft: '#5c4a38',
    textMuted: '#725f4a',
    swatches: [
      {
        label: 'Primary Background',
        tokenName: 'themes.sepia.bg',
        hex: '#f4ecd8',
        pairWith: '#2b2118',
        pairLabel: 'vs Primary Ink',
      },
      {
        label: 'Card Surface',
        tokenName: 'themes.sepia.card',
        hex: '#ebe0c7',
        pairWith: '#2b2118',
        pairLabel: 'vs Primary Ink',
      },
      {
        label: 'Accent Gold',
        tokenName: 'themes.sepia.accent',
        hex: '#8c6418',
        pairWith: '#f4ecd8',
        pairLabel: 'on Primary Bg',
      },
      {
        label: 'Primary Ink',
        tokenName: 'themes.sepia.text',
        hex: '#2b2118',
        pairWith: '#f4ecd8',
        pairLabel: 'on Primary Bg',
      },
      {
        label: 'Secondary Ink',
        tokenName: 'themes.sepia.textSoft',
        hex: '#5c4a38',
        pairWith: '#ebe0c7',
        pairLabel: 'on Card Surface',
      },
      {
        label: 'Muted Ink',
        tokenName: 'themes.sepia.textMuted',
        hex: '#725f4a',
        pairWith: '#ebe0c7',
        pairLabel: 'on Card Surface',
      },
    ],
  },
  light: {
    key: 'light',
    title: 'Light',
    badge: 'DAYLIGHT',
    bg: '#faf7f2',
    surface: '#f2ece1',
    surfaceElevated: '#e8dfd0',
    border: '#dbd1c0',
    accent: '#916617',
    accentText: '#faf7f2',
    text: '#1a1412',
    textSoft: '#574a40',
    textMuted: '#6f6155',
    swatches: [
      {
        label: 'Primary Background',
        tokenName: 'themes.light.bg',
        hex: '#faf7f2',
        pairWith: '#1a1412',
        pairLabel: 'vs Primary Ink',
      },
      {
        label: 'Card Surface',
        tokenName: 'themes.light.card',
        hex: '#f2ece1',
        pairWith: '#1a1412',
        pairLabel: 'vs Primary Ink',
      },
      {
        label: 'Accent Gold',
        tokenName: 'themes.light.accent',
        hex: '#916617',
        pairWith: '#faf7f2',
        pairLabel: 'on Primary Bg',
      },
      {
        label: 'Primary Ink',
        tokenName: 'themes.light.text',
        hex: '#1a1412',
        pairWith: '#faf7f2',
        pairLabel: 'on Primary Bg',
      },
      {
        label: 'Secondary Ink',
        tokenName: 'themes.light.textSoft',
        hex: '#574a40',
        pairWith: '#f2ece1',
        pairLabel: 'on Card Surface',
      },
      {
        label: 'Muted Ink',
        tokenName: 'themes.light.textMuted',
        hex: '#6f6155',
        pairWith: '#f2ece1',
        pairLabel: 'on Card Surface',
      },
    ],
  },
};

export interface TypeScaleRung {
  token: string;
  sample: string;
  fontFamily: string;
  size: number;
  lineHeightMultiplier: number;
  tracking: number;
}

export const ACTIVE_TYPE_SCALE: TypeScaleRung[] = [
  {
    token: 'fontSize.hero',
    sample: 'Bhagavad Gītā',
    fontFamily: fonts.bodySemiBold,
    size: fontSize.hero,
    lineHeightMultiplier: lineHeight.tight,
    tracking: letterSpacing.tight,
  },
  {
    token: 'fontSize.title',
    sample: 'Chapter II: Sāṅkhya Yoga',
    fontFamily: fonts.bodySemiBold,
    size: fontSize.title,
    lineHeightMultiplier: lineHeight.tight,
    tracking: letterSpacing.normal,
  },
  {
    token: 'fontSize.heading',
    sample: 'Equanimity in Action',
    fontFamily: fonts.bodySemiBold,
    size: fontSize.heading,
    lineHeightMultiplier: lineHeight.normal,
    tracking: letterSpacing.normal,
  },
  {
    token: 'fontSize.verse',
    sample: 'Steadfastness in yoga, O Arjuna, is achieved by abandoning attachment.',
    fontFamily: fonts.body,
    size: fontSize.verse,
    lineHeightMultiplier: lineHeight.relaxed,
    tracking: letterSpacing.normal,
  },
  {
    token: 'fontSize.caption',
    sample: 'VERSE 2.47 · SANSKRIT & IAST SPECIMEN',
    fontFamily: fonts.bodySemiBold,
    size: fontSize.caption,
    lineHeightMultiplier: lineHeight.tight,
    tracking: letterSpacing.wider,
  },
];

export const ACTIVE_THEME_TOKENS = {
  colors,
  spacing,
  radius,
  fonts,
  fontSize,
  lineHeight,
  letterSpacing,
};
