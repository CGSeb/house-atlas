import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetFake } from '../../../../test/maplibre-fake';
import { pathOf } from '../../../../test/neighbourhood-fixtures';
import { resolveServerTree } from '../../../../test/server-tree';
import NotFound from './not-found';
import { DwellingContent } from '../_components/dwelling-content';
import { SheetLoading } from '../_components/sheet-loading';
import DwellingPage, { generateMetadata } from './page';

const address = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

const complete = {
  address,
  diagnosis: null,
  constructionYear: null,
  buildingDetails: null,
  condominium: null,
  collective: null,
  parcels: [],
  iris: null,
  retrievedOn: { ban: '2026-11-18' },
  permits: [],
  internet: null,
};

const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404';

const props = (addressId: string) => ({
  params: Promise.resolve({ addressId }),
  searchParams: Promise.resolve({}),
});

function answering(response: Response | Error) {
  const fetchMock =
    response instanceof Error
      ? vi.fn<typeof fetch>().mockRejectedValue(response)
      : vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

describe('the dwelling sheet', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('reads the sheet of the address from the API', async () => {
    const fetchMock = answering(Response.json(complete));

    render(await DwellingContent(props('31044_0329_00018')));

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/dwellings/31044_0329_00018');
    expect(
      screen.getByRole('heading', { level: 1, name: address.label }),
    ).toBeDefined();
  });

  it('is not found for an unknown address', async () => {
    answering(new Response(null, { status: 404 }));

    await expect(DwellingContent(props('x_1'))).rejects.toHaveProperty(
      'digest',
      NOT_FOUND,
    );
  });

  it('is not found for an identifier the API would refuse, without calling it', async () => {
    const fetchMock = answering(Response.json(complete));

    await expect(DwellingContent(props('a-b'))).rejects.toHaveProperty(
      'digest',
      NOT_FOUND,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['a failing API', new Response(null, { status: 500 })],
    ['an unreachable API', new Error('down')],
    ['an answer that breaks the contract', Response.json({ address: 1 })],
  ])('explains that the sheet is unavailable with %s', async (_, answer) => {
    answering(answer);

    render(await DwellingContent(props('31044_0329_00018')));

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Informations indisponibles pour le moment',
      }),
    ).toBeDefined();
    expect(screen.getByRole('alert')).toBeDefined();
    expect(
      screen.getByRole('link', { name: 'Revenir à la carte' }),
    ).toHaveProperty('pathname', '/carte');
    expect(screen.queryByText('Adresse introuvable')).toBeNull();
  });

  it('lays the sheet out: summary, small map, tabs, then the open block', async () => {
    answering(Response.json(complete));

    render(await DwellingContent(props('31044_0329_00018')));

    const main = screen.getByRole('main');
    const parts = [
      screen.getByRole('region', { name: 'En bref' }),
      screen.getByRole('figure', { name: /^Petite carte/ }),
      screen.getByRole('tablist', { name: 'Rubriques de la fiche' }),
      screen.getByRole('tabpanel', { name: 'Énergie' }),
    ];
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    for (const part of parts) expect(main.contains(part)).toBe(true);
    const positions = parts.map((part) =>
      [...main.querySelectorAll('*')].indexOf(part),
    );
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('names the address in the title and keeps search engines away', async () => {
    answering(Response.json(complete));

    expect(await generateMetadata(props('31044_0329_00018'))).toEqual({
      title: '18 Rue Floréal, 31130 Balma · House Atlas',
      robots: { index: false, follow: false },
    });
  });

  it('keeps search engines away from a missing address too', async () => {
    answering(new Response(null, { status: 404 }));

    expect(await generateMetadata(props('x_2'))).toMatchObject({
      title: 'Fiche habitation · House Atlas',
      robots: { index: false },
    });
  });

  it('reads the sheet at request time, behind a loading message', () => {
    expect(DwellingPage(props('31044_0329_00018'))).toBeDefined();

    render(<SheetLoading />);

    expect(screen.getByText('Chargement de la fiche…')).toBeDefined();
  });

  it('announces the outage of the API above the sheet', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>((input) =>
        Promise.resolve(
          pathOf(input).endsWith('/health')
            ? Response.json({
                status: 'degraded',
                database: 'down',
                postgis: null,
              })
            : Response.json(complete),
        ),
      ),
    );

    render(await resolveServerTree(DwellingPage(props('31044_0329_00018'))));

    const heading = screen.getByRole('heading', {
      level: 1,
      name: address.label,
    });
    const banner = screen.getByRole('alert');
    expect(banner.textContent).toBe(
      'Le service est momentanément indisponible : certaines informations peuvent manquer.',
    );
    expect(
      banner.compareDocumentPosition(heading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('says that an unknown address cannot be found', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Adresse introuvable' }),
    ).toBeDefined();
  });
});
