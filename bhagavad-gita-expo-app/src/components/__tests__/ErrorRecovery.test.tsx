import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ErrorBoundary } from '../ErrorBoundary';
import { ErrorStateCard } from '../ErrorStateCard';
import { OfflineBanner } from '../OfflineBanner';
import { colors } from '../../theme/colors';

function CrashingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('SECRET_RAW_STACK_BOOM_12345');
  }
  return <Text>Recovered content</Text>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dark-themed fallback with plain copy, no raw error message, and logs raw error to console.error', () => {
    const { getByTestId, getByText, queryByText } = render(
      <ErrorBoundary>
        <CrashingChild shouldThrow />
      </ErrorBoundary>
    );

    const container = getByTestId('error-boundary-fallback');
    const flatContainerStyle = StyleSheet.flatten(container.props.style);
    expect(flatContainerStyle.backgroundColor).toBe(colors.bg);

    const retryBtn = getByTestId('error-boundary-retry-button');
    const flatBtnStyle = StyleSheet.flatten(retryBtn.props.style);
    expect(flatBtnStyle.backgroundColor).toBe(colors.accent);

    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Try Again')).toBeTruthy();
    expect(queryByText(/SECRET_RAW_STACK_BOOM_12345/)).toBeNull();
    expect(console.error).toHaveBeenCalledWith(
      '[ErrorBoundary]',
      expect.objectContaining({ message: 'SECRET_RAW_STACK_BOOM_12345' }),
      expect.anything()
    );
  });

  it('resets error state when Try Again is pressed', () => {
    let shouldThrow = true;
    function ToggleCrash() {
      return <CrashingChild shouldThrow={shouldThrow} />;
    }

    const { getByTestId, getByText } = render(
      <ErrorBoundary>
        <ToggleCrash />
      </ErrorBoundary>
    );

    shouldThrow = false;
    fireEvent.press(getByTestId('error-boundary-retry-button'));

    expect(getByText('Recovered content')).toBeTruthy();
  });
});

describe('ErrorStateCard', () => {
  it('renders plain copy and triggers onRetry when Retry button is pressed', () => {
    const onRetry = jest.fn();
    const { getByText, getByTestId } = render(
      <ErrorStateCard
        title="Could not load verse"
        message="Check your connection and try again."
        onRetry={onRetry}
      />
    );

    expect(getByText('Could not load verse')).toBeTruthy();
    expect(getByText('Check your connection and try again.')).toBeTruthy();

    fireEvent.press(getByTestId('error-state-retry-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('OfflineBanner', () => {
  it('renders when visible, invokes onRetry, dismisses on close, and disappears when visible becomes false', () => {
    const onRetry = jest.fn();
    const { getByTestId, queryByTestId, rerender } = render(
      <OfflineBanner visible onRetry={onRetry} />
    );

    expect(getByTestId('offline-banner')).toBeTruthy();
    fireEvent.press(getByTestId('offline-banner-retry-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('offline-banner-dismiss-button'));
    expect(queryByTestId('offline-banner')).toBeNull();

    // Online transition resets dismissed state
    rerender(<OfflineBanner visible={false} onRetry={onRetry} />);
    expect(queryByTestId('offline-banner')).toBeNull();

    rerender(<OfflineBanner visible onRetry={onRetry} />);
    expect(getByTestId('offline-banner')).toBeTruthy();
  });
});
