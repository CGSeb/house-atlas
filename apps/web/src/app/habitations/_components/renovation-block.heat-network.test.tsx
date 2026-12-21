import type {
  BuildingHeatNetwork,
  DwellingBuildingDetails,
  RenewablePotential,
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

const network = (
  distance: BuildingHeatNetwork['distance'],
  planned: boolean | null = false,
  priorityArea = false,
): BuildingHeatNetwork => ({ distance, planned, priorityArea });

const details = (
  heatNetwork: BuildingHeatNetwork | null,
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
  heatNetwork,
});

function show(heatNetwork: BuildingHeatNetwork | null): HTMLElement {
  render(
    <RenovationBlock
      rnbId="29SEZFRXTAXT"
      details={details(heatNetwork)}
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

const ESTIMATE_NOTE =
  'Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici.';
const PRIORITY_NOTE =
  'Dans ce périmètre, se raccorder peut être obligatoire au remplacement d’un chauffage collectif : vérifiez en mairie avant de commencer.';
const PRIORITY_SENTENCE =
  'Le bâtiment est dans la zone de développement prioritaire du réseau.';

function chooseNetwork(): void {
  fireEvent.click(screen.getByRole('button', { name: /^Réseau de chaleur/ }));
}

describe('RenovationBlock heat network legend', () => {
  afterEach(cleanup);

  it('says no network was spotted near the building', () => {
    show(null);
    expect(
      screen.getByRole('button', { name: /^Réseau de chaleur/ }).textContent,
    ).toBe('Réseau de chaleur Aucun repéré près d’ici');
    chooseNetwork();
    expect(band().textContent).toContain(
      'Réseau de chaleur Aucun repéré près d’ici',
    );
    expect(band().textContent).toContain(
      'Les maisons sont rarement étudiées. ' + ESTIMATE_NOTE,
    );
  });

  it('says a connected building is already connected', () => {
    show(network('connected'));
    chooseNetwork();
    expect(band().textContent).toContain('Réseau de chaleur Déjà raccordé');
    expect(band().textContent).toContain(
      'Le bâtiment est raccordé à un réseau de chaleur.',
    );
    expect(band().textContent).not.toContain(PRIORITY_SENTENCE);
  });

  it('adds the priority sentence for a connected building in a priority area', () => {
    show(network('connected', null, true));
    chooseNetwork();
    expect(band().textContent).toContain(
      'Le bâtiment est raccordé à un réseau de chaleur. ' + PRIORITY_SENTENCE,
    );
  });

  it('gives the distance and the state of an existing network', () => {
    show(network('under100m'));
    chooseNetwork();
    expect(band().textContent).toContain('Réseau de chaleur À moins de 100 m');
    expect(band().textContent).toContain('Réseau existant. ' + ESTIMATE_NOTE);
  });

  it('gives the distance and the state of a planned network', () => {
    show(network('from200To400m', true));
    chooseNetwork();
    expect(band().textContent).toContain('Réseau de chaleur De 200 à 400 m');
    expect(band().textContent).toContain(
      'Réseau en construction ou en projet. ' + ESTIMATE_NOTE,
    );
  });

  it('says nothing of the state when it is unknown', () => {
    show(network('from100To200m', null));
    chooseNetwork();
    expect(band().textContent).toContain('Réseau de chaleur De 100 à 200 m');
    expect(band().textContent).toContain(ESTIMATE_NOTE);
    expect(band().textContent).not.toContain('Réseau existant.');
    expect(band().textContent).not.toContain('Réseau en construction');
  });

  it('gives the priority note of a nearby network in a priority area', () => {
    show(network('over400m', false, true));
    chooseNetwork();
    expect(band().textContent).toContain('Réseau de chaleur À plus de 400 m');
    expect(band().textContent).toContain(
      'Réseau existant. ' +
        PRIORITY_SENTENCE +
        ' ' +
        PRIORITY_NOTE +
        ' ' +
        ESTIMATE_NOTE,
    );
  });

  it('draws the pipe dashed without a network and solid once one is spotted', () => {
    const block = show(null);
    expect(
      block
        .querySelector('[data-part="pipe"]')
        ?.hasAttribute('stroke-dasharray'),
    ).toBe(true);
    cleanup();

    const spotted = show(network('connected'));
    expect(
      spotted
        .querySelector('[data-part="pipe"]')
        ?.hasAttribute('stroke-dasharray'),
    ).toBe(false);
  });
});
