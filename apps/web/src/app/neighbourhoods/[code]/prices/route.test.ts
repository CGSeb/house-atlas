import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (code: string): Promise<Response> =>
  GET(new Request(`http://localhost/neighbourhoods/${code}/prices`), {
    params: Promise.resolve({ code }),
  });

const prices = {
  code: '310440103',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3610, sales: 90 },
      years: [{ year: 2021, price: null }],
    },
    { propertyType: 'apartment', price: null, years: [] },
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

describe('GET the prices of a neighbourhood', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the prices of the API', async () => {
    const fetchMock = answering(Response.json(prices));

    const response = await get('310440103');

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/neighbourhoods/310440103/prices');
    expect(await response.json()).toEqual(prices);
  });

  it('refuses a code that is not an IRIS one without calling the API', async () => {
    const fetchMock = answering(Response.json(prices));

    expect((await get('../health')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an answer that would give a sale away', async () => {
    answering(
      Response.json({
        ...prices,
        propertyTypes: [
          {
            propertyType: 'house',
            price: { medianPricePerSqm: 3610, sales: 1 },
            years: [],
          },
        ],
      }),
    );
    expect((await get('310440103')).status).toBe(502);
  });
});
