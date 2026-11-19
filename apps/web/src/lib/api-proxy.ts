import type { z } from 'zod';
import { serverEnv } from '@/lib/server-env';

const API_TIMEOUT_MS = 5000;

/**
 * Answers with the API's response to `path`, checked against its contract,
 * since the browser cannot reach the API directly: 404 when the API has
 * nothing there, 502 when it fails or breaks the contract.
 */
export async function forwardToApi(
  path: string,
  schema: z.ZodType,
): Promise<Response> {
  try {
    const response = await fetch(new URL(path, serverEnv.API_URL), {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (response.status === 404) {
      return new Response(null, { status: 404 });
    }
    if (!response.ok) {
      return new Response(null, { status: 502 });
    }
    return Response.json(schema.parse(await response.json()));
  } catch {
    return new Response(null, { status: 502 });
  }
}
