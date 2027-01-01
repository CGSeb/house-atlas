import { type Territory, TerritorySchema } from '@house-atlas/shared';
import { serverEnv } from '@/lib/server-env';

const API_TIMEOUT_MS = 5000;

export async function fetchTerritory(): Promise<Territory | null> {
  try {
    const response = await fetch(new URL('/territory', serverEnv.API_URL), {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return TerritorySchema.parse(await response.json());
  } catch {
    return null;
  }
}
