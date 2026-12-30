import { describe, expect, it } from 'vitest';
import { letterPlacement, type Point } from '@/lib/letter-placement';

const viewport = { width: 100, height: 100 };

function rectangle(x0: number, y0: number, x1: number, y1: number): Point[][] {
  return [
    [
      { x: x0, y: y0 },
      { x: x1, y: y0 },
      { x: x1, y: y1 },
      { x: x0, y: y1 },
    ],
  ];
}

describe('letterPlacement', () => {
  it('places the letter where a 16 px square just fits', () => {
    expect(letterPlacement(rectangle(0, 0, 16, 100), viewport, 16)).toEqual({
      x: 8,
      y: 8,
    });
  });

  it('keeps no letter when one pixel less fits', () => {
    expect(letterPlacement(rectangle(0, 0, 15, 100), viewport, 16)).toBeNull();
  });

  it('keeps the letter out of a courtyard', () => {
    const courtyard = [
      ...rectangle(0, 0, 40, 40),
      ...rectangle(16, 16, 24, 24),
    ];
    const point = letterPlacement(courtyard, viewport, 16);
    expect(point).not.toBeNull();
    const inside =
      point !== null &&
      point.x > 16 &&
      point.x < 24 &&
      point.y > 16 &&
      point.y < 24;
    expect(inside).toBe(false);
  });

  it('places one letter for a building cut in two fragments', () => {
    const fragments = [...rectangle(0, 0, 20, 20), ...rectangle(20, 0, 40, 20)];
    expect(letterPlacement(fragments, viewport, 16)).toEqual({ x: 10, y: 10 });
  });

  it('drops a building wholly outside the viewport', () => {
    expect(
      letterPlacement(rectangle(200, 200, 220, 220), viewport, 16),
    ).toBeNull();
  });

  it('keeps the letter in the visible part of a building crossing the screen edge', () => {
    expect(letterPlacement(rectangle(-50, -50, 50, 50), viewport, 16)).toEqual({
      x: 25,
      y: 25,
    });
  });

  it('gives the same place for the same view', () => {
    const rings = rectangle(0, 0, 40, 40);
    expect(letterPlacement(rings, viewport, 16)).toEqual(
      letterPlacement(rings, viewport, 16),
    );
  });

  it('drops no letter when the viewport has no size', () => {
    expect(
      letterPlacement(rectangle(0, 0, 40, 40), { width: 0, height: 0 }, 16),
    ).toBeNull();
  });
});
