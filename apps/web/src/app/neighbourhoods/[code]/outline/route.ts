import {
  NeighbourhoodParamsSchema,
  TerritorySchema,
} from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/neighbourhoods/[code]/outline'>,
) {
  const parsed = NeighbourhoodParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  const code = parsed.data.code;
  return forwardToApi(
    '/territory',
    TerritorySchema.transform((territory) => {
      const zone = territory.outline?.zones.find(
        ({ code: zoneCode }) => zoneCode === code,
      );
      if (zone === undefined) throw new Error(`No outline for ${code}`);
      return zone.path;
    }),
  );
}
