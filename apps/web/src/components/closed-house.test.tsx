import { cleanup, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { ClosedHouse, closedHousePoints } from './closed-house';

function draw(piece: ReactNode) {
  return render(<svg>{piece}</svg>);
}

const part = (container: HTMLElement, name: string) =>
  container.querySelector(`[data-part=${name}]`);

const parts = (container: HTMLElement, name: string) => [
  ...container.querySelectorAll(`[data-part=${name}]`),
];

const attribute = (element: Element | null | undefined, name: string) =>
  Number(element?.getAttribute(name));

describe('the closed house settings', () => {
  afterEach(cleanup);

  it('keeps its first shape when given no setting', () => {
    const { container } = draw(<ClosedHouse x={0} y={0} />);

    expect(part(container, 'wall')?.getAttribute('width')).toBe('210');
    expect(part(container, 'wall')?.getAttribute('height')).toBe('112');
    expect(part(container, 'roof')?.getAttribute('points')).toBe(
      '-122,-110 0,-188 122,-110',
    );
    expect(parts(container, 'window').map((w) => w.getAttribute('x'))).toEqual([
      '-78',
      '42',
    ]);
    expect(part(container, 'door')?.getAttribute('x')).toBe('-16');
    expect(closedHousePoints({ x: 600, y: 347 }, 1200)).toEqual({
      roof: { x: 0.5, y: 207 },
      wall: { x: 530 / 1200, y: 321 },
      window: { x: 660 / 1200, y: 273 },
    });
  });

  it('takes the width it is given and keeps its door and windows inside', () => {
    const { container } = draw(<ClosedHouse x={0} y={0} width={300} />);

    expect(part(container, 'wall')?.getAttribute('width')).toBe('300');
    expect(part(container, 'roof')?.getAttribute('points')).toBe(
      '-167,-110 0,-188 167,-110',
    );
    for (const window of parts(container, 'window')) {
      expect(attribute(window, 'x')).toBeGreaterThanOrEqual(-150);
      expect(attribute(window, 'x') + 36).toBeLessThanOrEqual(150);
    }
  });

  it.each([
    [2, 202, 2 + 2],
    [3, 292, 2 + 2 + 2],
  ])(
    'raises %i levels with a row of windows on each upper level',
    (storeys, height, windows) => {
      const { container } = draw(
        <ClosedHouse x={0} y={0} storeys={storeys === 2 ? 2 : 3} />,
      );

      expect(attribute(part(container, 'wall'), 'height')).toBe(height);
      expect(parts(container, 'window')).toHaveLength(windows);
      expect(parts(container, 'door')).toHaveLength(1);
      for (const window of parts(container, 'window')) {
        expect(attribute(window, 'y')).toBeGreaterThanOrEqual(-height);
      }
    },
  );

  it('puts a narrow house’s door beside a single window and one window per upper level', () => {
    const { container } = draw(
      <ClosedHouse x={0} y={0} width={150} storeys={2} />,
    );

    const windows = parts(container, 'window');
    expect(windows).toHaveLength(2);
    expect(attribute(windows[0], 'x')).toBe(-55);
    expect(attribute(windows[1], 'x')).toBe(-18);
    expect(attribute(part(container, 'door'), 'x')).toBe(23);
  });

  it('gives a wide building three windows on each upper level', () => {
    const { container } = draw(
      <ClosedHouse x={0} y={0} width={263} storeys={3} />,
    );

    const upper = parts(container, 'window').filter(
      (window) => attribute(window, 'y') < -92,
    );
    expect(upper.map((window) => attribute(window, 'x'))).toEqual([
      -104.5, -18, 68.5, -104.5, -18, 68.5,
    ]);
  });

  it('lowers the roof of a building', () => {
    const { container } = draw(
      <ClosedHouse x={0} y={0} storeys={3} roofPitch="low" />,
    );

    expect(part(container, 'roof')?.getAttribute('points')).toBe(
      '-122,-290 0,-320 122,-290',
    );
  });

  it.each([
    [0, '124'],
    [-40, '124'],
    [Number.NaN, '210'],
    [Number.POSITIVE_INFINITY, '210'],
  ])('reads the width %d as %s', (width, shown) => {
    const { container } = draw(<ClosedHouse x={0} y={0} width={width} />);

    expect(part(container, 'wall')?.getAttribute('width')).toBe(shown);
  });

  it('gives its useful points on the wall, the window and the roof of a taller, wider house', () => {
    const placement = { x: 600, y: 300, scale: 0.8 };
    const shape = { width: 263, storeys: 3, roofPitch: 'low' } as const;
    const points = closedHousePoints({ ...placement, ...shape }, 1200);
    const half = (263 / 2) * 0.8;

    expect(points.roof.y).toBeLessThan(300 - 292 * 0.8);
    expect(points.roof.y).toBeGreaterThan(300 - (292 + 30) * 0.8);
    for (const point of [points.wall, points.window]) {
      expect(point.x * 1200).toBeGreaterThan(600 - half);
      expect(point.x * 1200).toBeLessThan(600 + half);
      expect(point.y).toBeLessThan(300);
      expect(point.y).toBeGreaterThan(300 - 112 * 0.8);
    }
  });
});
