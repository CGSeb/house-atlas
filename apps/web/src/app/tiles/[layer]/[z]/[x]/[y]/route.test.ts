import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const request = new Request('http://localhost/tiles');

const tile = (
  z: string,
  layer = 'building_map',
  x = '1',
  y = '2',
): Promise<Response> =>
  GET(request, { params: Promise.resolve({ layer, z, x, y }) });

describe('GET map tile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the tile of the tile server', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(new Uint8Array([1, 2])));
    vi.stubGlobal('fetch', fetchMock);

    const response = await tile('16');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/building_map\/16\/1\/2$/),
      { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
    );
    expect(response.headers.get('content-type')).toBe('application/x-protobuf');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(
      new Uint8Array([1, 2]),
    );
  });

  it('serves the level 14 buildings from their simplified source', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(new Uint8Array([6])));
    vi.stubGlobal('fetch', fetchMock);

    expect((await tile('14')).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/building_map_zoom14\/14\/1\/2$/),
      { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
    );
  });

  it.each(['12', '13', '15', '16', '18'])(
    'serves the buildings at zoom %s from the full-precision source',
    async (zoom) => {
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(new Uint8Array([7])));
      vi.stubGlobal('fetch', fetchMock);

      expect((await tile(zoom)).status).toBe(200);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(new RegExp(`/building_map/${zoom}/1/2$`)),
        { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
      );
    },
  );

  it('returns the neighbourhood tiles', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(new Uint8Array([3])));
    vi.stubGlobal('fetch', fetchMock);

    expect((await tile('12', 'iris_map')).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/iris_map\/12\/1\/2$/),
      { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
    );
  });

  it.each(['10', '13'])(
    'returns the neighbourhood label tiles at zoom %s',
    async (zoom) => {
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(new Uint8Array([5])));
      vi.stubGlobal('fetch', fetchMock);

      expect((await tile(zoom, 'iris_label_map')).status).toBe(200);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(new RegExp(`/iris_label_map/${zoom}/1/2$`)),
        { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
      );
    },
  );

  it('refuses a label source it does not know', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);
    expect((await tile('12', 'building_label_map')).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['commune_map', 'commune_label_map'])(
    'returns the commune tiles of %s',
    async (layer) => {
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(new Uint8Array([4])));
      vi.stubGlobal('fetch', fetchMock);

      expect((await tile('10', layer)).status).toBe(200);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(new RegExp(`/${layer}/10/1/2$`)),
        { cache: 'no-store', headers: { 'accept-encoding': 'identity' } },
      );
    },
  );

  it('refuses a source the map does not draw', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);
    expect((await tile('16', 'parcel')).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answers an empty tile without content', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 204 })),
    );
    expect((await tile('16')).status).toBe(204);
  });

  it('refuses coordinates that are not numbers', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);
    expect((await tile('../secret')).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a failing tile server', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 500 })),
    );
    expect((await tile('16')).status).toBe(502);
  });

  it('reports an unreachable tile server', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new Error('down')),
    );
    expect((await tile('16')).status).toBe(502);
  });
});
