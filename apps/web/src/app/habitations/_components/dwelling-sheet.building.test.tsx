import type { Dwelling } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  labelCounts,
  quietRisks,
  withCollective,
} from '../../../../test/collective-fixtures';
import {
  emptyDetails,
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import {
  alertTexts,
  dimmedLetters,
  energyBlock,
  energyCards,
  CLOSING_GROUPS,
  energyGroups,
  headLine,
  rowTexts,
  tile,
  tileText,
} from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const ENERGY_C = 'Étiquette énergie : C, sur une échelle de A à G';
const CLIMATE_B = 'Étiquette climat : B, sur une échelle de A à G';

const ratedC: Dwelling = withCollective({
  buildingDiagnosis: {
    issuedOn: '2026-01-08',
    energyLabel: 'C',
    climateLabel: 'B',
    details: emptyDetails,
  },
  apartmentLabels: {
    total: 6,
    energy: labelCounts({ B: 2, C: 3, G: 1 }),
    climate: labelCounts({ B: 3, C: 3 }),
  },
});

function show(dwelling: Dwelling) {
  stubSheetApi({ risks: quietRisks });
  render(<DwellingSheet dwelling={dwelling} />);
}

describe('DwellingSheet of a building with its own DPE', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('sums up the building, its dwellings and its surfaces under the title', () => {
    show(ratedC);

    expect(headLine()).toBe(
      'Immeuble de 24 logements · logements de 62 à 223 m² · construit en 1750 · quartier Saint-Rome',
    );
  });

  it('shows the letters of the building DPE and the range of the apartments', () => {
    show(ratedC);

    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieCDPE de l’immeuble du 08/01/2026',
    );
    expect(tileText('Étiquette climat')).toBe('Étiquette climatB');
    expect(tileText('Logements')).toBe(
      'Logements62 à 223 m²6 appartements diagnostiqués',
    );
    expect(screen.queryByText('Logement')).toBeNull();
  });

  it('raises no alert for a building rated A to E, even with a G apartment', async () => {
    show(ratedC);

    expect(await alertTexts()).toEqual([]);
  });

  it('calls a building rated G an energy sieve', async () => {
    show(
      withCollective({
        ...ratedC.collective,
        buildingDiagnosis: {
          issuedOn: null,
          energyLabel: 'G',
          climateLabel: 'F',
          details: emptyDetails,
        },
      }),
    );

    expect(await alertTexts()).toEqual([
      'Étiquette énergie G : cet immeuble est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
    ]);
    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieGDPE de l’immeuble, non daté',
    );
  });

  it('marks the letter of the building and counts the apartments of each letter', () => {
    show(ratedC);

    expect(rowTexts(ENERGY_C)).toEqual([
      'A',
      'B2 appartements',
      'C◀ cet immeuble3 appartements',
      'D',
      'E',
      'F',
      'G1 appartement',
    ]);
    expect(rowTexts(CLIMATE_B)).toEqual([
      'A',
      'B◀ cet immeuble3 appartements',
      'C3 appartements',
      'D',
      'E',
      'F',
      'G',
    ]);
    expect(dimmedLetters(ENERGY_C)).toEqual(['A', 'B', 'D', 'E', 'F', 'G']);
    const block = energyBlock();
    expect(
      within(block).getByText(
        'Étiquette énergie C : 3 appartements diagnostiqués',
      ),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Étiquette énergie G : 1 appartement diagnostiqué',
      ),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Étiquette climat B : 3 appartements diagnostiqués',
      ),
    ).toBeDefined();
    expect(within(block).queryByText(/Étiquette énergie A :/)).toBeNull();
    expect(within(block).queryByText('◀ ce logement')).toBeNull();
  });

  it('opens the cards with the building DPE, then the apartments, then the latest apartment DPE', () => {
    show(ratedC);

    expect(energyGroups()).toEqual([
      'L’immeuble',
      'Dernier DPE d’appartement',
      ...CLOSING_GROUPS,
    ]);
    expect(energyCards().slice(0, 5)).toEqual([
      'Tout l’immeubleDPE de l’immeuble du 08/01/2026',
      'Appartements diagnostiqués6 appartements, de 62 à 223 m²',
      'Date du DPEDPE du 25/06/2026',
      'Surface habitable105 m²',
      'Année de construction1750Indiquée par le DPE',
    ]);
  });

  it('writes the year in the masculine even when the DPE shown is a house', () => {
    show(
      withCollective(
        {},
        {
          diagnosis: {
            scope: 'address',
            issuedOn: '2020-01-01',
            energyLabel: 'D',
            climateLabel: 'D',
            buildingType: 'maison',
            livingArea: 80,
            isNew: false,
            othersAtAddress: 0,
            details: emptyDetails,
          },
        },
      ),
    );

    expect(headLine()).toBe(
      'Immeuble de 24 logements · logements de 62 à 223 m² · construit en 1750 · quartier Saint-Rome',
    );
  });
});

describe('DwellingSheet of a building whose DPE lacks a label', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  const unlabelled = withCollective({
    buildingDiagnosis: {
      issuedOn: null,
      energyLabel: null,
      climateLabel: 'C',
      details: emptyDetails,
    },
  });

  it('shows the apartments of the missing label and the letter it has', () => {
    show(unlabelled);

    expect(headLine()).toBe(
      'Immeuble de 24 logements · logements de 62 à 223 m² · construit en 1750 · quartier Saint-Rome',
    );
    const energy = tile('Étiquette énergie');
    expect(
      within(energy).getByText(
        'Étiquettes énergie des appartements diagnostiqués : 2 C, 3 D, 1 E',
      ),
    ).toBeDefined();
    expect(energy.textContent).toBe(
      'Étiquette énergieÉtiquettes énergie des appartements diagnostiqués : 2 C, 3 D, 1 E2 C3 D1 EDPE de l’immeuble sans étiquette',
    );
    expect(tileText('Étiquette climat')).toBe('Étiquette climatC');
    expect(tileText('Logements')).toBe(
      'Logements62 à 223 m²6 appartements diagnostiqués',
    );
  });

  it('warns of the apartments rated F or G', async () => {
    show(
      withCollective({
        ...unlabelled.collective,
        apartmentLabels: {
          total: 6,
          energy: labelCounts({ C: 3, D: 2, F: 1 }),
          climate: labelCounts({}),
        },
      }),
    );

    expect(await alertTexts()).toEqual([
      '1 appartement sur 6 diagnostiqués est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
    ]);
    expect(tileText('Étiquette climat')).toBe('Étiquette climatC');
  });

  it('marks no energy bar, marks the climate letter of the building', () => {
    show(unlabelled);

    const energyName = 'Étiquette énergie, sur une échelle de A à G';
    expect(rowTexts(energyName)).toEqual([
      'A',
      'B',
      'C2 appartements',
      'D3 appartements',
      'E1 appartement',
      'F',
      'G',
    ]);
    expect(dimmedLetters(energyName)).toEqual(['A', 'B', 'F', 'G']);
    expect(rowTexts('Étiquette climat : C, sur une échelle de A à G')[2]).toBe(
      'C◀ cet immeuble4 appartements',
    );
    expect(energyCards()[0]).toBe('Tout l’immeubleDPE de l’immeuble, non daté');
    expect(
      within(energyBlock()).queryByText('Étiquette non renseignée'),
    ).toBeNull();
  });

  it('says the label is missing when no apartment has it either', async () => {
    show(
      withCollective({
        buildingDiagnosis: {
          issuedOn: '2026-01-08',
          energyLabel: null,
          climateLabel: null,
          details: emptyDetails,
        },
        apartmentAreas: null,
        apartmentLabels: {
          total: 0,
          energy: labelCounts({}),
          climate: labelCounts({}),
        },
        latestApartmentDiagnosis: null,
      }),
    );

    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieÉtiquette non renseignée',
    );
    expect(tileText('Étiquette climat')).toBe(
      'Étiquette climatÉtiquette non renseignée',
    );
    expect(await alertTexts()).toEqual([]);
    expect(
      within(energyBlock()).getAllByText('Étiquette non renseignée'),
    ).toHaveLength(2);
    expect(energyGroups()).toEqual(['L’immeuble', ...CLOSING_GROUPS]);
    expect(energyCards().slice(0, 1)).toEqual([
      'Tout l’immeubleDPE de l’immeuble du 08/01/2026',
    ]);
  });
});

describe('DwellingSheet of a house', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('keeps the sheet of today', async () => {
    show(florealDwelling);

    expect(headLine()).toBe(
      'Maison de 79 m² · construite en 2000 · quartier Le Château',
    );
    expect(tileText('Étiquette énergie')).toBe(
      'Étiquette énergieDDPE du 18/04/2023',
    );
    expect(tileText('Étiquette climat')).toBe('Étiquette climatD');
    expect(tileText('Logement')).toBe('Logement79 m²Maison');
    expect(await alertTexts()).toEqual([]);
    expect(energyGroups()).toEqual(['Le diagnostic', ...CLOSING_GROUPS]);
    expect(rowTexts('Étiquette énergie : D, sur une échelle de A à G')[3]).toBe(
      'D◀ ce logement',
    );
  });
});
