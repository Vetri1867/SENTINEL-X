import { useCallback, useEffect, useState } from 'react';
import { sentinelApi } from '@/services/apiAdapter';
import type { BackendHealth } from '@/types/sentinel';

export function useBackendHealth() {
  const [health, setHealth] = useState<BackendHealth>({
    connected: false,
    status: 'offline',
    baseUrl: sentinelApi.getBaseUrl(),
    message: 'Checking backend connectivity...',
    checkedAt: new Date().toISOString(),
  });
  const [checking, setChecking] = useState(true);

  const refresh = useCallback(async () => {
    setChecking(true);
    const result = await sentinelApi.checkHealth();
    setHealth(result);
    setChecking(false);
  }, []);

  useEffect(() => {
    let active = true;
    sentinelApi.checkHealth().then((result) => {
      if (active) {
        setHealth(result);
        setChecking(false);
      }
    });

    const interval = window.setInterval(() => {
      sentinelApi.checkHealth().then((result) => {
        if (active) setHealth(result);
      });
    }, 30000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return { health, checking, refresh };
}
