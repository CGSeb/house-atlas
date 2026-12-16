import {
  type Commune,
  CommuneParamsSchema,
  type CommunePrices,
  CommunePricesSchema,
  type CommuneRents,
  CommuneRentsSchema,
  CommuneSchema,
  type Territory,
} from '@house-atlas/shared';
import { cache } from 'react';
import { fetchTerritory } from '@/lib/fetch-territory';
import { readApi, stateOf } from '@/lib/read-api';
import type { DataState } from '@/lib/use-neighbourhood-data';

export type CommuneSheetResult =
  | {
      status: 'found';
      commune: Commune;
      prices: DataState<CommunePrices>;
      rents: DataState<CommuneRents>;
      territory: Territory | null;
    }
  | { status: 'missing' }
  | { status: 'unavailable' };

async function requestCommuneSheet(code: string): Promise<CommuneSheetResult> {
  if (!CommuneParamsSchema.safeParse({ code }).success) {
    return { status: 'missing' };
  }
  const path = `/communes/${encodeURIComponent(code)}`;
  const [commune, prices, rents, territory] = await Promise.all([
    readApi(path, CommuneSchema),
    readApi(`${path}/prices`, CommunePricesSchema),
    readApi(`${path}/rents`, CommuneRentsSchema),
    fetchTerritory(),
  ]);
  if (commune.status === 'missing') return { status: 'missing' };
  if (commune.status === 'failed') return { status: 'unavailable' };
  return {
    status: 'found',
    commune: commune.data,
    prices: stateOf(prices),
    rents: stateOf(rents),
    territory,
  };
}

export const fetchCommuneSheet = cache(requestCommuneSheet);
