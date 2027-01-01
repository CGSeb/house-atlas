import type { Dwelling, DwellingBuildingDetails } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { alsaceLorraine } from '../../../../test/collective-fixtures';
import {
  florealDwelling,
  florealDiagnosis,
  withoutDiagnosis,
  stubSheetApi,
  type SheetAnswers,
} from '../../../../test/dwelling-fixtures';
import { DwellingSheet } from './dwelling-sheet';

function show(
  dwelling: Dwelling = florealDwelling,
  answers: SheetAnswers = {},
) {
  stubSheetApi(answers);
  render(<DwellingSheet dwelling={dwelling} />);
  return within(screen.getByRole('tabpanel'));
}
function details(
  change: Partial<DwellingBuildingDetails>,
  base = florealDwelling,
) {
  if (!base.buildingDetails) throw new Error('Missing fixture');
  return { ...base, buildingDetails: { ...base.buildingDetails, ...change } };
}
const choose = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const title = (name: string) => screen.getByRole('heading', { name, level: 3 });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

it('opens #maison with five markers, the third pressed, and follows its link', () => {
  window.history.replaceState(null, '', '#maison');
  const panel = show();
  expect(
    panel.getAllByRole('button').map((button) => button.textContent),
  ).toEqual(['Le toit', 'Les murs', 'Dedans', 'La rue', 'Le sol']);
  expect(
    panel.getByRole('button', { name: 'Dedans', pressed: true }),
  ).toBeDefined();
  expect(title('79 m², étiquette D')).toBeDefined();
  expect(
    panel.getByText('Étiquette climat : D. Selon le diagnostic du 18/04/2023.'),
  ).toBeDefined();
  expect(
    panel.getByText('Source : DPE – ADEME, données récupérées le 18/11/2026'),
  ).toBeDefined();
  expect(screen.queryByText('Transport le plus proche')).toBeNull();
  fireEvent.click(panel.getByRole('link', { name: 'Ouvrir l’onglet Énergie' }));
  expect(screen.getByRole('tabpanel', { name: 'Énergie' })).toBeDefined();
});

it.each([
  [null, 'C', 'Étiquette C'],
  [79, null, '79 m²'],
  [null, null, 'Étiquette non renseignée'],
] as const)(
  'handles area %s and label %s without a date or climate label',
  (livingArea, energyLabel, value) => {
    const panel = show({
      ...florealDwelling,
      diagnosis: {
        ...florealDiagnosis,
        livingArea,
        energyLabel,
        climateLabel: null,
        issuedOn: null,
      },
    });
    expect(title(value)).toBeDefined();
    expect(panel.getByText('DPE non daté.')).toBeDefined();
    expect(panel.queryByText(/Étiquette climat/)).toBeNull();
  },
);

it('describes the roof and the grouped walls and links to the building', () => {
  const panel = show();
  choose('Le toit');
  expect(title('Tuiles')).toBeDefined();
  expect(
    panel.getByText('La maison a 2 niveaux : un rez-de-chaussée et un étage.'),
  ).toBeDefined();
  expect(
    panel.getByText('Source : BDNB (CSTB), données récupérées le 18/11/2026'),
  ).toBeDefined();
  choose('Les murs');
  expect(title('Aggloméré (parpaings) et béton, 2000')).toBeDefined();
  expect(
    panel.getByText(
      'Environ 3 m de haut. Le bâtiment fait partie d’un ensemble de 3 bâtiments accolés.',
    ),
  ).toBeDefined();
  expect(
    panel.getByRole('link', { name: 'Ouvrir l’onglet Bâtiment' }),
  ).toHaveProperty('hash', '#batiment');
});

it('cites the DPE when its year completes the walls', () => {
  const panel = show(
    details({
      wallMaterials: ['concrete', 'brick'],
      constructionYear: null,
      usage: 'tertiary',
      roofMaterials: ['other'],
    }),
  );
  choose('Les murs');
  expect(title('Béton et briques, 2000')).toBeDefined();
  expect(
    panel.getByText(/^Sources : BDNB \(CSTB\), DPE – ADEME/),
  ).toBeDefined();
  choose('Le toit');
  expect(title('Autre matériau')).toBeDefined();
  expect(panel.getByText(/^Le bâtiment a 2 niveaux/)).toBeDefined();
});

it('omits missing materials, levels and heights', () => {
  const panel = show({
    ...details({
      levelCount: null,
      wallMaterials: [],
      roofMaterials: [],
      constructionYear: null,
      height: null,
      groupBuildingCount: 1,
    }),
    constructionYear: null,
  });
  choose('Le toit');
  expect(title('Matériau non renseigné')).toBeDefined();
  expect(panel.getByText('Nombre de niveaux non renseigné.')).toBeDefined();
  choose('Les murs');
  expect(title('Matériau non renseigné')).toBeDefined();
  expect(panel.queryByText(/de haut|accolés/)).toBeNull();
});

it.each([
  [withoutDiagnosis, 'Aucun bâtiment rattaché'],
  [{ ...florealDwelling, buildingDetails: null }, 'Aucune donnée de la BDNB'],
] as const)(
  'explains absent building information for $address.label',
  (dwelling, value) => {
    show(dwelling);
    expect(
      title(dwelling.diagnosis ? '79 m², étiquette D' : 'Aucun DPE publié'),
    ).toBeDefined();
    for (const marker of ['Le toit', 'Les murs']) {
      choose(marker);
      expect(title(value)).toBeDefined();
    }
  },
);

it('draws the known apartments and switches to apartment prices', async () => {
  const panel = show(alsaceLorraine);
  expect(
    screen.getByRole('tab', { name: 'L’immeuble', selected: true }),
  ).toBeDefined();
  expect(
    screen
      .getByRole('tabpanel')
      .querySelectorAll('[class~="min-[960px]:hidden"] [data-part=cell]'),
  ).toHaveLength(24);
  expect(panel.getByText(/^Sources : DPE – ADEME, BDNB/)).toBeDefined();
  choose('Le toit');
  expect(
    panel.getByText('L’immeuble a 5 niveaux : un rez-de-chaussée et 4 étages.'),
  ).toBeDefined();
  expect(
    await panel.findByText(
      'Dans le quartier, un appartement se vend 3 380 € le m² (médiane de 145 ventes, DVF 2021-2025).',
    ),
  ).toBeDefined();
});

it.each([
  [null, null, 16],
  [null, 1, 6],
  [null, 5, 20],
  [120, 8, 80],
] as const)(
  'draws %s homes over %s levels',
  (dwellingCount, levelCount, cells) => {
    show(details({ dwellingCount, levelCount }, alsaceLorraine));
    expect(
      screen
        .getByRole('tabpanel')
        .querySelectorAll('[class~="min-[960px]:hidden"] [data-part=cell]'),
    ).toHaveLength(cells);
  },
);
