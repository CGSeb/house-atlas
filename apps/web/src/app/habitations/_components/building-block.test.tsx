import type {
  DwellingBuildingDetails,
  DwellingCondominium,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BuildingBlock } from './building-block';
import { CondominiumBlock } from './condominium-block';
import { DiagnosisBlock } from './diagnosis-block';
import { emptyDetails } from '../../../../test/dwelling-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';

const source = (name: string): BlockSource => ({
  title: 'Source',
  name,
  date: undefined,
  details: [`Détail de ${name}`],
});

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

const condominium: DwellingCondominium = {
  id: 'AA2582104',
  name: 'BOTANICA',
  lotCount: 44,
  dwellingLotCount: 18,
  parkingLotCount: 26,
  constructionPeriod: 'since2011',
  managerType: 'professional',
  mandate: 'current',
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

const REGISTRY_RULE =
  'Toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés.';

describe('BuildingBlock', () => {
  afterEach(cleanup);

  it('describes the building in the order of the spec', () => {
    render(
      <BuildingBlock
        rnbId="29SEZFRXTAXT"
        details={details}
        source={source('x')}
      />,
    );

    expect(screen.getByText('Identifiant RNB 29SEZFRXTAXT')).toBeDefined();
    expect(headings()).toEqual([
      'Construction',
      'Dimensions',
      'Logements sociaux',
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
    render(
      <BuildingBlock
        rnbId="1K3ZEF251TEQ"
        details={{ ...details, groupBuildingCount: 3 }}
        source={source('x')}
      />,
    );

    const callout = screen.getByText(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
    ).parentElement;

    expect(callout?.textContent).toBe(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.Identifiant RNB 1K3ZEF251TEQ',
    );
    expect(cardLabels()).toHaveLength(7);
  });

  it('says each missing piece of the building in its own words', () => {
    render(
      <BuildingBlock
        rnbId="29SEZFRXTAXT"
        details={{
          ...details,
          usage: null,
          constructionYear: null,
          wallMaterials: [],
          roofMaterials: [],
          levelCount: null,
          height: null,
          dwellingCount: null,
        }}
        source={source('x')}
      />,
    );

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
    render(
      <BuildingBlock
        rnbId="2187F2EJQ6RM"
        details={null}
        source={source('x')}
      />,
    );

    expect(screen.getByText('Identifiant RNB 2187F2EJQ6RM')).toBeDefined();
    expect(cardLabels()).toEqual([]);
    expect(
      screen.getByText('Aucune donnée de la BDNB pour ce bâtiment'),
    ).toBeDefined();
  });

  it('says when the address has no building', () => {
    render(<BuildingBlock rnbId={null} details={null} source={source('x')} />);

    expect(screen.getByText('Aucun bâtiment rattaché')).toBeDefined();
  });
});

describe('CondominiumBlock', () => {
  afterEach(cleanup);

  it('describes the registered condominium without naming its manager', () => {
    render(
      <CondominiumBlock
        rnbId="FNAQG9CSMXXT"
        condominium={condominium}
        source={source('y')}
      />,
    );

    expect(cardLabels()).toEqual([
      'Nom',
      'Lots',
      'Période de construction',
      'Syndic',
      'Mandat',
    ]);
    expect(cardLabels().map((label) => cardValue(label ?? ''))).toEqual([
      'BOTANICA',
      '44 lots, dont 18 d’habitation et 26 de stationnement',
      'depuis 2011',
      'syndic professionnel',
      'Mandat en cours',
    ]);
    expect(
      within(card('Nom')).getByText('Numéro d’immatriculation AA2582104'),
    ).toBeDefined();
    for (const text of [REGISTRY_RULE, 'Détail de y']) {
      expect(screen.getByText(text)).toBeDefined();
    }
  });

  it('says when no condominium is registered for the building', () => {
    render(
      <CondominiumBlock
        rnbId="29SEZFRXTAXT"
        condominium={null}
        source={source('y')}
      />,
    );

    expect(
      screen.getByText(
        'Aucune copropriété immatriculée n’est rattachée à ce bâtiment.',
      ),
    ).toBeDefined();
    expect(screen.getByText(REGISTRY_RULE)).toBeDefined();
  });

  it('says when the address has no building', () => {
    render(
      <CondominiumBlock rnbId={null} condominium={null} source={source('y')} />,
    );

    expect(screen.getByText('Aucun bâtiment rattaché')).toBeDefined();
    expect(screen.getByText(REGISTRY_RULE)).toBeDefined();
  });

  it('names a missing name, period, manager type and mandate', () => {
    render(
      <CondominiumBlock
        rnbId="FNAQG9CSMXXT"
        condominium={{
          ...condominium,
          name: null,
          constructionPeriod: null,
          managerType: null,
          mandate: null,
        }}
        source={source('y')}
      />,
    );

    for (const missing of [
      'Nom non renseigné',
      'Période de construction non renseignée',
      'Type de syndic non renseigné',
      'Mandat non renseigné',
    ]) {
      expect(screen.getByText(missing)).toBeDefined();
    }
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
      screen.getByText('47 autres DPE publiés à cette adresse'),
    ).toBeDefined();
    expect(cardValue('Année de construction')).toBe('2024');
    expect(
      within(card('Année de construction')).getByText('Indiquée par le DPE'),
    ).toBeDefined();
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
