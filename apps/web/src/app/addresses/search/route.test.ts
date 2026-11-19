import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const search = (query: string): Promise<Response> =>
  GET(new Request(`http://localhost/addresses/search?${query}`));

const suggestion = {
  id: '31044_0329_00012',
  label: '12 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.5,
  latitude: 43.6,
};

describe('GET address suggestions', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the suggestions of the API', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ suggestions: [suggestion] }));
    vi.stubGlobal('fetch', fetchMock);

    const response = await search('q=12%20rue%20flor%C3%A9al');

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBeInstanceOf(URL);
    expect(url).toHaveProperty('pathname', '/addresses/search');
    expect(url).toHaveProperty('search', '?q=12+rue+flor%C3%A9al');
    expect(init).toMatchObject({ cache: 'no-store' });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(await response.json()).toEqual({ suggestions: [suggestion] });
  });

  it('refuses a query that is too short without calling the API', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    expect((await search('q=ab')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a failing API', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 500 })),
    );
    expect((await search('q=balma')).status).toBe(502);
  });

  it('reports an unreachable API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new Error('down')),
    );
    expect((await search('q=balma')).status).toBe(502);
  });

  it('reports an answer that breaks the contract', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(Response.json({ results: [] })),
    );
    expect((await search('q=balma')).status).toBe(502);
  });
});
