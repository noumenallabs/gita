import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { colors, spacing, radius, fonts, fontSize, lineHeight, letterSpacing } from '../index';
import { ErrorBoundary } from '../../components/ErrorBoundary';

describe('W3C DTCG 2025.10 Design Tokens', () => {
  it('exports all required warm dark palette and semantic glass/alpha color tokens', () => {
    expect(colors.bg).toBe('#110b04');
    expect(colors.card).toBe('#1c1208');
    expect(colors.accent).toBe('#d4a24c');
    expect(colors.text).toBe('#f5ead6');
    expect(colors.glassSubtle).toBe('rgba(255,255,255,0.03)');
    expect(colors.glassSurface).toBe('rgba(255,255,255,0.04)');
    expect(colors.glassBorder).toBe('rgba(255,255,255,0.05)');
    expect(colors.accentBorder).toBe('rgba(212,162,76,0.12)');
    expect(colors.tabBarBg).toBe('rgba(12,8,3,0.9)');
    expect(colors.tabBarBorder).toBe('rgba(61,42,18,0.5)');
  });

  it('exports defined typography and layout tokens without legacy undefined keys', () => {
    expect(fonts.body).toBe('CormorantGaramond-Regular');
    expect(fonts.bodySemiBold).toBe('CormorantGaramond-SemiBold');
    expect(fonts.sanskrit).toBe('serif');
    expect(fontSize.heading).toBe(22);
    expect(fontSize.bodyLarge).toBe(16);
    expect(fontSize.display).toBe(64);
    expect(spacing.tabBarClearance).toBe(100);
    expect(radius.full).toBe(999);
    expect(lineHeight.relaxed).toBe(1.7);
    expect(letterSpacing.widest).toBe(3);
  });

  it('renders ErrorBoundary fallback with semantic tokens and recovers on retry', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    const FlakyChild = () => {
      if (shouldThrow) {
        throw new Error('Test failure');
      }
      return <Text>Recovered</Text>;
    };

    const { getByText } = render(
      <ErrorBoundary>
        <FlakyChild />
      </ErrorBoundary>
    );

    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Test failure')).toBeTruthy();

    shouldThrow = false;
    fireEvent.press(getByText('Try Again'));
    expect(getByText('Recovered')).toBeTruthy();

    consoleSpy.mockRestore();
  });
});
