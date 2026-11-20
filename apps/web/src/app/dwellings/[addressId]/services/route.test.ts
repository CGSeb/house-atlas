import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (addressId: string): Promise<Response> =>
  GET(new Request(`http://localhost/dwellings/${addressId}/services`), {
    params: Promise.resolve({ addressId }),
  });

const none = { nearest: null, withinOneKm: 0 };

const services = {
  amenities: {
    nursery: none,
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: none,
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: {
      nearest: { distance: 450, name: null, sector: null },
      withinOneKm: 3,
    },
    grocery: none,
    postOffice: none,
    trainStation: none,
  },
  stop: null,
  station: null,
};

const answering = (response: Response) => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET the services near a dwelling', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the services of the API', async () => {
    const fetchMock = answering(Response.json(services));

    const response = await get('31044_0329_00018');

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty(
      'pathname',
      '/dwellings/31044_0329_00018/services',
    );
    expect(await response.json()).toEqual(services);
  });

  it('refuses an identifier that is not an address one without calling the API', async () => {
    const fetchMock = answering(Response.json(services));

    expect((await get('../health')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an answer that breaks the contract', async () => {
    answering(Response.json({ ...services, stop: { name: 'Aérostiers' } }));

    expect((await get('31044_0329_00018')).status).toBe(502);
  });
});
