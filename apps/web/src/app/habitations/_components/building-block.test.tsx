import type {
  DwellingBuildingDetails,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { cleanup, render, screen } from '@testing-library/react';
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

const headings = (): string[] =>
  screen
    .getAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent);

describe('BuildingBlock', () => {
  afterEach(cleanup);

  it('describes the building in the order of the spec', () => {
    showBuilding('29SEZFRXTAXT', details);

    expect(headings()).toEqual([
      'Construction',
      'Logements sociaux',
      'Identifiant',
      'Autorisations d’urbanisme',
    ]);
    expect(
      screen
        .getAllByRole('button')
        .filter((b) => b.hasAttribute('aria-pressed'))
        .map((b) => b.textContent?.replace(/^\d+ /, '')),
    ).toEqual([
      'Toit Tuiles',
      'Murs Aggloméré (parpaings) et briques',
      'Niveaux 2 niveaux',
      'Hauteur Environ 5 m',
      'Logements 1 logement',
      'Autorisations d’urbanisme Aucune repérée depuis 2013',
    ]);
    expect(
      screen.getByText('Le matériau du toit, selon les fichiers fonciers.'),
    ).toBeDefined();
    for (const [name, value] of [
      ['Usage', 'Habitat individuel'],
      ['Année, selon les fichiers fonciers', '1995'],
      ['Référentiel national des bâtiments', '29SEZFRXTAXT'],
    ] as const) {
      expect(screen.getByRole('definition', { name }).textContent).toBe(value);
    }
    expect(document.querySelector('[data-part="plaque"]')?.textContent).toBe(
      '1995',
    );
    expect(document.querySelectorAll('[data-part="neighbour"]')).toHaveLength(
      0,
    );
    expect(screen.queryByText(/bâtiments accolés/)).toBeNull();
    expect(screen.getByText('Détail de x')).toBeDefined();
  });

  it('says when the data covers several attached buildings', () => {
    showBuilding('1K3ZEF251TEQ', { ...details, groupBuildingCount: 3 });

    const callout = screen.getByText(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
    ).parentElement;

    expect(callout?.textContent).toBe(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés. La hauteur est celle du bâtiment de l’adresse.',
    );
    expect(document.querySelectorAll('[data-part="neighbour"]')).toHaveLength(
      2,
    );
    expect(screen.getByText('1K3ZEF251TEQ')).toBeDefined();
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
      'Non renseignée',
    ]) {
      expect(screen.getByText(missing)).toBeDefined();
    }
    expect(screen.getAllByText('Non renseigné')).toHaveLength(2);
    expect(
      screen.getAllByRole('button', { name: /Matériau non renseigné/ }),
    ).toHaveLength(2);
  });

  it('says when the BDNB does not hold the building', () => {
    showBuilding('2187F2EJQ6RM', null);

    expect(screen.getByText('2187F2EJQ6RM')).toBeDefined();
    expect(headings()).toEqual(['Identifiant', 'Autorisations d’urbanisme']);
    expect(screen.queryByText('Toit')).toBeNull();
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
