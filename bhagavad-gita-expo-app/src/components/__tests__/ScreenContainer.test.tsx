import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { ScreenContainer } from '../ScreenContainer';
import { colors, spacing } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { badgeStyle } from '../../theme/cardStyles';

describe('ScreenContainer', () => {
  it('renders children inside a centered 720px max-width container with 16px horizontal padding', () => {
    const { getByTestId, getByText } = render(
      <ScreenContainer testID="screen-container">
        <Text>Shloka Content</Text>
      </ScreenContainer>
    );

    expect(getByText('Shloka Content')).toBeTruthy();

    const container = getByTestId('screen-container');
    const flattened = StyleSheet.flatten(container.props.style);

    expect(flattened).toMatchObject({
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: spacing.lg,
    });
  });

  it('merges custom styles with base container styles', () => {
    const { getByTestId } = render(
      <ScreenContainer testID="screen-container" style={{ flex: 1 }}>
        <Text>Flex Content</Text>
      </ScreenContainer>
    );

    const container = getByTestId('screen-container');
    const flattened = StyleSheet.flatten(container.props.style);

    expect(flattened).toMatchObject({
      flex: 1,
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: spacing.lg,
    });
  });
});

describe('Theme typography and badge tokens', () => {
  it('maps fonts.sanskrit to NotoSerifDevanagari', () => {
    expect(fonts.sanskrit).toBe('NotoSerifDevanagari');
  });

  it('uses warm gold accentBorder token in badgeStyle', () => {
    expect(colors.accentBorder).toBe('rgba(212,162,76,0.18)');
    expect(badgeStyle().borderColor).toBe(colors.accentBorder);
  });
});
