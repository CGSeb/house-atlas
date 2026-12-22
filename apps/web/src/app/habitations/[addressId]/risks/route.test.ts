import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (addressId: string): Promise<Response> =>
  GET(new Request(`http://localhost/habitations/${addressId}/risks`), {
    params: Promise.resolve({ addressId }),
  });

const risks = {
  communeCode: '31411',
  clayExposure: null,
  seismicZone: 1,
  radonClass: 1,
  noiseExposure: { road: null, rail: null },
  naturalRisks: [],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

const answering = (response: Response) => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET the risks of an address', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the risks of the API', async () => {
    const fetchMock = answering(Response.json(risks));

    const response = await get('31411_0110_00008');

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/dwellings/31411_0110_00008/risks');
    expect(await response.json()).toEqual(risks);
  });

  it('refuses an identifier the API would refuse, without calling it', async () => {
    const fetchMock = answering(Response.json(risks));

    expect((await get('../health')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an answer that breaks the contract', async () => {
    answering(Response.json({ ...risks, seismicZone: 7 }));

    expect((await get('31411_0110_00008')).status).toBe(502);
  });
});
