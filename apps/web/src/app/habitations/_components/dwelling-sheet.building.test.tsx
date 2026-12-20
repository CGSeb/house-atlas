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
import {
  alertTexts,
  dimmedLetters,
  energyBlock,
  CLOSING_GROUPS,
  energyGroups,
  energyRows,
  headLine,
  rowTexts,
} from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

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
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('sums up the building, its dwellings and its surfaces under the title', () => {
    show(ratedC);
    expect(headLine()).toBe(
      'Immeuble de 24 logements, logements de 62 à 223 m², construit en 1750, quartier Saint-Rome, Toulouse',
    );
  });

  it('shows the building energy rating and apartment areas', () => {
    show(ratedC);

    expect(
      screen.getByRole('heading', { name: 'Étiquette C pour l’immeuble' }),
    ).toBeDefined();
    expect(
      screen.getByText(
        /^DPE de l’immeuble du 08\/01\/2026.*Ils font de 62 à 223 m²\./,
      ),
    ).toBeDefined();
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
    expect(
      screen.getByRole('heading', { name: 'Étiquette G pour l’immeuble' }),
    ).toBeDefined();
    expect(screen.getByText(/^DPE de l’immeuble, non daté\./)).toBeDefined();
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
      'Le diagnostic',
      'Ce que cet appartement consomme',
      ...CLOSING_GROUPS,
    ]);
    expect(energyRows('Le diagnostic')).toEqual([
      'Tout l’immeubleDPE de l’immeuble du 08/01/2026',
      'Appartements diagnostiqués6 appartements, de 62 à 223 m²',
      'Dernier DPE d’appartementDPE du 25/06/2026',
      'Surface de cet appartement105 m²',
      'Année de construction, selon le DPE1750',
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
      'Immeuble de 24 logements, logements de 62 à 223 m², construit en 1750, quartier Saint-Rome, Toulouse',
    );
  });
});

describe('DwellingSheet of a building whose DPE lacks a label', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  const unlabelled = withCollective({
    buildingDiagnosis: {
      issuedOn: null,
      energyLabel: null,
      climateLabel: 'C',
      details: emptyDetails,
    },
  });

  it('shows apartment ratings when the building lacks an energy label', () => {
    show(unlabelled);

    expect(headLine()).toBe(
      'Immeuble de 24 logements, logements de 62 à 223 m², construit en 1750, quartier Saint-Rome, Toulouse',
    );
    expect(
      screen.getByRole('heading', {
        name: '2 logements C, 3 logements D, 1 logement E',
      }),
    ).toBeDefined();
    expect(screen.getByText(/^DPE de l’immeuble, non daté\./)).toBeDefined();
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
    expect(screen.getByText(/^DPE de l’immeuble, non daté\./)).toBeDefined();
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
    expect(energyRows('Le diagnostic')[0]).toBe(
      'Tout l’immeubleDPE de l’immeuble, non daté',
    );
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

    expect(
      screen.getByRole('heading', { name: 'Étiquette non renseignée' }),
    ).toBeDefined();
    expect(await alertTexts()).toEqual([]);
    expect(
      within(energyBlock()).getAllByText('Étiquette non renseignée'),
    ).toHaveLength(2);
    expect(energyGroups()).toEqual([
      'Le diagnostic',
      'Ce que l’immeuble consomme',
      ...CLOSING_GROUPS,
    ]);
    expect(energyRows('Le diagnostic')).toEqual([
      'Tout l’immeubleDPE de l’immeuble du 08/01/2026',
    ]);
  });
});

describe('DwellingSheet of a house', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('keeps the sheet of today', async () => {
    show(florealDwelling);

    expect(headLine()).toBe(
      'Maison de 79 m², construite en 2000, quartier Le Château, Balma',
    );
    expect(
      screen.getByRole('heading', { name: '79 m², étiquette D' }),
    ).toBeDefined();
    expect(await alertTexts()).toEqual([]);
    expect(rowTexts('Étiquette énergie : D, sur une échelle de A à G')[3]).toBe(
      'D◀ cette maison',
    );
  });
});
