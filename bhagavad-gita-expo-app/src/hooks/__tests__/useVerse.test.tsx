import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useVerse } from '../useGitaData';
import * as api from '../../services/api';

jest.mock('../../services/api', () => ({
  fetchVerse: jest.fn(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useVerse', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('disables queries for out-of-range verse numbers', () => {
    const { result } = renderHook(() => useVerse(1, 48), {
      wrapper: createWrapper(),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(api.fetchVerse).not.toHaveBeenCalled();
  });

  it('disables queries for NaN or invalid chapters', () => {
    const { result } = renderHook(() => useVerse(Number.NaN, Number.NaN), {
      wrapper: createWrapper(),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(api.fetchVerse).not.toHaveBeenCalled();
  });

  it('falls back to local data when API fails and local entry exists', async () => {
    (api.fetchVerse as jest.Mock).mockRejectedValue(new Error('Network down'));

    const { result } = renderHook(() => useVerse(2, 47), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe('2.47');
  });

  it('throws a clean error instead of returning undefined when local fallback is missing', async () => {
    (api.fetchVerse as jest.Mock).mockRejectedValue(new Error('Network down'));

    const { result } = renderHook(() => useVerse(18, 78), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
    expect(result.current.error?.message).toContain('18.78');
  });
});
