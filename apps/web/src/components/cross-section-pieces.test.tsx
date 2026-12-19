import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  type DrawingPoint,
  FRAME_WIDTH,
  type Placement,
} from '@/lib/cross-section';
import { ClosedHouse, closedHousePoints } from './closed-house';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenHouse, openHousePoints } from './open-house';
import { Signpost, signpostPoints } from './signpost';
import { StopSign, stopSignPoints, stopSignText } from './stop-sign';

interface Extent {
  halfWidth: number;
  height: number;
}

const CADRAGES: [string, number, Placement][] = [
  ['wide', FRAME_WIDTH.wide, { x: 600, y: 347 }],
  ['phone', FRAME_WIDTH.phone, { x: 195, y: 197, scale: 0.55 }],
];

const PIECES: [
  string,
  Extent,
  (placement: Placement, width: number) => Record<string, DrawingPoint>,
  string[],
][] = [
  [
    'open house',
    { halfWidth: 222, height: 320 },
    openHousePoints,
    ['roof', 'wall', 'window', 'room', 'floor'],
  ],
  [
    'closed house',
    { halfWidth: 122, height: 188 },
    closedHousePoints,
    ['roof', 'wall', 'window'],
  ],
  ['signpost', { halfWidth: 52, height: 132 }, signpostPoints, ['sign']],
  ['stop sign', { halfWidth: 37, height: 124 }, stopSignPoints, ['stop']],
];

function inFrame(piece: ReactNode, width = 1200) {
  return render(
    <CrossSectionScenery width={width} height={520} ground={340}>
      {piece}
    </CrossSectionScenery>,
  );
}

const parts = (container: HTMLElement, part: string) =>
  container.querySelectorAll(`[data-part=${part}]`);

describe('the cross-section pieces', () => {
  afterEach(cleanup);

  describe.each(PIECES)('the %s', (_, extent, points, names) => {
    it.each(CADRAGES)(
      'gives its useful points inside the drawing, %s',
      (_cadrage, width, placement) => {
        const scale = placement.scale ?? 1;
        const placed = points(placement, width);

        expect(Object.keys(placed)).toEqual(names);
        for (const point of Object.values(placed)) {
          expect(point.x).toBeGreaterThanOrEqual(
            (placement.x - extent.halfWidth * scale) / width,
          );
          expect(point.x).toBeLessThanOrEqual(
            (placement.x + extent.halfWidth * scale) / width,
          );
          expect(point.x).toBeGreaterThan(0);
          expect(point.x).toBeLessThan(1);
          expect(point.y).toBeGreaterThanOrEqual(
            placement.y - extent.height * scale,
          );
          expect(point.y).toBeLessThanOrEqual(placement.y);
        }
      },
    );
  });

  it('draws the open house with its roof, walls, two levels, a door and two windows', () => {
    const { container } = inFrame(<OpenHouse x={600} y={347} />);

    expect(parts(container, 'roof')).toHaveLength(1);
    expect(parts(container, 'wall')).toHaveLength(1);
    expect(parts(container, 'floor')).toHaveLength(1);
    expect(parts(container, 'door')).toHaveLength(1);
    expect(parts(container, 'window')).toHaveLength(2);
    expect(parts(container, 'furniture')).toHaveLength(1);
    expect(
      container
        .querySelector('[data-drawing=open-house]')
        ?.getAttribute('transform'),
    ).toBe('translate(600 347) scale(1)');
  });

  it('removes the furniture of the open house', () => {
    const { container } = inFrame(
      <OpenHouse x={195} y={197} scale={0.55} furniture={false} />,
      390,
    );

    expect(parts(container, 'furniture')).toHaveLength(0);
    expect(parts(container, 'stairs')).toHaveLength(1);
  });

  it('draws the closed house with its facade, roof, door and two windows in the house colors', () => {
    const { container } = inFrame(<ClosedHouse x={600} y={347} />);

    expect(parts(container, 'door')).toHaveLength(1);
    expect(parts(container, 'window')).toHaveLength(2);
    expect(
      container.querySelector<SVGElement>('[data-part=wall]')?.style.fill,
    ).toBe('var(--facade)');
    expect(
      container.querySelector<SVGElement>('[data-part=roof]')?.style.fill,
    ).toBe('var(--roof)');
  });

  it('pales the closed house of a neighbour', () => {
    const { container } = inFrame(<ClosedHouse x={600} y={347} pale />);

    expect(
      container.querySelector<SVGElement>('[data-part=wall]')?.style.fill,
    ).toBe('var(--facade-pale)');
    expect(
      container.querySelector<SVGElement>('[data-part=roof]')?.style.fill,
    ).toBe('var(--roof-pale)');
  });

  it('takes the facade and roof colors it is given', () => {
    const { container } = inFrame(
      <ClosedHouse
        x={600}
        y={347}
        pale
        facade="var(--surface-raised)"
        roof="var(--tone-education)"
      />,
    );

    expect(
      container.querySelector<SVGElement>('[data-part=wall]')?.style.fill,
    ).toBe('var(--surface-raised)');
    expect(
      container.querySelector<SVGElement>('[data-part=roof]')?.style.fill,
    ).toBe('var(--tone-education)');
  });

  it.each([
    ['72', '72'],
    ['CIMTR', 'CIMTR'],
    ['  72  ', '72'],
    ['CIMTRX', 'CIMTR'],
    ['ÉCOLES', 'ÉCOLE'],
  ])('writes %j on the stop sign as %j', (text, shown) => {
    inFrame(<StopSign x={600} y={348} text={text} />);

    expect(screen.getByText(shown).textContent).toBe(shown);
    expect(stopSignText(text)).toBe(shown);
  });

  it.each(['', '   '])('leaves the stop sign blank for %j', (text) => {
    const { container } = inFrame(<StopSign x={600} y={348} text={text} />);

    expect(container.querySelector('text')).toBeNull();
    expect(parts(container, 'stop')).toHaveLength(1);
  });

  it('widens the stop sign for five characters and keeps it inside its extent', () => {
    const { container } = inFrame(<StopSign x={600} y={348} text="CIMTR" />);

    expect(
      container.querySelector('[data-part=stop]')?.getAttribute('width'),
    ).toBe('74');
  });

  it('dashes the outline of a dashed signpost only', () => {
    const solid = inFrame(<Signpost x={600} y={348} />);
    expect(
      solid.container
        .querySelector('[data-part=sign]')
        ?.getAttribute('stroke-dasharray'),
    ).toBeNull();
    cleanup();

    const dashed = inFrame(<Signpost x={600} y={348} outline="dashed" />);
    expect(
      dashed.container
        .querySelector('[data-part=sign]')
        ?.getAttribute('stroke-dasharray'),
    ).toBe('12 8');
  });
});
