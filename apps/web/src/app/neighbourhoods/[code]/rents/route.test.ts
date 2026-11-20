import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (code: string): Promise<Response> =>
  GET(new Request(`http://localhost/neighbourhoods/${code}/rents`), {
    params: Promise.resolve({ code }),
  });

const rents = {
  code: '310440103',
  communeCode: '31044',
  propertyTypes: [
    {
      propertyType: 'apartment',
      estimate: {
        rentPerSqm: 13.5358,
        lowerPerSqm: 11.7484,
        upperPerSqm: 15.5953,
        scale: 'commune',
        reliability: 'reliable',
      },
    },
    { propertyType: 'house', estimate: null },
  ],
  retrievedOn: '2026-11-20',
};

const answering = (response: Response) => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET the rents of a neighbourhood', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the rents of the API', async () => {
    const fetchMock = answering(Response.json(rents));

    const response = await get('310440103');

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/neighbourhoods/310440103/rents');
    expect(await response.json()).toEqual(rents);
  });

  it('refuses a code that is not an IRIS one without calling the API', async () => {
    const fetchMock = answering(Response.json(rents));

    expect((await get('../health')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an answer that breaks the contract', async () => {
    answering(Response.json({ ...rents, retrievedOn: 'hier' }));
    expect((await get('310440103')).status).toBe(502);
  });
});
