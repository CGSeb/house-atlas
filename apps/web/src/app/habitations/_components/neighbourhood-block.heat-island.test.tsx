import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import type { Neighbourhood } from '@house-atlas/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import { leChateau } from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const block = () =>
  screen.getByRole('region', { name: 'Quartier : Le Château' });

const tiles = () =>
  [...block().querySelectorAll('.grid > div')].map(({ textContent }) =>
    textContent.replace(/\s/g, ' '),
  );

const studied = (heatIsland: Neighbourhood['heatIsland']): Neighbourhood => ({
  ...leChateau,
  heatIsland,
});

function renderInQuartier(): void {
  render(<DwellingSheet dwelling={florealDwelling} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
}

async function pricesLoaded(): Promise<void> {
  await waitFor(() => {
    expect(
      within(block()).getByText('Maisons, prix médian').parentElement
        ?.textContent,
    ).toMatch(/3\s960/);
  });
}

describe('DwellingSheet neighbourhood heat island', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    {
      level: 'low' as const,
      intensity: 6.4,
      text: 'Îlot de chaleur+6,4°CÉcart maximal estimé, moins marqué qu’ailleurs',
    },
    {
      level: 'medium' as const,
      intensity: 7,
      text: 'Îlot de chaleur+7,0°CÉcart maximal estimé, dans la moyenne',
    },
    {
      level: 'high' as const,
      intensity: 7.5,
      text: 'Îlot de chaleur+7,5°CÉcart maximal estimé, plus marqué qu’ailleurs',
    },
  ])(
    'adds a fifth tile after the two rents for a $level heat island',
    async ({ level, intensity, text }) => {
      stubSheetApi({ neighbourhood: studied({ intensity, level }) });
      renderInQuartier();

      await within(block()).findByText('Îlot de chaleur');
      expect(tiles().map((tile) => tile.split(/\d|–|…/)[0])).toEqual([
        'Maisons, prix médian',
        'Appartements, prix médian',
        'Loyer appartement (commune)',
        'Loyer maison (commune)',
        'Îlot de chaleur+',
      ]);
      expect(tiles().at(-1)).toBe(text);
    },
  );

  it('shows no tile when the neighbourhood was not studied', async () => {
    stubSheetApi({ neighbourhood: studied(null) });
    renderInQuartier();

    await within(block()).findByRole('figure');
    await pricesLoaded();
    expect(tiles()).toHaveLength(4);
    expect(within(block()).queryByText('Îlot de chaleur')).toBeNull();
  });

  it('shows no tile while the neighbourhood loads', async () => {
    stubSheetApi({ neighbourhood: studied({ intensity: 8, level: 'high' }) });
    const answered = globalThis.fetch;
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>((url, init) =>
        url === '/neighbourhoods/310440104'
          ? new Promise<Response>(() => undefined)
          : answered(url, init),
      ),
    );
    renderInQuartier();

    await pricesLoaded();
    expect(
      within(block()).getByText('Chargement des étiquettes du quartier…'),
    ).toBeDefined();
    expect(tiles()).toHaveLength(4);
  });

  it.each([
    { name: 'cannot be read', status: 502 },
    { name: 'is not found', status: 404 },
  ])('shows no tile when the neighbourhood $name', async ({ status }) => {
    stubSheetApi({ neighbourhood: new Response(null, { status }) });
    renderInQuartier();

    await pricesLoaded();
    await waitFor(() => {
      expect(
        within(block()).queryByText('Chargement des étiquettes du quartier…'),
      ).toBeNull();
    });
    expect(tiles()).toHaveLength(4);
    expect(within(block()).queryByText('Îlot de chaleur')).toBeNull();
  });

  it.each([studied(null), studied({ intensity: 8, level: 'high' })])(
    'names the BDNB in the source of the block',
    async (neighbourhood) => {
      stubSheetApi({ neighbourhood });
      renderInQuartier();

      await within(block()).findByRole('figure');
      const source = block().querySelector('details');
      expect(source?.querySelector('summary')?.textContent).toBe(
        'Sources : DVF (DGFiP), ANIL, DPE – ADEME, BDNB (CSTB) · 18/11/2026 · détail',
      );
      expect(
        [...(source?.querySelectorAll('p') ?? [])]
          .map(({ textContent }) => textContent)
          .at(-1),
      ).toBe(
        'BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024), données récupérées le 18/11/2026',
      );
    },
  );
});
