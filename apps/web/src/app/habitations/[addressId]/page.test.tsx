import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import NotFound from './not-found';
import { DwellingContent } from '../_components/dwelling-content';
import { SheetLoading } from '../_components/sheet-page';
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
  diagnosis: {
    issuedOn: '2023-04-18',
    energyLabel: 'D',
    climateLabel: 'B',
    buildingType: 'maison',
    constructionYear: 2000,
    livingArea: 79.3,
  },
  parcels: [{ id: '31044000CB0555', area: 512 }],
  iris: { code: '310440101', name: 'Centre' },
};

const bare = {
  address: { ...address, rnbId: null },
  diagnosis: null,
  parcels: [],
  iris: null,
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

const block = (name: string): HTMLElement =>
  screen.getByRole('region', { name });

describe('the dwelling sheet', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows every block of a complete address with its source', async () => {
    const fetchMock = answering(Response.json(complete));

    render(await DwellingContent(props('31044_0329_00018')));

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/dwellings/31044_0329_00018');
    expect(
      screen.getByRole('heading', { level: 1, name: address.label }),
    ).toBeDefined();
    const diagnosis = block('Diagnostic de performance énergétique (DPE)');
    for (const value of ['D', 'B', '2000', 'Maison', '79,3 m²']) {
      expect(within(diagnosis).getByText(value)).toBeDefined();
    }
    expect(within(diagnosis).getByText('18 avril 2023')).toBeDefined();
    expect(within(block('Bâtiment')).getByText('1K3ZEF251TEQ')).toBeDefined();
    expect(block('Parcelle cadastrale').textContent).toContain(
      'Section CB, n° 555 (512 m²)',
    );
    expect(block('Quartier IRIS').textContent).toContain('Centre');
    const sources = screen.getAllByText(/^Source : /);
    expect(sources).toHaveLength(5);
    expect(
      screen.getByRole('link', { name: 'Voir l’adresse sur la carte' }),
    ).toHaveProperty('pathname', '/');
  });

  it('says which data is missing', async () => {
    answering(Response.json(bare));

    render(await DwellingContent(props('31044_0329_00018')));

    expect(
      screen.getByText('Aucun bâtiment n’est rattaché à cette adresse.'),
    ).toBeDefined();
    expect(
      screen.getByText(/^Aucun DPE publié pour cette adresse/),
    ).toBeDefined();
    expect(
      screen.getByText(
        'Aucune parcelle cadastrale n’est rattachée à cette adresse.',
      ),
    ).toBeDefined();
    expect(
      screen.getByText('Cette adresse n’est dans aucun quartier IRIS connu.'),
    ).toBeDefined();
  });

  it('says which fields of a diagnosis are missing', async () => {
    answering(
      Response.json({
        ...complete,
        diagnosis: {
          issuedOn: null,
          energyLabel: null,
          climateLabel: null,
          buildingType: null,
          constructionYear: null,
          livingArea: null,
        },
        parcels: [
          { id: '31044000CB0555', area: null },
          { id: 'unusual', area: 20 },
        ],
      }),
    );

    render(await DwellingContent(props('31044_0329_00018')));

    const diagnosis = block('Diagnostic de performance énergétique (DPE)');
    expect(within(diagnosis).getAllByText('Non renseignée')).toHaveLength(5);
    expect(within(diagnosis).getByText('Non renseigné')).toBeDefined();
    const parcels = block('Parcelles cadastrales').textContent;
    expect(parcels).toContain('surface absente du cadastre');
    expect(parcels).toContain('unusual (20 m²)');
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

    expect(screen.getByRole('alert').textContent).toContain(
      'indisponibles pour le moment',
    );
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

  it('says that an unknown address cannot be found', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Adresse introuvable' }),
    ).toBeDefined();
  });
});
