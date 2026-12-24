import fs from 'fs';
import path from 'path';
import { colors, radius, spacing } from '../../theme/colors';
import { fonts, fontSize, letterSpacing, lineHeight } from '../../theme/typography';
import { getContrastRatio, getWcagBadge } from '../contrast';
import { isDesignLabEnabled } from '../designLabConfig';
import { DESIGN_LAB_PALETTES } from '../themes';

describe('W3C Design Tokens Format 2025.10 parity', () => {
  const tokensPath = path.resolve(__dirname, '../../../docs/design/tokens.json');
  const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf-8'));

  it('declares W3C Design Tokens Format 2025.10 metadata', () => {
    expect(tokens.$schema).toContain('2025.10');
    expect(tokens.$extensions['com.bhagavadgita.design'].formatVersion).toBe('2025.10');
  });

  it('mirrors every active color token in src/theme/colors.ts', () => {
    expect(tokens.color.$type).toBe('color');
    for (const [key, value] of Object.entries(colors)) {
      const token = tokens.color[key];
      expect(token).toBeDefined();
      expect(token.$value).toBeDefined();
      expect(token.$value.colorSpace).toBe('srgb');
      expect(Array.isArray(token.$value.components)).toBe(true);
      expect(token.$value.components).toHaveLength(3);
      if (value.startsWith('#')) {
        expect(token.$value.hex.toLowerCase()).toBe(value.toLowerCase());
      } else {
        expect(typeof token.$value.alpha).toBe('number');
      }
    }
  });

  it('mirrors every active spacing and radius token in src/theme/colors.ts', () => {
    expect(tokens.spacing.$type).toBe('dimension');
    for (const [key, value] of Object.entries(spacing)) {
      expect(tokens.spacing[key].$value).toEqual({ value, unit: 'px' });
    }

    expect(tokens.radius.$type).toBe('dimension');
    for (const [key, value] of Object.entries(radius)) {
      expect(tokens.radius[key].$value).toEqual({ value, unit: 'px' });
    }
  });

  it('mirrors every active typography token in src/theme/typography.ts', () => {
    expect(tokens.fontFamily.$type).toBe('fontFamily');
    for (const [key, value] of Object.entries(fonts)) {
      expect(tokens.fontFamily[key].$value[0]).toBe(value);
    }

    expect(tokens.fontSize.$type).toBe('dimension');
    for (const [key, value] of Object.entries(fontSize)) {
      expect(tokens.fontSize[key].$value).toEqual({ value, unit: 'px' });
    }

    expect(tokens.lineHeight.$type).toBe('number');
    for (const [key, value] of Object.entries(lineHeight)) {
      expect(tokens.lineHeight[key].$value).toBe(value);
    }

    expect(tokens.letterSpacing.$type).toBe('dimension');
    for (const [key, value] of Object.entries(letterSpacing)) {
      expect(tokens.letterSpacing[key].$value).toEqual({ value, unit: 'px' });
    }
  });
});

describe('Design Lab gating', () => {
  it('enables design lab when __DEV__ is true', () => {
    expect(isDesignLabEnabled(true, undefined)).toBe(true);
  });

  it('enables design lab when EXPO_PUBLIC_DESIGN_LAB=1', () => {
    expect(isDesignLabEnabled(false, '1')).toBe(true);
  });

  it('disables design lab in production when flag is unset or not 1', () => {
    expect(isDesignLabEnabled(false, undefined)).toBe(false);
    expect(isDesignLabEnabled(false, '0')).toBe(false);
    expect(isDesignLabEnabled(false, 'false')).toBe(false);
  });
});

describe('WCAG 2.1 contrast calculation', () => {
  it('computes 21:1 AAA for black on white', () => {
    expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    const badge = getWcagBadge('#000000', '#ffffff');
    expect(badge.level).toBe('AAA');
    expect(badge.badgeText).toBe('21.0:1 AAA');
  });

  it('validates Dark, Sepia, and Light primary text on background meet AAA', () => {
    for (const palette of Object.values(DESIGN_LAB_PALETTES)) {
      const badge = getWcagBadge(palette.text, palette.bg);
      expect(badge.ratio).toBeGreaterThanOrEqual(7);
      expect(badge.level).toBe('AAA');
    }
  });

  it('validates Dark, Sepia, and Light accent gold on background meet at least AA', () => {
    for (const palette of Object.values(DESIGN_LAB_PALETTES)) {
      const badge = getWcagBadge(palette.accent, palette.bg);
      expect(badge.ratio).toBeGreaterThanOrEqual(4.5);
    }
  });
});
