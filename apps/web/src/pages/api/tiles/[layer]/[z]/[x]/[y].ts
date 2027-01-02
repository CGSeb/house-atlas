import { z } from 'zod';
import { serverEnv } from '@/lib/server-env';
import {
  encodeTile,
  matchesValidator,
  validator,
  type TileCoordinates,
} from '@/lib/tile-encoding';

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

const CONTENT_TYPE = 'application/x-protobuf';
const CACHE_CONTROL = 'private, max-age=0, must-revalidate';
const VARY = 'Accept-Encoding';

interface TileQuery {
  readonly [key: string]: string | string[] | undefined;
}

interface TileHeaders {
  readonly [key: string]: string | string[] | undefined;
}

interface TileResponder {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: Uint8Array): void;
}

interface TileAnswer {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body?: Uint8Array;
}

export default async function handler(
  req: { query: TileQuery; headers: TileHeaders },
  res: TileResponder,
): Promise<void> {
  const tile = TileSchema.safeParse(req.query);
  if (!tile.success) {
    send(res, { status: 404, headers: {} });
    return;
  }
  try {
    send(res, await tileAnswer(req, tile.data));
  } catch {
    send(res, { status: 502, headers: {} });
  }
}

async function tileAnswer(
  req: { headers: TileHeaders },
  coordinates: TileCoordinates,
): Promise<TileAnswer> {
  const upstream = await fetch(martinUrl(coordinates), {
    cache: 'no-store',
    headers: { 'accept-encoding': 'identity' },
  });
  if (upstream.status === 204 || upstream.status === 404) {
    return { status: 204, headers: {} };
  }
  if (!upstream.ok) {
    return { status: 502, headers: {} };
  }
  const bytes = new Uint8Array(await upstream.arrayBuffer());
  if (bytes.byteLength === 0) {
    return { status: 200, headers: { 'content-type': CONTENT_TYPE } };
  }
  return encodedAnswer(req.headers, coordinates, bytes);
}

function encodedAnswer(
  headers: TileHeaders,
  coordinates: TileCoordinates,
  bytes: Uint8Array,
): TileAnswer {
  const { encoding, body } = encodeTile(
    header(headers, 'accept-encoding'),
    bytes,
  );
  if (encoding === 'none') {
    return { status: 200, headers: { 'content-type': CONTENT_TYPE }, body };
  }
  const etag = validator(coordinates, encoding, body);
  const variant = variantHeaders(etag);
  if (matchesValidator(header(headers, 'if-none-match'), etag)) {
    return { status: 304, headers: variant };
  }
  return {
    status: 200,
    headers: {
      ...variant,
      'content-type': CONTENT_TYPE,
      ...(encoding === 'gzip' ? { 'content-encoding': 'gzip' } : {}),
    },
    body,
  };
}

function martinUrl(coordinates: TileCoordinates): string {
  const source =
    coordinates.layer === 'building_map' && coordinates.z === '14'
      ? 'building_map_zoom14'
      : coordinates.layer;
  return `${serverEnv.MARTIN_URL}/${source}/${coordinates.z}/${coordinates.x}/${coordinates.y}`;
}

function variantHeaders(etag: string): Record<string, string> {
  return {
    'cache-control': CACHE_CONTROL,
    etag,
    vary: VARY,
  };
}

function header(headers: TileHeaders, name: string): string | null {
  const value = headers[name];
  if (value === undefined) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function send(res: TileResponder, answer: TileAnswer): void {
  res.statusCode = answer.status;
  for (const [name, value] of Object.entries(answer.headers)) {
    res.setHeader(name, value);
  }
  res.end(answer.body);
}
