import { z } from 'zod';
import { serverEnv } from '@/lib/server-env';

const TileSchema = z.object({
  z: z.string().regex(/^\d{1,2}$/),
  x: z.string().regex(/^\d{1,8}$/),
  y: z.string().regex(/^\d{1,8}$/),
});

interface TileContext {
  params: Promise<{ z: string; x: string; y: string }>;
}

/** Serves building tiles from the tile server, which the browser cannot reach directly. */
export async function GET(_request: Request, { params }: TileContext) {
  const tile = TileSchema.safeParse(await params);
  if (!tile.success) {
    return new Response(null, { status: 404 });
  }
  const { z: zoom, x, y } = tile.data;
  try {
    const response = await fetch(
      `${serverEnv.MARTIN_URL}/building_map/${zoom}/${x}/${y}`,
      { cache: 'no-store' },
    );
    if (response.status === 204 || response.status === 404) {
      return new Response(null, { status: 204 });
    }
    if (!response.ok) {
      return new Response(null, { status: 502 });
    }
    return new Response(await response.arrayBuffer(), {
      headers: { 'content-type': 'application/x-protobuf' },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
