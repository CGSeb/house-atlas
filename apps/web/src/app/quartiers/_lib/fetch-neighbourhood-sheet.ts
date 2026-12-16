import {
  type Neighbourhood,
  NeighbourhoodParamsSchema,
  type NeighbourhoodPrices,
  NeighbourhoodPricesSchema,
  type NeighbourhoodRents,
  NeighbourhoodRentsSchema,
  NeighbourhoodSchema,
} from '@house-atlas/shared';
import { cache } from 'react';
import { fetchTerritory } from '@/lib/fetch-territory';
import { readApi, stateOf } from '@/lib/read-api';
import type { DataState } from '@/lib/use-neighbourhood-data';

export type NeighbourhoodSheetResult =
  | {
      status: 'found';
      neighbourhood: Neighbourhood;
      prices: DataState<NeighbourhoodPrices>;
      rents: DataState<NeighbourhoodRents>;
      territory: Awaited<ReturnType<typeof fetchTerritory>>;
    }
  | { status: 'missing' }
  | { status: 'unavailable' };

async function requestNeighbourhoodSheet(
  code: string,
): Promise<NeighbourhoodSheetResult> {
  if (!NeighbourhoodParamsSchema.safeParse({ code }).success) {
    return { status: 'missing' };
  }
  const path = `/neighbourhoods/${encodeURIComponent(code)}`;
  const [neighbourhood, prices, rents, territory] = await Promise.all([
    readApi(path, NeighbourhoodSchema),
    readApi(`${path}/prices`, NeighbourhoodPricesSchema),
    readApi(`${path}/rents`, NeighbourhoodRentsSchema),
    fetchTerritory(),
  ]);
  if (neighbourhood.status === 'missing') return { status: 'missing' };
  if (neighbourhood.status === 'failed') return { status: 'unavailable' };
  return {
    status: 'found',
    neighbourhood: neighbourhood.data,
    prices: stateOf(prices),
    rents: stateOf(rents),
    territory,
  };
}

export const fetchNeighbourhoodSheet = cache(requestNeighbourhoodSheet);
