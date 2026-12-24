import { cardStyle } from '../cardStyles';
import { colors } from '../colors';

describe('Tonal surface tokens and cardStyle', () => {
  it('defines distinct stepped tonal surface container tokens', () => {
    const surfaces = [
      colors.surfaceLowest,
      colors.surfaceLow,
      colors.surface,
      colors.surfaceHigh,
      colors.surfaceHighest,
    ];
    expect(new Set(surfaces).size).toBe(5);
  });

  it('renders default cards with tonal surface and border highlight', () => {
    const style = cardStyle();
    expect(style.backgroundColor).toBe(colors.surface);
    expect(style.borderColor).toBe(colors.border);
    expect(style.borderTopColor).toBe(colors.borderHighlight);
    expect(style.elevation).toBeGreaterThan(0);
  });

  it('renders glowing cards with elevated tonal surface and non-zero Android elevation', () => {
    const defaultStyle = cardStyle();
    const glowStyle = cardStyle({ glow: true });

    expect(glowStyle.backgroundColor).toBe(colors.surfaceHigh);
    expect(glowStyle.backgroundColor).not.toBe(defaultStyle.backgroundColor);
    expect(glowStyle.borderColor).toBe(colors.borderHighlight);
    expect(glowStyle.elevation).toBeGreaterThan(defaultStyle.elevation as number);
    expect(glowStyle.elevation).not.toBe(0);
  });
});
