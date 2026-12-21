import type {
  BuildingHeritage,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';
import { RenovationBlock } from './renovation-block';

stubWindowWidth();

const source: BlockSource = {
  title: 'Source',
  name: 'BDNB (CSTB)',
  date: undefined,
  details: ['Détail de la BDNB'],
};

const details = (
  heritage: BuildingHeritage | null,
): DwellingBuildingDetails => ({
  groupBuildingCount: 1,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: [],
  roofMaterials: [],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential: null,
  electricity: null,
  heritage,
  socialHousing: null,
  heatNetwork: null,
});

function show(heritage: BuildingHeritage | null): HTMLElement {
  render(
    <RenovationBlock
      rnbId="29SEZFRXTAXT"
      details={details(heritage)}
      building="house"
      source={source}
    />,
  );
  return screen.getByRole('region', { name: 'Rénovation' });
}

const band = (): HTMLElement => {
  const element = document.querySelector(
    'div.bg-foreground.text-surface-raised',
  );
  if (element === null) throw new Error('No band');
  return element as HTMLElement;
};

const MONUMENT_NOTE =
  'Les travaux sur un monument historique demandent en général l’accord de l’État, hors entretien courant : contactez la direction régionale des affaires culturelles (DRAC) avant de commencer.';
const SURROUNDINGS_NOTE =
  'Aux abords d’un monument, les travaux peuvent demander une autorisation, avec l’accord de l’architecte des Bâtiments de France : vérifiez en mairie avant de commencer.';
const PLAN_NOTE =
  'Ce périmètre du PLU peut être propre à la commune ou reprendre un site patrimonial remarquable : les règles à respecter se vérifient en mairie.';
const PLAN_SENTENCE = 'Le bâtiment est dans un périmètre patrimonial du PLU.';
const NO_PROTECTION =
  'Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.';

function chooseHeritage(): void {
  fireEvent.click(screen.getByRole('button', { name: /^Patrimoine/ }));
}

describe('RenovationBlock heritage legend', () => {
  afterEach(cleanup);

  it('says no protection was spotted and draws the panel dashed', () => {
    show(null);
    expect(
      screen.getByRole('button', { name: /^Patrimoine/ }).textContent,
    ).toBe('Patrimoine Aucune protection repérée');
    chooseHeritage();
    expect(band().textContent).toContain(
      'Patrimoine Aucune protection repérée',
    );
    expect(band().textContent).toContain(NO_PROTECTION);
    cleanup();

    expect(
      show(null)
        .querySelector('[data-part="sign"]')
        ?.hasAttribute('stroke-dasharray'),
    ).toBe(true);
    cleanup();
  });

  it('names a monument historique and explains the works', () => {
    show({
      monumentStatus: 'monument',
      monument: { name: 'château de Thégra', distance: null },
      planHeritage: false,
    });
    chooseHeritage();
    expect(band().textContent).toContain('Patrimoine Monument historique');
    expect(band().textContent).toContain('Château de Thégra. ' + MONUMENT_NOTE);
  });

  it('gives the name and the distance in the surroundings', () => {
    show({
      monumentStatus: 'surroundings',
      monument: { name: 'eglise saint-roch', distance: 90 },
      planHeritage: false,
    });
    chooseHeritage();
    expect(band().textContent).toContain('Patrimoine Aux abords d’un monument');
    expect(band().textContent).toContain(
      'Eglise saint-roch, à 90 m. ' + SURROUNDINGS_NOTE,
    );
  });

  it('spots the building by the PLU alone', () => {
    show({ monumentStatus: null, monument: null, planHeritage: true });
    chooseHeritage();
    expect(band().textContent).toContain('Patrimoine Repéré par le PLU');
    expect(band().textContent).toContain(`${PLAN_SENTENCE} ${PLAN_NOTE}`);
  });

  it('draws the panel solid once a protection is spotted', () => {
    const block = show({
      monumentStatus: 'monument',
      monument: { name: 'château de Thégra', distance: null },
      planHeritage: false,
    });
    expect(
      block
        .querySelector('[data-part="sign"]')
        ?.hasAttribute('stroke-dasharray'),
    ).toBe(false);
  });
});
