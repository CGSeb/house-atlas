import {
  cleanup,
  waitFor,
  render,
  screen,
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
  energyLabels: { diagnoses: 1, counts: [{ label: 'C', count: 1 }] },
  constructionPeriods: {
    diagnoses: 1,
    counts: [{ from: 1949, to: 1974, count: 1 }],
  },
  heatIsland: null,
};

const prices = {
  code: '310440103',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3610, sales: 90 },
      years: [
        { year: 2021, price: null },
        { year: 2022, price: { medianPricePerSqm: 3580, sales: 19 } },
        { year: 2023, price: { medianPricePerSqm: 3600, sales: 20 } },
        { year: 2024, price: null },
        { year: 2025, price: { medianPricePerSqm: 3700, sales: 24 } },
      ],
    },
    { propertyType: 'apartment', price: null, years: [] },
  ],
};

const failing = (): Response => new Response(null, { status: 502 });

function stubApi(
  neighbourhood: () => Response,
  neighbourhoodPrices: () => Response,
) {
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockImplementation((url) =>
        Promise.resolve(
          typeof url === 'string' && url.endsWith('/prices')
            ? neighbourhoodPrices()
            : neighbourhood(),
        ),
      ),
  );
}

function clickCentreAncien(): void {
  fake.features.push({
    properties: { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
  });
  emit('load');
  emit('click');
}

const sheet = () =>
  within(screen.getByRole('region', { name: 'Quartier sélectionné' }));

const figure = (label: string): string =>
  (sheet().getByText(label).parentElement?.textContent ?? '').replace(
    /\s/g,
    ' ',
  );

describe('FranceMap neighbourhood prices', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('shows the median prices of houses and apartments as figures of the panel', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(prices),
    );
    render(<FranceMap />);
    clickCentreAncien();

    await screen.findByRole('link', { name: 'Ouvrir la fiche du quartier' });
    expect(figure('Maisons, prix médian')).toBe(
      'Maisons, prix médian3 610€/m²sur 90 ventes',
    );
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian–Données insuffisantes',
    );
  });

  it('leads to the page of the neighbourhood for its prices by year', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(prices),
    );
    render(<FranceMap />);
    clickCentreAncien();

    expect(
      await sheet().findByRole('link', { name: 'Ouvrir la fiche du quartier' }),
    ).toHaveProperty('href', 'http://localhost:3000/quartiers/310440103');
    expect(screen.queryByRole('region', { name: 'Prix de vente' })).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('keeps the other figures when the prices fail', async () => {
    stubApi(() => Response.json(centreAncien), failing);
    render(<FranceMap />);
    clickCentreAncien();

    await waitFor(() => {
      expect(figure('Maisons, prix médian')).toBe(
        'Maisons, prix médian–Indisponible pour le moment',
      );
    });
    expect(figure('Bâtiments')).toBe('Bâtiments953selon le RNB');
  });

  it('says that an unknown neighbourhood is not found, without prices', async () => {
    stubApi(
      () => new Response(null, { status: 404 }),
      () => new Response(null, { status: 404 }),
    );
    render(<FranceMap />);
    clickCentreAncien();

    expect(await screen.findByText('Quartier introuvable')).toBeDefined();
    expect(screen.queryByText('Maisons, prix médian')).toBeNull();
    expect(
      screen.queryByRole('link', { name: 'Ouvrir la fiche du quartier' }),
    ).toBeNull();
  });
});
