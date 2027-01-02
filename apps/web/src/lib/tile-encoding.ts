import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

export type Encoding = 'gzip' | 'identity' | 'none';

export interface TileCoordinates {
  readonly layer: string;
  readonly z: string;
  readonly x: string;
  readonly y: string;
}

export interface EncodedBody {
  readonly encoding: Encoding;
  readonly body: Uint8Array;
}

const WILDCARD = '*';

function quality(parameters: readonly string[]): number {
  for (const parameter of parameters) {
    const [key = '', value = ''] = parameter.split('=');
    if (key.trim().toLowerCase() !== 'q') continue;
    const declared = Number(value.trim());
    return Number.isFinite(declared) ? Math.min(Math.max(declared, 0), 1) : 0;
  }
  return 1;
}

function qualities(header: string): Map<string, number> {
  const offers = new Map<string, number>();
  for (const part of header.split(',')) {
    const [token = '', ...parameters] = part.split(';');
    const name = token.trim().toLowerCase();
    if (name === '') continue;
    offers.set(name, Math.max(offers.get(name) ?? 0, quality(parameters)));
  }
  return offers;
}

function accepts(qualities: Map<string, number>, encoding: Encoding): boolean {
  const listed = qualities.get(encoding);
  if (listed !== undefined) return listed > 0;
  const any = qualities.get(WILDCARD);
  return any === undefined ? encoding === 'identity' : any > 0;
}

function encodingOf(header: string | null, bytes: Uint8Array): Encoding {
  if (header === null || header.trim() === '') return 'identity';
  const offers = qualities(header);
  const gzip = accepts(offers, 'gzip');
  const identity = accepts(offers, 'identity');
  if (gzip && identity) {
    return compress(bytes).byteLength < bytes.byteLength ? 'gzip' : 'identity';
  }
  if (gzip) return 'gzip';
  return identity ? 'identity' : 'none';
}

function compress(bytes: Uint8Array): Uint8Array {
  return new Uint8Array(gzipSync(bytes));
}

export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const body = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(body).set(bytes);
  return body;
}

export function encodeTile(
  header: string | null,
  bytes: Uint8Array,
): EncodedBody {
  const encoding = encodingOf(header, bytes);
  return {
    encoding,
    body: encoding === 'gzip' ? compress(bytes) : bytes,
  };
}

export function validator(
  coordinates: TileCoordinates,
  encoding: Encoding,
  bytes: Uint8Array,
): string {
  const hash = createHash('sha256');
  hash.update(
    [
      coordinates.layer,
      coordinates.z,
      coordinates.x,
      coordinates.y,
      encoding,
    ].join('/') + '\n',
  );
  hash.update(bytes);
  return `"${hash.digest('hex').slice(0, 32)}"`;
}

export function matchesValidator(
  header: string | null,
  expected: string,
): boolean {
  if (header === null) return false;
  const tokens = header.split(',').map((token) => token.trim());
  return tokens.includes(WILDCARD) || tokens.includes(expected);
}
