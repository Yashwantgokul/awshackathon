import { useCallback, useEffect, useState, type DependencyList } from 'react';

type Result<T> = { key: string; data: T | null; error: Error | null };

/** Loads async service data with loading, error and retry states. */
export function useResource<T>(load: () => Promise<T>, deps: DependencyList) {
  const [attempt, setAttempt] = useState(0);
  const key = `${JSON.stringify(deps)}#${attempt}`;
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => active && setResult({ key, data, error: null }))
      .catch((e: unknown) =>
        active && setResult({ key, data: null, error: e instanceof Error ? e : new Error(String(e)) }),
      );
    return () => {
      active = false;
    };
    // `key` captures deps and retry attempts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const loading = result?.key !== key;
  // Only expose data for the current request, so a new id never shows stale content.
  return {
    data: loading ? null : (result?.data ?? null),
    error: loading ? null : (result?.error ?? null),
    loading,
    reload,
  };
}
