import {
  NeighbourhoodParamsSchema,
  NeighbourhoodSchema,
} from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

/** Serves a neighbourhood and its statistics from the API. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/neighbourhoods/[code]'>,
) {
  const parsed = NeighbourhoodParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  return forwardToApi(
    `/neighbourhoods/${encodeURIComponent(parsed.data.code)}`,
    NeighbourhoodSchema,
  );
}
