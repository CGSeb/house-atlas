import { useEffect, useState } from 'react';
import type { z } from 'zod';

export type DataState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' };

type Resource = 'prices' | 'rents';

async function fetchJson<T>(
  path: string,
  schema: z.ZodType<T>,
  signal: AbortSignal,
): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    throw new Error(`${path} answered ${response.status}`);
  }
  return schema.parse(await response.json());
}

export function fetchData<T>(
  code: string,
  resource: Resource,
  schema: z.ZodType<T>,
  signal: AbortSignal,
): Promise<T> {
  return fetchJson(
    `/neighbourhoods/${encodeURIComponent(code)}/${resource}`,
    schema,
    signal,
  );
}

export function useLoadedData<T>(
  path: string | null,
  schema: z.ZodType<T>,
): DataState<T> {
  const [loaded, setLoaded] = useState<{
    path: string;
    state: DataState<T>;
  } | null>(null);

  useEffect(() => {
    if (path === null) return undefined;
    const controller = new AbortController();
    fetchJson(path, schema, controller.signal).then(
      (data) => setLoaded({ path, state: { status: 'ready', data } }),
      () => {
        if (!controller.signal.aborted) {
          setLoaded({ path, state: { status: 'error' } });
        }
      },
    );
    return () => controller.abort();
  }, [path, schema]);

  return loaded !== null && loaded.path === path
    ? loaded.state
    : { status: 'loading' };
}

export function useNeighbourhoodData<T>(
  code: string | null,
  resource: Resource,
  schema: z.ZodType<T>,
): DataState<T> {
  return useLoadedData(
    code === null
      ? null
      : `/neighbourhoods/${encodeURIComponent(code)}/${resource}`,
    schema,
  );
}
