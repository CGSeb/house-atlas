import { z } from 'zod';
import { serverEnv } from '@/lib/server-env';
import {
  encodeTile,
  toArrayBuffer,
  matchesValidator,
  validator,
  type TileCoordinates,
} from '../../../../_lib/tile-encoding';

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

const CONTENT_TYPE = 'application/x-protobuf';
const CACHE_CONTROL = 'private, max-age=0, must-revalidate';
const VARY = 'Accept-Encoding';

/** Serves building and neighbourhood tiles from the tile server, which the browser cannot reach directly. */
export async function GET(request: Request, { params }: TileContext) {
  const tile = TileSchema.safeParse(await params);
  if (!tile.success) {
    return new Response(null, { status: 404 });
  }
  try {
    const response = await fetch(martinUrl(tile.data), {
      cache: 'no-store',
      headers: { 'accept-encoding': 'identity' },
    });
    if (response.status === 204 || response.status === 404) {
      return new Response(null, { status: 204 });
    }
    if (!response.ok) {
      return new Response(null, { status: 502 });
    }
    return tileResponse(
      request,
      tile.data,
      new Uint8Array(await response.arrayBuffer()),
    );
  } catch {
    return new Response(null, { status: 502 });
  }
}

function martinUrl(coordinates: TileCoordinates): string {
  const source =
    coordinates.layer === 'building_map' && coordinates.z === '14'
      ? 'building_map_zoom14'
      : coordinates.layer;
  return `${serverEnv.MARTIN_URL}/${source}/${coordinates.z}/${coordinates.x}/${coordinates.y}`;
}

function tileResponse(
  request: Request,
  coordinates: TileCoordinates,
  bytes: Uint8Array,
): Response {
  if (bytes.byteLength === 0) {
    return new Response(toArrayBuffer(bytes), {
      headers: { 'content-type': CONTENT_TYPE },
    });
  }
  const { encoding, body } = encodeTile(
    request.headers.get('accept-encoding'),
    bytes,
  );
  const etag = validator(coordinates, encoding, body);
  if (matchesValidator(request.headers.get('if-none-match'), etag)) {
    return new Response(null, { status: 304, headers: variantHeaders(etag) });
  }
  return new Response(toArrayBuffer(body), {
    status: 200,
    headers: {
      ...variantHeaders(etag),
      'content-type': CONTENT_TYPE,
      ...(encoding === 'gzip' ? { 'content-encoding': 'gzip' } : {}),
    },
  });
}

function variantHeaders(etag: string): Record<string, string> {
  return {
    'cache-control': CACHE_CONTROL,
    etag,
    vary: VARY,
  };
}
