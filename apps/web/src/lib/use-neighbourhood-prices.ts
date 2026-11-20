import {
  type NeighbourhoodPrices,
  NeighbourhoodPricesSchema,
} from '@house-atlas/shared';
import { useEffect, useState } from 'react';

export type PricesState =
  | { status: 'loading' }
  | { status: 'ready'; prices: NeighbourhoodPrices }
  | { status: 'error' };

async function fetchPrices(
  code: string,
  signal: AbortSignal,
): Promise<NeighbourhoodPrices> {
  const response = await fetch(
    `/neighbourhoods/${encodeURIComponent(code)}/prices`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Prices of ${code} answered ${response.status}`);
  }
  return NeighbourhoodPricesSchema.parse(await response.json());
}

/**
 * The median prices of the neighbourhood `code`, fetched apart from the rest
 * of its sheet, so that the sheet shows even when the prices fail.
 */
export function useNeighbourhoodPrices(code: string | null): PricesState {
  const [loaded, setLoaded] = useState<{
    code: string;
    state: PricesState;
  } | null>(null);

  useEffect(() => {
    if (code === null) return undefined;
    const controller = new AbortController();
    fetchPrices(code, controller.signal).then(
      (prices) => setLoaded({ code, state: { status: 'ready', prices } }),
      () => {
        if (!controller.signal.aborted) {
          setLoaded({ code, state: { status: 'error' } });
        }
      },
    );
    return () => controller.abort();
  }, [code]);

  return loaded !== null && loaded.code === code
    ? loaded.state
    : { status: 'loading' };
}
