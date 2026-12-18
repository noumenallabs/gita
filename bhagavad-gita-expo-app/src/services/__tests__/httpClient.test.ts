import { ApiError, NetworkError, TimeoutError, createHttpClient } from '../httpClient';
import { fetchChapters } from '../api';

function makeAbortError(message = 'The operation was aborted'): Error {
  const err = new Error(message);
  err.name = 'AbortError';
  return err;
}

function createHangingFetchMock() {
  return jest.fn((_url: string, init?: RequestInit) => {
    return new Promise((_resolve, reject) => {
      const signal = init?.signal;
      if (signal?.aborted) {
        reject(makeAbortError());
        return;
      }
      signal?.addEventListener('abort', () => {
        reject(makeAbortError());
      });
    });
  });
}

function create429Response(retryAfter: string | null) {
  return {
    ok: false,
    status: 429,
    headers: {
      get: (name: string) => (name.toLowerCase() === 'retry-after' ? retryAfter : null),
    },
    json: async () => ({}),
  };
}

function createJsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: () => null,
    },
    json: async () => body,
  };
}

function trackAbortListeners(controller: AbortController) {
  const counts = { added: 0, removed: 0 };
  const origAdd = controller.signal.addEventListener.bind(controller.signal);
  const origRemove = controller.signal.removeEventListener.bind(controller.signal);

  jest
    .spyOn(controller.signal, 'addEventListener')
    .mockImplementation((...args: Parameters<AbortSignal['addEventListener']>) => {
      if (args[0] === 'abort') {
        counts.added += 1;
      }
      return origAdd(...args);
    });

  jest
    .spyOn(controller.signal, 'removeEventListener')
    .mockImplementation((...args: Parameters<AbortSignal['removeEventListener']>) => {
      if (args[0] === 'abort') {
        counts.removed += 1;
      }
      return origRemove(...args);
    });

  return counts;
}

describe('httpClient', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
    global.fetch = originalFetch;
  });

  describe('timeout and retry bounds', () => {
    it('rejects hanging requests with api.ts settings (timeout: 5000, retries: 1) in 11,100ms across 2 attempts', async () => {
      const fetchMock = createHangingFetchMock();
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 1,
      });

      const start = Date.now();
      let settledAt = -1;
      let caughtError: unknown;

      const promise = client.get('/chapters-timeout-test').catch(err => {
        settledAt = Date.now() - start;
        caughtError = err;
      });

      await jest.advanceTimersByTimeAsync(11100);
      await promise;

      expect(caughtError).toBeInstanceOf(TimeoutError);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(settledAt).toBe(11100);
    });

    it('bounds api.ts fetchChapters hanging latency to 11,100ms across 2 attempts', async () => {
      const prevApiUrl = process.env.EXPO_PUBLIC_API_URL;
      process.env.EXPO_PUBLIC_API_URL = 'https://api.example.com';

      try {
        const fetchMock = createHangingFetchMock();
        global.fetch = fetchMock as unknown as typeof fetch;

        const start = Date.now();
        let settledAt = -1;
        let caughtError: unknown;

        const promise = fetchChapters().catch(err => {
          settledAt = Date.now() - start;
          caughtError = err;
        });

        await jest.advanceTimersByTimeAsync(11100);
        await promise;

        expect(caughtError).toBeInstanceOf(TimeoutError);
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(settledAt).toBe(11100);
      } finally {
        if (prevApiUrl === undefined) {
          delete process.env.EXPO_PUBLIC_API_URL;
        } else {
          process.env.EXPO_PUBLIC_API_URL = prevApiUrl;
        }
      }
    });
  });

  describe('caller AbortSignal propagation and cleanup', () => {
    it('rejects at 100ms with AbortError after 1 attempt and leaks 0 listeners', async () => {
      const fetchMock = createHangingFetchMock();
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 15000,
        retries: 2,
      });

      const controller = new AbortController();
      const listeners = trackAbortListeners(controller);

      const start = Date.now();
      let settledAt = -1;
      let caughtError: unknown;

      const promise = client
        .get('/caller-abort-100ms', { signal: controller.signal })
        .catch(err => {
          settledAt = Date.now() - start;
          caughtError = err;
        });

      await jest.advanceTimersByTimeAsync(100);
      controller.abort();
      await promise;

      expect(caughtError).not.toBeInstanceOf(TimeoutError);
      expect((caughtError as { name?: string })?.name).toBe('AbortError');
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(settledAt).toBe(100);
      expect(listeners.added).toBe(1);
      expect(listeners.removed).toBe(1);
    });

    it('rejects pre-aborted signal at 0ms with 0 fetch calls and 0 listeners added', async () => {
      const fetchMock = createHangingFetchMock();
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 2,
      });

      const controller = new AbortController();
      controller.abort();
      const listeners = trackAbortListeners(controller);

      const start = Date.now();
      let settledAt = -1;
      let caughtError: unknown;

      await client.get('/pre-aborted', { signal: controller.signal }).catch(err => {
        settledAt = Date.now() - start;
        caughtError = err;
      });

      expect(caughtError).not.toBeInstanceOf(TimeoutError);
      expect((caughtError as { name?: string })?.name).toBe('AbortError');
      expect(fetchMock).toHaveBeenCalledTimes(0);
      expect(settledAt).toBe(0);
      expect(listeners.added).toBe(0);
      expect(listeners.removed).toBe(0);
    });

    it('rejects immediately when caller aborts during backoff sleep', async () => {
      const fetchMock = jest
        .fn()
        .mockResolvedValueOnce(createJsonResponse(500, { error: { message: 'Server error' } }));
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 2,
      });

      const controller = new AbortController();
      const listeners = trackAbortListeners(controller);

      const start = Date.now();
      let settledAt = -1;
      let caughtError: unknown;

      const promise = client
        .get('/abort-during-backoff', { signal: controller.signal })
        .catch(err => {
          settledAt = Date.now() - start;
          caughtError = err;
        });

      // Attempt 0 fails with 500 immediately and enters 1100ms backoff sleep.
      await jest.advanceTimersByTimeAsync(250);
      controller.abort();
      await promise;

      expect(caughtError).not.toBeInstanceOf(TimeoutError);
      expect((caughtError as { name?: string })?.name).toBe('AbortError');
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(settledAt).toBe(250);
      expect(listeners.added - listeners.removed).toBe(0);
    });
  });

  describe('HTTP 429 retry sleep', () => {
    it('sleeps once per Retry-After: 5 across 2 retries (5,000ms then 5,000ms = 10,000ms total)', async () => {
      const attemptTimes: number[] = [];
      const start = Date.now();
      const fetchMock = jest.fn(async () => {
        attemptTimes.push(Date.now() - start);
        return create429Response('5');
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 2,
      });

      let settledAt = -1;
      let caughtError: unknown;

      const promise = client.get('/rate-limited-429').catch(err => {
        settledAt = Date.now() - start;
        caughtError = err;
      });

      await jest.advanceTimersByTimeAsync(10000);
      await promise;

      expect(caughtError).toBeInstanceOf(ApiError);
      expect((caughtError as ApiError).status).toBe(429);
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(attemptTimes).toEqual([0, 5000, 10000]);
      expect(settledAt).toBe(10000);
    });

    it('falls back to 5,000ms when Retry-After is non-numeric or negative', async () => {
      const attemptTimes: number[] = [];
      const start = Date.now();
      const fetchMock = jest
        .fn()
        .mockImplementationOnce(async () => {
          attemptTimes.push(Date.now() - start);
          return create429Response('invalid-header');
        })
        .mockImplementationOnce(async () => {
          attemptTimes.push(Date.now() - start);
          return create429Response('-10');
        })
        .mockImplementationOnce(async () => {
          attemptTimes.push(Date.now() - start);
          return createJsonResponse(200, { ok: true });
        });
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 2,
      });

      const promise = client.get<{ ok: boolean }>('/rate-limited-invalid');
      await jest.advanceTimersByTimeAsync(10000);
      const result = await promise;

      expect(result).toEqual({ ok: true });
      expect(attemptTimes).toEqual([0, 5000, 10000]);
    });

    it('rejects immediately if caller aborts during HTTP 429 Retry-After sleep', async () => {
      const fetchMock = jest.fn(async () => create429Response('5'));
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 2,
      });

      const controller = new AbortController();
      const listeners = trackAbortListeners(controller);

      const start = Date.now();
      let settledAt = -1;
      let caughtError: unknown;

      const promise = client
        .get('/rate-limited-abort', { signal: controller.signal })
        .catch(err => {
          settledAt = Date.now() - start;
          caughtError = err;
        });

      await jest.advanceTimersByTimeAsync(300);
      controller.abort();
      await promise;

      expect((caughtError as { name?: string })?.name).toBe('AbortError');
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(settledAt).toBe(300);
      expect(listeners.added - listeners.removed).toBe(0);
    });
  });

  describe('GET deduplication and cleanup', () => {
    it('removes activeRequests key on rejected GET without emitting unhandledRejection', async () => {
      const unhandledRejections: unknown[] = [];
      const onUnhandled = (reason: unknown) => {
        unhandledRejections.push(reason);
      };
      process.on('unhandledRejection', onUnhandled);

      try {
        const fetchMock = jest
          .fn()
          .mockResolvedValueOnce(createJsonResponse(404, { error: { message: 'Not found' } }))
          .mockResolvedValueOnce(createJsonResponse(200, { recovered: true }));
        global.fetch = fetchMock as unknown as typeof fetch;

        const client = createHttpClient({
          baseUrl: 'https://api.example.com',
          timeout: 5000,
          retries: 0,
        });

        await expect(client.get('/dedup-cleanup-test')).rejects.toBeInstanceOf(ApiError);

        // Flush microtasks/macrotasks to ensure no unhandledRejection fires
        await jest.advanceTimersByTimeAsync(0);

        // Subsequent GET must trigger a fresh fetch, proving activeRequests was cleared
        const result = await client.get<{ recovered: boolean }>('/dedup-cleanup-test');
        expect(result).toEqual({ recovered: true });
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(unhandledRejections).toHaveLength(0);
      } finally {
        process.off('unhandledRejection', onUnhandled);
      }
    });

    it('deduplicates concurrent GET requests without a signal, but skips deduplication when signal is provided', async () => {
      let resolveFirst!: (val: unknown) => void;
      const fetchMock = jest
        .fn()
        .mockImplementationOnce(
          (_url: string, init?: RequestInit) =>
            new Promise((resolve, reject) => {
              resolveFirst = resolve;
              init?.signal?.addEventListener('abort', () => reject(makeAbortError()));
            })
        )
        .mockImplementationOnce(
          (_url: string, init?: RequestInit) =>
            new Promise((_resolve, reject) => {
              init?.signal?.addEventListener('abort', () => reject(makeAbortError()));
            })
        );
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 0,
      });

      const shared1 = client.get<{ id: number }>('/dedup-signal-test');
      const shared2 = client.get<{ id: number }>('/dedup-signal-test');
      expect(fetchMock).toHaveBeenCalledTimes(1);

      const controller = new AbortController();
      const isolated = client.get<{ id: number }>('/dedup-signal-test', {
        signal: controller.signal,
      });
      expect(fetchMock).toHaveBeenCalledTimes(2);

      controller.abort();
      await expect(isolated).rejects.toMatchObject({ name: 'AbortError' });

      resolveFirst(createJsonResponse(200, { id: 1 }));
      await expect(shared1).resolves.toEqual({ id: 1 });
      await expect(shared2).resolves.toEqual({ id: 1 });
    });
  });

  describe('error retryability', () => {
    it('retries 5xx and NetworkError, and does not retry 4xx (non-429)', async () => {
      const fetchMock = jest
        .fn()
        .mockResolvedValueOnce(createJsonResponse(503, { error: { message: 'Unavailable' } }))
        .mockRejectedValueOnce(new TypeError('Network request failed'))
        .mockResolvedValueOnce(createJsonResponse(200, { ok: true }));
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 2,
      });

      const promise = client.get<{ ok: boolean }>('/retryable-errors');
      await jest.advanceTimersByTimeAsync(5000);
      await expect(promise).resolves.toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(3);

      // 400 Bad Request must not be retried
      const fetch400 = jest
        .fn()
        .mockResolvedValue(createJsonResponse(400, { error: { message: 'Bad request' } }));
      global.fetch = fetch400 as unknown as typeof fetch;

      await expect(client.get('/non-retryable-400')).rejects.toMatchObject({
        name: 'ApiError',
        status: 400,
      });
      expect(fetch400).toHaveBeenCalledTimes(1);
    });

    it('rejects with NetworkError after exhausting retries on TypeError fetch failures', async () => {
      const fetchMock = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
      global.fetch = fetchMock as unknown as typeof fetch;

      const client = createHttpClient({
        baseUrl: 'https://api.example.com',
        timeout: 5000,
        retries: 1,
      });

      let caughtError: unknown;
      const promise = client.get('/network-error-exhaust').catch(err => {
        caughtError = err;
      });

      await jest.advanceTimersByTimeAsync(5000);
      await promise;

      expect(caughtError).toBeInstanceOf(NetworkError);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
  });
});
