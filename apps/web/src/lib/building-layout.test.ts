import { describe, expect, it } from 'vitest';
import {
  buildingLevels,
  closedFacadeLevels,
  parkingGrid,
} from './building-layout';

const sum = (levels: number[]) => levels.reduce((a, b) => a + b, 0);

describe('the levels of an open building, from the ground up', () => {
  it.each([
    [1, [1]],
    [2, [1, 1]],
    [22, [4, 4, 4, 5, 5]],
    [30, [6, 6, 6, 6, 6]],
  ])('shares %i cells on 5 levels as %j', (cells, levels) => {
    expect(buildingLevels(cells, 5)).toEqual(levels);
  });

  it('shares 80 cells on 10 levels of 8 when the levels are unknown', () => {
    expect(buildingLevels(80)).toEqual(Array.from({ length: 10 }, () => 8));
  });

  it.each([
    [1, [1]],
    [5, [5]],
    [6, [3, 3]],
    [22, [4, 4, 4, 5, 5]],
    [30, [5, 5, 5, 5, 5, 5]],
    [51, [5, 5, 5, 5, 5, 5, 5, 5, 5, 6]],
  ])(
    'gives %i cells one level per 5 cells, rounded up, without a level count',
    (cells, levels) => {
      expect(buildingLevels(cells)).toEqual(levels);
    },
  );

  it.each([
    [80, 2, Array.from({ length: 8 }, () => 10)],
    [80, 1, Array.from({ length: 8 }, () => 10)],
    [30, 2, [10, 10, 10]],
    [11, 1, [5, 6]],
    [10, 1, [10]],
  ])(
    'adds levels so %i cells on %i levels never pass 10 cells per level',
    (cells, levels, expected) => {
      expect(buildingLevels(cells, levels)).toEqual(expected);
    },
  );

  it('keeps at most 10 levels and never more levels than cells', () => {
    expect(buildingLevels(30, 14)).toHaveLength(10);
    expect(buildingLevels(3, 8)).toEqual([1, 1, 1]);
  });

  it.each([
    [0, 3, []],
    [-4, undefined, []],
    [Number.NaN, 5, []],
    [120, undefined, Array.from({ length: 10 }, () => 8)],
    [7.6, 2, [4, 4]],
  ])('brings %d cells back into 0 to 80, whole', (cells, levels, expected) => {
    expect(buildingLevels(cells, levels)).toEqual(expected);
  });

  it.each([0, -2, Number.NaN, 2.4])(
    'reads %d levels as a count from 1 to 10',
    (levels) => {
      const shared = buildingLevels(6, levels);
      expect(shared.length).toBeGreaterThanOrEqual(1);
      expect(shared.length).toBeLessThanOrEqual(2);
    },
  );

  it.each(Array.from({ length: 80 }, (_, index) => index + 1))(
    'keeps every one of %i cells, the top levels holding at most one more',
    (cells) => {
      for (const levels of [undefined, 1, 3, 5, 10]) {
        const shared = buildingLevels(cells, levels);
        expect(sum(shared)).toBe(cells);
        expect(Math.max(...shared)).toBeLessThanOrEqual(10);
        expect(Math.max(...shared) - Math.min(...shared)).toBeLessThanOrEqual(
          1,
        );
        expect(shared).toEqual([...shared].sort((a, b) => a - b));
      }
    },
  );
});

describe('the closed facade', () => {
  it.each([
    [undefined, 3],
    [5, 5],
    [0, 1],
    [14, 10],
  ])('draws %s levels as %i', (levels, expected) => {
    expect(closedFacadeLevels(levels)).toBe(expected);
  });
});

describe('the parking places of the basement', () => {
  it.each([
    [1, { places: 1, columns: 11, rows: 2 }],
    [11, { places: 11, columns: 11, rows: 2 }],
    [22, { places: 22, columns: 11, rows: 2 }],
    [23, { places: 23, columns: 20, rows: 2 }],
    [40, { places: 40, columns: 20, rows: 2 }],
    [41, { places: 41, columns: 20, rows: 3 }],
    [80, { places: 80, columns: 20, rows: 4 }],
    [0, { places: 1, columns: 11, rows: 2 }],
    [95, { places: 80, columns: 20, rows: 4 }],
  ])('lays %i places in rows', (parking, grid) => {
    expect(parkingGrid(parking)).toEqual(grid);
  });
});
