import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balma,
  balmaCommuneRents,
  balmaPrices,
} from '../../../../../test/commune-fixtures';
import { GET as getFigures } from './route';
import { GET as getPrices } from '../prices/route';
import { GET as getRents } from '../rents/route';

type Get = (
  request: Request,
  context: { params: Promise<{ code: string }> },
) => Promise<Response>;

const routes: [string, Get, string, object][] = [
  ['the commune', getFigures, '/communes/31044', balma],
  ['its prices', getPrices, '/communes/31044/prices', balmaPrices],
  ['its rents', getRents, '/communes/31044/rents', balmaCommuneRents],
];

const call = (get: Get, code: string): Promise<Response> =>
  get(new Request(`http://localhost/communes/${code}`), {
    params: Promise.resolve({ code }),
  });

const answering = (response: Response | Error) => {
  const fetchMock =
    response instanceof Error
      ? vi.fn<typeof fetch>().mockRejectedValue(response)
      : vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe.each(routes)('GET %s', (_, get, apiPath, body) => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the answer of the API', async () => {
    const fetchMock = answering(Response.json(body));
    const response = await call(get, '31044');
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', apiPath);
    expect(init).toMatchObject({ cache: 'no-store' });
    expect(await response.json()).toEqual(body);
  });

  it.each(['../health', '2a044', 'abc'])(
    'refuses %s without calling the API',
    async (code) => {
      const fetchMock = answering(Response.json(body));
      expect((await call(get, code)).status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('reports an unknown commune', async () => {
    answering(new Response(null, { status: 404 }));
    expect((await call(get, '31999')).status).toBe(404);
  });

  it.each([
    ['a failing API', new Response(null, { status: 500 })],
    ['an unreachable API', new Error('down')],
    ['an answer that breaks the contract', Response.json({ code: 1 })],
  ])('reports %s', async (_label, answer) => {
    answering(answer);
    expect((await call(get, '31044')).status).toBe(502);
  });
});
