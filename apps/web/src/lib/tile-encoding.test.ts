import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  encodeTile,
  matchesValidator,
  validator,
  type TileCoordinates,
} from './tile-encoding';

const coordinates: TileCoordinates = {
  layer: 'building_map',
  z: '14',
  x: '1',
  y: '2',
};

const repeat = (byte: number, length: number): Uint8Array =>
  new Uint8Array(length).fill(byte);

const noise = (): Uint8Array => new Uint8Array(randomBytes(400));

describe('encodeTile', () => {
  it.each([
    ['gzip', 'gzip'],
    ['gzip', 'gzip;q=1'],
    ['gzip', 'gzip;q=0.5, br;q=0.3'],
    ['gzip', '*, gzip'],
    ['gzip', 'gzip, identity'],
    ['gzip', 'gzip;q=0, *'],
    ['gzip', 'identity;q=0, gzip;q=0.1'],
  ])('compresses a compressible tile with the header %s', (header) => {
    const { encoding, body } = encodeTile(header, repeat(7, 2000));

    expect(encoding).toBe('gzip');
    expect(body.byteLength).toBeLessThan(2000);
  });

  it.each([
    [null],
    [''],
    ['   '],
    ['br'],
    ['gzip;q=0'],
    ['gzip;q=0, br'],
    ['identity, gzip;q=0'],
    ['gzip;q=0, gzip;q=0'],
    ['gzip;q=nan'],
  ])('sends the uncompressed tile with the header %s', (header) => {
    const { encoding, body } = encodeTile(header, repeat(7, 2000));

    expect(encoding).toBe('identity');
    expect(body).toEqual(repeat(7, 2000));
  });

  it.each([
    ['*;q=0'],
    ['*;q=0, gzip;q=0'],
    ['gzip;q=0, identity;q=0'],
    ['identity;q=0, gzip;q=0, *;q=0'],
  ])(
    'negotiates no encoding when the client refuses both, with the header %s',
    (header) => {
      const { encoding, body } = encodeTile(header, repeat(7, 2000));

      expect(encoding).toBe('none');
      expect(body).toEqual(repeat(7, 2000));
    },
  );

  it('compresses a tile that does not shrink when identity is refused', () => {
    const bytes = noise();
    const { encoding, body } = encodeTile('identity;q=0, gzip', bytes);

    expect(encoding).toBe('gzip');
    expect(body.byteLength).toBeGreaterThan(bytes.byteLength);
  });

  it('compresses a tile that does not shrink when only gzip is asked for', () => {
    const bytes = noise();
    const { encoding, body } = encodeTile(
      '*;q=0, gzip;q=1, identity;q=0',
      bytes,
    );

    expect(encoding).toBe('gzip');
    expect(body.byteLength).toBeGreaterThan(bytes.byteLength);
  });

  it('keeps the uncompressed tile when a gzip header meets a tile that does not shrink', () => {
    expect(encodeTile('gzip', noise()).encoding).toBe('identity');
  });

  it('keeps the uncompressed tile when gzip cannot shrink it', () => {
    const bytes = noise();
    const { encoding, body } = encodeTile('identity, gzip;q=1', bytes);

    expect(encoding).toBe('identity');
    expect(body).toBe(bytes);
  });

  it('compresses a tile that gzip shrinks when identity is accepted too', () => {
    const { encoding, body } = encodeTile(
      'identity, gzip;q=1',
      repeat(7, 2000),
    );

    expect(encoding).toBe('gzip');
    expect(body.byteLength).toBeLessThan(2000);
  });

  it('keeps the best quality a token is given', () => {
    expect(encodeTile('gzip;q=0, gzip', repeat(7, 2000)).encoding).toBe('gzip');
    expect(encodeTile('gzip, gzip;q=0', repeat(7, 2000)).encoding).toBe('gzip');
  });
});

describe('validator', () => {
  const bytes = repeat(1, 64);

  it('names the layer, the coordinates and the encoding', () => {
    const strong = validator(coordinates, 'identity', bytes);

    expect(strong).toMatch(/^"[0-9a-f]{32}"$/);
    expect(validator(coordinates, 'identity', bytes)).toBe(strong);
    expect(
      validator({ ...coordinates, layer: 'iris_map' }, 'identity', bytes),
    ).not.toBe(strong);
    expect(validator({ ...coordinates, z: '15' }, 'identity', bytes)).not.toBe(
      strong,
    );
    expect(validator({ ...coordinates, x: '3' }, 'identity', bytes)).not.toBe(
      strong,
    );
    expect(validator({ ...coordinates, y: '3' }, 'identity', bytes)).not.toBe(
      strong,
    );
    expect(validator(coordinates, 'gzip', bytes)).not.toBe(strong);
    expect(validator(coordinates, 'identity', repeat(2, 64))).not.toBe(strong);
  });
});

describe('matchesValidator', () => {
  it('accepts the validator the client holds', () => {
    expect(matchesValidator('"abc"', '"abc"')).toBe(true);
    expect(matchesValidator('"abc", "def"', '"def"')).toBe(true);
    expect(matchesValidator('*', '"abc"')).toBe(true);
    expect(matchesValidator('"abc"', '"abd"')).toBe(false);
    expect(matchesValidator(null, '"abc"')).toBe(false);
    expect(matchesValidator('', '"abc"')).toBe(false);
    expect(matchesValidator('W/"abc"', '"abc"')).toBe(false);
  });
});
