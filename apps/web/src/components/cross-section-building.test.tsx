import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { BASEMENT, BUILDING } from '@/lib/building-layout';
import { FRAME_WIDTH, type Placement } from '@/lib/cross-section';
import { CELL_LETTER_SIZE } from './building-cell';
import { ClosedBuilding, closedBuildingPoints } from './closed-building';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenBuilding, openBuildingPoints } from './open-building';

const PHONE_SCALE = 0.72;
const INNER_WIDTH = 2 * (BUILDING.halfWidth - BUILDING.wall);

function inFrame(piece: ReactNode, width: number = FRAME_WIDTH.wide) {
  return render(
    <CrossSectionScenery width={width} height={900} ground={640}>
      {piece}
    </CrossSectionScenery>,
  );
}

const parts = (container: HTMLElement, part: string) => [
  ...container.querySelectorAll<SVGElement>(`[data-part=${part}]`),
];

const number = (element: Element | undefined, name: string) =>
  Number(element?.getAttribute(name));

function cellRects(container: HTMLElement) {
  return parts(container, 'cell').map((cell) => {
    const rect = cell.querySelector('rect') ?? undefined;
    return {
      x: number(rect, 'x'),
      y: number(rect, 'y'),
      width: number(rect, 'width'),
    };
  });
}

function levelsOf(container: HTMLElement) {
  const byLevel = new Map<number, { x: number; width: number }[]>();
  for (const { x, y, width } of cellRects(container)) {
    byLevel.set(y, [...(byLevel.get(y) ?? []), { x, width }]);
  }
  return [...byLevel.entries()]
    .sort(([top], [other]) => other - top)
    .map(([, cells]) => cells);
}

describe('the open building', () => {
  afterEach(cleanup);

  it.each([
    [4, undefined, [4]],
    [22, 5, [4, 4, 4, 5, 5]],
    [30, 5, [6, 6, 6, 6, 6]],
    [80, undefined, [8, 8, 8, 8, 8, 8, 8, 8, 8, 8]],
  ])(
    'draws one cell per dwelling for %i dwellings on %s levels, ranged by level from the ground up',
    (dwellings, levels, expected) => {
      const { container } = inFrame(
        <OpenBuilding x={600} y={647} dwellings={dwellings} levels={levels} />,
      );

      expect(parts(container, 'cell')).toHaveLength(dwellings);
      expect(levelsOf(container).map((level) => level.length)).toEqual(
        expected,
      );
    },
  );

  it('fills the whole width of each level with its cells, inside the walls', () => {
    const { container } = inFrame(
      <OpenBuilding x={600} y={647} dwellings={22} levels={5} />,
    );

    for (const level of levelsOf(container)) {
      const first = level[0];
      const last = level.at(-1);
      expect(first?.x).toBe(-BUILDING.halfWidth + BUILDING.wall);
      expect((last?.x ?? 0) + (last?.width ?? 0)).toBeCloseTo(
        BUILDING.halfWidth - BUILDING.wall,
      );
      const widths = level.map(({ width }) => width);
      expect(Math.max(...widths)).toBeCloseTo(Math.min(...widths));
    }
    expect(parts(container, 'wall')).toHaveLength(1);
    expect(parts(container, 'roof')).toHaveLength(1);
  });

  it('closes the facade when it holds no dwelling', () => {
    const { container } = inFrame(
      <OpenBuilding x={600} y={647} dwellings={0} />,
    );

    expect(parts(container, 'cell')).toHaveLength(0);
    expect(parts(container, 'facade')).toHaveLength(1);
    expect(parts(container, 'window')).toHaveLength(12);
    expect(parts(container, 'roof')).toHaveLength(1);
  });

  it('furnishes every cell unless told to leave them empty', () => {
    const furnished = inFrame(<OpenBuilding x={600} y={647} dwellings={12} />);
    expect(parts(furnished.container, 'furniture')).toHaveLength(12);
    cleanup();

    const empty = inFrame(
      <OpenBuilding x={600} y={647} dwellings={12} furnished={false} />,
    );
    expect(parts(empty.container, 'furniture')).toHaveLength(0);
    expect(parts(empty.container, 'cell')).toHaveLength(12);
  });

  it('colors the cells it is given with their letter, in place of the furniture', () => {
    const { container } = inFrame(
      <OpenBuilding
        x={600}
        y={647}
        dwellings={30}
        levels={5}
        labels={[
          { cell: 7, letter: 'D' },
          { cell: 14, letter: 'G', scale: 'climate' },
          { cell: 30, letter: 'A' },
        ]}
      />,
    );

    expect(parts(container, 'labelled-cell')).toHaveLength(2);
    expect(parts(container, 'furniture')).toHaveLength(28);
    const d = screen.getByText('D');
    expect(d.style.fill).toBe('#000000');
    expect(d.parentElement?.querySelector<SVGElement>('rect')?.style.fill).toBe(
      '#f1e283',
    );
    expect(screen.getByText('G').style.fill).toBe('#ffffff');
    expect(screen.queryByText('A')).toBeNull();
  });

  it('keeps a letter readable at 390 px with 10 cells per level', () => {
    const { container } = inFrame(
      <OpenBuilding
        x={195}
        y={647}
        scale={PHONE_SCALE}
        dwellings={80}
        levels={8}
        furnished={false}
        labels={[{ cell: 0, letter: 'F' }]}
      />,
      FRAME_WIDTH.phone,
    );

    const letter = screen.getByText('F');
    const cell = cellRects(container)[0];
    const fontSize = number(letter, 'font-size');
    expect(levelsOf(container).every((level) => level.length === 10)).toBe(
      true,
    );
    expect(fontSize).toBe(CELL_LETTER_SIZE);
    expect(fontSize * PHONE_SCALE).toBeGreaterThanOrEqual(16);
    expect(cell?.width ?? 0).toBeGreaterThan(fontSize);
    expect(BUILDING.cellHeight).toBeGreaterThan(fontSize * 1.5);
    expect(
      2 * (BUILDING.halfWidth + BUILDING.roofOverhang) * PHONE_SCALE,
    ).toBeLessThanOrEqual(FRAME_WIDTH.phone);
    expect(2 * BASEMENT.halfWidth * PHONE_SCALE).toBeLessThanOrEqual(
      FRAME_WIDTH.phone,
    );
  });
});

describe('the closed building', () => {
  afterEach(cleanup);

  it('draws three levels of facade under a flat roof, without a basement', () => {
    const { container } = inFrame(<ClosedBuilding x={600} y={647} />);

    expect(parts(container, 'window')).toHaveLength(12);
    expect(
      new Set(parts(container, 'window').map((w) => w.getAttribute('y'))).size,
    ).toBe(3);
    expect(parts(container, 'door')).toHaveLength(1);
    expect(parts(container, 'roof')).toHaveLength(1);
    expect(parts(container, 'basement')).toHaveLength(0);
    expect(parts(container, 'cell')).toHaveLength(0);
  });
});

const NAMES = [
  'roof',
  'wall',
  'cell',
  'upperFacade',
  'lowerFacade',
  'basement',
];

const CADRAGES: [string, number, Placement][] = [
  ['wide', FRAME_WIDTH.wide, { x: 600, y: 647 }],
  ['phone', FRAME_WIDTH.phone, { x: 195, y: 647, scale: PHONE_SCALE }],
];

describe('the useful points of the buildings', () => {
  it.each(CADRAGES)(
    'gives roof, wall, a cell, two facade points and the basement, %s',
    (_, width, placement) => {
      const scale = placement.scale ?? 1;
      const points = openBuildingPoints(
        { dwellings: 30, levels: 5, parking: 22 },
        placement,
        width,
      );

      expect(Object.keys(points)).toEqual(NAMES);
      expect(points.roof.y).toBeLessThan(points.upperFacade.y);
      expect(points.upperFacade.x).toBe(points.lowerFacade.x);
      expect(points.upperFacade.y).toBeLessThan(points.lowerFacade.y);
      expect(points.basement.y).toBeGreaterThan(placement.y);
      expect(points.basement.y).toBeLessThan(
        placement.y + (BASEMENT.top + BASEMENT.height) * scale,
      );
      for (const point of Object.values(points)) {
        expect(point.x).toBeGreaterThan(0);
        expect(point.x).toBeLessThan(1);
        expect(Math.abs(point.x * width - placement.x)).toBeLessThanOrEqual(
          BASEMENT.halfWidth * scale,
        );
      }
    },
  );

  it('points at a cell of the building, inside it', () => {
    const { cell, roof } = openBuildingPoints(
      { dwellings: 30, levels: 5 },
      { x: 600, y: 647 },
      FRAME_WIDTH.wide,
    );

    expect(Math.abs(cell.x * FRAME_WIDTH.wide - 600)).toBeLessThan(
      INNER_WIDTH / 2,
    );
    expect(cell.y).toBeLessThan(647);
    expect(cell.y).toBeGreaterThan(roof.y);
  });

  it('points at the facade without cells and at the grass without basement', () => {
    const open = openBuildingPoints(
      { dwellings: 0 },
      { x: 600, y: 647 },
      FRAME_WIDTH.wide,
    );
    const closed = closedBuildingPoints({ x: 600, y: 647 }, FRAME_WIDTH.wide);

    for (const points of [open, closed]) {
      expect(Object.keys(points)).toEqual(NAMES);
      expect(points.cell.x).toBe(0.5);
      expect(points.cell.y).toBeLessThan(647);
      expect(points.basement.y).toBe(647);
      expect(points.upperFacade.y).toBeLessThan(points.lowerFacade.y);
    }
  });
});

describe('the building drawings', () => {
  afterEach(cleanup);

  it('stay hidden from screen readers and write no color by hand', () => {
    const { container } = inFrame(
      <OpenBuilding
        x={600}
        y={647}
        dwellings={10}
        parking={4}
        labels={[{ cell: 0, letter: 'C' }]}
      />,
    );

    expect(screen.getByText('C').closest('[aria-hidden="true"]')).not.toBe(
      null,
    );
    expect(container.querySelector('[tabindex], a, button')).toBeNull();
    const handWritten = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;
    const offenders = [
      'open-building.tsx',
      'closed-building.tsx',
      'building-cell.tsx',
      'building-basement.tsx',
    ].filter((file) =>
      handWritten.test(readFileSync(join(import.meta.dirname, file), 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
