// AUTO-GENERATED FROM src/theme/tokens.json — DO NOT EDIT DIRECTLY.
// Run `npm run tokens:generate` to regenerate.

export const colors = {
  bg: '#110b04',
  bgDeep: '#0c0803',
  card: '#1c1208',
  cardHover: '#241a0e',
  border: '#3d2a12',
  borderLight: '#2e1f0d',
  accent: '#d4a24c',
  accentSoft: 'rgba(212,162,76,0.09)',
  accentBorder: 'rgba(212,162,76,0.12)',
  accentMedium: 'rgba(212,162,76,0.15)',
  glow: 'rgba(212,162,76,0.06)',
  glassSubtle: 'rgba(255,255,255,0.03)',
  glassSurface: 'rgba(255,255,255,0.04)',
  glassBorder: 'rgba(255,255,255,0.05)',
  tabBarBg: 'rgba(12,8,3,0.9)',
  tabBarBorder: 'rgba(61,42,18,0.5)',
  text: '#f5ead6',
  textSoft: '#bfa882',
  textMuted: '#7a6544',
  white: '#ffffff',
  red: '#ef4444',
  redSoft: 'rgba(239,68,68,0.12)',
  green: '#34d399',
  greenSoft: 'rgba(52,211,153,0.1)',
  overlay: 'rgba(0,0,0,0.7)',
} as const;

export type ColorToken = keyof typeof colors;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
  hero: 48,
  tabBarClearance: 100,
} as const;

export type SpacingToken = keyof typeof spacing;

export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 14,
  '2xl': 18,
  '3xl': 22,
  full: 999,
} as const;

export type RadiusToken = keyof typeof radius;
