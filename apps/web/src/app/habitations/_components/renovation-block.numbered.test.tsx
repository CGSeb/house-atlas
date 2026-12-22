import type {
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';
import { RenovationBlock } from './renovation-block';

const resize = stubWindowWidth();

const source: BlockSource = {
  title: 'Source',
  name: 'BDNB (CSTB)',
  date: undefined,
  details: ['Détail de la BDNB'],
};

const favourable: RenewablePotential = {
  solarThermal: { verdict: 'favourable' },
  probeGeothermal: { verdict: 'favourable', minorGeothermal: 'eligible' },
  aquiferGeothermal: {
    verdict: 'favourable',
    minorGeothermal: 'eligible',
    potential: 'high',
    wellSpace: true,
  },
};

const details = (
  overrides: Partial<DwellingBuildingDetails> = {},
): DwellingBuildingDetails => ({
  groupBuildingCount: 1,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: [],
  roofMaterials: [],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential: favourable,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
  ...overrides,
});

async function show(buildingDetails = details()) {
  const { rerender } = render(
    <RenovationBlock
      rnbId="29SEZFRXTAXT"
      details={buildingDetails}
      building="house"
      source={source}
    />,
  );
  await screen.findByRole('heading', { name: 'Le dessin' });
  return {
    block: screen.getByRole('region', { name: 'Rénovation' }),
    rerender,
  };
}

const legends = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null)
    .map(({ textContent }) => textContent ?? '');

describe('RenovationBlock numbered legends', () => {
  afterEach(cleanup);

  it('orders the five markers 1 to 5 on the drawing and in the list', async () => {
    const { block } = await show();

    expect(legends(block)).toEqual([
      '1 Solaire thermique Favorable',
      '2 Géothermie sur sondes Favorable',
      '3 Géothermie sur nappe Favorable',
      '4 Réseau de chaleur Aucun repéré près d’ici',
      '5 Patrimoine Aucune protection repérée',
    ]);
    for (const number of ['1', '2', '3', '4', '5']) {
      const pastille = within(block).getByText(number, { selector: 'button' });
      expect(pastille.tabIndex).toBe(-1);
      expect(pastille.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    expect(within(block).queryAllByRole('status')).toHaveLength(1);
  });

  it('hides the drawing from screen readers, keeping the rows as commands', async () => {
    const { block } = await show();

    expect(block.querySelector('[data-drawing="closed-house"]')).not.toBeNull();
    expect(
      within(block)
        .getByRole('button', { name: /^1 Solaire/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('chooses the row of a pastille with the mouse', async () => {
    const { block } = await show();

    fireEvent.click(within(block).getByText('3', { selector: 'button' }));

    expect(
      within(block)
        .getByRole('button', { name: /^3 Géothermie sur nappe/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block)
        .getByRole('button', { name: /^1 Solaire/ })
        .getAttribute('aria-pressed'),
    ).toBe('false');
    expect(screen.getByRole('status').textContent).toBe(
      'Géothermie sur nappe : Favorable',
    );
  });

  it('chooses a row from the keyboard, keeping the focus on it', async () => {
    const { block } = await show();

    const row = within(block).getByRole('button', { name: /^4 Réseau/ });
    row.focus();
    fireEvent.click(document.activeElement ?? document.body);

    expect(document.activeElement).toBe(row);
    expect(row.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Réseau de chaleur : Aucun repéré près d’ici',
    );
  });

  it('shows one explanation at a time, in the chosen row', async () => {
    const { block } = await show();
    const NO_PROTECTION =
      'Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.';

    fireEvent.click(
      within(block).getByRole('button', { name: /^5 Patrimoine/ }),
    );
    expect(within(block).getByText(NO_PROTECTION)).toBeDefined();
    fireEvent.click(
      within(block).getByRole('button', { name: /^2 Géothermie sur sondes/ }),
    );
    expect(within(block).queryByText(NO_PROTECTION)).toBeNull();
    expect(
      within(block).getByText(
        'Un liquide descend dans le sol et en remonte la chaleur. Il faut une déclaration simple.',
      ),
    ).toBeDefined();
  });

  it('keeps the choice when the same pastille is pressed twice', async () => {
    const { block } = await show();

    const pastille = within(block).getByText('3', { selector: 'button' });
    fireEvent.click(pastille);
    fireEvent.click(pastille);

    expect(
      within(block)
        .getByRole('button', { name: /^3 Géothermie sur nappe/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Géothermie sur nappe : Favorable',
    );
  });

  it('keeps the choice across the 960 px line', async () => {
    resize(true);
    const { block } = await show();
    fireEvent.click(within(block).getByRole('button', { name: /^4 Réseau/ }));

    resize(false);
    expect(
      within(block)
        .getByRole('button', { name: /^4 Réseau/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');

    resize(true);
    expect(
      within(block)
        .getByRole('button', { name: /^4 Réseau/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });
});
