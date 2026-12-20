import { cleanup, render } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, expect, it } from 'vitest';
import { BuildingFacade, buildingFacadePoints } from './building-facade';

const defaults = {
  x: 600,
  y: 400,
  kind: 'house',
  levelCount: null,
  wallMaterials: [],
  roofMaterials: [],
  constructionYear: null,
} as const;

function draw(props: Partial<ComponentProps<typeof BuildingFacade>>) {
  return render(
    <svg>
      <BuildingFacade {...defaults} {...props} />
    </svg>,
  ).container;
}
afterEach(cleanup);

it.each([
  ['brick', 'brick'],
  ['agglomerate', 'agglomerate'],
  ['stone', 'stone'],
  ['millstone', 'stone'],
  ['concrete', 'concrete'],
  ['wood', 'wood'],
  ['other', 'plain'],
] as const)('draws the first wall material %s', (material, expected) => {
  const scene = draw({ wallMaterials: [material, 'wood'] });
  expect(
    scene.querySelector('[data-part="section"]')?.getAttribute('data-material'),
  ).toBe(expected);
  expect(scene.querySelectorAll('pattern')).toHaveLength(
    expected === 'plain' ? 0 : 1,
  );
});
it.each([
  ['tile', 'tile'],
  ['slate', 'slate'],
  ['other', 'plain'],
  ['concrete', 'plain'],
  ['zincAluminium', 'plain'],
] as const)('draws the first roof material %s', (material, expected) => {
  const scene = draw({ roofMaterials: [material, 'tile'] });
  expect(scene.querySelector('polygon')?.getAttribute('data-material')).toBe(
    expected,
  );
  expect(scene.querySelectorAll('[data-part="courses"]')).toHaveLength(
    expected === 'plain' ? 0 : 1,
  );
});
it.each([
  ['house', 1, 1],
  ['house', 3, 3],
  ['house', 4, 3],
  ['house', null, 2],
  ['building', 1, 1],
  ['building', 10, 10],
  ['building', 12, 10],
  ['building', null, 4],
] as const)('draws %s with %s levels', (kind, levelCount, expected) => {
  const scene = draw({ kind, levelCount });
  expect(scene.querySelectorAll('[data-part="level"]')).toHaveLength(expected);
  expect(scene.querySelectorAll('[stroke-dasharray]')).toHaveLength(
    expected - 1,
  );
});
it('leaves missing materials plain and omits the plaque', () => {
  const scene = draw({});
  expect(scene.querySelectorAll('[data-material="plain"]')).toHaveLength(2);
  expect(scene.querySelector('[data-part="plaque"]')).toBeNull();
  expect(scene.querySelector('[data-part="neighbour"]')).toBeNull();
});
it.each([
  [1, 0],
  [2, 1],
  [3, 2],
  [9, 2],
])('attaches pale copies for a group of %i', (groupBuildingCount, count) => {
  const scene = draw({
    kind: 'building',
    groupBuildingCount,
    constructionYear: 1962,
    roofMaterials: ['tile'],
    levelCount: 5,
  });
  expect(scene.querySelectorAll('[data-part="neighbour"]')).toHaveLength(count);
  expect(
    scene.querySelectorAll('[data-part="neighbour"] [data-part="level"]'),
  ).toHaveLength(count * 5);
  expect(scene.querySelectorAll('rect[data-part="roof"]')).toHaveLength(
    count + 1,
  );
  expect(scene.querySelector('[data-part="plaque"]')?.textContent).toBe('1962');
  expect(scene.querySelector('[data-part="ruler"]')).toBeTruthy();
  expect(scene.querySelector('[data-part="sign"]')).toBeTruthy();
});
it('places the six targets in the scaled frame', () => {
  const points = buildingFacadePoints({ ...defaults, scale: 0.5 }, 1200);
  expect(points).toEqual({
    wall: { x: 546 / 1200, y: 358 },
    roof: { x: 642 / 1200, y: 298 },
    level: { x: 600 / 1200, y: 358 },
    dwelling: { x: 648 / 1200, y: 379 },
    ruler: { x: 512 / 1200, y: 340 },
    sign: { x: 714 / 1200, y: 350 },
  });
});
