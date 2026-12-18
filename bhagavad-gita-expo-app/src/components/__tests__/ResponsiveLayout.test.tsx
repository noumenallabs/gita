import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { PageContainer, PAGE_MAX_WIDTH } from '../PageContainer';
import { SacredBackground } from '../SacredBackground';
import { FrostedNavBar, NAV_TABS } from '../FrostedNavBar';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({ top: 44, bottom: 34, left: 0, right: 0 })),
}));

jest.mock('expo-blur', () => {
  const { View } = require('react-native');
  return {
    BlurView: ({ children, style }: any) => <View style={style}>{children}</View>,
  };
});

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

describe('PageContainer', () => {
  it('enforces 720px maxWidth for reading variant by default', () => {
    const { getByTestId } = render(
      <PageContainer testID="reading-container">
        <Text>Verse</Text>
      </PageContainer>
    );
    const flattened = StyleSheet.flatten(getByTestId('reading-container').props.style);
    expect(flattened.maxWidth).toBe(PAGE_MAX_WIDTH.reading);
    expect(flattened.maxWidth).toBe(720);
    expect(flattened.alignSelf).toBe('center');
  });

  it('enforces 1040px maxWidth for wide variant', () => {
    const { getByTestId } = render(
      <PageContainer variant="wide" testID="wide-container">
        <Text>Chapters</Text>
      </PageContainer>
    );
    const flattened = StyleSheet.flatten(getByTestId('wide-container').props.style);
    expect(flattened.maxWidth).toBe(PAGE_MAX_WIDTH.wide);
    expect(flattened.maxWidth).toBe(1040);
  });
});

describe('SacredBackground', () => {
  it('renders SVG radial gradients with pointerEvents disabled', () => {
    const { getByTestId, toJSON } = render(<SacredBackground />);
    const container = getByTestId('sacred-background');
    expect(container.props.pointerEvents).toBe('none');
    const serialized = JSON.stringify(toJSON());
    expect(serialized).toContain('sacredGlowTopRight');
    expect(serialized).toContain('sacredGlowBottomLeft');
  });
});

describe('FrostedNavBar', () => {
  it('aligns all four active routes without legacy journey key', () => {
    expect(NAV_TABS.map((t) => t.key)).toEqual(['home', 'chapters', 'favorites', 'profile']);
    expect(NAV_TABS.map((t) => t.routeName)).toEqual(['index', 'chapters', 'favorites', 'profile']);
  });

  it('applies bottom safe-area inset dynamically and invokes onChange', () => {
    const onChange = jest.fn();
    const { getByTestId, getByLabelText } = render(
      <FrostedNavBar active="index" onChange={onChange} />
    );

    const inner = getByTestId('frosted-nav-bar-inner');
    const flattened = StyleSheet.flatten(inner.props.style);
    expect(flattened.paddingBottom).toBe(34);

    fireEvent.press(getByLabelText('Chapters'));
    expect(onChange).toHaveBeenCalledWith('chapters');

    fireEvent.press(getByLabelText('Favorites'));
    expect(onChange).toHaveBeenCalledWith('favorites');
  });
});
