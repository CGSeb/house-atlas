import { useEffect, useState } from 'react';
import type { z } from 'zod';

export type DataState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' };

type Resource = 'prices' | 'rents';

export async function fetchData<T>(
  code: string,
  resource: Resource,
  schema: z.ZodType<T>,
  signal: AbortSignal,
): Promise<T> {
  const response = await fetch(
    `/neighbourhoods/${encodeURIComponent(code)}/${resource}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`${resource} of ${code} answered ${response.status}`);
  }
  return schema.parse(await response.json());
}

export function useNeighbourhoodData<T>(
  code: string | null,
  resource: Resource,
  schema: z.ZodType<T>,
): DataState<T> {
  const [loaded, setLoaded] = useState<{
    code: string;
    state: DataState<T>;
  } | null>(null);

  useEffect(() => {
    if (code === null) return undefined;
    const controller = new AbortController();
    fetchData(code, resource, schema, controller.signal).then(
      (data) => setLoaded({ code, state: { status: 'ready', data } }),
      () => {
        if (!controller.signal.aborted) {
          setLoaded({ code, state: { status: 'error' } });
        }
      },
    );
    return () => controller.abort();
  }, [code, resource, schema]);

  return loaded !== null && loaded.code === code
    ? loaded.state
    : { status: 'loading' };
}
