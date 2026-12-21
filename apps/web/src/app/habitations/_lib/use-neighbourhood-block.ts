import {
  type Neighbourhood,
  type NeighbourhoodPrices,
  NeighbourhoodPricesSchema,
  type NeighbourhoodRents,
  NeighbourhoodRentsSchema,
} from '@house-atlas/shared';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import {
  type DataState,
  useLoadedData,
  useNeighbourhoodData,
} from '@/lib/use-neighbourhood-data';
import { fetchNeighbourhood } from '@/lib/use-neighbourhood-selection';

export interface NeighbourhoodBlockState {
  neighbourhood: DataState<Neighbourhood | null>;
  prices: DataState<NeighbourhoodPrices>;
  rents: DataState<NeighbourhoodRents>;
  outline: DataState<string>;
}

const OutlineSchema = z.string();

function useNeighbourhood(
  code: string | null,
): DataState<Neighbourhood | null> {
  const [loaded, setLoaded] = useState<{
    code: string;
    state: DataState<Neighbourhood | null>;
  } | null>(null);

  useEffect(() => {
    if (code === null) return undefined;
    const controller = new AbortController();
    fetchNeighbourhood(code, controller.signal).then(
      (data) => setLoaded({ code, state: { status: 'ready', data } }),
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

export function useNeighbourhoodBlock(
  code: string | null,
): NeighbourhoodBlockState {
  return {
    neighbourhood: useNeighbourhood(code),
    prices: useNeighbourhoodData(code, 'prices', NeighbourhoodPricesSchema),
    rents: useNeighbourhoodData(code, 'rents', NeighbourhoodRentsSchema),
    outline: useLoadedData(
      code === null
        ? null
        : `/neighbourhoods/${encodeURIComponent(code)}/outline`,
      OutlineSchema,
    ),
  };
}
