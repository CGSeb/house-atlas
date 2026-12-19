import { describe, expect, it } from 'vitest';
import {
  type DrawingLegend,
  type LegendEdge,
  type LegendItem,
  legendsOverlap,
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
    x: 0.08,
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
    x: 0.97,
    y: 380,
    edge: 'right',
  }),
  legend('nappe', 'Géothermie sur nappe', 'Favorable', {
    x: 0.97,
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

describe('legendsOverlap', () => {
  it.each([960, 1280, 1600])(
    'finds no overlap in a well-spread drawing at %i px',
    (width) => {
      expect(legendsOverlap(RENOVATION, width)).toBe(false);
    },
  );

  it.each([960, 1280, 1600])(
    'finds two legends drawn on top of each other at %i px',
    (width) => {
      expect(legendsOverlap(STACKED, width)).toBe(true);
    },
  );

  it('depends on the window width up to the 1 200 px frame', () => {
    expect(legendsOverlap(CLOSE_PAIR, 960)).toBe(true);
    expect(legendsOverlap(CLOSE_PAIR, 1280)).toBe(false);
    expect(legendsOverlap(CLOSE_PAIR, 1600)).toBe(false);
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
      legendsOverlap(
        [long, { ...below, place: { ...below.place, y: 101 } }],
        1280,
      ),
    ).toBe(false);
    expect(
      legendsOverlap(
        [long, { ...below, place: { ...below.place, y: 99 } }],
        1280,
      ),
    ).toBe(true);
    expect(
      legendsOverlap(
        [long, { ...below, place: { x: 0.5, y: -90, edge: 'top' } }],
        1280,
      ),
    ).toBe(true);
  });

  it('counts a legend whose value wraps as the full legend width', () => {
    const wrapped = legend(
      'nappe',
      'Nom',
      'Défavorable, la nappe est trop profonde',
      { x: 0, y: 100, edge: 'left' },
    );
    const beside = (x: number) =>
      legend('sol', 'Sol', 'Argile', { x, y: 100, edge: 'left' });
    expect(legendsOverlap([wrapped, beside(249 / 1200)], 1200)).toBe(true);
    expect(legendsOverlap([wrapped, beside(200 / 1200)], 1200)).toBe(true);
    expect(legendsOverlap([wrapped, beside(251 / 1200)], 1200)).toBe(false);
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
    expect(legendsOverlap([word, under], 1280)).toBe(true);
    expect(
      legendsOverlap(
        [word, { ...under, place: { ...under.place, y: 130 } }],
        1280,
      ),
    ).toBe(false);
  });

  it('ignores group titles', () => {
    const group = {
      title: 'Ce qu’on sait à l’adresse',
      place: { x: 0.4, y: 100 },
      phonePlace: { x: 0, y: 0 },
    };
    expect(legendsOverlap([group, ...RENOVATION], 1280)).toBe(false);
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
  it('keeps the pastille inside the phone frame', () => {
    expect(pastillePosition({ x: 1.4, y: 900 }, 300)).toEqual({
      left: 'clamp(14px, 140%, calc(100% - 14px))',
      top: 286,
    });
    expect(pastillePosition({ x: 0.5, y: -5 }, 300).top).toBe(14);
    expect(pastillePosition({ x: 0.5, y: 120 }, 300).top).toBe(120);
  });
});
