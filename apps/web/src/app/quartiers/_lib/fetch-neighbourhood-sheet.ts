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
import type { z } from 'zod';
import { fetchTerritory } from '@/lib/fetch-territory';
import { serverEnv } from '@/lib/server-env';
import type { DataState } from '@/lib/use-neighbourhood-data';

const API_TIMEOUT_MS = 5000;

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

type Answer<T> =
  { status: 'ok'; data: T } | { status: 'missing' } | { status: 'failed' };

async function readApi<T>(
  path: string,
  schema: z.ZodType<T>,
): Promise<Answer<T>> {
  try {
    const response = await fetch(new URL(path, serverEnv.API_URL), {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (response.status === 404) return { status: 'missing' };
    if (!response.ok) return { status: 'failed' };
    return { status: 'ok', data: schema.parse(await response.json()) };
  } catch {
    return { status: 'failed' };
  }
}

function stateOf<T>(answer: Answer<T>): DataState<T> {
  return answer.status === 'ok'
    ? { status: 'ready', data: answer.data }
    : { status: 'error' };
}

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
