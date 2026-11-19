import {
  AddressSearchQuerySchema,
  AddressSearchResponseSchema,
} from '@house-atlas/shared';
import { serverEnv } from '@/lib/server-env';

const API_TIMEOUT_MS = 5000;

/** Serves address suggestions from the API, which the browser cannot reach directly. */
export async function GET(request: Request) {
  const query = AddressSearchQuerySchema.safeParse({
    q: new URL(request.url).searchParams.get('q'),
  });
  if (!query.success) {
    return new Response(null, { status: 400 });
  }
  const url = new URL('/addresses/search', serverEnv.API_URL);
  url.searchParams.set('q', query.data.q);
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!response.ok) {
      return new Response(null, { status: 502 });
    }
    return Response.json(
      AddressSearchResponseSchema.parse(await response.json()),
    );
  } catch {
    return new Response(null, { status: 502 });
  }
}
