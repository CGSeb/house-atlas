import type {
  DwellingBuildingDetails,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BuildingBlock } from './building-block';
import { DiagnosisBlock } from './diagnosis-block';
import { emptyDetails } from '../../../../test/dwelling-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';

const source = (name: string): BlockSource => ({
  title: 'Source',
  name,
  date: undefined,
  details: [`Détail de ${name}`],
});

const showBuilding = (
  rnbId: string | null,
  building: DwellingBuildingDetails | null,
) =>
  render(
    <BuildingBlock
      rnbId={rnbId}
      details={building}
      permits={[]}
      parcelCount={1}
      source={source('x')}
    />,
  );

const details: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: ['agglomerate', 'brick'],
  roofMaterials: ['tile'],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
};

const cardLabels = (): (string | null | undefined)[] =>
  screen
    .queryAllByRole('listitem')
    .map((item) => item.firstElementChild?.children[1]?.textContent);

function card(label: string): HTMLElement {
  const item = screen.getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const cardValue = (label: string): string | null =>
  within(card(label)).getByText(label).nextElementSibling?.textContent ?? null;

const headings = (): string[] =>
  screen
    .getAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent);

describe('BuildingBlock', () => {
  afterEach(cleanup);

  it('describes the building in the order of the spec', () => {
    showBuilding('29SEZFRXTAXT', details);

    expect(screen.getByText('Identifiant RNB 29SEZFRXTAXT')).toBeDefined();
    expect(headings()).toEqual([
      'Construction',
      'Dimensions',
      'Logements sociaux',
      'Autorisations d’urbanisme',
    ]);
    expect(cardLabels()).toEqual([
      'Usage',
      'Année de construction',
      'Murs',
      'Toit',
      'Niveaux',
      'Hauteur',
      'Logements',
    ]);
    expect(cardLabels().map((label) => cardValue(label ?? ''))).toEqual([
      'habitat individuel',
      '1995',
      'aggloméré (parpaings) et briques',
      'tuiles',
      '2 niveaux (rez-de-chaussée + 1 étage)',
      'environ 5 m',
      '1 logement',
    ]);
    expect(
      within(card('Année de construction')).getByText(
        'Selon les fichiers fonciers',
      ),
    ).toBeDefined();
    expect(screen.queryByText(/bâtiments accolés/)).toBeNull();
    expect(screen.getByText('Détail de x')).toBeDefined();
  });

  it('says when the data covers several attached buildings', () => {
    showBuilding('1K3ZEF251TEQ', { ...details, groupBuildingCount: 3 });

    const callout = screen.getByText(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
    ).parentElement;

    expect(callout?.textContent).toBe(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.Identifiant RNB 1K3ZEF251TEQ',
    );
    expect(cardLabels()).toHaveLength(7);
  });

  it('says each missing piece of the building in its own words', () => {
    showBuilding('29SEZFRXTAXT', {
      ...details,
      usage: null,
      constructionYear: null,
      wallMaterials: [],
      roofMaterials: [],
      levelCount: null,
      height: null,
      dwellingCount: null,
    });

    for (const missing of [
      'Usage non renseigné',
      'Année inconnue',
      'Nombre de niveaux non renseigné',
      'Hauteur non renseignée',
      'Nombre de logements non renseigné',
    ]) {
      expect(screen.getByText(missing)).toBeDefined();
    }
    expect(screen.getAllByText('Matériau non renseigné')).toHaveLength(2);
  });

  it('says when the BDNB does not hold the building', () => {
    showBuilding('2187F2EJQ6RM', null);

    expect(screen.getByText('Identifiant RNB 2187F2EJQ6RM')).toBeDefined();
    expect(cardLabels()).toEqual([]);
    expect(
      screen.getByText('Aucune donnée de la BDNB pour ce bâtiment'),
    ).toBeDefined();
  });

  it('says when the address has no building', () => {
    showBuilding(null, null);

    expect(screen.getByText('Aucun bâtiment rattaché')).toBeDefined();
  });
});

describe('DiagnosisBlock of a new dwelling', () => {
  afterEach(cleanup);

  const diagnosis: DwellingDiagnosis = {
    scope: 'address',
    issuedOn: '2023-12-06',
    energyLabel: 'B',
    climateLabel: 'B',
    buildingType: 'appartement',
    livingArea: 61.2,
    isNew: true,
    othersAtAddress: 47,
    details: emptyDetails,
  };

  it('says the diagnosis is the one of a new dwelling and keeps its own construction year', () => {
    render(
      <DiagnosisBlock
        diagnosis={diagnosis}
        constructionYear={2024}
        rnbId={null}
        buildingDetails={null}
        source={source('z')}
      />,
    );

    expect(
      screen.getByText('DPE de logement neuf du 06/12/2023'),
    ).toBeDefined();
    expect(
      screen.getByRole('definition', { name: 'Autres DPE à cette adresse' })
        .textContent,
    ).toBe('47');
    expect(
      screen.getByRole('definition', {
        name: 'Année de construction, selon le DPE',
      }).textContent,
    ).toBe('2024');
  });

  it('says an undated new diagnosis as such', () => {
    render(
      <DiagnosisBlock
        diagnosis={{ ...diagnosis, issuedOn: null }}
        constructionYear={null}
        rnbId={null}
        buildingDetails={null}
        source={source('z')}
      />,
    );

    expect(screen.getByText('DPE de logement neuf non daté')).toBeDefined();
  });
});
