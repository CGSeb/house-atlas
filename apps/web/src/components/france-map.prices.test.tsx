import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const centreAncien = {
  code: '310440103',
  name: 'Centre Ancien',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: { diagnoses: 1, counts: [{ label: 'C', count: 1 }] },
  constructionPeriods: {
    diagnoses: 1,
    counts: [{ from: 1949, to: 1974, count: 1 }],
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

describe('FranceMap neighbourhood prices', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('shows the prices first, before the energy diagnoses', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(prices),
    );
    render(<FranceMap />);
    clickCentreAncien();

    const block = await screen.findByRole('region', { name: 'Prix' });
    const text = block.textContent;
    expect(text).toContain(
      'Prix médian : la moitié des ventes s’est faite au-dessus, l’autre en dessous.',
    );
    expect(text?.replace(/\s/g, ' ')).toContain('3 610 €/m², sur 90 ventes');
    expect(text).toContain(
      'Données insuffisantes : moins de 5 ventes sur la période.',
    );
    expect(text).toContain(
      'Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de 2021 à 2025.',
    );
    const labels = sheet().getByRole('table', { name: /Étiquettes DPE/ });
    expect(
      block.compareDocumentPosition(labels) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('details the years of a type, oldest first, a hidden year included', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(prices),
    );
    render(<FranceMap />);
    clickCentreAncien();

    const table = await screen.findByRole('table', {
      name: 'Prix des maisons par année',
    });
    const rows = within(table)
      .getAllByRole('row')
      .map((row) => row.textContent.replace(/\s/g, ' '));
    expect(rows).toEqual([
      'AnnéePrix médian au m²Ventes',
      '2021Données insuffisantes',
      '20223 580 €/m²19',
      '20233 600 €/m²20',
      '2024Données insuffisantes',
      '20253 700 €/m²24',
    ]);
    expect(
      screen.queryByRole('table', { name: 'Prix des appartements par année' }),
    ).toBeNull();
  });

  it('shows the rest of the sheet when the prices fail', async () => {
    stubApi(() => Response.json(centreAncien), failing);
    render(<FranceMap />);
    clickCentreAncien();

    expect(
      await screen.findByText(
        'Les prix de ce quartier sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(sheet().getByText('953 bâtiments')).toBeDefined();
  });

  it('says that an unknown neighbourhood is not found, without prices', async () => {
    stubApi(
      () => new Response(null, { status: 404 }),
      () => new Response(null, { status: 404 }),
    );
    render(<FranceMap />);
    clickCentreAncien();

    expect(await screen.findByText('Quartier introuvable')).toBeDefined();
    expect(screen.queryByRole('region', { name: 'Prix' })).toBeNull();
  });
});
