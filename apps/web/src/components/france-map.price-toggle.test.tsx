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
  energyLabels: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: 27270,
    middleHalf: { from: 19500, to: 24000 },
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
  ],
};

function stubApi(withHousePrice = true): void {
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockImplementation((url) => {
      const path = typeof url === 'string' ? url : '';
      if (path.endsWith('/prices')) {
        const propertyTypes = prices.propertyTypes.map((type) =>
          type.propertyType === 'house' && !withHousePrice
            ? { ...type, price: null }
            : type,
        );
        return Promise.resolve(Response.json({ ...prices, propertyTypes }));
      }
      return Promise.resolve(Response.json(centreAncien));
    }),
  );
}

const checkbox = (): HTMLInputElement =>
  screen.getByRole('checkbox', { name: 'Prix au m²' });

const mapLabels = (): HTMLElement =>
  screen.getByRole('region', { name: 'Carte de France' });

const label = (): HTMLElement => within(mapLabels()).getByText('Centre Ancien');

const panelList = () =>
  within(screen.getByRole('complementary', { name: 'Panneau de la carte' }));

function openNeighbourhoodLabels(): void {
  fake.zoom = 12;
  fake.features.push({
    properties: { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
  });
  emit('load');
  emit('idle');
}

describe('FranceMap neighbourhood price checkbox', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('appears from the zoom 10 included to the zoom 14 excluded only', () => {
    render(<FranceMap />);
    emit('load');
    expect(screen.queryByRole('checkbox', { name: 'Prix au m²' })).toBeNull();
    for (const [zoom, shown] of [
      [9.9, false],
      [10, true],
      [13.9, true],
      [14, false],
      [16, false],
    ] as const) {
      fake.zoom = zoom;
      emit('zoom');
      expect(
        screen.queryByRole('checkbox', { name: 'Prix au m²' }) !== null,
      ).toBe(shown);
    }
  });

  it('shows the price under each name when checked, and removes it at once when unchecked', async () => {
    stubApi();
    render(<FranceMap />);
    openNeighbourhoodLabels();
    expect(label().textContent).toBe('Centre Ancien');
    expect(within(mapLabels()).queryByText(/€/)).toBeNull();
    await waitFor(() =>
      expect(panelList().getByText(/4\s230 € le m²/)).toBeDefined(),
    );
    fireEvent.click(checkbox());
    expect(label().textContent).toMatch(/^Centre Ancien4\s230 €$/);
    fireEvent.click(checkbox());
    expect(label().textContent).toBe('Centre Ancien');
  });

  it('toggles from the label text as well as from the case', () => {
    render(<FranceMap />);
    openNeighbourhoodLabels();
    fireEvent.click(screen.getByText('Prix au m²'));
    expect(checkbox().checked).toBe(true);
    fireEvent.click(checkbox());
    expect(checkbox().checked).toBe(false);
  });

  it.each([true, false])(
    'keeps the name alone on the map without a house price (price null: %s)',
    (nullPrice) => {
      stubApi(!nullPrice);
      render(<FranceMap />);
      openNeighbourhoodLabels();
      fireEvent.click(checkbox());
      expect(label().textContent).toBe('Centre Ancien');
      expect(within(mapLabels()).queryByText(/€/)).toBeNull();
    },
  );

  it('honours the last choice when a summary answers late', async () => {
    let settle: ((response: Response) => void) | undefined;
    const held = new Promise<Response>((resolve) => {
      settle = resolve;
    });
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation((url) => {
        const path = typeof url === 'string' ? url : '';
        if (path.endsWith('/prices')) return held;
        return Promise.resolve(Response.json(centreAncien));
      }),
    );
    render(<FranceMap />);
    openNeighbourhoodLabels();
    fireEvent.click(checkbox());
    fireEvent.click(checkbox());
    settle?.(Response.json({ ...prices }));
    await waitFor(() =>
      expect(panelList().getByText(/4\s230 € le m²/)).toBeDefined(),
    );
    expect(label().textContent).toBe('Centre Ancien');
    fireEvent.click(checkbox());
    expect(label().textContent).toMatch(/^Centre Ancien4\s230 €$/);
  });

  it('says what the checkbox does in the legend and keeps Filtres', () => {
    render(<FranceMap />);
    openNeighbourhoodLabels();
    expect(
      screen.getByText('Cliquez sur un quartier pour le découvrir.'),
    ).toBeDefined();
    expect(screen.getByRole('button', { name: 'Filtres' })).toBeDefined();
    fireEvent.click(checkbox());
    expect(
      screen.getByText('Prix médian des maisons au m², si disponible.'),
    ).toBeDefined();
    expect(screen.getByRole('button', { name: 'Filtres' })).toBeDefined();
  });

  it('keeps the choice across views, selection and filters, without touching the URL', async () => {
    stubApi();
    render(<FranceMap />);
    openNeighbourhoodLabels();
    await waitFor(() =>
      expect(panelList().getByText(/4\s230 € le m²/)).toBeDefined(),
    );
    fireEvent.click(checkbox());
    expect(label().textContent).toMatch(/^Centre Ancien4\s230 €$/);

    fake.zoom = 16;
    emit('zoom');
    expect(screen.queryByRole('checkbox', { name: 'Prix au m²' })).toBeNull();
    fake.zoom = 12;
    emit('zoom');
    expect(checkbox().checked).toBe(true);
    expect(label().textContent).toMatch(/^Centre Ancien4\s230 €$/);

    emit('click');
    expect(new URLSearchParams(window.location.search).get('quartier')).toBe(
      '310440103',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Avant 1949' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tout afficher' }));
    expect(new URLSearchParams(window.location.search).get('quartier')).toBe(
      '310440103',
    );
    expect(checkbox().checked).toBe(true);
    expect(label().textContent).toMatch(/^Centre Ancien4\s230 €$/);
    expect(fake.eases).toEqual([]);
  });
});
