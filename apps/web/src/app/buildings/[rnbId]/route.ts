import { BuildingParamsSchema, BuildingSchema } from '@house-atlas/shared';
import { serverEnv } from '@/lib/server-env';

const API_TIMEOUT_MS = 5000;

/** Serves a building and its addresses from the API, which the browser cannot reach directly. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/buildings/[rnbId]'>,
) {
  const parsed = BuildingParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  const url = new URL(
    `/buildings/${encodeURIComponent(parsed.data.rnbId)}`,
    serverEnv.API_URL,
  );
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (response.status === 404) {
      return new Response(null, { status: 404 });
    }
    if (!response.ok) {
      return new Response(null, { status: 502 });
    }
    return Response.json(BuildingSchema.parse(await response.json()));
  } catch {
    return new Response(null, { status: 502 });
  }
}
