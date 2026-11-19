import {
  type Dwelling,
  DwellingParamsSchema,
  DwellingSchema,
} from '@house-atlas/shared';
import { cache } from 'react';
import { serverEnv } from '@/lib/server-env';

const API_TIMEOUT_MS = 5000;

export type DwellingResult =
  | { status: 'found'; dwelling: Dwelling }
  | { status: 'missing' }
  | { status: 'unavailable' };

async function requestDwelling(addressId: string): Promise<DwellingResult> {
  if (!DwellingParamsSchema.safeParse({ addressId }).success) {
    return { status: 'missing' };
  }
  const url = new URL(
    `/dwellings/${encodeURIComponent(addressId)}`,
    serverEnv.API_URL,
  );
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (response.status === 404) return { status: 'missing' };
    if (!response.ok) return { status: 'unavailable' };
    return {
      status: 'found',
      dwelling: DwellingSchema.parse(await response.json()),
    };
  } catch {
    return { status: 'unavailable' };
  }
}

/** The sheet of an address from the API, read once per request by the page and its metadata. */
export const fetchDwelling = cache(requestDwelling);
