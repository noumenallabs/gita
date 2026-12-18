import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ErrorBoundary } from '../ErrorBoundary';
import { colors } from '../../theme/colors';

const ThrowingChild: React.FC<{ shouldThrow: boolean }> = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error('Test render crash');
  }
  return <Text testID="recovered-child">Recovered content</Text>;
};

describe('ErrorBoundary', () => {
  it('renders dark-themed fallback UI when a child throws and recovers on Try Again', () => {
    let shouldThrow = true;
    const ControlledChild = () => <ThrowingChild shouldThrow={shouldThrow} />;

    const { getByText, getByTestId } = render(
      <ErrorBoundary>
        <ControlledChild />
      </ErrorBoundary>
    );

    const title = getByText('Something went wrong');
    const message = getByText('Test render crash');
    const retryText = getByText('Try Again');

    // Verify dark palette colors for readability in dark mode
    const titleStyle = StyleSheet.flatten(title.props.style);
    const messageStyle = StyleSheet.flatten(message.props.style);
    const retryTextStyle = StyleSheet.flatten(retryText.props.style);
    const containerStyle = StyleSheet.flatten(getByTestId('error-boundary-container').props.style);
    const buttonStyle = StyleSheet.flatten(getByTestId('error-boundary-retry').props.style);

    expect(containerStyle.backgroundColor).toBe(colors.bg);
    expect(titleStyle.color).toBe(colors.text);
    expect(messageStyle.color).toBe(colors.textSoft);
    expect(buttonStyle.backgroundColor).toBe(colors.accent);
    expect(retryTextStyle.color).toBe(colors.bg);

    // Fix child and press Try Again
    shouldThrow = false;
    fireEvent.press(retryText);

    expect(getByTestId('recovered-child')).toBeTruthy();
  });
});
