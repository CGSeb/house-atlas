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
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const centreAncien = {
  code: '310440103',
  name: 'Centre Ancien',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: { diagnoses: 1, counts: [{ label: 'C', count: 1 }] },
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

const sheetText = (): string =>
  (
    screen.getByRole('region', { name: 'Quartier sélectionné' }).textContent ??
    ''
  ).replace(/\s/g, ' ');

describe('FranceMap neighbourhood prices', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('shows the median price of a house in large, then its sales and the apartments', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(prices),
    );
    render(<FranceMap />);
    clickCentreAncien();

    await screen.findByRole('link', { name: 'Ouvrir la fiche du quartier' });
    expect(sheetText()).toContain(
      '3 610 € le m²Prix médian de 90 ventes de maisons. Données insuffisantes pour les appartements.',
    );
    expect(sheetText()).toContain('Source : DVF (DGFiP), 2021-2025');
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
      expect(sheetText()).toContain('Indisponible pour le momentLoyer');
    });
    expect(sheetText()).toContain('Bâtiments953');
    expect(sheetText()).toContain('Source : DVF (DGFiP)Ouvrir');
  });

  it('says that an unknown neighbourhood is not found, without prices', async () => {
    stubApi(
      () => new Response(null, { status: 404 }),
      () => new Response(null, { status: 404 }),
    );
    render(<FranceMap />);
    clickCentreAncien();

    expect(await screen.findByText('Quartier introuvable')).toBeDefined();
    expect(screen.queryByText(/ventes de maisons/)).toBeNull();
    expect(
      screen.queryByRole('link', { name: 'Ouvrir la fiche du quartier' }),
    ).toBeNull();
  });
});
