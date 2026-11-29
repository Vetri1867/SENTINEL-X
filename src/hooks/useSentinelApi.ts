import { useCallback, useEffect, useRef, useState } from 'react';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useSentinelQuery<T>(
  fetcher: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
): AsyncState<T> {
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const queryKey = `${tick}:${JSON.stringify(deps)}`;
  const [state, setState] = useState<{
    data: T | null;
    error: string | null;
    resolvedKey: string;
  }>({
    data: null,
    error: null,
    resolvedKey: '',
  });

  const reload = useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetcherRef
      .current()
      .then((result) => {
        if (!cancelled) {
          setState({ data: result, error: null, resolvedKey: queryKey });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : 'Unable to load demonstration telemetry.';
          setState({ data: null, error: message, resolvedKey: queryKey });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey]);

  const loading = state.resolvedKey !== queryKey;

  return {
    data: state.data,
    loading,
    error: loading ? null : state.error,
    reload,
  };
}
