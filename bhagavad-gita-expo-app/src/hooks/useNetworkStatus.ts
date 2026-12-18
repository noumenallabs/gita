import { useState, useEffect } from 'react';
import { Platform } from 'react-native';

export interface NetworkStatus {
  isOnline: boolean;
  isConnected: boolean;
}

const POLL_INTERVAL_MS = 5000;
const PROBE_TIMEOUT_MS = 4000;

function getInitialOnlineState(): boolean {
  if (
    Platform.OS === 'web' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.onLine === 'boolean'
  ) {
    return navigator.onLine;
  }
  return true;
}

async function checkConnectivity(): Promise<boolean> {
  if (
    Platform.OS === 'web' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.onLine === 'boolean'
  ) {
    return navigator.onLine;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

    const response = await fetch('https://www.gstatic.com/generate_204', {
      method: 'HEAD',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response.status === 204 || response.ok;
  } catch {
    return false;
  }
}

export function useNetworkStatus(): NetworkStatus {
  const initialOnline = getInitialOnlineState();
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: initialOnline,
    isConnected: initialOnline,
  });

  useEffect(() => {
    let cancelled = false;

    const updateStatus = (online: boolean) => {
      if (!cancelled) {
        setStatus((prev) =>
          prev.isOnline === online && prev.isConnected === online
            ? prev
            : { isOnline: online, isConnected: online }
        );
      }
    };

    const checkStatus = async () => {
      const online = await checkConnectivity();
      updateStatus(online);
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      updateStatus(getInitialOnlineState());
      const handleOnline = () => updateStatus(true);
      const handleOffline = () => updateStatus(false);

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        cancelled = true;
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }

    checkStatus();
    const interval = setInterval(checkStatus, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return status;
}
