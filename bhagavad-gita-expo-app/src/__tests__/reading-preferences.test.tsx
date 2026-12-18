import React from 'react';
import { Modal } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider } from '../context/AppContext';
import ProfileScreen from '../../app/(tabs)/profile';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) => ReactActual.createElement(View, props, children),
  };
});

jest.mock('../components/SacredBackground', () => ({
  SacredBackground: () => null,
}));

const PREFS_KEY = '@bhagavad_gita:user_preferences';
const FAVORITES_KEY = '@bhagavad_gita:favorites';

describe('ProfileScreen - Persisted Reading Preferences', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('shows honest local storage status with live favorite count and removes dead settings/auth UI', async () => {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(['2.47', '4.7', '18.66']));

    const { getByText, getByTestId, queryByText } = render(
      <AppProvider>
        <ProfileScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('favorites-status-count').props.children).toBe(
        '3 favorite verses stored locally'
      );
    });

    expect(getByText('Saved on This Device')).toBeTruthy();
    expect(getByText('Reading Preferences')).toBeTruthy();
    expect(getByText('Show Sanskrit')).toBeTruthy();
    expect(getByText('Text Size')).toBeTruthy();
    expect(getByText('Default Verse Tab')).toBeTruthy();
    expect(getByText('Reset Reading Data')).toBeTruthy();

    // Dead settings and fake auth UI must not be rendered
    expect(queryByText('Sign In')).toBeNull();
    expect(queryByText('Sign Out')).toBeNull();
    expect(queryByText('Continue as Guest')).toBeNull();
    expect(queryByText('Appearance')).toBeNull();
    expect(queryByText('Notifications')).toBeNull();
    expect(queryByText('Language')).toBeNull();
    expect(queryByText('Help & Support')).toBeNull();
    expect(queryByText('Privacy')).toBeNull();
  });

  it('uses singular wording when exactly 1 favorite verse is saved', async () => {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(['2.47']));

    const { getByTestId } = render(
      <AppProvider>
        <ProfileScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('favorites-status-count').props.children).toBe(
        '1 favorite verse stored locally'
      );
    });
  });

  it('updates and persists Show Sanskrit, Text Size, and Default Verse Tab across restarts without losing favorites', async () => {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(['2.47', '4.7', '18.66']));

    const firstRender = render(
      <AppProvider>
        <ProfileScreen />
      </AppProvider>
    );

    // Wait for initial hydration
    await waitFor(() => {
      expect(firstRender.getByTestId('show-sanskrit-toggle').props.accessibilityState.checked).toBe(
        true
      );
      expect(firstRender.getByTestId('favorites-status-count').props.children).toBe(
        '3 favorite verses stored locally'
      );
    });

    // Toggle Show Sanskrit off
    fireEvent.press(firstRender.getByTestId('show-sanskrit-toggle'));
    await waitFor(() => {
      expect(firstRender.getByTestId('show-sanskrit-toggle').props.accessibilityState.checked).toBe(
        false
      );
      expect(firstRender.getByTestId('favorites-status-count').props.children).toBe(
        '3 favorite verses stored locally'
      );
    });

    // Select Large text size
    fireEvent.press(firstRender.getByTestId('text-size-large'));
    await waitFor(() => {
      expect(firstRender.getByTestId('text-size-large').props.accessibilityState.selected).toBe(
        true
      );
    });

    // Select Word by Word default tab
    fireEvent.press(firstRender.getByTestId('default-tab-wordByWord'));
    await waitFor(() => {
      expect(
        firstRender.getByTestId('default-tab-wordByWord').props.accessibilityState.selected
      ).toBe(true);
    });

    // Verify AsyncStorage has all three persisted values
    await waitFor(async () => {
      const storedRaw = await AsyncStorage.getItem(PREFS_KEY);
      expect(storedRaw).not.toBeNull();
      const stored = JSON.parse(storedRaw as string);
      expect(stored.showSanskrit).toBe(false);
      expect(stored.fontSize).toBe('large');
      expect(stored.defaultTranslationView).toBe('wordByWord');
    });

    firstRender.unmount();

    // Simulate app restart by remounting AppProvider + ProfileScreen
    const secondRender = render(
      <AppProvider>
        <ProfileScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(
        secondRender.getByTestId('show-sanskrit-toggle').props.accessibilityState.checked
      ).toBe(false);
      expect(secondRender.getByTestId('text-size-large').props.accessibilityState.selected).toBe(
        true
      );
      expect(
        secondRender.getByTestId('default-tab-wordByWord').props.accessibilityState.selected
      ).toBe(true);
    });
  });

  it('dismisses Reset Reading Data modal via Cancel, backdrop tap, and hardware back without clearing data', async () => {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(['2.47']));

    const { getByTestId, UNSAFE_getByType } = render(
      <AppProvider>
        <ProfileScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('favorites-status-count').props.children).toBe(
        '1 favorite verse stored locally'
      );
    });

    // 1. Dismiss via Cancel
    fireEvent.press(getByTestId('reset-reading-data-btn'));
    expect(UNSAFE_getByType(Modal).props.visible).toBe(true);
    fireEvent.press(getByTestId('cancel-reset-btn'));
    expect(UNSAFE_getByType(Modal).props.visible).toBe(false);

    // 2. Dismiss via backdrop tap
    fireEvent.press(getByTestId('reset-reading-data-btn'));
    expect(UNSAFE_getByType(Modal).props.visible).toBe(true);
    fireEvent.press(getByTestId('reset-modal-backdrop'));
    expect(UNSAFE_getByType(Modal).props.visible).toBe(false);

    // 3. Dismiss via hardware back (onRequestClose)
    fireEvent.press(getByTestId('reset-reading-data-btn'));
    const modal = UNSAFE_getByType(Modal);
    expect(modal.props.visible).toBe(true);
    expect(typeof modal.props.onRequestClose).toBe('function');
    fireEvent(modal, 'requestClose');
    expect(UNSAFE_getByType(Modal).props.visible).toBe(false);

    // Data remains untouched
    expect(getByTestId('favorites-status-count').props.children).toBe(
      '1 favorite verse stored locally'
    );
  });

  it('clears favorites and resets preferences when Reset Reading Data is confirmed', async () => {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(['2.47', '4.7']));
    await AsyncStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        favoriteShlokas: ['2.47', '4.7'],
        defaultTranslationView: 'commentary',
        theme: 'dark',
        fontSize: 'large',
        showSanskrit: false,
      })
    );

    const { getByTestId, UNSAFE_getByType } = render(
      <AppProvider>
        <ProfileScreen />
      </AppProvider>
    );

    await waitFor(() => {
      expect(getByTestId('favorites-status-count').props.children).toBe(
        '2 favorite verses stored locally'
      );
      expect(getByTestId('show-sanskrit-toggle').props.accessibilityState.checked).toBe(false);
      expect(getByTestId('text-size-large').props.accessibilityState.selected).toBe(true);
      expect(
        getByTestId('default-tab-commentary').props.accessibilityState.selected
      ).toBe(true);
    });

    fireEvent.press(getByTestId('reset-reading-data-btn'));
    fireEvent.press(getByTestId('confirm-reset-btn'));

    await waitFor(() => {
      expect(UNSAFE_getByType(Modal).props.visible).toBe(false);
      expect(getByTestId('favorites-status-count').props.children).toBe(
        '0 favorite verses stored locally'
      );
      expect(getByTestId('show-sanskrit-toggle').props.accessibilityState.checked).toBe(true);
      expect(getByTestId('text-size-medium').props.accessibilityState.selected).toBe(true);
      expect(getByTestId('default-tab-english').props.accessibilityState.selected).toBe(true);
    });

    expect(await AsyncStorage.getItem(FAVORITES_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(PREFS_KEY)).toBeNull();
  });
});
