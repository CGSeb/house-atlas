import { cleanup, render, screen, waitFor } from '@testing-library/react';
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
  energyLabels: { diagnoses: 0, counts: [] },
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
  propertyTypes: [],
};

const estimate = {
  rentPerSqm: 13.5358505647307,
  lowerPerSqm: 11.7483799475194,
  upperPerSqm: 15.5952779301632,
  scale: 'commune',
  reliability: 'reliable',
};

const rents = (
  apartment: object | null,
  house: object | null = { ...estimate, rentPerSqm: 14 },
) => ({
  code: '310440103',
  communeCode: '31044',
  propertyTypes: [
    { propertyType: 'apartment', estimate: apartment },
    { propertyType: 'house', estimate: house },
  ],
  retrievedOn: '2026-11-20',
});

const failing = (): Response => new Response(null, { status: 502 });

function stubApi(neighbourhood: () => Response, rentsAnswer: () => Response) {
  const answer = (url: string): Response => {
    if (url.endsWith('/rents')) return rentsAnswer();
    if (url.endsWith('/prices')) return Response.json(prices);
    return neighbourhood();
  };
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockImplementation((url) =>
        Promise.resolve(answer(typeof url === 'string' ? url : '')),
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

const RENTS = 'Loyers de la commune : Balma';

const rentFigure = (): string | undefined =>
  screen
    .queryByText('Loyer appartement (commune)')
    ?.nextElementSibling?.textContent?.replace(/\s/g, ' ');

describe('FranceMap neighbourhood rents', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('keeps the other figures when the rents fail', async () => {
    stubApi(() => Response.json(centreAncien), failing);
    render(<FranceMap />);
    clickCentreAncien();

    await waitFor(() => {
      expect(rentFigure()).toBe('Indisponible pour le moment');
    });
    expect(screen.getByText('953')).toBeDefined();
  });

  it('shows the rent of an apartment as a figure of the panel', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(rents(estimate)),
    );
    render(<FranceMap />);
    clickCentreAncien();

    await waitFor(() => {
      expect(rentFigure()).toBe('13,5 € le m²charges comprises');
    });
    expect(screen.queryByRole('region', { name: RENTS })).toBeNull();
  });

  it('says that the commune has no rent estimate for an apartment', async () => {
    stubApi(
      () => Response.json(centreAncien),
      () => Response.json(rents(null)),
    );
    render(<FranceMap />);
    clickCentreAncien();

    await waitFor(() => {
      expect(rentFigure()).toBe('Aucune estimation');
    });
  });

  it('says that an unknown neighbourhood is not found, without rents', async () => {
    stubApi(
      () => new Response(null, { status: 404 }),
      () => new Response(null, { status: 404 }),
    );
    render(<FranceMap />);
    clickCentreAncien();

    expect(await screen.findByText('Quartier introuvable')).toBeDefined();
    expect(rentFigure()).toBeUndefined();
  });
});
