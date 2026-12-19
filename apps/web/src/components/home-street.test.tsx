import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { closedHousePoints } from './closed-house';
import { HOME_STREET, HomeStreet, STREET_HOUSES } from './home-street';

const OPEN_HOUSE_HALF_WIDTH = 222;
const OPEN_HOUSE_HEIGHT = 320;
const CLOSED_HOUSE_OVERHANG = 17;

function visibleRange(viewport: number): [number, number] {
  const left = HOME_STREET.width / 2 - viewport / 2;
  return [left, left + viewport];
}

function houseExtent(house: (typeof STREET_HOUSES)[number]): [number, number] {
  const half =
    ((house.width ?? 210) / 2 + CLOSED_HOUSE_OVERHANG) * HOME_STREET.houseScale;
  return [house.x - half, house.x + half];
}

const drawings = (container: HTMLElement, name: string) => [
  ...container.querySelectorAll<SVGGElement>(`[data-drawing=${name}]`),
];

describe('the home street', () => {
  afterEach(cleanup);

  it('lines up closed houses of several colors, widths and heights around one open, furnished house', () => {
    const { container } = render(<HomeStreet />);

    const closed = drawings(container, 'closed-house');
    expect(closed).toHaveLength(STREET_HOUSES.length);
    const facades = new Set(
      closed.map(
        (house) =>
          house.querySelector<SVGElement>('[data-part=wall]')?.style.fill,
      ),
    );
    expect(facades.size).toBeGreaterThanOrEqual(4);
    const widths = new Set(STREET_HOUSES.map((house) => house.width));
    expect(widths.size).toBeGreaterThanOrEqual(4);
    const storeys = STREET_HOUSES.map((house) => house.storeys ?? 1);
    expect(storeys).toContain(2);
    expect(storeys).toContain(3);

    const [open] = drawings(container, 'open-house');
    expect(drawings(container, 'open-house')).toHaveLength(1);
    expect(open?.querySelector('[data-part=furniture]')).not.toBeNull();
    expect(open?.getAttribute('transform')).toBe(
      `translate(${HOME_STREET.openHouse.x} ${HOME_STREET.ground + 7}) scale(${HOME_STREET.openHouse.scale})`,
    );
  });

  it('stands on the grass and the ground, across the whole width', () => {
    const { container } = render(<HomeStreet />);

    expect(container.querySelector('[data-part=grass]')?.className).toContain(
      'inset-x-0',
    );
    expect(container.querySelectorAll('[data-part=soil]')).toHaveLength(1);
    expect(
      container.querySelector('[data-drawing=scenery]')?.className,
    ).toContain('w-full overflow-hidden');
  });

  it.each([360, 390, 1280, 1920])(
    'keeps the open house whole at %i px',
    (viewport) => {
      const [left, right] = visibleRange(viewport);
      const { x, scale } = HOME_STREET.openHouse;

      expect(x - OPEN_HOUSE_HALF_WIDTH * scale).toBeGreaterThanOrEqual(left);
      expect(x + OPEN_HOUSE_HALF_WIDTH * scale).toBeLessThanOrEqual(right);
      expect(
        HOME_STREET.ground + 7 - OPEN_HOUSE_HEIGHT * scale,
      ).toBeGreaterThan(0);
    },
  );

  it('fills the street up to both edges at 1920 px', () => {
    const [left, right] = visibleRange(1920);
    const extents = STREET_HOUSES.map(houseExtent);

    expect(Math.min(...extents.map(([start]) => start))).toBeLessThan(left);
    expect(Math.max(...extents.map(([, end]) => end))).toBeGreaterThan(right);
  });

  it('keeps every closed house inside the height of the drawing', () => {
    for (const house of STREET_HOUSES) {
      const { roof } = closedHousePoints(
        { ...house, y: HOME_STREET.ground + 7, scale: HOME_STREET.houseScale },
        HOME_STREET.width,
      );
      expect(roof.y).toBeGreaterThan(0);
    }
  });

  it('is an illustration hidden from screen readers, with nothing that moves and no data', () => {
    const { container } = render(<HomeStreet />);

    expect(
      container
        .querySelector('[data-drawing=scenery]')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(container.textContent).toBe('');
    expect(container.querySelector('[tabindex], a, button')).toBeNull();
    expect(
      container.querySelector('animate, animateTransform, animateMotion, set'),
    ).toBeNull();
    expect(container.innerHTML).not.toMatch(/animate-|transition/);
  });

  it('writes no color by hand', () => {
    const { container } = render(<HomeStreet />);
    const handWritten = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;

    expect(container.innerHTML).not.toMatch(handWritten);
    expect(
      readFileSync(join(import.meta.dirname, 'home-street.tsx'), 'utf8'),
    ).not.toMatch(handWritten);
  });
});
