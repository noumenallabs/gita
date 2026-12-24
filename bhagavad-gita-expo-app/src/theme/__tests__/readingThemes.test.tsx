import React from 'react';
import { Text, Pressable } from 'react-native';
import * as ReactNative from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  darkPalette,
  lightPalette,
  sepiaPalette,
  palettes,
  ResolvedThemeMode,
} from '../colors';
import { cardStyle } from '../cardStyles';
import {
  ReadingThemeProvider,
  THEME_STORAGE_KEY,
  useTheme,
} from '../../context/ThemeContext';
import { ReadingSurfaceSwitcher } from '../../components/ReadingSurfaceSwitcher';
import ProfileScreen from '../../../app/(tabs)/profile';

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((channel) => {
    const sRGB = channel / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Contemplative Reading Theme Palettes', () => {
  const modes: ResolvedThemeMode[] = ['dark', 'light', 'sepia'];

  it('defines the three canonical surface colors', () => {
    expect(darkPalette.surface).toBe('#141210');
    expect(lightPalette.surface).toBe('#FAF7F2');
    expect(sepiaPalette.surface).toBe('#F4ECD8');
  });

  it('uses warm paper and parchment hues in Light and Sepia modes rather than cool grays', () => {
    for (const palette of [lightPalette, sepiaPalette]) {
      const [r, g, b] = parseHexRgb(palette.surface);
      expect(r).toBeGreaterThanOrEqual(g);
      expect(g).toBeGreaterThan(b);
      expect(palette.surface.toLowerCase()).not.toBe('#f9fafb');
    }
  });

  it.each(modes)(
    'meets >= 7:1 WCAG AAA contrast for primary verse reading text in %s mode',
    (mode) => {
      const p = palettes[mode];
      expect(contrastRatio(p.onSurface, p.surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(p.onSurface, p.surfaceContainer)).toBeGreaterThanOrEqual(7);
    }
  );

  it.each(modes)(
    'meets >= 4.5:1 WCAG AA contrast for secondary text, muted labels, and UI controls in %s mode',
    (mode) => {
      const p = palettes[mode];
      expect(contrastRatio(p.onSurfaceVariant, p.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onSurfaceVariant, p.surfaceContainer)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onSurfaceMuted, p.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onSurfaceMuted, p.surfaceContainer)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onSurfaceMuted, p.surfaceVariant)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.primary, p.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.primary, p.surfaceContainer)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onPrimary, p.primary)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onPrimaryContainer, p.primaryContainer)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.error, p.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.success, p.surface)).toBeGreaterThanOrEqual(4.5);
    }
  );

  it('sets dynamic status bar styles and subtle Light/Sepia ambient glow opacities', () => {
    expect(darkPalette.statusBarStyle).toBe('light');
    expect(lightPalette.statusBarStyle).toBe('dark');
    expect(sepiaPalette.statusBarStyle).toBe('dark');
    expect(lightPalette.glowTopOpacity).toBeLessThan(darkPalette.glowTopOpacity);
    expect(sepiaPalette.glowTopOpacity).toBeLessThan(darkPalette.glowTopOpacity);
  });

  it('generates dynamic cardStyle matching the active palette', () => {
    const sepiaCard = cardStyle(sepiaPalette);
    expect(sepiaCard.backgroundColor).toBe(sepiaPalette.surfaceContainer);
    expect(sepiaCard.borderColor).toBe(sepiaPalette.outline);

    const lightCard = cardStyle(lightPalette);
    expect(lightCard.backgroundColor).toBe(lightPalette.surfaceContainer);
    expect(lightCard.borderColor).toBe(lightPalette.outline);
  });
});

function ThemeInspector() {
  const { mode, resolvedMode, palette, statusBarStyle, isThemeLoaded, setThemeMode } = useTheme();
  return (
    <>
      <Text testID="theme-mode">{mode}</Text>
      <Text testID="theme-resolved">{resolvedMode}</Text>
      <Text testID="theme-surface">{palette.surface}</Text>
      <Text testID="theme-statusbar">{statusBarStyle}</Text>
      <Text testID="theme-loaded">{String(isThemeLoaded)}</Text>
      <Pressable testID="set-sepia" onPress={() => setThemeMode('sepia')}>
        <Text>Set Sepia</Text>
      </Pressable>
      <Pressable testID="set-system" onPress={() => setThemeMode('system')}>
        <Text>Set System</Text>
      </Pressable>
    </>
  );
}

describe('ReadingThemeProvider & Switchers', () => {
  let colorSchemeSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    colorSchemeSpy = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
  });

  afterEach(() => {
    colorSchemeSpy.mockRestore();
  });

  it('restores a saved theme mode from AsyncStorage and marks theme loaded', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('sepia');

    const { getByTestId } = render(
      <ReadingThemeProvider>
        <ThemeInspector />
      </ReadingThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('theme-loaded').props.children).toBe('true');
    });

    expect(AsyncStorage.getItem).toHaveBeenCalledWith(THEME_STORAGE_KEY);
    expect(getByTestId('theme-mode').props.children).toBe('sepia');
    expect(getByTestId('theme-resolved').props.children).toBe('sepia');
    expect(getByTestId('theme-surface').props.children).toBe('#F4ECD8');
    expect(getByTestId('theme-statusbar').props.children).toBe('dark');
  });

  it('persists selected theme mode to AsyncStorage', async () => {
    const { getByTestId } = render(
      <ReadingThemeProvider>
        <ThemeInspector />
      </ReadingThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('theme-loaded').props.children).toBe('true');
    });

    fireEvent.press(getByTestId('set-sepia'));

    await waitFor(() => {
      expect(getByTestId('theme-resolved').props.children).toBe('sepia');
    });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, 'sepia');
  });

  it('syncs with OS appearance when mode is system', async () => {
    colorSchemeSpy.mockReturnValue('light');

    const { getByTestId } = render(
      <ReadingThemeProvider initialMode="system">
        <ThemeInspector />
      </ReadingThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('theme-loaded').props.children).toBe('true');
    });

    expect(getByTestId('theme-mode').props.children).toBe('system');
    expect(getByTestId('theme-resolved').props.children).toBe('light');
    expect(getByTestId('theme-surface').props.children).toBe('#FAF7F2');
    expect(getByTestId('theme-statusbar').props.children).toBe('dark');
  });

  it('cycles Dark -> Light -> Sepia -> Dark via ReadingSurfaceSwitcher', async () => {
    const { getByTestId } = render(
      <ReadingThemeProvider initialMode="dark">
        <ReadingSurfaceSwitcher />
        <ThemeInspector />
      </ReadingThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('theme-loaded').props.children).toBe('true');
    });

    expect(getByTestId('theme-resolved').props.children).toBe('dark');

    fireEvent.press(getByTestId('reading-surface-switcher'));
    await waitFor(() => {
      expect(getByTestId('theme-resolved').props.children).toBe('light');
    });

    fireEvent.press(getByTestId('reading-surface-switcher'));
    await waitFor(() => {
      expect(getByTestId('theme-resolved').props.children).toBe('sepia');
    });

    fireEvent.press(getByTestId('reading-surface-switcher'));
    await waitFor(() => {
      expect(getByTestId('theme-resolved').props.children).toBe('dark');
    });
  });

  it('updates theme mode from the ProfileScreen segmented Appearance picker', async () => {
    const { getByTestId } = render(
      <ReadingThemeProvider initialMode="dark">
        <ProfileScreen />
      </ReadingThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('appearance-active-value').props.children).toBe('Dark');
    });

    fireEvent.press(getByTestId('theme-option-sepia'));
    await waitFor(() => {
      expect(getByTestId('appearance-active-value').props.children).toBe('Sepia');
    });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, 'sepia');

    fireEvent.press(getByTestId('theme-option-light'));
    await waitFor(() => {
      expect(getByTestId('appearance-active-value').props.children).toBe('Light');
    });

    fireEvent.press(getByTestId('theme-option-system'));
    await waitFor(() => {
      expect(getByTestId('appearance-active-value').props.children).toBe('System');
    });
  });
});
