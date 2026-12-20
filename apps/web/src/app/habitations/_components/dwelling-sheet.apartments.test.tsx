import type { Dwelling } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alsaceLorraine,
  labelCounts,
  quietRisks,
  withCollective,
} from '../../../../test/collective-fixtures';
import { emptyDetails, stubSheetApi } from '../../../../test/dwelling-fixtures';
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

const ENERGY = 'Étiquette énergie, sur une échelle de A à G';
const CLIMATE = 'Étiquette climat, sur une échelle de A à G';

const withF = withCollective({
  apartmentLabels: {
    total: 6,
    energy: labelCounts({ C: 2, D: 2, F: 1 }),
    climate: labelCounts({ C: 3, D: 2 }),
  },
});

function show(dwelling: Dwelling) {
  stubSheetApi({ risks: quietRisks });
  render(<DwellingSheet dwelling={dwelling} />);
}

const afterEachTest = () => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
};

describe('DwellingSheet of a building known by its apartments', () => {
  afterEach(afterEachTest);

  it('shows the letters of the apartments, best first, and those without a label', () => {
    show(withF);

    expect(screen.getByRole('link', { name: 'Saint-Rome' })).toHaveProperty(
      'pathname',
      '/quartiers/315550101',
    );
    expect(screen.getByRole('link', { name: 'Toulouse' })).toHaveProperty(
      'pathname',
      '/communes/31555',
    );

    expect(headLine()).toBe(
      'Immeuble de 24 logements, logements de 62 à 223 m², construit en 1750, quartier Saint-Rome, Toulouse',
    );
    expect(
      screen.getByRole('heading', {
        name: '2 logements C, 2 logements D, 1 logement F',
      }),
    ).toBeDefined();
    expect(
      screen.getByText(
        '6 appartements ont un diagnostic publié, sur les 24 logements de l’immeuble. Ils font de 62 à 223 m². 1 sans étiquette.',
      ),
    ).toBeDefined();
  });

  it('marks Les logements as selected', () => {
    show(withF);
    expect(
      screen.getByRole('button', { name: 'Les logements', pressed: true }),
    ).toBeDefined();
  });

  it('gives no unlabelled count when every apartment has a label', () => {
    show(alsaceLorraine);

    expect(
      screen.getByText(
        '6 appartements ont un diagnostic publié, sur les 24 logements de l’immeuble. Ils font de 62 à 223 m².',
      ),
    ).toBeDefined();
  });

  it('warns of one apartment, then of several, rated F or G', async () => {
    show(withF);
    expect(await alertTexts()).toEqual([
      '1 appartement sur 6 diagnostiqués est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
    ]);
    cleanup();

    show(
      withCollective({
        apartmentLabels: {
          total: 6,
          energy: labelCounts({ C: 4, F: 1, G: 1 }),
          climate: labelCounts({}),
        },
      }),
    );
    const items = await alertTexts();
    expect(items).toEqual([
      '2 appartements sur 6 diagnostiqués sont classés passoire énergétique (étiquette F ou G). Voir l’énergie',
    ]);
    const link = within(
      screen.getByRole('list', { name: 'Alertes' }),
    ).getByRole('link');
    expect(link.getAttribute('href')).toBe('#energie');
  });

  it('says « Étiquette non renseignée » when no apartment has a label', () => {
    show(
      withCollective({
        apartmentLabels: {
          total: 2,
          energy: labelCounts({}),
          climate: labelCounts({}),
        },
      }),
    );

    expect(
      screen.getByRole('heading', { name: 'Étiquette non renseignée' }),
    ).toBeDefined();
  });

  it('marks no bar, counts each letter and fades the empty bars', () => {
    show(withF);

    expect(rowTexts(ENERGY)).toEqual([
      'A',
      'B',
      'C2 appartements',
      'D2 appartements',
      'E',
      'F1 appartement',
      'G',
    ]);
    expect(dimmedLetters(ENERGY)).toEqual(['A', 'B', 'E', 'G']);
    expect(dimmedLetters(CLIMATE)).toEqual(['A', 'B', 'E', 'F', 'G']);
    const block = energyBlock();
    expect(within(block).queryByText(/◀/)).toBeNull();
    expect(
      within(block).getByText(
        'Étiquette énergie D : 2 appartements diagnostiqués',
      ),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Étiquette climat C : 3 appartements diagnostiqués',
      ),
    ).toBeDefined();
  });

  it('describes the apartments, then the latest apartment DPE, without type nor other DPE', () => {
    show(withF);

    expect(energyGroups()).toEqual([
      'Le diagnostic',
      'Ce que cet appartement consomme',
      ...CLOSING_GROUPS,
    ]);
    expect(energyRows('Le diagnostic')).toEqual([
      'Appartements diagnostiqués6 appartements, de 62 à 223 m²',
      'Dernier DPE d’appartementDPE du 25/06/2026',
      'Surface de cet appartement105 m²',
      'Année de construction, selon le DPE1750',
    ]);
  });

  it('names a new or building-wide latest apartment DPE as today', () => {
    show(
      withCollective({
        latestApartmentDiagnosis: {
          issuedOn: '2024-05-24',
          energyLabel: 'C',
          climateLabel: 'C',
          livingArea: null,
          isNew: true,
          scope: 'building',
          details: emptyDetails,
        },
      }),
    );

    expect(energyRows('Le diagnostic').slice(1, 3)).toEqual([
      'Dernier DPE d’appartementDPE de logement neuf du 24/05/2024DPE du bâtiment : aucun DPE n’est publié pour cette adresse, celui-ci a été établi pour une autre adresse du même bâtiment.',
      'Surface de cet appartementNon renseignée',
    ]);
  });

  it('leaves the latest apartment DPE out without an individual apartment DPE', () => {
    show(withCollective({ latestApartmentDiagnosis: null }));

    expect(energyRows('Le diagnostic')).toEqual([
      'Appartements diagnostiqués6 appartements, de 62 à 223 m²',
    ]);
  });
});

describe('DwellingSheet of a building with one surface or none', () => {
  afterEach(afterEachTest);

  it('writes a single surface once, in the singular', () => {
    show(
      withCollective({
        apartmentAreas: { min: 105, max: 105, count: 1 },
        apartmentLabels: {
          total: 1,
          energy: labelCounts({ D: 1 }),
          climate: labelCounts({ C: 1 }),
        },
      }),
    );

    expect(headLine()).toBe(
      'Immeuble de 24 logements, logement de 105 m², construit en 1750, quartier Saint-Rome, Toulouse',
    );
    expect(
      screen.getByText(
        '1 appartement a un diagnostic publié, sur les 24 logements de l’immeuble. Il fait 105 m².',
      ),
    ).toBeDefined();
    expect(rowTexts(ENERGY)[3]).toBe('D1 appartement');
    expect(
      within(energyBlock()).getByText(
        'Étiquette énergie D : 1 appartement diagnostiqué',
      ),
    ).toBeDefined();
    expect(energyRows('Le diagnostic')[0]).toBe(
      'Appartements diagnostiqués1 appartement, 105 m²',
    );
  });

  it('says the surface is missing without one', () => {
    show(withCollective({ apartmentAreas: null }));

    expect(headLine()).toBe(
      'Immeuble de 24 logements, construit en 1750, quartier Saint-Rome, Toulouse',
    );
    expect(
      screen.getByText(
        /^6 appartements ont un diagnostic publié, sur les 24 logements de l’immeuble\.$/,
      ),
    ).toBeDefined();
    expect(energyRows('Le diagnostic')[0]).toBe(
      'Appartements diagnostiqués6 appartements, surface non renseignée',
    );
  });

  it.each([
    [
      { min: 55, max: 55, count: 1 },
      'Le seul appartement dont la surface est connue fait 55 m².',
    ],
    [
      { min: 62, max: 223, count: 3 },
      'Les 3 appartements dont la surface est connue font de 62 à 223 m².',
    ],
    [
      { min: 105, max: 105, count: 2 },
      'Les 2 appartements dont la surface est connue font 105 m².',
    ],
  ] as const)(
    'limits the description to the apartments with a known surface (%o)',
    (apartmentAreas, sentence) => {
      show(withCollective({ apartmentAreas }));
      expect(
        screen.getByText(
          `6 appartements ont un diagnostic publié, sur les 24 logements de l’immeuble. ${sentence}`,
        ),
      ).toBeDefined();
    },
  );
});
