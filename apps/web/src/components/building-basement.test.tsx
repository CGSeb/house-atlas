import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BASEMENT } from '@/lib/building-layout';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenBuilding } from './open-building';

function inFrame(parking?: number) {
  return render(
    <CrossSectionScenery width={FRAME_WIDTH.wide} height={900} ground={640}>
      <OpenBuilding x={600} y={647} dwellings={10} parking={parking} />
    </CrossSectionScenery>,
  );
}

const parts = (container: HTMLElement, part: string) => [
  ...container.querySelectorAll<SVGElement>(`[data-part=${part}]`),
];

const number = (element: Element | undefined, name: string) =>
  Number(element?.getAttribute(name));

function placeRects(container: HTMLElement) {
  return parts(container, 'parking-place').map((place) => {
    const car = place.querySelector('g');
    const transform = car?.getAttribute('transform') ?? '';
    const [, x = '0', y = '0', scale = '0'] =
      /translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/.exec(transform) ??
      [];
    return { x: Number(x), y: Number(y), scale: Number(scale) };
  });
}

describe('the basement', () => {
  afterEach(cleanup);

  it('draws no basement unless it has parking places', () => {
    const { container } = inFrame();

    expect(parts(container, 'basement')).toHaveLength(0);
  });

  it.each([
    [1, 1, 1],
    [11, 1, 11],
    [22, 2, 11],
    [23, 2, 20],
    [80, 4, 20],
  ])(
    'draws %i places in %i rows of at most %i, under the grass',
    (parking, rows, perRow) => {
      const { container } = inFrame(parking);

      const places = placeRects(container);
      expect(places).toHaveLength(parking);
      const ys = [...new Set(places.map(({ y }) => y))];
      expect(ys).toHaveLength(rows);
      const counts = ys.map(
        (y) => places.filter((place) => place.y === y).length,
      );
      expect(counts[0]).toBe(Math.min(perRow, parking));
      expect(Math.max(...counts)).toBe(Math.min(perRow, parking));
      const basement = parts(container, 'basement')[0]?.querySelector('rect');
      expect(number(basement ?? undefined, 'y')).toBe(BASEMENT.top);
      expect(number(basement ?? undefined, 'height')).toBe(BASEMENT.height);
      expect(Math.max(...ys)).toBeLessThan(BASEMENT.top + BASEMENT.height);
    },
  );

  it('shrinks the places, not the basement, past 22 places', () => {
    const scaleOf = (parking: number) => {
      const { container } = inFrame(parking);
      const [first] = placeRects(container);
      const height = number(
        parts(container, 'basement')[0]?.querySelector('rect') ?? undefined,
        'height',
      );
      cleanup();
      return { scale: first?.scale ?? 0, height };
    };

    const small = scaleOf(22);
    const large = scaleOf(23);
    const full = scaleOf(80);
    expect(large.scale).toBeLessThan(small.scale);
    expect(full.scale).toBe(large.scale);
    expect(new Set([small.height, large.height, full.height]).size).toBe(1);
  });
});
