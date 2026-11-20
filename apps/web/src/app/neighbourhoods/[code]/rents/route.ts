import {
  NeighbourhoodParamsSchema,
  NeighbourhoodRentsSchema,
} from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/neighbourhoods/[code]/rents'>,
) {
  const parsed = NeighbourhoodParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  return forwardToApi(
    `/neighbourhoods/${encodeURIComponent(parsed.data.code)}/rents`,
    NeighbourhoodRentsSchema,
  );
}
