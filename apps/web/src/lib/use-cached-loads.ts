import { useCallback, useEffect, useRef, useState } from 'react';
import type { DataState } from '@/lib/use-neighbourhood-data';

type Load<T> = (key: string, signal: AbortSignal) => Promise<T>;

const LOADING = { status: 'loading' } as const;

export function useCachedLoads<T>(
  keys: readonly string[],
  load: Load<T>,
): (key: string) => DataState<T> {
  const [entries, setEntries] = useState<ReadonlyMap<string, DataState<T>>>(
    () => new Map(),
  );
  const started = useRef(new Map<string, 'loading' | 'ready'>());
  const wanted = keys.join('\n');

  useEffect(() => {
    const status = started.current;
    const controller = new AbortController();
    const settle = (key: string, state: DataState<T>): void =>
      setEntries((current) => new Map(current).set(key, state));
    const loading = (wanted === '' ? [] : wanted.split('\n')).filter(
      (key) => !status.has(key),
    );
    for (const key of loading) {
      status.set(key, 'loading');
      load(key, controller.signal).then(
        (data) => {
          status.set(key, 'ready');
          settle(key, { status: 'ready', data });
        },
        () => {
          if (controller.signal.aborted) return;
          status.delete(key);
          settle(key, { status: 'error' });
        },
      );
    }
    return () => {
      controller.abort();
      for (const key of loading) {
        if (status.get(key) === 'loading') status.delete(key);
      }
    };
  }, [wanted, load]);

  return useCallback((key: string) => entries.get(key) ?? LOADING, [entries]);
}
