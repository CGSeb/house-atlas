import { describe, expect, it } from 'vitest';
import {
  type DrawingLegend,
  type LegendEdge,
  type LegendItem,
  legendsFit,
  pastillePosition,
  sectionsOf,
} from './drawing-legends';

function legend(
  id: string,
  name: string,
  value: string,
  place: { x: number; y: number; edge: LegendEdge },
): DrawingLegend {
  return {
    id,
    name,
    value,
    explanation: `Explication ${name}`,
    place,
    phonePoint: { x: 0.5, y: 10 },
  };
}

const RENOVATION: LegendItem[] = [
  legend('patrimoine', 'Patrimoine', 'Aucune protection repérée', {
    x: 0.11,
    y: 30,
    edge: 'left',
  }),
  legend('solaire', 'Solaire thermique', 'Favorable', {
    x: 0.65,
    y: 60,
    edge: 'left',
  }),
  legend('sondes', 'Géothermie sur sondes', 'Favorable', {
    x: 0.37,
    y: 380,
    edge: 'right',
  }),
  legend('reseau', 'Réseau de chaleur', 'Aucun repéré près d’ici', {
    x: 0.89,
    y: 380,
    edge: 'right',
  }),
  legend('nappe', 'Géothermie sur nappe', 'Favorable', {
    x: 0.89,
    y: 520,
    edge: 'right',
  }),
];

const CLOSE_PAIR: LegendItem[] = [
  legend('gauche', 'Inondation', 'Par une crue lente', {
    x: 0.4,
    y: 100,
    edge: 'top',
  }),
  legend('droite', 'Rupture de barrage', 'Risque recensé', {
    x: 0.6,
    y: 100,
    edge: 'top',
  }),
];

const STACKED: LegendItem[] = [
  legend('haut', 'Radon', '1, faible', { x: 0.5, y: 100, edge: 'bottom' }),
  legend('bas', 'Sismicité', 'Zone 1, très faible', {
    x: 0.5,
    y: 90,
    edge: 'top',
  }),
];

describe('legendsFit', () => {
  it.each([960, 1280, 1600])(
    'finds no overlap in a well-spread drawing at %i px',
    (width) => {
      expect(legendsFit(RENOVATION, width)).toBe(true);
    },
  );

  it.each([960, 1280, 1600])(
    'finds two legends drawn on top of each other at %i px',
    (width) => {
      expect(legendsFit(STACKED, width)).toBe(false);
    },
  );

  it('gives the same answer at every width for legends inside the window', () => {
    for (const width of [960, 1280, 1600]) {
      expect(legendsFit(CLOSE_PAIR, width)).toBe(true);
    }
  });

  it.each([
    ['left', 0.05],
    ['right', 0.95],
  ] as const)(
    'refuses a legend cut by the %s edge of a 960 px window',
    (edge, x) => {
      const items = [legend('bord', 'Sol', 'Argile', { x, y: 100, edge })];
      expect(legendsFit(items, 960)).toBe(false);
      expect(legendsFit(items, 1280)).toBe(true);
    },
  );

  it('keeps legends inside the 1 200 px frame in a wider window', () => {
    const items = [
      legend('dehors', 'Sol', 'Argile', { x: 1.02, y: 100, edge: 'right' }),
    ];
    expect(legendsFit(items, 1600)).toBe(false);
  });

  it('estimates by excess, counting the lines a long value wraps on', () => {
    const long = legend(
      'long',
      'Réseau de chaleur urbain le plus proche',
      'Aucun réseau de chaleur repéré à moins de cinq cents mètres',
      { x: 0.5, y: 100, edge: 'bottom' },
    );
    const below = legend('dessous', 'Sol', 'Argile', {
      x: 0.5,
      y: 1,
      edge: 'top',
    });
    expect(
      legendsFit([long, { ...below, place: { ...below.place, y: 101 } }], 1280),
    ).toBe(true);
    expect(
      legendsFit([long, { ...below, place: { ...below.place, y: 99 } }], 1280),
    ).toBe(false);
    expect(
      legendsFit(
        [long, { ...below, place: { x: 0.5, y: -90, edge: 'top' } }],
        1280,
      ),
    ).toBe(false);
  });

  it('counts a legend whose value wraps as the full legend width', () => {
    const wrapped = legend(
      'nappe',
      'Nom',
      'Défavorable, la nappe est trop profonde',
      { x: 0.2, y: 100, edge: 'left' },
    );
    const beside = (x: number) =>
      legend('sol', 'Sol', 'Argile', { x, y: 100, edge: 'left' });
    expect(legendsFit([wrapped, beside(0.2 + 249 / 1200)], 1200)).toBe(false);
    expect(legendsFit([wrapped, beside(0.2 + 200 / 1200)], 1200)).toBe(false);
    expect(legendsFit([wrapped, beside(0.2 + 251 / 1200)], 1200)).toBe(true);
  });

  it.each(['\u00a0', '\u202f'])(
    'does not wrap on a non-breaking space (%j)',
    (space) => {
      const box = (joint: string) =>
        legend(
          'prix',
          'Prix',
          `aaaaaaaaaa bbbbbbbb${joint}cccccccc dddddddddd`,
          {
            x: 0.5,
            y: 0,
            edge: 'top',
          },
        );
      const under = legend('sous', 'Sous', 'Rien', {
        x: 0.5,
        y: 90,
        edge: 'top',
      });
      expect(legendsFit([box(' '), under], 1280)).toBe(true);
      expect(legendsFit([box(space), under], 1280)).toBe(false);
    },
  );

  it('counts the scrollbar that narrows a 960 px window', () => {
    const at = (x: number) => [
      legend('bord', 'Sol', 'Argile', { x, y: 100, edge: 'left' }),
    ];
    expect(legendsFit(at(0.1), 960)).toBe(false);
    expect(legendsFit(at(0.105), 960)).toBe(false);
    expect(legendsFit(at(0.11), 960)).toBe(true);
  });

  it('breaks a word longer than a legend over several lines', () => {
    const word = legend(
      'mot',
      'Nom',
      'Anticonstitutionnellementissimementextraordinairement',
      {
        x: 0.5,
        y: 0,
        edge: 'top',
      },
    );
    const under = legend('sous', 'Sous', 'Rien', {
      x: 0.5,
      y: 100,
      edge: 'top',
    });
    expect(legendsFit([word, under], 1280)).toBe(false);
    expect(
      legendsFit([word, { ...under, place: { ...under.place, y: 130 } }], 1280),
    ).toBe(true);
  });

  it('refuses a group title that meets a legend or leaves the window', () => {
    const group = (x: number, y: number) => ({
      title: 'Ce qu’on sait à l’adresse',
      place: { x, y },
      phonePlace: { x: 0, y: 0 },
    });
    expect(legendsFit([group(0.4, 100), ...RENOVATION], 960)).toBe(true);
    expect(legendsFit([group(0.11, 30), ...RENOVATION], 960)).toBe(false);
    expect(legendsFit([group(0.05, 200), ...RENOVATION], 960)).toBe(false);
    expect(legendsFit([group(0.05, 200), ...RENOVATION], 1280)).toBe(true);
  });
});

describe('sectionsOf', () => {
  it('numbers the legends across groups and uses their long names', () => {
    const sections = sectionsOf([
      {
        ...legend('a', 'A', '1', { x: 0, y: 0, edge: 'top' }),
        longName: 'Long A',
      },
      { title: 'Groupe', place: { x: 0, y: 0 }, phonePlace: { x: 0, y: 0 } },
      legend('b', 'B', '2', { x: 0, y: 0, edge: 'top' }),
    ]);
    expect(
      sections.map(({ title, rows }) => [
        title,
        rows.map(({ name, number }) => `${number ?? 0} ${name}`),
      ]),
    ).toEqual([
      [undefined, ['1 Long A']],
      ['Groupe', ['2 B']],
    ]);
  });
});

describe('pastillePosition', () => {
  it('follows the drawing, centred at 390 px whatever the window width', () => {
    expect(pastillePosition({ x: 0.2, y: 120 }, 300).left).toBe(
      'clamp(14px, calc(50% + -117px), calc(100% - 14px))',
    );
  });

  it('keeps the pastille inside the phone frame', () => {
    expect(pastillePosition({ x: 1.4, y: 900 }, 300)).toEqual({
      left: 'clamp(14px, calc(50% + 181px), calc(100% - 14px))',
      top: 286,
    });
    expect(pastillePosition({ x: 0.5, y: -5 }, 300).top).toBe(14);
    expect(pastillePosition({ x: 0.5, y: 120 }, 300).top).toBe(120);
  });

  it('follows the drawing in the 1 200 px frame', () => {
    expect(pastillePosition({ x: 0.75, y: 120 }, 620, 1200).left).toBe(
      'clamp(14px, calc(50% + 300px), calc(100% - 14px))',
    );
    expect(pastillePosition({ x: 1.4, y: 900 }, 620, 1200).top).toBe(606);
  });
});
