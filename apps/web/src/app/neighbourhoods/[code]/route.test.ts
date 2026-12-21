import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (code: string): Promise<Response> =>
  GET(new Request(`http://localhost/neighbourhoods/${code}`), {
    params: Promise.resolve({ code }),
  });

const neighbourhood = {
  code: '310440103',
  name: 'Centre Ancien',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: { diagnoses: 1, counts: [{ label: 'C', count: 1 }] },
  constructionPeriods: {
    diagnoses: 1,
    counts: [{ from: 1949, to: 1974, count: 1 }],
  },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: 27270,
    middleHalf: { from: 20160, to: 36420 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

const answering = (response: Response | Error) => {
  const fetchMock =
    response instanceof Error
      ? vi.fn<typeof fetch>().mockRejectedValue(response)
      : vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET a neighbourhood', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the neighbourhood of the API', async () => {
    const fetchMock = answering(Response.json(neighbourhood));

    const response = await get('310440103');

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/neighbourhoods/310440103');
    expect(init).toMatchObject({ cache: 'no-store' });
    expect(await response.json()).toEqual(neighbourhood);
  });

  it('refuses a code that is not an IRIS one without calling the API', async () => {
    const fetchMock = answering(Response.json(neighbourhood));

    expect((await get('../health')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an unknown neighbourhood', async () => {
    answering(new Response(null, { status: 404 }));
    expect((await get('310449999')).status).toBe(404);
  });

  it.each([
    ['a failing API', new Response(null, { status: 500 })],
    ['an unreachable API', new Error('down')],
    ['an answer that breaks the contract', Response.json({ code: 1 })],
  ])('reports %s', async (_, answer) => {
    answering(answer);
    expect((await get('310440103')).status).toBe(502);
  });
});
