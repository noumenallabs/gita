export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends Error {
  constructor(message: string = 'Request timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

interface HttpClientConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
  getHeaders?: () => Promise<Record<string, string>>;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
  signal?: AbortSignal;
  skipRetry?: boolean;
}

const activeRequests = new Map<string, Promise<unknown>>();

function createAbortError(signal?: AbortSignal): unknown {
  if (signal?.reason !== undefined) {
    return signal.reason;
  }
  const error = new Error('The operation was aborted');
  error.name = 'AbortError';
  return error;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name: unknown }).name === 'AbortError'
  );
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError(signal));
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timerId);
      signal?.removeEventListener('abort', onAbort);
      reject(createAbortError(signal));
    };

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    if (signal) {
      signal.addEventListener('abort', onAbort);
    }
  });
}

function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status >= 500 || error.status === 429;
  }
  if (error instanceof TimeoutError || error instanceof NetworkError) {
    return true;
  }
  return false;
}

export function createHttpClient(config: HttpClientConfig) {
  const {
    baseUrl,
    timeout = 15000,
    retries = 2,
    getHeaders,
  } = config;

  async function request<T>(
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const {
      method = 'GET',
      body,
      headers: extraHeaders,
      timeout: requestTimeout = timeout,
      signal,
      skipRetry = false,
    } = options;

    const url = `${baseUrl}${path}`;
    const requestKey = `${method}:${url}:${JSON.stringify(body) ?? ''}`;
    const shouldDeduplicate = method === 'GET' && !signal;

    if (shouldDeduplicate && activeRequests.has(requestKey)) {
      return activeRequests.get(requestKey) as Promise<T>;
    }

    const maxAttempts = skipRetry ? 1 : retries + 1;
    let lastError: unknown;
    let skipNextBackoff = false;

    const requestPromise = (async () => {
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (signal?.aborted) {
          throw createAbortError(signal);
        }

        if (attempt > 0 && isRetryableError(lastError)) {
          if (skipNextBackoff) {
            skipNextBackoff = false;
          } else {
            const backoff = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
            const jitter = Math.random() * 200;
            await sleep(backoff + jitter, signal);
          }
        }

        if (signal?.aborted) {
          throw createAbortError(signal);
        }

        let timedOut = false;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, requestTimeout);

        const onCallerAbort = () => {
          controller.abort(signal?.reason);
        };

        if (signal) {
          signal.addEventListener('abort', onCallerAbort);
        }

        try {
          const baseHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
          };

          if (getHeaders) {
            const dynamicHeaders = await getHeaders();
            Object.assign(baseHeaders, dynamicHeaders);
          }

          if (signal?.aborted) {
            throw createAbortError(signal);
          }

          const response = await fetch(url, {
            method,
            headers: {
              ...baseHeaders,
              ...extraHeaders,
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (response.status === 429) {
            const retryAfter = response.headers.get('Retry-After');
            const parsedRetryAfter =
              retryAfter !== null ? parseInt(retryAfter, 10) : NaN;
            const waitMs =
              Number.isFinite(parsedRetryAfter) && parsedRetryAfter >= 0
                ? parsedRetryAfter * 1000
                : 5000;
            lastError = new ApiError('Rate limited', 429, 'RATE_LIMITED');
            if (attempt < maxAttempts - 1) {
              skipNextBackoff = true;
              await sleep(waitMs, signal);
              continue;
            }
            throw lastError;
          }

          if (!response.ok) {
            let errorBody: { error?: { code?: string; message?: string } } = {};
            try {
              errorBody = await response.json();
            } catch {
              // Response may not be JSON
            }

            throw new ApiError(
              errorBody?.error?.message ?? `HTTP ${response.status}`,
              response.status,
              errorBody?.error?.code ?? 'UNKNOWN'
            );
          }

          return (await response.json()) as T;
        } catch (error: unknown) {
          if (error instanceof ApiError) {
            lastError = error;
            if (!isRetryableError(error) || skipRetry) {
              throw error;
            }
            continue;
          }

          if (signal?.aborted && !timedOut) {
            throw isAbortError(error) ? error : createAbortError(signal);
          }

          if (isAbortError(error)) {
            if (!timedOut) {
              throw error;
            }
            lastError = new TimeoutError();
            if (skipRetry) throw lastError;
            continue;
          }

          if (
            error instanceof TypeError &&
            (error.message.includes('Network request failed') ||
              error.message.includes('fetch'))
          ) {
            lastError = new NetworkError('Network request failed');
            if (skipRetry) throw lastError;
            continue;
          }

          throw error;
        } finally {
          clearTimeout(timeoutId);
          if (signal) {
            signal.removeEventListener('abort', onCallerAbort);
          }
        }
      }

      throw lastError ?? new Error('Request failed');
    })();

    if (shouldDeduplicate) {
      activeRequests.set(requestKey, requestPromise);
      const cleanup = () => {
        activeRequests.delete(requestKey);
      };
      requestPromise.then(cleanup, cleanup);
    }

    return requestPromise as Promise<T>;
  }

  return {
    get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
      return request<T>(path, { ...options, method: 'GET' });
    },
    post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) {
      return request<T>(path, { ...options, method: 'POST', body });
    },
    put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) {
      return request<T>(path, { ...options, method: 'PUT', body });
    },
    delete<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
      return request<T>(path, { ...options, method: 'DELETE' });
    },
  };
}
