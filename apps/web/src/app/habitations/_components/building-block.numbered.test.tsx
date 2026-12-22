import type {
  DwellingBuildingDetails,
  DwellingPermit,
} from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { quietRisks } from '../../../../test/collective-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';
import { BuildingBlock } from './building-block';
import { DwellingSheet } from './dwelling-sheet';

const resize = stubWindowWidth();

const source: BlockSource = {
  title: 'Source',
  name: 'BDNB (CSTB)',
  date: undefined,
  details: ['Détail de la BDNB'],
};

const details = (
  overrides: Partial<DwellingBuildingDetails> = {},
): DwellingBuildingDetails => ({
  groupBuildingCount: 1,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: ['brick'],
  roofMaterials: ['tile'],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
  ...overrides,
});

function show({
  building = details(),
  rnbId = '29SEZFRXTAXT',
  permits = [] as DwellingPermit[],
  parcelCount = 1,
}: {
  building?: DwellingBuildingDetails | null;
  rnbId?: string | null;
  permits?: DwellingPermit[];
  parcelCount?: number;
} = {}) {
  const { rerender } = render(
    <BuildingBlock
      rnbId={rnbId}
      details={building}
      permits={permits}
      parcelCount={parcelCount}
      source={source}
    />,
  );
  return {
    block: screen.getByRole('region', { name: 'Bâtiment' }),
    rerender,
  };
}

const legends = (block: HTMLElement): string[] =>
  within(block)
    .queryAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null)
    .map(({ textContent }) => textContent ?? '');

describe('BuildingBlock numbered legends', () => {
  afterEach(cleanup);

  it('orders the six markers 1 to 6 on the drawing and in the list', () => {
    const { block } = show();

    expect(legends(block)).toEqual([
      '1 Toit Tuiles',
      '2 Murs Briques',
      '3 Niveaux 2 niveaux',
      '4 Hauteur Environ 5 m',
      '5 Logements 1 logement',
      '6 Autorisations d’urbanisme Aucune repérée depuis 2013',
    ]);
    for (const number of ['1', '2', '3', '4', '5', '6']) {
      const pastille = within(block).getByText(number, { selector: 'button' });
      expect(pastille.tabIndex).toBe(-1);
      expect(pastille.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    expect(within(block).queryAllByRole('status')).toHaveLength(1);
  });

  it('shows a long value in full, marked to wrap instead of truncate', () => {
    const LONG =
      'Aggloméré (parpaings), béton, bois, briques, meulière, pierre et autre matériau';
    const { block } = show({
      building: details({
        wallMaterials: [
          'agglomerate',
          'concrete',
          'wood',
          'brick',
          'millstone',
          'stone',
          'other',
        ],
      }),
    });

    expect(legends(block)[1]).toBe(`2 Murs ${LONG}`);
    const value = within(block).getByText(LONG, { selector: 'span' });
    expect(value.className).toContain('wrap-break-word');
    expect(value.className).toContain('max-w-[50%]');
    expect(value.className).not.toContain('truncate');
    expect(value.className).not.toContain('whitespace-nowrap');
  });
  it('hides the drawing from screen readers, keeping the rows as commands', () => {
    const { block } = show();

    expect(
      block.querySelector('[data-drawing="building-facade"]'),
    ).not.toBeNull();
    expect(
      within(block)
        .getByRole('button', { name: /^1 Toit/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('chooses the row of a pastille with the mouse', () => {
    const { block } = show();

    fireEvent.click(within(block).getByText('4', { selector: 'button' }));

    expect(
      within(block)
        .getByRole('button', { name: /^4 Hauteur/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block)
        .getByRole('button', { name: /^1 Toit/ })
        .getAttribute('aria-pressed'),
    ).toBe('false');
    expect(screen.getByRole('status').textContent).toBe(
      'Hauteur : Environ 5 m',
    );
  });

  it('chooses a row from the keyboard, keeping the focus on it', () => {
    const { block } = show();

    const row = within(block).getByRole('button', { name: /^6 Autorisations/ });
    row.focus();
    fireEvent.click(document.activeElement ?? document.body);

    expect(document.activeElement).toBe(row);
    expect(row.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Autorisations d’urbanisme : Aucune repérée depuis 2013',
    );
  });

  it('shows one explanation at a time, in the chosen row', () => {
    const { block } = show();
    const ROOF = 'Le matériau du toit, selon les fichiers fonciers.';
    const WALL = 'Le matériau des murs, selon les fichiers fonciers.';

    fireEvent.click(within(block).getByRole('button', { name: /^1 Toit/ }));
    expect(within(block).getByText(ROOF)).toBeDefined();
    fireEvent.click(within(block).getByRole('button', { name: /^2 Murs/ }));
    expect(within(block).queryByText(ROOF)).toBeNull();
    expect(within(block).getByText(WALL)).toBeDefined();
  });

  it('keeps the choice when the same pastille is pressed twice', () => {
    const { block } = show();

    const pastille = within(block).getByText('4', { selector: 'button' });
    fireEvent.click(pastille);
    fireEvent.click(pastille);

    expect(
      within(block)
        .getByRole('button', { name: /^4 Hauteur/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Hauteur : Environ 5 m',
    );
  });

  it('keeps the choice across the 960 px line', () => {
    resize(true);
    const { block } = show();
    fireEvent.click(within(block).getByRole('button', { name: /^4 Hauteur/ }));

    resize(false);
    expect(
      within(block)
        .getByRole('button', { name: /^4 Hauteur/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');

    resize(true);
    expect(
      within(block)
        .getByRole('button', { name: /^4 Hauteur/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('replaces the drawing and the list when no building is attached', () => {
    const { block } = show({ rnbId: null, building: null });

    expect(screen.getByText('Aucun bâtiment rattaché')).toBeDefined();
    expect(legends(block)).toEqual([]);
    expect(
      within(block).getByRole('heading', { name: 'Autorisations d’urbanisme' }),
    ).toBeDefined();
  });

  it('keeps the identifier and the permits when the BDNB has no data', () => {
    const { block } = show({ building: null });

    expect(screen.getByText('29SEZFRXTAXT')).toBeDefined();
    expect(legends(block)).toEqual([]);
    expect(
      screen.getByText('Aucune donnée de la BDNB pour ce bâtiment'),
    ).toBeDefined();
    expect(
      within(block).getByRole('heading', { name: 'Autorisations d’urbanisme' }),
    ).toBeDefined();
  });
});

describe('BuildingBlock choice across the sheet tabs', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('keeps the chosen legend when the person changes tab and comes back', () => {
    stubSheetApi({ risks: quietRisks });
    render(<DwellingSheet dwelling={florealDwelling} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Bâtiment' }));
    fireEvent.click(screen.getByRole('button', { name: /^4 Hauteur/ }));

    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));
    expect(screen.queryByRole('button', { name: /^4 Hauteur/ })).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'Bâtiment' }));
    expect(
      screen
        .getByRole('button', { name: /^4 Hauteur/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });
});
