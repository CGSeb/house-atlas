import { BuildingParamsSchema, BuildingSchema } from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

/** Serves a building and its addresses from the API. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/buildings/[rnbId]'>,
) {
  const parsed = BuildingParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  return forwardToApi(
    `/buildings/${encodeURIComponent(parsed.data.rnbId)}`,
    BuildingSchema,
  );
}
