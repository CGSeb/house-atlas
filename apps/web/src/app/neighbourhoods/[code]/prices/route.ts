import {
  NeighbourhoodParamsSchema,
  NeighbourhoodPricesSchema,
} from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

/** Serves the median prices of a neighbourhood from the API. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/neighbourhoods/[code]/prices'>,
) {
  const parsed = NeighbourhoodParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  return forwardToApi(
    `/neighbourhoods/${encodeURIComponent(parsed.data.code)}/prices`,
    NeighbourhoodPricesSchema,
  );
}
