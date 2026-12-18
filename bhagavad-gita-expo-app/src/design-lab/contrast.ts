export interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

export type WcagLevel = 'AAA' | 'AA' | 'AA Large' | 'FAIL';

export interface ContrastResult {
  ratio: number;
  formatted: string;
  level: WcagLevel;
  badgeText: string;
}

export function parseColor(input: string): RGB {
  const trimmed = input.trim();

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      return { r, g, b, a: 1 };
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return { r, g, b, a: 1 };
    }
  }

  const rgbaMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+))?\s*\)$/i
  );
  if (rgbaMatch) {
    return {
      r: Number(rgbaMatch[1]),
      g: Number(rgbaMatch[2]),
      b: Number(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    };
  }

  throw new Error(`Unsupported color format: ${input}`);
}

export function compositeOver(foreground: RGB, background: RGB): RGB {
  const alpha = foreground.a;
  return {
    r: Math.round(foreground.r * alpha + background.r * (1 - alpha)),
    g: Math.round(foreground.g * alpha + background.g * (1 - alpha)),
    b: Math.round(foreground.b * alpha + background.b * (1 - alpha)),
    a: 1,
  };
}

function channelToLinear(channel: number): number {
  const sRGB = channel / 255;
  return sRGB <= 0.04045 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(color: string | RGB): number {
  const rgb = typeof color === 'string' ? parseColor(color) : color;
  const r = channelToLinear(rgb.r);
  const g = channelToLinear(rgb.g);
  const b = channelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(foreground: string, background: string): number {
  const bg = parseColor(background);
  const fgRaw = parseColor(foreground);
  const fg = fgRaw.a < 1 ? compositeOver(fgRaw, bg) : fgRaw;

  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

export function getWcagBadge(foreground: string, background: string): ContrastResult {
  const ratio = getContrastRatio(foreground, background);
  const formatted = `${ratio.toFixed(1)}:1`;

  let level: WcagLevel;
  if (ratio >= 7) {
    level = 'AAA';
  } else if (ratio >= 4.5) {
    level = 'AA';
  } else if (ratio >= 3) {
    level = 'AA Large';
  } else {
    level = 'FAIL';
  }

  return {
    ratio,
    formatted,
    level,
    badgeText: `${formatted} ${level}`,
  };
}
