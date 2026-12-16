import type {
  DwellingBuildingDetails,
  DwellingCondominium,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BuildingBlock } from './building-block';
import { CondominiumBlock } from './condominium-block';
import { DiagnosisBlock } from './diagnosis-block';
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

const terms = (): string[] =>
  screen.getAllByRole('term').map(({ textContent }) => textContent);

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

    expect(terms()).toEqual([
      'Identifiant RNB',
      'Usage',
      'Année de construction (fichiers fonciers)',
      'Murs',
      'Toit',
      'Niveaux',
      'Hauteur',
      'Logements',
    ]);
    for (const value of [
      'habitat individuel',
      '1995',
      'aggloméré (parpaings) et briques',
      'tuiles',
      '2 niveaux (rez-de-chaussée + 1 étage)',
      'environ 5 m',
      '1 logement',
    ]) {
      expect(screen.getByText(value)).toBeDefined();
    }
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

    expect(
      screen.getByText(
        'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
      ),
    ).toBeDefined();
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

    expect(terms()).toEqual(['Identifiant RNB']);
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

    expect(terms()).toEqual([
      'Nom',
      'Numéro d’immatriculation',
      'Lots',
      'Période de construction',
      'Syndic',
      'Mandat',
    ]);
    for (const value of [
      'BOTANICA',
      'AA2582104',
      '44 lots, dont 18 d’habitation et 26 de stationnement',
      'depuis 2011',
      'syndic professionnel',
      'Mandat en cours',
      REGISTRY_RULE,
      'Détail de y',
    ]) {
      expect(screen.getByText(value)).toBeDefined();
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
  };

  it('says the diagnosis is the one of a new dwelling and keeps its own construction year', () => {
    render(
      <DiagnosisBlock
        diagnosis={diagnosis}
        constructionYear={2024}
        source={source('z')}
      />,
    );

    expect(
      screen.getByText('DPE de logement neuf du 06/12/2023'),
    ).toBeDefined();
    expect(
      screen.getByText('47 autres DPE publiés à cette adresse'),
    ).toBeDefined();
    expect(screen.getByText('Année de construction (DPE)')).toBeDefined();
    expect(screen.getByText('2024')).toBeDefined();
  });

  it('says an undated new diagnosis as such', () => {
    render(
      <DiagnosisBlock
        diagnosis={{ ...diagnosis, issuedOn: null }}
        constructionYear={null}
        source={source('z')}
      />,
    );

    expect(screen.getByText('DPE de logement neuf non daté')).toBeDefined();
  });
});
