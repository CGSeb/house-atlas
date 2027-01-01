import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { DrawingPoint } from '@/lib/cross-section';
import {
  FIRST_TAB_FRAMES,
  FirstTabScene,
  type SceneBuilding,
  type SceneFraming,
  firstTabScenePoints,
} from './first-tab-scene';

const PASTILLE = 28;

const BUILDINGS: [string, SceneBuilding][] = [
  ['a house', { kind: 'house' }],
  ['a building of 4 dwellings', { kind: 'building', dwellings: 4 }],
  ['a building of 30 dwellings', { kind: 'building', dwellings: 30 }],
  [
    'a building of 30 dwellings on 5 levels',
    { kind: 'building', dwellings: 30, levels: 5 },
  ],
  ['a building of 80 dwellings', { kind: 'building', dwellings: 80 }],
  [
    'a building of 80 dwellings on 10 levels',
    { kind: 'building', dwellings: 80, levels: 10 },
  ],
  ['a building of 1 dwelling', { kind: 'building', dwellings: 1 }],
  ['a building without dwellings', { kind: 'building', dwellings: 0 }],
];

const FRAMINGS: SceneFraming[] = ['wide', 'phone'];

const CASES = BUILDINGS.flatMap(([name, building]) =>
  FRAMINGS.map((framing) => [name, framing, building] as const),
);

const parts = (container: HTMLElement, selector: string) => [
  ...container.querySelectorAll<SVGElement | HTMLElement>(selector),
];

function pastillesMeet(
  a: DrawingPoint,
  b: DrawingPoint,
  frameWidth: number,
): boolean {
  return (
    Math.abs(a.x - b.x) * frameWidth < PASTILLE &&
    Math.abs(a.y - b.y) < PASTILLE
  );
}

describe('the first tab scene', () => {
  afterEach(cleanup);

  it.each(FRAMINGS)(
    'draws the open furnished house on the grass and two soil layers, %s',
    (framing) => {
      const { container } = render(
        <FirstTabScene building={{ kind: 'house' }} framing={framing} />,
      );

      expect(parts(container, '[data-drawing=open-house]')).toHaveLength(1);
      expect(parts(container, '[data-drawing=open-building]')).toHaveLength(0);
      expect(
        parts(container, '[data-drawing=open-house] [data-part=furniture]'),
      ).toHaveLength(1);
      expect(parts(container, '[data-part=grass]')).toHaveLength(1);
      expect(parts(container, '[data-part=soil]')).toHaveLength(2);
      expect(parts(container, '[data-part=cracks]')).toHaveLength(0);
    },
  );

  it.each(FRAMINGS)('cracks the soil only when asked, %s', (framing) => {
    const { container } = render(
      <FirstTabScene building={{ kind: 'house' }} framing={framing} cracks />,
    );

    expect(parts(container, '[data-part=cracks]')).toHaveLength(1);
    expect(parts(container, '[data-part=soil]')).toHaveLength(2);
  });

  it.each([
    [4, undefined, 4],
    [30, undefined, 30],
    [30, 5, 30],
    [80, undefined, 80],
  ] as const)(
    'draws the open furnished building with %i cells (levels %s)',
    (dwellings, levels, cells) => {
      const { container } = render(
        <FirstTabScene
          building={{ kind: 'building', dwellings, levels }}
          framing="wide"
        />,
      );

      expect(parts(container, '[data-drawing=open-building]')).toHaveLength(1);
      expect(parts(container, '[data-drawing=open-house]')).toHaveLength(0);
      expect(parts(container, '[data-part=cell]')).toHaveLength(cells);
      expect(
        parts(container, '[data-part=cell] [data-part=furniture]').length,
      ).toBeGreaterThan(0);
      expect(parts(container, '[data-part=soil]')).toHaveLength(2);
    },
  );

  it('lays the cells on the levels it receives', () => {
    const levelsOf = (levels: number) => {
      const { container } = render(
        <FirstTabScene
          building={{ kind: 'building', dwellings: 30, levels }}
          framing="wide"
        />,
      );
      const tops = new Set(
        parts(container, '[data-part=cell] > rect:first-child').map((cell) =>
          cell.getAttribute('y'),
        ),
      );
      cleanup();
      return tops.size;
    };

    expect(levelsOf(5)).toBe(5);
    expect(levelsOf(3)).toBe(3);
  });

  it('keeps the whole building inside the frame height, however many levels', () => {
    for (const framing of FRAMINGS) {
      const frame = FIRST_TAB_FRAMES[framing];
      const points = firstTabScenePoints(
        { kind: 'building', dwellings: 80, levels: 10 },
        framing,
      );
      expect(points.roof.y).toBeGreaterThan(0);
      expect(points.roof.y).toBeLessThan(frame.ground);
    }
  });

  it('writes the line name on the stop sign', () => {
    const { container } = render(
      <FirstTabScene building={{ kind: 'house' }} framing="wide" line="72" />,
    );

    const sign = container.querySelector('[data-drawing=stop-sign]');
    expect(sign?.textContent).toBe('72');
  });

  it.each([undefined, ''])(
    'leaves the stop sign blank without a line (%j)',
    (line) => {
      const { container } = render(
        <FirstTabScene
          building={{ kind: 'house' }}
          framing="phone"
          line={line}
        />,
      );

      const sign = container.querySelector('[data-drawing=stop-sign]');
      expect(sign).not.toBeNull();
      expect(sign?.querySelector('[data-part=stop]')).not.toBeNull();
      expect(sign?.textContent).toBe('');
    },
  );

  it.each(FRAMINGS)(
    'keeps each frame at its own width and height, %s',
    (framing) => {
      const frame = FIRST_TAB_FRAMES[framing];
      const { container } = render(
        <FirstTabScene building={{ kind: 'house' }} framing={framing} />,
      );

      const svg = container.querySelector('svg');
      expect(svg?.getAttribute('viewBox')).toBe(
        `0 0 ${frame.width} ${frame.height}`,
      );
    },
  );

  it('keeps the stop sign of a five character line inside a 360 px phone', () => {
    const frame = FIRST_TAB_FRAMES.phone;
    const { container } = render(
      <FirstTabScene
        building={{ kind: 'house' }}
        framing="phone"
        line="12345"
      />,
    );

    const plate = container.querySelector('[data-part=stop]');
    const plateWidth = Number(plate?.getAttribute('width'));
    const hidden = (frame.width - 360) / 2;
    const half = (plateWidth / 2) * frame.stop.scale;
    expect(plateWidth).toBeGreaterThan(0);
    expect(frame.stop.x + half).toBeLessThanOrEqual(frame.width - hidden);
    expect(frame.stop.x - half).toBeGreaterThanOrEqual(hidden);
  });
});

describe('the points of the first tab scene', () => {
  it.each(CASES)(
    'gives the roof, the walls, a room, the stop and the soil for %s, %s',
    (_, framing, building) => {
      const frame = FIRST_TAB_FRAMES[framing];
      const points = firstTabScenePoints(building, framing);

      expect(Object.keys(points)).toEqual([
        'roof',
        'wall',
        'room',
        'stop',
        'soil',
      ]);
      for (const point of Object.values(points)) {
        expect(point.x).toBeGreaterThan(0);
        expect(point.x).toBeLessThan(1);
        expect(point.y).toBeGreaterThan(0);
        expect(point.y).toBeLessThan(frame.height);
      }
      expect(points.roof.y).toBeLessThan(points.room.y);
      expect(points.room.y).toBeLessThan(frame.ground);
      expect(points.stop.y).toBeLessThan(frame.ground);
      expect(points.stop.x).toBeGreaterThan(points.wall.x);
      expect(points.soil.y).toBeGreaterThan(frame.ground);
    },
  );

  it.each(CASES)(
    'puts no pastille over another for %s, %s',
    (_, framing, building) => {
      const { width } = FIRST_TAB_FRAMES[framing];
      const points = Object.entries(firstTabScenePoints(building, framing));

      const meeting = points.flatMap(([name, point], index) =>
        points
          .slice(index + 1)
          .filter(([, other]) => pastillesMeet(point, other, width))
          .map(([other]) => `${name}/${other}`),
      );
      expect(meeting).toEqual([]);
    },
  );

  it('points at a cell inside the building', () => {
    const points = firstTabScenePoints(
      { kind: 'building', dwellings: 30 },
      'wide',
    );

    expect(points.room.x).toBeGreaterThan(points.wall.x);
    expect(points.room.y).toBeGreaterThan(points.roof.y);
  });
});
