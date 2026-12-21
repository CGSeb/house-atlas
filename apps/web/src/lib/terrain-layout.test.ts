import { describe, expect, it } from 'vitest';
import type { DrawingPoint } from './cross-section';
import {
  TERRAIN_DEPTH,
  TERRAIN_FRAME,
  TERRAIN_HOUSE,
  terrainLayout,
  terrainPoints,
} from './terrain-layout';
import { inPiece } from './terrain-shape';

const SQUARE = 'M 0 -1000 L 1000 -1000 1000 0 0 0 Z';

const HOLLOW =
  'M 0 -1000 L 1000 -1000 1000 0 0 0 Z M 300 -700 L 700 -700 700 -300 300 -300 Z';

const TWO_PIECES =
  'M 0 -1000 L 300 -1000 300 -700 0 -700 Z M 500 -1000 L 1500 -1000 1500 0 500 0 Z';

const NARROW = 'M 0 0 L 4000 -300 4100 -150 100 200 Z';

const LE_CHATEAU =
  'M 167435 -5405490 L 167088 -5405611 166681 -5405810 166328 -5405813 166261 -5405983 166163 -5406496 166375 -5407128 166106 -5407121 165890 -5407283 166228 -5407414 166589 -5407580 166775 -5407424 167039 -5407066 167459 -5406735 167664 -5406995 168336 -5406990 168064 -5406474 168117 -5406370 167908 -5405908 167506 -5405569 Z';

function baseInside(path: string | null, spot: DrawingPoint): boolean {
  const { piece } = terrainLayout(path);
  return [-TERRAIN_HOUSE.halfWidth, 0, TERRAIN_HOUSE.halfWidth].every((dx) =>
    inPiece({ x: spot.x + dx, y: spot.y }, piece),
  );
}

describe('terrainLayout', () => {
  it.each([
    ['a square', SQUARE],
    ['Le Château', LE_CHATEAU],
    ['a hollow contour', HOLLOW],
    ['a contour in two pieces', TWO_PIECES],
    ['a very narrow contour', NARROW],
    ['no contour', null],
  ])('stands at most 15 houses and a building inside %s', (_, path) => {
    const { houses, building } = terrainLayout(path);

    expect(houses.length).toBeGreaterThanOrEqual(1);
    expect(houses.length).toBeLessThanOrEqual(15);
    for (const spot of [building, ...houses]) {
      expect(baseInside(path, spot)).toBe(true);
    }
  });

  it('keeps the houses out of the hole of a hollow contour', () => {
    const { houses, building } = terrainLayout(HOLLOW);
    const { piece } = terrainLayout(SQUARE);
    const [outer] = piece;
    const xs = (outer ?? []).map(({ x }) => x);
    const ys = (outer ?? []).map(({ y }) => y);
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    const inHole = ({ x, y }: DrawingPoint) =>
      x > Math.min(...xs) + 0.3 * width &&
      x < Math.min(...xs) + 0.7 * width &&
      y > Math.min(...ys) + 0.3 * height &&
      y < Math.min(...ys) + 0.7 * height;

    expect([building, ...houses].filter(inHole)).toEqual([]);
  });

  it('draws the largest piece of a contour in several pieces', () => {
    const { piece } = terrainLayout(TWO_PIECES);
    const [outer = []] = piece;
    const xs = outer.map(({ x }) => x);
    const ys = outer.map(({ y }) => y);

    expect(piece).toHaveLength(1);
    expect(
      (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys)),
    ).toBeCloseTo(1 / 0.6, 5);
  });

  it('draws a rectangle without a contour', () => {
    const { piece } = terrainLayout(null);

    expect(piece).toHaveLength(1);
    expect(piece[0]).toHaveLength(4);
  });

  it('draws a rectangle for a contour it cannot read', () => {
    expect(terrainLayout('')).toEqual(terrainLayout(null));
    expect(terrainLayout('M 1 2 Z')).toEqual(terrainLayout(null));
  });

  it.each([SQUARE, LE_CHATEAU, NARROW, null])(
    'fits the ground and its thickness whole in the frame, %s',
    (path) => {
      for (const ring of terrainLayout(path).piece) {
        for (const { x, y } of ring) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(TERRAIN_FRAME.width);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y + TERRAIN_DEPTH.soil).toBeLessThanOrEqual(
            TERRAIN_FRAME.height,
          );
        }
      }
    },
  );

  it('puts north at the top', () => {
    const [outer = []] = terrainLayout(
      'M 0 -1000 L 500 -1000 1000 0 0 0 Z',
    ).piece;
    const top = Math.min(...outer.map(({ y }) => y));
    const northEdge = outer.filter(({ y }) => y === top);

    expect(northEdge.map(({ x }) => x)).toHaveLength(2);
    expect(
      Math.abs((northEdge[1]?.x ?? 0) - (northEdge[0]?.x ?? 0)),
    ).toBeLessThan(TERRAIN_FRAME.width / 2);
  });

  it('puts the houses at the same places for the same contour', () => {
    expect(terrainLayout(LE_CHATEAU)).toEqual(terrainLayout(LE_CHATEAU));
  });

  it('places 15 houses on a roomy contour', () => {
    expect(terrainLayout(LE_CHATEAU).houses).toHaveLength(15);
  });
});

describe('terrainPoints on a contour that draws no house', () => {
  const SLIVER = 'M 0 0 L 4000 0 4000 10 0 10 Z';
  const STEEP = 'M 0 0 L 1000 1000 1020 1000 20 0 Z';

  it.each([
    ['a very thin contour', SLIVER],
    ['a steep thin contour', STEEP],
  ])('draws no house on %s', (_, path) => {
    expect(terrainLayout(path).houses).toEqual([]);
  });

  it('puts the house marker on a free spot of the ground when the pastille fits', () => {
    const { piece } = terrainLayout(STEEP);
    const { house, building } = terrainPoints(STEEP);

    expect(house).not.toEqual(building);
    expect(
      inPiece(
        { x: house.x * TERRAIN_FRAME.width, y: house.y * TERRAIN_FRAME.height },
        piece,
      ),
    ).toBe(true);
  });

  it('puts the house marker on the sky next to the edge when the pastille does not fit', () => {
    const { piece } = terrainLayout(SLIVER);
    const [outer = []] = piece;
    const xs = outer.map(({ x }) => x);
    const ys = outer.map(({ y }) => y);
    const { house, building } = terrainPoints(SLIVER);

    expect(house).not.toEqual(building);
    expect(house.x * TERRAIN_FRAME.width).toBeLessThan(Math.min(...xs));
    expect(house.y * TERRAIN_FRAME.height).toBeLessThan(Math.min(...ys));
  });
});

describe('terrainPoints', () => {
  it.each([LE_CHATEAU, HOLLOW, NARROW, null])(
    'gives a house and the building inside the frame, %s',
    (path) => {
      const points = terrainPoints(path);

      expect(Object.keys(points)).toEqual(['house', 'building']);
      for (const { x, y } of Object.values(points)) {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(1);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(1);
      }
      expect(points.house).not.toEqual(points.building);
    },
  );
});
