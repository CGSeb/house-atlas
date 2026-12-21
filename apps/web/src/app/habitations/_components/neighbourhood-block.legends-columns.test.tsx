import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { stubWidth } from '../../../../test/risks-fixtures';
import { DwellingSheet } from './dwelling-sheet';
describe('Quartier drawing columns', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  const SLIVER = 'M 0 0 L 4000 0 4000 10 0 10 Z';
  const STEEP = 'M 0 0 L 1000 1000 1020 1000 20 0 Z';
  const BLOCK = 'Quartier : Le Château';
  const block = (name = BLOCK): HTMLElement =>
    screen.getByRole('region', { name });
  function renderInQuartier(dwelling = florealDwelling, name = BLOCK): void {
    render(<DwellingSheet dwelling={dwelling} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
    block(name);
  }
  const failing = (): Response => new Response(null, { status: 502 });

  const rows = (container: HTMLElement): HTMLElement[] =>
    within(container)
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-pressed') !== null);

  const pastille = (container: HTMLElement, number: string): HTMLElement =>
    within(container).getByText(number, { selector: 'button' });

  it.each([
    [360, SLIVER],
    [960, SLIVER],
    [360, STEEP],
    [960, STEEP],
  ])(
    'keeps both pastilles and the choice for a contour that draws no house at %i px',
    async (width, outline) => {
      stubWidth(width);
      stubSheetApi({ outline });
      renderInQuartier();

      await waitFor(() => {
        expect(rows(block()).length).toBe(2);
      });
      expect(pastille(block(), '1')).toBeDefined();
      expect(pastille(block(), '2')).toBeDefined();
      fireEvent.click(pastille(block(), '2'));

      expect(
        within(block())
          .getByRole('button', { name: /^2 Prix d’un appartement/ })
          .getAttribute('aria-pressed'),
      ).toBe('true');
    },
  );

  it('keeps the DPE drawing in the right column and its message in the same place', async () => {
    stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(
        within(block()).getByText('581 diagnostics dans le quartier'),
      ).toBeDefined();
    });
    const grid = block().querySelector('.grid');
    expect(grid?.children).toHaveLength(2);
    const [left, right] = Array.from(grid?.children ?? []);
    expect(left?.querySelector('[data-drawing=terrain]')).not.toBeNull();
    expect(within(left as HTMLElement).getAllByRole('button').length).toBe(2);
    expect(right?.textContent).toContain('581 diagnostics dans le quartier');
    expect(left?.textContent).not.toContain('581 diagnostics');
  });

  it('keeps the failure message of the drawing in the right column', async () => {
    stubWidth(1280);
    stubSheetApi({ neighbourhood: failing() });
    renderInQuartier();

    await waitFor(() => {
      expect(
        within(block()).getByText(
          'Les étiquettes énergie de ce quartier sont indisponibles pour le moment.',
        ),
      ).toBeDefined();
    });
    const [left, right] = Array.from(
      block().querySelector('.grid')?.children ?? [],
    );
    expect(right?.textContent).toContain(
      'Les étiquettes énergie de ce quartier sont indisponibles pour le moment.',
    );
    expect(left?.querySelector('[data-drawing=terrain]')).not.toBeNull();
  });

  it('speaks of the commune when the address has no known neighbourhood', async () => {
    stubWidth(1280);
    stubSheetApi({
      prices: {
        code: '314110000',
        period: { from: 2021, to: 2025 },
        propertyTypes: [
          { propertyType: 'house', price: null, years: [] },
          { propertyType: 'apartment', price: null, years: [] },
        ],
      },
    });
    renderInQuartier(
      {
        ...florealDwelling,
        iris: {
          code: '314110000',
          name: 'Pechbusque',
          kind: 'wholeCommune',
          commune: 'Pechbusque',
        },
      },
      'Quartier : Pechbusque',
    );

    await waitFor(() => {
      expect(
        within(block('Quartier : Pechbusque')).getByText(
          'Moins de 5 ventes de maisons de la commune sur la période.',
        ),
      ).toBeDefined();
    });
    fireEvent.click(
      within(block('Quartier : Pechbusque')).getByRole('button', {
        name: /^2 Prix d’un appartement/,
      }),
    );
    expect(
      within(block('Quartier : Pechbusque')).getByText(
        'Moins de 5 ventes d’appartements de la commune sur la période.',
      ),
    ).toBeDefined();
    expect(
      within(block('Quartier : Pechbusque')).getByRole('link', {
        name: 'Voir la fiche de la commune',
      }),
    ).toBeDefined();
  });
});
