import { gunzipSync } from 'node:zlib';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
  type MockedFunction,
} from 'vitest';
import { toArrayBuffer } from '../../../../../../lib/tile-encoding';
import { requestTile } from '../../../../../../../test/tile-responder-fake';

interface Coordinates {
  readonly layer?: string;
  readonly z?: string;
  readonly x?: string;
  readonly y?: string;
}

const tile = (
  headers: Record<string, string> = {},
  coordinates: Coordinates = {},
): Promise<{
  status: number;
  headers: Record<string, string>;
  body: Uint8Array;
}> =>
  requestTile(
    { layer: 'building_map', z: '16', x: '1', y: '2', ...coordinates },
    headers,
  );

const header = (
  captured: { headers: Record<string, string> },
  name: string,
): string => captured.headers[name] ?? '';

const bytes = (length: number, fill = 7): Uint8Array =>
  new Uint8Array(length).fill(fill);

type UpstreamAnswer = Uint8Array | number | Error;

function answerOf(answer: UpstreamAnswer): Response {
  if (answer instanceof Error) throw answer;
  return typeof answer === 'number'
    ? new Response(null, { status: answer })
    : new Response(toArrayBuffer(answer));
}

function stubUpstream(
  ...answers: UpstreamAnswer[]
): MockedFunction<typeof fetch> {
  let index = 0;
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => {
    const answer = answers[Math.min(index++, answers.length - 1)];
    return answer === undefined
      ? new Response(null, { status: 204 })
      : answerOf(answer);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('GET map tile, the tile server', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks the tile server for uncompressed bytes', async () => {
    const fetchMock = stubUpstream(bytes(2000));

    await tile();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/building_map\/16\/1\/2$/),
      { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
    );
  });

  it('never asks the tile server twice for the same tile', async () => {
    const fetchMock = stubUpstream(bytes(2000));

    await tile();
    await tile();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([204, 404])(
    'answers the empty tiles of the tile server %s',
    async (status) => {
      stubUpstream(status);

      const response = await tile();

      expect(response.status).toBe(204);
      expect(header(response, 'cache-control')).toBe('');
      expect(header(response, 'etag')).toBe('');
      expect(header(response, 'vary')).toBe('');
    },
  );

  it.each([500, 503, new Error('down')])(
    'answers a failing tile server with %s',
    async (answer) => {
      stubUpstream(answer);

      const response = await tile();

      expect(response.status).toBe(502);
      expect(header(response, 'etag')).toBe('');
      expect(header(response, 'vary')).toBe('');
    },
  );

  it('keeps an empty tile of the tile server empty', async () => {
    stubUpstream(new Uint8Array(0));

    const response = await tile();

    expect(response.status).toBe(200);
    expect(response.body.byteLength).toBe(0);
    expect(header(response, 'cache-control')).toBe('');
    expect(header(response, 'etag')).toBe('');
  });
});

describe('GET map tile, the encoding', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('compresses the tile when the browser accepts gzip', async () => {
    stubUpstream(bytes(2000));

    const response = await tile({ 'accept-encoding': 'gzip, deflate, br' });

    expect(header(response, 'content-encoding')).toBe('gzip');
    expect(new Uint8Array(gunzipSync(response.body))).toEqual(bytes(2000));
  });

  it('keeps the bytes as they are when the browser refuses gzip', async () => {
    stubUpstream(bytes(2000));

    const response = await tile({ 'accept-encoding': 'gzip;q=0' });

    expect(header(response, 'content-encoding')).toBe('');
    expect(response.body).toEqual(bytes(2000));
  });

  it('keeps the bytes as they are when the browser says nothing', async () => {
    stubUpstream(bytes(2000));

    const response = await tile();

    expect(header(response, 'content-encoding')).toBe('');
    expect(response.body).toEqual(bytes(2000));
  });

  it('never compresses a tile that does not shrink', async () => {
    stubUpstream(bytes(8, 1));

    const response = await tile({ 'accept-encoding': 'gzip, deflate, br' });

    expect(header(response, 'content-encoding')).toBe('');
    expect(response.body).toEqual(bytes(8, 1));
  });
});

describe('GET map tile, the browser cache', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requires the browser to revalidate every tile', async () => {
    stubUpstream(bytes(2000));

    const response = await tile();

    expect(response.status).toBe(200);
    expect(header(response, 'cache-control')).toBe(
      'private, max-age=0, must-revalidate',
    );
    expect(header(response, 'vary')).toBe('Accept-Encoding');
    expect(header(response, 'etag')).toMatch(/^"[0-9a-f]{32}"$/);
  });

  it('answers a conditional request without a body', async () => {
    stubUpstream(bytes(2000));

    const first = await tile();
    const second = await tile({ 'if-none-match': header(first, 'etag') });

    expect(second.status).toBe(304);
    expect(second.body.byteLength).toBe(0);
    expect(header(second, 'etag')).toBe(header(first, 'etag'));
    expect(header(second, 'vary')).toBe('Accept-Encoding');
    expect(header(second, 'cache-control')).toBe(
      'private, max-age=0, must-revalidate',
    );
  });

  it('answers a wildcard conditional request without a body', async () => {
    stubUpstream(bytes(2000));

    expect((await tile({ 'if-none-match': '*' })).status).toBe(304);
  });

  it('sends the content again when the validator it holds is another one', async () => {
    stubUpstream(bytes(2000));

    const stale = await tile({
      'if-none-match': '"00000000000000000000000000000000"',
    });

    expect(stale.status).toBe(200);
    expect(stale.body).toEqual(bytes(2000));
  });

  it('distinguishes the layer and the coordinates', async () => {
    stubUpstream(bytes(2000));

    const building = await tile({}, { layer: 'building_map' });
    const iris = await tile({}, { layer: 'iris_map' });
    const zoomed = await tile({}, { z: '15' });
    const neighbour = await tile({}, { x: '2' });

    const validators = [building, iris, zoomed, neighbour].map((response) =>
      header(response, 'etag'),
    );
    expect(new Set(validators).size).toBe(4);
    expect((await tile({ 'if-none-match': header(iris, 'etag') })).status).toBe(
      200,
    );
  });

  it.each(['*;q=0', 'gzip;q=0, identity;q=0'])(
    'sends no cache headers when the client refuses every encoding, %s',
    async (acceptEncoding) => {
      stubUpstream(bytes(2000));

      const response = await tile({ 'accept-encoding': acceptEncoding });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(bytes(2000));
      expect(header(response, 'cache-control')).toBe('');
      expect(header(response, 'etag')).toBe('');
      expect(header(response, 'vary')).toBe('');
      expect(header(response, 'content-type')).toBe('application/x-protobuf');
    },
  );

  it('sends the full tile to a conditional request that refuses every encoding', async () => {
    stubUpstream(bytes(2000));

    const response = await tile({
      'accept-encoding': '*;q=0',
      'if-none-match': '*',
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(bytes(2000));
  });
});

describe('GET map tile, replaced data', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serves the new content on the first request after the data changed', async () => {
    stubUpstream(bytes(2000, 1), bytes(2000, 2));

    const before = await tile();
    const after = await tile();

    expect(before.status).toBe(200);
    expect(after.status).toBe(200);
    expect(after.body).toEqual(bytes(2000, 2));
    expect(header(after, 'etag')).not.toBe(header(before, 'etag'));
  });

  it('lets a tile disappear on the first request after the data changed', async () => {
    stubUpstream(bytes(2000), 404);

    expect((await tile()).status).toBe(200);
    expect((await tile()).status).toBe(204);
  });

  it('lets a tile appear on the first request after the data changed', async () => {
    stubUpstream(404, bytes(2000));

    expect((await tile()).status).toBe(204);
    expect((await tile()).status).toBe(200);
  });

  it('never serves the last content when the tile server fails', async () => {
    stubUpstream(bytes(2000), 500, new Error('down'));

    expect((await tile()).status).toBe(200);
    expect((await tile()).status).toBe(502);
    expect((await tile()).status).toBe(502);
  });
});
