import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ENERGY_COLORS } from '@/lib/energy-labels';
import {
  EnergyHouse,
  EnergyBuilding,
  energyBuildingPoints,
  energyHousePoints,
} from './energy-drawings';

const position = { x: 195, y: 400, scale: 0.7 };
function phonePoint(x: number, y: number) {
  return {
    x: (195 + 0.7 * x) / 390,
    y: 400 + 0.7 * y,
  };
}
const unknown = { roof: null, walls: null, floor: null };

it('keeps the radiator and diagnosis in a single dwelling with no level count', () => {
  const shape = {
    dwellings: 1,
    diagnoses: [{ cell: 0, letter: 'D' }] as const,
  };
  const { container } = render(
    <svg>
      <EnergyBuilding {...position} insulation={unknown} {...shape} />
    </svg>,
  );
  expect(container.querySelectorAll('[data-part="cell"]')).toHaveLength(1);
  expect(container.querySelector('[data-part="radiator"]')).toBeTruthy();
  expect(container.textContent).toBe('D');
  expect(energyBuildingPoints(shape, position, 390).cell?.x).toBe(0.5);
});

it.each([
  ['insufficient', 3],
  ['average', 6],
  ['good', 9],
  ['veryGood', 12],
  [null, 1],
] as const)('draws %s insulation on every surface', (quality, width) => {
  const insulation = { roof: quality, walls: quality, floor: quality };
  const { container } = render(
    <svg>
      <EnergyHouse {...position} insulation={insulation} letter="D" />
      <EnergyBuilding
        {...position}
        insulation={insulation}
        dwellings={30}
        levels={5}
        diagnoses={[]}
      />
    </svg>,
  );
  for (const surface of ['walls', 'floor', 'roof']) {
    const layers = container.querySelectorAll(`[data-insulation="${surface}"]`);
    expect(layers).toHaveLength(2);
    for (const layer of layers) {
      expect(layer.getAttribute('stroke-width')).toBe(String(width));
      expect(layer.hasAttribute('stroke-dasharray')).toBe(quality === null);
      expect(layer.getAttribute('d')?.endsWith('Z')).toBe(quality === null);
      expect(layer.getAttribute('fill')).toBe('none');
      expect(layer.classList.contains('stroke-insulation')).toBe(
        quality !== null,
      );
    }
  }
  expect(container.querySelector('polygon')?.style.fill).toBe(ENERGY_COLORS.D);
  expect(container.textContent).toBe('D');
  expect(container.querySelectorAll('[data-part="window"]')).toHaveLength(12);
  expect(container.querySelectorAll('[data-part="radiator"]')).toHaveLength(4);
  expect(container.querySelectorAll('[data-part="ventilation"]')).toHaveLength(
    2,
  );
  expect(container.querySelector('[data-part="boiler"]')).toBeTruthy();
});
it('keeps the plain roof and locates the equipment in the phone frame', () => {
  const { container } = render(
    <svg>
      <EnergyHouse {...position} insulation={unknown} letter={null} />
    </svg>,
  );
  expect(
    container.querySelector('polygon')?.classList.contains('fill-roof'),
  ).toBe(true);
  expect(container.textContent).toBe('');
  expect(energyHousePoints(position, 390)).toEqual({
    floor: phonePoint(-34, -12),
    heating: phonePoint(39, -60),
    roof: phonePoint(74, -258),
    ventilation: phonePoint(0, -320),
    wall: phonePoint(-160, -126),
    window: phonePoint(-170, -160),
  });
});
it('anchors furniture or a coloured diagnosis and leaves unknown cells empty', () => {
  const shape = {
    dwellings: 80,
    levels: 8,
    diagnoses: [
      { cell: 0, letter: null },
      { cell: 1, letter: 'F' },
    ] as const,
  };
  const { container } = render(
    <svg>
      <EnergyBuilding {...position} insulation={unknown} {...shape} />
    </svg>,
  );
  expect(container.querySelectorAll('[data-part="cell"]')).toHaveLength(80);
  expect(container.querySelectorAll('[data-part="furniture"]')).toHaveLength(1);
  expect(container.textContent).toBe('F');
  const points = energyBuildingPoints(shape, position, 390);
  expect(points).toMatchObject({
    floor: phonePoint(-84, -6),
    roof: phonePoint(132, -461),
    ventilation: phonePoint(-156, -490),
    wall: phonePoint(-216, -58),
    window: phonePoint(-224, -37),
  });
  expect(points.heating.x).toBeCloseTo(phonePoint(191.7, -26).x, 6);
  expect(points.heating.y).toBe(phonePoint(191.7, -26).y);
  expect(points.cell?.x).toBeCloseTo(phonePoint(-191.7, -429).x, 6);
  expect(points.cell?.y).toBe(phonePoint(-191.7, -429).y);
  const coloured = energyBuildingPoints(
    { ...shape, diagnoses: shape.diagnoses.slice(1) },
    position,
    390,
  ).cell;
  expect(coloured?.x).toBeCloseTo(phonePoint(-149.1, -429).x, 6);
  expect(coloured?.y).toBe(phonePoint(-149.1, -429).y);
  expect(
    energyBuildingPoints({ ...shape, diagnoses: [] }, position, 390).cell,
  ).toBeUndefined();
});
