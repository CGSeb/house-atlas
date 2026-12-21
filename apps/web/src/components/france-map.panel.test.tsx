import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const centreAncien = {
  code: '310440103',
  name: 'Centre Ancien',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: {
    diagnoses: 512,
    counts: [
      { label: 'A', count: 14 },
      { label: 'B', count: 77 },
      { label: 'C', count: 236 },
      { label: 'D', count: 102 },
      { label: 'E', count: 58 },
      { label: 'F', count: 23 },
      { label: 'G', count: 2 },
    ],
  },
  constructionPeriods: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: 27270,
    middleHalf: { from: 20160, to: 36420 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

const prices = {
  code: '310440103',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 4230, sales: 82 },
      years: [],
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3250, sales: 63 },
      years: [],
    },
  ],
};

const feature = (code: string, name: string, commune = 'Balma') => ({
  properties: { code, name, commune },
});

function stubApi(
  failing = false,
  withHousePrice = true,
): ReturnType<typeof vi.fn<typeof fetch>> {
  const fetchMock = vi.fn<typeof fetch>().mockImplementation((url) => {
    const path = typeof url === 'string' ? url : '';
    if (failing) return Promise.resolve(new Response(null, { status: 502 }));
    if (path.endsWith('/prices')) {
      const propertyTypes = prices.propertyTypes.map((type) =>
        type.propertyType === 'house' && !withHousePrice
          ? { ...type, price: null }
          : type,
      );
      return Promise.resolve(Response.json({ ...prices, propertyTypes }));
    }
    return Promise.resolve(Response.json(centreAncien));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const panel = (): HTMLElement =>
  screen.getByRole('complementary', { name: 'Panneau de la carte' });

const calls = (
  fetchMock: ReturnType<typeof vi.fn<typeof fetch>>,
  url: string,
) => fetchMock.mock.calls.filter(([called]) => called === url).length;

describe('FranceMap panel', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('puts one panel after the map and its legend bar, in the order of the page', () => {
    stubApi();
    render(<FranceMap />);
    const header = screen.getByRole('banner');
    const map = screen.getByRole('region', { name: 'Carte de France' });
    const legend = screen.getByRole('group', { name: 'Étiquette énergie' });
    const following = (first: Node, second: Node): boolean =>
      (first.compareDocumentPosition(second) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
      0;
    const houses = screen.getByRole('button', { name: 'Les maisons' });
    const neighbourhoods = screen.getByRole('button', {
      name: 'Les quartiers',
    });
    expect(following(header, houses)).toBe(true);
    expect(following(houses, neighbourhoods)).toBe(true);
    expect(following(neighbourhoods, map)).toBe(true);
    expect(following(map, legend)).toBe(true);
    expect(following(legend, panel())).toBe(true);
    expect(map.getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByRole('region', { name: 'Légende et filtres' })).toBe(
      null,
    );
  });

  it('moves a neighbourhood below both overlapping commune labels', async () => {
    stubApi();
    fake.zoom = 12;
    fake.communeRows.push(40, 80);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(32);
    render(<FranceMap />);
    emit('load');
    fake.features.push({
      ...feature('310440103', 'Centre Ancien'),
      geometry: { type: 'Point', coordinates: [0, 40] },
    });
    emit('idle');
    const map = within(screen.getByRole('region', { name: 'Carte de France' }));
    await map.findByText(/4\s230 €/);
    expect(map.getByText('Centre Ancien').style.top).toBe('97px');
  });

  it('lists the neighbourhoods in view with their figures, read once per neighbourhood', async () => {
    const fetchMock = stubApi();
    fake.zoom = 12;
    render(<FranceMap />);
    emit('load');
    const point = {
      ...feature('310440103', 'Centre Ancien'),
      geometry: { type: 'Point', coordinates: [1.5, 43.6] },
    };
    fake.features.push(point, point);
    emit('idle');
    const map = within(screen.getByRole('region', { name: 'Carte de France' }));
    expect(map.getByText('Centre Ancien').textContent).toBe('Centre Ancien');
    const list = within(panel()).getByRole('navigation', {
      name: 'Quartiers visibles',
    });
    await waitFor(() => {
      expect(
        within(list).getByRole('button').textContent.replace(/\s/g, ' '),
      ).toBe('Centre Ancien, Balma · 953 bâtiments, Maison, 4 230 € le m²');
    });
    emit('idle');
    expect(await map.findByText(/4\s230 €/)).toBeDefined();
    expect(calls(fetchMock, '/neighbourhoods/310440103')).toBe(1);
    expect(calls(fetchMock, '/neighbourhoods/310440103/prices')).toBe(1);
  });

  it.each([true, false])(
    'keeps only the name on the map without a house price (request failed: %s)',
    async (failed) => {
      const fetchMock = stubApi(failed, false);
      fake.zoom = 12;
      render(<FranceMap />);
      emit('load');
      fake.features.push({
        ...feature('310440103', 'Centre Ancien'),
        geometry: { type: 'Point', coordinates: [1.5, 43.6] },
      });
      emit('idle');
      await waitFor(() =>
        expect(calls(fetchMock, '/neighbourhoods/310440103/prices')).toBe(1),
      );
      if (!failed) await within(panel()).findByText(/953 bâtiments/);
      const map = within(
        screen.getByRole('region', { name: 'Carte de France' }),
      );
      expect(map.getByText('Centre Ancien')).toBeDefined();
      expect(map.queryByText(/€/)).toBeNull();
    },
  );

  it('tells which neighbourhood is at the centre once zoomed on the buildings', async () => {
    stubApi();
    render(<FranceMap />);
    emit('load');
    fake.features.push(feature('310440103', 'Centre Ancien'));
    emit('idle');
    const view = within(panel());
    expect(view.getByText('Vous regardez')).toBeDefined();
    expect(view.getByRole('heading', { name: 'Centre Ancien' })).toBeDefined();
    expect(view.getByText('Balma · quartier IRIS')).toBeDefined();
    expect(
      view.getByText(
        'Cliquez un bâtiment pour voir son étiquette énergie et ouvrir sa fiche.',
      ),
    ).toBeDefined();
    const open = await view.findByRole('link', {
      name: 'Ouvrir la fiche du quartier',
    });
    expect(open.getAttribute('href')).toBe('/quartiers/310440103');
    expect(
      view.getByText('Maisons, prix médian').parentElement?.textContent,
    ).toMatch(/4\s230/);
    expect(
      view.getByText('Appartements, prix médian').parentElement?.textContent,
    ).toMatch(/3\s250/);
    expect(view.getByText(/Étiquettes énergie/).textContent).toBe(
      'Étiquettes énergie sur 512 DPE',
    );
  });

  it('follows the centre of the map at the end of each move', () => {
    stubApi();
    render(<FranceMap />);
    fake.features.push(feature('310440103', 'Centre Ancien'));
    emit('idle');
    fake.features.length = 0;
    fake.features.push(feature('314110000', 'Pechbusque', 'Pechbusque'));
    emit('idle');
    expect(
      within(panel()).getByRole('heading', { name: 'Pechbusque' }),
    ).toBeDefined();
  });

  it('waits for the map before telling where its centre is', () => {
    stubApi();
    render(<FranceMap />);
    emit('load');
    expect(
      within(panel()).getByRole('heading', {
        name: 'Chargement de la carte…',
      }),
    ).toBeDefined();
    expect(within(panel()).queryByText('Hors du territoire pilote')).toBeNull();
  });

  it('says when the centre of the map is outside the loaded neighbourhoods', () => {
    stubApi();
    render(<FranceMap />);
    emit('idle');
    expect(
      within(panel()).getByRole('heading', {
        name: 'Hors du territoire pilote',
      }),
    ).toBeDefined();
    expect(
      within(panel()).queryByRole('link', {
        name: 'Ouvrir la fiche du quartier',
      }),
    ).toBeNull();
  });

  it('keeps the name and the commune of the centre when the API fails', async () => {
    stubApi(true);
    render(<FranceMap />);
    fake.features.push(feature('310440103', 'Centre Ancien'));
    emit('idle');
    expect(
      await within(panel()).findByText(
        'Les informations de ce quartier sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(
      within(panel()).getByRole('heading', { name: 'Centre Ancien' }),
    ).toBeDefined();
    expect(within(panel()).getByText('Balma · quartier IRIS')).toBeDefined();
  });

  it('replaces its content with a selection, and opens half way on a phone', async () => {
    stubApi();
    render(<FranceMap />);
    fake.features.push(feature('310440103', 'Centre Ancien'));
    emit('idle');
    expect(panel().getAttribute('data-height')).toBe('peek');
    emit('click');
    const selected = await within(panel()).findByRole('region', {
      name: 'Quartier sélectionné',
    });
    expect(selected).toBeDefined();
    expect(
      within(panel()).getByText('Vous regardez').closest('[hidden]'),
    ).not.toBeNull();
    expect(panel().getAttribute('data-height')).toBe('half');
  });

  it('changes the height of the sheet with its handle', () => {
    stubApi();
    render(<FranceMap />);
    const handle = within(panel()).getByRole('button', {
      name: 'Agrandir ou réduire le panneau',
    });
    const heights = [1, 2, 3].map(() => {
      fireEvent.click(handle);
      return panel().getAttribute('data-height');
    });
    expect(heights).toEqual(['half', 'full', 'peek']);
  });
});
