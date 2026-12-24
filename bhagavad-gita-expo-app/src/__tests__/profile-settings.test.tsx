import React from 'react';
import { Linking, Text } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider } from '../context/AppContext';
import { ResponsiveProvider } from '../context/ResponsiveContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import ProfileScreen from '../../app/(tabs)/profile';

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) => ReactActual.createElement(View, props, children),
    SafeAreaProvider: ({ children }: any) => children,
  };
});

jest.mock('../components/SacredBackground', () => ({
  SacredBackground: () => null,
}));

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <AppProvider>
      <ResponsiveProvider>
        <ThemeProvider>{ui}</ThemeProvider>
      </ResponsiveProvider>
    </AppProvider>
  );
}

describe('ThemeProvider hydration', () => {
  const storageMap = new Map<string, string>();

  beforeEach(() => {
    storageMap.clear();
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) =>
      Promise.resolve(storageMap.get(key) ?? null)
    );
    (AsyncStorage.setItem as jest.Mock).mockImplementation((key: string, value: string) => {
      storageMap.set(key, value);
      return Promise.resolve();
    });
  });

  const ThemeProbe = () => {
    const { isDark, isHighContrast, theme } = useTheme();
    return (
      <Text testID="theme-probe">
        {`${isDark ? 'dark' : 'light'}|${isHighContrast ? 'hc' : 'normal'}|${theme.fontSizePreference}`}
      </Text>
    );
  };

  it('hydrates persisted theme, high contrast, and font size from AsyncStorage', async () => {
    storageMap.set(
      '@bhagavad_gita:user_preferences',
      JSON.stringify({
        favoriteShlokas: [],
        defaultTranslationView: 'english',
        theme: 'light',
        fontSize: 'large',
        showSanskrit: true,
        highContrast: true,
        language: 'hindi',
        notificationsEnabled: false,
      })
    );

    const { getByTestId } = renderWithProviders(<ThemeProbe />);

    await waitFor(() => {
      expect(getByTestId('theme-probe').props.children).toBe('light|hc|large');
    });
  });

  it('falls back to dark default theme when AsyncStorage fails', async () => {
    (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage unavailable'));

    const { getByTestId } = renderWithProviders(<ThemeProbe />);

    await waitFor(() => {
      expect(getByTestId('theme-probe').props.children).toBe('dark|normal|medium');
    });
  });
});

describe('ProfileScreen settings and persistence', () => {
  const storageMap = new Map<string, string>();

  beforeEach(() => {
    storageMap.clear();
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) =>
      Promise.resolve(storageMap.get(key) ?? null)
    );
    (AsyncStorage.setItem as jest.Mock).mockImplementation((key: string, value: string) => {
      storageMap.set(key, value);
      return Promise.resolve();
    });
    (AsyncStorage.removeItem as jest.Mock).mockImplementation((key: string) => {
      storageMap.delete(key);
      return Promise.resolve();
    });
  });

  it('opens Appearance sheet with AccessibilitySettings and reflects theme and font size updates', async () => {
    const { getByTestId, queryByTestId } = renderWithProviders(<ProfileScreen />);

    await waitFor(() => {
      expect(getByTestId('setting-value-appearance').props.children).toBe('Dark · Medium');
    });

    fireEvent.press(getByTestId('setting-row-appearance'));
    expect(getByTestId('accessibility-settings')).toBeTruthy();

    fireEvent.press(getByTestId('theme-option-light'));
    fireEvent.press(getByTestId('font-size-option-large'));
    fireEvent(getByTestId('high-contrast-switch'), 'valueChange', true);
    fireEvent(getByTestId('reduce-motion-switch'), 'valueChange', true);

    await waitFor(() => {
      expect(getByTestId('setting-value-appearance').props.children).toBe('Light · Large');
    });

    fireEvent.press(getByTestId('appearance-done-btn'));
    expect(queryByTestId('accessibility-settings')).toBeNull();
  });

  it('displays honest Off notifications status and opens explanation sheet', async () => {
    const { getByTestId, getByText } = renderWithProviders(<ProfileScreen />);

    await waitFor(() => {
      expect(getByTestId('setting-value-notifications').props.children).toBe('Off');
    });

    fireEvent.press(getByTestId('setting-row-notifications'));
    expect(getByTestId('notifications-sheet')).toBeTruthy();
    expect(getByText(/Daily verse reminders are not yet enabled on this device/i)).toBeTruthy();
  });

  it('opens Language picker, updates selection, and persists reading language', async () => {
    const { getByTestId } = renderWithProviders(<ProfileScreen />);

    await waitFor(() => {
      expect(getByTestId('setting-value-language').props.children).toBe('English');
    });

    fireEvent.press(getByTestId('setting-row-language'));
    expect(getByTestId('language-sheet')).toBeTruthy();

    fireEvent.press(getByTestId('language-option-sanskrit'));

    await waitFor(() => {
      expect(getByTestId('setting-value-language').props.children).toBe('Sanskrit');
    });

    const savedRaw = storageMap.get('@bhagavad_gita:user_preferences');
    expect(savedRaw).toBeDefined();
    expect(JSON.parse(savedRaw!).language).toBe('sanskrit');
  });

  it('opens Help & Support and Privacy sheets with Linking.openURL and fallback handling', async () => {
    const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined as any);

    const { getByTestId, getByText } = renderWithProviders(<ProfileScreen />);

    // Help & Support - successful openURL
    fireEvent.press(getByTestId('setting-row-support'));
    expect(getByTestId('support-sheet')).toBeTruthy();
    fireEvent.press(getByTestId('support-email-btn'));

    await waitFor(() => {
      expect(openUrlSpy).toHaveBeenCalledWith(expect.stringContaining('mailto:support@bhagavadgita.app'));
    });

    // Privacy - fallback when canOpenURL returns false
    canOpenSpy.mockResolvedValueOnce(false);
    fireEvent.press(getByTestId('sheet-done-btn'));
    fireEvent.press(getByTestId('setting-row-privacy'));
    expect(getByTestId('privacy-sheet')).toBeTruthy();
    fireEvent.press(getByTestId('privacy-policy-btn'));

    await waitFor(() => {
      expect(getByTestId('link-fallback-message')).toBeTruthy();
      expect(getByText(/support@bhagavadgita.app/i)).toBeTruthy();
    });

    canOpenSpy.mockRestore();
    openUrlSpy.mockRestore();
  });

  it('persists guest sign-in across remounts and clears it on sign out', async () => {
    const firstRender = renderWithProviders(<ProfileScreen />);

    await waitFor(() => {
      expect(firstRender.getByTestId('sign-in-btn')).toBeTruthy();
    });

    fireEvent.press(firstRender.getByTestId('sign-in-btn'));
    fireEvent.press(firstRender.getByTestId('continue-guest-btn'));

    await waitFor(() => {
      expect(firstRender.getByText('Guest User')).toBeTruthy();
      expect(storageMap.get('@bhagavad_gita:guest_signed_in')).toBe('true');
    });

    firstRender.unmount();

    // Remount to simulate app restart
    const secondRender = renderWithProviders(<ProfileScreen />);

    await waitFor(() => {
      expect(secondRender.getByText('Guest User')).toBeTruthy();
      expect(secondRender.getByTestId('sign-out-btn')).toBeTruthy();
    });

    // Sign out and verify persistence cleared
    fireEvent.press(secondRender.getByTestId('sign-out-btn'));

    await waitFor(() => {
      expect(secondRender.getByTestId('sign-in-btn')).toBeTruthy();
      expect(storageMap.get('@bhagavad_gita:guest_signed_in')).toBe('false');
    });
  });

  it('falls back safely when AsyncStorage throws on load', async () => {
    (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Disk error'));

    const { getByTestId } = renderWithProviders(<ProfileScreen />);

    await waitFor(() => {
      expect(getByTestId('sign-in-btn')).toBeTruthy();
      expect(getByTestId('setting-value-appearance').props.children).toBe('Dark · Medium');
      expect(getByTestId('setting-value-notifications').props.children).toBe('Off');
      expect(getByTestId('setting-value-language').props.children).toBe('English');
    });
  });
});
