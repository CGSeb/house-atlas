import { describe, expect, it } from 'vitest';
import { pricePoints } from './quartier-drawing';
import { leChateauOutline } from '../../../../test/neighbourhood-fixtures';

const SLIVER = 'M 0 0 L 4000 0 4000 10 0 10 Z';
const STEEP = 'M 0 0 L 1000 1000 1020 1000 20 0 Z';

describe('quartier price points', () => {
  it.each([
    ['Le Château', leChateauOutline],
    ['no contour', null],
    ['a contour that draws no house', STEEP],
  ])('keeps both pastilles inside the frame for %s', (_, path) => {
    const points = pricePoints(path);
    for (const point of Object.values(points)) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(1);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(1);
    }
  });

  it('keeps the house pastille apart from the building one when no house is drawn', () => {
    for (const path of [SLIVER, STEEP]) {
      const { house, apartment } = pricePoints(path);
      expect(house).not.toEqual(apartment);
    }
  });
});
