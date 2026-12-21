import type {
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { legendsFit } from '@/lib/drawing-legends';
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';
import { RenovationBlock } from './renovation-block';
import { renovationScene } from './renovation-drawing';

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

function show(
  buildingDetails: DwellingBuildingDetails | null,
  rnbId: string | null = '29SEZFRXTAXT',
  building: 'house' | 'building' = 'house',
): HTMLElement {
  render(
    <RenovationBlock
      rnbId={rnbId}
      details={buildingDetails}
      building={building}
      source={source}
    />,
  );
  return screen.getByRole('region', { name: 'Rénovation' });
}

const buttons = (): string[] =>
  screen
    .getAllByRole('button')
    .map(({ textContent }) => textContent ?? '')
    .filter((text) =>
      /Solaire|Géothermie|Réseau de chaleur|Patrimoine/.test(text),
    );

const band = (): HTMLElement => {
  const element = document.querySelector(
    'div.bg-foreground.text-surface-raised',
  );
  if (element === null) throw new Error('No band');
  return element as HTMLElement;
};

const titles = (): string[] =>
  screen
    .getAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent ?? '');

describe('RenovationBlock', () => {
  afterEach(cleanup);

  it('shows the five legends in order, the first chosen in the band', () => {
    show(details());

    expect(buttons()).toEqual([
      'Solaire thermique Favorable',
      'Géothermie sur sondes Favorable',
      'Géothermie sur nappe Favorable',
      'Réseau de chaleur Aucun repéré près d’ici',
      'Patrimoine Aucune protection repérée',
    ]);
    expect(buttons()[0]).toBeDefined();
    expect(screen.getAllByRole('button')[0]?.getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(band().textContent).toContain('Solaire thermique Favorable');
    expect(band().textContent).toContain(
      'Des capteurs sur le toit peuvent chauffer l’eau.',
    );
  });

  it('chooses a legend with the mouse and announces it', () => {
    show(details());
    fireEvent.click(screen.getByRole('button', { name: /^Patrimoine/ }));

    expect(
      screen
        .getByRole('button', { name: /^Patrimoine/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen
        .getByRole('button', { name: /^Solaire/ })
        .getAttribute('aria-pressed'),
    ).toBe('false');
    expect(band().textContent).toContain(
      'Patrimoine Aucune protection repérée',
    );
    expect(band().textContent).toContain(
      'Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.',
    );
    expect(screen.getByRole('status').textContent).toBe(
      'Patrimoine : Aucune protection repérée',
    );
  });

  it('lists the five legends on a phone, numbered, the first explained', () => {
    resize(false);
    show(details());

    const rows = screen
      .getAllByRole('button')
      .map(({ textContent }) => textContent ?? '')
      .filter((text) => /^\d /.test(text));
    expect(rows).toEqual([
      '1 Solaire thermique Favorable',
      '2 Géothermie sur sondes Favorable',
      '3 Géothermie sur nappe Favorable',
      '4 Réseau de chaleur Aucun repéré près d’ici',
      '5 Patrimoine Aucune protection repérée',
    ]);
    expect(
      screen.queryByText('Des capteurs sur le toit peuvent chauffer l’eau.'),
    ).toBeDefined();
  });

  it('gives the drawing disclaimer column and the opening one only with an indication', () => {
    show(details());
    expect(titles()).toEqual(['Avant de vous lancer', 'Le dessin']);
    expect(
      screen.getByText(
        'C’est une première indication, calculée pour chaque bâtiment à partir de données nationales. Elle ne remplace pas l’étude d’un professionnel.',
      ),
    ).toBeDefined();
    cleanup();

    show(details({ renewablePotential: null }));
    expect(titles()).toEqual(['Le dessin']);
    expect(screen.queryByText('Avant de vous lancer')).toBeNull();
    cleanup();

    show(details({ groupBuildingCount: 3 }));
    expect(titles()).toEqual([
      'Avant de vous lancer',
      'Le dessin',
      'Pour quel bâtiment ?',
    ]);
    expect(
      screen.getByText(
        'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
      ),
    ).toBeDefined();
    cleanup();

    show(details({ renewablePotential: null, groupBuildingCount: 3 }));
    expect(titles()).toEqual(['Le dessin', 'Pour quel bâtiment ?']);
  });

  it('explains the drawing in its own column', () => {
    show(details());
    expect(
      screen.getByText(
        'C’est une illustration : il ne montre pas les équipements du bâtiment. Les profondeurs ne sont pas à l’échelle.',
      ),
    ).toBeDefined();
  });

  it('shows the house or the building drawing it is given', () => {
    const house = show(details());
    expect(house.querySelector('[data-drawing="closed-house"]')).toBeTruthy();
    cleanup();

    const building = show(details(), '29SEZFRXTAXT', 'building');
    expect(
      building.querySelector('[data-drawing="closed-building"]'),
    ).toBeTruthy();
  });

  it('replaces the whole block by a single message without a building', () => {
    const noBuilding = show(details(), null);
    expect(noBuilding.textContent).toContain('Aucun bâtiment rattaché');
    expect(noBuilding.querySelector('[data-drawing="scenery"]')).toBeNull();
    expect(
      screen.queryAllByRole('button', {
        name: /Solaire|Géothermie|Réseau|Patrimoine/,
      }),
    ).toEqual([]);
    cleanup();

    const noBdnb = show(null);
    expect(noBdnb.textContent).toContain(
      'Aucune donnée de la BDNB pour ce bâtiment',
    );
    expect(noBdnb.querySelector('[data-drawing="scenery"]')).toBeNull();
    expect(
      screen.queryAllByRole('button', {
        name: /Solaire|Géothermie|Réseau|Patrimoine/,
      }),
    ).toEqual([]);
  });

  it('keeps the five legends from overlapping, with the longest texts', () => {
    const { items } = renovationScene({
      details: details({
        renewablePotential: null,
        heatNetwork: null,
        heritage: null,
      }),
      building: 'house',
    });
    for (const width of [960, 1280, 1600]) {
      expect(legendsFit(items, width)).toBe(true);
    }
  });
});
