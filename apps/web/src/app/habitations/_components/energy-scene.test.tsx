import { boxesFit, legendsFit } from '@/lib/drawing-legends';
import {
  alsaceCollective,
  labelCounts,
} from '../../../../test/collective-fixtures';
import { details } from '../../../../test/permit-reading';
import { energyScene } from './energy-scene';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { florealDiagnosis } from '../../../../test/dwelling-fixtures';
import { showEnergy } from '../../../../test/energy-block-reading';

afterEach(cleanup);

it('opens on the roof and explains each part of the house', () => {
  const block = showEnergy(florealDiagnosis);
  expect(
    within(block).getByRole('button', {
      name: /Toit Très bonne isolation/,
      pressed: true,
    }),
  ).toBeDefined();
  for (const [name, explanation] of [
    [/Toit Très bonne isolation/, 'La couche jaune sous le toit.'],
    [/Murs Isolation insuffisante/, 'La couche jaune le long des murs.'],
    [/Fenêtres Bonne isolation/, 'Les fenêtres, vues dans l’épaisseur du mur.'],
    [
      /Plancher bas Isolation moyenne/,
      'La couche jaune sous le rez-de-chaussée.',
    ],
  ] as const) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(
      screen.getByText(
        explanation +
          ' Le diagnostic note chaque paroi sur quatre niveaux : insuffisante, moyenne, bonne, très bonne.',
      ),
    ).toBeDefined();
  }
  fireEvent.click(
    screen.getByRole('button', { name: /Ventilation VMC simple flux/ }),
  );
  expect(
    screen.getByText(
      'La façon dont l’air du logement est renouvelé. Le dessin est une illustration.',
    ),
  ).toBeDefined();
  fireEvent.click(
    screen.getByRole('button', { name: /Chauffage et eau chaude Au gaz/ }),
  );
  expect(
    screen.getByText(
      'Le chauffage et l’eau chaude ont la même énergie. Le dessin est une illustration.',
    ),
  ).toBeDefined();
});

const apartments = (total: number, energy: ReturnType<typeof labelCounts>) => ({
  ...alsaceCollective,
  apartmentAreas: null,
  apartmentLabels: { total, energy, climate: labelCounts({}) },
});
const three = apartments(3, labelCounts({ D: 1, F: 2 }));

it.each([
  [30, 5, 30, '3 appartements ont un diagnostic publié, sur 30 logements.'],
  [null, 5, 20, '3 appartements ont un diagnostic publié.'],
  [null, null, 16, '3 appartements ont un diagnostic publié.'],
  [1, null, 16, '3 appartements ont un diagnostic publié.'],
] as const)(
  'uses the header count %s and %s levels',
  (dwellingCount, levelCount, cells, text) => {
    const block = showEnergy(null, {
      collective: three,
      buildingDetails: { ...details, dwellingCount, levelCount },
    });
    expect(
      screen.getByRole('button', {
        name: /Logements diagnostiqués 1 D, 2 F/,
        pressed: true,
      }),
    ).toBeDefined();
    expect(
      screen.getByText(
        text +
          ' Leur place dans l’immeuble n’est pas connue : le dessin est une illustration.',
      ),
    ).toBeDefined();
    expect(block.querySelectorAll('[data-part="cell"]')).toHaveLength(cells);
    expect(
      [...block.querySelectorAll('[data-part="labelled-cell"]')].map(
        (cell) => cell.textContent,
      ),
    ).toEqual(['D', 'F', 'F']);
    expect(block.querySelectorAll('[data-part="window"]')).toHaveLength(
      (levelCount ?? 4) * 2,
    );
  },
);

it('shows one unlabelled apartment without inventing a letter', () => {
  showEnergy(null, {
    collective: apartments(1, labelCounts({})),
    buildingDetails: { ...details, dwellingCount: 30 },
  });
  expect(
    screen.getByRole('button', {
      name: /Logements diagnostiqués Étiquette non renseignée/,
    }),
  ).toBeDefined();
  expect(
    screen.getByText(
      '1 appartement a un diagnostic publié, sur 30 logements. Sa place dans l’immeuble n’est pas connue : le dessin est une illustration. 1 sans étiquette.',
    ),
  ).toBeDefined();
});

it('preserves the full numbers but scales the building including rare labels', () => {
  const block = showEnergy(null, {
    collective: apartments(90, labelCounts({ A: 1, D: 59, F: 30 })),
    buildingDetails: { ...details, dwellingCount: 120 },
  });
  expect(
    screen.getByRole('button', {
      name: /Logements diagnostiqués 1 A, 59 D, 30 F/,
    }),
  ).toBeDefined();
  expect(
    screen.getByText(
      /90 appartements ont un diagnostic publié, sur 120 logements.*Le dessin en montre 80\./,
    ),
  ).toBeDefined();
  expect(block.querySelectorAll('[data-part="cell"]')).toHaveLength(80);
  const letters = [
    ...block.querySelectorAll('[data-part="labelled-cell"]'),
  ].map((cell) => cell.textContent);
  expect(letters).toEqual([
    'A',
    ...Array.from({ length: 39 }, () => 'D'),
    ...Array.from({ length: 20 }, () => 'F'),
  ]);
});

it.each([
  [
    'electricity',
    'gas',
    'individual',
    'À l’électricité, individuel',
    'Chauffage à l’électricité, eau chaude au gaz.',
  ],
  [
    'heatNetwork',
    'wood',
    'mixed',
    'Par un réseau de chaleur, individuel et collectif',
    'Chauffage par un réseau de chaleur, eau chaude au bois.',
  ],
  [
    'wood',
    null,
    null,
    'Au bois',
    'L’énergie de l’eau chaude n’est pas renseignée.',
  ],
  [
    'fuelOil',
    'electricity',
    null,
    'Au fioul',
    'Chauffage au fioul, eau chaude à l’électricité.',
  ],
  [
    'lpg',
    'lpg',
    null,
    'Au gaz en citerne ou en bouteille',
    'Le chauffage et l’eau chaude ont la même énergie.',
  ],
  [
    'other',
    'other',
    null,
    'Avec une autre énergie',
    'Deux énergies que le diagnostic ne précise pas.',
  ],
  [
    null,
    'electricity',
    'collective',
    'Énergie non renseignée, collectif',
    'Eau chaude à l’électricité. L’énergie du chauffage n’est pas renseignée.',
  ],
] as const)('explains %s heating with %s hot water', (...args) => {
  const [energy, hotWaterEnergy, system, value, explanation] = args;
  showEnergy({
    ...florealDiagnosis,
    details: {
      ...florealDiagnosis.details,
      heating: { energy, system },
      hotWaterEnergy,
    },
  });
  const button = screen.getByRole('button', {
    name: /Chauffage et eau chaude/,
  });
  expect(button.textContent).toContain(value);
  fireEvent.click(button);
  expect(
    screen.getByText(explanation + ' Le dessin est une illustration.'),
  ).toBeDefined();
});

it('explains every missing value without describing an illustration', () => {
  showEnergy(null, { collective: alsaceCollective });
  for (const button of screen.getAllByRole('button', {
    name: /non renseigné/i,
  })) {
    fireEvent.click(button);
    expect(
      screen.getByText('Ce diagnostic ne donne pas cette information.'),
    ).toBeDefined();
  }
});

it.each([960, 1280, 1600])('fits the longest legends at %i px', (width) => {
  const { items } = energyScene({
    details: {
      ...florealDiagnosis.details,
      heating: { energy: 'lpg', system: 'mixed' },
      ventilation: 'naturalDuct',
    },
    letter: null,
    buildingDetails: null,
    collective: apartments(
      700000,
      labelCounts({
        A: 100000,
        B: 100000,
        C: 100000,
        D: 100000,
        E: 100000,
        F: 100000,
        G: 100000,
      }),
    ),
  });
  expect(legendsFit(items, width)).toBe(true);
});

it('separates the phone pastilles even in a short or fully diagnosed building', () => {
  for (const levelCount of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, null]) {
    for (const collective of [
      three,
      null,
      apartments(30, labelCounts({ A: 30 })),
    ]) {
      const { items } = energyScene({
        details: florealDiagnosis.details,
        letter: null,
        buildingDetails: { ...details, levelCount, dwellingCount: 30 },
        collective,
      });
      const boxes = items.map(({ phonePoint: { x, y } }) => {
        const cx = Math.min(Math.max(x * 390, 14), 346);
        const cy = Math.min(Math.max(y, 14), 296);
        return { left: cx - 14, right: cx + 14, top: cy - 14, bottom: cy + 14 };
      });
      expect(boxesFit(boxes, 0, 360)).toBe(true);
    }
  }
});
