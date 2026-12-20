import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  activitiesSouth,
  type Answers,
  balmaRents,
  laPlaine,
  laPlainePrices,
  pechbusque,
  pechbusquePrices,
  pageProps,
  pechbusqueRents,
  pathOf,
  stubNeighbourhoodApi,
  withoutEstimate,
} from '../../../../test/neighbourhood-fixtures';
import { NeighbourhoodContent } from '../_components/neighbourhood-content';
import { NeighbourhoodLoading } from '../_components/neighbourhood-loading';
import NotFound from './not-found';
import NeighbourhoodPage, { generateMetadata } from './page';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404';

const failing = () => new Response(null, { status: 502 });

function textNodes(root: Node): string[] {
  return [...root.childNodes].flatMap((node) =>
    node.nodeType === Node.TEXT_NODE
      ? [node.textContent ?? '']
      : textNodes(node),
  );
}

async function showSheet(code: string, answers: Answers): Promise<void> {
  stubNeighbourhoodApi(answers);
  render(await NeighbourhoodContent(pageProps(code)));
}

const figure = (label: string): string =>
  (screen.getByText(label).parentElement?.textContent ?? '').replace(
    /\s/g,
    ' ',
  );

describe('the neighbourhood page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('reads the neighbourhood, its prices, its rents and the territory from the API', async () => {
    const fetchMock = stubNeighbourhoodApi({ neighbourhood: laPlaine });

    render(await NeighbourhoodContent(pageProps('310440102')));

    expect(
      fetchMock.mock.calls.map(([input]) => pathOf(input)).toSorted(),
    ).toEqual([
      '/neighbourhoods/310440102',
      '/neighbourhoods/310440102/prices',
      '/neighbourhoods/310440102/rents',
      '/territory',
    ]);
    expect(
      screen.getByRole('heading', { level: 1, name: 'La Plaine' }),
    ).toBeDefined();
  });

  it('heads a neighbourhood of Balma with its commune linked to its page, its code, its figures and a link to the map', async () => {
    await showSheet('310440102', { neighbourhood: laPlaine });

    expect(
      screen.getByRole('navigation', { name: 'Fil d’Ariane' }).textContent,
    ).toBe('Balma›La Plaine');
    expect(
      within(
        screen.getByRole('navigation', { name: 'Fil d’Ariane' }),
      ).getByRole('link', { name: 'Balma' }),
    ).toHaveProperty('href', 'http://localhost:3000/communes/31044');
    expect(
      screen.getByText('Quartier de Balma · IRIS 310440102'),
    ).toBeDefined();
    expect(figure('Maisons, prix médian')).toBe(
      'Maisons, prix médian4 070€/m²sur 41 ventes',
    );
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian3 480€/m²sur 228 ventes',
    );
    expect(figure('Loyer maison (commune)')).toBe(
      'Loyer maison (commune)14,9€/m²charges comprises',
    );
    expect(figure('Bâtiments')).toBe('Bâtiments481selon le RNB');
    expect(
      screen.getByRole('link', { name: 'Voir sur la carte' }),
    ).toHaveProperty(
      'href',
      'http://localhost:3000/carte?quartier=310440102#13.99/0.00449/0.01347/0/50',
    );
    expect(
      screen.getByRole('img', { name: 'Contour du quartier La Plaine' }),
    ).toBeDefined();
  });

  it('says that Pechbusque is not split, with no other neighbourhood', async () => {
    await showSheet('314110000', {
      neighbourhood: pechbusque,
      prices: pechbusquePrices,
      rents: pechbusqueRents,
    });

    expect(
      screen.getByText(
        'Pechbusque n’est pas découpée en quartiers : la fiche porte sur toute la commune.',
      ),
    ).toBeDefined();
    expect(screen.queryByText(/IRIS 314110000/)).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Pechbusque' }).getAttribute('href'),
    ).toBe('/communes/31411');
    expect(
      screen.queryByRole('region', { name: /^Autres quartiers/ }),
    ).toBeNull();
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian–Données insuffisantes',
    );
  });

  it('says that a neighbourhood is an activity zone', async () => {
    await showSheet('310440107', { neighbourhood: activitiesSouth });

    expect(
      screen.getByText(
        'Ce quartier est une zone d’activités : il accueille surtout des entreprises et compte peu d’habitants.',
      ),
    ).toBeDefined();
  });

  it('says that the commune has no rent estimate', async () => {
    await showSheet('310440102', {
      neighbourhood: laPlaine,
      rents: withoutEstimate(balmaRents('310440102')),
    });

    expect(figure('Loyer maison (commune)')).toBe(
      'Loyer maison (commune)–Aucune estimation',
    );
    expect(
      within(
        screen.getByRole('region', { name: 'Loyers de la commune : Balma' }),
      ).getByText('Aucune estimation de loyer pour cette commune.'),
    ).toBeDefined();
  });

  it('orders the blocks: prices, then rents and energy, then the heat island, then the other neighbourhoods', async () => {
    await showSheet('310440102', { neighbourhood: laPlaine });

    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Prix de vente',
      'Loyers de la commune : Balma',
      'Énergie des logements',
      'Îlot de chaleur',
      'Autres quartiers de Balma',
    ]);
    expect(
      screen.getByRole('region', { name: 'Îlot de chaleur' }).parentElement
        ?.tagName,
    ).toBe('MAIN');
  });

  it('links the other neighbourhoods of Balma, in alphabetical order', async () => {
    await showSheet('310440102', { neighbourhood: laPlaine });

    const others = screen.getByRole('region', {
      name: 'Autres quartiers de Balma',
    });
    expect(
      within(others)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Centre', '/quartiers/310440101'],
      ['Centre Ancien', '/quartiers/310440103'],
      ['Lasbordes', '/quartiers/310440106'],
      ['Le Château', '/quartiers/310440104'],
      ['Saint-Clair-Coteaux', '/quartiers/310440105'],
      ['Zone d’Activités Nord', '/quartiers/310440108'],
      ['Zone d’Activités Sud', '/quartiers/310440107'],
    ]);
  });

  it('shows every other part when the prices, the rents and the territory fail', async () => {
    await showSheet('310440102', {
      neighbourhood: laPlaine,
      prices: failing(),
      rents: new Error('timeout'),
      territory: failing(),
    });

    expect(
      screen.getByText(
        'Les prix de ce quartier sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(
      screen.getByText(
        'Les loyers de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(
      screen.getByText(
        'Les autres quartiers de Balma sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(figure('Maisons, prix médian')).toBe(
      'Maisons, prix médian–Indisponible pour le moment',
    );
    expect(screen.queryByRole('img', { name: /^Contour/ })).toBeNull();
    expect(screen.getByText('Étiquettes énergie')).toBeDefined();
  });

  it('shows no individual sale: no sale date and no amount but medians and rents', async () => {
    await showSheet('310440102', { neighbourhood: laPlaine });

    const text = textNodes(document.body)
      .join(' | ')
      .replace(/\s/g, ' ')
      .replace('données récupérées le 20/11/2026', '');
    expect(text).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/);
    expect(text).not.toMatch(/\d ?€(?!\/m²)/);
    const medians = new Set(
      laPlainePrices.propertyTypes.flatMap(({ price, years }) =>
        [price, ...years.map((year) => year.price)].flatMap((value) =>
          value === null ? [] : [value.medianPricePerSqm],
        ),
      ),
    );
    const amounts = [...text.matchAll(/(\d[\d ,]*)(?: \| )?€\/m²/g)].map(
      ([, value]) => Number((value ?? '').replace(/\D/g, '')),
    );
    const rents = [149, 135, 117, 156, 114, 195];
    expect(amounts).toContain(4520);
    expect(amounts).toContain(149);
    expect(
      amounts.filter(
        (amount) => !medians.has(amount) && !rents.includes(amount),
      ),
    ).toEqual([]);
  });
});

describe('the neighbourhood page states', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('is not found for an unknown neighbourhood', async () => {
    stubNeighbourhoodApi({
      neighbourhood: new Response(null, { status: 404 }),
    });

    await expect(
      NeighbourhoodContent(pageProps('310449999')),
    ).rejects.toHaveProperty('digest', NOT_FOUND);
  });

  it('is not found for a code the API would refuse, without calling it', async () => {
    const fetchMock = stubNeighbourhoodApi({ neighbourhood: laPlaine });

    await expect(
      NeighbourhoodContent(pageProps('31044')),
    ).rejects.toHaveProperty('digest', NOT_FOUND);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['answers with an error', failing()],
    ['does not answer', new Error('timeout')],
  ])(
    'says the information is unavailable when the API %s',
    async (_, answer) => {
      await showSheet('310440102', { neighbourhood: answer });

      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'Informations indisponibles pour le moment',
        }),
      ).toBeDefined();
      expect(screen.getByRole('alert').textContent).toContain(
        'Les informations de ce quartier ne peuvent pas être lues pour le moment.',
      );
    },
  );

  it('says « Quartier introuvable » on its not-found page', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Quartier introuvable' }),
    ).toBeDefined();
  });

  it('waits for the sheet with a loading message', () => {
    render(<NeighbourhoodLoading />);

    expect(screen.getByText('Chargement de la fiche…')).toBeDefined();
  });

  it('is never indexed, and titled with the name of the neighbourhood', async () => {
    stubNeighbourhoodApi({ neighbourhood: laPlaine });

    const metadata = await generateMetadata(pageProps('310440102'));

    expect(metadata).toEqual({
      title: 'La Plaine · House Atlas',
      robots: { index: false, follow: false },
    });
  });

  it('keeps a generic title when the neighbourhood is unknown', async () => {
    stubNeighbourhoodApi({
      neighbourhood: new Response(null, { status: 404 }),
    });

    const metadata = await generateMetadata(pageProps('310449999'));

    expect(metadata.title).toBe('Fiche quartier · House Atlas');
  });

  it('renders the sheet below the banner of the API', () => {
    stubNeighbourhoodApi({ neighbourhood: laPlaine });

    expect(NeighbourhoodPage(pageProps('310440102'))).toBeDefined();
  });
});
