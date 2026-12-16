import type { z } from 'zod';
import { serverEnv } from '@/lib/server-env';
import type { DataState } from '@/lib/use-neighbourhood-data';

const API_TIMEOUT_MS = 5000;

export type Answer<T> =
  { status: 'ok'; data: T } | { status: 'missing' } | { status: 'failed' };

export async function readApi<T>(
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

export function stateOf<T>(answer: Answer<T>): DataState<T> {
  return answer.status === 'ok'
    ? { status: 'ready', data: answer.data }
    : { status: 'error' };
}
