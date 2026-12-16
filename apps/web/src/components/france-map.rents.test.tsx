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
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: { diagnoses: 0, counts: [] },
  constructionPeriods: { diagnoses: 0, counts: [] },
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

async function openSheet(): Promise<void> {
  fireEvent.click(
    await screen.findByRole('button', { name: 'Ouvrir la fiche du quartier' }),
  );
}

const RENTS = 'Loyers de la commune : Balma';

const rentFigure = (): string | undefined =>
  screen.queryByText('Loyer appartement')?.parentElement?.textContent;

async function rentsBlock(answer: object): Promise<HTMLElement> {
  stubApi(
    () => Response.json(centreAncien),
    () => Response.json(answer),
  );
  render(<FranceMap />);
  clickCentreAncien();
  await openSheet();
  return screen.findByRole('region', { name: RENTS });
}

const items = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('listitem')
    .map((item) =>
      [...item.children].map((line) => line.textContent.trim()).join(' | '),
    );

describe('FranceMap neighbourhood rents', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('shows the rents of the commune right after the prices, rounded to the tenth, with their source', async () => {
    const block = await rentsBlock(rents(estimate));

    expect(block.textContent).toContain(
      'Loyer d’annonce estimé pour un logement non meublé mis en location au 3e trimestre 2025 : ce n’est pas le loyer moyen des locataires en place. Dans 95 % des cas, le loyer réel du logement type est dans la fourchette indiquée.',
    );
    expect(items(block)).toEqual([
      'Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²)',
      'Maison : 14,0 €/m² charges comprises (entre 11,7 et 15,6 €/m²)',
    ]);
    expect(block.textContent).toContain(
      'Source : Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement), données récupérées le 20/11/2026',
    );
    const pricesBlock = screen.getByRole('region', { name: 'Prix' });
    expect(pricesBlock.nextElementSibling).toBe(block);
  });

  it('says under each line that an estimate comes from nearby communes, then that it is fragile', async () => {
    const block = await rentsBlock(
      rents(
        { ...estimate, scale: 'nearbyCommunes', reliability: 'fewListings' },
        { ...estimate, reliability: 'poorFit' },
      ),
    );

    expect(items(block)).toEqual([
      'Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²) | Estimé avec des communes voisines comparables, faute d’annonces suffisantes dans la commune. | Estimation peu fiable : peu d’annonces dans cette commune.',
      'Maison : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²) | Estimation peu fiable : le modèle explique mal les loyers observés.',
    ]);
  });

  it('says which type has no estimate', async () => {
    const block = await rentsBlock(rents(null));

    expect(items(block)[0]).toBe('Appartement : aucune estimation');
  });

  it('says when the commune has no estimate at all', async () => {
    const block = await rentsBlock(rents(null, null));

    expect(
      within(block).getByText('Aucune estimation de loyer pour cette commune.'),
    ).toBeDefined();
    expect(within(block).queryByRole('list')).toBeNull();
  });

  it('shows the rest of the sheet when the rents fail', async () => {
    stubApi(() => Response.json(centreAncien), failing);
    render(<FranceMap />);
    clickCentreAncien();
    await openSheet();

    expect(
      await screen.findByText(
        'Les loyers de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(rentFigure()).toBe('Loyer appartement–Indisponible pour le moment');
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
      expect(rentFigure()).toBe(
        'Loyer appartement13,5€/m²charges comprises, commune',
      );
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
      expect(rentFigure()).toBe('Loyer appartement–Aucune estimation');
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
    expect(screen.queryByRole('region', { name: RENTS })).toBeNull();
  });
});
