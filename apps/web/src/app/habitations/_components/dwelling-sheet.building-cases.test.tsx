import type { Dwelling, DwellingBuildingDetails } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alsaceCollective,
  alsaceLorraine,
  labelCounts,
  quietRisks,
  withCollective,
} from '../../../../test/collective-fixtures';
import { emptyDetails, stubSheetApi } from '../../../../test/dwelling-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import {
  alertTexts,
  energyBlock,
  energyCards,
  CLOSING_GROUPS,
  energyGroups,
  headLine,
  tileText,
} from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

function show(dwelling: Dwelling) {
  stubSheetApi({ risks: quietRisks });
  render(<DwellingSheet dwelling={dwelling} />);
}

const afterEachTest = () => {
  cleanup();
  resetFake();
  vi.unstubAllGlobals();
};

const details: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'collectiveHousing',
  constructionYear: 1750,
  wallMaterials: ['brick'],
  roofMaterials: ['tile'],
  levelCount: 5,
  height: 18,
  dwellingCount: 24,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
};

const withoutDiagnoses = withCollective(
  {
    buildingDiagnosis: null,
    apartmentAreas: null,
    apartmentLabels: {
      total: 0,
      energy: labelCounts({}),
      climate: labelCounts({}),
    },
    latestApartmentDiagnosis: null,
  },
  { diagnosis: null },
);

describe('DwellingSheet of a building whose dwelling count cannot be shown', () => {
  afterEach(afterEachTest);

  it.each([
    ['fewer dwellings than apartments counted', { dwellingCount: 5 }],
    ['a single dwelling', { dwellingCount: 1 }],
    ['an unknown count', { dwellingCount: null }],
    ['a group of buildings', { groupBuildingCount: 2 }],
  ])('says « Immeuble » alone for %s', (_case, change) => {
    show({ ...alsaceLorraine, buildingDetails: { ...details, ...change } });

    expect(headLine()).toBe(
      'Immeuble · logements de 62 à 223 m² · construit en 1750 · quartier Saint-Rome',
    );
    expect(tileText('Logements')).toBe(
      'Logements62 à 223 m²6 appartements diagnostiqués',
    );
  });

  it('counts the dwellings when they are as many as the apartments counted', () => {
    show({
      ...alsaceLorraine,
      buildingDetails: { ...details, dwellingCount: 6 },
    });

    expect(headLine()).toMatch(/^Immeuble de 6 logements · /);
  });

  it('weighs the apartments with a surface when they outnumber the labelled ones', () => {
    show({
      ...alsaceLorraine,
      buildingDetails: { ...details, dwellingCount: 7 },
      collective: {
        ...alsaceCollective,
        apartmentAreas: { min: 62, max: 223, count: 8 },
      },
    });

    expect(headLine()).toMatch(/^Immeuble · /);
  });

  it('says « Immeuble » without building details, with the year of the DPE', () => {
    show({ ...alsaceLorraine, buildingDetails: null, constructionYear: 1880 });

    expect(headLine()).toBe(
      'Immeuble · logements de 62 à 223 m² · construit en 1880 · quartier Saint-Rome',
    );
  });
});

describe('DwellingSheet of a collective housing building without any DPE', () => {
  afterEach(afterEachTest);

  it('names the building and says no DPE is published', async () => {
    show(withoutDiagnoses);

    expect(headLine()).toBe(
      'Immeuble de 24 logements · construit en 1750 · quartier Saint-Rome',
    );
    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieAucun DPE publié',
    );
    expect(tileText('Étiquette climat')).toBe(
      'Étiquette climatAucun DPE publié',
    );
    expect(tileText('Logements')).toBe('LogementsSurface non renseignée');
    expect(await alertTexts()).toEqual([]);
    const block = energyBlock();
    expect(within(block).getByText('Aucun DPE publié')).toBeDefined();
    expect(within(block).queryAllByRole('figure')).toEqual([]);
    expect(energyCards()).toEqual([]);
  });
});

describe('DwellingSheet of a building with a DPE but no building DPE nor apartment', () => {
  afterEach(afterEachTest);

  const sameDay = (energyLabel: string): Dwelling => ({
    ...withoutDiagnoses,
    diagnosis: {
      scope: 'address',
      issuedOn: '2025-03-01',
      energyLabel,
      climateLabel: 'D',
      buildingType: 'immeuble',
      livingArea: 840,
      isNew: false,
      othersAtAddress: 1,
      details: emptyDetails,
    },
  });

  it('keeps the label tiles and the energy block of today', async () => {
    show(sameDay('E'));

    expect(headLine()).toBe(
      'Immeuble de 24 logements · construit en 1750 · quartier Saint-Rome',
    );
    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieEDPE du 01/03/2025',
    );
    expect(tileText('Étiquette climat')).toBe('Étiquette climatD');
    expect(tileText('Logements')).toBe('LogementsSurface non renseignée');
    expect(await alertTexts()).toEqual([]);
    const energy = within(energyBlock()).getByRole('figure', {
      name: 'Étiquette énergie : E, sur une échelle de A à G',
    });
    expect(within(energy).getByText('◀ ce logement')).toBeDefined();
    expect(energyGroups()).toEqual(['Le diagnostic', ...CLOSING_GROUPS]);
    expect(energyCards().slice(0, 4)).toEqual([
      'Date du DPEDPE du 01/03/20251 autre DPE publié à cette adresse',
      'Type de logementImmeuble',
      'Surface habitable840 m²',
      'Année de construction1750Indiquée par le DPE',
    ]);
  });

  it('raises no passoire alert, no apartment being diagnosed', async () => {
    show(sameDay('G'));

    expect(await alertTexts()).toEqual([]);
    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieGDPE du 01/03/2025',
    );
  });
});

describe('DwellingSheet of a historic monument', () => {
  afterEach(afterEachTest);

  async function summary(heritage: DwellingBuildingDetails['heritage']) {
    show({ ...alsaceLorraine, buildingDetails: { ...details, heritage } });
    const alerts = await alertTexts();
    const region = screen.getByRole('region', { name: 'En bref' });
    const text = region.textContent;
    afterEachTest();
    return { alerts, text };
  }

  it('adds no alert and changes nothing in the summary', async () => {
    const plain = await summary(null);
    const monument = await summary({
      monumentStatus: 'monument',
      monument: { name: 'Château de Thégra', distance: null },
      planHeritage: true,
    });

    expect(monument).toEqual(plain);
    expect(monument.text).not.toMatch(/monument|patrimoine/i);
  });
});

describe('DwellingSheet of a building with social housing', () => {
  afterEach(afterEachTest);

  async function summary(
    socialHousing: DwellingBuildingDetails['socialHousing'],
  ) {
    show({ ...alsaceLorraine, buildingDetails: { ...details, socialHousing } });
    const alerts = await alertTexts();
    const region = screen.getByRole('region', { name: 'En bref' });
    const text = region.textContent;
    afterEachTest();
    return { alerts, text };
  }

  it('adds no alert and changes nothing in the summary', async () => {
    const plain = await summary(null);
    const social = await summary({
      dwellingCount: 12,
      hasAccessibleDwelling: true,
    });

    expect(social).toEqual(plain);
    expect(social.text).not.toMatch(/social|sociaux/i);
  });
});

describe('DwellingSheet of a building in a heat network priority area', () => {
  afterEach(afterEachTest);

  async function summary(heatNetwork: DwellingBuildingDetails['heatNetwork']) {
    show({ ...alsaceLorraine, buildingDetails: { ...details, heatNetwork } });
    const alerts = await alertTexts();
    const region = screen.getByRole('region', { name: 'En bref' });
    const text = region.textContent;
    afterEachTest();
    return { alerts, text };
  }

  it('adds no alert and changes nothing in the summary', async () => {
    const plain = await summary(null);
    const priority = await summary({
      distance: 'under100m',
      planned: false,
      priorityArea: true,
    });

    expect(priority).toEqual(plain);
    expect(priority.text).not.toMatch(/réseau|chaleur|raccord|périmètre/i);
  });
});
