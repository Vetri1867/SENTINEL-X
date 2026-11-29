import { useCallback, useEffect, useState } from 'react';
import { sentinelApi } from '@/services/apiAdapter';
import type { LiveScanState } from '@/types/sentinel';

/**
 * Monitors an active backend scan using real API polling.
 * Never fabricates progress percentages, fake endpoints, or synthetic findings.
 */
export function useScanMonitor(scanId: string | undefined) {
  const [scan, setScan] = useState<LiveScanState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => {
    setTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!scanId || scanId === 'latest') {
      let active = true;
      sentinelApi
        .getScans()
        .then((scans) => {
          if (!active) return;
          const latest = scans[0];
          if (!latest) {
            setScan(null);
            setError('No backend scan executions found to monitor.');
            setLoading(false);
            return;
          }
          return sentinelApi.getScanMonitor(latest.id).then((state) => {
            if (!active) return;
            setScan(state);
            setError(null);
            setLoading(false);
          });
        })
        .catch((err: unknown) => {
          if (!active) return;
          setScan(null);
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch scan monitoring status from backend.',
          );
          setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    let active = true;
    let pollTimer: number | null = null;

    const poll = async () => {
      try {
        const next = await sentinelApi.getScanMonitor(scanId);
        if (!active) return;
        setScan(next);
        setError(null);
        setLoading(false);

        if (next.status === 'running' || next.status === 'queued') {
          pollTimer = window.setTimeout(poll, 3000);
        }
      } catch (err: unknown) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to retrieve scan monitoring data from backend.',
        );
        setLoading(false);
      }
    };

    poll();

    return () => {
      active = false;
      if (pollTimer) window.clearTimeout(pollTimer);
    };
  }, [scanId, tick]);

  const cancel = useCallback(async () => {
    if (!scan) return;
    const updated = await sentinelApi.cancelScan(scan.scanId);
    setScan((prev) => (prev ? { ...prev, status: updated.status } : prev));
  }, [scan]);

  return { scan, loading, error, refresh, cancel };
}
