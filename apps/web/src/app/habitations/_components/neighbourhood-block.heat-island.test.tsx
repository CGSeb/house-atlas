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
import { leChateau } from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const block = (): HTMLElement =>
  screen.getByRole('region', { name: 'Quartier : Le Château' });

const studied = (heatIsland: Neighbourhood['heatIsland']): Neighbourhood => ({
  ...leChateau,
  heatIsland,
});

const rowText = (label: string): string => {
  const parent = within(block()).getByText(label).parentElement;
  return parent === null
    ? ''
    : [...parent.children].map((child) => child.textContent ?? '').join(' ');
};

function renderInQuartier(): void {
  render(<DwellingSheet dwelling={florealDwelling} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
}

async function pricesLoaded(): Promise<void> {
  await waitFor(() => {
    expect(
      within(block()).getByRole('button', { name: /Prix d’une maison/ })
        .textContent,
    ).toMatch(/3\s960/);
  });
}

describe('DwellingSheet neighbourhood heat island', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    {
      level: 'low' as const,
      intensity: 6.4,
      text: 'Îlot de chaleur +6,4 °C Écart maximal estimé, moins marqué qu’ailleurs',
    },
    {
      level: 'medium' as const,
      intensity: 7,
      text: 'Îlot de chaleur +7,0 °C Écart maximal estimé, dans la moyenne',
    },
    {
      level: 'high' as const,
      intensity: 7.5,
      text: 'Îlot de chaleur +7,5 °C Écart maximal estimé, plus marqué qu’ailleurs',
    },
  ])(
    'adds the summer column for a $level heat island',
    async ({ level, intensity, text }) => {
      stubSheetApi({ neighbourhood: studied({ intensity, level }) });
      renderInQuartier();

      await waitFor(() => {
        expect(within(block()).getByText('L’été en ville')).toBeDefined();
      });
      expect(rowText('Îlot de chaleur')).toBe(text);
    },
  );

  it('shows no summer column when the neighbourhood was not studied', async () => {
    stubSheetApi({ neighbourhood: studied(null) });
    renderInQuartier();

    await pricesLoaded();
    expect(within(block()).queryByText('L’été en ville')).toBeNull();
  });

  it('shows no summer column while the neighbourhood loads', async () => {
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
    expect(within(block()).queryByText('L’été en ville')).toBeNull();
  });

  it.each([
    { name: 'cannot be read', status: 502 },
    { name: 'is not found', status: 404 },
  ])(
    'shows no summer column when the neighbourhood $name',
    async ({ status }) => {
      stubSheetApi({ neighbourhood: new Response(null, { status }) });
      renderInQuartier();

      await pricesLoaded();
      await waitFor(() => {
        expect(
          within(block()).queryByText('Chargement des étiquettes du quartier…'),
        ).toBeNull();
      });
      expect(within(block()).queryByText('L’été en ville')).toBeNull();
      expect(
        within(block()).getByText(
          'Les étiquettes énergie de ce quartier sont indisponibles pour le moment.',
        ),
      ).toBeDefined();
    },
  );

  it.each([studied(null), studied({ intensity: 8, level: 'high' })])(
    'names the BDNB in the source of the block',
    async (neighbourhood) => {
      stubSheetApi({ neighbourhood });
      renderInQuartier();

      await pricesLoaded();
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
