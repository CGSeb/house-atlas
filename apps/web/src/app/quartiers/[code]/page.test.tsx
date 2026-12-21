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

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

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
    expect(
      screen.getByRole('region', { name: 'Logements de la commune' })
        .textContent,
    ).toContain('Le recensement ne donne pas les logements de cette commune.');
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

  it('says that Insee does not publish the living standard of an activity zone, and keeps its commune reference', async () => {
    await showSheet('310440107', { neighbourhood: activitiesSouth });

    const standard = screen.getByRole('region', { name: 'Niveau de vie' });
    expect(standard.textContent).toContain(
      'L’Insee ne publie pas le niveau de vie de ce quartier, par exemple parce que trop peu de ménages y vivent.',
    );
    expect(within(standard).getByText('Balma').parentElement?.textContent).toBe(
      'Balma28\u202f580€ par anMédiane de la commune.',
    );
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

  it('orders the blocks: prices, then rents and energy, then the housing, the living standard, the heat island, then the other neighbourhoods', async () => {
    await showSheet('310440102', { neighbourhood: laPlaine });

    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Prix de vente',
      'Loyers de la commune : Balma',
      'Énergie des logements',
      'Logements du quartier',
      'Niveau de vie',
      'Îlot de chaleur',
      'Autres quartiers de Balma',
    ]);
    expect(
      screen.getByRole('region', { name: 'Îlot de chaleur' }).parentElement
        ?.tagName,
    ).toBe('MAIN');
  });

  it('says the census does not give the dwellings of a quartier, not of its commune', async () => {
    await showSheet('310440102', { neighbourhood: laPlaine });

    expect(
      screen.getByRole('region', { name: 'Logements du quartier' }).textContent,
    ).toContain('Le recensement ne donne pas les logements de ce quartier.');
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
