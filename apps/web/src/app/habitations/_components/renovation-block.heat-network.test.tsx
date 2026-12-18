import type {
  BuildingHeatNetwork,
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RenovationBlock } from './renovation-block';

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

const ATTACHED =
  'Ces informations portent sur un ensemble de 3 bâtiments accolés.';
const PRIORITY_NOTE =
  'Dans ce périmètre, se raccorder peut être obligatoire au remplacement d’un chauffage collectif : vérifiez en mairie avant de commencer.';
const ESTIMATE_NOTE =
  'Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici.';
const MISSING_HEAT_NETWORK =
  'Aucun réseau de chaleur repéré près de ce bâtiment. Les maisons sont rarement étudiées.';
const PRIORITY_CARD =
  'card: Périmètre prioritaire | Bâtiment concerné | Zone de développement prioritaire du réseau';
const MISSING_RENEWABLE =
  'Aucune indication sur les énergies renouvelables pour ce bâtiment.';
const MISSING_HERITAGE =
  'Aucune protection repérée pour ce bâtiment. Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.';

const network = (
  distance: BuildingHeatNetwork['distance'],
  planned: boolean | null = false,
  priorityArea = false,
): BuildingHeatNetwork => ({ distance, planned, priorityArea });

const details = (
  heatNetwork: BuildingHeatNetwork | null,
  renewablePotential: RenewablePotential | null = favourable,
  groupBuildingCount = 1,
): DwellingBuildingDetails => ({
  groupBuildingCount,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: [],
  roofMaterials: [],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork,
});

function renderBlock(buildingDetails: DwellingBuildingDetails): void {
  render(
    <RenovationBlock
      rnbId="29SEZFRXTAXT"
      details={buildingDetails}
      source={{
        title: 'Source',
        name: 'BDNB (CSTB)',
        date: undefined,
        details: ['Détail de la BDNB'],
      }}
    />,
  );
}

function line(element: Element): string {
  if (element.tagName === 'H3') return `# ${element.textContent}`;
  if (element.tagName === 'LI') {
    const parts = [...(element.firstElementChild?.children ?? [])].slice(1);
    return `card: ${parts.map(({ textContent }) => textContent).join(' | ')}`;
  }
  return element.textContent;
}

function outline(): string[] {
  const content = screen
    .getAllByRole('heading', { level: 3 })[0]
    ?.closest('div.text-sm');
  if (content === null || content === undefined) throw new Error('No block');
  return [...content.querySelectorAll('h3, li, p')].map(line);
}

function heatNetworkOutline(): string[] {
  const all = outline();
  return all.slice(
    all.indexOf('# Réseau de chaleur'),
    all.indexOf('# Patrimoine'),
  );
}

describe('RenovationBlock heat network group', () => {
  afterEach(cleanup);

  it('puts the group between the renewable energies and the heritage', () => {
    renderBlock(details(network('under100m')));

    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(['Énergies renouvelables', 'Réseau de chaleur', 'Patrimoine']);
    const heading = screen.getByRole('heading', { name: 'Réseau de chaleur' });
    expect(heading.classList.contains('text-tone-energy')).toBe(true);
  });

  it('shows a connected building as one connection card, without detail nor note', () => {
    renderBlock(details(network('connected')));

    expect(heatNetworkOutline()).toEqual([
      '# Réseau de chaleur',
      'card: Raccordement | Déjà raccordé',
    ]);
  });

  it('shows a connected building in a priority area as two cards, without note', () => {
    renderBlock(details(network('connected', true, true)));

    expect(heatNetworkOutline()).toEqual([
      '# Réseau de chaleur',
      'card: Raccordement | Déjà raccordé',
      PRIORITY_CARD,
    ]);
  });

  it.each([
    [
      'an existing network under 100 m',
      network('under100m', false),
      'card: Réseau le plus proche | À moins de 100 m | Réseau existant',
    ],
    [
      'a planned network from 200 to 400 m',
      network('from200To400m', true),
      'card: Réseau le plus proche | De 200 à 400 m | Réseau en construction ou en projet',
    ],
    [
      'a network of unknown state',
      network('from100To200m', null),
      'card: Réseau le plus proche | De 100 à 200 m',
    ],
  ])('shows %s with the estimate note', (_, heatNetwork, card) => {
    renderBlock(details(heatNetwork));

    expect(heatNetworkOutline()).toEqual([
      '# Réseau de chaleur',
      card,
      ESTIMATE_NOTE,
    ]);
    expect(
      screen.getByText(ESTIMATE_NOTE).classList.contains('text-muted'),
    ).toBe(true);
    expect(screen.queryByText(PRIORITY_NOTE)).toBeNull();
  });

  it('shows a network from 100 to 200 m in a priority area, two cards and two notes in order', () => {
    renderBlock(details(network('from100To200m', false, true)));

    expect(heatNetworkOutline()).toEqual([
      '# Réseau de chaleur',
      'card: Réseau le plus proche | De 100 à 200 m | Réseau existant',
      PRIORITY_CARD,
      PRIORITY_NOTE,
      ESTIMATE_NOTE,
    ]);
    expect(
      screen.getByText(PRIORITY_NOTE).classList.contains('text-muted'),
    ).toBe(true);
  });

  it.each([
    [
      'over 400 m',
      network('over400m', true, true),
      'À plus de 400 m | Réseau en construction ou en projet',
    ],
    [
      'at an unknown distance',
      network(null, null, true),
      'Distance non connue',
    ],
  ])('shows a priority area %s', (_, heatNetwork, value) => {
    renderBlock(details(heatNetwork));

    expect(heatNetworkOutline()).toEqual([
      '# Réseau de chaleur',
      `card: Réseau le plus proche | ${value}`,
      PRIORITY_CARD,
      PRIORITY_NOTE,
      ESTIMATE_NOTE,
    ]);
  });

  it('says no network is identified, under the group title, then the estimate note', () => {
    renderBlock(details(null));

    expect(heatNetworkOutline()).toEqual([
      '# Réseau de chaleur',
      MISSING_HEAT_NETWORK,
      ESTIMATE_NOTE,
    ]);
    expect(
      screen.getByText(MISSING_HEAT_NETWORK).classList.contains('text-muted'),
    ).toBe(false);
    expect(
      screen.getByText(ESTIMATE_NOTE).classList.contains('text-muted'),
    ).toBe(true);
    expect(screen.queryByText(/Raccordement|Périmètre prioritaire/)).toBeNull();
    expect(
      screen.queryByText(/aucun réseau n’existe|pas de réseau/i),
    ).toBeNull();
  });

  it('shows the attached buildings callout once when only the heat network has cards', () => {
    renderBlock(details(network('under100m'), null, 3));

    expect(outline()).toEqual([
      ATTACHED,
      '# Énergies renouvelables',
      MISSING_RENEWABLE,
      '# Réseau de chaleur',
      'card: Réseau le plus proche | À moins de 100 m | Réseau existant',
      ESTIMATE_NOTE,
      '# Patrimoine',
      MISSING_HERITAGE,
    ]);
    expect(screen.getAllByText(ATTACHED)).toHaveLength(1);
  });

  it.each([
    [
      'without a building',
      null,
      details(network('under100m')),
      'Aucun bâtiment rattaché',
    ],
    [
      'without BDNB data',
      '29SEZFRXTAXT',
      null,
      'Aucune donnée de la BDNB pour ce bâtiment',
    ],
  ])(
    'replaces the whole block with one message %s',
    (_, rnbId, buildingDetails, message) => {
      render(
        <RenovationBlock
          rnbId={rnbId}
          details={buildingDetails}
          source={{
            title: 'Source',
            name: 'BDNB (CSTB)',
            date: undefined,
            details: [],
          }}
        />,
      );

      expect(screen.getByText(message).parentElement?.textContent).toBe(
        message,
      );
      expect(
        screen.queryByText(/Réseau de chaleur|Aucun réseau|Estimation/),
      ).toBeNull();
      expect(screen.queryAllByRole('heading', { level: 3 })).toEqual([]);
    },
  );
});
