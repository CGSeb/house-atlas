import { CommuneParamsSchema, CommuneRentsSchema } from '@house-atlas/shared';
import { forwardToApi } from '@/lib/api-proxy';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/communes/[code]/rents'>,
) {
  const parsed = CommuneParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }
  return forwardToApi(
    `/communes/${encodeURIComponent(parsed.data.code)}/rents`,
    CommuneRentsSchema,
  );
}
