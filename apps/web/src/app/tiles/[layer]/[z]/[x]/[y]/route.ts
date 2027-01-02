import { z } from 'zod';
import { serverEnv } from '@/lib/server-env';

/** Tile sources of the map; the tile server publishes others that must stay out of reach. */
const TileSchema = z.object({
  layer: z.enum([
    'building_map',
    'iris_map',
    'iris_label_map',
    'commune_map',
    'commune_label_map',
  ]),
  z: z.string().regex(/^\d{1,2}$/),
  x: z.string().regex(/^\d{1,8}$/),
  y: z.string().regex(/^\d{1,8}$/),
});

interface TileContext {
  params: Promise<{ layer: string; z: string; x: string; y: string }>;
}

/** Serves building and neighbourhood tiles from the tile server, which the browser cannot reach directly. */
export async function GET(_request: Request, { params }: TileContext) {
  const tile = TileSchema.safeParse(await params);
  if (!tile.success) {
    return new Response(null, { status: 404 });
  }
  const { layer, z: zoom, x, y } = tile.data;
  const source =
    layer === 'building_map' && zoom === '14' ? 'building_map_zoom14' : layer;
  try {
    const response = await fetch(
      `${serverEnv.MARTIN_URL}/${source}/${zoom}/${x}/${y}`,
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
