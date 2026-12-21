import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const get = (code: string): Promise<Response> =>
  GET(new Request(`http://localhost/neighbourhoods/${code}/outline`), {
    params: Promise.resolve({ code }),
  });

const territory = {
  neighbourhoods: 2,
  buildings: 3,
  diagnoses: 4,
  outline: {
    viewBox: '0 0 10 10',
    zones: [
      { code: '310440103', name: 'Centre Ancien', path: 'M 0 0 L 1 0 1 1 Z' },
      { code: '310440104', name: 'Le Château', path: 'M 2 2 L 3 2 3 3 Z' },
    ],
  },
};

const answering = (response: Response | Error | object) => {
  const fetchMock =
    response instanceof Error
      ? vi.fn<typeof fetch>().mockRejectedValue(response)
      : vi
          .fn<typeof fetch>()
          .mockResolvedValue(
            response instanceof Response ? response : Response.json(response),
          );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET a neighbourhood outline', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serves the outline of the asked neighbourhood and nothing else', async () => {
    const fetchMock = answering(Response.json(territory));

    const response = await get('310440104');

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/territory');
    expect(await response.json()).toBe('M 2 2 L 3 2 3 3 Z');
  });

  it('refuses a code that is not an IRIS one without calling the API', async () => {
    const fetchMock = answering(Response.json(territory));

    expect((await get('../health')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown neighbourhood', { ...territory, outline: null }],
    [
      'a territory without its zone',
      { ...territory, outline: { viewBox: '0 0 10 10', zones: [] } },
    ],
    ['a failing API', new Response(null, { status: 500 })],
    ['an unreachable API', new Error('down')],
    ['an answer that breaks the contract', Response.json({ code: 1 })],
  ])('reports %s', async (_, answer) => {
    answering(answer);
    expect((await get('310440104')).status).toBe(502);
  });
});
