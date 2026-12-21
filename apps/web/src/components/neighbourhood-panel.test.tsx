import type {
  Neighbourhood,
  NeighbourhoodPrices,
  NeighbourhoodRents,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { NeighbourhoodPanel } from './neighbourhood-panel';

const chateau: Neighbourhood = {
  code: '310440101',
  name: 'Le Château',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 1123,
  energyLabels: {
    diagnoses: 581,
    counts: [
      { label: 'C', count: 300 },
      { label: 'D', count: 281 },
    ],
  },
  constructionPeriods: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: 30550,
    middleHalf: { from: 21710, to: 40530 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

type Price = { medianPricePerSqm: number; sales: number } | null;

const pricesOf = (
  house: Price,
  apartment: Price,
  period: NeighbourhoodPrices['period'] = { from: 2021, to: 2025 },
): DataState<NeighbourhoodPrices> => ({
  status: 'ready',
  data: {
    code: chateau.code,
    period,
    propertyTypes: [
      { propertyType: 'house', price: house, years: [] },
      { propertyType: 'apartment', price: apartment, years: [] },
    ],
  },
});

const HOUSE = { medianPricePerSqm: 3960, sales: 65 };
const APARTMENT = { medianPricePerSqm: 3380, sales: 40 };

const rents: DataState<NeighbourhoodRents> = {
  status: 'ready',
  data: {
    code: chateau.code,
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
    ],
    retrievedOn: '2026-11-20',
  },
};

function showNeighbourhood(
  prices: DataState<NeighbourhoodPrices>,
  rentState: DataState<NeighbourhoodRents> = rents,
): HTMLElement {
  render(
    <NeighbourhoodPanel
      selection={{ status: 'ready', neighbourhood: chateau }}
      prices={prices}
      rents={rentState}
      onClose={() => undefined}
    />,
  );
  return screen.getByRole('region', { name: 'Quartier sélectionné' });
}

const text = (element: HTMLElement): string =>
  (element.textContent ?? '').replace(/\s/g, ' ');

describe('NeighbourhoodPanel', () => {
  afterEach(cleanup);

  it('shows the neighbourhood in reading order, the price of a house first', () => {
    const panel = showNeighbourhood(pricesOf(HOUSE, APARTMENT));
    expect(
      within(panel).getByRole('heading', { name: 'Le Château' }),
    ).toBeTruthy();
    const parts = [
      'Le quartier',
      'Le Château',
      'Balma · IRIS 310440101',
      '3 960 € le m²',
      'Prix médian de 65 ventes de maisons. Les appartements se vendent 3 380 € le m².',
      'Loyer appartement (commune)13,5 € le m²charges comprises',
      'Bâtiments1 123',
      'sur 581 DPE',
      'Source : DVF (DGFiP), 2021-2025',
      'Ouvrir la fiche du quartier',
    ];
    const positions = parts.map((part) => text(panel).indexOf(part));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(
      within(panel)
        .getByRole('link', { name: 'Ouvrir la fiche du quartier' })
        .getAttribute('href'),
    ).toBe('/quartiers/310440101');
  });

  it('says « Données insuffisantes » without a house price', () => {
    const panel = showNeighbourhood(pricesOf(null, APARTMENT));
    expect(text(panel)).toContain(
      'Données insuffisantesMoins de 5 ventes de maisons sur la période. Les appartements se vendent 3 380 € le m².',
    );
  });

  it('says so without an apartment price', () => {
    const panel = showNeighbourhood(pricesOf(HOUSE, null));
    expect(text(panel)).toContain(
      'Prix médian de 65 ventes de maisons. Données insuffisantes pour les appartements.',
    );
  });

  it('keeps both sentences without any price', () => {
    const panel = showNeighbourhood(pricesOf(null, null));
    expect(text(panel)).toContain(
      'Moins de 5 ventes de maisons sur la période. Données insuffisantes pour les appartements.',
    );
  });

  it.each([
    [{ status: 'loading' as const }, '…'],
    [{ status: 'error' as const }, 'Indisponible pour le moment'],
  ])(
    'shows %o prices as « %s », with the source without years',
    (prices, headline) => {
      const panel = showNeighbourhood(prices, prices);
      expect(text(panel)).toContain(
        `${headline}Loyer appartement (commune)${headline}`,
      );
      expect(text(panel)).not.toContain('ventes de maisons');
      expect(text(panel)).toContain('Source : DVF (DGFiP)Ouvrir');
    },
  );

  it('gives the source without years when no period is known', () => {
    const panel = showNeighbourhood(pricesOf(null, null, null));
    expect(text(panel)).toContain('Source : DVF (DGFiP)Ouvrir');
  });

  it('says « Aucune estimation » without an apartment rent', () => {
    const panel = showNeighbourhood(pricesOf(HOUSE, APARTMENT), {
      status: 'ready',
      data: {
        ...(rents.status === 'ready' ? rents.data : never()),
        propertyTypes: [],
      },
    });
    expect(text(panel)).toContain(
      'Loyer appartement (commune)Aucune estimation',
    );
  });
});

function never(): never {
  throw new Error('rents are ready');
}
