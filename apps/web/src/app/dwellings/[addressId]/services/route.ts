import {
  DwellingParamsSchema,
  NearbyServicesSchema,
} from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/dwellings/[addressId]/services'>,
) {
  const parsed = DwellingParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  return forwardToApi(
    `/dwellings/${encodeURIComponent(parsed.data.addressId)}/services`,
    NearbyServicesSchema,
  );
}
