import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (rnbId: string): Promise<Response> =>
  GET(new Request(`http://localhost/buildings/${rnbId}`), {
    params: Promise.resolve({ rnbId }),
  });

const building = {
  rnbId: '1K3ZEF251TEQ',
  energyLabel: 'D',
  constructionYear: 2000,
  height: 7.5,
  levelCount: 2,
  diagnosisDate: null,
  usage: null,
  addresses: [
    {
      id: '31044_0329_00014',
      label: '14 Rue Floréal, 31130 Balma',
      rnbId: '1K3ZEF251TEQ',
      longitude: 1.49534,
      latitude: 43.61425,
    },
  ],
};

const answering = (response: Response | Error) => {
  const fetchMock =
    response instanceof Error
      ? vi.fn<typeof fetch>().mockRejectedValue(response)
      : vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET a building', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the building of the API', async () => {
    const fetchMock = answering(Response.json(building));

    const response = await get('1K3ZEF251TEQ');

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/buildings/1K3ZEF251TEQ');
    expect(init).toMatchObject({ cache: 'no-store' });
    expect(await response.json()).toEqual(building);
  });

  it('refuses an identifier that is not an RNB one without calling the API', async () => {
    const fetchMock = answering(Response.json(building));

    expect((await get('nope')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an unknown building', async () => {
    answering(new Response(null, { status: 404 }));
    expect((await get('AAAAAAAAAAAA')).status).toBe(404);
  });

  it.each([
    ['a failing API', new Response(null, { status: 500 })],
    ['an unreachable API', new Error('down')],
    ['an answer that breaks the contract', Response.json({ rnbId: 1 })],
  ])('reports %s', async (_, answer) => {
    answering(answer);
    expect((await get('1K3ZEF251TEQ')).status).toBe(502);
  });
});
