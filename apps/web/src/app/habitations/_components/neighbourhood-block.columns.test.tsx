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
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import {
  pechbusque,
  pechbusquePrices,
  pechbusqueRents,
} from '../../../../test/neighbourhood-fixtures';
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const resize = stubWindowWidth();

const BLOCK = 'Quartier : Le Château';

const block = (name = BLOCK): HTMLElement =>
  screen.getByRole('region', { name });

function renderInQuartier(dwelling = florealDwelling, name = BLOCK): void {
  render(<DwellingSheet dwelling={dwelling} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
  block(name);
}

const failing = (): Response => new Response(null, { status: 502 });

const legendRow = (name: string, container: HTMLElement): string =>
  (
    within(container).getByRole('button', { name: new RegExp(name) })
      .textContent ?? ''
  ).replace(/\s+/g, ' ');

const row = (label: string, container: HTMLElement): string => {
  const parent = within(container).getByText(label).parentElement;
  return parent === null
    ? ''
    : [...parent.children].map((child) => child.textContent ?? '').join(' ');
};

describe('DwellingSheet neighbourhood columns', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('orders the block under 960 px: terrain, prices, houses, columns, source', async () => {
    resize(false);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(legendRow('Prix d’une maison', block())).toContain('3 960');
    });
    const terrain = block().querySelector('svg');
    if (terrain === null) throw new Error('no terrain');
    const prices = within(block()).getByRole('button', {
      name: /Prix d’une maison/,
    });
    const houses = within(block()).getByText(
      '581 diagnostics dans le quartier',
    );
    const columns = within(block()).getByText('Louer dans la commune');
    const source = within(block()).getByText(/Sources : DVF/);
    expect(
      prices.compareDocumentPosition(terrain) &
        Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
    expect(
      prices.compareDocumentPosition(houses) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      houses.compareDocumentPosition(columns) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      columns.compareDocumentPosition(source) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('places the drawing and the labels of the wide split on the common frame', () => {
    stubSheetApi();
    renderInQuartier();

    const split = block().querySelector('.grid-cols-2');
    expect(split?.className).toContain('max-w-[1232px]');
  });

  it('says which rent has no estimate in the commune', async () => {
    const rents = pechbusqueRents;
    stubSheetApi({
      rents: {
        ...rents,
        propertyTypes: rents.propertyTypes.map((type) =>
          type.propertyType === 'apartment'
            ? { ...type, estimate: null }
            : type,
        ),
      },
    });
    renderInQuartier();

    await waitFor(() => {
      expect(row('Loyer estimé, appartement', block())).toBe(
        'Loyer estimé, appartement Aucune estimation',
      );
    });
    expect(row('Loyer estimé, maison', block())).toBe(
      'Loyer estimé, maison 12,4 € le m² charges comprises',
    );
  });

  it('keeps the rents column when its figures cannot be read', async () => {
    stubSheetApi({ rents: failing() });
    renderInQuartier();

    await waitFor(() => {
      expect(row('Loyer estimé, appartement', block())).toBe(
        'Loyer estimé, appartement Indisponible pour le moment',
      );
    });
    expect(row('Loyer estimé, maison', block())).toBe(
      'Loyer estimé, maison Indisponible pour le moment',
    );
  });

  it('shows no individual sale: no date and no amount but the ones per square metre', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(legendRow('Prix d’une maison', block())).toContain('3 960');
    });
    const content = block().cloneNode(true);
    if (!(content instanceof HTMLElement)) throw new Error('no block');
    content.querySelector('details')?.remove();
    const text = content.textContent.replace(/\s+/g, ' ');
    expect(text).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/);
    expect(text).not.toMatch(/€(?! le m²)/);
    const amounts = new Set(
      [...text.matchAll(/([\d ,]+) € le m²/g)].map(([, value]) =>
        (value ?? '').trim(),
      ),
    );
    expect([...amounts]).toEqual(['3 960', '3 380', '13,5', '14,9']);
  });

  it('says the commune words and links to the commune page for a commune that is not cut up', async () => {
    stubSheetApi({
      neighbourhood: pechbusque,
      prices: pechbusquePrices,
      rents: pechbusqueRents,
    });
    renderInQuartier(withoutDiagnosis, 'Quartier : Pechbusque');

    await waitFor(() => {
      expect(
        legendRow('Prix d’une maison', block('Quartier : Pechbusque')),
      ).toContain('3 490 € le m²');
    });
    expect(
      within(block('Quartier : Pechbusque')).getByText(
        'Prix médian de 21 ventes de maisons de la commune, de 2021 à 2025.',
      ),
    ).toBeDefined();
    fireEvent.click(
      within(block('Quartier : Pechbusque')).getByRole('button', {
        name: /Prix d’un appartement/,
      }),
    );
    expect(
      within(block('Quartier : Pechbusque')).getByText(
        'Moins de 5 ventes d’appartements de la commune sur la période.',
      ),
    ).toBeDefined();
    expect(
      within(block('Quartier : Pechbusque')).getByText(
        '86 diagnostics dans la commune',
      ),
    ).toBeDefined();
    expect(
      within(block('Quartier : Pechbusque')).getByRole('link', {
        name: 'Voir la fiche de la commune',
      }),
    ).toHaveProperty('href', 'http://localhost:3000/communes/31411');
  });
});
